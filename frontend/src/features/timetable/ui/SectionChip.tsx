import { cn } from '@/lib/utils';
import type { SectionOption } from '../lib/courseRows';
import { availabilityReason } from '../lib/availabilityReason';

type SectionChipProps = {
  section: SectionOption;
  onPreview: () => void;
  onClearPreview: () => void;
};

const STYLES = {
  available: 'bg-background hover:bg-accent',
  full: 'bg-muted/50 text-muted-foreground line-through decoration-muted-foreground/50',
  conflict:
    'bg-muted/50 text-muted-foreground line-through decoration-muted-foreground/50',
} as const;

/**
 * One of a course's sections. Not a button: enrolling is done by dropping the course on the calendar.
 * Hovering or focusing it previews the section there, and the tooltip says whether it can be enrolled in.
 */
export function SectionChip({
  section,
  onPreview,
  onClearPreview,
}: SectionChipProps) {
  const reason = availabilityReason(section.availability);

  return (
    <div
      tabIndex={0}
      title={reason}
      aria-label={`Section ${section.label}, ${section.schedule}. ${reason}`}
      className={cn(
        'flex min-w-0 flex-1 items-center gap-1.5 rounded-md border px-2 py-1 text-xs transition-colors',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        STYLES[section.availability.kind],
      )}
      onPointerEnter={onPreview}
      onPointerLeave={onClearPreview}
      onFocus={onPreview}
      onBlur={onClearPreview}
    >
      <span className="font-semibold">{section.label}</span>
      <span className="truncate">{section.schedule}</span>
    </div>
  );
}
