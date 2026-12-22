import { describe, expect, it } from 'vitest';
import type { DayOfWeek } from '@/client';
import {
  evaluateAdd,
  findConflicts,
  meetingsOverlap,
  type TimetableCourse,
} from './conflicts';

const meeting = (day: DayOfWeek, start: string, end: string) => ({
  day,
  start: `${start}:00`,
  end: `${end}:00`,
});

const course = (
  id: number,
  code: string,
  meetings: ReturnType<typeof meeting>[],
): TimetableCourse => ({ id, code, name: `${code} name`, meetings });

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
  // The seed's demo: FIS101 and BDD201 are back-to-back, ALG201 overlaps BDD201 on Wednesday.
  const fis101 = course(1, 'FIS101', [
    meeting('Monday', '14:00', '16:00'),
    meeting('Wednesday', '14:00', '16:00'),
  ]);
  const bdd201 = course(2, 'BDD201', [
    meeting('Monday', '16:00', '18:00'),
    meeting('Wednesday', '16:00', '18:00'),
  ]);
  const alg201 = course(3, 'ALG201', [
    meeting('Tuesday', '16:00', '18:00'),
    meeting('Wednesday', '17:00', '19:00'),
  ]);

  it('finds nothing against an empty timetable', () => {
    expect(findConflicts(alg201, [])).toEqual([]);
  });

  it('finds nothing for back-to-back courses', () => {
    expect(findConflicts(bdd201, [fis101])).toEqual([]);
  });

  it('reports the overlapping range, not the full meetings', () => {
    expect(findConflicts(alg201, [bdd201])).toEqual([
      {
        with: { id: 2, code: 'BDD201', name: 'BDD201 name' },
        day: 'Wednesday',
        start: '17:00:00',
        end: '18:00:00',
      },
    ]);
  });

  it('finds a conflict with the second of several placed courses', () => {
    expect(
      findConflicts(alg201, [fis101, bdd201]).map((c) => c.with.code),
    ).toEqual(['BDD201']);
  });

  it('returns every conflict across courses and meetings', () => {
    const wide = course(4, 'WIDE', [
      meeting('Monday', '15:00', '17:00'),
      meeting('Wednesday', '15:00', '17:00'),
    ]);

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

describe('evaluateAdd', () => {
  const a = course(1, 'A', [meeting('Monday', '10:00', '12:00')]);
  const b = course(2, 'B', [meeting('Monday', '11:00', '13:00')]);
  const c = course(3, 'C', [meeting('Tuesday', '10:00', '12:00')]);

  it('accepts a course that fits', () => {
    expect(evaluateAdd(c, [a])).toEqual({ kind: 'addable' });
  });

  it('refuses a course already in the timetable', () => {
    expect(evaluateAdd(a, [a])).toEqual({ kind: 'duplicate' });
  });

  it('refuses a conflicting course with its conflicts', () => {
    const outcome = evaluateAdd(b, [a]);

    expect(outcome.kind).toBe('conflict');
    expect(outcome.kind === 'conflict' && outcome.conflicts).toHaveLength(1);
  });
});
