import { useTimetableScreen } from '../hooks/useTimetableScreen';
import { enrollmentToasts } from './enrollmentToasts';
import { TimetableContent } from './TimetableContent';

export function TimetablePage() {
  const screen = useTimetableScreen(enrollmentToasts);

  // Fills the space under the header; each pane scrolls on its own instead of the page.
  return (
    <div className="flex min-h-0 flex-1 flex-col lg:h-[calc(100svh-3.5rem)]">
      <TimetableContent {...screen} />
    </div>
  );
}
