import type { Profile } from '@suffa/contracts/admissions';
import { COUNTRIES } from '../countries';

/**
 * The privacy policy version a new student agrees to: its "Effective date".
 * It must be one the API knows (apps/api/src/modules/users/policies.ts).
 * TODO(lead): the policy still says "Effective Date: [Date of Publication]".
 * 2026-12-21 is the same stand-in the API uses; change both when it is published.
 */
export const PRIVACY_POLICY_VERSION = '2026-12-21';

/** What a signed-in student still has to do before the course pages (#36). */
export type SignUpStep = 'details' | 'consent' | 'done';

export function hasAgreedToPrivacy(profile: Profile, version = PRIVACY_POLICY_VERSION): boolean {
  return profile.consents.some(
    (consent) => consent.policy === 'privacy_policy' && consent.version === version,
  );
}

/** null profile: the student has never saved the "Your details" form. */
export function signUpStep(profile: Profile | null): SignUpStep {
  if (!profile) return 'details';
  return hasAgreedToPrivacy(profile) ? 'done' : 'consent';
}

/** The "Your details" form as typed. Empty strings mean "not filled in". */
export type DetailsForm = {
  fullName: string;
  gender: '' | 'male' | 'female';
  country: string;
  state: string;
  district: string;
  place: string;
  whatsapp: string;
};

/** The country of a signed-in phone number, e.g. "+971…" -> "AE"; India when unknown. */
export function countryOfPhone(phoneE164: string | null | undefined): string {
  if (!phoneE164) return 'IN';
  const match = [...COUNTRIES]
    .sort((a, b) => b.dial.length - a.dial.length)
    .find((item) => phoneE164.startsWith(`+${item.dial}`));
  return match?.code ?? 'IN';
}

/**
 * The raw request for SaveProfileRequest. The contract schema does the checking;
 * this only shapes the boxes: no gender is "missing", an empty WhatsApp box is null.
 */
export function detailsRequest(form: DetailsForm) {
  const whatsapp = form.whatsapp.replace(/[\s()-]/g, '');
  return {
    fullName: form.fullName,
    gender: form.gender || undefined,
    country: form.country,
    state: form.state,
    district: form.district,
    place: form.place,
    whatsapp: whatsapp || null,
  };
}
