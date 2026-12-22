import { create } from 'zustand';

type TimetableStore = {
  /** Course ids in the draft timetable. Course data stays in TanStack Query. */
  courseIds: readonly number[];
  add: (courseId: number) => void;
  remove: (courseId: number) => void;
  /** Empties the draft, once it has become a real enrollment. */
  clear: () => void;
};

/** Client-only draft shared by the course list and the calendar. Not persisted. */
export const useTimetableStore = create<TimetableStore>((set) => ({
  courseIds: [],
  add: (courseId) =>
    set((state) =>
      state.courseIds.includes(courseId)
        ? state
        : { courseIds: [...state.courseIds, courseId] },
    ),
  remove: (courseId) =>
    set((state) => ({
      courseIds: state.courseIds.filter((id) => id !== courseId),
    })),
  clear: () => set({ courseIds: [] }),
}));
