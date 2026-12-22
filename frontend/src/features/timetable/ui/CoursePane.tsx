import { LoaderCircleIcon } from 'lucide-react';
import { NoEligibleCourses } from '@/components/NoEligibleCourses';
import { Button } from '@/components/ui/button';
import type { ReadyTimetable } from '../hooks/useTimetableScreen';
import { CourseRow } from './CourseRow';

type CoursePaneProps = {
  studentLabel: string | undefined;
  timetable: ReadyTimetable;
};

/** The left pane: eligible courses by semester, and the pinned summary with the Confirm button. */
export function CoursePane({ studentLabel, timetable }: CoursePaneProps) {
  const { groups, summary, actions } = timetable;

  return (
    <section
      aria-label="Eligible courses"
      className="flex min-h-0 flex-col border-b lg:border-r lg:border-b-0"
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
              <h2 className="sticky top-0 z-10 bg-background/95 px-3 py-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase backdrop-blur">
                Semester {group.semester}
              </h2>
              <ul className="space-y-1.5 px-3 pb-3">
                {group.rows.map((row) => (
                  <CourseRow
                    key={row.course.id}
                    row={row}
                    onToggleSection={actions.toggleSection}
                    onPreviewSection={actions.previewSection}
                    onClearPreview={actions.clearPreview}
                  />
                ))}
              </ul>
            </div>
          ))
        )}
      </div>

      <footer className="flex shrink-0 items-center justify-between gap-3 border-t p-3">
        <p className="text-sm" aria-live="polite">
          <span className="font-medium">
            {summary.courseCount}{' '}
            {summary.courseCount === 1 ? 'course' : 'courses'}
          </span>
          <span className="text-muted-foreground">
            {' '}
            · {summary.credits} credits
          </span>
        </p>
        <Button disabled={!summary.canConfirm} onClick={actions.confirm}>
          {summary.isSubmitting && (
            <LoaderCircleIcon aria-hidden className="animate-spin" />
          )}
          {summary.isSubmitting ? 'Confirming…' : 'Confirm enrollment'}
        </Button>
      </footer>
    </section>
  );
}
