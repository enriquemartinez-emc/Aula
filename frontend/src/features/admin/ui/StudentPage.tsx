import { ArrowLeftIcon } from 'lucide-react';
import { Link } from 'react-router';
import {
  Page,
  PageDescription,
  PageHeader,
  PageTitle,
} from '@/components/Page';
import { Skeleton } from '@/components/ui/skeleton';
import { useRecordChange } from '../hooks/useRecordChange';
import { useStudentDetail } from '../hooks/useStudentDetail';
import { describeConfirmation } from '../lib/changes';
import { ConfirmChangeDialog } from './ConfirmChangeDialog';
import { LoadError } from './LoadError';
import { StudentRecord } from './StudentRecord';

export function StudentPage() {
  const { state, listPath } = useStudentDetail();
  const change = useRecordChange();

  return (
    <Page>
      <Link
        to={listPath}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon aria-hidden className="size-4" /> All students
      </Link>

      {state.status === 'loading' && (
        <Skeleton className="h-40 w-full rounded-3xl" />
      )}

      {state.status === 'error' && (
        <LoadError
          title="Couldn't load the student"
          message={state.message}
          isRetrying={state.isRetrying}
          onRetry={state.retry}
        />
      )}

      {state.status === 'ready' && (
        <>
          <PageHeader>
            <PageTitle>{state.student.name}</PageTitle>
            <PageDescription>{state.student.email}</PageDescription>
          </PageHeader>
          <StudentRecord
            student={state.student}
            disabled={change.isSaving}
            onRequest={change.request}
          />
        </>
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
