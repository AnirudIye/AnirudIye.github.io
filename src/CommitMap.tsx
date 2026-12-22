import { useState, type PointerEvent } from 'react';
import { days, total } from './contributions.json';

// One square per day, a column per week from Sunday down, shaded by GitHub's own 0 to 4 levels.
const month = new Intl.DateTimeFormat('en-CA', { month: 'short', timeZone: 'UTC' });
const full = new Intl.DateTimeFormat('en-CA', { month: 'long', day: 'numeric', timeZone: 'UTC' });
const on = (date: string) => full.format(new Date(date));

const weeks = Math.ceil(days.length / 7);
const starts = Array.from({ length: weeks }, (_, w) => month.format(new Date(days[w * 7].date)));
const busiest = days.reduce((a, b) => (b.count > a.count ? b : a));

export default function CommitMap() {
  const [picked, setPicked] = useState<(typeof days)[number]>();
  const pick = (e: PointerEvent) => {
    const index = (e.target as HTMLElement).dataset.day;
    if (index) setPicked(days[Number(index)]);
  };

  return (
    <div className="commits">
      <div
        className="commit-grid"
        role="img"
        aria-label={`Commit map: ${total} contributions from ${on(days[0].date)} to ${on(days.at(-1)!.date)}. The busiest day was ${on(busiest.date)}, with ${busiest.count}.`}
        style={{ gridTemplateColumns: `auto repeat(${weeks}, minmax(7px, 1.625rem))` }}
        onPointerOver={pick}
        onPointerLeave={e => e.pointerType === 'mouse' && setPicked(undefined)}
      >
        {starts.map(
          (name, w) =>
            name !== starts[w - 1] && (
              <span key={w} className="commit-month" style={{ gridArea: `1 / ${w + 2}` }}>
                {name}
              </span>
            )
        )}
        {['Mon', 'Wed', 'Fri'].map((name, i) => (
          <span key={name} className="commit-weekday" style={{ gridArea: `${i * 2 + 3} / 1` }}>
            {name}
          </span>
        ))}
        {days.map((d, i) => (
          <i key={d.date} data-day={i} data-level={d.level} style={{ gridArea: `${(i % 7) + 2} / ${Math.floor(i / 7) + 2}` }} />
        ))}
      </div>
      <div className="commit-foot">
        <span>
          {picked
            ? `${on(picked.date)}: ${picked.count} ${picked.count === 1 ? 'contribution' : 'contributions'}`
            : `Busiest: ${on(busiest.date)}, ${busiest.count} contributions`}
        </span>
        <span className="commit-key" aria-hidden="true">
          Less
          {[0, 1, 2, 3, 4].map(level => (
            <i key={level} data-level={level} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}
