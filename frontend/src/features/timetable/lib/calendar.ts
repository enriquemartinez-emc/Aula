import type { DayOfWeek } from '@/client';
import { toMinutes } from '@/lib/time';
import type { TimetableCourse } from './conflicts';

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

export type BlockKind = 'placed' | 'preview' | 'conflict';

export type CalendarBlock = {
  key: string;
  kind: BlockKind;
  courseId: number;
  code: string;
  name: string;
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

/** The course being dragged over the calendar, and whether it would conflict. */
export type CalendarPreview = { course: TimetableCourse; conflicts: boolean };

/** Whole hours covering every meeting, so the grid never hides one. */
export function hourRange(courses: readonly TimetableCourse[]): HourRange {
  const meetings = courses.flatMap((course) => course.meetings);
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

/** Lays the placed courses (and an optional drag preview) out as one column per weekday. */
export function layoutWeek(
  placed: readonly TimetableCourse[],
  preview: CalendarPreview | null,
  range: HourRange,
): CalendarView {
  const entries = [
    ...placed.map((course) => ({ course, kind: 'placed' as const })),
    ...(preview
      ? [
          {
            course: preview.course,
            kind: preview.conflicts
              ? ('conflict' as const)
              : ('preview' as const),
          },
        ]
      : []),
  ];

  const hours = Array.from(
    { length: range.endHour - range.startHour },
    (_, index) => range.startHour + index,
  );

  const days = WEEKDAYS.map((day) => ({
    day,
    blocks: entries.flatMap(({ course, kind }) =>
      course.meetings
        .filter((meeting) => meeting.day === day)
        .map((meeting) => ({
          key: `${kind}-${course.id}-${meeting.start}`,
          kind,
          courseId: course.id,
          code: course.code,
          name: course.name,
          start: meeting.start,
          end: meeting.end,
          ...blockPosition(meeting.start, meeting.end, range),
        })),
    ),
  }));

  return { hours, days };
}
