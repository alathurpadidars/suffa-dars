import { describe, expect, it } from 'vitest';
import { loadEnv } from '../src/env';

describe('settings', () => {
  it('uses safe defaults for a laptop', () => {
    expect(loadEnv({})).toEqual({
      APP_ENV: 'development',
      HOST: '127.0.0.1',
      PORT: 4000,
      LOG_LEVEL: 'info',
      CORS_ORIGINS: ['http://localhost:3000'],
      FIREBASE_PROJECT_ID: 'demo-suffa',
      S3_REGION: 'us-east-1',
      S3_FORCE_PATH_STYLE: true,
      EMAIL_PROVIDER: 'smtp',
      EMAIL_FROM: 'SUFFA Dev <dev@suffa.test>',
      RATE_LIMIT_PER_MINUTE: 600,
    });
  });

  it('reads a list of allowed origins', () => {
    const env = loadEnv({ CORS_ORIGINS: 'http://localhost:3000, http://localhost:3001' });
    expect(env.CORS_ORIGINS).toEqual(['http://localhost:3000', 'http://localhost:3001']);
  });

  it('names every bad setting in one error', () => {
    expect(() => loadEnv({ PORT: 'eighty', CORS_ORIGINS: 'not a url' })).toThrowError(
      /PORT[\s\S]*CORS_ORIGINS/,
    );
  });

  it('takes Razorpay test keys only, all three together', () => {
    const keys = {
      RAZORPAY_KEY_ID: 'rzp_test_abc123',
      RAZORPAY_KEY_SECRET: 'test-secret',
      RAZORPAY_WEBHOOK_SECRET: 'test-webhook-secret',
    };
    expect(loadEnv(keys).RAZORPAY_KEY_ID).toBe('rzp_test_abc123');
    expect(() => loadEnv({ ...keys, RAZORPAY_KEY_ID: 'rzp_live_abc123' })).toThrowError(
      /RAZORPAY_KEY_ID: must be a Razorpay TEST key/,
    );
    expect(() => loadEnv({ ...keys, RAZORPAY_WEBHOOK_SECRET: '' })).toThrowError(/all three/);
  });

  it('refuses environments that are not set up yet', () => {
    expect(() => loadEnv({ APP_ENV: 'production' })).toThrowError(/APP_ENV/);
  });
});

describe('empty lines in .env', () => {
  it('count as not set, so an empty placeholder never stops the API', () => {
    const env = loadEnv({
      S3_ACCESS_KEY_ID: '',
      S3_SECRET_ACCESS_KEY: '',
      SMTP_URL: '',
      DATABASE_URL: '',
    });
    expect(env.S3_ACCESS_KEY_ID).toBeUndefined();
    expect(env.SMTP_URL).toBeUndefined();
    expect(env.DATABASE_URL).toBeUndefined();
  });
});
