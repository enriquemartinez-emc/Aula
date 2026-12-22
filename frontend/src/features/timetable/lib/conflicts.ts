import type { DayOfWeek, MeetingSummary } from '@/client';
import { toMinutes } from '@/lib/time';

/** The part of an eligible course the timetable rules need. */
export type TimetableCourse = {
  id: number;
  code: string;
  name: string;
  meetings: readonly MeetingSummary[];
};

/** One overlap between a candidate meeting and a meeting already in the timetable. */
export type Conflict = {
  with: { id: number; code: string; name: string };
  day: DayOfWeek;
  /** The overlapping range, not either meeting's full range. */
  start: string;
  end: string;
};

export type AddOutcome =
  | { kind: 'addable' }
  | { kind: 'duplicate' }
  | { kind: 'conflict'; conflicts: Conflict[] };

/** Same day and strictly overlapping ranges. Back-to-back meetings don't conflict. */
export function meetingsOverlap(a: MeetingSummary, b: MeetingSummary): boolean {
  return (
    a.day === b.day &&
    toMinutes(a.start) < toMinutes(b.end) &&
    toMinutes(b.start) < toMinutes(a.end)
  );
}

/** Every overlap between any meeting of the candidate and any meeting already placed. */
export function findConflicts(
  candidate: TimetableCourse,
  placed: readonly TimetableCourse[],
): Conflict[] {
  return placed.flatMap((other) =>
    candidate.meetings.flatMap((meeting) =>
      other.meetings
        .filter((placedMeeting) => meetingsOverlap(meeting, placedMeeting))
        .map((placedMeeting) => ({
          with: { id: other.id, code: other.code, name: other.name },
          day: meeting.day,
          start:
            toMinutes(meeting.start) >= toMinutes(placedMeeting.start)
              ? meeting.start
              : placedMeeting.start,
          end:
            toMinutes(meeting.end) <= toMinutes(placedMeeting.end)
              ? meeting.end
              : placedMeeting.end,
        })),
    ),
  );
}

/** Whether a course can join the timetable, and if not, why. */
export function evaluateAdd(
  candidate: TimetableCourse,
  placed: readonly TimetableCourse[],
): AddOutcome {
  if (placed.some((course) => course.id === candidate.id)) {
    return { kind: 'duplicate' };
  }

  const conflicts = findConflicts(candidate, placed);
  return conflicts.length === 0
    ? { kind: 'addable' }
    : { kind: 'conflict', conflicts };
}
