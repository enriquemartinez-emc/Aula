import { useTheme } from 'next-themes';
import { useSidebar } from '@/components/ui/sidebar';
import { useCurrentStudent } from '@/hooks/useCurrentStudent';
import { initials } from '../lib/initials';

export const THEME_CHOICES = ['light', 'dark', 'system'] as const;
export type ThemeChoice = (typeof THEME_CHOICES)[number];

function isThemeChoice(value: unknown): value is ThemeChoice {
  return THEME_CHOICES.some((choice) => choice === value);
}

/** The sidebar's user section: who is signed in, and the theme they picked. */
export function useNavUser() {
  const student = useCurrentStudent();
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
    menuSide: isMobile ? ('bottom' as const) : ('right' as const),
  };
}
