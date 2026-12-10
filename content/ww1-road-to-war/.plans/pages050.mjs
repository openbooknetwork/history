// Writes the page files and markers of section 050, the-armies-and-the-plans. Run from the repo root:
//   node content/ww1-road-to-war/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-road-to-war/.plan/050-the-armies-and-the-plans/{pages,map,text}.yaml. The zones are
// the map keeper's (zones.mjs); this script lists them as map.yaml gives them and draws none. The section has no
// route and no battle (map.yaml, battles.yaml). Four markers that pages of different `when` share,
// st-petersburg-early-1914, berlin-early-1914, warsaw and belgrade-early-1914, stand in shared/markers.yaml with a
// label and no note, in the block of this section, which this script writes again.
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';

const STORY = 'content/ww1-road-to-war';
const PLAN = `${STORY}/.plan/050-the-armies-and-the-plans`;
const SEC = `${STORY}/pages/050-the-armies-and-the-plans`;
const HEAD = '# Written by content/ww1-road-to-war/.plans/pages050.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: each town's article.
const P = {
  constantinople: [28.97, 41.01], stPetersburg: [30.316, 59.939], berlin: [13.405, 52.52], warsaw: [21.012, 52.23],
  belgrade: [20.457, 44.817], paris: [2.352, 48.857], liege: [5.571, 50.633], metz: [6.176, 49.12],
  london: [-0.128, 51.507], kiel: [10.135, 54.323],
  // the Bosporus north of the city, clear of the Istanbul icon (map.yaml, why)
  bosporus: [29.06, 41.13],
  // a region: the icon stands near Lviv (then Lemberg), its chief town (map.yaml, why)
  galicia: [24.03, 49.84],
};

// Shared by pages of different `when`: a label and no note (pages.md, Zones and markers from page to page).
const SHARED = {
  'st-petersburg-early-1914': { lnglat: P.stPetersburg, icon: 'landmark', color: 'russia', label: 'St Petersburg' },
  'berlin-early-1914': { lnglat: P.berlin, icon: 'landmark', color: 'germany', label: 'Berlin' },
  // reconstruction: stands for Russian Poland and its new railways (050.19), which no source names a town of
  'warsaw': { lnglat: P.warsaw, icon: 'train-front', color: 'russia', label: 'Warsaw' },
  'belgrade-early-1914': { lnglat: P.belgrade, icon: 'landmark', color: 'serbia', label: 'Belgrade' },
};

const pages = [
  { dir: '010-liman-von-sanders', id: 'liman-von-sanders',
    // south edge lowered from map.yaml's 38.5: on a laptop the Istanbul note ran under the credit box (audit, review 1)
    bbox: [11, 37, 32, 60.5],
    markers: {
      'constantinople-early-1914': { lnglat: P.constantinople, icon: 'landmark', color: 'ottoman', label: 'Istanbul',
        image: 'liman-von-sanders-portrait', note: 'Liman arrives to command the First Army Corps, 14 Dec 1913',
        rank: 2 },
      'the-straits': { lnglat: P.bosporus, icon: 'anchor', color: 'ottoman', label: 'the Straits',
        note: 'Russia fears a German hand on the Straits, Dec 1913' },
      'st-petersburg-early-1914': 'shared',
      'berlin-early-1914': 'shared',
    } },
  { dir: '020-the-armies-of-1914', id: 'the-armies-of-1914',
    markers: {
      'berlin-early-1914': 'shared',
      'paris-early-1914': { lnglat: P.paris, icon: 'landmark', color: 'france', label: 'Paris',
        image: 'french-three-year-law-1913', note: 'The law for three years of service, 1913' },
      'st-petersburg-early-1914': 'shared',
      'warsaw': 'shared',
    } },
  { dir: '030-the-german-plan', id: 'the-german-plan',
    markers: {
      'berlin-early-1914': 'shared',
      'liege': { lnglat: P.liege, icon: 'castle', color: 'belgium', label: 'Liège', image: 'liege-forts-1914',
        note: 'German plan, 1914: take its forts in the first days', rank: 2 },
    } },
  { dir: '040-the-other-plans', id: 'the-other-plans',
    // west edge moved from map.yaml's 1: on a laptop Metz stood at the legend's edge, its label over Bavaria
    // (audit, review 3)
    bbox: [-3, 42.5, 32, 60.5],
    markers: {
      // Metz was German from 1871: the marker takes the family of the state that holds it
      'metz-early-1914': { lnglat: P.metz, icon: 'map-pin', color: 'germany', label: 'Metz',
        image: 'plan-xvii-map', note: 'Plan XVII: attack either side of Metz–Thionville, 1914', rank: 2 },
      'st-petersburg-early-1914': 'shared',
      'warsaw': 'shared',
      'galicia': { lnglat: P.galicia, icon: 'map-pin', color: 'austria-hungary', label: 'Galicia',
        note: "Russia's planned attack on Austria-Hungary, 1914" },
      'belgrade-early-1914': 'shared',
    } },
  { dir: '050-spring-1914', id: 'spring-1914',
    // west edge moved from map.yaml's -3: on a laptop London stood under the legend (audit, review 1)
    bbox: [-9, 43, 32, 61],
    markers: {
      'london': { lnglat: P.london, icon: 'landmark', color: 'britain', label: 'London',
        note: 'Naval talks with Russia; Grey denies them, spring 1914' },
      'berlin-early-1914': 'shared',
      'st-petersburg-early-1914': 'shared',
      'belgrade-early-1914': 'shared',
      'kiel': { lnglat: P.kiel, icon: 'ship', color: 'germany', label: 'Kiel',
        image: 'kiel-1914-british-fleet', note: 'A British fleet visits the German navy, June 1914' },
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

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Armies and the Plans"\n');
for (const p of pages) {
  const plan = planPages[p.id], m = map[p.id];
  const order = Object.keys(p.markers);
  if (order.join() !== plan.markers.join()) throw new Error(`${p.id}: markers differ from pages.yaml`);
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const when = plan.when instanceof Date ? plan.when.toISOString().slice(0, 7) : plan.when;
  let y = HEAD + `title: ${q(plan.title)}\ndate: ${q(plan.date)}\nwhen: ${when}\n` +
    `bbox: [${(p.bbox ?? m.bbox).join(', ')}]\nzones: ${list(m.zones)}\nroutes: []\nmarkers: ${list(order)}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  const src = text.pages?.[p.id]?.sources;
  if (!kept && !src) throw new Error('no sources for ' + p.id);
  y += kept ? kept[0] : 'sources:\n' + src.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  const own = Object.entries(p.markers).filter(([, v]) => v !== 'shared');
  if (own.length) fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + own.map(([id, v]) => yamlMarker(id, v)).join(''));
}

// The section's block of shared/markers.yaml, between its two comment lines.
const SHARED_FILE = `${STORY}/shared/markers.yaml`;
const open = '# --- section 050: written by content/ww1-road-to-war/.plans/pages050.mjs, change it there ---\n';
const close = '# --- end of section 050 ---\n';
const block = open + Object.entries(SHARED).map(([id, v]) => yamlMarker(id, v)).join('') + close;
let shared = fs.existsSync(SHARED_FILE) ? fs.readFileSync(SHARED_FILE, 'utf8') : '';
const a = shared.indexOf(open), b = shared.indexOf(close);
shared = a >= 0 && b > a ? shared.slice(0, a) + block + shared.slice(b + close.length) : shared + block;
fs.writeFileSync(SHARED_FILE, shared);
console.log('section 050: wrote', pages.length, 'pages');
