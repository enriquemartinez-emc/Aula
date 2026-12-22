import { createBrowserRouter } from 'react-router';
import { LoginPage } from '@/features/auth/ui/LoginPage';
import { AppLoading } from './layout/ui/AppLoading';
import { AppShell } from './layout/ui/AppShell';
import { NotFound } from './layout/ui/NotFound';
import { RequireSession } from './layout/ui/RequireSession';
import { HomeRedirect, RequireRole } from './layout/ui/RoleRoutes';
import { RouteError } from './layout/ui/RouteError';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage />, errorElement: <RouteError /> },
  {
    path: '/',
    element: (
      <RequireSession>
        <AppShell />
      </RequireSession>
    ),
    // Rendered while a lazy route is fetched on a hard load.
    hydrateFallbackElement: <AppLoading />,
    // A failure in the shell itself: nothing of the layout can be trusted.
    errorElement: <RouteError />,
    children: [
      {
        // Pathless: a failing page renders its error inside the shell.
        errorElement: <RouteError />,
        children: [
          { index: true, element: <HomeRedirect /> },
          {
            element: <RequireRole role="Student" />,
            children: [
              {
                path: 'timetable',
                // Loaded on demand: keeps @dnd-kit out of the first bundle.
                lazy: async () => {
                  const { TimetablePage } =
                    await import('@/features/timetable/ui/TimetablePage');
                  return { Component: TimetablePage };
                },
              },
            ],
          },
          {
            element: <RequireRole role="Admin" />,
            children: [
              {
                path: 'admin/students',
                lazy: async () => {
                  const { StudentsPage } =
                    await import('@/features/admin/ui/StudentsPage');
                  return { Component: StudentsPage };
                },
              },
              {
                path: 'admin/students/:studentId',
                lazy: async () => {
                  const { StudentPage } =
                    await import('@/features/admin/ui/StudentPage');
                  return { Component: StudentPage };
                },
              },
            ],
          },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
]);
