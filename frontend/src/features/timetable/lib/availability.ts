import type { MeetingSummary } from '@/client';
import { findConflicts, type Booked, type Conflict } from './conflicts';

export type SectionAvailability =
  | { kind: 'available' }
  /** This is the section the student picked for the course. */
  | { kind: 'selected' }
  | { kind: 'full' }
  | { kind: 'conflict'; conflict: Conflict; withEnrolled: boolean };

type AvailabilityContext = {
  /** The section already picked for this course, if any. */
  selectedSectionId: number | null;
  /** Everything in the timetable, this course included. */
  placed: readonly Booked[];
  /** Courses the student is already enrolled in. */
  enrolled: readonly Booked[];
};

/**
 * Whether a section can be picked. A course's own pick never blocks its other section (switching),
 * and a full course can't be newly picked.
 */
export function sectionAvailability(
  course: { id: number; seatsLeft: number },
  section: { id: number; meetings: readonly MeetingSummary[] },
  { selectedSectionId, placed, enrolled }: AvailabilityContext,
): SectionAvailability {
  if (section.id === selectedSectionId) return { kind: 'selected' };
  if (course.seatsLeft <= 0) return { kind: 'full' };

  const others = placed.filter((booked) => booked.courseId !== course.id);
  const inTimetable = findConflicts(section.meetings, others)[0];
  if (inTimetable) {
    return { kind: 'conflict', conflict: inTimetable, withEnrolled: false };
  }

  const withEnrolled = findConflicts(section.meetings, enrolled)[0];
  if (withEnrolled) {
    return { kind: 'conflict', conflict: withEnrolled, withEnrolled: true };
  }

  return { kind: 'available' };
}
