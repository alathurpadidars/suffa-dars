import type { Account } from '@suffa/contracts/account';
import type { Db } from '@suffa/db';
import { schema } from '@suffa/db';
import { defaultLocale, type Locale, locales } from '@suffa/i18n';
import { recordAudit } from '../../core/audit';
import { ApiProblem, CoreCode } from '../../core/errors';
import { toPage } from '../../core/paging';
import { can, type RequestUser, requireSignedIn } from '../../core/permissions';
import { assertTrackVisible, trackFilter } from '../../core/track';
import { POLICY_VERSIONS } from './policies';
import {
  addConsent,
  type ConsentRow,
  findPeople,
  findUserById,
  listConsents,
  listRoleCodes,
  listUsersForStaff,
  saveProfile,
  type UserRow,
} from './repository';
import {
  AdmissionsProblemCode,
  type Consent,
  type ListUsersQuery,
  type Profile,
  type RecordConsentRequest,
  type SaveProfileRequest,
  type UserDetail,
  type UserPage,
  type UserSummary,
} from './schemas';

/** The sign-up form is done once the name, gender and country are in (contract: Profile). */
function profileComplete(row: UserRow): boolean {
  return Boolean(row.displayName && row.gender && row.country);
}

/** The signed-in person's own account. Anyone signed in may read their own. */
export async function getAccount(db: Db, user: RequestUser | null): Promise<Account> {
  requireSignedIn(user);
  const row = await findUserById(db, user.id);
  if (!row || row.status === 'deleted') throw ApiProblem.unauthenticated();
  const active = row.status === 'active';
  return {
    id: row.id,
    displayName: row.displayName,
    email: row.email,
    phone: row.phoneE164,
    gender: row.gender as Account['gender'],
    track: row.track as Account['track'],
    locale: row.locale as Account['locale'],
    status: active ? 'active' : 'suspended',
    profileComplete: profileComplete(row),
    permissions: active ? [...new Set(user.grants.map((grant) => grant.permission))].sort() : [],
  };
}

// ---- Profile and consent (#29) ------------------------------------------------
// A person's own data: they need only to be signed in (requireSignedIn), never
// a permission, and the user id always comes from the sign-in, never the request.

const genderLocked = () =>
  new ApiProblem({
    status: 409,
    code: AdmissionsProblemCode.genderLocked,
    title: 'Gender can’t be changed',
    detail: 'Ask the SUFFA office to correct it.',
  });

function toConsent(row: ConsentRow): Consent {
  return {
    policy: row.policy as Consent['policy'],
    version: row.version,
    acceptedAt: row.acceptedAt.toISOString(),
  };
}

function toProfile(row: UserRow, consents: ConsentRow[]): Profile {
  // The latest version agreed to, for each policy (rows come newest first).
  const latest = new Map<string, ConsentRow>();
  for (const consent of consents) {
    const seen = latest.get(consent.policy);
    if (!seen || consent.version > seen.version) latest.set(consent.policy, consent);
  }
  return {
    fullName: row.displayName as string,
    gender: row.gender as Profile['gender'],
    track: row.track as Profile['track'],
    country: row.country as string,
    state: row.state,
    district: row.district,
    place: row.place,
    whatsapp: row.whatsappE164,
    consents: [...latest.values()].map(toConsent),
  };
}

/** The sign-up form as saved, or 404 PROFILE_NOT_FOUND until it is. */
export async function getMyProfile(db: Db, user: RequestUser | null): Promise<Profile> {
  requireSignedIn(user);
  const row = await findUserById(db, user.id);
  if (!row || !profileComplete(row)) {
    throw new ApiProblem({
      status: 404,
      code: AdmissionsProblemCode.profileNotFound,
      title: 'Fill in your details first',
    });
  }
  return toProfile(row, await listConsents(db, user.id));
}

/**
 * Saves the sign-up form (or the profile page). The gender sets the track
 * (men or women) and is locked once saved: a different gender answers 409
 * GENDER_LOCKED, and only staff can correct it.
 */
export async function saveMyProfile(
  db: Db,
  user: RequestUser | null,
  input: SaveProfileRequest,
): Promise<Profile> {
  requireSignedIn(user);
  if (user.status !== 'active') throw ApiProblem.forbidden('This account is suspended.');
  const current = await findUserById(db, user.id);
  if (!current) throw ApiProblem.unauthenticated();
  if (current.gender !== null && current.gender !== input.gender) throw genderLocked();

  const saved = await saveProfile(db, user.id, {
    displayName: input.fullName,
    gender: input.gender,
    country: input.country,
    state: input.state,
    district: input.district,
    place: input.place,
    whatsappE164: input.whatsapp,
  });
  if (!saved) throw ApiProblem.unauthenticated();
  // Another request set a different gender a moment before this one.
  if (saved.gender !== input.gender) throw genderLocked();
  return toProfile(saved, await listConsents(db, user.id));
}

/**
 * Records that the person agreed to a policy version we published. The same
 * version again changes nothing (`created: false`).
 */
