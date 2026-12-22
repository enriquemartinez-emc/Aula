import { useEligibleCourses } from '@/hooks/useEligibleCourses';
import type { EligibleCourseSummary, EnrolledSectionSummary } from '@/client';
import {
  hourRange,
  layoutWeek,
  type BlockSource,
  type CalendarView,
} from '../lib/calendar';
import { buildCourseRows, type CourseRowGroup } from '../lib/courseRows';
import { sectionAvailability } from '../lib/availability';
import {
  placedToBooked,
  sectionLabel,
  type PlacedSelection,
} from '../lib/selection';
import {
  useConfirmEnrollment,
  type EnrollmentNotifier,
} from './useConfirmEnrollment';
import { useSectionPreview } from './useSectionPreview';
import { useTimetable } from './useTimetable';
import { useTimetableDnd, type TimetableDnd } from './useTimetableDnd';

const NO_COURSES: EligibleCourseSummary[] = [];
const NO_ENROLLED: EnrolledSectionSummary[] = [];

export type TimetableScreenState =
  | { status: 'loading' }
  | { status: 'error'; message: string; isRetrying: boolean; retry: () => void }
  | {
      status: 'ready';
      groups: CourseRowGroup[];
      calendar: CalendarView;
      /** The course being dragged, for the drag overlay. */
      dragged: EligibleCourseSummary | undefined;
      dnd: TimetableDnd['contextProps'];
      summary: {
        courseCount: number;
        credits: number;
        canConfirm: boolean;
        isSubmitting: boolean;
      };
      actions: {
        /** Picks the section, or removes it when it is already the pick. */
        toggleSection: (courseId: number, sectionId: number) => void;
        remove: (courseId: number) => void;
        previewSection: (courseId: number, sectionId: number) => void;
        clearPreview: () => void;
        confirm: () => void;
      };
    };

export type ReadyTimetable = Extract<TimetableScreenState, { status: 'ready' }>;

export type UseTimetableScreen = {
  /** "Ana Rivera · Semester 3"; undefined until the student is known. */
  studentLabel: string | undefined;
  state: TimetableScreenState;
};

/** The whole timetable screen as one view model: loading, error, or the course list plus calendar. */
export function useTimetableScreen(
  notifier: EnrollmentNotifier,
): UseTimetableScreen {
  const { studentLabel, state } = useEligibleCourses();
  const ready = state.status === 'ready';
  const courses = ready ? state.courses : NO_COURSES;
  const enrolled = ready ? state.enrolled : NO_ENROLLED;

  const timetable = useTimetable(courses, enrolled);
  const { placed, enrolledBooked } = timetable;
  const preview = useSectionPreview();
  const confirmation = useConfirmEnrollment(placed, notifier);
  const dnd = useTimetableDnd(timetable.select);

  if (state.status !== 'ready') return { studentLabel, state };

  const draggedCourse = courses.find((c) => c.id === dnd.draggedCourseId);
  const hovered = preview.hovered;

  const ghosts = ghostSources(
    draggedCourse ?? courses.find((c) => c.id === hovered?.courseId),
    draggedCourse ? null : (hovered?.sectionId ?? null),
    placed,
    enrolledBooked,
  );

  const sources: BlockSource[] = [
    ...enrolled.map((e) => ({
      kind: 'enrolled' as const,
      courseId: e.courseId,
      sectionId: e.sectionId,
      code: e.code,
      name: e.name,
      label: '',
      meetings: e.meetings,
    })),
    ...placed.map(({ course, section, sectionIndex }) => ({
      kind: 'placed' as const,
      courseId: course.id,
      sectionId: section.id,
      code: course.code,
      name: course.name,
      label: sectionLabel(sectionIndex),
      meetings: section.meetings,
    })),
    ...ghosts,
  ];

  // Every offered meeting sets the range, so the grid doesn't resize while sections are previewed.
  const range = hourRange([
    ...courses.flatMap((c) => c.sections.flatMap((s) => s.meetings)),
    ...enrolled.flatMap((e) => e.meetings),
  ]);

  return {
    studentLabel,
    state: {
      status: 'ready',
      groups: buildCourseRows(state.groups, placed, enrolledBooked),
      calendar: layoutWeek(sources, range),
      dragged: draggedCourse,
      dnd: dnd.contextProps,
      summary: {
        courseCount: placed.length,
        credits: timetable.credits,
        canConfirm: placed.length > 0 && !confirmation.isSubmitting,
        isSubmitting: confirmation.isSubmitting,
      },
      actions: {
        toggleSection: (courseId, sectionId) => {
          const isPicked = placed.some(
            (p) => p.course.id === courseId && p.section.id === sectionId,
          );
          if (isPicked) timetable.remove(courseId);
          else timetable.select(courseId, sectionId);
        },
        remove: timetable.remove,
        previewSection: preview.preview,
        clearPreview: preview.clear,
        confirm: confirmation.confirm,
      },
    },
  };
}

/**
 * The sections of one course that could be picked, drawn faintly on the calendar: all of them
 * while the course is dragged, just the hovered one on hover. Ones that can't be picked are blocked.
 */
function ghostSources(
  course: EligibleCourseSummary | undefined,
  onlySectionId: number | null,
  placed: readonly PlacedSelection[],
  enrolled: Parameters<typeof sectionAvailability>[2]['enrolled'],
): BlockSource[] {
  if (!course) return [];

  const selectedSectionId =
    placed.find((p) => p.course.id === course.id)?.section.id ?? null;

  return course.sections.flatMap((section, index) => {
    if (section.id === selectedSectionId) return [];
    if (onlySectionId !== null && section.id !== onlySectionId) return [];

    const availability = sectionAvailability(course, section, {
      selectedSectionId,
      placed: placed.map(placedToBooked),
      enrolled,
    });
    return [
      {
        kind: availability.kind === 'available' ? 'ghost' : 'ghost-blocked',
        courseId: course.id,
        sectionId: section.id,
        code: course.code,
        name: course.name,
        label: sectionLabel(index),
        meetings: section.meetings,
      } satisfies BlockSource,
    ];
  });
}
