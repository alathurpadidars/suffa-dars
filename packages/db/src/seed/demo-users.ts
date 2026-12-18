/**
 * Made-up people for development and tests only, never production (AGENTS.md
 * rule 3). `.test` addresses can never receive email, and the +91 00000 001NN
 * numbers cannot belong to anyone. On a laptop, `pnpm auth:token <phone>` signs
 * in as one of them on the Firebase Auth emulator (it gives the emulator account
 * the Firebase id below).
 */
export type DemoUser = {
  firebaseUid: string;
  email: string;
  /** E.164; made up. */
  phone: string;
  displayName: string;
  gender: 'male' | 'female';
  roles: readonly string[];
};

export const DEMO_USERS: readonly DemoUser[] = [
  {
    firebaseUid: 'demo-student-men',
    email: 'student.men@suffa.test',
    phone: '+910000000101',
    displayName: 'Demo Student (men)',
    gender: 'male',
    roles: ['student'],
  },
  {
    firebaseUid: 'demo-student-women',
    email: 'student.women@suffa.test',
    phone: '+910000000102',
    displayName: 'Demo Student (women)',
    gender: 'female',
    roles: ['student'],
  },
  {
    firebaseUid: 'demo-teacher',
    email: 'teacher@suffa.test',
    phone: '+910000000103',
    displayName: 'Demo Ustad',
    gender: 'male',
    roles: ['teacher'],
  },
  {
    firebaseUid: 'demo-support',
    email: 'support@suffa.test',
    phone: '+910000000104',
    displayName: 'Demo Support',
    gender: 'male',
    roles: ['support'],
  },
  {
    firebaseUid: 'demo-support-women',
    email: 'support.women@suffa.test',
    phone: '+910000000105',
    displayName: "Demo Support (women's track)",
    gender: 'female',
    roles: ['support', 'women_track_access'],
  },
  {
    firebaseUid: 'demo-finance',
    email: 'finance@suffa.test',
    phone: '+910000000106',
    displayName: 'Demo Finance',
    gender: 'male',
    roles: ['finance'],
  },
  {
    firebaseUid: 'demo-admin',
    email: 'admin@suffa.test',
    phone: '+910000000107',
    displayName: 'Demo Admin',
    gender: 'male',
    roles: ['admin'],
  },
  {
    firebaseUid: 'demo-super-admin',
    email: 'super.admin@suffa.test',
    phone: '+910000000108',
    displayName: 'Demo Super Admin',
    gender: 'male',
    roles: ['super_admin'],
  },
];
