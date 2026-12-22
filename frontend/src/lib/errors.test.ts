import { describe, expect, it } from 'vitest';
import {
  describeError,
  isNotAuthenticated,
  isSessionOutdated,
  parseRejection,
} from './errors';

describe('parseRejection', () => {
  it('returns the typed rejection', () => {
    expect(parseRejection({ code: 'StudentNotFound' })?.code).toBe(
      'StudentNotFound',
    );
  });

  it('returns undefined for a network failure', () => {
    expect(parseRejection(new TypeError('Failed to fetch'))).toBeUndefined();
  });
});

describe('describeError', () => {
  it('maps a known rejection code to its message', () => {
    expect(
      describeError({ code: 'StudentNotFound', details: { studentId: 1 } }),
    ).toBe("We couldn't find that student record.");
  });

  it('has copy for the enrollment rejections that carry no details', () => {
    expect(describeError({ code: 'NoCoursesRequested' })).toBe(
      'Add at least one course to your timetable first.',
    );
    expect(describeError({ code: 'CourseNotFound' })).toBe(
      'Some of those courses no longer exist.',
    );
    expect(describeError({ code: 'SectionNotFound' })).toBe(
      'One of those sections no longer exists.',
    );
    expect(describeError({ code: 'DuplicateCourse' })).toBe(
      'A course was picked twice. Remove one and try again.',
    );
  });

  it('falls back for an unknown rejection code', () => {
    expect(describeError({ code: 'SomethingNew' })).toBe(
      'Something went wrong. Please try again.',
    );
  });

  it('falls back for a network failure', () => {
    expect(describeError(new TypeError('Failed to fetch'))).toBe(
      'Something went wrong. Please try again.',
    );
  });

  it('falls back for an unrelated value', () => {
    expect(describeError(undefined)).toBe(
      'Something went wrong. Please try again.',
    );
  });
});

describe('isNotAuthenticated', () => {
  it('recognizes only the missing-session rejection', () => {
    expect(isNotAuthenticated({ code: 'NotAuthenticated' })).toBe(true);
    expect(isNotAuthenticated({ code: 'InvalidCredentials' })).toBe(false);
    expect(isNotAuthenticated(new TypeError('offline'))).toBe(false);
  });
});

describe('isSessionOutdated', () => {
  it('covers a missing session and the wrong role', () => {
    expect(isSessionOutdated({ code: 'NotAuthenticated' })).toBe(true);
    expect(isSessionOutdated({ code: 'Forbidden' })).toBe(true);
    expect(isSessionOutdated({ code: 'NotEnrolled' })).toBe(false);
  });
});
