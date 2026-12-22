import type {
  EligibleCourseSummary,
  EnrolledSectionSummary,
  SectionSummary,
} from '@/client';
import type { Booked } from './conflicts';

/** The student's pick: one section of one course. */
export type Selection = { courseId: number; sectionId: number };

/** A selection resolved against the loaded courses. */
export type PlacedSelection = {
  course: EligibleCourseSummary;
  section: SectionSummary;
  /** 0 for the first section ("A"), 1 for the second ("B")... */
  sectionIndex: number;
};

/** "A", "B", ... for a section's position in its course. */
export function sectionLabel(index: number): string {
  return String.fromCharCode(65 + index);
}

/**
 * Resolves selections against the courses. A pick whose course or section is no longer offered
 * (the data was refreshed) drops out.
 */
export function resolvePlaced(
  selections: readonly Selection[],
  courses: readonly EligibleCourseSummary[],
): PlacedSelection[] {
  const byId = new Map(courses.map((course) => [course.id, course]));
  return selections.flatMap(({ courseId, sectionId }) => {
    const course = byId.get(courseId);
    const sectionIndex =
      course?.sections.findIndex((section) => section.id === sectionId) ?? -1;
    const section = course?.sections[sectionIndex];
    return course && section ? [{ course, section, sectionIndex }] : [];
  });
}

export function placedToBooked({ course, section }: PlacedSelection): Booked {
  return {
    courseId: course.id,
    code: course.code,
    meetings: section.meetings,
  };
}

export function enrolledToBooked(enrolled: EnrolledSectionSummary): Booked {
  return {
    courseId: enrolled.courseId,
    code: enrolled.code,
    meetings: enrolled.meetings,
  };
}
