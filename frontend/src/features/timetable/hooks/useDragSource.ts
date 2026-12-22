import { useDraggable } from '@dnd-kit/core';
import type { DragSource } from '../lib/dropTarget';

/** Makes a course card or an enrolled block draggable as a whole. */
export function useDragSource(
  id: string | number,
  source: DragSource,
  disabled: boolean,
) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } =
    useDraggable({
      id,
      data: source,
      disabled,
      // Both hold focusable controls, which a "button" role would hide from screen readers.
      attributes: { role: 'group', roleDescription: 'draggable course' },
    });

  return {
    // Also the activator: keys pressed on a control inside then don't start a drag.
    dragRef: (node: HTMLElement | null) => {
      setNodeRef(node);
      setActivatorNodeRef(node);
    },
    dragProps: { ...attributes, ...listeners },
    isDragging,
  };
}
