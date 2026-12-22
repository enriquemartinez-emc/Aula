import { CoursesLoadError } from '@/components/CoursesLoadError';
import { NoEligibleCourses } from '@/components/NoEligibleCourses';
import { SemesterSection } from '@/components/SemesterSection';
import type { EligibleCoursesState } from '@/hooks/useEligibleCourses';
import { CourseCard } from './CourseCard';
import { CourseGrid } from './CourseGrid';
import { CoursesLoading } from './CoursesLoading';

export function EligibleCoursesList({
  state,
}: {
  state: EligibleCoursesState;
}) {
  if (state.status === 'loading') return <CoursesLoading />;

  if (state.status === 'error') {
    return (
      <CoursesLoadError
        message={state.message}
        isRetrying={state.isRetrying}
        onRetry={state.retry}
      />
    );
  }

  if (state.status === 'empty') return <NoEligibleCourses />;

  // Narrowed to 'ready': adding a status to the union breaks the build here.
  return (
    <div className="space-y-8">
      {state.groups.map((group) => (
        <SemesterSection key={group.semester} semester={group.semester}>
          <CourseGrid>
            {group.courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </CourseGrid>
        </SemesterSection>
      ))}
    </div>
  );
}
