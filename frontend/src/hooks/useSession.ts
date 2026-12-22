import { useQuery } from '@tanstack/react-query';
import { getCurrentStudentOptions } from '@/client/@tanstack/react-query.gen';
import { resolveSession } from '@/lib/session';

/** Who is signed in. Every caller shares one cached request. */
export function useSession() {
  const query = useQuery(getCurrentStudentOptions());

  return {
    session: resolveSession(query.data, query.error),
    retry: () => void query.refetch(),
  };
}
