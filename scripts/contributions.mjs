// Snapshots the public GitHub contribution calendar into src/contributions.json.
// Run with: npm run contributions
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';

const html = await (await fetch('https://github.com/users/AnirudIye/contributions')).text();
const total = Number(html.match(/([\d,]+)\s+contributions?\s+in the last year/)[1].replaceAll(',', ''));

const counts = new Map(
  [...html.matchAll(/<tool-tip[^>]*? for="([^"]+)"[^>]*>([^<]+)/g)].map(([, id, tip]) => [id, parseInt(tip) || 0])
);
const days = [...html.matchAll(/data-date="([\d-]+)" id="([^"]+)" data-level="(\d)"/g)]
  .map(([, date, id, level]) => ({ date, count: counts.get(id), level: Number(level) }))
  .sort((a, b) => a.date.localeCompare(b.date));

assert.equal(days.reduce((sum, d) => sum + d.count, 0), total, 'daily counts should add up to the total GitHub shows');

assert.equal(new Date(days[0].date).getUTCDay(), 0, 'the calendar should start on a Sunday');

// start at the week of the first contribution; the map lays days out in weeks, so keep whole ones
const first = days.findIndex(d => d.count > 0);
const active = days.slice(first - (first % 7));
const asOf = days.at(-1).date;
writeFileSync(new URL('../src/contributions.json', import.meta.url), JSON.stringify({ total, asOf, days: active }) + '\n');
console.log(`${total} contributions as of ${asOf}, ${active.length} days from ${active[0].date}`);
