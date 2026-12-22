import {
  Page,
  PageDescription,
  PageHeader,
  PageTitle,
} from '@/components/Page';
import { Button } from '@/components/ui/button';
import { useRouteErrorView } from '../hooks/useRouteErrorView';
import { NotFound } from './NotFound';

/** Route-level error boundary: renders in place of the page that failed. */
export function RouteError() {
  const view = useRouteErrorView();

  if (view.kind === 'not-found') {
    return <NotFound />;
  }

  return (
    <Page>
      <PageHeader>
        <PageTitle>Something went wrong</PageTitle>
        <PageDescription>
          This page hit an unexpected error. Reloading usually fixes it.
        </PageDescription>
      </PageHeader>
      <Button variant="outline" onClick={() => window.location.reload()}>
        Reload page
      </Button>
    </Page>
  );
}