export async function recordMyConsent(
  db: Db,
  user: RequestUser | null,
  input: RecordConsentRequest,
  ip: string | null,
): Promise<{ consent: Consent; created: boolean }> {
  requireSignedIn(user);
  if (!POLICY_VERSIONS[input.policy].includes(input.version)) {
    throw new ApiProblem({
      status: 400,
      code: CoreCode.validationFailed,
      title: 'Some fields are not valid',
      errors: [{ field: 'version', code: 'invalid' }],
    });
  }
  const { row, created } = await addConsent(db, {
    userId: user.id,
    policy: input.policy,
    version: input.version,
    ip,
  });
  return { consent: toConsent(row), created };
}

/**
 * For the enrolments module: whether a person may enrol yet. They need the
 * sign-up form saved (which sets the track) and the current privacy policy
 * agreed to (the newest version in policies.ts).
 */
export async function getEnrolmentReadiness(
  db: Db,
  userId: string,
): Promise<{
  exists: boolean;
  profileComplete: boolean;
  track: 'men' | 'women' | null;
  policyAccepted: boolean;
}> {
  const row = await findUserById(db, userId);
  if (!row || row.status === 'deleted') {
    return { exists: false, profileComplete: false, track: null, policyAccepted: false };
  }
  const current = POLICY_VERSIONS.privacy_policy.at(-1);
  const agreed = await listConsents(db, userId);
  return {
    exists: true,
    profileComplete: profileComplete(row),
    track: row.track === 'men' || row.track === 'women' ? row.track : null,
    policyAccepted: agreed.some(
      (consent) => consent.policy === 'privacy_policy' && consent.version === current,
    ),
  };
}

/**
 * Names and tracks of people, for other modules' staff lists (audit log,
 * enrolments, payments). The caller has already checked the staff member's
 * permission and applies the women's-track rule to its own rows.
 */
export async function getPeople(
  db: Db,
  ids: readonly string[],
): Promise<Map<string, { id: string; fullName: string | null; track: 'men' | 'women' | null }>> {
  const rows = await findPeople(db, ids);
  return new Map(
    rows.map((row) => [row.id, { ...row, track: row.track as 'men' | 'women' | null }]),
  );
}

// ---- Staff: the users list (#34) ------------------------------------------------

function toUserSummary(row: UserRow): UserSummary {
  return {
    id: row.id,
    fullName: row.displayName,
    gender: row.gender as UserSummary['gender'],
    track: row.track as UserSummary['track'],
    phone: row.phoneE164,
    email: row.email,
    whatsapp: row.whatsappE164,
    country: row.country,
    status: row.status as UserSummary['status'],
    profileComplete: profileComplete(row),
    createdAt: row.createdAt.toISOString(),
  };
}

/**
 * Staff with `student.view` find people by name, email or phone number. People
 * on the women's track (or with no track yet) appear only for staff with
 * `women_track.view`, and showing them writes an audit line (docs/02 §2).
 */
export async function listUsers(
  db: Db,
  staff: RequestUser | null,
  query: ListUsersQuery,
  ip: string | null,
): Promise<UserPage> {
  can(staff, 'student.view');
  const found = await listUsersForStaff(db, query, trackFilter(schema.users.track, staff));
  const { rows, nextCursor } = toPage(found, query.limit);
  const women = rows.filter((row) => row.track !== 'men').map((row) => row.id);
  if (women.length > 0) {
    await recordAudit(db, {
      actorUserId: staff.id,
      action: 'user.list_viewed',
      entityType: 'user',
      ip,
      track: 'women',
      meta: { userIds: women },
    });
  }
  return { items: rows.map(toUserSummary), nextCursor };
}

/** One person, for staff with `student.view`; 404 when hidden by the women's-track rule. */
export async function getUserForStaff(
  db: Db,
  staff: RequestUser | null,
  userId: string,
  ip: string | null,
): Promise<UserDetail> {
  can(staff, 'student.view');
  const row = await findUserById(db, userId);
  if (!row) throw ApiProblem.notFound();
  assertTrackVisible(staff, row.track as UserSummary['track']);
  if (row.track !== 'men') {
    await recordAudit(db, {
      actorUserId: staff.id,
      action: 'user.viewed',
      entityType: 'user',
      entityId: row.id,
      ip,
      track: 'women',
    });
  }
  const profile = toProfile(row, await listConsents(db, row.id));
  return {
    ...toUserSummary(row),
    state: row.state,
    district: row.district,
    place: row.place,
    consents: profile.consents,
    roles: await listRoleCodes(db, row.id),
  };
}

/** Where to email a person, and in which language (for the notifications module). */
export async function getContact(
  db: Db,
  userId: string,
): Promise<{ email: string | null; fullName: string | null; locale: Locale } | undefined> {
  const row = await findUserById(db, userId);
  if (!row) return undefined;
  const locale = (locales as readonly string[]).includes(row.locale)
    ? (row.locale as Locale)
    : defaultLocale;
  return { email: row.email, fullName: row.displayName, locale };
}
