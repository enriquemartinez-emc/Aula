import { useQuery } from '@tanstack/react-query';
import { getEligibleCoursesOptions } from '@/client/@tanstack/react-query.gen';
import { useCurrentStudentId } from './useCurrentStudentId';

/**
 * The signed-in student, or undefined while loading or on failure.
 * Reads the eligible-courses response (the only place the API returns the student), so it shares that query's cache.
 */
export function useCurrentStudent() {
  const studentId = useCurrentStudentId();
  const { data } = useQuery({
    ...getEligibleCoursesOptions({ path: { studentId } }),
    select: (response) => response.student,
  });
  return data;
}
