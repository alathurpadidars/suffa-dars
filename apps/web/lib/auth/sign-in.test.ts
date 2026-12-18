import { describe, expect, it } from 'vitest';
import { ApiError } from '../api/api-error';
import { emulatorUrl, firebaseConfig } from './firebase';
import { signInProblem } from './sign-in';

describe('firebaseConfig', () => {
  it('points at the sign-in emulator when nothing is set', () => {
    expect(firebaseConfig({})).toEqual({
      apiKey: 'demo-key',
      projectId: 'demo-suffa',
      authDomain: 'demo-suffa.firebaseapp.com',
      emulatorHost: '127.0.0.1:9099',
    });
  });

  it('uses a real project, without the emulator, when its settings are given', () => {
    expect(firebaseConfig({ apiKey: 'key-1', projectId: 'suffa-dev', emulatorHost: '' })).toEqual({
      apiKey: 'key-1',
      projectId: 'suffa-dev',
      authDomain: 'suffa-dev.firebaseapp.com',
      emulatorHost: '',
    });
  });
});

describe('emulatorUrl', () => {
  it('adds http:// to a host and port, and keeps a full address', () => {
    expect(emulatorUrl('127.0.0.1:9099')).toBe('http://127.0.0.1:9099');
    expect(emulatorUrl('https://dev.example.ts.net:10000')).toBe(
      'https://dev.example.ts.net:10000',
    );
  });
});

describe('signInProblem', () => {
  it('turns Firebase error codes into the screen messages', () => {
    expect(signInProblem({ code: 'auth/invalid-phone-number' })).toBe('invalidPhone');
    expect(signInProblem({ code: 'auth/invalid-verification-code' })).toBe('wrongCode');
    expect(signInProblem({ code: 'auth/code-expired' })).toBe('codeExpired');
    expect(signInProblem({ code: 'auth/too-many-requests' })).toBe('tooManyTries');
    expect(signInProblem({ code: 'auth/popup-closed-by-user' })).toBe('cancelled');
    expect(signInProblem({ code: 'auth/network-request-failed' })).toBe('offline');
  });

  it('says "failed" for anything else, and never shows the error text', () => {
    expect(signInProblem({ code: 'auth/internal-error' })).toBe('failed');
    expect(signInProblem(new Error('boom'))).toBe('failed');
    expect(signInProblem(null)).toBe('failed');
  });
});

describe('signInProblem for the email code', () => {
  const apiError = (code: string, errors?: { field: string; code: string }[]) =>
    new ApiError({ title: 'x', status: 400, code, errors });

  it('turns the API problem codes into the screen messages', () => {
    expect(signInProblem(apiError('EMAIL_CODE_WRONG'))).toBe('wrongCode');
    expect(signInProblem(apiError('EMAIL_CODE_EXPIRED'))).toBe('codeExpired');
    expect(signInProblem(apiError('EMAIL_CODE_TOO_MANY_TRIES'))).toBe('tooManyTries');
    expect(signInProblem(apiError('EMAIL_CODE_TOO_MANY_SENT'))).toBe('tooManySent');
    expect(signInProblem(apiError('EMAIL_NOT_SENT'))).toBe('emailNotSent');
    expect(signInProblem(apiError('NETWORK_ERROR'))).toBe('offline');
  });

  it('points at the email box when the API refuses the address', () => {
    expect(
      signInProblem(apiError('VALIDATION_FAILED', [{ field: 'email', code: 'invalid' }])),
    ).toBe('invalidEmail');
  });
});
