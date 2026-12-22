import { CalendarDaysIcon, LibraryBigIcon } from 'lucide-react';
import type { NavGroup } from './lib/resolveNavigation';

// Add a page to the sidebar by adding an item here (and its route in app/router.tsx).
// Every item needs an icon: it is what the collapsed sidebar shows.
export const navigation: readonly NavGroup[] = [
  {
    title: 'Enrollment',
    items: [
      { title: 'Eligible courses', to: '/courses', icon: LibraryBigIcon },
      { title: 'Timetable', to: '/timetable', icon: CalendarDaysIcon },
    ],
  },
];
