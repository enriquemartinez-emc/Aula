import { useSession } from '@/hooks/useSession';

/** The signed-in user; undefined outside a session. */
export function useCurrentUser() {
  const { session } = useSession();
  return session.status === 'signed-in' ? session.user : undefined;
}
