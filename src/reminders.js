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

// Quick picks for the reminder form: [key, ms]. "this evening" only while 18:00 is still an hour away;
// "next week" is the coming Monday (a week ahead when today is Monday).
export function presets(now) {
  const at = (days, h) => { const d = new Date(now); d.setDate(d.getDate() + days); d.setHours(h, 0, 0, 0); return d.getTime(); };
  const hour = Math.ceil((now + 36e5) / 3e5) * 3e5; // in an hour, on the next 5 minutes
  const evening = at(0, 18);
  const monday = (8 - new Date(now).getDay()) % 7 || 7;
  return [['inAnHour', hour], ...(evening - now >= 36e5 ? [['thisEvening', evening]] : []), ['tomorrowMorning', at(1, 9)], ['nextWeek', at(monday, 9)]];
}
