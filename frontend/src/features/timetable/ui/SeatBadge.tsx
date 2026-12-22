import { Badge } from '@/components/ui/badge';
import { seatNotice } from '../lib/seats';

/** Shown only when seats are running out or gone. */
export function SeatBadge({ seatsLeft }: { seatsLeft: number }) {
  const notice = seatNotice(seatsLeft);

  switch (notice.kind) {
    case 'none':
      return null;
    case 'few':
      return (
        <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200">
          {notice.seatsLeft} {notice.seatsLeft === 1 ? 'seat' : 'seats'} left
        </Badge>
      );
    case 'full':
      return <Badge variant="secondary">Full</Badge>;
  }
}
