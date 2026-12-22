import { describe, expect, it } from 'vitest';
import {
  blockPosition,
  DEFAULT_HOUR_RANGE,
  hourRange,
  layoutWeek,
  type BlockSource,
} from './calendar';
import { meeting } from './testCourses';

describe('hourRange', () => {
  it('covers the earliest start to the latest end', () => {
    expect(
      hourRange([
        meeting('Monday', '08:00', '10:00'),
        meeting('Friday', '18:00', '20:00'),
      ]),
    ).toEqual({ startHour: 8, endHour: 20 });
  });

  it('rounds partial hours outward', () => {
    expect(hourRange([meeting('Monday', '08:30', '10:15')])).toEqual({
      startHour: 8,
      endHour: 11,
    });
  });

  it('handles a single meeting', () => {
    expect(hourRange([meeting('Tuesday', '14:00', '16:00')])).toEqual({
      startHour: 14,
      endHour: 16,
    });
  });

  it('falls back to a default when there are no meetings', () => {
    expect(hourRange([])).toEqual(DEFAULT_HOUR_RANGE);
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
  const source = (overrides: Partial<BlockSource> = {}): BlockSource => ({
    kind: 'placed',
    courseId: 1,
    sectionId: 11,
    code: 'A',
    name: 'A name',
    label: 'A',
    meetings: [
      meeting('Monday', '08:00', '10:00'),
      meeting('Wednesday', '10:00', '12:00'),
    ],
    ...overrides,
  });

  it('lists the grid hours', () => {
    expect(layoutWeek([], range).hours).toEqual([8, 9, 10, 11]);
  });

  it('has one column per weekday, in order', () => {
    expect(layoutWeek([], range).days.map((d) => d.day)).toEqual([
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
    ]);
  });

  it('puts every meeting of a source in its day', () => {
    const { days } = layoutWeek([source()], range);

    expect(days.map((d) => d.blocks.length)).toEqual([1, 0, 1, 0, 0]);
    expect(days[0]?.blocks[0]).toMatchObject({
      kind: 'placed',
      code: 'A',
      label: 'A',
      topPercent: 0,
      heightPercent: 50,
    });
  });

  it('keeps the kind of each source', () => {
    const { days } = layoutWeek(
      [
        source(),
        source({ kind: 'enrolled', courseId: 2, sectionId: 21 }),
        source({ kind: 'ghost', courseId: 3, sectionId: 31 }),
        source({ kind: 'ghost-blocked', courseId: 4, sectionId: 41 }),
      ],
      range,
    );

    expect(days[0]?.blocks.map((b) => b.kind)).toEqual([
      'placed',
      'enrolled',
      'ghost',
      'ghost-blocked',
    ]);
  });

  it('gives each block a unique key even when two sections share a time', () => {
    const { days } = layoutWeek(
      [
        source({ kind: 'ghost', sectionId: 11 }),
        source({ kind: 'ghost', sectionId: 12 }),
      ],
      range,
    );

    const keys = days.flatMap((d) => d.blocks.map((b) => b.key));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('leaves weekend meetings out of the grid', () => {
    const { days } = layoutWeek(
      [source({ meetings: [meeting('Saturday', '08:00', '10:00')] })],
      range,
    );

    expect(days.flatMap((d) => d.blocks)).toEqual([]);
  });
});
