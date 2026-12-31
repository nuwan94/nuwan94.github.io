import { MY_TZ } from './mytime';

// Minutes a time zone is ahead of UTC on this date, daylight saving included.
function offsetOf(zone: string, date: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const there = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  return Math.round((there - Math.floor(date.getTime() / 60_000) * 60_000) / 60_000);
}

const DAY = 24 * 60;

// How much of a 9 to 5 day in `zone` falls inside my working hours. Times are
// minutes after midnight on their clock; `ahead` is how far ahead of them I am.
export function overlap(zone: string, hours: { from: number; to: number }, date = new Date()) {
  const ahead = offsetOf(MY_TZ, date) - offsetOf(zone, date);
  const start = 9 * 60;
  const end = 17 * 60;
  let best = { from: start, to: start };
  // My yesterday and tomorrow can reach into their day.
  for (const day of [-DAY, 0, DAY]) {
    const from = Math.max(start, hours.from * 60 - ahead + day);
    const to = Math.min(end, hours.to * 60 - ahead + day);
    if (to - from > best.to - best.from) best = { from, to };
  }
  return { ...best, start, end, ahead, minutes: best.to - best.from };
}

export function clockTime(minutes: number) {
  const m = ((minutes % DAY) + DAY) % DAY;
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}${m % 60 ? `:${String(m % 60).padStart(2, '0')}` : ''} ${h < 12 ? 'AM' : 'PM'}`;
}
