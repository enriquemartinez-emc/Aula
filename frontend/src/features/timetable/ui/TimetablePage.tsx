import {
  Page,
  PageDescription,
  PageHeader,
  PageTitle,
} from '@/components/Page';
import { useTimetableScreen } from '../hooks/useTimetableScreen';
import { TimetableContent } from './TimetableContent';

export function TimetablePage() {
  const { studentLabel, state } = useTimetableScreen();

  return (
    <Page className="max-w-7xl">
      <PageHeader>
        <PageTitle>Build your timetable</PageTitle>
        <PageDescription>
          Drag your eligible courses onto the week, or use Add. Courses that
          overlap can't be added.
          {studentLabel && ` ${studentLabel}.`}
        </PageDescription>
      </PageHeader>
      <TimetableContent state={state} />
    </Page>
  );
}
