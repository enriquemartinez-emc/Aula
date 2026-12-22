import { useQuery } from '@tanstack/react-query';
import type { StudentOverview } from '@/client';
import { getStudentsOptions } from '@/client/@tanstack/react-query.gen';
import { describeError } from '@/lib/errors';
import { nextSemester } from '../lib/changes';

export type StudentRow = StudentOverview & {
  /** Undefined in the last semester. */
  nextSemester: number | undefined;
};

export type StudentsScreenState =
  | { status: 'loading' }
  | { status: 'error'; message: string; isRetrying: boolean; retry: () => void }
  | { status: 'ready'; students: StudentRow[] };

/** The students list as a screen state: data access, derivation and retry. */
export function useStudentsScreen(): StudentsScreenState {
  const query = useQuery(getStudentsOptions());

  if (query.isPending) return { status: 'loading' };

  if (query.isError) {
    return {
      status: 'error',
      message: describeError(query.error),
      isRetrying: query.isFetching,
      retry: () => void query.refetch(),
    };
  }

  const { students, lastSemester } = query.data;

  return {
    status: 'ready',
    students: students.map((student) => ({
      ...student,
      nextSemester: nextSemester(student, lastSemester),
    })),
  };
}
