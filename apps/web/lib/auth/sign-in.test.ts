import { describe, expect, it } from 'vitest';
import { firebaseConfig } from './firebase';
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
