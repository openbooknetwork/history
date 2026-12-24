// Writes the page files, routes and markers of section 010, the-winter-front. Run from the repo root:
//   node content/ww1-east-1917-1918/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-east-1917-1918/.plan/010-the-winter-front/{pages,map,battles,text}.yaml. Titles,
// dates, frames, zones, notes, ranks and sources come from the plan; the zones are the map keeper's (zones.mjs).
// Three markers stand on pages of different `when`, riga, minsk and mogilev: a label and no note, in the block of
// this section in shared/markers.yaml, which this script writes again.
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';

const STORY = 'content/ww1-east-1917-1918';
const PLAN = `${STORY}/.plan/010-the-winter-front`;
const SEC = `${STORY}/pages/010-the-winter-front`;
const HEAD = `# Written by ${STORY}/.plans/pages010.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places: the coordinates of each place's English Wikipedia article, or the Latvian one for Lake Babīte, Babīte and
// Machine-Gun Hill (Ložmetējkalns), fetched 24 December 2026 and rounded to 0.001.
const P = {
  riga: [24.106, 56.949], pskov: [28.333, 57.817], minsk: [27.559, 53.901], mogilev: [30.35, 53.917],
  kamenets: [26.583, 48.683], iasi: [27.589, 47.162], mitau: [23.714, 56.648], dvinsk: [26.536, 55.875],
  petrograd: [30.309, 59.938], czernowitz: [25.933, 48.3], lemberg: [24.032, 49.843],
  lakeBabite: [23.75, 56.923], babite: [23.945, 56.956], hill: [23.664, 56.853],
  // a reconstruction (map.yaml): on the water, east of Sulina [29.653, 45.159] at the mouth of the Danube
  blackSea: [30.2, 45.0],
  // the bog has an article without coordinates: the point lies between the museum of the battles at Mangaļi
  // [23.702, 56.830] and the west edge of the bog Cenas tīrelis [23.79, 56.85], both of OpenStreetMap
  bog: [23.745, 56.835],
};

const route = (name, color, coords) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

// Shared by pages of different `when`: a label and no note.
const SHARED = {
  riga: { lnglat: P.riga, icon: 'shield', color: 'russia', label: 'Riga' },
  minsk: { lnglat: P.minsk, icon: 'flag', color: 'russia', label: 'Minsk' },
  mogilev: { lnglat: P.mogilev, icon: 'landmark', color: 'russia', label: 'Mogilev' },
};

const pages = [
  { dir: '010-the-front-in-january', id: 'the-front-in-january', routeFiles: {},
    markers: {
      riga: 'shared',
      pskov: { lnglat: P.pskov, icon: 'flag', color: 'russia' },
      minsk: 'shared',
      mogilev: 'shared',
      'kamenets-podolsk': { lnglat: P.kamenets, icon: 'flag', color: 'russia' },
      iasi: { lnglat: P.iasi, icon: 'flag', color: 'romania' },
      'black-sea': { lnglat: P.blackSea, icon: 'waves' },
    } },
  { dir: '020-the-christmas-battles', id: 'the-christmas-battles',
    routeFiles: {
      // a reconstruction (map.yaml): from Babīte round the east end of its lake into the bog, on to its southern
      // part, where the line was broken, and north to the hill; no source gives the way
      'latvian-riflemen-tirelis-1917': route(
        'The Latvian riflemen attack over the Tīrelis bog and take Machine-Gun Hill, 5 – 7 January 1917', 'russia',
        [P.babite, [23.90, 56.905], [23.82, 56.86], P.bog, [23.70, 56.815], [23.665, 56.825], P.hill]),
      // a reconstruction (map.yaml): north from Mitau, east of the river Aa, to the bog; no source gives the roads
      'german-counter-attack-tirelis-1917': route(
        'The German counter-attack from Mitau over the Tīrelis bog, 22 – 25 January 1917', 'germany',
        [P.mitau, [23.745, 56.70], [23.76, 56.77], P.bog]),
    },
    markers: {
      riga: 'shared',
      mitau: { lnglat: P.mitau, icon: 'flag', color: 'germany' },
      'lake-babite': { lnglat: P.lakeBabite, icon: 'waves' },
      'tirelis-bog': { lnglat: P.bog, icon: 'map-pin', color: 'russia' },
      'machine-gun-hill': { lnglat: P.hill, icon: 'mountain', color: 'russia' },
    } },
  { dir: '030-order-no-1', id: 'order-no-1', routeFiles: {},
    markers: {
      'petrograd-order-1': { lnglat: P.petrograd, icon: 'landmark', color: 'russia' },
      'pskov-abdication': { lnglat: P.pskov, icon: 'crown', color: 'russia' },
      mogilev: 'shared',
      riga: 'shared',
      dvinsk: { lnglat: P.dvinsk, icon: 'shield', color: 'russia' },
      minsk: 'shared',
    } },
  { dir: '040-kerensky-calls-for-an-attack', id: 'kerensky-calls-for-an-attack', routeFiles: {},
    markers: {
      petrograd: { lnglat: P.petrograd, icon: 'landmark', color: 'russia' },
      'kamenets-podolsk-may': { lnglat: P.kamenets, icon: 'user', color: 'russia' },
      // these two notes are not the plan's, which name no army and no side: a note tells who it means by itself
      czernowitz: { lnglat: P.czernowitz, icon: 'flag', color: 'russia',
        note: 'The Russian Eighth Army raises a storm battalion, June 1917' },
      'mogilev-brusilov': { lnglat: P.mogilev, icon: 'user', color: 'russia' },
      lemberg: { lnglat: P.lemberg, icon: 'flag', color: 'austria-hungary',
        note: 'Goal of the main Russian attack planned for summer 1917' },
    } },
];

const read = f => yamlLoad(fs.readFileSync(path.join(PLAN, f), 'utf8'));
const day = d => d instanceof Date ? d.toISOString().slice(0, 10) : d;
const planPages = Object.fromEntries(read('pages.yaml').map(p => [p.id, p]));
const map = read('map.yaml');
const text = read('text.yaml');
const battles = Object.fromEntries(read('battles.yaml').map(b => [b.page, b.id]));
const list = a => '[' + a.join(', ') + ']';

const yamlMarker = (id, m) => {
  if (m.label.length > 30) throw new Error(`${id}: label over 30 characters`);
  if (m.note && m.note.length > 60) throw new Error(`${id}: note over 60 characters (${m.note.length})`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Winter Front"\n');
for (const p of pages) {
  const plan = planPages[p.id], m = map[p.id], words = text.pages[p.id];
  const order = Object.keys(p.markers), routes = Object.keys(p.routeFiles);
  if (order.join() !== plan.markers.join()) throw new Error(`${p.id}: markers differ from pages.yaml`);
  if (routes.join() !== (m.routes ?? []).map(r => r.id).join()) throw new Error(`${p.id}: routes differ from map.yaml`);
  const images = Object.fromEntries((words.images ?? []).filter(i => i.on?.startsWith('marker '))
    .map(i => [i.on.slice('marker '.length), i.name]));
  for (const [id, name] of Object.entries(images)) if (SHARED[id]) SHARED[id].image = name;
  const own = Object.entries(p.markers).filter(([, v]) => v !== 'shared').map(([id, v]) => {
    const { name, note, rank } = m.markers[id];
    return [id, { ...v, label: name, note: v.note ?? note, rank, image: images[id] }];
  });
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const when = plan.until ? `{ from: ${day(plan.when)}, to: ${day(plan.until)} }` : day(plan.when);
  let y = HEAD + `title: ${q(plan.title)}\ndate: ${q(plan.date)}\nwhen: ${when}\n` +
    `bbox: ${list(m.bbox)}\nzones: ${list(m.zones)}\nroutes: ${list(routes)}\nmarkers: ${list(order)}\n`;
  if (battles[p.id]) y += `battle: ${battles[p.id]}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + words.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + own.map(([id, v]) => yamlMarker(id, v)).join(''));
  if (routes.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'),
      JSON.stringify({ ...f, properties: { id, ...f.properties } }) + '\n');
  }
}

// The section's block of shared/markers.yaml, between its two comment lines.
const SHARED_FILE = `${STORY}/shared/markers.yaml`;
const open = `# --- section 010: written by ${STORY}/.plans/pages010.mjs, change it there ---\n`;
const close = '# --- end of section 010 ---\n';
const block = open + Object.entries(SHARED).map(([id, v]) => yamlMarker(id, v)).join('') + close;
const shared = fs.existsSync(SHARED_FILE) ? fs.readFileSync(SHARED_FILE, 'utf8') : '';
const a = shared.indexOf(open), b = shared.indexOf(close);
fs.writeFileSync(SHARED_FILE, a >= 0 && b > a ? shared.slice(0, a) + block + shared.slice(b + close.length) : shared + block);
console.log('section 010: wrote', pages.length, 'pages');
