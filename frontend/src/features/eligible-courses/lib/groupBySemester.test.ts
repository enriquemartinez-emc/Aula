import { describe, expect, it } from 'vitest';
import { groupBySemester } from './groupBySemester';

describe('groupBySemester', () => {
  it('returns no groups for no courses', () => {
    expect(groupBySemester([])).toEqual([]);
  });

  it('groups courses by semester in ascending order', () => {
    const courses = [
      { code: 'BDD201', semester: 3 },
      { code: 'FIS101', semester: 2 },
      { code: 'ALG201', semester: 3 },
    ];

    expect(groupBySemester(courses)).toEqual([
      { semester: 2, courses: [{ code: 'FIS101', semester: 2 }] },
      {
        semester: 3,
        courses: [
          { code: 'BDD201', semester: 3 },
          { code: 'ALG201', semester: 3 },
        ],
      },
    ]);
  });

  it('keeps the input order inside a group', () => {
    const courses = [
      { code: 'B', semester: 1 },
      { code: 'A', semester: 1 },
    ];

    expect(groupBySemester(courses)[0]?.courses.map((c) => c.code)).toEqual([
      'B',
      'A',
    ]);
  });
});
