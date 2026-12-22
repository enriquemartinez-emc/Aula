import {
  Page,
  PageDescription,
  PageHeader,
  PageTitle,
} from '@/components/Page';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useRecordChange } from '../hooks/useRecordChange';
import { useStudentsScreen } from '../hooks/useStudentsScreen';
import { describeConfirmation } from '../lib/changes';
import { ConfirmChangeDialog } from './ConfirmChangeDialog';
import { StudentCard } from './StudentCard';

export function StudentsPage() {
  const state = useStudentsScreen();
  const change = useRecordChange();

  return (
    <Page>
      <PageHeader>
        <PageTitle>Students</PageTitle>
        <PageDescription>
          Record how each student did in the courses they're taking.
        </PageDescription>
      </PageHeader>

      {state.status === 'loading' && (
        <Skeleton className="h-40 w-full rounded-3xl" />
      )}

      {state.status === 'error' && (
        <Alert variant="destructive">
          <AlertTitle>Couldn't load the students</AlertTitle>
          <AlertDescription>
            <p>{state.message}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              disabled={state.isRetrying}
              onClick={state.retry}
            >
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {state.status === 'ready' && (
        <ul className="space-y-4">
          {state.students.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              disabled={change.isSaving}
              onRequest={change.request}
            />
          ))}
        </ul>
      )}

      <ConfirmChangeDialog
        confirmation={
          change.requested && describeConfirmation(change.requested)
        }
        onConfirm={change.confirm}
        onCancel={change.cancel}
      />
    </Page>
  );
}
