export type ApiMode = 'mock' | 'http';

/**
 * Where every screen gets its data. Set NEXT_PUBLIC_API_MODE=http (with
 * NEXT_PUBLIC_API_URL) to call the Fastify API. The mock never runs in a production
 * build, whatever the setting says.
 */
export function apiMode(): ApiMode {
  if (process.env.NODE_ENV === 'production') return 'http';
  return process.env.NEXT_PUBLIC_API_MODE === 'http' ? 'http' : 'mock';
}

export function apiBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (!url) throw new Error('NEXT_PUBLIC_API_URL must be set to use the SUFFA API.');
  return url;
}
