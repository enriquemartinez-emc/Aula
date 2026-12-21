export type SemesterGroup<T> = { semester: number; courses: T[] };

/** Groups courses by semester (ascending), keeping the input order inside each group. */
export function groupBySemester<T extends { semester: number }>(
  courses: readonly T[],
): SemesterGroup<T>[] {
  const bySemester = new Map<number, T[]>();
  for (const course of courses) {
    const group = bySemester.get(course.semester);
    if (group) group.push(course);
    else bySemester.set(course.semester, [course]);
  }
  return [...bySemester.entries()]
    .sort(([a], [b]) => a - b)
    .map(([semester, grouped]) => ({ semester, courses: grouped }));
}
