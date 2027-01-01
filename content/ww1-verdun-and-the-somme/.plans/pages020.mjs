// Writes the page files, routes and markers of section 020, verdun-the-right-bank. Run from the repo root:
//   node content/ww1-verdun-and-the-somme/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-verdun-and-the-somme/.plan/020-verdun-the-right-bank/{pages,map}.yaml. The three
// phase pages of verdun-right-bank-1916 (011 to 013) are the battle implementor's, and this script leaves them alone.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-verdun-and-the-somme/pages/020-verdun-the-right-bank';
const HEAD = '# Written by content/ww1-verdun-and-the-somme/.plans/pages020.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their articles; the plan's map.yaml gives each to two decimals.
const P = {
  verdun: [5.384, 49.160],
  brabant: [5.334, 49.272],
  samogneux: [5.350, 49.253],
  caures: [5.400, 49.270],       // the wood's middle, south-east of Flabas
  herbebois: [5.450, 49.260],    // the wood's middle, west of Ornes
  ornes: [5.475, 49.249],
  souilly: [5.283, 49.028],
  fortDouaumont: [5.438, 49.217],
  douaumont: [5.430, 49.212],    // the village, west of the fort
  barLeDuc: [5.160, 48.772],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const JANKOWSKI = 'Paul Jankowski, "Verdun: the endless battle", The Historian (Historical Association), Summer 2016';

const pages = [
  { dir: '010-verdun-21-february', id: 'verdun-21-february',
    title: 'Verdun, 21 February', date: 'Morning, 21 February 1916', when: '1916-02-21',
    bbox: [5.20, 49.10, 5.62, 49.34], battle: 'verdun-right-bank-1916',
    zones: ['german-1915', 'france-1915'],
    routes: [], routeFiles: {},
    markers: {
      verdun: { lnglat: P.verdun, icon: 'landmark', color: 'french', label: 'Verdun' },
      brabant: { lnglat: P.brabant, icon: 'house', color: 'french', label: 'Brabant',
        note: 'West end of the French lines, 21 February 1916' },
      samogneux: { lnglat: P.samogneux, icon: 'house', color: 'french', label: 'Samogneux',
        note: 'Village behind the French front, 21 February 1916' },
      'caures-line': { lnglat: P.caures, icon: 'trees', color: 'french', label: 'Bois des Caures', rank: 2,
        image: 'bois-des-caures-chasseurs',
        note: "Driant's chasseurs hold the wood, 21 February 1916" },
      'bois-de-l-herbebois': { lnglat: P.herbebois, icon: 'trees', color: 'french', label: "Bois de l'Herbebois",
        note: 'Wood in the French front line, 21 February 1916' },
      ornes: { lnglat: P.ornes, icon: 'house', color: 'french', label: 'Ornes',
        note: 'East end of the French lines, 21 February 1916' },
    },
    sources: [JANKOWSKI, 'Wikipedia, "Battle of Verdun"', 'Wikipedia, "Émile Driant"', 'Wikipedia, "Fort Douaumont"'] },
  { dir: '020-petain-takes-command', id: 'petain-takes-command',
    title: 'Pétain Takes Command', date: 'Night of 25–26 February 1916', when: '1916-02-26',
    bbox: [5.12, 48.98, 5.62, 49.30],
    zones: ['german-1916-02-25', 'france-1916-02-25'],
    routes: [], routeFiles: {},
    markers: {
      verdun: { lnglat: P.verdun, icon: 'landmark', color: 'french', label: 'Verdun' },
      'souilly-headquarters': { lnglat: P.souilly, icon: 'flag', color: 'french', label: 'Souilly', rank: 2,
        image: 'souilly-town-hall',
        note: "Pétain's headquarters, night of 25–26 February 1916" },
      'douaumont-lost': { lnglat: P.fortDouaumont, icon: 'castle', color: 'german', label: 'Fort Douaumont',
        note: 'Lost on 25 February; Pétain forbids more attacks on it' },
    },
    sources: [JANKOWSKI, 'Wikipedia, "Battle of Verdun"', 'Wikipedia, "Joseph Joffre"', 'Wikipedia, "Philippe Pétain"',
      'Wikipedia, "Fort Douaumont"'] },
  { dir: '030-the-sacred-way', id: 'the-sacred-way',
    title: 'The Sacred Way', date: '27–29 February 1916', when: '1916-02-27',
    bbox: [5.00, 48.70, 5.66, 49.32],
    zones: ['german-1916-02-25', 'france-1916-02-25'],
    routes: ['voie-sacree-1916'],
    routeFiles: {
      // reconstruction: the ends (Bar-le-Duc, Verdun) and Souilly are sourced; between them the line follows the
      // road of today, the D1916, by Naives-Rosières, Chaumont-sur-Aire, Issoncourt, Heippes, Souilly, Lemmes and
      // Regret, about 72 km as the Voie Sacrée article gives it
      'voie-sacree-1916': route('The Voie Sacrée, from Bar-le-Duc by Souilly to Verdun, February 1916', 'french',
        [P.barLeDuc, [5.195, 48.792], [5.215, 48.815], [5.240, 48.865], [5.256, 48.925], [5.280, 48.966],
          [5.282, 48.995], P.souilly, [5.300, 49.072], [5.330, 49.110], [5.356, 49.135], P.verdun]),
    },
    markers: {
      verdun: { lnglat: P.verdun, icon: 'landmark', color: 'french', label: 'Verdun' },
      'bar-le-duc-railhead': { lnglat: P.barLeDuc, icon: 'train-front', color: 'french', label: 'Bar-le-Duc',
        image: 'bar-le-duc-railhead-1916',
        note: 'Railhead of the Sacred Way to Verdun, February 1916' },
      'souilly-rotation': { lnglat: P.souilly, icon: 'repeat', color: 'french', label: 'Souilly',
        note: 'Pétain turns divisions through the line, from February 1916' },
      'douaumont-29-february': { lnglat: P.douaumont, icon: 'shield', color: 'french', label: 'Douaumont',
        note: 'The German advance is held here, 29 February 1916' },
    },
    sources: [JANKOWSKI, 'Wikipedia, "Battle of Verdun"', 'Wikipedia, "Voie Sacrée"',
      'Musée de l\'Armée, "The hyperbattle of Verdun, eighth episode: the Voie sacrée"', 'Wikipedia, "Philippe Pétain"'] },
];

// The ids that pages of different dates show: each has a label and no note, and is written to shared/markers.yaml.
const SHARED = ['verdun'];
const SHARED_FILE = 'content/ww1-verdun-and-the-somme/shared/markers.yaml';
const BEGIN = '# --- section 020: written by .plans/pages020.mjs; change them there ---\n';
const END = '# --- end of section 020 ---\n';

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

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Verdun: the Right Bank"\n');
const shared = {};
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\n`;
  if (p.routes.length) y += `routes: ${list(p.routes)}\n`;
  y += `markers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + p.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  // Markers are one list for the story: an id that several pages show goes into shared/markers.yaml, once.
  const own = Object.entries(p.markers).filter(([id]) => !SHARED.includes(id));
  for (const [id, m] of Object.entries(p.markers)) if (SHARED.includes(id)) shared[id] = m;
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + own.map(([id, m]) => yamlMarker(id, m)).join(''));
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
// Replace this section's block of the shared markers, and keep every other line of the file.
const head0 = '# Markers that pages of different dates switch on by id. lnglat is [longitude, latitude].\n';
let text = fs.existsSync(SHARED_FILE) ? fs.readFileSync(SHARED_FILE, 'utf8') : head0;
const a = text.indexOf(BEGIN), b = text.indexOf(END);
if (a >= 0 && b > a) text = text.slice(0, a) + text.slice(b + END.length);
if (!text.endsWith('\n')) text += '\n';
text += BEGIN + Object.entries(shared).map(([id, m]) => yamlMarker(id, m)).join('') + END;
fs.writeFileSync(SHARED_FILE, text);
console.log('section 020: wrote', pages.length, 'pages');
