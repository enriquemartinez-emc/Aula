import { useTheme } from 'next-themes';
import { useSidebar } from '@/components/ui/sidebar';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { useSession } from '@/hooks/useSession';
import { initials } from '../lib/initials';

export const THEME_CHOICES = ['light', 'dark', 'system'] as const;
export type ThemeChoice = (typeof THEME_CHOICES)[number];

function isThemeChoice(value: unknown): value is ThemeChoice {
  return THEME_CHOICES.some((choice) => choice === value);
}

/** The sidebar's user section: who is signed in, the theme they picked, and signing out. */
export function useNavUser() {
  const { session } = useSession();
  const student = session.status === 'signed-in' ? session.student : undefined;
  const signOut = useLogout();
  const { theme, setTheme } = useTheme();
  const { isMobile } = useSidebar();

  return {
    name: student?.name ?? 'Student',
    detail: student ? `Semester ${student.currentSemester}` : '',
    initials: student ? initials(student.name) : '?',
    // `theme` is undefined until next-themes has read the stored choice.
    theme: isThemeChoice(theme) ? theme : 'system',
    chooseTheme: (value: unknown) => {
      if (isThemeChoice(value)) setTheme(value);
    },
    signOut,
    menuSide: isMobile ? ('bottom' as const) : ('right' as const),
  };
}
