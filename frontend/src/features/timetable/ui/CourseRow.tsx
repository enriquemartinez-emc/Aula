import { GripVerticalIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CourseRow as CourseRowModel } from '../lib/courseRows';
import { useCourseDrag } from '../hooks/useCourseDrag';
import { SectionChip } from './SectionChip';

type CourseRowProps = {
  row: CourseRowModel;
  onToggleSection: (courseId: number, sectionId: number) => void;
  onPreviewSection: (courseId: number, sectionId: number) => void;
  onClearPreview: () => void;
};

/** A compact course: title line (drag handle) and its two sections to choose between. */
export function CourseRow({
  row,
  onToggleSection,
  onPreviewSection,
  onClearPreview,
}: CourseRowProps) {
  const { course } = row;
  const { rowRef, handleRef, handleProps, isDragging } = useCourseDrag(
    course.id,
    !row.canDrag,
  );

  return (
    <li
      ref={rowRef}
      className={cn(
        'space-y-1.5 rounded-lg border bg-card p-2',
        isDragging && 'opacity-40',
      )}
    >
      <div
        ref={handleRef}
        {...handleProps}
        className={cn(
          'flex items-center gap-1.5 rounded-sm text-sm',
          row.canDrag ? 'cursor-grab touch-none' : 'cursor-default',
        )}
      >
        <GripVerticalIcon
          aria-hidden
          className={cn(
            'size-4 shrink-0 text-muted-foreground',
            !row.canDrag && 'invisible',
          )}
        />
        <span className="font-medium">{course.code}</span>
        <span className="min-w-0 flex-1 truncate text-muted-foreground">
          {course.name}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground">
          {course.credits} cr ·{' '}
          {course.seatsLeft > 0 ? `${course.seatsLeft} left` : 'Full'}
        </span>
      </div>
      <div className="flex gap-1.5">
        {row.sections.map((section) => (
          <SectionChip
            key={section.id}
            section={section}
            onToggle={() => onToggleSection(course.id, section.id)}
            onPreview={() => onPreviewSection(course.id, section.id)}
            onClearPreview={onClearPreview}
          />
        ))}
      </div>
    </li>
  );
}
