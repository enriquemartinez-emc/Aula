import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

type LoadErrorProps = {
  title: string;
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
};

export function LoadError({
  title,
  message,
  isRetrying,
  onRetry,
}: LoadErrorProps) {
  return (
    <Alert variant="destructive">
      <AlertTitle>{title}</AlertTitle>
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
