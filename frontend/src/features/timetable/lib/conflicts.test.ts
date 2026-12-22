import { describe, expect, it } from 'vitest';
import { findConflicts, meetingsOverlap, type Booked } from './conflicts';
import { meeting } from './testCourses';

describe('meetingsOverlap', () => {
  const base = meeting('Monday', '10:00', '12:00');

  it('detects a partial overlap', () => {
    expect(meetingsOverlap(base, meeting('Monday', '11:00', '13:00'))).toBe(
      true,
    );
  });

  it('detects containment', () => {
    expect(meetingsOverlap(base, meeting('Monday', '10:30', '11:30'))).toBe(
      true,
    );
  });

  it('detects identical meetings', () => {
    expect(meetingsOverlap(base, base)).toBe(true);
  });

  it('allows back-to-back meetings', () => {
    expect(meetingsOverlap(base, meeting('Monday', '12:00', '14:00'))).toBe(
      false,
    );
    expect(meetingsOverlap(meeting('Monday', '08:00', '10:00'), base)).toBe(
      false,
    );
  });

  it('ignores other days', () => {
    expect(meetingsOverlap(base, meeting('Tuesday', '10:00', '12:00'))).toBe(
      false,
    );
  });

  it('is symmetric', () => {
    const other = meeting('Monday', '11:00', '13:00');
    expect(meetingsOverlap(other, base)).toBe(meetingsOverlap(base, other));
  });
});

describe('findConflicts', () => {
  const fis101: Booked = {
    courseId: 1,
    code: 'FIS101',
    meetings: [
      meeting('Monday', '14:00', '16:00'),
      meeting('Wednesday', '14:00', '16:00'),
    ],
  };
  const bdd201: Booked = {
    courseId: 2,
    code: 'BDD201',
    meetings: [
      meeting('Monday', '16:00', '18:00'),
      meeting('Wednesday', '16:00', '18:00'),
    ],
  };
  const alg201 = [
    meeting('Tuesday', '16:00', '18:00'),
    meeting('Wednesday', '17:00', '19:00'),
  ];

  it('finds nothing against nothing', () => {
    expect(findConflicts(alg201, [])).toEqual([]);
  });

  it('finds nothing for back-to-back courses', () => {
    expect(findConflicts(bdd201.meetings, [fis101])).toEqual([]);
  });

  it('reports the overlapping range, not the full meetings', () => {
    expect(findConflicts(alg201, [bdd201])).toEqual([
      {
        with: { courseId: 2, code: 'BDD201' },
        day: 'Wednesday',
        start: '17:00:00',
        end: '18:00:00',
      },
    ]);
  });

  it('finds a conflict with the second of several courses', () => {
    expect(
      findConflicts(alg201, [fis101, bdd201]).map((c) => c.with.code),
    ).toEqual(['BDD201']);
  });

  it('returns every conflict across courses and meetings', () => {
    const wide = [
      meeting('Monday', '15:00', '17:00'),
      meeting('Wednesday', '15:00', '17:00'),
    ];

    expect(
      findConflicts(wide, [fis101, bdd201]).map((c) => [c.with.code, c.day]),
    ).toEqual([
      ['FIS101', 'Monday'],
      ['FIS101', 'Wednesday'],
      ['BDD201', 'Monday'],
      ['BDD201', 'Wednesday'],
    ]);
  });
});
