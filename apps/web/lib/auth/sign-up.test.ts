import { type Profile, SaveProfileRequest } from '@suffa/contracts/admissions';
import { describe, expect, it } from 'vitest';
import {
  countryOfPhone,
  type DetailsForm,
  detailsRequest,
  PRIVACY_POLICY_VERSION,
  signUpStep,
} from './sign-up';

const profile = (consents: Profile['consents']): Profile => ({
  fullName: 'Demo Student',
  gender: 'male',
  track: 'men',
  country: 'IN',
  state: 'Kerala',
  district: 'Malappuram',
  place: 'Melmuri',
  whatsapp: null,
  consents,
});

const form: DetailsForm = {
  fullName: '  Demo Student ',
  gender: 'female',
  country: 'AE',
  state: '',
  district: ' ',
  place: 'Dubai',
  whatsapp: '+971 50 123 4567',
};

describe('signUpStep', () => {
  it('asks for the details form before the profile is saved', () => {
    expect(signUpStep(null)).toBe('details');
  });

  it('asks only for the consent when the current policy version is not agreed', () => {
    expect(signUpStep(profile([]))).toBe('consent');
    expect(
      signUpStep(
        profile([
          { policy: 'privacy_policy', version: '2020-01-01', acceptedAt: '2026-01-01T00:00:00Z' },
        ]),
      ),
    ).toBe('consent');
  });

  it('is done once the current version is agreed', () => {
    expect(
      signUpStep(
        profile([
          {
            policy: 'privacy_policy',
            version: PRIVACY_POLICY_VERSION,
            acceptedAt: '2026-12-21T00:00:00Z',
          },
        ]),
      ),
    ).toBe('done');
  });
});

describe('countryOfPhone', () => {
  it('finds the country from the dial code, India when unknown', () => {
    expect(countryOfPhone('+971501234567')).toBe('AE');
    expect(countryOfPhone('+919876543210')).toBe('IN');
    expect(countryOfPhone('+8613800000000')).toBe('IN');
    expect(countryOfPhone(null)).toBe('IN');
  });
});

describe('detailsRequest', () => {
  it('becomes a valid SaveProfileRequest: trimmed, empty boxes null', () => {
    const parsed = SaveProfileRequest.parse(detailsRequest(form));
    expect(parsed).toEqual({
      fullName: 'Demo Student',
      gender: 'female',
      country: 'AE',
      state: null,
      district: null,
      place: 'Dubai',
      whatsapp: '+971501234567',
    });
  });

  it('reports a missing gender as required and allows an empty WhatsApp box', () => {
    const result = SaveProfileRequest.safeParse(
      detailsRequest({ ...form, gender: '', whatsapp: '' }),
    );
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path.join('.'))).toEqual(['gender']);
  });
});
