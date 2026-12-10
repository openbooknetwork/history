// Writes the page files, routes and markers of section 020, verdun-the-right-bank. Run from the repo root:
//   node content/ww1-verdun-and-the-somme/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-verdun-and-the-somme/.plan/020-verdun-the-right-bank/{pages,map}.yaml.
// The phase pages of the right bank (011 to 013) are the battle implementor's: this script leaves them alone.
// Each place stands at the coordinates of its Wikipedia article (en, or fr where en gives none: Fort de Vaux).
// The Meuse marker stands on the river at Bras, north of Verdun, on the OpenStreetMap line of the river.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-verdun-and-the-somme';
const SEC = `${STORY}/pages/020-verdun-the-right-bank`;
const PLAN = `${STORY}/.plan/020-verdun-the-right-bank`;
const HEAD = '# Written by content/ww1-verdun-and-the-somme/.plans/pages020.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

const P = {
  verdun: [5.3876, 49.162], meuse: [5.3694, 49.1956], fortDouaumont: [5.4383, 49.2169],
  fortVaux: [5.47, 49.1999], brabant: [5.3119, 49.2736], ornes: [5.4725, 49.2536],
  souilly: [5.2872, 49.0286], fortSouville: [5.4389, 49.188], barLeDuc: [5.1603, 48.7719],
  douaumontVillage: [5.4322, 49.2208],
};

const route = (id, name, color, coords) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

// Verdun, the Meuse, Fort Douaumont, Fort Vaux and Souilly stand on pages of different `when` under one id each, so
// each has its label and no note. Fort Douaumont changes hands between its two pages, so it takes no family colour.
const pages = [
  { dir: '010-verdun-the-right-bank', id: 'verdun-the-right-bank',
    title: 'Verdun: the Right Bank', date: '21 February 1916', when: '1916-02-21',
    bbox: [5.15, 49.08, 5.75, 49.33], battle: 'verdun-the-right-bank-1916',
    zones: ['france-1915', 'germany-1915'],
    routes: [], routeFiles: {},
    markers: {
      'meuse': { lnglat: P.meuse, icon: 'waves', label: 'Meuse' },
      'verdun-1916': { lnglat: P.verdun, icon: 'landmark', color: 'france', label: 'Verdun', rank: 2 },
      'fort-douaumont-1916': { lnglat: P.fortDouaumont, icon: 'castle', label: 'Fort Douaumont', rank: 1 },
      'fort-vaux': { lnglat: P.fortVaux, icon: 'castle', color: 'france', label: 'Fort Vaux' },
      'brabant': { lnglat: P.brabant, icon: 'flag', color: 'france', label: 'Brabant',
        note: 'West end of the French lines, 21 February 1916' },
      'ornes-1916': { lnglat: P.ornes, icon: 'flag', color: 'france', label: 'Ornes',
        note: 'East end of the French lines, 21 February 1916' },
    } },
  { dir: '020-petain-takes-command', id: 'petain-takes-command',
    title: 'Pétain Takes Command', date: '25–26 February 1916', when: '1916-02-26',
    bbox: [5.15, 48.98, 5.65, 49.27],
    zones: ['france-1916-03', 'germany-1916-03'],
    routes: [], routeFiles: {},
    markers: {
      'verdun-1916': null,
      'souilly': { lnglat: P.souilly, icon: 'flag', color: 'france', label: 'Souilly',
        image: 'souilly-town-hall' },
      'fort-souville': { lnglat: P.fortSouville, icon: 'castle', color: 'france', label: 'Fort Souville',
        note: "Pétain's line of resistance starts here, late Feb 1916" },
      'fort-vaux': null,
      'fort-douaumont-1916': null,
    } },
  { dir: '030-the-sacred-way', id: 'the-sacred-way',
    title: 'The Sacred Way', date: '27–29 February 1916', when: '1916-02-27',
    bbox: [4.95, 48.72, 5.7, 49.3],
    zones: ['france-1916-03', 'germany-1916-03'],
    routes: ['voie-sacree-1916'],
    routeFiles: {
      // sourced stations (Voie_Sacrée.wiki: Bar-le-Duc, Souilly, Verdun; 72 km), the course not traced: the line
      // runs north from Bar-le-Duc up the line of today's D1916 to Souilly, then on to Verdun, in few points
      'voie-sacree-1916': route('voie-sacree-1916',
        'The road from Bar-le-Duc by Souilly to Verdun, later the Sacred Way, February 1916', 'france',
        [P.barLeDuc, [5.19, 48.83], [5.23, 48.9], [5.26, 48.96], P.souilly, [5.31, 49.08], [5.35, 49.13],
          P.verdun]),
    },
    markers: {
      'bar-le-duc-1916': { lnglat: P.barLeDuc, icon: 'train-front', color: 'france', label: 'Bar-le-Duc',
        note: 'The railhead where the road to Verdun starts, Feb 1916' },
      'souilly': null,
      'verdun-1916': null,
      'meuse': null,
      'douaumont-29-february': { lnglat: P.douaumontVillage, icon: 'shield', color: 'france',
        label: 'Douaumont village', note: 'Snow and the French 33rd stop the Germans, 29 Feb 1916' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${PLAN}/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no plan for ' + id);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

// A marker on two pages or more is defined once, in this section's block of the story's shared/markers.yaml; the
// rest stand in their page's markers.yaml.
const uses = {};
for (const p of pages) for (const id of Object.keys(p.markers)) uses[id] = (uses[id] || 0) + 1;
const shared = pages.flatMap(p => Object.entries(p.markers)).filter(([id, m]) => m && uses[id] > 1);
const SHARED = `${STORY}/shared/markers.yaml`;
const OPEN = '# --- 020 verdun-the-right-bank: written by content/ww1-verdun-and-the-somme/.plans/pages020.mjs ---\n';
const CLOSE = '# --- end 020 ---\n';
let all = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
const a = all.indexOf(OPEN);
if (a >= 0) all = all.slice(0, a) + all.slice(all.indexOf(CLOSE, a) + CLOSE.length);
fs.writeFileSync(SHARED, all + OPEN + shared.map(([id, m]) => yamlMarker(id, m)).join('') + CLOSE);

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + `title: ${q('Verdun: the Right Bank')}\n`);
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: ${list(p.bbox)}\n`;
  y += `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  y += 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(path.join(dir, 'page.yaml'), y);
  const own = Object.entries(p.markers).filter(([id, m]) => m && uses[id] === 1);
  const mf = path.join(dir, 'markers.yaml');
  if (own.length) fs.writeFileSync(mf, HEAD + own.map(([id, m]) => yamlMarker(id, m)).join(''));
  else fs.rmSync(mf, { force: true });
  const rd = path.join(dir, 'routes');
  fs.rmSync(rd, { recursive: true, force: true });
  if (Object.keys(p.routeFiles).length) {
    fs.mkdirSync(rd);
    for (const [id, f] of Object.entries(p.routeFiles)) fs.writeFileSync(path.join(rd, `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
console.log('wrote', pages.length, 'pages to', SEC);
