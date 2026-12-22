import type { GetStudentResponse, GradableCourse, GradeResult } from '@/client';

type Student = Pick<GetStudentResponse, 'id' | 'name' | 'currentSemester'>;

/** A change the admin asked for, waiting to be confirmed. None of them can be undone. */
export type Change =
  | {
      kind: 'grade';
      student: Student;
      course: GradableCourse;
      result: GradeResult;
    }
  | { kind: 'semester'; student: Student; semester: number };

export type Confirmation = {
  title: string;
  description: string;
  confirmLabel: string;
};

/** The semester a student would move to; undefined when they are in the last one. */
export function nextSemester(
  student: Pick<GetStudentResponse, 'currentSemester'>,
  lastSemester: number,
): number | undefined {
  return student.currentSemester < lastSemester
    ? student.currentSemester + 1
    : undefined;
}

export function describeConfirmation(change: Change): Confirmation {
  const { name } = change.student;

  if (change.kind === 'semester') {
    return {
      title: `Move ${name} to semester ${change.semester}?`,
      description: "A student can't be moved back to an earlier semester.",
      confirmLabel: 'Move',
    };
  }

  const passed = change.result === 'Passed';

  return {
    title: `${passed ? 'Pass' : 'Fail'} ${name} in ${change.course.name}?`,
    description: `This ends the enrollment in ${change.course.code} and frees the seat. Grades can't be changed afterwards.`,
    confirmLabel: passed ? 'Record pass' : 'Record fail',
  };
}
