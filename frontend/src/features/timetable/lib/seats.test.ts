import { describe, expect, it } from 'vitest';
import { seatNotice } from './seats';

describe('seatNotice', () => {
  it('says nothing while there are plenty of seats', () => {
    expect(seatNotice(6)).toEqual({ kind: 'none' });
  });

  it('points out the last few seats', () => {
    expect(seatNotice(5)).toEqual({ kind: 'few', seatsLeft: 5 });
    expect(seatNotice(1)).toEqual({ kind: 'few', seatsLeft: 1 });
  });

  it('reports a full course', () => {
    expect(seatNotice(0)).toEqual({ kind: 'full' });
  });
});
