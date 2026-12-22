import { useState } from 'react';

export type SectionPreview = { courseId: number; sectionId: number };

/** The section the pointer or keyboard focus is on, so the calendar can preview it. */
export function useSectionPreview() {
  const [hovered, setHovered] = useState<SectionPreview | null>(null);

  return {
    hovered,
    preview: (courseId: number, sectionId: number) =>
      setHovered({ courseId, sectionId }),
    clear: () => setHovered(null),
  };
}
