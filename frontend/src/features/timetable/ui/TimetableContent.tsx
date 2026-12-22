import { CoursesLoadError } from '@/components/CoursesLoadError';
import type { UseTimetableScreen } from '../hooks/useTimetableScreen';
import { TimetableBuilder } from './TimetableBuilder';
import { TimetableLoading } from './TimetableLoading';

export function TimetableContent({ studentLabel, state }: UseTimetableScreen) {
  switch (state.status) {
    case 'loading':
      return <TimetableLoading />;
    case 'error':
      return (
        <div className="p-4">
          <CoursesLoadError
            message={state.message}
            isRetrying={state.isRetrying}
            onRetry={state.retry}
          />
        </div>
      );
    case 'ready':
      return <TimetableBuilder studentLabel={studentLabel} timetable={state} />;
  }
}
