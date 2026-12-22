// No auth yet: the single seeded student (Ana) is always the current student.
// Authentication will replace this hook's body; callers won't change.
const DEMO_STUDENT_ID = 1;

export function useCurrentStudentId(): number {
  return DEMO_STUDENT_ID;
}
