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
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';

export const CALENDAR_DROP_ID = 'timetable-calendar';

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
    | 'onDragOver'
    | 'onDragEnd'
    | 'onDragCancel'
  >;
  /** The course being dragged, if any. */
  draggedCourseId: number | null;
  isOverCalendar: boolean;
};

/** Drag-and-drop wiring: courses (draggables, keyed by id) dropped onto the calendar. */
export function useTimetableDnd(
  onDropOnCalendar: (courseId: number) => void,
): TimetableDnd {
  const [draggedCourseId, setDraggedCourseId] = useState<number | null>(null);
  const [isOverCalendar, setIsOverCalendar] = useState(false);

  const sensors = useSensors(
    // A small distance keeps a plain click on the handle from starting a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  const finish = () => {
    setDraggedCourseId(null);
    setIsOverCalendar(false);
  };

  return {
    contextProps: {
      sensors,
      collisionDetection,
      onDragStart: ({ active }: DragStartEvent) => {
        if (typeof active.id === 'number') setDraggedCourseId(active.id);
      },
      onDragOver: ({ over }: DragOverEvent) =>
        setIsOverCalendar(over?.id === CALENDAR_DROP_ID),
      onDragEnd: ({ active, over }: DragEndEvent) => {
        if (over?.id === CALENDAR_DROP_ID && typeof active.id === 'number') {
          onDropOnCalendar(active.id);
        }
        finish();
      },
      onDragCancel: finish,
    },
    draggedCourseId,
    isOverCalendar,
  };
}
