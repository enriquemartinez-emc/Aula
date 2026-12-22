import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { loginMutation } from '@/client/@tanstack/react-query.gen';
import { zLoginRequest } from '@/client/zod.gen';
import { describeError } from '@/lib/errors';

/** Signs in from the login form's fields. */
export function useLogin() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const mutation = useMutation({
    ...loginMutation(),
    onSuccess: () => {
      // Nothing cached before this session may be shown in it.
      queryClient.clear();
      void navigate('/', { replace: true });
    },
  });

  return {
    isSubmitting: mutation.isPending,
    error: mutation.error ? describeError(mutation.error) : undefined,
    submit: (form: FormData) => {
      const parsed = zLoginRequest.safeParse(Object.fromEntries(form));
      if (parsed.success) mutation.mutate({ body: parsed.data });
    },
  };
}
