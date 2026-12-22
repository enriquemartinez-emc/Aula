import { NoEligibleCourses } from '@/components/NoEligibleCourses';
import type { ReadyTimetable } from '../hooks/useTimetableScreen';
import { CourseRow } from './CourseRow';

type CoursePaneProps = {
  studentLabel: string | undefined;
  timetable: ReadyTimetable;
};

/** The left pane: eligible courses by semester. */
export function CoursePane({ studentLabel, timetable }: CoursePaneProps) {
  const { groups, actions } = timetable;

  return (
    <section
      aria-label="Eligible courses"
      className="flex min-h-0 flex-col border-b bg-muted lg:border-r lg:border-b-0 dark:bg-background"
    >
      {studentLabel && (
        <p className="shrink-0 border-b px-3 py-2 text-sm text-muted-foreground">
          {studentLabel}
        </p>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto">
        {groups.length === 0 ? (
          <div className="p-3">
            <NoEligibleCourses />
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.semester}>
              <h2 className="sticky top-0 z-10 bg-muted/95 px-3 py-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase backdrop-blur dark:bg-background/95">
                Semester {group.semester}
              </h2>
              <ul className="space-y-2 px-3 pt-0.5 pb-3">
                {group.rows.map((row) => (
                  <CourseRow
                    key={row.course.id}
                    row={row}
                    onPreviewSection={actions.previewSection}
                    onClearPreview={actions.clearPreview}
                  />
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
