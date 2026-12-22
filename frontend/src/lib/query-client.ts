import {
  hashKey,
  MutationCache,
  QueryCache,
  QueryClient,
} from '@tanstack/react-query';
import { getCurrentUserQueryKey } from '@/client/@tanstack/react-query.gen';
import { isSessionOutdated, parseRejection } from './errors';

const sessionKey = getCurrentUserQueryKey();
const sessionHash = hashKey(sessionKey);

/**
 * A request refused because of the session re-checks it, which sends the user to sign in, or to their own
 * screen if another tab signed in with the other role.
 */
function recheckSession(error: unknown) {
  if (isSessionOutdated(error)) {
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
