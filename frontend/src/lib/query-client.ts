import {
  hashKey,
  MutationCache,
  QueryCache,
  QueryClient,
} from '@tanstack/react-query';
import { getCurrentStudentQueryKey } from '@/client/@tanstack/react-query.gen';
import { isNotAuthenticated, parseRejection } from './errors';

const sessionKey = getCurrentStudentQueryKey();
const sessionHash = hashKey(sessionKey);

/** Any request refused for lack of a session re-checks the session, which sends the student to sign in. */
function recheckSession(error: unknown) {
  if (isNotAuthenticated(error)) {
    void queryClient.invalidateQueries({ queryKey: sessionKey });
  }
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      // The session check failing must not re-check itself forever.
      if (query.queryHash !== sessionHash) recheckSession(error);
    },
  }),
  mutationCache: new MutationCache({ onError: recheckSession }),
  defaultOptions: {
    queries: {
      // Avoid a refetch on every mount and window focus.
      staleTime: 30_000,
      // A rejection is the API's deliberate answer: retrying can't change it.
      // Network and server failures get two quick retries.
      retry: (failureCount, error) =>
        !parseRejection(error) && failureCount < 2,
    },
  },
});
