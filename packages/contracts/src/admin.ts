import { z } from 'zod';

// Admin overview counts. Owner: reports (seat D). Status: PROPOSED.
//
//   GET /v1/admin/overview  ->  AdminOverview
//
// The API counts only what the signed-in staff member may see: without
// `women_track.view`, women's-track students, payments and doubts are left out
// and `students.women` is null (CLAUDE.md rule 6).

export const AdminOverview = z.object({
  students: z.object({
    total: z.int().nonnegative(),
    men: z.int().nonnegative(),
    women: z.int().nonnegative().nullable(),
  }),
  enrolments: z.object({
    active: z.int().nonnegative(),
    pendingPayment: z.int().nonnegative(),
  }),
  payments: z.object({ captured: z.int().nonnegative() }),
  doubts: z.object({ open: z.int().nonnegative() }),
  classes: z.object({ published: z.int().nonnegative(), draft: z.int().nonnegative() }),
});
export type AdminOverview = z.infer<typeof AdminOverview>;

/** Permission codes the admin screens use (docs/02 section 3: check permissions, not roles). */
export const AdminPermission = {
  classEdit: 'class.edit',
  classPublish: 'class.publish',
  studentView: 'student.view',
  studentCreate: 'student.create',
  paymentView: 'payment.view',
  doubtView: 'doubt.view',
  doubtAnswer: 'doubt.answer',
  womenTrackView: 'women_track.view',
} as const;
export type AdminPermission = (typeof AdminPermission)[keyof typeof AdminPermission];

/** The signed-in staff member and their permissions, from GET /v1/admin/me. (Students use GET /v1/me, which returns `Me` in learner.ts.) */
export const StaffMe = z.object({
  id: z.uuid(),
  displayName: z.string(),
  permissions: z.array(z.string()),
});
export type StaffMe = z.infer<typeof StaffMe>;
