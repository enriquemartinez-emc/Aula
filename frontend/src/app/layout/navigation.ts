import {
  BookOpenIcon,
  CalendarDaysIcon,
  ClipboardCheckIcon,
  UsersIcon,
} from 'lucide-react';
import type { RoleNavGroup } from './lib/navigationFor';

// Add a page to the sidebar by adding an item here (and its route in app/router.tsx).
// Every item needs an icon: it is what the collapsed sidebar shows.
export const navigation: readonly RoleNavGroup[] = [
  {
    role: 'Student',
    title: 'Enrollment',
    icon: BookOpenIcon,
    items: [{ title: 'Timetable', to: '/timetable', icon: CalendarDaysIcon }],
  },
  {
    role: 'Admin',
    title: 'Records',
    icon: ClipboardCheckIcon,
    items: [{ title: 'Students', to: '/admin/students', icon: UsersIcon }],
  },
];
