import { QueryClient } from '@tanstack/react-query';
import { parseRejection } from './errors';

export const queryClient = new QueryClient({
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
