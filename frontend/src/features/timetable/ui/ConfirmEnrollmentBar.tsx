import { Button } from '@/components/ui/button';

type ConfirmEnrollmentBarProps = {
  placedCount: number;
  isSubmitting: boolean;
  canConfirm: boolean;
  onConfirm: () => void;
};

export function ConfirmEnrollmentBar({
  placedCount,
  isSubmitting,
  canConfirm,
  onConfirm,
}: ConfirmEnrollmentBarProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">
        {placedCount === 0
          ? 'Your timetable is empty.'
          : `${placedCount} ${placedCount === 1 ? 'course' : 'courses'} in your timetable.`}
      </p>
      <Button disabled={!canConfirm} onClick={onConfirm}>
        {isSubmitting ? 'Confirming…' : 'Confirm enrollment'}
      </Button>
    </div>
  );
}
