import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { logoutMutation } from '@/client/@tanstack/react-query.gen';
import { describeError } from '@/lib/errors';

/** Ends the session and forgets everything loaded during it. */
export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const mutation = useMutation({
    ...logoutMutation(),
    onSuccess: () => {
      queryClient.clear();
      void navigate('/login', { replace: true });
    },
    onError: (error) => {
      toast.error("Couldn't sign you out", {
        description: describeError(error),
      });
    },
  });

  return () => mutation.mutate({});
}
