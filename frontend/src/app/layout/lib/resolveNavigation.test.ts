import { describe, expect, it } from 'vitest';
import { CalendarDaysIcon } from 'lucide-react';
import { resolveNavigation, type NavGroup } from './resolveNavigation';

const icon = CalendarDaysIcon;

const groups: NavGroup[] = [
  {
    title: 'Enrollment',
    icon,
    items: [
      { title: 'Eligible courses', to: '/courses', icon },
      { title: 'Timetable', to: '/timetable', icon },
    ],
  },
  {
    title: 'Account',
    icon,
    items: [{ title: 'Profile', to: '/profile', icon }],
  },
];

describe('resolveNavigation', () => {
  it('marks the matching item and its group active', () => {
    const { groups: resolved, current } = resolveNavigation(groups, '/courses');

    expect(resolved.map((g) => g.isActive)).toEqual([true, false]);
    expect(resolved[0]?.items.map((i) => i.isActive)).toEqual([true, false]);
    expect(current).toEqual({ group: 'Enrollment', item: 'Eligible courses' });
  });

  it('matches nested paths under an item', () => {
    const { current } = resolveNavigation(groups, '/timetable/week-3');

    expect(current).toEqual({ group: 'Enrollment', item: 'Timetable' });
  });

  it('does not match a path that merely shares a prefix', () => {
    const { groups: resolved, current } = resolveNavigation(
      groups,
      '/courses-archive',
    );

    expect(resolved.every((g) => !g.isActive)).toBe(true);
    expect(current).toBeUndefined();
  });

  it('has no current item for an unknown path', () => {
    expect(resolveNavigation(groups, '/nowhere').current).toBeUndefined();
  });

  it('keeps every item in order', () => {
    const { groups: resolved } = resolveNavigation(groups, '/profile');

    expect(resolved.map((g) => g.title)).toEqual(['Enrollment', 'Account']);
    expect(resolved.map((g) => g.isActive)).toEqual([false, true]);
  });
});
