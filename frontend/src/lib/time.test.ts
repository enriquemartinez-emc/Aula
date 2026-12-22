import { describe, expect, it } from 'vitest';
import { formatHour, formatTime, formatTimeCompact, toMinutes } from './time';

describe('time', () => {
  it('converts an API time to minutes since midnight', () => {
    expect(toMinutes('00:00:00')).toBe(0);
    expect(toMinutes('14:30:00')).toBe(870);
  });

  it('trims seconds', () => {
    expect(formatTime('14:00:00')).toBe('14:00');
  });

  it('pads an hour', () => {
    expect(formatHour(8)).toBe('08:00');
    expect(formatHour(17)).toBe('17:00');
  });

  it('drops a round hour to its number', () => {
    expect(formatTimeCompact('08:00:00')).toBe('8');
    expect(formatTimeCompact('14:00:00')).toBe('14');
  });

  it('keeps minutes when there are some', () => {
    expect(formatTimeCompact('14:30:00')).toBe('14:30');
  });
});
