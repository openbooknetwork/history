// Writes the page files, routes and markers of section 100, the-end. Run from the repo root:
//   node content/ww1-south-1914-1918/.plans/pages100.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-south-1914-1918/.plan/100-the-end/{pages,map,text}.yaml. The stations of every
// route are the sources'; the roads between them are not, and the comment over each route says what the line follows.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-south-1914-1918';
const PLAN = `${STORY}/.plan/100-the-end`;
const SEC = `${STORY}/pages/100-the-end`;
const HEAD = `# Written by ${STORY}/.plans/pages100.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places. Belgrade, Niš, Vranje, Trento, Trieste and Vittorio are the zone generator's points (zones.mjs);
// Monte Grappa is the coordinate of its Wikipedia article (First Battle of Monte Grappa).
const P = {
  vranje: [21.90, 42.55], nis: [21.90, 43.32], belgrade: [20.46, 44.82],
  // Leskovac, in the valley of the Južna Morava between Vranje and Niš: no file read gives its coordinate
  leskovac: [21.95, 43.00],
  // on the Danube east of Belgrade, a point of the fetched river (.plan/ground/danube.geojson), apart from the city
  danube: [20.672, 44.744],
  grappa: [11.733, 45.85],
  // the island in the Piave below the Montello: a point of the fetched river (.plan/ground/piave.geojson) by
  // Cimadolmo; no file read gives its coordinate
  papadopoli: [12.35, 45.775],
  // the hill on the right bank of the Piave, south of the river's course in piave.geojson
  montello: [12.12, 45.81],
  vittorio: [12.30, 45.99],
  // Sacile, where Edmonds (ch. XXII) has the British cross the Livenza
  sacile: [12.50, 45.954],
  // the Tagliamento between Casarsa and Codroipo, the Tenth Army's sector south of Bonzicco (Edmonds, ch. XXIV)
  tagliamento: [12.90, 45.95],
  // the villa outside Padua: no file read gives its coordinate
  villaGiusti: [11.87, 45.37],
  trento: [11.12, 46.07], trieste: [13.77, 45.65],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-serbia-freed', id: 'serbia-freed',
    routes: ['serbian-first-army-1918'],
    routeFiles: {
      // north from Vranje down the Južna Morava by Leskovac to Niš, then down the Morava valley by Aleksinac and
      // Ćuprija towards the Danube and on to Belgrade; the four stations are Falls's, the valley road is no source's
      'serbian-first-army-1918': route('The Serbian First Army marches from Vranje by Niš to Belgrade, October 1918', 'serbia',
        [P.vranje, [21.93, 42.75], [21.96, 42.88], P.leskovac, [21.93, 43.15], P.nis, [21.70, 43.54], [21.50, 43.78],
          [21.37, 43.93], [21.20, 44.12], [21.05, 44.33], [20.85, 44.55], [20.62, 44.72], P.belgrade]),
    },
    markers: {
      'vranje-1918': { lnglat: P.vranje, icon: 'flag', color: 'serbia', label: 'Vranje',
        note: 'The Serbians meet the rear guards, 3 October 1918' },
      'nis-1918': { lnglat: P.nis, icon: 'flag', color: 'serbia', label: 'Niš', image: 'nis-1918', rank: 2,
        note: 'Serbian and French troops take the town, October 1918' },
      'belgrade-1918': { lnglat: P.belgrade, icon: 'flag', color: 'serbia', label: 'Belgrade', rank: 2,
        image: 'serbian-army-belgrade-1918',
        note: 'Serbian troops enter the capital, 1 November 1918' },
      // a reconstruction: Falls gives the crossing at no one place (map.yaml)
      danube: { lnglat: P.danube, icon: 'waves', label: 'the Danube', rank: 1,
        note: 'The Central Powers cross back, 25 October to 1 November 1918' },
    } },
  { dir: '020-vittorio-veneto', id: 'vittorio-veneto', battle: 'vittorio-veneto-1918',
    routes: ['tenth-army-1918', 'italian-eighth-army-1918'],
    routeFiles: {
      // from the Montello north-east across the Piave and up the plain to Vittorio
      'italian-eighth-army-1918': route('The Italian Eighth Army crosses the Piave and reaches Vittorio, 27–30 October 1918', 'italy',
        [P.montello, [12.17, 45.835], [12.21, 45.89], [12.26, 45.95], P.vittorio]),
      // from the island north-east over the plain to the Livenza at Sacile, then east by Pordenone to the
      // Tagliamento; the three stations are Edmonds's, the line between them is no source's
      'tenth-army-1918': route("The Earl of Cavan's Tenth Army goes from the Piave to the Tagliamento, 23 Oct – 4 Nov 1918", 'britain',
        [P.papadopoli, [12.40, 45.83], [12.46, 45.90], P.sacile, [12.66, 45.955], [12.80, 45.955], P.tagliamento]),
    },
    markers: {
      'grappa-1918': { lnglat: P.grappa, icon: 'mountain', color: 'italy', label: 'Monte Grappa', image: 'monte-grappa-1918',
        note: 'The Italian Fourth Army attacks, 24 October 1918' },
      papadopoli: { lnglat: P.papadopoli, icon: 'flag', color: 'britain', label: 'Papadopoli Island',
        note: 'British troops cross the Piave, night of 23/24 October 1918' },
      'vittorio-veneto': { lnglat: P.vittorio, icon: 'flag', color: 'italy', label: 'Vittorio', rank: 1,
        note: 'The Italian Eighth Army arrives, 30 October 1918' },
      tagliamento: { lnglat: P.tagliamento, icon: 'waves', color: 'italy', label: 'the Tagliamento',
        note: 'The Allies reach it 3 November and cross it 4 November 1918' },
    } },
  { dir: '030-villa-giusti', id: 'villa-giusti',
    routes: [],
    markers: {
      'villa-giusti': { lnglat: P.villaGiusti, icon: 'scroll-text', color: 'italy', label: 'Villa Giusti',
        image: 'villa-giusti-1918',
        note: 'Armistice signed 3 November, in force 4 November 1918' },
      'trento-1918': { lnglat: P.trento, icon: 'flag', color: 'italy', label: 'Trento', image: 'trento-november-1918',
        note: 'Italian armoured cars enter, afternoon of 3 November 1918' },
      trieste: { lnglat: P.trieste, icon: 'anchor', color: 'italy', label: 'Trieste',
        note: 'Italian troops reach the city, 3 November 1918' },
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The End, October – November 1918"\n');
for (const p of pages) {
  const pp = plan.find(x => x.id === p.id);
  const mp = mapPlan[p.id];
  const ids = Object.keys(p.markers);
  if (ids.join() !== pp.markers.join()) throw new Error(`${p.id}: markers differ from the plan`);
  const planRoutes = (mp.routes ?? []).map(r => r.id).sort().join();
  if (p.routes.flat().slice().sort().join() !== planRoutes) throw new Error(`${p.id}: routes differ from the plan`);
  for (const [id, m] of Object.entries(p.markers)) {
    if (m.label.length > 30 || (m.note ?? '').length > 60) throw new Error(`${id}: label or note too long`);
  }
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const when = pp.when instanceof Date ? pp.when.toISOString().slice(0, 10) : pp.when;
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\nwhen: ${when}\n` +
    `bbox: [${mp.bbox.join(', ')}]\nzones: ${list(mp.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(ids)}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + textOf(p.id).sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  if (p.routeFiles) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles)) {
      fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
    }
  }
}
console.log('section 100: wrote', pages.length, 'pages');
