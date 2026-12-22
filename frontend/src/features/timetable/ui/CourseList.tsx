import type { EligibleCourseSummary } from '@/client';
import { SemesterSection } from '@/components/SemesterSection';
import type { SemesterGroup } from '@/lib/groupBySemester';
import { TimetableCourseCard } from './TimetableCourseCard';

type CourseListProps = {
  groups: SemesterGroup<EligibleCourseSummary>[];
  placedIds: ReadonlySet<number>;
  onAdd: (courseId: number) => void;
  onRemove: (courseId: number) => void;
};

export function CourseList({
  groups,
  placedIds,
  onAdd,
  onRemove,
}: CourseListProps) {
  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <SemesterSection key={group.semester} semester={group.semester}>
          <div className="space-y-2">
            {group.courses.map((course) => (
              <TimetableCourseCard
                key={course.id}
                course={course}
                isPlaced={placedIds.has(course.id)}
                onAdd={onAdd}
                onRemove={onRemove}
              />
            ))}
          </div>
        </SemesterSection>
      ))}
    </div>
  );
}
