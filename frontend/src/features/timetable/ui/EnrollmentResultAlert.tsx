import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { ConfirmationState } from '../hooks/useConfirmEnrollment';
import { EnrollmentFailureDetails } from './EnrollmentFailureDetails';

type EnrollmentResultAlertProps = {
  confirmation: ConfirmationState;
  onDismiss: () => void;
};

export function EnrollmentResultAlert({
  confirmation,
  onDismiss,
}: EnrollmentResultAlertProps) {
  if (confirmation.status === 'confirmed') {
    return (
      <Alert>
        <AlertTitle>You're enrolled</AlertTitle>
        <AlertDescription>
          <p>{confirmation.courses.join(', ')}</p>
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

  if (confirmation.status === 'failed') {
    return (
      <Alert variant="destructive">
        <AlertTitle>Couldn't confirm your enrollment</AlertTitle>
        <AlertDescription>
          <EnrollmentFailureDetails failure={confirmation.failure} />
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

  return null;
}
