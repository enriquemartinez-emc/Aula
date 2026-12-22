import { describe, expect, it } from 'vitest';
import { describeConfirmation, nextSemester, type Change } from './changes';

const student = {
  id: 2,
  name: 'Ben Okafor',
  email: 'ben@aula.test',
  currentSemester: 2,
  enrolled: [],
};
const course = {
  courseId: 4,
  code: 'MAT102',
  name: 'Calculus II',
  semester: 2,
};
const grade = (result: 'Passed' | 'Failed'): Change => ({
  kind: 'grade',
  student,
  course,
  result,
});

describe('nextSemester', () => {
  it('is the one after the current', () => {
    expect(nextSemester(student, 4)).toBe(3);
  });

  it('is nothing in the last semester', () => {
    expect(nextSemester(student, 2)).toBeUndefined();
  });
});

describe('describeConfirmation', () => {
  it('names the student, the course and the result', () => {
    expect(describeConfirmation(grade('Passed')).title).toBe(
      'Pass Ben Okafor in Calculus II?',
    );
    expect(describeConfirmation(grade('Failed')).confirmLabel).toBe(
      'Record fail',
    );
  });

  it('warns that a semester move is one way', () => {
    expect(
      describeConfirmation({ kind: 'semester', student, semester: 3 }),
    ).toEqual({
      title: 'Move Ben Okafor to semester 3?',
      description: "A student can't be moved back to an earlier semester.",
      confirmLabel: 'Move',
    });
  });
});
