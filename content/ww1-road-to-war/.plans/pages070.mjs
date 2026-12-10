// Writes the page files, routes and markers of section 070, the-last-week. Run from the repo root:
//   node content/ww1-road-to-war/.plans/pages070.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-road-to-war/.plan/070-the-last-week/{pages,map,battles,text}.yaml. The zones are
// the map keeper's (zones.mjs); this script lists them as map.yaml gives them and draws none. No route is drawn
// (map.yaml: no source read gives the stations of a march) and the section has no battle. The capitals that pages of
// different `when` share (st-petersburg-1914, belgrade-1914, vienna-1914, london-1914, berlin-1914, paris-1914) stand
// in shared/markers.yaml with a label and no note, in the block of this section, which this script writes again.
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';

const STORY = 'content/ww1-road-to-war';
const PLAN = `${STORY}/.plan/070-the-last-week`;
const SEC = `${STORY}/pages/070-the-last-week`;
const HEAD = '# Written by content/ww1-road-to-war/.plans/pages070.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the coordinates map.yaml gives for each marker, from the town's article.
const P = {
  stPetersburg: [30.31, 59.94], belgrade: [20.46, 44.82], semlin: [20.41, 44.84], kragujevac: [20.91, 44.01],
  vienna: [16.37, 48.21], london: [-0.13, 51.51], berlin: [13.40, 52.52], nis: [21.90, 43.32],
  peterhof: [29.91, 59.88], paris: [2.35, 48.86], toul: [5.89, 48.68], verdun: [5.38, 49.16],
  luxembourg: [6.13, 49.61], brussels: [4.35, 50.85], constantinople: [28.98, 41.01], rome: [12.50, 41.90],
  gemmenich: [5.99, 50.74], liege: [5.57, 50.63],
};

// Shared by pages of different `when`: a label and no note (pages.md, Zones and markers from page to page).
const SHARED = {
  'st-petersburg-1914': { lnglat: P.stPetersburg, icon: 'landmark', color: 'russia', label: 'St Petersburg', rank: 1 },
  'belgrade-1914': { lnglat: P.belgrade, icon: 'landmark', color: 'serbia', label: 'Belgrade', rank: 1 },
  'vienna-1914': { lnglat: P.vienna, icon: 'landmark', color: 'austria-hungary', label: 'Vienna', rank: 1 },
  'london-1914': { lnglat: P.london, icon: 'landmark', color: 'britain', label: 'London', rank: 1 },
  'berlin-1914': { lnglat: P.berlin, icon: 'landmark', color: 'germany', label: 'Berlin', rank: 1 },
  'paris-1914': { lnglat: P.paris, icon: 'landmark', color: 'france', label: 'Paris', rank: 1 },
};

// A page's `bbox` stands for map.yaml's where the map auditor moved the frame. The zones are map.yaml's alone: the
// maps check (story/maps.py) wants a page's zones as its plan gives them, so a zone a screen shows bare goes to the
// plan's map.yaml, not here.

