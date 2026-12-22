import { Skeleton } from '@/components/ui/skeleton';

export function TimetableLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading your timetable"
      className="grid gap-6 lg:grid-cols-[minmax(18rem,22rem)_1fr]"
    >
      <div className="space-y-2">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-24 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-96 rounded-xl" />
    </div>
  );
}
