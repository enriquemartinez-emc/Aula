import { Navigate, Outlet } from 'react-router';
import type { Role } from '@/client';
import { homePath } from '@/lib/session';
import { useCurrentUser } from '../hooks/useCurrentUser';

// Both render inside RequireSession, so there is always a user once it lets them through.

/** The pages of one role. The other role is sent to its own. */
export function RequireRole({ role }: { role: Role }) {
  const user = useCurrentUser();
  if (!user) return null;

  return user.role === role ? (
    <Outlet />
  ) : (
    <Navigate to={homePath(user.role)} replace />
  );
}

/** "/" leads to whichever screen the signed-in role starts on. */
export function HomeRedirect() {
  const user = useCurrentUser();
  return user ? <Navigate to={homePath(user.role)} replace /> : null;
}
