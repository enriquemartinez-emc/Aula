import { useQuery } from '@tanstack/react-query';
import { useLocation, useParams } from 'react-router';
import type { GetStudentResponse } from '@/client';
import { getStudentOptions } from '@/client/@tanstack/react-query.gen';
import { describeError } from '@/lib/errors';
import { nextSemester } from '../lib/changes';
import { listSearchFrom, parseStudentId } from '../lib/studentListParams';

export type StudentDetail = GetStudentResponse & {
  /** Undefined in the last semester. */
  nextSemester: number | undefined;
};

export type StudentDetailState =
  | { status: 'loading' }
  | { status: 'error'; message: string; isRetrying: boolean; retry: () => void }
  | { status: 'ready'; student: StudentDetail };

/** One student's page: who the URL names, and the way back to the list it was opened from. */
export function useStudentDetail() {
  const studentId = parseStudentId(useParams().studentId);
  const listSearch = listSearchFrom(useLocation().state);
  const query = useQuery({
    ...getStudentOptions({ path: { studentId: studentId ?? 0 } }),
    enabled: studentId !== undefined,
  });

  const state: StudentDetailState =
    studentId === undefined || query.isError
      ? {
          status: 'error',
          message: describeError(
            studentId === undefined ? { code: 'StudentNotFound' } : query.error,
          ),
          isRetrying: query.isFetching,
          retry: () => void query.refetch(),
        }
      : query.data
        ? {
            status: 'ready',
            student: {
              ...query.data,
              nextSemester: nextSemester(query.data, query.data.lastSemester),
            },
          }
        : { status: 'loading' };

  return { state, listPath: `/admin/students${listSearch}` };
}
