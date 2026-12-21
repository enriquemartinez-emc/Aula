import { useQuery } from '@tanstack/react-query';
import { getEligibleCoursesOptions } from '@/client/@tanstack/react-query.gen';
import { zRejectionResponse } from '@/client/zod.gen';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { CourseCard } from './CourseCard';
import { groupBySemester } from './groupBySemester';

// No auth yet: the single seeded student (Ana) is always the current student.
const DEMO_STUDENT_ID = 1;

const REJECTION_COPY: Record<string, string> = {
  StudentNotFound: "We couldn't find your student record.",
};

export function EligibleCoursesPage() {
  const { data, error, isPending, isError, isFetching, refetch } = useQuery(
    getEligibleCoursesOptions({ path: { studentId: DEMO_STUDENT_ID } }),
  );

  if (isPending) {
    return (
      <PageShell>
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
          aria-label="Loading your courses"
        >
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-36 rounded-xl" />
          ))}
        </div>
      </PageShell>
    );
  }

  if (isError) {
    const rejection = zRejectionResponse.safeParse(error);
    const message =
      (rejection.success && REJECTION_COPY[rejection.data.code]) ||
      'Something went wrong while loading your courses.';

    return (
      <PageShell>
        <Alert variant="destructive">
          <AlertTitle>Couldn't load your courses</AlertTitle>
          <AlertDescription>
            <p>{message}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              disabled={isFetching}
              onClick={() => void refetch()}
            >
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      </PageShell>
    );
  }

  const groups = groupBySemester(data.courses);

  return (
    <PageShell
      subtitle={`${data.student.name} · Semester ${data.student.currentSemester}`}
    >
      {groups.length === 0 ? (
        <Alert>
          <AlertTitle>Nothing to enroll in right now</AlertTitle>
          <AlertDescription>
            You don't have any courses unlocked at the moment.
          </AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-8">
          {groups.map((group) => (
            <section
              key={group.semester}
              aria-labelledby={`semester-${group.semester}`}
            >
              <h2
                id={`semester-${group.semester}`}
                className="mb-3 text-lg font-medium"
              >
                Semester {group.semester}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.courses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </PageShell>
  );
}

function PageShell({
  subtitle,
  children,
}: {
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Courses available to you
        </h1>
        {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
      </header>
      {children}
    </main>
  );
}
