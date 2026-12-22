import { create } from 'zustand';
import type { Selection } from '../lib/selection';

type TimetableStore = {
  /** One section per course, in the order they were picked. Course data stays in TanStack Query. */
  selections: readonly Selection[];
  /** Picks a section; a course that already has one switches to the new section. */
  select: (courseId: number, sectionId: number) => void;
  remove: (courseId: number) => void;
  /** Empties the draft, once it has become a real enrollment. */
  clear: () => void;
};

/** Client-only draft shared by the course list and the calendar. Not persisted. */
export const useTimetableStore = create<TimetableStore>((set) => ({
  selections: [],
  select: (courseId, sectionId) =>
    set((state) => {
      const existing = state.selections.find((s) => s.courseId === courseId);
      if (existing?.sectionId === sectionId) return state;
      return {
        selections: existing
          ? state.selections.map((s) =>
              s.courseId === courseId ? { courseId, sectionId } : s,
            )
          : [...state.selections, { courseId, sectionId }],
      };
    }),
  remove: (courseId) =>
    set((state) => ({
      selections: state.selections.filter((s) => s.courseId !== courseId),
    })),
  clear: () => set({ selections: [] }),
}));
