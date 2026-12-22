import type { DayOfWeek, MeetingSummary } from '@/client';
import { toMinutes } from '@/lib/time';

export const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
] as const satisfies readonly DayOfWeek[];

export type HourRange = { startHour: number; endHour: number };

/** Shown when there are no meetings to derive a range from. */
export const DEFAULT_HOUR_RANGE: HourRange = { startHour: 8, endHour: 18 };

/**
 * enrolled: a course the student is enrolled in, read-only.
 * ghost: a section the student could enroll in. ghost-blocked: a section they can't (overlap or full).
 */
export type BlockKind = 'enrolled' | 'ghost' | 'ghost-blocked';

/** What to draw: one course's section (or enrolled course) with its meetings. */
export type BlockSource = {
  kind: BlockKind;
  courseId: number;
  sectionId: number;
  code: string;
  name: string;
  /** "A", "B"... The section's letter; absent for enrolled courses, whose other sections aren't loaded. */
  label?: string;
  meetings: readonly MeetingSummary[];
};

export type CalendarBlock = Omit<BlockSource, 'meetings'> & {
  key: string;
  start: string;
  end: string;
  topPercent: number;
  heightPercent: number;
};

export type CalendarDay = {
  day: (typeof WEEKDAYS)[number];
  blocks: CalendarBlock[];
};

export type CalendarView = { hours: number[]; days: CalendarDay[] };

/** Whole hours covering every meeting, so the grid never hides one. */
export function hourRange(
  meetings: readonly Pick<MeetingSummary, 'start' | 'end'>[],
): HourRange {
  if (meetings.length === 0) return DEFAULT_HOUR_RANGE;

  const starts = meetings.map((meeting) => toMinutes(meeting.start));
  const ends = meetings.map((meeting) => toMinutes(meeting.end));
  return {
    startHour: Math.floor(Math.min(...starts) / 60),
    endHour: Math.ceil(Math.max(...ends) / 60),
  };
}

/** Where a block sits in a day column, as percentages of the column's height. */
export function blockPosition(
  start: string,
  end: string,
  { startHour, endHour }: HourRange,
): { topPercent: number; heightPercent: number } {
  const gridStart = startHour * 60;
  const gridMinutes = (endHour - startHour) * 60;
  return {
    topPercent: ((toMinutes(start) - gridStart) / gridMinutes) * 100,
    heightPercent: ((toMinutes(end) - toMinutes(start)) / gridMinutes) * 100,
  };
}

/** Lays the sources out as one column per weekday. Weekend meetings have no column. */
export function layoutWeek(
  sources: readonly BlockSource[],
  range: HourRange,
): CalendarView {
  const hours = Array.from(
    { length: range.endHour - range.startHour },
    (_, index) => range.startHour + index,
  );

  const days = WEEKDAYS.map((day) => ({
    day,
    blocks: sources.flatMap(({ meetings, ...source }) =>
      meetings
        .filter((meeting) => meeting.day === day)
        .map((meeting) => ({
          ...source,
          key: `${source.kind}-${source.sectionId}-${meeting.day}-${meeting.start}`,
          start: meeting.start,
          end: meeting.end,
          ...blockPosition(meeting.start, meeting.end, range),
        })),
    ),
  }));

  return { hours, days };
}
