import { useDraggable } from '@dnd-kit/core';

/** Makes a course row draggable by its handle. */
export function useCourseDrag(courseId: number, disabled: boolean) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } =
    useDraggable({ id: courseId, disabled });

  return {
    rowRef: setNodeRef,
    handleRef: setActivatorNodeRef,
    handleProps: { ...attributes, ...listeners },
    isDragging,
  };
}
