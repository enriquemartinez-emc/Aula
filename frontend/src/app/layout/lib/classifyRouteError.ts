import { isRouteErrorResponse } from 'react-router';

export type RouteErrorView = { kind: 'not-found' } | { kind: 'failed' };

/** A router 404 is "not found"; anything thrown while rendering a route is a failure. */
export function classifyRouteError(error: unknown): RouteErrorView {
  return isRouteErrorResponse(error) && error.status === 404
    ? { kind: 'not-found' }
    : { kind: 'failed' };
}
