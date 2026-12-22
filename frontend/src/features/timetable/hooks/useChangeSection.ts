import { useMutation } from '@tanstack/react-query';
import type { EnrolledSectionSummary } from '@/client';
import { changeSectionMutation } from '@/client/@tanstack/react-query.gen';
import { moveAvailability } from '../lib/availability';
import { describeEnrollmentFailure } from '../lib/enrollmentFailure';
import { enrolledToBooked } from '../lib/sections';
import { useRefreshTimetable } from './useRefreshTimetable';
import type { TimetableNotifier } from './useTimetableNotifier';

/** Moves an enrolled course to another of its sections. */
export function useChangeSection(
  enrolled: readonly EnrolledSectionSummary[],
  notifier: TimetableNotifier,
) {
  const refresh = useRefreshTimetable();
  const codeOf = (courseId: number) =>
    enrolled.find((e) => e.courseId === courseId)?.code;

  const mutation = useMutation({
    ...changeSectionMutation(),
    onSuccess: (_, { path }) =>
      notifier.succeeded('move', codeOf(path.courseId) ?? ''),
    onError: (error) =>
      notifier.failed('move', describeEnrollmentFailure(error, codeOf)),
    onSettled: refresh,
  });

  function move(courseId: number, sectionId: number) {
    if (mutation.isPending) return;

    const current = enrolled.find((e) => e.courseId === courseId);
    const section = current?.sections.find((s) => s.id === sectionId);
    // Dropped back where it was: nothing to do.
    if (!current || !section || current.sectionId === sectionId) return;

    const booked = enrolled.map(enrolledToBooked);
    if (moveAvailability(courseId, section, booked).kind !== 'available') {
      return;
    }

    mutation.mutate({ path: { courseId }, body: { sectionId } });
  }

  return { move };
}
