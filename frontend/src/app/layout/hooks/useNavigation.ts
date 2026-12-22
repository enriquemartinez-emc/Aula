import { useLocation } from 'react-router';
import { navigation } from '../navigation';
import {
  resolveNavigation,
  type ResolvedNavigation,
} from '../lib/resolveNavigation';

/** The sidebar navigation with the active item resolved from the current route. */
export function useNavigation(): ResolvedNavigation {
  const { pathname } = useLocation();
  return resolveNavigation(navigation, pathname);
}
