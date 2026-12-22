import { describe, expect, it } from 'vitest';
import { availabilityReason } from './availabilityReason';

describe('availabilityReason', () => {
  it('names the course a section overlaps and when', () => {
    expect(
      availabilityReason({
        kind: 'conflict',
        withEnrolled: false,
        conflict: {
          with: { courseId: 2, code: 'BDD201' },
          day: 'Monday',
          start: '15:00:00',
          end: '16:00:00',
        },
      }),
    ).toBe('Overlaps BDD201 on Monday 15:00–16:00');
  });

  it('says when the overlap is with an enrolled course', () => {
    expect(
      availabilityReason({
        kind: 'conflict',
        withEnrolled: true,
        conflict: {
          with: { courseId: 7, code: 'EST201' },
          day: 'Tuesday',
          start: '14:00:00',
          end: '16:00:00',
        },
      }),
    ).toBe('Overlaps EST201 (already enrolled) on Tuesday 14:00–16:00');
  });

  it('explains full, picked and open sections', () => {
    expect(availabilityReason({ kind: 'full' })).toBe('No seats left');
    expect(availabilityReason({ kind: 'selected' })).toMatch(/remove/);
    expect(availabilityReason({ kind: 'available' })).toBe('Pick this section');
  });
});
