/** The API sends times as "HH:mm:ss". */
export function toMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/** "14:00:00" becomes "14:00". */
export function formatTime(time: string): string {
  return time.slice(0, 5);
}

/** 8 becomes "08:00". */
export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

/** "14:00:00" becomes "14", and "14:30:00" stays "14:30": short enough for a chip. */
export function formatTimeCompact(time: string): string {
  const [hours = '', minutes = ''] = formatTime(time).split(':');
  return minutes === '00' ? String(Number(hours)) : formatTime(time);
}
