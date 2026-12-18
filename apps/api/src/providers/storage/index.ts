import { randomUUID } from 'node:crypto';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { Env } from '../../env';

// File storage through the S3 API: MinIO on the dev server in development
// (each developer has their own bucket), an S3-compatible service in
// production (chosen with the hosting, decision log D-12). Recorded video does
// not come here: it goes to Cloudflare Stream (ADR 0011).
//
// The browser and the app upload and download directly with short-lived
// signed links, so files never pass through the API. Every module uses this
// interface, never the AWS SDK itself.

export type UploadLink = {
  /** POST a multipart form here: every field in `fields`, then the file as `file`. */
  url: string;
  fields: Record<string, string>;
  key: string;
  expiresAt: string;
};

export type DownloadLink = { url: string; expiresAt: string };

export interface Storage {
  /** A signed form upload, limited to one key, one content type and a size. */
  presignUpload(input: {
    key: string;
    contentType: string;
    maxBytes: number;
    expiresInSeconds?: number;
  }): Promise<UploadLink>;
  /** A signed download link; `fileName` makes the browser save it under that name. */
  presignDownload(input: {
    key: string;
    expiresInSeconds?: number;
    fileName?: string;
  }): Promise<DownloadLink>;
  delete(key: string): Promise<void>;
  /** The file's size in bytes, or null when there is no such file (an upload not finished yet). */
  sizeOf(key: string): Promise<number | null>;
  /** Answers when the bucket can be reached with these keys (for /readyz). */
  ping(): Promise<void>;
}

/** Thrown when the S3_* settings are missing; the API still starts without them. */
export class StorageNotConfiguredError extends Error {
  constructor() {
    super(
      'Storage is not set up: add your S3_* lines from the dev server to .env (apps/api/README.md, "Storage and email").',
    );
    this.name = 'StorageNotConfiguredError';
  }
}

const MAX_UPLOAD_BYTES = 500 * 1024 * 1024;
const MAX_LINK_SECONDS = 60 * 60;

/**
 * A key for a new file: `<area>/<uuid>/<safe file name>`, e.g.
 * `lesson-notes/0193…/fiqh-01.pdf`. The uuid keeps two uploads of the same
 * name apart; the name keeps the file recognisable in MinIO's console.
 */
export function newObjectKey(area: string, fileName: string): string {
  if (!/^[a-z][a-z0-9-]{0,39}$/.test(area)) throw new Error(`Invalid storage area "${area}"`);
  const safe =
    fileName
      .normalize('NFKD')
      .replace(/[^\w.-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^[-.]+|[-.]+$/g, '')
      .slice(0, 80)
      .toLowerCase() || 'file';
  return `${area}/${randomUUID()}/${safe}`;
}

function expiry(seconds: number) {
  if (!Number.isInteger(seconds) || seconds < 1 || seconds > MAX_LINK_SECONDS) {
    throw new Error(`A signed link lasts 1 to ${MAX_LINK_SECONDS} seconds, not ${seconds}`);
  }
  return new Date(Date.now() + seconds * 1000).toISOString();
}

export function createStorage(env: Env): Storage {
  const { S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = env;
  if (!S3_ENDPOINT || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
    const missing = async (): Promise<never> => {
      throw new StorageNotConfiguredError();
    };
    return {
      presignUpload: missing,
      presignDownload: missing,
      delete: missing,
      sizeOf: missing,
      ping: missing,
    };
  }
  const bucket = S3_BUCKET;
  const client = new S3Client({
    endpoint: S3_ENDPOINT,
    region: env.S3_REGION,
    forcePathStyle: env.S3_FORCE_PATH_STYLE,
    credentials: { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY },
  });

  return {
    async presignUpload({ key, contentType, maxBytes, expiresInSeconds = 600 }) {
      if (!Number.isInteger(maxBytes) || maxBytes < 1 || maxBytes > MAX_UPLOAD_BYTES) {
        throw new Error(`maxBytes must be 1 to ${MAX_UPLOAD_BYTES}`);
      }
      const expiresAt = expiry(expiresInSeconds);
      const { url, fields } = await createPresignedPost(client, {
        Bucket: bucket,
        Key: key,
        Conditions: [
          ['content-length-range', 1, maxBytes],
          ['eq', '$Content-Type', contentType],
        ],
        Fields: { 'Content-Type': contentType },
        Expires: expiresInSeconds,
      });
      return { url, fields, key, expiresAt };
    },

    async presignDownload({ key, expiresInSeconds = 300, fileName }) {
      const expiresAt = expiry(expiresInSeconds);
      const url = await getSignedUrl(
        client,
        new GetObjectCommand({
          Bucket: bucket,
          Key: key,
          ResponseContentDisposition: fileName
            ? `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`
            : undefined,
        }),
        { expiresIn: expiresInSeconds },
      );
      return { url, expiresAt };
    },

    async delete(key) {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    },

    async sizeOf(key) {
      try {
        const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
        return head.ContentLength ?? 0;
      } catch (err) {
        const status = (err as { $metadata?: { httpStatusCode?: number } }).$metadata
          ?.httpStatusCode;
        if (status === 404) return null;
        throw err;
      }
    },

    async ping() {
      try {
        await client.send(new HeadBucketCommand({ Bucket: bucket }));
      } catch (err) {
        throw new Error(explainStorageError(err, bucket, S3_ENDPOINT));
      }
    },
  };
}

/** A storage failure in words a developer can act on. */
function explainStorageError(err: unknown, bucket: string, endpoint: string): string {
  const status = (err as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
  if (status === 404)
    return `The bucket "${bucket}" does not exist on ${endpoint}. Check S3_BUCKET.`;
  if (status === 403)
    return `The storage keys were refused by ${endpoint}. Check S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY.`;
  const text = err instanceof Error ? `${err.name} ${err.message}` : String(err);
  if (/ECONNREFUSED|ENOTFOUND|EAI_AGAIN|ETIMEDOUT|fetch failed/.test(text)) {
    return `Cannot reach ${endpoint}. Is Tailscale on, and is the dev server running?`;
  }
  return `Storage did not answer as expected: ${text}`;
}
