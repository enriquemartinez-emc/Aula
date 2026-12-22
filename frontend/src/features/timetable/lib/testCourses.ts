// Builders for the tests in this folder. Not imported by the app.
import type {
  DayOfWeek,
  EligibleCourseSummary,
  MeetingSummary,
  SectionSummary,
} from '@/client';

export const meeting = (
  day: DayOfWeek,
  start: string,
  end: string,
): MeetingSummary => ({ day, start: `${start}:00`, end: `${end}:00` });

/** Section ids are `courseId * 10 + position + 1`: course 4's sections are 41 and 42. */
export const section = (
  courseId: number,
  position: number,
  meetings: MeetingSummary[],
): SectionSummary => ({ id: courseId * 10 + position + 1, meetings });

export const course = (
  id: number,
  code: string,
  sections: MeetingSummary[][],
  overrides: Partial<EligibleCourseSummary> = {},
): EligibleCourseSummary => ({
  id,
  code,
  name: `${code} name`,
  credits: 4,
  semester: 1,
  prerequisites: [],
  seatsLeft: 10,
  sections: sections.map((meetings, position) =>
    section(id, position, meetings),
  ),
  ...overrides,
});

/** A course's section by position; throws instead of returning undefined so tests stay assertion-free. */
export function sectionAt(
  course: EligibleCourseSummary,
  position: number,
): SectionSummary {
  const found = course.sections[position];
  if (!found) throw new Error(`${course.code} has no section ${position}`);
  return found;
}
