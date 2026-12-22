// Tailwind needs whole class names, so each colour is spelled out. They use the theme's chart colours.
const COURSE_COLORS = [
  {
    block:
      'border-(--chart-1) bg-[color-mix(in_oklch,var(--chart-1)_25%,var(--card))]',
    ghost:
      'border-(--chart-1) bg-[color-mix(in_oklch,var(--chart-1)_12%,transparent)]',
  },
  {
    block:
      'border-(--chart-2) bg-[color-mix(in_oklch,var(--chart-2)_25%,var(--card))]',
    ghost:
      'border-(--chart-2) bg-[color-mix(in_oklch,var(--chart-2)_12%,transparent)]',
  },
  {
    block:
      'border-(--chart-3) bg-[color-mix(in_oklch,var(--chart-3)_25%,var(--card))]',
    ghost:
      'border-(--chart-3) bg-[color-mix(in_oklch,var(--chart-3)_12%,transparent)]',
  },
  {
    block:
      'border-(--chart-4) bg-[color-mix(in_oklch,var(--chart-4)_25%,var(--card))]',
    ghost:
      'border-(--chart-4) bg-[color-mix(in_oklch,var(--chart-4)_12%,transparent)]',
  },
  {
    block:
      'border-(--chart-5) bg-[color-mix(in_oklch,var(--chart-5)_25%,var(--card))]',
    ghost:
      'border-(--chart-5) bg-[color-mix(in_oklch,var(--chart-5)_12%,transparent)]',
  },
] as const;

/** A stable colour per course, so a course keeps its colour while the timetable changes. */
export function courseColor(courseId: number) {
  return COURSE_COLORS[courseId % COURSE_COLORS.length] ?? COURSE_COLORS[0];
}
