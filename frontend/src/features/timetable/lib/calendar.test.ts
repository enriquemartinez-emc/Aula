import { describe, expect, it } from 'vitest';
import type { DayOfWeek } from '@/client';
import {
  blockPosition,
  DEFAULT_HOUR_RANGE,
  hourRange,
  layoutWeek,
} from './calendar';
import type { TimetableCourse } from './conflicts';

const course = (
  id: number,
  code: string,
  meetings: [DayOfWeek, string, string][],
): TimetableCourse => ({
  id,
  code,
  name: `${code} name`,
  meetings: meetings.map(([day, start, end]) => ({
    day,
    start: `${start}:00`,
    end: `${end}:00`,
  })),
});

describe('hourRange', () => {
  it('covers the earliest start to the latest end', () => {
    const courses = [
      course(1, 'A', [['Monday', '08:00', '10:00']]),
      course(2, 'B', [['Friday', '18:00', '20:00']]),
    ];

    expect(hourRange(courses)).toEqual({ startHour: 8, endHour: 20 });
  });

  it('rounds partial hours outward', () => {
    expect(hourRange([course(1, 'A', [['Monday', '08:30', '10:15']])])).toEqual(
      { startHour: 8, endHour: 11 },
    );
  });

  it('handles a single meeting', () => {
    expect(
      hourRange([course(1, 'A', [['Tuesday', '14:00', '16:00']])]),
    ).toEqual({ startHour: 14, endHour: 16 });
  });

  it('falls back to a default when there are no meetings', () => {
    expect(hourRange([])).toEqual(DEFAULT_HOUR_RANGE);
    expect(hourRange([course(1, 'A', [])])).toEqual(DEFAULT_HOUR_RANGE);
  });
});

describe('blockPosition', () => {
  const range = { startHour: 8, endHour: 18 };

  it('places a block at the start of the grid', () => {
    expect(blockPosition('08:00:00', '09:00:00', range)).toEqual({
      topPercent: 0,
      heightPercent: 10,
    });
  });

  it('places a block in the middle', () => {
    expect(blockPosition('12:00:00', '14:00:00', range)).toEqual({
      topPercent: 40,
      heightPercent: 20,
    });
  });

  it('places a block flush with the end', () => {
    const { topPercent, heightPercent } = blockPosition(
      '17:00:00',
      '18:00:00',
      range,
    );

    expect(topPercent + heightPercent).toBe(100);
  });
});

describe('layoutWeek', () => {
  const range = { startHour: 8, endHour: 12 };
  const a = course(1, 'A', [
    ['Monday', '08:00', '10:00'],
    ['Wednesday', '10:00', '12:00'],
  ]);

  it('lists the grid hours', () => {
    expect(layoutWeek([], null, range).hours).toEqual([8, 9, 10, 11]);
  });

  it('has one column per weekday, in order', () => {
    expect(layoutWeek([], null, range).days.map((d) => d.day)).toEqual([
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
    ]);
  });

  it('puts every meeting of a placed course in its day', () => {
    const { days } = layoutWeek([a], null, range);

    expect(days.map((d) => d.blocks.length)).toEqual([1, 0, 1, 0, 0]);
    expect(days[0]?.blocks[0]).toMatchObject({
      kind: 'placed',
      code: 'A',
      topPercent: 0,
      heightPercent: 50,
    });
  });

  it('adds a preview block, flagged when it conflicts', () => {
    const b = course(2, 'B', [['Monday', '09:00', '11:00']]);

    expect(
      layoutWeek(
        [a],
        { course: b, conflicts: false },
        range,
      ).days[0]?.blocks.map((block) => block.kind),
    ).toEqual(['placed', 'preview']);
    expect(
      layoutWeek(
        [a],
        { course: b, conflicts: true },
        range,
      ).days[0]?.blocks.map((block) => block.kind),
    ).toEqual(['placed', 'conflict']);
  });
});
