// Writes the page files, routes and markers of section 080, the-armistice. Run from the repo root:
//   node content/ww1-west-1918/.plans/pages080.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1918/.plan/080-the-armistice/{pages,map,text}.yaml. The one route, the Kaiser's
// road to the Dutch border, is a reconstruction: the sources give its two ends and no road, so it runs straight.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const PLAN = 'content/ww1-west-1918/.plan/080-the-armistice';
const SEC = 'content/ww1-west-1918/pages/080-the-armistice';
const HEAD = '# Written by content/ww1-west-1918/.plans/pages080.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates map.yaml gives each marker.
const P = {
  spa: [5.86, 50.49], reichstag: [13.38, 52.52], meuse: [5.19, 49.49],
  schillig: [8.05, 53.70], wilhelmshaven: [8.13, 53.52], kiel: [10.13, 54.32], hamburg: [9.99, 53.55],
  barricourt: [5.03, 49.45], buzancy: [4.95, 49.43], dun: [5.18, 49.38], sedan: [4.94, 49.70],
  valenciennes: [3.52, 50.36], montHouy: [3.54, 50.34],
  ors: [3.63, 50.10], landrecies: [3.69, 50.13], mormal: [3.75, 50.20], leQuesnoy: [3.64, 50.25], guise: [3.63, 49.90],
  // the forest's east, by Rethondes: the sources give the forest and the siding, not its place
  rethondes: [2.91, 49.43],
  // the frontier by Eysden (Eijsden), where Gallus's image caption has the Kaiser received
  eysden: [5.70, 50.77],
  mons: [3.95, 50.45], koblenz: [7.60, 50.36],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// One id on two pages of different `when`: a label and no note (agents/pages.md). A marker of two pages is defined
// once, in the story's shared/markers.yaml, in this section's block there.
const meuse = { lnglat: P.meuse, icon: 'waves', label: 'Meuse', shared: true };
const SHARED = 'content/ww1-west-1918/shared/markers.yaml';

const pages = [
  { dir: '010-ludendorff-goes', id: 'ludendorff-goes',
    zones: ['germany-1918', 'german-held-1918-10-25'], routes: [],
    markers: {
      'spa-groener': { lnglat: P.spa, icon: 'landmark', color: 'germany', label: 'Spa', image: 'spa-hotel-britannique',
        note: 'Wilhelm Groener replaces Erich Ludendorff, 26 October 1918' },
      'reichstag-reforms': { lnglat: P.reichstag, icon: 'landmark', color: 'germany', label: 'Reichstag',
        note: 'The government answers to it from 28 October 1918' },
      meuse,
    } },
  { dir: '020-the-fleet-refuses', id: 'the-fleet-refuses',
    zones: ['germany-1918', 'german-held-1918-10-25'], routes: [],
    markers: {
      'schillig-roads': { lnglat: P.schillig, icon: 'anchor', color: 'germany', label: 'Schillig Roads', rank: 2,
        note: 'Crews refuse to sail for a last battle, 29–31 Oct 1918' },
      wilhelmshaven: { lnglat: P.wilhelmshaven, icon: 'anchor', color: 'germany', label: 'Wilhelmshaven',
        note: 'The mutiny begins off the naval base, 29 October 1918' },
      kiel: { lnglat: P.kiel, icon: 'flag', color: 'germany', label: 'Kiel', rank: 2,
        image: 'kiel-sailors-november-1918',
        note: 'The sailors hold the port by the evening of 4 Nov 1918' },
      hamburg: { lnglat: P.hamburg, icon: 'flag', color: 'germany', label: 'Hamburg',
        note: 'Falls to the revolutionaries, 6 November 1918' },
    } },
  { dir: '030-over-the-meuse', id: 'over-the-meuse',
    zones: ['germany-1918', 'german-held-1918-11-06'], routes: [],
    markers: {
      'barricourt-heights': { lnglat: P.barricourt, icon: 'mountain', color: 'usa', label: 'Barricourt Heights', rank: 2,
        note: 'The American First Army takes them, 1 November 1918' },
      buzancy: { lnglat: P.buzancy, icon: 'flag', color: 'usa', label: 'Buzancy',
        note: 'Taken by the American 80th Division, 2 November 1918' },
      // at Dun-sur-Meuse, the place the claims name for a crossing (080.22)
      'meuse-crossing': { lnglat: P.dun, icon: 'waves', color: 'usa', label: 'Meuse', image: 'meuse-crossing-1918',
        note: 'The Americans cross the river from 4 November 1918' },
      // no day in the note: the 6th or the 9th by the accounts (080.23)
      sedan: { lnglat: P.sedan, icon: 'flag', color: 'france', label: 'Sedan',
        note: 'The French reach it in the last days, November 1918' },
      'valenciennes-1918-11': { lnglat: P.valenciennes, icon: 'flag', color: 'canada', label: 'Valenciennes', rank: 2,
        note: 'Taken with the Canadian Corps, early November 1918' },
      'mont-houy': { lnglat: P.montHouy, icon: 'mountain', color: 'canada', label: 'Mont Houy',
        note: 'The Canadians help take the height, 1 November 1918' },
    } },
  { dir: '040-the-sambre', id: 'the-sambre', battle: 'sambre-1918',
    zones: ['german-held-1918-11-06'], routes: [],
    markers: {
      ors: { lnglat: P.ors, icon: 'flag', color: 'britain', label: 'Ors',
        note: 'Wilfred Owen is killed at the canal, 4 November 1918' },
      landrecies: { lnglat: P.landrecies, icon: 'flag', color: 'britain', label: 'Landrecies',
        note: 'The 25th Division crosses and takes it, 4 November 1918' },
      'foret-de-mormal': { lnglat: P.mormal, icon: 'trees', color: 'britain', label: 'Forest of Mormal',
        note: 'The Third Army pushes into it, 4 November 1918' },
      'le-quesnoy': { lnglat: P.leQuesnoy, icon: 'castle', color: 'new-zealand', label: 'Le Quesnoy', rank: 2,
        note: 'New Zealanders climb its ramparts, 4 November 1918' },
      guise: { lnglat: P.guise, icon: 'flag', color: 'france', label: 'Guise',
        note: 'The French First Army enters, 5 November 1918' },
    } },
  { dir: '050-the-carriage', id: 'the-carriage',
    zones: ['germany-1918', 'german-held-1918-11-06'], routes: ['wilhelm-ii-1918-exile'],
    routeFiles: {
      // only the two ends are given (080.3, 080.39): straight from Spa to the frontier by Eysden
      'wilhelm-ii-1918-exile': route('Wilhelm II leaves Spa for the Netherlands, 10 November 1918', 'germany',
        [P.spa, [5.78, 50.63], P.eysden]),
    },
    markers: {
      'compiegne-terms': { lnglat: P.rethondes, icon: 'train-front', color: 'france', label: 'Forest of Compiègne',
        image: 'foch-train-compiegne',
        note: 'The German delegation is given the terms, 8 Nov 1918' },
      'spa-kaiser': { lnglat: P.spa, icon: 'landmark', color: 'germany', label: 'Spa', rank: 2,
        note: 'Wilhelm II leaves for the Netherlands, 10 November 1918' },
      netherlands: { lnglat: P.eysden, icon: 'flag', color: 'netherlands', label: 'the Netherlands',
        note: 'Wilhelm II crosses into exile, 10 November 1918' },
      'reichstag-republic': { lnglat: P.reichstag, icon: 'landmark', color: 'germany', label: 'Reichstag',
        image: 'scheidemann-balcony',
        note: 'Philipp Scheidemann proclaims a republic, 9 Nov 1918' },
    } },
  { dir: '060-eleven-oclock', id: 'eleven-oclock',
    zones: ['germany-1918', 'german-held-1918-11-11'], routes: [],
    markers: {
      'compiegne-signing': { lnglat: P.rethondes, icon: 'train-front', color: 'france', label: 'Forest of Compiègne',
        image: 'armistice-signatories',
        note: 'The armistice is signed about 5 a.m., 11 November 1918' },
      mons: { lnglat: P.mons, icon: 'flag', color: 'canada', label: 'Mons', image: 'canadians-in-mons',
        note: 'The Canadians are in the town at eleven, 11 Nov 1918' },
      meuse,
      // at Koblenz, one of the three bridgeheads of the terms (080.41)
      rhine: { lnglat: P.koblenz, icon: 'waves', label: 'Rhine',
        note: 'The terms have the Germans leave its left bank, 11 Nov' },
    } },
];

const plan = yaml.load(fs.readFileSync(path.join(PLAN, 'pages.yaml'), 'utf8'));
const mapPlan = yaml.load(fs.readFileSync(path.join(PLAN, 'map.yaml'), 'utf8'));
const text = yaml.load(fs.readFileSync(path.join(PLAN, 'text.yaml'), 'utf8'));
const textOf = id => text[id] ?? text.pages?.[id];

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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Armistice"\n');
for (const p of pages) {
  const pp = plan.find(x => x.id === p.id);
  const mp = mapPlan[p.id];
  const ids = Object.keys(p.markers);
  if (ids.join() !== pp.markers.join()) throw new Error(`${p.id}: markers differ from the plan`);
  for (const [id, m] of Object.entries(p.markers)) {
    if (m.label.length > 30 || (m.note ?? '').length > 60) throw new Error(`${id}: label or note too long`);
  }
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\nwhen: ${pp.when instanceof Date ? pp.when.toISOString().slice(0, 10) : pp.when}\n` +
    `bbox: [${mp.bbox.join(', ')}]\nzones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(ids)}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + textOf(p.id).sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).filter(([, m]) => !m.shared).map(([id, m]) => yamlMarker(id, m)).join(''));
  if (p.routeFiles) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles)) {
      fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
    }
  }
}
// This section's block of shared/markers.yaml, written in place: the other sections' blocks stay as they are.
{
  const shared = {};
  for (const p of pages) for (const [id, m] of Object.entries(p.markers)) if (m.shared) shared[id] = m;
  const block = '# --- 080 the-armistice ---\n' +
    Object.entries(shared).map(([id, m]) => yamlMarker(id, m)).join('') + '# --- end 080 ---\n';
  let s = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
  const re = /# --- 080 the-armistice ---\n[\s\S]*?# --- end 080 ---\n/;
  s = re.test(s) ? s.replace(re, block) : s + (s && !s.endsWith('\n') ? '\n' : '') + block;
  fs.writeFileSync(SHARED, s);
}
console.log('section 080: wrote', pages.length, 'pages');
