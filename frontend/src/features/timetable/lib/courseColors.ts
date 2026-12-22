// Tailwind needs whole class names, so each colour is spelled out. The theme's chart colours are all
// violet, so these are distinct hues. None is red: that means a section is blocked.
const COURSE_COLORS = [
  {
    tag: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-100',
    block: 'border-sky-500 bg-sky-100 dark:bg-sky-950',
    ghost: 'border-sky-500 bg-sky-500/15',
  },
  {
    tag: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-100',
    block: 'border-amber-500 bg-amber-100 dark:bg-amber-950',
    ghost: 'border-amber-500 bg-amber-500/15',
  },
  {
    tag: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100',
    block: 'border-emerald-500 bg-emerald-100 dark:bg-emerald-950',
    ghost: 'border-emerald-500 bg-emerald-500/15',
  },
  {
    tag: 'bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-100',
    block: 'border-violet-500 bg-violet-100 dark:bg-violet-950',
    ghost: 'border-violet-500 bg-violet-500/15',
  },
  {
    tag: 'bg-pink-100 text-pink-900 dark:bg-pink-950 dark:text-pink-100',
    block: 'border-pink-500 bg-pink-100 dark:bg-pink-950',
    ghost: 'border-pink-500 bg-pink-500/15',
  },
  {
    tag: 'bg-lime-100 text-lime-900 dark:bg-lime-950 dark:text-lime-100',
    block: 'border-lime-500 bg-lime-100 dark:bg-lime-950',
    ghost: 'border-lime-500 bg-lime-500/15',
  },
] as const;

/** A stable colour per course, shared by its card's code tag and its calendar blocks. */
export function courseColor(courseId: number) {
  return COURSE_COLORS[courseId % COURSE_COLORS.length] ?? COURSE_COLORS[0];
}
