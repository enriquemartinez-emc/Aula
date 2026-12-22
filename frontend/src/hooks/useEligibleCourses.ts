import { useQuery } from '@tanstack/react-query';
import type { EligibleCourseSummary, EnrolledSectionSummary } from '@/client';
import { getEligibleCoursesOptions } from '@/client/@tanstack/react-query.gen';
import { useCurrentStudentId } from '@/hooks/useCurrentStudentId';
import { describeError } from '@/lib/errors';
import { groupBySemester, type SemesterGroup } from '@/lib/groupBySemester';

export type EligibleCoursesState =
  | { status: 'loading' }
  | { status: 'error'; message: string; isRetrying: boolean; retry: () => void }
  | {
      status: 'ready';
      /** Every eligible course, in the API's order. Can be empty. */
      courses: EligibleCourseSummary[];
      groups: SemesterGroup<EligibleCourseSummary>[];
      /** Courses the student is already enrolled in. */
      enrolled: EnrolledSectionSummary[];
    };

export type UseEligibleCourses = {
  /** "Ana Rivera · Semester 3"; undefined until the student is known. */
  studentLabel: string | undefined;
  state: EligibleCoursesState;
};

/** The student's eligible courses as a screen state: data access, derivation and retry. */
export function useEligibleCourses(): UseEligibleCourses {
  const studentId = useCurrentStudentId();
  const query = useQuery(getEligibleCoursesOptions({ path: { studentId } }));

  if (query.isPending) {
    return { studentLabel: undefined, state: { status: 'loading' } };
  }

  if (query.isError) {
    return {
      studentLabel: undefined,
      state: {
        status: 'error',
        message: describeError(query.error),
        isRetrying: query.isFetching,
        retry: () => void query.refetch(),
      },
    };
  }

  const { student, courses, enrolled } = query.data;

  return {
    studentLabel: `${student.name} · Semester ${student.currentSemester}`,
    state: {
      status: 'ready',
      courses,
      groups: groupBySemester(courses),
      enrolled,
    },
  };
}
