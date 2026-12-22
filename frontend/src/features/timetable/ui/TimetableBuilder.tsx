import { DndContext, DragOverlay } from '@dnd-kit/core';
import type { ReadyTimetable } from '../hooks/useTimetableScreen';
import { CoursePane } from './CoursePane';
import { DragGhost } from './DragGhost';
import { DropCourseDialog } from './DropCourseDialog';
import { WeekCalendar } from './WeekCalendar';

type TimetableBuilderProps = {
  studentLabel: string | undefined;
  timetable: ReadyTimetable;
};

/** Course list on the left, week on the right. Dropping a card on a section enrolls; dragging an enrolled block moves it. */
export function TimetableBuilder({
  studentLabel,
  timetable,
}: TimetableBuilderProps) {
  return (
    <DndContext {...timetable.dnd}>
      <div className="grid min-h-0 flex-1 lg:grid-cols-[24rem_minmax(0,1fr)] lg:overflow-hidden">
        <CoursePane studentLabel={studentLabel} timetable={timetable} />
        <WeekCalendar
          calendar={timetable.calendar}
          onRemove={timetable.actions.requestDrop}
        />
      </div>
      <DragOverlay dropAnimation={null}>
        {timetable.dragged && <DragGhost course={timetable.dragged} />}
      </DragOverlay>
      <DropCourseDialog
        course={timetable.dropRequest}
        onConfirm={timetable.actions.confirmDrop}
        onCancel={timetable.actions.cancelDrop}
      />
    </DndContext>
  );
}
