import { describe, expect, it } from 'vitest';
import { moveAvailability, sectionAvailability } from './availability';
import type { Booked } from './conflicts';
import { course, meeting, sectionAt } from './testCourses';

const fis101 = course(1, 'FIS101', [
  [meeting('Monday', '14:00', '16:00')],
  [meeting('Tuesday', '12:00', '14:00')],
]);
const bdd201 = course(2, 'BDD201', [
  [meeting('Monday', '15:00', '17:00')], // overlaps FIS101 A
  [meeting('Thursday', '10:00', '12:00')],
]);

const enrolledIn = (c: typeof fis101, position: number): Booked => ({
  courseId: c.id,
  code: c.code,
  meetings: sectionAt(c, position).meetings,
});

describe('sectionAvailability', () => {
  it('is available when nothing is in the way', () => {
    expect(sectionAvailability(bdd201, sectionAt(bdd201, 0), [])).toEqual({
      kind: 'available',
    });
  });

  it('blocks a section overlapping an enrolled course and names it', () => {
    expect(
      sectionAvailability(bdd201, sectionAt(bdd201, 0), [
        enrolledIn(fis101, 0),
      ]),
    ).toEqual({
      kind: 'conflict',
      conflict: {
        with: { courseId: 1, code: 'FIS101' },
        day: 'Monday',
        start: '15:00:00',
        end: '16:00:00',
      },
    });
  });

  it('leaves the course’s other section free', () => {
    expect(
      sectionAvailability(bdd201, sectionAt(bdd201, 1), [
        enrolledIn(fis101, 0),
      ]),
    ).toEqual({ kind: 'available' });
  });

  it('allows back-to-back sections', () => {
    const backToBack = course(3, 'ALG201', [
      [meeting('Monday', '16:00', '18:00')],
    ]);

    expect(
      sectionAvailability(backToBack, sectionAt(backToBack, 0), [
        enrolledIn(fis101, 0),
      ]),
    ).toEqual({ kind: 'available' });
  });

  it('blocks every section of a full course', () => {
    const full = course(4, 'ALG', [[meeting('Friday', '08:00', '10:00')]], {
      seatsLeft: 0,
    });

    expect(sectionAvailability(full, sectionAt(full, 0), [])).toEqual({
      kind: 'full',
    });
  });
});

describe('moveAvailability', () => {
  it('ignores the course’s own current meetings', () => {
    const own = enrolledIn(bdd201, 0);

    expect(moveAvailability(2, sectionAt(bdd201, 0), [own])).toEqual({
      kind: 'available',
    });
  });

  it('blocks a move onto another enrolled course', () => {
    const availability = moveAvailability(2, sectionAt(bdd201, 0), [
      enrolledIn(bdd201, 1),
      enrolledIn(fis101, 0),
    ]);

    expect(availability.kind).toBe('conflict');
  });
});
