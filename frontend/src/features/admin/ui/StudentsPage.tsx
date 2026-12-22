import { Button } from '@ui-sdk/react/button';
import { Checkbox, CheckboxIndicator } from '@ui-sdk/react/checkbox';
import { CheckIcon } from 'lucide-react';
import {
  Page,
  PageDescription,
  PageHeader,
  PageTitle,
} from '@/components/Page';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useStudentsList } from '../hooks/useStudentsList';
import { LoadError } from './LoadError';
import { StudentsPagination } from './StudentsPagination';
import { StudentsTable } from './StudentsTable';

export function StudentsPage() {
  const { state, searchText, onlyToGrade, actions } = useStudentsList();

  return (
    <Page>
      <PageHeader>
        <PageTitle>Students</PageTitle>
        <PageDescription>
          Open a student to record grades or move them to the next semester.
        </PageDescription>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <form
          role="search"
          className="flex min-w-64 flex-1 gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            actions.search();
          }}
        >
          <input
            type="search"
            aria-label="Search students by name or email"
            placeholder="Name or email"
            maxLength={254}
            value={searchText}
            onChange={(event) => actions.type(event.target.value)}
            className="h-9 w-full rounded-2xl border border-transparent bg-input/50 px-3 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
          />
          <Button
            type="submit"
            className={buttonVariants({ variant: 'outline' })}
          >
            Search
          </Button>
        </form>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={onlyToGrade}
            onCheckedChange={(checked) =>
              actions.filterToGrade(checked === true)
            }
            className="flex size-4 items-center justify-center rounded-sm border border-input bg-input/50 outline-none focus-visible:ring-3 focus-visible:ring-ring/30 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground"
          >
            <CheckboxIndicator>
              <CheckIcon aria-hidden className="size-3" />
            </CheckboxIndicator>
          </Checkbox>
          Only with courses to grade
        </label>
      </div>

      {state.status === 'loading' && (
        <Skeleton className="h-64 w-full rounded-3xl" />
      )}

      {state.status === 'error' && (
        <LoadError
          title="Couldn't load the students"
          message={state.message}
          isRetrying={state.isRetrying}
          onRetry={state.retry}
        />
      )}

      {state.status === 'ready' && (
        <>
          <p role="status" className="text-sm text-muted-foreground">
            {state.total === 1 ? '1 student' : `${state.total} students`}
          </p>
          {state.students.length > 0 && (
            <StudentsTable
              students={state.students}
              isUpdating={state.isUpdating}
              onOpen={actions.open}
            />
          )}
          {/* Also shown past the last page, as the way back from there. */}
          {state.total > state.pageSize || state.page > 1 ? (
            <StudentsPagination
              page={state.page}
              total={state.total}
              pageSize={state.pageSize}
              onPageChange={actions.goToPage}
            />
          ) : null}
        </>
      )}
    </Page>
  );
}
