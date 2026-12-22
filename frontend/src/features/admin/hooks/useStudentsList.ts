import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router';
import type { StudentRow } from '@/client';
import { getStudentsOptions } from '@/client/@tanstack/react-query.gen';
import { describeError } from '@/lib/errors';
import {
  parseStudentListParams,
  toStudentListSearch,
  type StudentListParams,
} from '../lib/studentListParams';

export type StudentsListState =
  | { status: 'loading' }
  | { status: 'error'; message: string; isRetrying: boolean; retry: () => void }
  | {
      status: 'ready';
      students: StudentRow[];
      total: number;
      page: number;
      pageSize: number;
      /** The previous page stays visible while the next one loads. */
      isUpdating: boolean;
    };

/** The students table: what the URL asks for, the matching page, and how to change it. */
export function useStudentsList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const params = parseStudentListParams(searchParams);

  // What is typed, which only searches once submitted. It follows the URL when that changes.
  const [typed, setTyped] = useState({
    text: params.search,
    for: params.search,
  });
  if (typed.for !== params.search) {
    setTyped({ text: params.search, for: params.search });
  }

  const query = useQuery({
    ...getStudentsOptions({
      query: {
        search: params.search || undefined,
        page: params.page,
        toGrade: params.onlyToGrade || undefined,
      },
    }),
    placeholderData: keepPreviousData,
  });

  // A new search or filter starts over, and replaces the history entry. Paging adds one.
  const change = (
    changes: Partial<StudentListParams>,
    { replace = true } = {},
  ) =>
    setSearchParams(toStudentListSearch({ ...params, page: 1, ...changes }), {
      replace,
    });

  const state: StudentsListState = query.isPending
    ? { status: 'loading' }
    : query.isError
      ? {
          status: 'error',
          message: describeError(query.error),
          isRetrying: query.isFetching,
          retry: () => void query.refetch(),
        }
      : {
          status: 'ready',
          students: query.data.students,
          total: query.data.total,
          page: query.data.page,
          pageSize: query.data.pageSize,
          isUpdating: query.isPlaceholderData,
        };

  return {
    state,
    searchText: typed.text,
    onlyToGrade: params.onlyToGrade,
    actions: {
      type: (text: string) => {
        setTyped({ text, for: params.search });
        // Clearing the box shows everyone again without a submit.
        if (!text) change({ search: '' });
      },
      search: () => change({ search: typed.text.trim() }),
      filterToGrade: (onlyToGrade: boolean) => change({ onlyToGrade }),
      goToPage: (page: number) => change({ page }, { replace: false }),
      open: (studentId: number) =>
        void navigate(`/admin/students/${studentId}`, {
          state: { listSearch: `?${searchParams}` },
        }),
    },
  };
}
