import { useMemo, useState } from 'react';
import {
  evaluateAdd,
  type Conflict,
  type TimetableCourse,
} from '../lib/conflicts';
import { useTimetableStore } from './useTimetableStore';

/** Why the last attempt to add a course was refused. */
export type AddRejection = {
  course: { code: string; name: string };
  conflicts: Conflict[];
};

/** The draft timetable over the available courses: placed courses, add (rule-checked) and remove. */
export function useTimetable<T extends TimetableCourse>(courses: readonly T[]) {
  const courseIds = useTimetableStore((state) => state.courseIds);
  const addId = useTimetableStore((state) => state.add);
  const removeId = useTimetableStore((state) => state.remove);
  const [rejection, setRejection] = useState<AddRejection | null>(null);

  const byId = useMemo(
    () => new Map(courses.map((course) => [course.id, course])),
    [courses],
  );
  // A course that is no longer eligible drops out of the timetable.
  const placed = useMemo(
    () => courseIds.flatMap((id) => byId.get(id) ?? []),
    [courseIds, byId],
  );
  const placedIds = useMemo(
    () => new Set(placed.map((course) => course.id)),
    [placed],
  );

  function add(courseId: number) {
    const candidate = byId.get(courseId);
    if (!candidate) return;

    const outcome = evaluateAdd(candidate, placed);
    if (outcome.kind === 'addable') {
      addId(courseId);
      setRejection(null);
    } else if (outcome.kind === 'conflict') {
      setRejection({
        course: { code: candidate.code, name: candidate.name },
        conflicts: outcome.conflicts,
      });
    }
  }

  function remove(courseId: number) {
    removeId(courseId);
    setRejection(null);
  }

  return {
    placed,
    placedIds,
    rejection,
    dismissRejection: () => setRejection(null),
    add,
    remove,
  };
}
