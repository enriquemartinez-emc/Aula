import { useMemo } from 'react';
import type { EligibleCourseSummary, EnrolledSectionSummary } from '@/client';
import { sectionAvailability } from '../lib/availability';
import {
  enrolledToBooked,
  placedToBooked,
  resolvePlaced,
} from '../lib/selection';
import { useTimetableStore } from './useTimetableStore';

/** The draft timetable over the loaded courses: what is placed, and picking or removing a section. */
export function useTimetable(
  courses: readonly EligibleCourseSummary[],
  enrolled: readonly EnrolledSectionSummary[],
) {
  const selections = useTimetableStore((state) => state.selections);
  const selectInStore = useTimetableStore((state) => state.select);
  const remove = useTimetableStore((state) => state.remove);

  // A pick whose course or section vanished on a refetch drops out here.
  const placed = useMemo(
    () => resolvePlaced(selections, courses),
    [selections, courses],
  );
  const enrolledBooked = useMemo(
    () => enrolled.map(enrolledToBooked),
    [enrolled],
  );

  function select(courseId: number, sectionId: number) {
    const course = courses.find((c) => c.id === courseId);
    const section = course?.sections.find((s) => s.id === sectionId);
    if (!course || !section) return;

    const availability = sectionAvailability(course, section, {
      selectedSectionId:
        placed.find((p) => p.course.id === courseId)?.section.id ?? null,
      placed: placed.map(placedToBooked),
      enrolled: enrolledBooked,
    });
    // The UI disables blocked sections; this keeps the rule true for any caller.
    if (availability.kind === 'available') selectInStore(courseId, sectionId);
  }

  return {
    placed,
    enrolledBooked,
    credits: placed.reduce((total, p) => total + p.course.credits, 0),
    select,
    remove,
  };
}
