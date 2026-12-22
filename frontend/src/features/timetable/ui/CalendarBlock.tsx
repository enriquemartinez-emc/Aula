import { XIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CalendarBlock as CalendarBlockModel } from '../lib/calendar';
import { courseColor } from '../lib/courseColors';
import { useSectionDrop } from '../hooks/useSectionDrop';

const BASE =
  'absolute inset-x-0.5 overflow-hidden rounded-md border-l-4 px-1.5 py-1 text-xs leading-tight';

function position({ topPercent, heightPercent }: CalendarBlockModel) {
  return { top: `${topPercent}%`, height: `${heightPercent}%` };
}

/** A section in the timetable: coloured, with a remove button. */
export function PlacedBlock({
  block,
  onRemove,
}: {
  block: CalendarBlockModel;
  onRemove: (courseId: number) => void;
}) {
  return (
    <div
      className={cn(BASE, 'z-10', courseColor(block.courseId).block)}
      style={position(block)}
    >
      <button
        type="button"
        aria-label={`Remove ${block.code}`}
        className="absolute top-0.5 right-0.5 rounded-sm p-0.5 text-muted-foreground hover:bg-background/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        onClick={() => onRemove(block.courseId)}
      >
        <XIcon aria-hidden className="size-3" />
      </button>
      <p className="pr-4 font-semibold">
        {block.code} · {block.label}
      </p>
      <p className="truncate text-muted-foreground">{block.name}</p>
    </div>
  );
}

/** A course the student is already enrolled in: greyed and read-only. */
export function EnrolledBlock({ block }: { block: CalendarBlockModel }) {
  return (
    <div
      className={cn(
        BASE,
        'z-0 border-muted-foreground/40 bg-muted text-muted-foreground',
      )}
      style={position(block)}
    >
      <p className="font-semibold">{block.code}</p>
      <p className="truncate">Enrolled</p>
    </div>
  );
}

/** A section that could be picked: a faint outline, and a drop target for its course. */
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

/** A section that can't be picked (overlap or full): shown so the student sees why, never a drop target. */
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
      <p>Can't pick</p>
    </div>
  );
}
