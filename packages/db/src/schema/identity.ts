// module: users (lane 2 after phase 1). Who someone is, and what they may do.
// Permissions are checked by code (`can()`), never role names (AGENTS.md rule 7).
import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  date,
  index,
  inet,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { id, timestamps } from './columns';

/**
 * One person. Sign-in is Firebase Authentication (docs/decision-log.md D-08):
 * `firebase_uid` links the Firebase user to ours. The sign-up form (#29) fills
 * in the name, gender and where they live; their consents are in `consents`.
 */
export const users = pgTable(
  'users',
  {
    id: id(),
    firebaseUid: text('firebase_uid').notNull().unique(),
    // PII
    email: text('email'),
    // PII: E.164, e.g. +971501234567
    phoneE164: text('phone_e164').unique(),
    // PII: the full name from the sign-up form (or from Google until then)
    displayName: text('display_name'),
    // PII: chosen at sign-up; decides the track. Only an admin corrects it.
    gender: text('gender'),
    /** Men's or women's track, always from gender, never set by hand. */
    track: text('track').generatedAlwaysAs(
      sql`case "gender" when 'female' then 'women' when 'male' then 'men' end`,
    ),
    // PII: where the student lives now, ISO 3166-1 alpha-2, e.g. IN, AE
    country: text('country'),
    // PII
    state: text('state'),
    // PII
    district: text('district'),
    // PII: town or village
    place: text('place'),
    // PII: E.164
    whatsappE164: text('whatsapp_e164'),
    status: text('status').notNull().default('active'),
    locale: text('locale').notNull().default('ml'),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex('users_email_lower_unique').on(sql`lower(${t.email})`),
    check('users_gender_check', sql`${t.gender} in ('male', 'female')`),
    check('users_status_check', sql`${t.status} in ('active', 'suspended', 'deleted')`),
    check('users_locale_check', sql`${t.locale} in ('ml', 'en', 'ar')`),
    check('users_phone_e164_check', sql`${t.phoneE164} ~ '^\\+[1-9][0-9]{7,14}$'`),
    check('users_whatsapp_e164_check', sql`${t.whatsappE164} ~ '^\\+[1-9][0-9]{7,14}$'`),
    check('users_country_check', sql`${t.country} ~ '^[A-Z]{2}$'`),
  ],
);

/**
 * A person's agreement to a policy, kept as proof (DPDP Act, docs/19). Written
 * once, never changed: agreeing to a new version adds a row.
 */
export const consents = pgTable(
  'consents',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    policy: text('policy').notNull(),
    /** The "Effective date" printed on the policy. */
    version: date('version').notNull(),
    acceptedAt: timestamp('accepted_at', { withTimezone: true }).notNull().defaultNow(),
    // PII: the internet address it was given from
    ip: inet('ip'),
  },
  (t) => [
    unique('consents_user_policy_version_unique').on(t.userId, t.policy, t.version),
    check('consents_policy_check', sql`${t.policy} in ('privacy_policy')`),
  ],
);

/** A named set of permissions, e.g. "teacher". Roles add up: one person can hold several. */
export const roles = pgTable('roles', {
  id: id(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  /** Made by the seed; the super admin dashboard cannot delete it. */
  isSystem: boolean('is_system').notNull().default(false),
  ...timestamps(),
});

/** One thing someone may do, e.g. `doubt.answer`. The list is in src/seed/permissions.ts. */
export const permissions = pgTable('permissions', {
  code: text('code').primaryKey(),
  description: text('description').notNull(),
});

export const rolePermissions = pgTable(
  'role_permissions',
  {
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    permissionCode: text('permission_code')
      .notNull()
      .references(() => permissions.code, { onDelete: 'cascade' }),
  },
  (t) => [
    primaryKey({ columns: [t.roleId, t.permissionCode] }),
    index('role_permissions_permission_code_idx').on(t.permissionCode),
  ],
);

/**
 * A role given to a person, everywhere (`global`) or only for one course, batch or
 * subject. Example: teacher of the Fiqh subject only.
 */
export const userRoles = pgTable(
  'user_roles',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    scopeType: text('scope_type').notNull().default('global'),
    scopeId: uuid('scope_id'),
    grantedBy: uuid('granted_by').references(() => users.id, { onDelete: 'set null' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    ...timestamps(),
  },
  (t) => [
    unique('user_roles_unique').on(t.userId, t.roleId, t.scopeType, t.scopeId).nullsNotDistinct(),
    index('user_roles_role_id_idx').on(t.roleId),
    index('user_roles_granted_by_idx').on(t.grantedBy),
    check(
      'user_roles_scope_type_check',
      sql`${t.scopeType} in ('global', 'course', 'batch', 'subject')`,
    ),
    check('user_roles_scope_id_check', sql`(${t.scopeType} = 'global') = (${t.scopeId} is null)`),
  ],
);
