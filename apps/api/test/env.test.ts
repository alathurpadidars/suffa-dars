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

  it('refuses environments that are not set up yet', () => {
    expect(() => loadEnv({ APP_ENV: 'production' })).toThrowError(/APP_ENV/);
  });
});
