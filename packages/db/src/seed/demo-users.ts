/**
 * Made-up people for development and tests only, never production (AGENTS.md
 * rule 3). `.test` addresses can never receive email. The Firebase ids match the
 * accounts the Firebase Auth emulator seed creates, once sign-in lands.
 */
export type DemoUser = {
  firebaseUid: string;
  email: string;
  displayName: string;
  gender: 'male' | 'female';
  roles: readonly string[];
};

export const DEMO_USERS: readonly DemoUser[] = [
  {
    firebaseUid: 'demo-student-men',
    email: 'student.men@suffa.test',
    displayName: 'Demo Student (men)',
    gender: 'male',
    roles: ['student'],
  },
  {
    firebaseUid: 'demo-student-women',
    email: 'student.women@suffa.test',
    displayName: 'Demo Student (women)',
    gender: 'female',
    roles: ['student'],
  },
  {
    firebaseUid: 'demo-teacher',
    email: 'teacher@suffa.test',
    displayName: 'Demo Ustad',
    gender: 'male',
    roles: ['teacher'],
  },
  {
    firebaseUid: 'demo-support',
    email: 'support@suffa.test',
    displayName: 'Demo Support',
    gender: 'male',
    roles: ['support'],
  },
  {
    firebaseUid: 'demo-support-women',
    email: 'support.women@suffa.test',
    displayName: "Demo Support (women's track)",
    gender: 'female',
    roles: ['support', 'women_track_access'],
  },
  {
    firebaseUid: 'demo-finance',
    email: 'finance@suffa.test',
    displayName: 'Demo Finance',
    gender: 'male',
    roles: ['finance'],
  },
  {
    firebaseUid: 'demo-admin',
    email: 'admin@suffa.test',
    displayName: 'Demo Admin',
    gender: 'male',
    roles: ['admin'],
  },
  {
    firebaseUid: 'demo-super-admin',
    email: 'super.admin@suffa.test',
    displayName: 'Demo Super Admin',
    gender: 'male',
    roles: ['super_admin'],
  },
];
