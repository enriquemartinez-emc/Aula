import { describe, expect, it } from 'vitest';
import { course, meeting } from './testCourses';
import { resolvePlaced, sectionLabel } from './selection';

const courses = [
  course(1, 'FIS101', [
    [meeting('Monday', '14:00', '16:00')],
    [meeting('Tuesday', '12:00', '14:00')],
  ]),
  course(2, 'BDD201', [[meeting('Monday', '16:00', '18:00')]]),
];

describe('sectionLabel', () => {
  it('letters sections from A', () => {
    expect(sectionLabel(0)).toBe('A');
    expect(sectionLabel(1)).toBe('B');
    expect(sectionLabel(2)).toBe('C');
  });
});

describe('resolvePlaced', () => {
  it('resolves picks in the order they were made', () => {
    const placed = resolvePlaced(
      [
        { courseId: 2, sectionId: 21 },
        { courseId: 1, sectionId: 12 },
      ],
      courses,
    );

    expect(
      placed.map((p) => [p.course.code, p.section.id, p.sectionIndex]),
    ).toEqual([
      ['BDD201', 21, 0],
      ['FIS101', 12, 1],
    ]);
  });

  it('drops a pick whose course is no longer offered', () => {
    expect(resolvePlaced([{ courseId: 9, sectionId: 91 }], courses)).toEqual(
      [],
    );
  });

  it('drops a pick whose section is no longer offered', () => {
    expect(resolvePlaced([{ courseId: 1, sectionId: 99 }], courses)).toEqual(
      [],
    );
  });
});
