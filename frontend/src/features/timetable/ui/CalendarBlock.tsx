import { XIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CalendarBlock as CalendarBlockModel } from '../lib/calendar';
import { courseColor } from '../lib/courseColors';
import { useDragSource } from '../hooks/useDragSource';
import { useSectionDrop } from '../hooks/useSectionDrop';

const BASE =
  'absolute inset-x-0.5 overflow-hidden rounded-md border-l-4 px-1.5 py-1 text-xs leading-tight';

function position({ topPercent, heightPercent }: CalendarBlockModel) {
  return { top: `${topPercent}%`, height: `${heightPercent}%` };
}

/** A course the student is enrolled in: drag it to another section, or remove it with the ×. */
export function EnrolledBlock({
  block,
  onRemove,
}: {
  block: CalendarBlockModel;
  onRemove: (courseId: number) => void;
}) {
  const { dragRef, dragProps, isDragging } = useDragSource(
    block.key,
    { kind: 'enrolled', courseId: block.courseId },
    false,
  );

  return (
    <div
      ref={dragRef}
      {...dragProps}
      aria-label={`${block.name}, section ${block.label}`}
      title="Drag to another section"
      className={cn(
        BASE,
        'z-10 cursor-grab touch-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        courseColor(block.courseId).block,
        isDragging && 'opacity-40',
      )}
      style={position(block)}
    >
      <button
        type="button"
        aria-label={`Drop ${block.code}`}
        className="absolute top-0.5 right-0.5 cursor-pointer rounded-sm p-0.5 text-foreground/70 hover:bg-background/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        onClick={() => onRemove(block.courseId)}
      >
        <XIcon aria-hidden className="size-3" />
      </button>
      <p className="pr-4 font-semibold">
        {block.code} · {block.label}
      </p>
      <p className="truncate text-foreground/80">{block.name}</p>
    </div>
  );
}

/** A section the student could enroll in: a faint outline, and a drop target for its course. */
export function GhostBlock({ block }: { block: CalendarBlockModel }) {
  const { dropRef, isOver } = useSectionDrop(
    block.key,
    { courseId: block.courseId, sectionId: block.sectionId },
    false,
  );

  return (
    <div
      ref={dropRef}
      className={cn(
        BASE,
        'pointer-events-none z-20 border border-l-4 border-dashed',
        courseColor(block.courseId).ghost,
        isOver && 'ring-2 ring-ring',
      )}
      style={position(block)}
    >
      <p className="font-semibold">
        {block.code} · {block.label}
      </p>
    </div>
  );
}

/** A section the student can't enroll in or move to (overlap or full): shown so the student sees why, never a drop target. */
export function BlockedGhostBlock({ block }: { block: CalendarBlockModel }) {
  const { dropRef } = useSectionDrop(
    block.key,
    { courseId: block.courseId, sectionId: block.sectionId },
    true,
  );

  return (
    <div
      ref={dropRef}
      className={cn(
        BASE,
        'pointer-events-none z-20 border border-l-4 border-dashed border-destructive/70 bg-destructive/10 text-destructive',
      )}
      style={position(block)}
    >
      <p className="font-semibold">
        {block.code} · {block.label}
      </p>
      <p>Overlaps or full</p>
    </div>
  );
}
