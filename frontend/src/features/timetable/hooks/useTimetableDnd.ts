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
import {
  parseDragSource,
  parseSectionDrop,
  type DragSource,
} from '../lib/dropTarget';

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
  /** What is being dragged, if anything. */
  dragged: DragSource | null;
};

/** Drag-and-drop wiring: a course card or enrolled block dropped on one of that course's sections. */
export function useTimetableDnd(
  onDropOnSection: (source: DragSource, sectionId: number) => void,
): TimetableDnd {
  const [dragged, setDragged] = useState<DragSource | null>(null);

  const sensors = useSensors(
    // A small distance keeps a plain click on a card or block from starting a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  return {
    contextProps: {
      sensors,
      collisionDetection,
      onDragStart: ({ active }: DragStartEvent) =>
        setDragged(parseDragSource(active.data.current) ?? null),
      onDragEnd: ({ active, over }: DragEndEvent) => {
        const source = parseDragSource(active.data.current);
        const target = parseSectionDrop(over?.data.current);
        // A course can only be dropped on one of its own sections.
        if (source && target && target.courseId === source.courseId) {
          onDropOnSection(source, target.sectionId);
        }
        setDragged(null);
      },
      onDragCancel: () => setDragged(null),
    },
    dragged,
  };
}
