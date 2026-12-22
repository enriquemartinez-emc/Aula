import { describe, expect, it } from 'vitest';
import { buildCourseRows } from './courseRows';
import { enrolledToBooked, resolvePlaced } from './selection';
import { course, meeting } from './testCourses';

const fis101 = course(1, 'FIS101', [
  [meeting('Monday', '14:00', '16:00'), meeting('Wednesday', '14:00', '16:00')],
  [meeting('Tuesday', '12:00', '14:00'), meeting('Thursday', '12:00', '14:00')],
]);
const bdd201 = course(2, 'BDD201', [
  [meeting('Monday', '15:00', '17:00')],
  [meeting('Thursday', '10:00', '12:00')],
]);
const groups = [{ semester: 1, courses: [fis101, bdd201] }];

describe('buildCourseRows', () => {
  it('labels sections A and B with a compact schedule', () => {
    const [group] = buildCourseRows(groups, [], []);

    expect(group?.rows[0]?.sections.map((s) => [s.label, s.schedule])).toEqual([
      ['A', 'Mon, Wed 14–16'],
      ['B', 'Tue, Thu 12–14'],
    ]);
  });

  it('keeps the semester groups', () => {
    expect(buildCourseRows(groups, [], []).map((g) => g.semester)).toEqual([1]);
  });

  it('marks the picked section and blocks what it overlaps', () => {
    const placed = resolvePlaced(
      [{ courseId: 1, sectionId: 11 }],
      [fis101, bdd201],
    );
    const [group] = buildCourseRows(groups, placed, []);

    const [fis, bdd] = group?.rows ?? [];
    expect(fis?.selectedSectionId).toBe(11);
    expect(fis?.sections.map((s) => s.availability.kind)).toEqual([
      'selected',
      'available',
    ]);
    expect(bdd?.selectedSectionId).toBeNull();
    expect(bdd?.sections.map((s) => s.availability.kind)).toEqual([
      'conflict',
      'available',
    ]);
  });

  it('blocks sections that overlap an enrolled course', () => {
    const enrolled = enrolledToBooked({
      courseId: 7,
      code: 'EST201',
      name: 'Statistics',
      sectionId: 71,
      meetings: [meeting('Thursday', '10:00', '12:00')],
    });
    const [group] = buildCourseRows(groups, [], [enrolled]);

    expect(group?.rows[1]?.sections.map((s) => s.availability.kind)).toEqual([
      'available',
      'conflict',
    ]);
  });

  it('only lets a course be dragged when it can be picked or is already picked', () => {
    const full = { ...bdd201, seatsLeft: 0 };
    const placed = resolvePlaced([{ courseId: 1, sectionId: 11 }], [fis101]);

    const [open, closed] =
      buildCourseRows(
        [{ semester: 1, courses: [{ ...fis101, seatsLeft: 0 }, full] }],
        placed,
        [],
      )[0]?.rows ?? [];

    expect(open?.canDrag).toBe(true);
    expect(closed?.canDrag).toBe(false);
  });
});
