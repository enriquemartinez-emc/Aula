import * as z from 'zod';
import { zDayOfWeek } from '@/client/zod.gen';
import { describeError, parseRejection } from '@/lib/errors';

// The API types a rejection's `details` as a plain object, so each code's payload is
// described here. Client-only knowledge of the API's contract, discriminated by `code`.
const courseIds = z.object({ courseIds: z.array(z.number()) });

const enrollmentRejection = z.discriminatedUnion('code', [
  z.object({ code: z.literal('CourseFull'), details: courseIds }),
  z.object({ code: z.literal('NotEligible'), details: courseIds }),
  z.object({
    code: z.literal('ScheduleConflict'),
    details: z.object({
      conflicts: z.array(
        z.object({
          courseId: z.number(),
          otherCourseId: z.number(),
          day: zDayOfWeek,
          start: z.string(),
          end: z.string(),
        }),
      ),
    }),
  }),
]);

export type ConflictLine = {
  course: string;
  /** Null when the other course isn't in the timetable's list: one the student is already enrolled in. */
  other: string | null;
  day: z.infer<typeof zDayOfWeek>;
  start: string;
  end: string;
};

/** Why confirming failed, with courses named by their code. */
export type EnrollmentFailure =
  | { kind: 'full'; courses: string[] }
  | { kind: 'not-eligible'; courses: string[] }
  | { kind: 'conflict'; conflicts: ConflictLine[] }
  | { kind: 'other'; message: string };

/**
 * Turns a failed ConfirmEnrollment request into something a screen can render.
 * `codeOf` names a course id; it returns undefined for courses the screen doesn't list.
 */
export function describeEnrollmentFailure(
  error: unknown,
  codeOf: (courseId: number) => string | undefined,
): EnrollmentFailure {
  const label = (courseId: number) => codeOf(courseId) ?? `#${courseId}`;
  const rejection = enrollmentRejection.safeParse(parseRejection(error));

  if (!rejection.success) {
    return { kind: 'other', message: describeError(error) };
  }

  switch (rejection.data.code) {
    case 'CourseFull':
      return {
        kind: 'full',
        courses: rejection.data.details.courseIds.map(label),
      };
    case 'NotEligible':
      return {
        kind: 'not-eligible',
        courses: rejection.data.details.courseIds.map(label),
      };
    case 'ScheduleConflict':
      return {
        kind: 'conflict',
        conflicts: rejection.data.details.conflicts.map((conflict) => ({
          course: label(conflict.courseId),
          other: codeOf(conflict.otherCourseId) ?? null,
          day: conflict.day,
          start: conflict.start,
          end: conflict.end,
        })),
      };
  }
}
