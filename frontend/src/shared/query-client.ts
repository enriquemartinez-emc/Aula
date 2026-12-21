import { QueryClient } from '@tanstack/react-query';
import { zRejectionResponse } from '@/client/zod.gen';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // A rejection is the API's deliberate answer: retrying can't change it.
      // Network and server failures get two quick retries.
      retry: (failureCount, error) =>
        !zRejectionResponse.safeParse(error).success && failureCount < 2,
    },
  },
});
