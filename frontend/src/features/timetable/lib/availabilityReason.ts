import { formatTime } from '@/lib/time';
import type { SectionAvailability } from './availability';

/** Why a section can or can't be picked, for its tooltip. */
export function availabilityReason(availability: SectionAvailability): string {
  switch (availability.kind) {
    case 'available':
      return 'Drag the course onto this section to enroll';
    case 'full':
      return 'No seats left';
    case 'conflict': {
      const { conflict } = availability;
      return `Overlaps ${conflict.with.code} (already enrolled) on ${conflict.day} ${formatTime(conflict.start)}–${formatTime(conflict.end)}`;
    }
  }
}
