import { useDraggable } from '@dnd-kit/core';

/** Makes a whole course card draggable. */
export function useCourseDrag(courseId: number, disabled: boolean) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } =
    useDraggable({
      id: courseId,
      disabled,
      // The card holds focusable section chips, which a "button" role would hide from screen readers.
      attributes: { role: 'group', roleDescription: 'draggable course' },
    });

  return {
    // Also the activator: keys pressed on a chip inside the card then don't start a drag.
    dragRef: (node: HTMLElement | null) => {
      setNodeRef(node);
      setActivatorNodeRef(node);
    },
    dragProps: { ...attributes, ...listeners },
    isDragging,
  };
}
