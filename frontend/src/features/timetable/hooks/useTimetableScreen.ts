import type { EligibleCourseSummary } from '@/client';
import { useEligibleCourses } from '@/hooks/useEligibleCourses';
import type { EligibleCoursesState } from '@/hooks/useEligibleCourses';
import type { SemesterGroup } from '@/lib/groupBySemester';
import { hourRange, layoutWeek, type CalendarView } from '../lib/calendar';
import { evaluateAdd } from '../lib/conflicts';
import {
  useConfirmEnrollment,
  type ConfirmationState,
} from './useConfirmEnrollment';
import { useTimetable, type AddRejection } from './useTimetable';
import { useTimetableDnd, type TimetableDnd } from './useTimetableDnd';

export type TimetableState =
  | Exclude<EligibleCoursesState, { status: 'ready' }>
  | {
      status: 'ready';
      groups: SemesterGroup<EligibleCourseSummary>[];
      /** Ids of the courses in the timetable. */
      placedIds: ReadonlySet<number>;
      calendar: CalendarView;
      rejection: AddRejection | null;
      dismissRejection: () => void;
      placedCount: number;
      confirmation: ConfirmationState;
      canConfirm: boolean;
      confirm: () => void;
      dismissConfirmation: () => void;
      add: (courseId: number) => void;
      remove: (courseId: number) => void;
      /** The course being dragged, for the drag overlay. */
      dragged: EligibleCourseSummary | null;
      dnd: TimetableDnd['contextProps'];
    };

export type TimetableReady = Extract<TimetableState, { status: 'ready' }>;

const NO_COURSES: readonly EligibleCourseSummary[] = [];

/** Everything the timetable screen needs: eligible courses, the draft timetable and drag-and-drop. */
export function useTimetableScreen(): {
  studentLabel: string | undefined;
  state: TimetableState;
} {
  const { studentLabel, state: eligible } = useEligibleCourses();
  const courses = eligible.status === 'ready' ? eligible.courses : NO_COURSES;

  const timetable = useTimetable(courses);
  const enrollment = useConfirmEnrollment(
    courses,
    timetable.placed.map((course) => course.id),
  );

  // Changing the draft makes the last confirmation result stale.
  const add = (courseId: number) => {
    enrollment.reset();
    timetable.add(courseId);
  };
  const remove = (courseId: number) => {
    enrollment.reset();
    timetable.remove(courseId);
  };
  const dnd = useTimetableDnd(add);

  if (eligible.status !== 'ready') {
    return { studentLabel, state: eligible };
  }

  const dragged =
    courses.find((course) => course.id === dnd.draggedCourseId) ?? null;
  const preview =
    dragged && dnd.isOverCalendar
      ? {
          course: dragged,
          conflicts: evaluateAdd(dragged, timetable.placed).kind === 'conflict',
        }
      : null;

  return {
    studentLabel,
    state: {
      status: 'ready',
      groups: eligible.groups,
      placedIds: timetable.placedIds,
      calendar: layoutWeek(timetable.placed, preview, hourRange(courses)),
      rejection: timetable.rejection,
      dismissRejection: timetable.dismissRejection,
      placedCount: timetable.placed.length,
      confirmation: enrollment.state,
      canConfirm:
        timetable.placed.length > 0 && enrollment.state.status !== 'submitting',
      confirm: enrollment.confirm,
      dismissConfirmation: enrollment.reset,
      add,
      remove,
      dragged,
      dnd: dnd.contextProps,
    },
  };
}
