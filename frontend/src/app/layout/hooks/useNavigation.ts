import { useLocation } from 'react-router';
import { navigation } from '../navigation';
import { navigationFor } from '../lib/navigationFor';
import {
  resolveNavigation,
  type ResolvedNavigation,
} from '../lib/resolveNavigation';
import { useCurrentUser } from './useCurrentUser';

/** The sidebar navigation for this role, with the active item resolved from the current route. */
export function useNavigation(): ResolvedNavigation {
  const { pathname } = useLocation();
  const role = useCurrentUser()?.role;
  return resolveNavigation(navigationFor(role, navigation), pathname);
}
