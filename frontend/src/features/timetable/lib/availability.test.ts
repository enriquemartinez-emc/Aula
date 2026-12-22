import { describe, expect, it } from 'vitest';
import { sectionAvailability } from './availability';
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

const booked = (c: typeof fis101, position: number): Booked => ({
  courseId: c.id,
  code: c.code,
  meetings: sectionAt(c, position).meetings,
});

const none = { selectedSectionId: null, placed: [], enrolled: [] };

describe('sectionAvailability', () => {
  it('is available when nothing is in the way', () => {
    expect(sectionAvailability(bdd201, sectionAt(bdd201, 0), none)).toEqual({
      kind: 'available',
    });
  });

  it('marks the picked section as selected', () => {
    expect(
      sectionAvailability(fis101, sectionAt(fis101, 0), {
        ...none,
        selectedSectionId: sectionAt(fis101, 0).id,
        placed: [booked(fis101, 0)],
      }),
    ).toEqual({ kind: 'selected' });
  });

  it('blocks a section overlapping the timetable and names the course', () => {
    const availability = sectionAvailability(bdd201, sectionAt(bdd201, 0), {
      ...none,
      placed: [booked(fis101, 0)],
    });

    expect(availability).toEqual({
      kind: 'conflict',
      conflict: {
        with: { courseId: 1, code: 'FIS101' },
        day: 'Monday',
        start: '15:00:00',
        end: '16:00:00',
      },
      withEnrolled: false,
    });
  });

  it('leaves the course’s other section free', () => {
    expect(
      sectionAvailability(bdd201, sectionAt(bdd201, 1), {
        ...none,
        placed: [booked(fis101, 0)],
      }),
    ).toEqual({ kind: 'available' });
  });

  it('never conflicts with the course’s own pick, so a section can be switched', () => {
    const pick: Booked = booked(fis101, 0);
    // FIS101 B doesn't overlap FIS101 A anyway; give it an overlap to prove the point.
    const overlapping = course(1, 'FIS101', [
      [meeting('Monday', '14:00', '16:00')],
      [meeting('Monday', '15:00', '17:00')],
    ]);

    expect(
      sectionAvailability(overlapping, sectionAt(overlapping, 1), {
        selectedSectionId: sectionAt(overlapping, 0).id,
        placed: [pick],
        enrolled: [],
      }),
    ).toEqual({ kind: 'available' });
  });

  it('flags a conflict with an enrolled course as such', () => {
    const availability = sectionAvailability(bdd201, sectionAt(bdd201, 0), {
      ...none,
      enrolled: [booked(fis101, 0)],
    });

    expect(availability.kind === 'conflict' && availability.withEnrolled).toBe(
      true,
    );
  });

  it('allows back-to-back sections', () => {
    const backToBack = course(3, 'ALG201', [
      [meeting('Monday', '16:00', '18:00')],
    ]);

    expect(
      sectionAvailability(backToBack, sectionAt(backToBack, 0), {
        ...none,
        placed: [booked(fis101, 0)],
      }),
    ).toEqual({ kind: 'available' });
  });

  it('blocks every section of a full course', () => {
    const full = course(4, 'ALG', [[meeting('Friday', '08:00', '10:00')]], {
      seatsLeft: 0,
    });

    expect(sectionAvailability(full, sectionAt(full, 0), none)).toEqual({
      kind: 'full',
    });
  });

  it('keeps a picked section selected even if the course filled up meanwhile', () => {
    const full = course(4, 'ALG', [[meeting('Friday', '08:00', '10:00')]], {
      seatsLeft: 0,
    });

    expect(
      sectionAvailability(full, sectionAt(full, 0), {
        ...none,
        selectedSectionId: sectionAt(full, 0).id,
      }),
    ).toEqual({ kind: 'selected' });
  });
});
