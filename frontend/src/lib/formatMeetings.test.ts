import { describe, expect, it } from 'vitest';
import { formatMeetings, formatMeetingsCompact } from './formatMeetings';

describe('formatMeetings', () => {
  it('returns an empty string for no meetings', () => {
    expect(formatMeetings([])).toBe('');
  });

  it('formats a single meeting without seconds', () => {
    expect(
      formatMeetings([{ day: 'Friday', start: '08:00:00', end: '10:00:00' }]),
    ).toBe('Fri 08:00–10:00');
  });

  it('merges days that share the same time range', () => {
    expect(
      formatMeetings([
        { day: 'Monday', start: '14:00:00', end: '16:00:00' },
        { day: 'Wednesday', start: '14:00:00', end: '16:00:00' },
      ]),
    ).toBe('Mon, Wed 14:00–16:00');
  });

  it('separates different time ranges', () => {
    expect(
      formatMeetings([
        { day: 'Tuesday', start: '16:00:00', end: '18:00:00' },
        { day: 'Wednesday', start: '17:00:00', end: '19:00:00' },
      ]),
    ).toBe('Tue 16:00–18:00 · Wed 17:00–19:00');
  });
});

describe('formatMeetingsCompact', () => {
  it('shortens round hours', () => {
    expect(
      formatMeetingsCompact([
        { day: 'Monday', start: '14:00:00', end: '16:00:00' },
        { day: 'Wednesday', start: '14:00:00', end: '16:00:00' },
      ]),
    ).toBe('Mon, Wed 14–16');
  });

  it('keeps minutes and joins distinct ranges', () => {
    expect(
      formatMeetingsCompact([
        { day: 'Tuesday', start: '16:30:00', end: '18:00:00' },
        { day: 'Wednesday', start: '17:00:00', end: '19:00:00' },
      ]),
    ).toBe('Tue 16:30–18 · Wed 17–19');
  });
});
