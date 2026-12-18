// Writes the page files, routes and markers of section 070, autumn-1915. Run from the repo root:
//   node content/ww1-east-1914-1916/.plans/pages070.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-east-1914-1916/.plan/070-autumn-1915/{pages,map}.yaml. The section's one route is a
// reconstruction, as map.yaml says: the comment over it says what the line follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-east-1914-1916';
const SEC = `${STORY}/pages/070-autumn-1915`;
const HEAD = '# Written by content/ww1-east-1914-1916/.plans/pages070.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the zone generator's points (zones.mjs, T) where it has the place; else the place's point in
// OpenStreetMap (Nominatim), taken when the Wikipedia API refused the cartographer's requests.
const P = {
  lutsk: [25.33, 50.75], rovno: [26.25, 50.62], dubno: [25.73, 50.42], tarnopol: [25.59, 49.55],
  vilna: [25.28, 54.69], dvinsk: [26.53, 55.87], kovno: [23.90, 54.90], riga: [24.11, 56.95], pinsk: [26.10, 52.12],
  mogilev: [30.33, 53.90], petrograd: [30.31, 59.94],
  sventsiany: [26.163, 55.134], baranovichi: [26.018, 53.132], vilkomir: [24.760, 55.248], molodechno: [26.839, 54.307],
  // the Styr in Lutsk's old town, OpenStreetMap's course of the river: map.yaml puts the crossing at Lutsk
  styr: [25.315, 50.736],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const text = fs.readFileSync(`${STORY}/.plan/070-autumn-1915/text.yaml`, 'utf8');
const planSources = id => {
  const at = text.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page ' + id + ' in text.yaml');
  const rest = text.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z0-9-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources: (\[.*\])\n/);
  if (!m) throw new Error('no sources for ' + id);
  return JSON.parse(m[1]);
};

const pages = [
  { dir: '010-rovno', id: 'rovno',
    title: 'The Black-Yellow Offensive', date: '27 August – 15 October 1915', when: '1915-08-27',
    bbox: [23.3, 48.9, 27.6, 51.9], battle: 'rovno-1915',
    zones: ['russia-sep-1915', 'austria-hungary-1915', 'germany-1914', 'romania-1914', 'russia-occupied-1915',
      'central-powers-occupied-sep-1915'],
    routes: [], routeFiles: {},
    markers: {
      lutsk: { lnglat: P.lutsk, icon: 'castle', color: 'russia', label: 'Lutsk', rank: 2, image: 'lutsk-castle-1915',
        note: 'Falls 31 August 1915; Russian army retakes it 23 September' },
      rovno: { lnglat: P.rovno, icon: 'flag', color: 'russia', label: 'Rovno', rank: 1,
        note: 'The goal of the Austro-Hungarian attack, which fails, 1915' },
      styr: { lnglat: P.styr, icon: 'waves', color: 'russia', label: 'the Styr',
        note: "Brusilov's army falls back over the river, 31 August 1915" },
      // shared with the-front-at-the-end-of-1915, of another `when`: a label and no note
      dubno: { lnglat: P.dubno, icon: 'castle', color: 'austria-hungary', label: 'Dubno' },
      'tarnopol-1915': { lnglat: P.tarnopol, icon: 'shield', color: 'russia', label: 'Tarnopol' },
    } },
  { dir: '020-vilna-and-dvinsk', id: 'vilna-and-dvinsk',
    title: 'Vilna and Dvinsk', date: '29 August – November 1915', when: '1915-08-29',
    bbox: [22.8, 53.6, 28.8, 56.7], battle: 'vilna-dvinsk-1915',
    zones: ['russia-sep-1915', 'germany-1914', 'central-powers-occupied-sep-1915'],
    routes: ['german-cavalry-vilna-1915'],
    routeFiles: {
      // reconstruction (map.yaml): from Kovno, where the break-through north-east of the town was planned (070.11),
      // to Vilkomir, east through the lake country to Sventsiany, taken on the 13th, and south-east to Molodechno,
      // which stands for the railway the cavalry reached by the 14th; the towns are Ludendorff's, the roads no
      // source's, so the line runs straight between them
      'german-cavalry-vilna-1915': route('The German cavalry rides from Kovno by Sventsiany to Molodechno, 9–14 September 1915',
        'germany', [P.kovno, [24.30, 55.10], P.vilkomir, [25.40, 55.22], P.sventsiany, [26.50, 54.75], P.molodechno]),
    },
    markers: {
      vilna: { lnglat: P.vilna, icon: 'castle', color: 'germany', label: 'Vilna', rank: 2, image: 'vilna-1915',
        note: 'Given up by the Russian Tenth Army, September 1915' },
      sventsiany: { lnglat: P.sventsiany, icon: 'flag', color: 'germany', label: 'Sventsiany', rank: 1,
        note: 'German cavalry breaks through the gap, 13 September 1915' },
      // shared with the-front-at-the-end-of-1915, of another `when`: a label and no note
      dvinsk: { lnglat: P.dvinsk, icon: 'shield', color: 'russia', label: 'Dvinsk', rank: 1 },
    } },
  { dir: '030-the-tsar-takes-command', id: 'the-tsar-takes-command',
    title: 'The Tsar Takes Command', date: '5 September 1915', when: '1915-09-05',
    bbox: [24.0, 52.8, 33.0, 60.3],
    zones: ['russia-sep-1915', 'austria-hungary-1915', 'germany-1914', 'romania-1914', 'russia-occupied-1915',
      'central-powers-occupied-sep-1915'],
    routes: [], routeFiles: {},
    markers: {
      'mogilev-1915': { lnglat: P.mogilev, icon: 'crown', color: 'russia', label: 'Mogilev',
        note: 'Stavka, where the tsar commands from 5 September 1915' },
      petrograd: { lnglat: P.petrograd, icon: 'landmark', color: 'russia', label: 'Petrograd',
        note: 'The capital the tsar leaves to his ministers, 1915' },
    } },
  { dir: '040-the-front-at-the-end-of-1915', id: 'the-front-at-the-end-of-1915',
    title: 'The Front at the End of 1915', date: 'December 1915', when: '1915-12',
    bbox: [20.8, 48.9, 30.8, 57.6],
    zones: ['russia-1915', 'austria-hungary-1915', 'germany-1914', 'romania-1914', 'russia-occupied-1915',
      'central-powers-occupied-1915'],
    routes: [], routeFiles: {},
    markers: {
      'riga-1915': { lnglat: P.riga, icon: 'shield', color: 'russia', label: 'Riga',
        note: 'Russian bridgehead at the north end of the line, 1915' },
      dvinsk: { lnglat: P.dvinsk, icon: 'shield', color: 'russia', label: 'Dvinsk', rank: 1 },
      'baranovichi-1915': { lnglat: P.baranovichi, icon: 'flag', color: 'germany', label: 'Baranovichi',
        note: 'The line runs near the town, winter 1915' },
      pinsk: { lnglat: P.pinsk, icon: 'flag', color: 'germany', label: 'Pinsk' },
      dubno: { lnglat: P.dubno, icon: 'castle', color: 'austria-hungary', label: 'Dubno' },
      'tarnopol-1915': { lnglat: P.tarnopol, icon: 'shield', color: 'russia', label: 'Tarnopol' },
      'kovno-1915': { lnglat: P.kovno, icon: 'landmark', color: 'germany', label: 'Kovno',
        note: 'Seat of Ober Ost from October 1915' },
    } },
];

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

