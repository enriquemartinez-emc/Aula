import type { DayOfWeek, MeetingSummary } from '@/client';
import { toMinutes } from '@/lib/time';

/** A course's weekly meetings as they sit in the timetable (or in the student's enrollments). */
export type Booked = {
  courseId: number;
  code: string;
  meetings: readonly MeetingSummary[];
};

/** One overlap between a candidate meeting and a meeting already booked. */
export type Conflict = {
  with: { courseId: number; code: string };
  day: DayOfWeek;
  /** The overlapping range, not either meeting's full range. */
  start: string;
  end: string;
};

/** Same day and strictly overlapping ranges. Back-to-back meetings don't conflict. */
export function meetingsOverlap(a: MeetingSummary, b: MeetingSummary): boolean {
  return (
    a.day === b.day &&
    toMinutes(a.start) < toMinutes(b.end) &&
    toMinutes(b.start) < toMinutes(a.end)
  );
}

/** Every overlap between the candidate meetings and the meetings of the booked courses. */
export function findConflicts(
  candidate: readonly MeetingSummary[],
  booked: readonly Booked[],
): Conflict[] {
  return booked.flatMap((other) =>
    candidate.flatMap((meeting) =>
      other.meetings
        .filter((bookedMeeting) => meetingsOverlap(meeting, bookedMeeting))
        .map((bookedMeeting) => ({
          with: { courseId: other.courseId, code: other.code },
          day: meeting.day,
          start:
            toMinutes(meeting.start) >= toMinutes(bookedMeeting.start)
              ? meeting.start
              : bookedMeeting.start,
          end:
            toMinutes(meeting.end) <= toMinutes(bookedMeeting.end)
              ? meeting.end
              : bookedMeeting.end,
        })),
    ),
  );
}
