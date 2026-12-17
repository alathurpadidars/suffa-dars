/**
 * Roles and permissions, from the matrix in docs/02-users-and-roles.md §3.
 * Code checks permissions, never role names (AGENTS.md rule 7), so a new role
 * needs no code change. Change this list in a reviewed pull request and update
 * docs/02 in the same PR.
 */

export const PERMISSIONS = {
  'lesson.watch': 'Watch the lessons of a course, batch or subject in scope',
  'doubt.ask': 'Ask a doubt in a subject chat of your own batch',
  'doubt.answer': 'Answer doubts in subjects in scope',
  'curriculum.manage': 'Create and edit courses, subjects and lessons',
  'media.upload': 'Upload lesson recordings and files',
  'media.publish': 'Publish lessons to students',
  'schedule.manage': 'Set when lessons open for a batch',
  'attendance.manage': 'Mark or correct attendance',
  'assessment.manage': 'Create quizzes and exams, and grade them',
  'result.publish': 'Publish results',
  'certificate.issue': 'Issue certificates',
  'student.view': 'See student profiles in scope',
  'enrolment.manage': 'Enrol a student by hand, with a reason (audited)',
  'payment.view': 'See payments',
  'payment.refund': 'Approve refunds',
  'expense.manage': 'Record expenses',
  'report.view': 'See reports and dashboards',
  'user.manage': 'Suspend users and correct their profiles',
  'role.assign': 'Give and take roles, except super admin',
  'content.manage': 'Edit site pages and announcements',
  'audit.view': 'Read the audit log',
  'women_track.view':
    "See women's-track students, payments and doubts; every read is in the audit log",
  'system.manage': 'Feature flags and system settings',
  'user.impersonate': 'See the app as another user, to debug (audited)',
} as const;

export type PermissionCode = keyof typeof PERMISSIONS;

export type RoleSeed = {
  code: string;
  name: string;
  description: string;
  permissions: readonly PermissionCode[];
};

const ALL = Object.keys(PERMISSIONS) as PermissionCode[];

export const ROLES: readonly RoleSeed[] = [
  {
    code: 'student',
    name: 'Student',
    description: 'Learns in the batch they are enrolled in (given per batch)',
    permissions: ['lesson.watch', 'doubt.ask'],
  },
  {
    code: 'teacher',
    name: 'Ustad / Ustada',
    description: 'Teaches assigned subjects and answers their doubts',
    permissions: [
      'lesson.watch',
      'doubt.answer',
      'media.upload',
      'attendance.manage',
      'assessment.manage',
      'student.view',
    ],
  },
  {
    code: 'guest_teacher',
    name: 'Guest teacher',
    description: 'One course or lesson, for a limited time',
    permissions: ['lesson.watch'],
  },
  {
    code: 'ta',
    name: 'Teaching assistant',
    description: 'Answers routine doubts in assigned batches',
    permissions: ['lesson.watch', 'doubt.answer', 'student.view'],
  },
  {
    code: 'academic_coordinator',
    name: 'Academic coordinator',
    description: 'Schedule, attendance and messages for assigned batches',
    permissions: [
      'lesson.watch',
      'schedule.manage',
      'attendance.manage',
      'student.view',
      'content.manage',
    ],
  },
  {
    code: 'academic_manager',
    name: 'Academic manager',
    description: 'Curriculum, teachers, results and certificates',
    permissions: [
      'lesson.watch',
      'doubt.answer',
      'curriculum.manage',
      'media.upload',
      'media.publish',
      'schedule.manage',
      'attendance.manage',
      'assessment.manage',
      'result.publish',
      'certificate.issue',
      'student.view',
      'report.view',
      'content.manage',
    ],
  },
  {
    code: 'media_editor',
    name: 'Media editor',
    description: 'Uploads, edits and publishes lesson media',
    permissions: ['lesson.watch', 'media.upload', 'media.publish'],
  },
  {
    code: 'content_editor',
    name: 'Content editor',
    description: 'Edits the public site and announcements',
    permissions: ['content.manage'],
  },
  {
    code: 'support',
    name: 'Support agent',
    description: 'Helps students; sees profiles and payment status',
    permissions: ['student.view', 'payment.view'],
  },
  {
    code: 'finance',
    name: 'Finance officer',
    description: 'Payments, refunds, expenses; enrols by hand after a confirmed payment',
    permissions: [
      'student.view',
      'enrolment.manage',
      'payment.view',
      'payment.refund',
      'expense.manage',
      'report.view',
    ],
  },
  {
    code: 'committee',
    name: 'Committee member',
    description: 'Reads dashboards, reports and the audit log',
    permissions: ['lesson.watch', 'report.view', 'audit.view'],
  },
  {
    code: 'admin',
    name: 'Admin',
    description: 'Runs the platform day to day, except system settings',
    permissions: [
      'lesson.watch',
      'curriculum.manage',
      'media.upload',
      'media.publish',
      'schedule.manage',
      'attendance.manage',
      'student.view',
      'enrolment.manage',
      'payment.view',
      'payment.refund',
      'report.view',
      'user.manage',
      'role.assign',
      'content.manage',
      'audit.view',
    ],
  },
  {
    code: 'women_track_access',
    name: "Women's track access",
    description:
      "Given on top of a staff role to the few staff who may see women's-track personal data",
    permissions: ['women_track.view'],
  },
  {
    code: 'super_admin',
    name: 'Super admin',
    description: 'Everything, including system settings (every action is audited)',
    permissions: ALL,
  },
];
