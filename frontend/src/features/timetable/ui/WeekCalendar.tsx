import { formatHour } from '@/lib/time';
import { cn } from '@/lib/utils';
import { useCalendarDrop } from '../hooks/useCalendarDrop';
import type { CalendarView } from '../lib/calendar';
import { CalendarBlock } from './CalendarBlock';

const COLUMNS = 'grid grid-cols-[3rem_repeat(5,minmax(0,1fr))]';

type WeekCalendarProps = {
  calendar: CalendarView;
  onRemove: (courseId: number) => void;
};

export function WeekCalendar({ calendar, onRemove }: WeekCalendarProps) {
  const { dropRef, isOver } = useCalendarDrop();

  return (
    <section
      ref={dropRef}
      aria-label="Weekly timetable"
      className={cn(
        'overflow-x-auto rounded-xl border bg-card transition-shadow',
        isOver && 'ring-2 ring-primary',
      )}
    >
      <div className="min-w-[36rem]">
        <div className={cn(COLUMNS, 'border-b text-sm font-medium')}>
          <div />
          {calendar.days.map(({ day }) => (
            <div key={day} className="px-2 py-2 text-center">
              {day}
            </div>
          ))}
        </div>
        <div className={COLUMNS}>
          <div aria-hidden="true">
            {calendar.hours.map((hour) => (
              <div
                key={hour}
                className="h-12 pr-1.5 text-right text-xs text-muted-foreground"
              >
                {formatHour(hour)}
              </div>
            ))}
          </div>
          {calendar.days.map(({ day, blocks }) => (
            <div
              key={day}
              role="group"
              aria-label={day}
              className="relative border-l"
            >
              {calendar.hours.map((hour) => (
                <div key={hour} className="h-12 border-b last:border-b-0" />
              ))}
              {blocks.map((block) => (
                <CalendarBlock
                  key={block.key}
                  block={block}
                  onRemove={onRemove}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
