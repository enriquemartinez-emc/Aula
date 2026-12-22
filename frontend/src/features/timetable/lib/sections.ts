import type { EnrolledSectionSummary } from '@/client';
import type { Booked } from './conflicts';

/** "A", "B", ... for a section's position in its course. */
export function sectionLabel(index: number): string {
  return String.fromCharCode(65 + index);
}

export function enrolledToBooked(enrolled: EnrolledSectionSummary): Booked {
  return {
    courseId: enrolled.courseId,
    code: enrolled.code,
    meetings: enrolled.meetings,
  };
}
