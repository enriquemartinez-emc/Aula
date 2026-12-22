import { DndContext, DragOverlay } from '@dnd-kit/core';
import type { TimetableReady } from '../hooks/useTimetableScreen';
import { AddRejectedAlert } from './AddRejectedAlert';
import { CourseList } from './CourseList';
import { DragGhost } from './DragGhost';
import { WeekCalendar } from './WeekCalendar';

export function TimetableBuilder({ state }: { state: TimetableReady }) {
  return (
    <DndContext {...state.dnd}>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(18rem,22rem)_1fr]">
        <CourseList
          groups={state.groups}
          placedIds={state.placedIds}
          onAdd={state.add}
          onRemove={state.remove}
        />
        <div className="space-y-4 lg:sticky lg:top-4">
          {state.rejection && (
            <AddRejectedAlert
              rejection={state.rejection}
              onDismiss={state.dismissRejection}
            />
          )}
          <WeekCalendar calendar={state.calendar} onRemove={state.remove} />
        </div>
      </div>
      <DragOverlay>
        {state.dragged && <DragGhost course={state.dragged} />}
      </DragOverlay>
    </DndContext>
  );
}
