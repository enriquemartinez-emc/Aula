import { describe, expect, it } from 'vitest';
import { meeting } from './testCourses';
import { enrolledToBooked, sectionLabel } from './sections';

describe('sectionLabel', () => {
  it('letters sections from A', () => {
    expect(sectionLabel(0)).toBe('A');
    expect(sectionLabel(1)).toBe('B');
    expect(sectionLabel(2)).toBe('C');
  });
});

describe('enrolledToBooked', () => {
  it('keeps the course and its meetings', () => {
    const meetings = [meeting('Monday', '14:00', '16:00')];

    expect(
      enrolledToBooked({
        courseId: 1,
        code: 'FIS101',
        name: 'Physics',
        sectionId: 11,
        meetings,
        sections: [],
      }),
    ).toEqual({ courseId: 1, code: 'FIS101', meetings });
  });
});
