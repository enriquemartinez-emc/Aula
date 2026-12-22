import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  confirmEnrollmentMutation,
  getEligibleCoursesQueryKey,
} from '@/client/@tanstack/react-query.gen';
import { useCurrentStudentId } from '@/hooks/useCurrentStudentId';
import {
  describeEnrollmentFailure,
  type EnrollmentFailure,
} from '../lib/enrollmentFailure';
import type { PlacedSelection } from '../lib/selection';
import { useTimetableStore } from './useTimetableStore';

/** How the screen tells the student the outcome. The UI decides how (toasts); the hook decides when. */
export type EnrollmentNotifier = {
  confirmed: (courseCodes: string[]) => void;
  failed: (failure: EnrollmentFailure) => void;
};

/** Submits the draft as an enrollment; on success the draft is cleared and eligibility is refetched. */
export function useConfirmEnrollment(
  placed: readonly PlacedSelection[],
  notifier: EnrollmentNotifier,
) {
  const studentId = useCurrentStudentId();
  const queryClient = useQueryClient();
  const clearDraft = useTimetableStore((state) => state.clear);

  const mutation = useMutation({
    ...confirmEnrollmentMutation(),
    onSuccess: (data) => {
      clearDraft();
      notifier.confirmed(data.enrolled.map((course) => course.code));
      // Returned so the mutation stays pending until the enrolled courses leave the list.
      return queryClient.invalidateQueries({
        queryKey: getEligibleCoursesQueryKey({ path: { studentId } }),
      });
    },
    onError: (error) => {
      notifier.failed(
        describeEnrollmentFailure(
          error,
          (courseId) =>
            placed.find((p) => p.course.id === courseId)?.course.code,
        ),
      );
    },
  });

  return {
    isSubmitting: mutation.isPending,
    confirm: () =>
      mutation.mutate({
        path: { studentId },
        body: {
          selections: placed.map(({ course, section }) => ({
            courseId: course.id,
            sectionId: section.id,
          })),
        },
      }),
  };
}
