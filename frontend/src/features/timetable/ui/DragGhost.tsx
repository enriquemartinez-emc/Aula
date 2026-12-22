import type { EligibleCourseSummary } from '@/client';

/** What follows the pointer while a course is dragged. */
export function DragGhost({ course }: { course: EligibleCourseSummary }) {
  return (
    <div className="rounded-xl border bg-card px-3 py-2 text-sm shadow-lg">
      <span className="text-muted-foreground">{course.code}</span> {course.name}
    </div>
  );
}
