import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  confirmEnrollmentMutation,
  getEligibleCoursesQueryKey,
} from '@/client/@tanstack/react-query.gen';
import { useCurrentStudentId } from '@/hooks/useCurrentStudentId';
import type { TimetableCourse } from '../lib/conflicts';
import {
  describeEnrollmentFailure,
  type EnrollmentFailure,
} from '../lib/enrollmentFailure';
import { useTimetableStore } from './useTimetableStore';

export type ConfirmationState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'confirmed'; courses: string[] }
  | { status: 'failed'; failure: EnrollmentFailure };

/** Submits the draft as an enrollment; on success the draft is cleared and eligibility is refetched. */
export function useConfirmEnrollment(
  courses: readonly TimetableCourse[],
  courseIds: readonly number[],
) {
  const studentId = useCurrentStudentId();
  const queryClient = useQueryClient();
  const clearDraft = useTimetableStore((state) => state.clear);

  const mutation = useMutation({
    ...confirmEnrollmentMutation(),
    onSuccess: () => {
      clearDraft();
      // Returned so the mutation stays pending until the enrolled courses leave the list.
      return queryClient.invalidateQueries({
        queryKey: getEligibleCoursesQueryKey({ path: { studentId } }),
      });
    },
  });

  const state = ((): ConfirmationState => {
    if (mutation.isPending) return { status: 'submitting' };
    if (mutation.isSuccess) {
      return {
        status: 'confirmed',
        courses: mutation.data.enrolled.map((course) => course.code),
      };
    }
    if (mutation.isError) {
      return {
        status: 'failed',
        failure: describeEnrollmentFailure(
          mutation.error,
          (courseId) => courses.find((course) => course.id === courseId)?.code,
        ),
      };
    }
    return { status: 'idle' };
  })();

  return {
    state,
    confirm: () =>
      mutation.mutate({
        path: { studentId },
        body: { courseIds: [...courseIds] },
      }),
    reset: mutation.reset,
  };
}
