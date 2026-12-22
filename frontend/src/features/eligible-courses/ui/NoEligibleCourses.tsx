import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function NoEligibleCourses() {
  return (
    <Alert>
      <AlertTitle>Nothing to enroll in right now</AlertTitle>
      <AlertDescription>
        You don't have any courses unlocked at the moment.
      </AlertDescription>
    </Alert>
  );
}
