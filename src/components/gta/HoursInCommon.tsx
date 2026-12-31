import { useState, type CSSProperties } from 'react';
import { workHours } from '@/data/hire';
import { landDots, mapBox } from '@/data/world';
import { clockTime, overlap } from '@/lib/overlap';
import { track } from '@/lib/track';

// `side` is where the label goes, so neighbours like London and Berlin stay apart.
const cities = [
  { name: 'San Francisco', zone: 'America/Los_Angeles', lon: -122.4, lat: 37.8, side: 'below' },
  { name: 'New York', zone: 'America/New_York', lon: -74, lat: 40.7, side: 'right' },
  { name: 'London', zone: 'Europe/London', lon: -0.1, lat: 51.5, side: 'above' },
  { name: 'Berlin', zone: 'Europe/Berlin', lon: 13.4, lat: 52.5, side: 'right' },
  { name: 'Dubai', zone: 'Asia/Dubai', lon: 55.3, lat: 25.2, side: 'left' },
  { name: 'Singapore', zone: 'Asia/Singapore', lon: 103.8, lat: 1.4, side: 'under' },
  { name: 'Sydney', zone: 'Australia/Sydney', lon: 151.2, lat: -33.9, side: 'left' },
];

const place = (lon: number, lat: number): CSSProperties => ({
  left: `${((lon - mapBox.west) / mapBox.width) * 100}%`,
  top: `${((mapBox.north - lat) / mapBox.height) * 100}%`,
});

const hoursIn = (zone: string) => overlap(zone, workHours).minutes / 60;

// How much of a 9 to 5 day I can work, picked on a map and starting from the visitor's own time zone.
export function HoursInCommon() {
  // Not in the built HTML: it depends on where the visitor is.
  return import.meta.env.SSR ? <div className="hours" /> : <LiveHours />;
}

function LiveHours() {
  const [mine] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
  const [zone, setZone] = useState(mine);
  const city = cities.find((c) => c.zone === zone)?.name;
  const o = overlap(zone, workHours);
  const shared = o.minutes / 60;
  const whole = o.minutes === o.end - o.start;
  const at = (m: number) => `${((m - o.start) / (o.end - o.start)) * 100}%`;
  const pick = (id: string) => {
    setZone(id);
    track('hours-in-common', { zone: id });
  };

  return (
    <section className="hours" aria-label="Working hours in common">
      <div className="hours-map" role="group" aria-label="Pick a city">
        <svg viewBox={`0 0 ${mapBox.width} ${mapBox.height}`} aria-hidden>
          <path d={landDots} />
        </svg>
        <span className="pin me at-left" style={place(79.9, 6.9)}>
          Me
        </span>
        {cities.map((c) => {
          const h = hoursIn(c.zone);
          return (
            <button
              key={c.zone}
              type="button"
              className={`pin at-${c.side} ${h >= 8 ? 'h-all' : h >= 4 ? 'h-most' : 'h-few'}`}
              style={place(c.lon, c.lat)}
              aria-pressed={c.zone === zone}
              aria-label={`${c.name}, ${h} of 8 hours shared`}
              onClick={() => pick(c.zone)}
            >
              {c.name} <b>{h}h</b>
            </button>
          );
        })}
      </div>
      <div className="hours-info">
        <div className="hours-who">
          <span>{zone === mine ? 'Your time zone' : city}</span>
          {zone !== mine && (
            <button type="button" onClick={() => pick(mine)}>
              Back to mine
            </button>
          )}
        </div>
        <strong>
          {whole ? 'All 8 hours shared' : shared ? `${shared} of 8 hours shared` : 'No 9 to 5 hours shared'}
        </strong>
        <div className="hours-bar" aria-hidden style={{ '--from': at(o.from), '--to': at(o.to) } as CSSProperties}>
          <i />
        </div>
        <div className="hours-ends" aria-hidden>
          <span>9 AM</span>
          <span>1 PM</span>
          <span>5 PM</span>
        </div>
        <p>
          {!shared
            ? 'We could still work with a daily handover and written updates.'
            : `${clockTime(o.from)} – ${clockTime(o.to)} ${zone === mine ? 'your time' : 'there'} is ${clockTime(
                o.from + o.ahead,
              )} – ${clockTime(o.to + o.ahead)} for me.`}
        </p>
      </div>
    </section>
  );
}
