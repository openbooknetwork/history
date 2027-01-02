// Writes the page files, routes and markers of section 030, fighting-beside-the-talks. Run from the repo root:
//   node content/korea-last-battles-and-armistice/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is .plan/030-fighting-beside-the-talks/{pages,map}.yaml. The zones of a page are the plan's, then those
// of .plan/zone-patches.yaml, then the stages of .plan/stages.yaml in their place, where the two files are written.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/korea-last-battles-and-armistice';
const SEC = `${STORY}/pages/030-fighting-beside-the-talks`;
const PLAN = `${STORY}/.plan`;
const HEAD = `# Written by ${STORY}/.plans/pages030.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// The hills that no source places stand at the points of zones.mjs (P), which the front is drawn round.
const P = {
  hill187: [126.897, 38.050], hill166: [126.852, 38.065],
  kehuri: [127.635, 38.4068],
  kumsong: [127.5945, 38.4206],    // the town of today, Kimhwa in North Korea: OpenStreetMap, node 2521015414
  hook: [126.8425, 38.0291],       // Wikipedia, Third Battle of the Hook
  panmunjom: [126.665, 37.96],     // Wikipedia, Panmunjom
  // Carson stands some 670 yards south-southwest of Reno: 700 yards south in Hermes (p. 462), and Reno some 450 yards
  // northeast of it in Meid. Elko stands 400 yards southeast of Carson, in Meid, in front of the main line.
  reno: [126.794, 38.010], carson: [126.791, 38.005], elko: [126.794, 38.0027], vegas: [126.804, 38.007],
  hill812: [128.1885, 38.345],
  punchbowl: [128.14, 38.285],     // Wikipedia, Battle of the Punchbowl
  anchor: [128.330, 38.619],       // as in pages010.mjs and zones.mjs: no source gives the point
  kosong: [128.318, 38.668],       // Wikipedia, Kosong County
  seoul: [126.978, 37.566],        // Wikipedia, Seoul
};

const route = (name, color, coords) => ({ name, style: 'solid', arrows: true, color, coords });

const pages = [
  { dir: '010-the-canadians-on-hill-187', title: 'The Canadians on Hill 187', date: '2 – 3 May 1953', when: '1953-05-02',
    bbox: [126.82, 38.0, 126.98, 38.11], battle: 'canadians-may-1953',
    zones: ['north-korea-1952', 'south-korea-1953-03-31'],
    markers: {
      'hill-187': { lnglat: P.hill187, icon: 'mountain', color: 'south-korea', label: 'Hill 187',
        note: 'High ground of the Canadian line, 2 May 1953' },
      'hill-166': { lnglat: P.hill166, icon: 'mountain', color: 'north-korea', label: 'Hill 166',
        note: 'The Chinese watch the Canadian line from here, May 1953' },
    } },
  { dir: '020-the-south-hill-of-kehuri', title: 'The South Hill of Kehuri', date: '13 – 17 May 1953', when: '1953-05-13',
    bbox: [127.5, 38.3, 127.85, 38.48], battle: 'kehuri-south-hill-1953',
    zones: ['north-korea-1952', 'south-korea-1953-03-31'],
    markers: {
      'kehuri-south-hill': { lnglat: P.kehuri, icon: 'mountain', color: 'china', label: 'the South Hill of Kehuri',
        note: 'Taken by the Chinese, night of 13 to 14 May 1953' },
      'kumsong-may': { lnglat: P.kumsong, icon: 'house', color: 'north-korea', label: 'Kumsong' },
    } },
  { dir: '030-the-dukes-on-the-hook', title: 'The Dukes on the Hook', date: '28 – 29 May 1953', when: '1953-05-28',
    bbox: [126.64, 37.93, 126.9, 38.06], battle: 'hook-may-1953',
    zones: ['north-korea-1952', 'south-korea-1953-05-14'],
    markers: {
      'hook-may': { lnglat: P.hook, icon: 'mountain', color: 'britain', label: 'the Hook',
        note: 'The third Chinese attack, 28 to 29 May 1953' },
      'panmunjom-may': { lnglat: P.panmunjom, icon: 'tent', color: 'demilitarized', label: 'Panmunjom',
        note: 'The truce talks are held here, May 1953' },
    } },
  { dir: '040-the-turks-on-the-nevada-outposts', title: 'The Turks on the Nevada Outposts', date: '28 – 29 May 1953', when: '1953-05-28',
    bbox: [126.765, 37.982, 126.825, 38.022], battle: 'nevada-may-1953',
    zones: ['north-korea-1952', 'south-korea-1953-05-14'],
    // the two Chinese attacks set out at the same hour, so they are one leg
    routes: [['chinese-1953-may-vegas', 'chinese-1953-may-carson'], 'americans-1953-may-elko'],
    routeFiles: {
      // Hermes gives the aim and the direction, east, and Reno as the ground that threatens the outposts: along the
      // high ground between the two
      'chinese-1953-may-vegas': route('The Chinese attack Vegas from Reno, 28 May 1953', 'china',
        [P.reno, [126.799, 38.0095], P.vegas]),
      // Hermes gives the direction, south, and no start: from Chinese ground north of Carson, west of Reno, and on to Elko
      // on the side away from the American line
      'chinese-1953-may-carson': route('The Chinese take Carson and attack Elko, 28 – 29 May 1953', 'china',
        [[126.789, 38.0125], [126.7888, 38.0085], P.carson, [126.7929, 38.0044], P.elko]),
      // Hermes has the company come from the southeast and stop midway to Carson; the start is the main line of zones.mjs
      'americans-1953-may-elko': route('An American company clears Elko and is stopped before Carson, 29 May 1953', 'usa',
        [[126.800, 37.996], [126.7972, 37.9995], P.elko, [126.7929, 38.0031], [126.7922, 38.0036]]),
    },
    markers: {
      'carson-may': { lnglat: P.carson, icon: 'mountain', color: 'turkey', label: 'Carson', rank: 3,
        note: 'Falls in the night of 28 to 29 May 1953' },
      'elko-may': { lnglat: P.elko, icon: 'mountain', color: 'turkey', label: 'Elko', rank: 2,
        note: 'Won back on 29 May 1953, given up that evening' },
      'vegas-may': { lnglat: P.vegas, icon: 'mountain', color: 'turkey', label: 'Vegas', rank: 4,
        note: 'Fought for hand to hand, given up on 29 May 1953' },
      'reno-may': { lnglat: P.reno, icon: 'mountain', color: 'north-korea', label: 'Reno', rank: 1,
        note: 'Held by the Chinese since 26 March 1953' },
    } },
  { dir: '050-hill-812', title: 'Hill 812', date: '1 – 15 June 1953', when: '1953-06-01',
    bbox: [128.05, 38.23, 128.28, 38.41], battle: 'hill-812-june-1953',
    zones: ['north-korea-1952', 'south-korea-1953-05-30'],
    markers: {
      'hill-812': { lnglat: P.hill812, icon: 'mountain', color: 'north-korea', label: 'Hill 812',
        note: 'Attacked by the North Koreans from 1 June 1953' },
      'punchbowl-june': { lnglat: P.punchbowl, icon: 'map-pin', color: 'south-korea', label: 'the Punchbowl',
        image: 'punchbowl-valley' },
    } },
  { dir: '060-anchor-hill-falls', title: 'Anchor Hill Falls', date: 'June 1953', when: '1953-06-04',
    bbox: [128.22, 38.54, 128.44, 38.72], battle: 'anchor-hill-june-1953',
    zones: ['north-korea-1952', 'south-korea-1953-06-02'],
    markers: {
      'anchor-hill-june': { lnglat: P.anchor, icon: 'mountain', color: 'north-korea', label: 'Anchor Hill',
        note: 'Taken by the North Koreans, early June 1953' },
      'kosong-june': { lnglat: P.kosong, icon: 'house', color: 'north-korea', label: 'Kosong' },
    } },
  { dir: '070-the-terms-on-the-prisoners', title: 'The Terms on the Prisoners', date: '8 June 1953', when: '1953-06-08',
    bbox: [126.35, 37.45, 127.25, 38.1],
    zones: ['north-korea-1952', 'south-korea-1953-06-05'],
    markers: {
      'panmunjom-8-june': { lnglat: P.panmunjom, icon: 'scroll-text', color: 'demilitarized', label: 'Panmunjom',
        image: 'panmunjom-delegates-1953', note: 'The terms on the prisoners are signed, 8 June 1953' },
      'seoul-8-june': { lnglat: P.seoul, icon: 'landmark', color: 'south-korea', label: 'Seoul',
        note: 'President Rhee opposes the truce, June 1953' },
    } },
];

// The zones added by rule and the stages, each where its file is written
const read = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
const patches = read(`${PLAN}/zone-patches.yaml`), stages = [];
for (const line of read(`${PLAN}/stages.yaml`).split('\n')) {
  const m = line.match(/^([\w-]+): (\{.*\})\s*$/);
  if (m) stages.push({ id: m[1], ...JSON.parse(m[2]) });
}
const patched = id => {
  const at = patches.split('\n').findIndex(l => l.startsWith(`${id}:`));
  if (at < 0) return [];
  const rest = patches.split('\n').slice(at), next = rest.slice(1).findIndex(l => /^\S/.test(l));
  const m = rest.slice(0, next < 0 ? undefined : next + 1).join('\n').match(/"?zones"?:\s*(\[[^\]]*\]|(?:\n\s*- .*)+)/);
  if (!m) throw new Error(`zone-patches.yaml: no zones read for ${id}`);
  return m[1].match(/[a-z][\w-]*/g);
};
const zonesOf = (id, zones) => [...new Set([...zones, ...patched(id)])]
  .map(zone => stages.find(s => s.zone === zone && s.pages.includes(id))?.id ?? zone);

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const text = read(`${PLAN}/030-fighting-beside-the-talks/text.yaml`);
const planSources = id => {
  const rest = text.slice(text.indexOf(`\n  ${id}:\n`) + 1), next = rest.slice(1).search(/\n  [a-z][\w-]*:\n/);
  const m = (next < 0 ? rest : rest.slice(0, next + 1)).match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error(`no sources for ${id}`);
  return m[1].replace(/^ {6}/gm, '  ');
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => `${id}:\n  lnglat: ${list(m.lnglat)}\n  icon: ${m.icon}\n  color: ${m.color}\n` +
  (m.image ? `  image: ${m.image}\n` : '') + `  label: ${q(m.label)}\n` + (m.note ? `  note: ${q(m.note)}\n` : '') +
  (m.rank ? `  rank: ${m.rank}\n` : '');

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "Fighting beside the Talks"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir), id = p.dir.slice(4), file = path.join(dir, 'page.yaml');
  fs.mkdirSync(dir, { recursive: true });
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = read(file).match(/^sources:\n(?:  - .*\n)+/m);
  fs.writeFileSync(file, HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: ${list(p.bbox)}\n` +
    `zones: ${list(zonesOf(id, p.zones))}\nroutes: ${list(p.routes ?? [])}\nmarkers: ${list(Object.keys(p.markers))}\n` +
    (p.battle ? `battle: ${p.battle}\n` : '') + (kept ? kept[0] : 'sources:\n' + planSources(id)));
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + Object.entries(p.markers).map(([k, m]) => yamlMarker(k, m)).join(''));
  for (const [k, { coords, ...properties }] of Object.entries(p.routeFiles ?? {})) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', `${k}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id: k, ...properties }, geometry: { type: 'LineString', coordinates: coords } }) + '\n');
  }
}
console.log('section 030: wrote', pages.length, 'pages');
