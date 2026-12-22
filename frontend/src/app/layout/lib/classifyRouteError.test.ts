import { describe, expect, it } from 'vitest';
import { classifyRouteError } from './classifyRouteError';

// The shape React Router builds for an unmatched URL.
const routerResponse = (status: number) => ({
  status,
  statusText: '',
  internal: true,
  data: null,
});

describe('classifyRouteError', () => {
  it('treats a router 404 as not found', () => {
    expect(classifyRouteError(routerResponse(404))).toEqual({
      kind: 'not-found',
    });
  });

  it('treats other router responses as failures', () => {
    expect(classifyRouteError(routerResponse(500))).toEqual({ kind: 'failed' });
  });

  it('treats a thrown render error as a failure', () => {
    expect(classifyRouteError(new Error('boom'))).toEqual({ kind: 'failed' });
  });
});
