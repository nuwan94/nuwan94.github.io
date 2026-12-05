// My local time and what I'm likely doing, for the header clock and the
// Contact screen. Everything is worked out in my timezone, whatever the
// visitor's is.

export const MY_TZ = 'Asia/Colombo';
export const MY_CITY = 'Colombo';
const MY_OFFSET = 330; // UTC+5:30, no daylight saving

export type Status = 'sleeping' | 'working' | 'available' | 'weekend';

export const statusLabel: Record<Status, string> = {
  sleeping: 'Sleeping',
  working: 'Working',
  available: 'Available',
  weekend: 'Weekend',
};

// Sleep 1 AM – 7 AM every day; work 9 AM – 6 PM Monday to Friday.
const SLEEP = [1, 7];
const WORK = [9, 18];

function local(date: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: MY_TZ,
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return { weekday: get('weekday'), hour: Number(get('hour')), minute: Number(get('minute')) };
}

export function statusAt(date: Date): Status {
  const { weekday, hour } = local(date);
  if (hour >= SLEEP[0] && hour < SLEEP[1]) return 'sleeping';
  if (weekday === 'Sat' || weekday === 'Sun') return 'weekend';
  if (hour >= WORK[0] && hour < WORK[1]) return 'working';
  return 'available';
}

// When the current status ends. Every boundary is on the hour, so step hour
// by hour from the next one.
export function statusEnds(now: Date): Date {
  const current = statusAt(now);
  const { minute } = local(now);
  let t = new Date(now.getTime() + (60 - minute) * 60_000 - now.getSeconds() * 1000 - now.getMilliseconds());
  for (let i = 0; i < 72 && statusAt(t) === current; i++) t = new Date(t.getTime() + 3_600_000);
  return t;
}

export const formatMyTime = (date: Date, opts: Intl.DateTimeFormatOptions) =>
  date.toLocaleString('en-US', { timeZone: MY_TZ, ...opts });

export const formatYourTime = (date: Date) => date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

export function duration(ms: number) {
  const mins = Math.max(1, Math.round(ms / 60_000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h ? `${h}h${m ? ` ${m}m` : ''}` : `${m}m`;
}

// How far ahead of the visitor I am, e.g. "10h 30m ahead of you"; empty when
// we share a clock.
export function offsetFromVisitor() {
  const diff = MY_OFFSET - -new Date().getTimezoneOffset();
  if (!diff) return '';
  return `${duration(Math.abs(diff) * 60_000)} ${diff > 0 ? 'ahead of' : 'behind'} you`;
}