const pages = [
  { dir: '010-serbia-answers', id: 'serbia-answers',
    markers: {
      'st-petersburg-1914': 'shared',
      'belgrade-1914': 'shared',
      'semlin-1914': { lnglat: P.semlin, icon: 'train-front', color: 'austria-hungary', label: 'Zemun', rank: 2,
        note: 'Giesl crosses here from Belgrade, 6:40 p.m., 25 July 1914' },
      'kragujevac-1914': { lnglat: P.kragujevac, icon: 'flag', color: 'serbia', label: 'Kragujevac',
        note: 'Serbian government moves here from Belgrade, 25 July 1914' },
      'vienna-1914': 'shared',
    } },
  { dir: '020-war-on-serbia', id: 'war-on-serbia',
    markers: {
      'london-1914': 'shared',
      'berlin-1914': 'shared',
      'vienna-1914': 'shared',
      'belgrade-shelled-1914': { lnglat: P.belgrade, icon: 'flame', color: 'serbia', label: 'Belgrade',
        note: 'Shelled from across the river, night of 28–29 July 1914' },
      'nis-1914': { lnglat: P.nis, icon: 'scroll-text', color: 'serbia', label: 'Niš',
        note: "Vienna's declaration of war arrives, 28 July 1914" },
    } },
  { dir: '030-russia-mobilises', id: 'russia-mobilises',
    markers: {
      'berlin-1914': 'shared',
      'vienna-1914': 'shared',
      'st-petersburg-1914': 'shared',
      'peterhof-1914': { lnglat: P.peterhof, icon: 'scroll-text', color: 'russia', label: 'Peterhof', rank: 2,
        note: 'Nicholas II orders general mobilisation, 30 July 1914' },
      'belgrade-1914': 'shared',
    } },
  // The legend covered Paris at map.yaml's west edge of -2: the frame opens at -6.
  { dir: '040-ultimatums', id: 'ultimatums', bbox: [-6.0, 45.0, 32.0, 61.0],
    markers: {
      'berlin-1914': 'shared',
      'st-petersburg-1914': 'shared',
      'paris-1914': 'shared',
      'toul-1914': { lnglat: P.toul, icon: 'shield', color: 'france', label: 'Toul',
        note: "Germany's secret orders: demand it as a pledge, 31 July 1914" },
      'verdun-1914': { lnglat: P.verdun, icon: 'shield', color: 'france', label: 'Verdun',
        note: 'A pledge Germany meant to ask of France, 31 July 1914' },
    } },
  { dir: '050-luxembourg', id: 'luxembourg',
    markers: {
      'luxembourg-1914': { lnglat: P.luxembourg, icon: 'flag', color: 'luxembourg', label: 'Luxembourg', rank: 2,
        note: 'German troops take control of the country, 2 August 1914' },
      'brussels-demand-1914': { lnglat: P.brussels, icon: 'scroll-text', color: 'belgium', label: 'Brussels',
        image: 'belgian-note-1914', note: 'German note demands passage, 7 p.m., 2 August 1914' },
      'constantinople-1914': { lnglat: P.constantinople, icon: 'scroll-text', color: 'ottoman', label: 'Istanbul',
        note: 'Secret German–Ottoman alliance, dated 2 August 1914' },
      'rome-1914': { lnglat: P.rome, icon: 'scroll-text', color: 'italy', label: 'Rome',
        note: 'Italy tells Berlin it will stay neutral, by 1 August 1914' },
      'berlin-1914': 'shared',
    } },
  { dir: '060-war-on-france', id: 'war-on-france',
    markers: {
      'berlin-1914': 'shared',
      'paris-1914': 'shared',
      'brussels-refusal-1914': { lnglat: P.brussels, icon: 'scroll-text', color: 'belgium', label: 'Brussels',
        note: 'Belgium refuses passage, 7 a.m., 3 August 1914' },
      'london-1914': 'shared',
    } },
  { dir: '070-britain-at-war', id: 'britain-at-war',
    markers: {
      'london-1914': 'shared',
      'berlin-1914': 'shared',
      'gemmenich-1914': { lnglat: P.gemmenich, icon: 'flag', color: 'belgium', label: 'Gemmenich', rank: 2,
        note: 'First report of German troops in Belgium, 4 August 1914' },
      'liege-1914': { lnglat: P.liege, icon: 'shield', color: 'belgium', label: 'Liège',
        note: 'Fortress Germany must seize early, August 1914' },
    } },
];

const read = f => yamlLoad(fs.readFileSync(`${PLAN}/${f}`, 'utf8'));
const planPages = Object.fromEntries(read('pages.yaml').map(p => [p.id, p]));
const map = read('map.yaml');
const text = read('text.yaml');

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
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

if (pages.length !== Object.keys(planPages).length) throw new Error('pages differ in count from pages.yaml');
fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Last Week"\n');
for (const p of pages) {
  const plan = planPages[p.id], m = map[p.id];
  if (!plan || !m) throw new Error(`${p.id}: not in the plan`);
  const order = Object.keys(p.markers);
  if (order.join() !== plan.markers.join()) throw new Error(`${p.id}: markers differ from pages.yaml`);
  for (const id of order) if (!(id in m.markers)) throw new Error(`${p.id}: ${id} not in map.yaml`);
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(plan.title)}\ndate: ${q(plan.date)}\nwhen: ${plan.when instanceof Date ? plan.when.toISOString().slice(0, 10) : plan.when}\n` +
    `bbox: [${(p.bbox ?? m.bbox).join(', ')}]\nzones: ${list(m.zones)}\nroutes: []\nmarkers: ${list(order)}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + (text.pages?.[p.id]?.sources?.map(s => `  - ${q(s)}\n`).join('')
    ?? (() => { throw new Error('no sources for ' + p.id); })());
  fs.writeFileSync(file, y);
  const own = Object.entries(p.markers).filter(([, v]) => v !== 'shared');
  const mfile = path.join(dir, 'markers.yaml');
  if (own.length) fs.writeFileSync(mfile, HEAD + own.map(([id, v]) => yamlMarker(id, v)).join(''));
}

// The section's block of shared/markers.yaml, between its two comment lines.
const SHARED_FILE = `${STORY}/shared/markers.yaml`;
const open = '# --- section 070, written by content/ww1-road-to-war/.plans/pages070.mjs: change it there ---\n';
const close = '# --- end of section 070 ---\n';
const block = open + Object.entries(SHARED).map(([id, v]) => yamlMarker(id, v)).join('') + close;
let shared = fs.existsSync(SHARED_FILE) ? fs.readFileSync(SHARED_FILE, 'utf8') : '';
const a = shared.indexOf(open), b = shared.indexOf(close);
shared = a >= 0 && b > a ? shared.slice(0, a) + block + shared.slice(b + close.length) : shared + block;
fs.writeFileSync(SHARED_FILE, shared);
console.log('section 070: wrote', pages.length, 'pages');
