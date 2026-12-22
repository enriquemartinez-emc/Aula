import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import type { EnrolledSectionSummary } from '@/client';
import { dropCourseMutation } from '@/client/@tanstack/react-query.gen';
import { describeEnrollmentFailure } from '../lib/enrollmentFailure';
import { useRefreshTimetable } from './useRefreshTimetable';
import type { TimetableNotifier } from './useTimetableNotifier';

/** Dropping is asked for first and sent only once confirmed. */
export function useDropCourse(
  enrolled: readonly EnrolledSectionSummary[],
  notifier: TimetableNotifier,
) {
  const [requestedId, setRequestedId] = useState<number | null>(null);
  const refresh = useRefreshTimetable();
  const codeOf = (courseId: number) =>
    enrolled.find((e) => e.courseId === courseId)?.code;

  const mutation = useMutation({
    ...dropCourseMutation(),
    onSuccess: (_, { path }) =>
      notifier.succeeded('drop', codeOf(path.courseId) ?? ''),
    onError: (error) =>
      notifier.failed('drop', describeEnrollmentFailure(error, codeOf)),
    onSettled: refresh,
  });

  return {
    /** The course waiting for confirmation, if any. */
    requested: enrolled.find((e) => e.courseId === requestedId),
    request: setRequestedId,
    cancel: () => setRequestedId(null),
    confirm: () => {
      if (requestedId !== null && !mutation.isPending) {
        mutation.mutate({ path: { courseId: requestedId } });
      }
      setRequestedId(null);
    },
  };
}
