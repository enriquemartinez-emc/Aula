import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getStudentQueryKey,
  getStudentsQueryKey,
  recordGradeMutation,
  setSemesterMutation,
} from '@/client/@tanstack/react-query.gen';
import { describeError } from '@/lib/errors';
import type { Change } from '../lib/changes';

/** A grade or a semester move is asked for first and sent only once confirmed. */
export function useRecordChange() {
  const [requested, setRequested] = useState<Change>();
  const queryClient = useQueryClient();

  // The student's page and every page of the list show what just changed.
  const refresh = (studentId: number) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: getStudentsQueryKey() }),
      queryClient.invalidateQueries({
        queryKey: getStudentQueryKey({ path: { studentId } }),
      }),
    ]);

  const handlers = {
    onError: (error: unknown) =>
      void toast.error("Couldn't save that change", {
        description: describeError(error),
      }),
    // Refetched either way: a rejection usually means the screen is stale.
    onSettled: (
      _data: unknown,
      _error: unknown,
      variables: { path: { studentId: number } },
    ) => refresh(variables.path.studentId),
  };
  const grade = useMutation({
    ...recordGradeMutation(),
    ...handlers,
    onSuccess: () => void toast.success('Grade recorded'),
  });
  const move = useMutation({
    ...setSemesterMutation(),
    ...handlers,
    onSuccess: () => void toast.success('Semester updated'),
  });

  const isSaving = grade.isPending || move.isPending;

  return {
    requested,
    isSaving,
    request: setRequested,
    cancel: () => setRequested(undefined),
    confirm: () => {
      setRequested(undefined);
      if (!requested || isSaving) return;

      const studentId = requested.student.id;
      if (requested.kind === 'grade') {
        grade.mutate({
          path: { studentId, courseId: requested.course.courseId },
          body: { result: requested.result },
        });
      } else {
        move.mutate({
          path: { studentId },
          body: { semester: requested.semester },
        });
      }
    },
  };
}
