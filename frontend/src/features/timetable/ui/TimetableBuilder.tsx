import { DndContext, DragOverlay } from '@dnd-kit/core';
import type { TimetableReady } from '../hooks/useTimetableScreen';
import { AddRejectedAlert } from './AddRejectedAlert';
import { ConfirmEnrollmentBar } from './ConfirmEnrollmentBar';
import { CourseList } from './CourseList';
import { DragGhost } from './DragGhost';
import { EnrollmentResultAlert } from './EnrollmentResultAlert';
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
          <EnrollmentResultAlert
            confirmation={state.confirmation}
            onDismiss={state.dismissConfirmation}
          />
          {state.rejection && (
            <AddRejectedAlert
              rejection={state.rejection}
              onDismiss={state.dismissRejection}
            />
          )}
          <ConfirmEnrollmentBar
            placedCount={state.placedCount}
            isSubmitting={state.confirmation.status === 'submitting'}
            canConfirm={state.canConfirm}
            onConfirm={state.confirm}
          />
          <WeekCalendar calendar={state.calendar} onRemove={state.remove} />
        </div>
      </div>
      <DragOverlay>
        {state.dragged && <DragGhost course={state.dragged} />}
      </DragOverlay>
    </DndContext>
  );
}
