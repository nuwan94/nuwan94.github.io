import {
  duration,
  formatMyTime,
  formatYourTime,
  MY_CITY,
  offsetFromVisitor,
  statusAt,
  statusEnds,
  statusLabel,
  type Status,
} from '@/lib/mytime';
import { useEffect, useRef } from 'react';
import { useCheat } from '@/lib/cheats';
import { sfx } from '@/lib/sfx';
import { useModeText } from '@/lib/modes';
import { useNow } from './nav';

const detail = (status: Status, now: Date) => {
  const ends = statusEnds(now);
  if (status === 'sleeping') return `Back online in ${duration(ends.getTime() - now.getTime())}`;
  if (status === 'working') return `At work until ${formatMyTime(ends, { hour: 'numeric', minute: '2-digit' })}`;
  if (status === 'weekend') return 'Replies may be a little slower';
  return 'A good time to reach me';
};

// Header clock: my time in Colombo with what I'm likely doing. Hover or focus
// for the details.
export function MyClock() {
  const now = useNow();
  const status = statusAt(now);
  const offset = offsetFromVisitor();
  const gilfoyle = useCheat('gilfoyle');
  const t = useModeText();
  const label = t(statusLabel[status]);

  // In gilfoyle mode an alarm sounds whenever my status changes.
  const last = useRef(status);
  useEffect(() => {
    if (last.current !== status && gilfoyle) sfx.play('alert');
    last.current = status;
  }, [status, gilfoyle]);
  return (
    <div className="side r clock" tabIndex={0} aria-label={`${label}, my time in ${MY_CITY}`}>
      <span className={`presence ${status}`}>
        <i aria-hidden />
        {label}
      </span>
      <span>
        <b>{formatMyTime(now, { weekday: 'short', month: 'short', day: 'numeric' })}</b>,{' '}
        {formatMyTime(now, { hour: '2-digit', minute: '2-digit' })}
      </span>
      <div className="clock-card" role="tooltip">
        <small>My time in {MY_CITY} · UTC+5:30</small>
        <b>{detail(status, now)}</b>
        {offset && (
          <span>
            {formatYourTime(now)} for you · I'm {offset}
          </span>
        )}
      </div>
    </div>
  );
}

// Contact screen: when to expect a reply, in the visitor's own time too.
export function ReplyNote() {
  const now = useNow(30_000);
  const status = statusAt(now);
  const mine = formatMyTime(now, { hour: 'numeric', minute: '2-digit' });
  const ends = statusEnds(now);
  const at = `${formatMyTime(ends, { hour: 'numeric', minute: '2-digit' })} my time${
    offsetFromVisitor() ? ` (${formatYourTime(ends)} your time)` : ''
  }`;
  const text = {
    sleeping: `It's ${mine} for me, so I'm asleep. Expect a reply after ${at}.`,
    working: `It's ${mine} for me and I'm at work, so I may reply after ${at}.`,
    available: `It's ${mine} for me and I'm around, so now is a good time to reach me.`,
    weekend: `It's ${formatMyTime(now, { weekday: 'long' })} ${mine} for me. It's the weekend, so replies may be a little slower.`,
  }[status];
  return (
    <p className={`reply-note ${status}`}>
      <span className={`presence ${status}`}>
        <i aria-hidden />
        {statusLabel[status]}
      </span>
      {text}
    </p>
  );
}
