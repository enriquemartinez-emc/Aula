import { createBrowserRouter, Navigate } from 'react-router';
import { EligibleCoursesPage } from '@/features/eligible-courses/ui/EligibleCoursesPage';
import { AppLoading } from './layout/ui/AppLoading';
import { AppShell } from './layout/ui/AppShell';
import { NotFound } from './layout/ui/NotFound';
import { RouteError } from './layout/ui/RouteError';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    // Rendered while a lazy route is fetched on a hard load.
    hydrateFallbackElement: <AppLoading />,
    // A failure in the shell itself: nothing of the layout can be trusted.
    errorElement: <RouteError />,
    children: [
      {
        // Pathless: a failing page renders its error inside the shell.
        errorElement: <RouteError />,
        children: [
          { index: true, element: <Navigate to="/courses" replace /> },
          { path: 'courses', element: <EligibleCoursesPage /> },
          {
            path: 'timetable',
            // Loaded on demand: keeps @dnd-kit out of the first bundle.
            lazy: async () => {
              const { TimetablePage } =
                await import('@/features/timetable/ui/TimetablePage');
              return { Component: TimetablePage };
            },
          },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
]);
