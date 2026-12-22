import { useRouteError } from 'react-router';
import {
  classifyRouteError,
  type RouteErrorView,
} from '../lib/classifyRouteError';

/** What the route error screen should show for the error React Router caught. */
export function useRouteErrorView(): RouteErrorView {
  return classifyRouteError(useRouteError());
}
