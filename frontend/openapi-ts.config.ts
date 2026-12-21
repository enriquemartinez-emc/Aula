import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig({
  // Under `aspire run` the API port is dynamic: set OPENAPI_URL to the API's /openapi/v1.json.
  input: process.env.OPENAPI_URL ?? 'http://localhost:5574/openapi/v1.json',
  output: 'src/client',
  plugins: [
    '@hey-api/typescript',
    {
      name: '@hey-api/client-fetch',
      // Same-origin requests: the Vite dev proxy (and the published wwwroot) serve /api.
      runtimeConfigPath: './src/shared/api-client-config.ts',
    },
    { name: '@hey-api/sdk', validator: true },
    '@tanstack/react-query',
    'zod',
  ],
});
