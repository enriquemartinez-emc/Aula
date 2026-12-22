import {
  Page,
  PageDescription,
  PageHeader,
  PageTitle,
} from '@/components/Page';
import { useEligibleCourses } from '../hooks/useEligibleCourses';
import { EligibleCoursesList } from './EligibleCoursesList';

export function EligibleCoursesPage() {
  const { studentLabel, state } = useEligibleCourses();

  return (
    <Page>
      <PageHeader>
        <PageTitle>Courses available to you</PageTitle>
        {studentLabel && <PageDescription>{studentLabel}</PageDescription>}
      </PageHeader>
      <EligibleCoursesList state={state} />
    </Page>
  );
}
