import type { MeetingSummary } from '@/client';
import { formatTime, formatTimeCompact } from './time';

const SHORT_DAY: Record<MeetingSummary['day'], string> = {
  Monday: 'Mon',
  Tuesday: 'Tue',
  Wednesday: 'Wed',
  Thursday: 'Thu',
  Friday: 'Fri',
  Saturday: 'Sat',
  Sunday: 'Sun',
};

type TimeFormat = (time: string) => string;

function format(
  meetings: readonly MeetingSummary[],
  formatOne: TimeFormat,
): string {
  const days = new Map<string, string[]>();
  for (const { day, start, end } of meetings) {
    const range = `${formatOne(start)}–${formatOne(end)}`;
    const group = days.get(range);
    if (group) group.push(SHORT_DAY[day]);
    else days.set(range, [SHORT_DAY[day]]);
  }
  return [...days.entries()]
    .map(([range, names]) => `${names.join(', ')} ${range}`)
    .join(' · ');
}

/**
 * Formats weekly meetings, merging days that share the same time range:
 * Mon+Wed 14:00-16:00 becomes "Mon, Wed 14:00–16:00". Distinct ranges are joined with " · ".
 */
export function formatMeetings(meetings: readonly MeetingSummary[]): string {
  return format(meetings, formatTime);
}

/** Like formatMeetings, with round hours shortened: "Mon, Wed 14–16". */
export function formatMeetingsCompact(
  meetings: readonly MeetingSummary[],
): string {
  return format(meetings, formatTimeCompact);
}
