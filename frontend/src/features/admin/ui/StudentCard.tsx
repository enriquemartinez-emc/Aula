import { Button } from '@ui-sdk/react/button';
import { buttonVariants } from '@/components/ui/button';
import type { StudentRow } from '../hooks/useStudentsScreen';
import type { Change } from '../lib/changes';

type StudentCardProps = {
  student: StudentRow;
  disabled: boolean;
  onRequest: (change: Change) => void;
};

const OUTLINE = buttonVariants({ variant: 'outline', size: 'sm' });
const RESULTS = [
  { result: 'Passed', label: 'Pass' },
  { result: 'Failed', label: 'Fail' },
] as const;

export function StudentCard({
  student,
  disabled,
  onRequest,
}: StudentCardProps) {
  const { nextSemester } = student;

  return (
    <li className="rounded-3xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold">{student.name}</h2>
          <p className="text-sm text-muted-foreground">
            {student.email} · Semester {student.currentSemester}
          </p>
        </div>
        {nextSemester !== undefined && (
          <Button
            disabled={disabled}
            className={OUTLINE}
            aria-label={`Move ${student.name} to semester ${nextSemester}`}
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
                  aria-label={`${label} ${student.name} in ${course.name}`}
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
    </li>
  );
}
