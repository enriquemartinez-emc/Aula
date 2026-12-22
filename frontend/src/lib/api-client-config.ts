import type { CreateClientConfig } from '@/client/client.gen';

// Runtime config for the generated Hey API client (referenced by openapi-ts.config.ts).
export const createClientConfig: CreateClientConfig = (config) => ({
  ...config,
  baseUrl: '',
});
