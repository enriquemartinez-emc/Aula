import { useDroppable } from '@dnd-kit/core';
import { CALENDAR_DROP_ID } from './useTimetableDnd';

/** Makes the calendar the single drop target. */
export function useCalendarDrop() {
  const { setNodeRef, isOver } = useDroppable({ id: CALENDAR_DROP_ID });
  return { dropRef: setNodeRef, isOver };
}
