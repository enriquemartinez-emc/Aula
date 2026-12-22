import type { NavGroup } from './lib/resolveNavigation';

// Add a page to the sidebar by adding an item here (and its route in app/router.tsx).
export const navigation: readonly NavGroup[] = [
  {
    title: 'Enrollment',
    items: [
      { title: 'Eligible courses', to: '/courses' },
      { title: 'Timetable', to: '/timetable' },
    ],
  },
];
