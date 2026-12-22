import { CoursesLoadError } from '@/components/CoursesLoadError';
import { NoEligibleCourses } from '@/components/NoEligibleCourses';
import type { TimetableState } from '../hooks/useTimetableScreen';
import { TimetableBuilder } from './TimetableBuilder';
import { TimetableLoading } from './TimetableLoading';

export function TimetableContent({ state }: { state: TimetableState }) {
  if (state.status === 'loading') return <TimetableLoading />;

  if (state.status === 'error') {
    return (
      <CoursesLoadError
        message={state.message}
        isRetrying={state.isRetrying}
        onRetry={state.retry}
      />
    );
  }

  if (state.status === 'empty') return <NoEligibleCourses />;

  // Narrowed to 'ready': adding a status to the union breaks the build here.
  return <TimetableBuilder state={state} />;
}
