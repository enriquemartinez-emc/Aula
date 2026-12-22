import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatTime } from '@/lib/time';
import { cn } from '@/lib/utils';
import type { BlockKind, CalendarBlock as Block } from '../lib/calendar';

const KIND_STYLES: Record<BlockKind, string> = {
  // Opaque, so the hour lines don't run through the text. Previews stay see-through
  // to show what they would overlap.
  placed:
    'border-primary/40 bg-[color-mix(in_oklch,var(--primary)_15%,var(--card))]',
  preview: 'pointer-events-none border-dashed border-primary bg-primary/10',
  conflict:
    'pointer-events-none border-dashed border-destructive bg-destructive/15 text-destructive',
};

type CalendarBlockProps = {
  block: Block;
  onRemove: (courseId: number) => void;
};

export function CalendarBlock({ block, onRemove }: CalendarBlockProps) {
  return (
    <div
      className={cn(
        'absolute inset-x-0.5 overflow-hidden rounded-md border px-1.5 py-1 text-xs',
        KIND_STYLES[block.kind],
      )}
      style={{ top: `${block.topPercent}%`, height: `${block.heightPercent}%` }}
    >
      <p className="truncate font-medium">{block.code}</p>
      <p className="truncate">{block.name}</p>
      <p className="truncate opacity-80">
        {formatTime(block.start)}–{formatTime(block.end)}
      </p>
      {block.kind === 'placed' && (
        <Button
          variant="ghost"
          size="icon-xs"
          className="absolute top-0.5 right-0.5 size-5"
          aria-label={`Remove ${block.code} from your timetable`}
          onClick={() => onRemove(block.courseId)}
        >
          <X />
        </Button>
      )}
    </div>
  );
}
