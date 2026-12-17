// Events this module sends to other modules (`course.<past-tense verb>`).
// None yet: the catalogue is read-only until the super admin dashboard edits
// courses and plans (phase 2), which will send `course.plan_changed`.
export const courseEvents = {} as const;
