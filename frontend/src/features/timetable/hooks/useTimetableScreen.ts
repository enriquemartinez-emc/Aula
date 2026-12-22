import type { EligibleCourseSummary, EnrolledSectionSummary } from '@/client';
import { useEligibleCourses } from '@/hooks/useEligibleCourses';
import { moveAvailability, sectionAvailability } from '../lib/availability';
import {
  hourRange,
  layoutWeek,
  type BlockSource,
  type CalendarView,
} from '../lib/calendar';
import type { Booked } from '../lib/conflicts';
import { buildCourseRows, type CourseRowGroup } from '../lib/courseRows';
import { enrolledToBooked, sectionLabel } from '../lib/sections';
import { useChangeSection } from './useChangeSection';
import { useDropCourse } from './useDropCourse';
import { useEnrollment } from './useEnrollment';
import { useSectionPreview } from './useSectionPreview';
import { useTimetableDnd, type TimetableDnd } from './useTimetableDnd';
import type { TimetableNotifier } from './useTimetableNotifier';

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
      dragged: { code: string; name: string } | undefined;
      /** The course waiting for the student to confirm dropping it. */
      dropRequest: EnrolledSectionSummary | undefined;
      dnd: TimetableDnd['contextProps'];
      actions: {
        previewSection: (courseId: number, sectionId: number) => void;
        clearPreview: () => void;
        requestDrop: (courseId: number) => void;
        confirmDrop: () => void;
        cancelDrop: () => void;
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
  notifier: TimetableNotifier,
): UseTimetableScreen {
  const { studentLabel, state } = useEligibleCourses();
  const ready = state.status === 'ready';
  const courses = ready ? state.courses : NO_COURSES;
  const enrolled = ready ? state.enrolled : NO_ENROLLED;

  const enrolledBooked = enrolled.map(enrolledToBooked);
  const { enroll } = useEnrollment(courses, enrolledBooked, notifier);
  const { move } = useChangeSection(enrolled, notifier);
  const drop = useDropCourse(enrolled, notifier);
  const dnd = useTimetableDnd(({ kind, courseId }, sectionId) => {
    if (kind === 'new') enroll(courseId, sectionId);
    else move(courseId, sectionId);
  });
  const preview = useSectionPreview();

  if (state.status !== 'ready') return { studentLabel, state };

  const draggedCourse =
    dnd.dragged?.kind === 'new'
      ? courses.find((c) => c.id === dnd.dragged?.courseId)
      : undefined;
  const draggedEnrolled =
    dnd.dragged?.kind === 'enrolled'
      ? enrolled.find((e) => e.courseId === dnd.dragged?.courseId)
      : undefined;
  const hovered = preview.hovered;

  // Faint outlines on the calendar: where the dragged (or hovered) course could go.
  const ghosts = draggedEnrolled
    ? moveGhosts(draggedEnrolled, enrolledBooked)
    : enrollGhosts(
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
      label: sectionLabel(e.sections.findIndex((x) => x.id === e.sectionId)),
      meetings: e.meetings,
    })),
    ...ghosts,
  ];

  // Every offered meeting sets the range, so the grid doesn't resize while sections are previewed.
  const range = hourRange([
    ...courses.flatMap((c) => c.sections.flatMap((s) => s.meetings)),
    ...enrolled.flatMap((e) => e.sections.flatMap((x) => x.meetings)),
  ]);

  return {
    studentLabel,
    state: {
      status: 'ready',
      groups: buildCourseRows(state.groups, enrolledBooked),
      calendar: layoutWeek(sources, range),
      dragged: draggedCourse ?? draggedEnrolled,
      dropRequest: drop.requested,
      dnd: dnd.contextProps,
      actions: {
        previewSection: preview.preview,
        clearPreview: preview.clear,
        requestDrop: drop.request,
        confirmDrop: drop.confirm,
        cancelDrop: drop.cancel,
      },
    },
  };
}

/**
 * The sections of one course the student could enroll in: all of them while the card is dragged, just
 * the hovered one on hover. Ones that can't be enrolled in are blocked.
 */
function enrollGhosts(
  course: EligibleCourseSummary | undefined,
  onlySectionId: number | null,
  enrolled: readonly Booked[],
): BlockSource[] {
  if (!course) return [];

  return course.sections.flatMap((section, index) => {
    if (onlySectionId !== null && section.id !== onlySectionId) return [];

    const availability = sectionAvailability(course, section, enrolled);
    return [
      ghost(availability.kind, {
        courseId: course.id,
        sectionId: section.id,
        code: course.code,
        name: course.name,
        label: sectionLabel(index),
        meetings: section.meetings,
      }),
    ];
  });
}

/** The other sections an enrolled course could move to. */
function moveGhosts(
  course: EnrolledSectionSummary,
  enrolled: readonly Booked[],
): BlockSource[] {
  return course.sections.flatMap((section, index) => {
    if (section.id === course.sectionId) return [];

    const availability = moveAvailability(course.courseId, section, enrolled);
    return [
      ghost(availability.kind, {
        courseId: course.courseId,
        sectionId: section.id,
        code: course.code,
        name: course.name,
        label: sectionLabel(index),
        meetings: section.meetings,
      }),
    ];
  });
}

function ghost(
  availability: 'available' | 'full' | 'conflict',
  source: Omit<BlockSource, 'kind'>,
): BlockSource {
  return {
    ...source,
    kind: availability === 'available' ? 'ghost' : 'ghost-blocked',
  };
}
