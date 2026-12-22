import { Skeleton } from '@/components/ui/skeleton';
import { CourseGrid } from './CourseGrid';

export function CoursesLoading() {
  return (
    <CourseGrid
      role="status"
      aria-busy="true"
      aria-label="Loading your courses"
    >
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton key={index} className="h-36 rounded-xl" />
      ))}
    </CourseGrid>
  );
}
