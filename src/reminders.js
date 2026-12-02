// When a repeating reminder is due next after `now`, in local wall-clock time (09:00 stays 09:00 across DST);
// null for one that doesn't repeat. Missed days are skipped, so a reminder fires once after a long break.
export function nextAt(at, repeat, now) {
  if (!['daily', 'weekdays', 'weekly'].includes(repeat)) return null;
  const d = new Date(at);
  const weekend = () => repeat === 'weekdays' && (d.getDay() === 0 || d.getDay() === 6);
  do d.setDate(d.getDate() + (repeat === 'weekly' ? 7 : 1));
  while (d.getTime() <= now || weekend());
  return d.getTime();
}

// Value for <input type="datetime-local"> in local time.
export const localInput = (ms) => {
  const d = new Date(ms);
  return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
};
