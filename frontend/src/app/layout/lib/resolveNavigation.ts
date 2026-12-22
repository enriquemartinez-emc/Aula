import type { LucideIcon } from 'lucide-react';
import { matchPath } from 'react-router';

export type NavItem = { title: string; to: string; icon: LucideIcon };
export type NavGroup = {
  title: string;
  icon: LucideIcon;
  items: readonly NavItem[];
};

export type ResolvedNavItem = NavItem & { isActive: boolean };
export type ResolvedNavGroup = {
  title: string;
  icon: LucideIcon;
  isActive: boolean;
  items: ResolvedNavItem[];
};
export type CurrentNav = { group: string; item: string };

export type ResolvedNavigation = {
  groups: ResolvedNavGroup[];
  current: CurrentNav | undefined;
};

/** Marks the item whose route matches `pathname` (and its group) as active. */
export function resolveNavigation(
  groups: readonly NavGroup[],
  pathname: string,
): ResolvedNavigation {
  let current: CurrentNav | undefined;

  const resolved = groups.map((group) => {
    const items = group.items.map((item) => {
      const isActive =
        matchPath({ path: item.to, end: false }, pathname) !== null;
      if (isActive && !current) {
        current = { group: group.title, item: item.title };
      }
      return { ...item, isActive };
    });
    return {
      title: group.title,
      icon: group.icon,
      isActive: items.some((i) => i.isActive),
      items,
    };
  });

  return { groups: resolved, current };
}
