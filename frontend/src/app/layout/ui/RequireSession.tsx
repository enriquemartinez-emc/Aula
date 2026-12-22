import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useSession } from '@/hooks/useSession';
import { describeError } from '@/lib/errors';
import { AppLoading } from './AppLoading';

/** Shows its children to a signed-in student; anyone else goes to the login screen. */
export function RequireSession({ children }: { children: ReactNode }) {
  const { session, retry } = useSession();

  switch (session.status) {
    case 'loading':
      return <AppLoading />;
    case 'anonymous':
      return <Navigate to="/login" replace />;
    case 'unavailable':
      return (
        <div className="p-8">
          <Alert variant="destructive">
            <AlertTitle>Couldn't check your session</AlertTitle>
            <AlertDescription>
              <p>{describeError(session.error)}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={retry}
              >
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      );
    case 'signed-in':
      return children;
  }
}
