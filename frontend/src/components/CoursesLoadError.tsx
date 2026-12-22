import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

type CoursesLoadErrorProps = {
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
};

export function CoursesLoadError({
  message,
  isRetrying,
  onRetry,
}: CoursesLoadErrorProps) {
  return (
    <Alert variant="destructive">
      <AlertTitle>Couldn't load your courses</AlertTitle>
      <AlertDescription>
        <p>{message}</p>
        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          disabled={isRetrying}
          onClick={onRetry}
        >
          Try again
        </Button>
      </AlertDescription>
    </Alert>
  );
}
