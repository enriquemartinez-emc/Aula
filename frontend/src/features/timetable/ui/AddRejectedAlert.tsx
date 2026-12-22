import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { formatTime } from '@/lib/time';
import type { AddRejection } from '../hooks/useTimetable';

type AddRejectedAlertProps = {
  rejection: AddRejection;
  onDismiss: () => void;
};

export function AddRejectedAlert({
  rejection,
  onDismiss,
}: AddRejectedAlertProps) {
  return (
    <Alert variant="destructive">
      <AlertTitle>Couldn't add {rejection.course.code}</AlertTitle>
      <AlertDescription>
        <ul className="list-disc pl-4">
          {rejection.conflicts.map((conflict) => (
            <li key={`${conflict.with.id}-${conflict.day}-${conflict.start}`}>
              Overlaps with {conflict.with.code} on {conflict.day}{' '}
              {formatTime(conflict.start)}–{formatTime(conflict.end)}
            </li>
          ))}
        </ul>
        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={onDismiss}
        >
          Dismiss
        </Button>
      </AlertDescription>
    </Alert>
  );
}
