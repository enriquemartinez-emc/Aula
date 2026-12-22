import type { EligibleCourseSummary, EnrolledSectionSummary } from '@/client';
import { useEligibleCourses } from '@/hooks/useEligibleCourses';
import { sectionAvailability } from '../lib/availability';
import {
  hourRange,
  layoutWeek,
  type BlockSource,
  type CalendarView,
} from '../lib/calendar';
import type { Booked } from '../lib/conflicts';
import { buildCourseRows, type CourseRowGroup } from '../lib/courseRows';
import { enrolledToBooked, sectionLabel } from '../lib/sections';
import { useEnrollment, type EnrollmentNotifier } from './useEnrollment';
import { useSectionPreview } from './useSectionPreview';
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
      actions: {
        previewSection: (courseId: number, sectionId: number) => void;
        clearPreview: () => void;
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

  const enrolledBooked = enrolled.map(enrolledToBooked);
  const { enroll } = useEnrollment(courses, enrolledBooked, notifier);
  const dnd = useTimetableDnd(enroll);
  const preview = useSectionPreview();

  if (state.status !== 'ready') return { studentLabel, state };

  const draggedCourse = courses.find((c) => c.id === dnd.draggedCourseId);
  const hovered = preview.hovered;

  const ghosts = ghostSources(
    draggedCourse ?? courses.find((c) => c.id === hovered?.courseId),
    draggedCourse ? null : (hovered?.sectionId ?? null),
    enrolledBooked,
  );

  const sources: BlockSource[] = [
    ...enrolled.map((e) => ({
      kind: 'enrolled' as const,
      courseId: e.courseId,
      sectionId: e.sectionId,
      code: e.code,
      name: e.name,
      meetings: e.meetings,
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
      groups: buildCourseRows(state.groups, enrolledBooked),
      calendar: layoutWeek(sources, range),
      dragged: draggedCourse,
      dnd: dnd.contextProps,
      actions: {
        previewSection: preview.preview,
        clearPreview: preview.clear,
      },
    },
  };
}

/**
 * The sections of one course the student could enroll in, drawn faintly on the calendar: all of them
 * while the course is dragged, just the hovered one on hover. Ones that can't be enrolled in are blocked.
 */
function ghostSources(
  course: EligibleCourseSummary | undefined,
  onlySectionId: number | null,
  enrolled: readonly Booked[],
): BlockSource[] {
  if (!course) return [];

  return course.sections.flatMap((section, index) => {
    if (onlySectionId !== null && section.id !== onlySectionId) return [];

    const availability = sectionAvailability(course, section, enrolled);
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
