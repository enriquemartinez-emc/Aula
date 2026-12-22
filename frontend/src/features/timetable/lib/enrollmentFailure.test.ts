import { describe, expect, it } from 'vitest';
import { describeEnrollmentFailure } from './enrollmentFailure';

const codes: Record<number, string> = { 6: 'FIS101', 8: 'BDD201', 9: 'ALG201' };
const codeOf = (id: number) => codes[id];

describe('describeEnrollmentFailure', () => {
  it('names the full courses', () => {
    expect(
      describeEnrollmentFailure(
        { code: 'CourseFull', details: { courseIds: [9] } },
        codeOf,
      ),
    ).toEqual({ kind: 'full', courses: ['ALG201'] });
  });

  it('names the ineligible courses', () => {
    expect(
      describeEnrollmentFailure(
        { code: 'NotEligible', details: { courseIds: [6, 8] } },
        codeOf,
      ),
    ).toEqual({ kind: 'not-eligible', courses: ['FIS101', 'BDD201'] });
  });

  it('keeps an unknown course id readable', () => {
    expect(
      describeEnrollmentFailure(
        { code: 'CourseFull', details: { courseIds: [77] } },
        codeOf,
      ),
    ).toEqual({ kind: 'full', courses: ['#77'] });
  });

  it('names both sides of a schedule conflict', () => {
    const failure = describeEnrollmentFailure(
      {
        code: 'ScheduleConflict',
        details: {
          conflicts: [
            {
              courseId: 8,
              otherCourseId: 9,
              day: 'Wednesday',
              start: '17:00:00',
              end: '18:00:00',
            },
          ],
        },
      },
      codeOf,
    );

    expect(failure).toEqual({
      kind: 'conflict',
      conflicts: [
        {
          course: 'BDD201',
          other: 'ALG201',
          day: 'Wednesday',
          start: '17:00:00',
          end: '18:00:00',
        },
      ],
    });
  });

  it('marks a conflict with a course the screen does not list', () => {
    const failure = describeEnrollmentFailure(
      {
        code: 'ScheduleConflict',
        details: {
          conflicts: [
            {
              courseId: 6,
              otherCourseId: 7,
              day: 'Tuesday',
              start: '14:00:00',
              end: '16:00:00',
            },
          ],
        },
      },
      codeOf,
    );

    expect(
      failure.kind === 'conflict' && failure.conflicts[0]?.other,
    ).toBeNull();
  });

  it('uses the shared catalog for rejections without details', () => {
    expect(
      describeEnrollmentFailure({ code: 'NoCoursesRequested' }, codeOf),
    ).toEqual({
      kind: 'other',
      message: 'Add at least one course to your timetable first.',
    });
  });

  it('falls back for a malformed payload and for a network failure', () => {
    expect(
      describeEnrollmentFailure({ code: 'CourseFull', details: {} }, codeOf)
        .kind,
    ).toBe('other');
    expect(
      describeEnrollmentFailure(new TypeError('Failed to fetch'), codeOf),
    ).toEqual({
      kind: 'other',
      message: 'Something went wrong. Please try again.',
    });
  });
});
