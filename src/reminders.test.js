// node src/reminders.test.js — next due time of repeating reminders.
import assert from 'node:assert/strict';
import { nextAt, localInput, presets } from './reminders.js';

const fri9 = new Date(2026, 11, 4, 9, 0).getTime(); // Friday 4 Dec 2026, 09:00
const after = fri9 + 60e3;
assert.equal(nextAt(fri9, '', after), null);
assert.equal(nextAt(fri9, 'daily', after), new Date(2026, 11, 5, 9, 0).getTime());
assert.equal(nextAt(fri9, 'weekdays', after), new Date(2026, 11, 7, 9, 0).getTime(), 'skips the weekend');
assert.equal(nextAt(fri9, 'weekly', after), new Date(2026, 11, 11, 9, 0).getTime());
// After a long break only the next future time counts.
assert.equal(nextAt(fri9, 'daily', new Date(2026, 11, 20, 12, 0).getTime()), new Date(2026, 11, 21, 9, 0).getTime());
assert.equal(localInput(fri9), '2026-12-04T09:00');
// Quick picks: Friday 14:02 offers all four; Monday 17:30 has no "this evening" and "next week" is a week ahead.
const d = (day, h, m = 0) => new Date(2026, 11, day, h, m).getTime();
assert.deepEqual(presets(d(4, 14, 2)), [['inAnHour', d(4, 15, 5)], ['thisEvening', d(4, 18)], ['tomorrowMorning', d(5, 9)], ['nextWeek', d(7, 9)]]);
assert.deepEqual(presets(d(7, 17, 30)), [['inAnHour', d(7, 18, 30)], ['tomorrowMorning', d(8, 9)], ['nextWeek', d(14, 9)]]);
console.log('reminders.test.js ok');
