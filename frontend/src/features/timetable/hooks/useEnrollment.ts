import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { EligibleCourseSummary } from '@/client';
import {
  confirmEnrollmentMutation,
  getEligibleCoursesQueryKey,
} from '@/client/@tanstack/react-query.gen';
import { useCurrentStudentId } from '@/hooks/useCurrentStudentId';
import { sectionAvailability } from '../lib/availability';
import type { Booked } from '../lib/conflicts';
import {
  describeEnrollmentFailure,
  type EnrollmentFailure,
} from '../lib/enrollmentFailure';

/** How the screen tells the student the outcome. The UI decides how (toasts); the hook decides when. */
export type EnrollmentNotifier = {
  enrolled: (courseCodes: string[]) => void;
  failed: (failure: EnrollmentFailure) => void;
};

/** Enrolls the student in one section of one course, and refreshes what the server says afterwards. */
export function useEnrollment(
  courses: readonly EligibleCourseSummary[],
  enrolled: readonly Booked[],
  notifier: EnrollmentNotifier,
) {
  const studentId = useCurrentStudentId();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    ...confirmEnrollmentMutation(),
    onSuccess: (data) =>
      notifier.enrolled(data.enrolled.map((course) => course.code)),
    onError: (error) =>
      notifier.failed(
        describeEnrollmentFailure(
          error,
          (courseId) => courses.find((course) => course.id === courseId)?.code,
        ),
      ),
    // Success or rejection, the server's view is the truth: a rejection often means the list is stale.
    // Returned so the mutation stays pending until the refetch lands, which also ignores double drops.
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: getEligibleCoursesQueryKey({ path: { studentId } }),
      }),
  });

  function enroll(courseId: number, sectionId: number) {
    if (mutation.isPending) return;

    const course = courses.find((c) => c.id === courseId);
    const section = course?.sections.find((s) => s.id === sectionId);
    if (!course || !section) return;

    // The calendar only offers droppable sections; this keeps the rule true for any caller.
    if (sectionAvailability(course, section, enrolled).kind !== 'available') {
      return;
    }

    mutation.mutate({
      path: { studentId },
      body: { selections: [{ courseId, sectionId }] },
    });
  }

  return { enroll, isEnrolling: mutation.isPending };
}
