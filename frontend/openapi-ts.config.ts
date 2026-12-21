import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig({
  // Under `aspire run` the API port is dynamic: set OPENAPI_URL to the server's /openapi/v1.json.
  input: process.env.OPENAPI_URL ?? 'http://localhost:5574/openapi/v1.json',
  output: 'src/client',
});
