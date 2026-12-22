import type { EligibleCourseSummary } from '@/client';
import { formatMeetingsCompact } from '@/lib/formatMeetings';
import type { SemesterGroup } from '@/lib/groupBySemester';
import { sectionAvailability, type SectionAvailability } from './availability';
import type { Booked } from './conflicts';
import { sectionLabel } from './sections';

export type SectionOption = {
  id: number;
  label: string;
  /** "Mon, Wed 14–16" */
  schedule: string;
  availability: SectionAvailability;
};

export type CourseRow = {
  course: EligibleCourseSummary;
  /** A full course can't be enrolled in, so there is nothing to drag. */
  canDrag: boolean;
  sections: SectionOption[];
};

export type CourseRowGroup = { semester: number; rows: CourseRow[] };

/** What each course row shows: its sections, and for each whether the student can enroll in it. */
export function buildCourseRows(
  groups: readonly SemesterGroup<EligibleCourseSummary>[],
  enrolled: readonly Booked[],
): CourseRowGroup[] {
  return groups.map((group) => ({
    semester: group.semester,
    rows: group.courses.map((course) => ({
      course,
      canDrag: course.seatsLeft > 0,
      sections: course.sections.map((section, index) => ({
        id: section.id,
        label: sectionLabel(index),
        schedule: formatMeetingsCompact(section.meetings),
        availability: sectionAvailability(course, section, enrolled),
      })),
    })),
  }));
}
