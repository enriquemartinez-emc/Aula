import { formatHour } from '@/lib/time';
import type { CalendarView } from '../lib/calendar';
import {
  BlockedGhostBlock,
  EnrolledBlock,
  GhostBlock,
  PlacedBlock,
} from './CalendarBlock';

type WeekCalendarProps = {
  calendar: CalendarView;
  onRemove: (courseId: number) => void;
};

/** The week, Monday to Friday, filling the pane's height. Hours with no meetings in any section are left out. */
export function WeekCalendar({ calendar, onRemove }: WeekCalendarProps) {
  const { hours, days } = calendar;

  return (
    <section
      aria-label="Weekly timetable"
      className="flex min-h-[28rem] min-w-0 flex-col p-3"
    >
      <div className="grid grid-cols-[3rem_repeat(5,minmax(0,1fr))] text-xs font-medium text-muted-foreground">
        <div />
        {days.map(({ day }) => (
          <div key={day} className="pb-1.5 text-center">
            {day.slice(0, 3)}
          </div>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[3rem_repeat(5,minmax(0,1fr))] rounded-lg border">
        <div className="flex flex-col text-xs text-muted-foreground">
          {hours.map((hour) => (
            <div key={hour} className="min-h-12 flex-1 pr-1.5 text-right">
              <span className="relative -top-2">{formatHour(hour)}</span>
            </div>
          ))}
        </div>

        {days.map(({ day, blocks }) => (
          <div key={day} className="relative flex flex-col border-l">
            {hours.map((hour) => (
              <div
                key={hour}
                className="min-h-12 flex-1 border-b last:border-b-0"
              />
            ))}
            {blocks.map((block) => {
              switch (block.kind) {
                case 'placed':
                  return (
                    <PlacedBlock
                      key={block.key}
                      block={block}
                      onRemove={onRemove}
                    />
                  );
                case 'enrolled':
                  return <EnrolledBlock key={block.key} block={block} />;
                case 'ghost':
                  return <GhostBlock key={block.key} block={block} />;
                case 'ghost-blocked':
                  return <BlockedGhostBlock key={block.key} block={block} />;
              }
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