// A marker is defined once in the story. One that two pages of the section show goes into the story's
// shared/markers.yaml, which other sections write too: a rerun replaces only this section's entries there and keeps
// every other one. The rest stay in each page's own markers.yaml.
const count = {};
for (const p of pages) for (const id of Object.keys(p.markers)) count[id] = (count[id] || 0) + 1;
const shared = {};
for (const p of pages) for (const [id, m] of Object.entries(p.markers)) if (count[id] > 1) shared[id] = m;
const SHARED = `${STORY}/shared/markers.yaml`;
// Line by line: each entry of this section is written again where it stands, its line and the indented ones under it,
// and one not yet in the file at its end; every other line stays as it is, comments too. So the file reads the same
// whatever order the generators run in.
const old = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
const out = [];
const done = new Set();
let ours = false;
for (const line of old.replace(/\n$/, '').split('\n')) {
  if (/^[^\s#]/.test(line)) {
    const id = line.slice(0, line.indexOf(':')).replace(/['"]/g, '');
    ours = id in shared;
    if (ours && !done.has(id)) { out.push(yamlMarker(id, shared[id]).replace(/\n$/, '')); done.add(id); }
  } else if (!/^\s/.test(line)) ours = false;
  if (!ours) out.push(line);
}
let body = out.join('\n').replace(/\n*$/, '\n');
if (!body.trim()) body = '# The markers more than one page shows, each defined once.\n';
fs.mkdirSync(path.dirname(SHARED), { recursive: true });
fs.writeFileSync(SHARED, body + Object.entries(shared).filter(([id]) => !done.has(id))
  .map(([id, m]) => yamlMarker(id, m)).join(''));

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Autumn 1915"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).filter(([id]) => count[id] === 1).map(([id, m]) => yamlMarker(id, m)).join(''));
  if (Object.keys(p.routeFiles).length) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles)) {
      fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
    }
  }
}
console.log('section 070: wrote', pages.length, 'pages');
