// Regenerate assets/data.js from the official NeurIPS 2026 site (neurips.cc), Atlanta site only.
// Usage: node neurips26/tools/pull_official.mjs
// NeurIPS 2026 runs in Sydney, Atlanta and Paris; this planner covers Atlanta.
// Two sources:
//  - /static/virtual/data/neurips-2026-orals-posters.json : every paper (all three sites), with ISO start/end times
//  - /virtual/2026/loc/atlanta/calendar : talks, tutorials, workshops, socials, breaks. That page prints times in
//    the site-wide default zone (Sydney, AEDT = UTC+11), so they are converted here.
// Output is the same EVENTS shape siggraph26/corl26 use (times in UTC; the app converts to EST).
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = 'https://neurips.cc';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'data.js');
const UA = { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36' } };
const LOCAL_H = -5;      // Atlanta, EST
const CAL_H = 11;        // calendar page zone, AEDT
const POSTERS = 'Hall C1';

const decode = s => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'")
  .replace(/&amp;/g, '&');
const text = h => decode(h.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const iso = ms => new Date(ms).toISOString().replace('.000Z', 'Z');
const localDay = ms => new Date(ms + LOCAL_H * 3600e3).toISOString().slice(0, 10);
const venueOf = room => room;   // the app files anything but Hall C1 / Hall C3 under "Meeting rooms"

const EVENTS = [], counts = {};
function add(sMs, eMs, o) {
  const e = { day: localDay(sMs), s_utc: iso(sMs), e_utc: iso(eMs), type: o.type, psid: o.psid || 'none', ssid: 'none',
    title: o.title, url: o.url, room: o.room, venue: o.venue || venueOf(o.room), group: o.group || '',
    speakers: o.speakers || [], tags: o.tags || [] };
  if (o.desc) e.desc = o.desc;
  EVENTS.push(e);
  counts[e.type] = (counts[e.type] || 0) + 1;
}

// ---- papers: posters and orals
const papers = (await (await fetch(BASE + '/static/virtual/data/neurips-2026-orals-posters.json', UA)).json()).results;
const seen = new Set();
for (const p of papers) {
  if (!p.session || !p.session.startsWith('Atlanta') || !p.starttime || seen.has(p.id)) continue;
  seen.add(p.id);
  const oral = p.event_type === 'Oral';
  const dec = /oral/i.test(p.decision || '') ? 'Oral' : /spotlight/i.test(p.decision || '') ? 'Spotlight' : '';
  const tags = [p.topic, oral ? '' : dec, /Bridging/.test(p.event_type) ? 'Bridging the Future' : ''].filter(Boolean);
  add(Date.parse(p.starttime), Date.parse(p.endtime), {
    type: oral ? 'Orals' : 'Posters', psid: String(p.id), title: p.name, url: BASE + p.virtualsite_url,
    room: oral ? p.room_name : `Poster ${p.poster_position || '(no board)'} · ${POSTERS}`,
    venue: oral ? venueOf(p.room_name) : POSTERS,
    group: oral ? '' : p.session,             // orals stay single blocks; a poster session folds into one
    desc: oral ? p.session : '',
    speakers: (p.authors || []).map(a => a.fullname), tags });
}

// ---- everything else, from the Atlanta calendar page
const TYPE = { 'invited-talk': 'Invited Talks', tutorial: 'Tutorials', workshop: 'Workshops', competition: 'Competitions',
  'affinity-event': 'Affinity Events', 'affinity-poster-session': 'Affinity Events', social: 'Socials',
  reception: 'Ceremonies & Receptions', remarks: 'Ceremonies & Receptions', break: 'Breaks & Meals', 'registration-desk': 'Logistics' };
const MON = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
function clock(s) {   // "7:30 a.m." | "noon" | "midnight" | "8:00 AM" -> minutes
  s = s.toLowerCase().replace(/\./g, '').trim();
  if (s === 'noon') return 720;
  if (s === 'midnight') return 0;
  const m = s.match(/^(\d+)(?::(\d+))?\s*(am|pm)$/);
  if (!m) throw new Error('unparsed time: ' + s);
  return (+m[1] % 12 + (m[3] === 'pm' ? 12 : 0)) * 60 + +(m[2] || 0);
}
function roomName(slug) {
  if (!slug) return 'Georgia World Congress Center';
  if (slug.startsWith('hall-')) return 'Hall ' + slug.slice(5).toUpperCase();
  if (/^c\d/.test(slug)) return slug.toUpperCase();
  return slug.replace(/-/g, ' ').replace(/\b[a-z]/, c => c.toUpperCase()).replace(/\bc(\d)/g, 'C$1');
}
const cal = await (await fetch(BASE + '/virtual/2026/loc/atlanta/calendar', UA)).text();
for (const dayChunk of cal.split('<div class="hdrbox">').slice(1)) {
  const dm = dayChunk.match(/^\s*\w+ (\d+) (\w+)/);
  const midnight = Date.UTC(2026, MON[dm[2]], +dm[1]) - CAL_H * 3600e3;
  for (const box of dayChunk.split('<div class="timebox">').slice(1)) {
    const start = clock(box.match(/class="time">([^<]+)/)[1]);
    for (const m of box.matchAll(/<div class="eventsession pad ([a-z-]+)\s+room-([^"]*)">([\s\S]*?)(?=<div class="(?:eventsession|session|oral-session|[a-z-]+) pad |$)/g)) {
      const [, cls, slug, blk] = m;
      const a = blk.match(/<div class="title-style">\s*<a href="([^"]+)">([\s\S]*?)<\/a>/);
      const endm = blk.match(/end-time'>\(ends ([^)]+)\)/);
      if (!a || !endm) continue;
      let end = clock(endm[1]);
      if (end <= start) end += 1440;
      const sp = blk.match(/class="speaker-style">([\s\S]*?)<\/div>/);
      const speakers = sp ? text(sp[1]).split(/\s*[⋅·]\s*/).filter(Boolean) : [];
      const type = TYPE[cls] || 'Other';
      const room = roomName(slug);
      let title = text(a[2]);
      if (type === 'Invited Talks' && speakers.length) title = `Invited Talk · ${speakers.join(', ')}: ${title}`;
      add(midnight + start * 60e3, midnight + end * 60e3, { type, psid: a[1].split('/').pop(), title, url: BASE + a[1], room, speakers });
    }
  }
}

EVENTS.sort((x, y) => x.s_utc.localeCompare(y.s_utc) || x.e_utc.localeCompare(y.e_utc) || x.room.localeCompare(y.room, 'en', { numeric: true }));
const byDay = {};
EVENTS.forEach(e => byDay[e.day] = (byDay[e.day] || 0) + 1);
console.log('per day:', byDay);
console.log('per type:', counts);
if (!counts['Posters'] || !counts['Workshops']) throw new Error('missing posters or workshops — site layout changed?');
const header = `// NeurIPS 2026 (Atlanta site) — all ${EVENTS.length} events (papers, orals, talks, tutorials, workshops, socials), scraped from neurips.cc\n` +
  `// Canonical data file (times in UTC; the app converts to EST). Regenerate with tools/pull_official.mjs.\n`;
writeFileSync(OUT, header + 'const EVENTS = ' + JSON.stringify(EVENTS, null, 1) + ';\n');
console.log(`Wrote ${EVENTS.length} events to ${OUT}`);
