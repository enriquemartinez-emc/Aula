import type { Role } from '@/client';
import type { NavGroup } from './resolveNavigation';

export type RoleNavGroup = NavGroup & { role: Role };

/** The sidebar groups one role can open. None while nobody is known. */
export function navigationFor(
  role: Role | undefined,
  groups: readonly RoleNavGroup[],
): NavGroup[] {
  return groups.filter((group) => group.role === role);
}
