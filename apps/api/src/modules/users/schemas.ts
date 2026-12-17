// The users module's request and response schemas, from packages/contracts.
export { Account, AccountProblemCode } from '@suffa/contracts/account';
export {
  AdmissionsProblemCode,
  Consent,
  type ConsentPolicy,
  Profile,
  RecordConsentRequest,
  SaveProfileRequest,
} from '@suffa/contracts/admissions';
export {
  ListUsersQuery,
  UserDetail,
  UserPage,
  type UserSummary,
} from '@suffa/contracts/staff';
