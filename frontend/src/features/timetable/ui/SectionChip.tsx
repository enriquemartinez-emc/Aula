import { cn } from '@/lib/utils';
import type { SectionOption } from '../lib/courseRows';
import { availabilityReason } from '../lib/availabilityReason';

type SectionChipProps = {
  section: SectionOption;
  onToggle: () => void;
  onPreview: () => void;
  onClearPreview: () => void;
};

const STYLES = {
  available: 'bg-background hover:bg-accent',
  selected: 'border-primary bg-primary text-primary-foreground',
  full: 'cursor-not-allowed bg-muted/50 text-muted-foreground',
  conflict: 'cursor-not-allowed bg-muted/50 text-muted-foreground',
} as const;

/** One of a course's two sections: click to pick it (or remove it when picked); hover shows it on the calendar. */
export function SectionChip({
  section,
  onToggle,
  onPreview,
  onClearPreview,
}: SectionChipProps) {
  const { kind } = section.availability;
  const blocked = kind === 'full' || kind === 'conflict';

  return (
    <button
      type="button"
      // Not `disabled`: a blocked chip still previews on the calendar and explains itself.
      aria-disabled={blocked}
      aria-pressed={kind === 'selected'}
      title={availabilityReason(section.availability)}
      className={cn(
        'flex min-w-0 flex-1 items-center gap-1.5 rounded-md border px-2 py-1 text-left text-xs transition-colors',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        STYLES[kind],
        blocked && 'line-through decoration-muted-foreground/50',
      )}
      onClick={() => {
        if (!blocked) onToggle();
      }}
      onPointerEnter={onPreview}
      onPointerLeave={onClearPreview}
      onFocus={onPreview}
      onBlur={onClearPreview}
    >
      <span className="font-semibold">{section.label}</span>
      <span className="truncate">{section.schedule}</span>
    </button>
  );
}
