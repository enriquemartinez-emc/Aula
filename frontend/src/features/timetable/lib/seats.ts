/** At or below this, the remaining seats are worth pointing out. */
export const FEW_SEATS = 5;

/** What a course card says about seats: nothing while there are plenty. */
export type SeatNotice =
  { kind: 'none' } | { kind: 'few'; seatsLeft: number } | { kind: 'full' };

export function seatNotice(seatsLeft: number): SeatNotice {
  if (seatsLeft <= 0) return { kind: 'full' };
  if (seatsLeft <= FEW_SEATS) return { kind: 'few', seatsLeft };
  return { kind: 'none' };
}
