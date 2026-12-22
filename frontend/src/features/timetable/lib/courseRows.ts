import type { EligibleCourseSummary } from '@/client';
import { formatMeetingsCompact } from '@/lib/formatMeetings';
import type { SemesterGroup } from '@/lib/groupBySemester';
import { sectionAvailability, type SectionAvailability } from './availability';
import type { Booked } from './conflicts';
import {
  placedToBooked,
  sectionLabel,
  type PlacedSelection,
} from './selection';

export type SectionOption = {
  id: number;
  label: string;
  /** "Mon, Wed 14–16" */
  schedule: string;
  availability: SectionAvailability;
};

export type CourseRow = {
  course: EligibleCourseSummary;
  selectedSectionId: number | null;
  /** A full course can't be newly picked, so there is nothing to drag. */
  canDrag: boolean;
  sections: SectionOption[];
};

export type CourseRowGroup = { semester: number; rows: CourseRow[] };

/** What each course row shows: its sections, and for each whether it can be picked. */
export function buildCourseRows(
  groups: readonly SemesterGroup<EligibleCourseSummary>[],
  placed: readonly PlacedSelection[],
  enrolled: readonly Booked[],
): CourseRowGroup[] {
  const booked = placed.map(placedToBooked);
  const selectedByCourse = new Map(
    placed.map(({ course, section }) => [course.id, section.id]),
  );

  return groups.map((group) => ({
    semester: group.semester,
    rows: group.courses.map((course) => {
      const selectedSectionId = selectedByCourse.get(course.id) ?? null;
      return {
        course,
        selectedSectionId,
        canDrag: selectedSectionId !== null || course.seatsLeft > 0,
        sections: course.sections.map((section, index) => ({
          id: section.id,
          label: sectionLabel(index),
          schedule: formatMeetingsCompact(section.meetings),
          availability: sectionAvailability(course, section, {
            selectedSectionId,
            placed: booked,
            enrolled,
          }),
        })),
      };
    }),
  }));
}
