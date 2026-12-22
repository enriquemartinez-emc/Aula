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

  const conflict = findConflicts(section.meetings, enrolled)[0];
  return conflict ? { kind: 'conflict', conflict } : { kind: 'available' };
}
