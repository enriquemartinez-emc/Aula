import { formatTime } from '@/lib/time';
import type { SectionAvailability } from './availability';

/** Why a section can or can't be picked, for its tooltip. */
export function availabilityReason(availability: SectionAvailability): string {
  switch (availability.kind) {
    case 'available':
      return 'Pick this section';
    case 'selected':
      return 'Picked. Click to remove it';
    case 'full':
      return 'No seats left';
    case 'conflict': {
      const { conflict, withEnrolled } = availability;
      return `Overlaps ${conflict.with.code}${withEnrolled ? ' (already enrolled)' : ''} on ${conflict.day} ${formatTime(conflict.start)}–${formatTime(conflict.end)}`;
    }
  }
}
