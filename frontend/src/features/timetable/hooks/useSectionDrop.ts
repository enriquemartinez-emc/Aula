import { useDroppable } from '@dnd-kit/core';
import type { SectionDrop } from '../lib/dropTarget';

/** Makes a section's ghost block a drop target; dropping on it picks that section. */
export function useSectionDrop(
  key: string,
  target: SectionDrop,
  disabled: boolean,
) {
  const { setNodeRef, isOver } = useDroppable({
    id: key,
    data: target,
    disabled,
  });
  return { dropRef: setNodeRef, isOver };
}
