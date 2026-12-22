import { Skeleton } from '@/components/ui/skeleton';

/** Shown while a lazy route's code loads on the first visit. */
export function AppLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading"
      className="space-y-4 p-8"
    >
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}
