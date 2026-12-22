import { Button } from '@ui-sdk/react/button';
import { buttonVariants } from '@/components/ui/button';
import type { StudentDetail } from '../hooks/useStudentDetail';
import type { Change } from '../lib/changes';

type StudentRecordProps = {
  student: StudentDetail;
  disabled: boolean;
  onRequest: (change: Change) => void;
};

const OUTLINE = buttonVariants({ variant: 'outline', size: 'sm' });
const RESULTS = [
  { result: 'Passed', label: 'Pass' },
  { result: 'Failed', label: 'Fail' },
] as const;

/** The semester and the courses waiting for a grade, each with its actions. */
export function StudentRecord({
  student,
  disabled,
  onRequest,
}: StudentRecordProps) {
  const { nextSemester } = student;

  return (
    <section className="rounded-3xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Semester {student.currentSemester}</h2>
        {nextSemester !== undefined && (
          <Button
            disabled={disabled}
            className={OUTLINE}
            onClick={() =>
              onRequest({ kind: 'semester', student, semester: nextSemester })
            }
          >
            Move to semester {nextSemester}
          </Button>
        )}
      </div>

      {student.enrolled.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          No courses to grade.
        </p>
      ) : (
        <ul className="mt-3 divide-y border-t">
          {student.enrolled.map((course) => (
            <li
              key={course.courseId}
              className="flex flex-wrap items-center gap-2 py-2"
            >
              <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium">
                {course.code}
              </span>
              <span className="min-w-0 flex-1 text-sm">{course.name}</span>
              {RESULTS.map(({ result, label }) => (
                <Button
                  key={result}
                  disabled={disabled}
                  className={OUTLINE}
                  aria-label={`${label} ${course.name}`}
                  onClick={() =>
                    onRequest({ kind: 'grade', student, course, result })
                  }
                >
                  {label}
                </Button>
              ))}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
