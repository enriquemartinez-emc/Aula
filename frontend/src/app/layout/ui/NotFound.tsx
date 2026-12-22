import { Link } from 'react-router';
import {
  Page,
  PageDescription,
  PageHeader,
  PageTitle,
} from '@/components/Page';
import { Button } from '@/components/ui/button';

export function NotFound() {
  return (
    <Page>
      <PageHeader>
        <PageTitle>Page not found</PageTitle>
        <PageDescription>
          The page you're looking for doesn't exist.
        </PageDescription>
      </PageHeader>
      <Button render={<Link to="/" />} nativeButton={false} variant="outline">
        Back to the start
      </Button>
    </Page>
  );
}
