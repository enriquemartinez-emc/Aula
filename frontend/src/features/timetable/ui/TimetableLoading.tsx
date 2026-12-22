import { Skeleton } from '@/components/ui/skeleton';

export function TimetableLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading your timetable"
      className="grid gap-4 p-4 lg:grid-cols-[24rem_1fr]"
    >
      <div className="space-y-2">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-16 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-96 rounded-lg" />
    </div>
  );
}
