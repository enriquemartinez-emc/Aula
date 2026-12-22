import { describe, expect, it } from 'vitest';
import { availabilityReason } from './availabilityReason';

describe('availabilityReason', () => {
  it('names the enrolled course a section overlaps and when', () => {
    expect(
      availabilityReason({
        kind: 'conflict',
        conflict: {
          with: { courseId: 7, code: 'EST201' },
          day: 'Tuesday',
          start: '14:00:00',
          end: '16:00:00',
        },
      }),
    ).toBe('Overlaps EST201 (already enrolled) on Tuesday 14:00–16:00');
  });

  it('explains full and open sections', () => {
    expect(availabilityReason({ kind: 'full' })).toBe('No seats left');
    expect(availabilityReason({ kind: 'available' })).toMatch(/enroll/);
  });
});
