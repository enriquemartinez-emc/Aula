import { useDraggable } from '@dnd-kit/core';

/** Makes a course card draggable by its handle; a course already placed can't be dragged. */
export function useCourseDrag(courseId: number, disabled: boolean) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } =
    useDraggable({ id: courseId, disabled });

  return {
    cardRef: setNodeRef,
    handleRef: setActivatorNodeRef,
    handleProps: { ...attributes, ...listeners },
    isDragging,
  };
}
