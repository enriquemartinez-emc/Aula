import type { MeetingSummary } from '@/client';
import { findConflicts, type Booked, type Conflict } from './conflicts';

export type SectionAvailability =
  | { kind: 'available' }
  | { kind: 'full' }
  /** Overlaps a course the student is already enrolled in. */
  | { kind: 'conflict'; conflict: Conflict };

/** Whether a section can be enrolled in: the course needs a free seat and the meetings must not overlap an enrolled course. */
export function sectionAvailability(
  course: { seatsLeft: number },
  section: { meetings: readonly MeetingSummary[] },
  enrolled: readonly Booked[],
): SectionAvailability {
  if (course.seatsLeft <= 0) return { kind: 'full' };

  return overlapAvailability(section, enrolled);
}

/**
 * Whether an enrolled course can move to a section: it must not overlap the student's other courses.
 * Seats don't matter, since the student already holds one.
 */
export function moveAvailability(
  courseId: number,
  section: { meetings: readonly MeetingSummary[] },
  enrolled: readonly Booked[],
): SectionAvailability {
  return overlapAvailability(
    section,
    enrolled.filter((booked) => booked.courseId !== courseId),
  );
}

function overlapAvailability(
  section: { meetings: readonly MeetingSummary[] },
  enrolled: readonly Booked[],
): SectionAvailability {
  const conflict = findConflicts(section.meetings, enrolled)[0];
  return conflict ? { kind: 'conflict', conflict } : { kind: 'available' };
}
