import { useQueryClient } from '@tanstack/react-query';
import { getEligibleCoursesQueryKey } from '@/client/@tanstack/react-query.gen';

/**
 * Refetches the courses and enrollments. Run it after every write, successful or not: the server's view
 * is the truth, and a rejection often means the screen is stale.
 */
export function useRefreshTimetable() {
  const queryClient = useQueryClient();

  return () =>
    queryClient.invalidateQueries({ queryKey: getEligibleCoursesQueryKey() });
}
