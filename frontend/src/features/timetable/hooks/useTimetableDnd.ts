import { useState } from 'react';
import {
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DndContextProps,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { parseSectionDrop } from '../lib/dropTarget';

// The pointer decides when there is one; the keyboard has no pointer, so it falls back to overlap.
const collisionDetection: CollisionDetection = (args) => {
  const underPointer = pointerWithin(args);
  return underPointer.length > 0 ? underPointer : rectIntersection(args);
};

export type TimetableDnd = {
  /** Spread onto <DndContext>. */
  contextProps: Pick<
    DndContextProps,
    | 'sensors'
    | 'collisionDetection'
    | 'onDragStart'
    | 'onDragEnd'
    | 'onDragCancel'
  >;
  /** The course being dragged, if any. */
  draggedCourseId: number | null;
};

/** Drag-and-drop wiring: a course (draggable, keyed by id) dropped on one of its sections on the calendar. */
export function useTimetableDnd(
  onDropOnSection: (courseId: number, sectionId: number) => void,
): TimetableDnd {
  const [draggedCourseId, setDraggedCourseId] = useState<number | null>(null);

  const sensors = useSensors(
    // A small distance keeps a plain click on a row from starting a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  return {
    contextProps: {
      sensors,
      collisionDetection,
      onDragStart: ({ active }: DragStartEvent) => {
        if (typeof active.id === 'number') setDraggedCourseId(active.id);
      },
      onDragEnd: ({ active, over }: DragEndEvent) => {
        const target = parseSectionDrop(over?.data.current);
        // A course can only be dropped on one of its own sections.
        if (target && target.courseId === active.id) {
          onDropOnSection(target.courseId, target.sectionId);
        }
        setDraggedCourseId(null);
      },
      onDragCancel: () => setDraggedCourseId(null),
    },
    draggedCourseId,
  };
}
