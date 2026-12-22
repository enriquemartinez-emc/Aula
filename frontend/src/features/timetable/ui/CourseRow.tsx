import { GripVerticalIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { courseColor } from '../lib/courseColors';
import type { CourseRow as CourseRowModel } from '../lib/courseRows';
import { useCourseDrag } from '../hooks/useCourseDrag';
import { SeatBadge } from './SeatBadge';
import { SectionChip } from './SectionChip';

type CourseRowProps = {
  row: CourseRowModel;
  onPreviewSection: (courseId: number, sectionId: number) => void;
  onClearPreview: () => void;
};

/** A course card: drag it onto one of its sections on the calendar to enroll. */
export function CourseRow({
  row,
  onPreviewSection,
  onClearPreview,
}: CourseRowProps) {
  const { course } = row;
  const { dragRef, dragProps, isDragging } = useCourseDrag(
    course.id,
    !row.canDrag,
  );

  return (
    <li
      ref={dragRef}
      {...dragProps}
      aria-label={course.name}
      className={cn(
        'relative overflow-hidden rounded-xl border bg-card py-2.5 pr-2.5 pl-4 shadow-sm',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        row.canDrag
          ? 'cursor-grab transition hover:-translate-y-0.5 hover:shadow-md'
          : 'opacity-60',
        isDragging && 'opacity-40',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'absolute inset-y-0 left-0 w-1.5',
          courseColor(course.id).stripe,
        )}
      />

      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold">{course.name}</h3>
          <p className="text-xs text-muted-foreground">
            {course.code} · {course.credits} cr
          </p>
        </div>
        <SeatBadge seatsLeft={course.seatsLeft} />
        {row.canDrag && (
          // Only the grip blocks touch scrolling, so a finger on the rest of the card scrolls the list.
          <span aria-hidden className="touch-none p-0.5 text-muted-foreground">
            <GripVerticalIcon className="size-4" />
          </span>
        )}
      </div>

      <div className="mt-2 flex gap-1.5">
        {row.sections.map((section) => (
          <SectionChip
            key={section.id}
            section={section}
            onPreview={() => onPreviewSection(course.id, section.id)}
            onClearPreview={onClearPreview}
          />
        ))}
      </div>
    </li>
  );
}
