// Writes the page files, routes and markers of section 030, the-alamo. Run from the repo root:
//   node content/texas-revolution/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/texas-revolution/.plan/030-the-alamo/{pages,map}.yaml. The sources give each route's
// stations and no road: the comment over each route says what the line between them follows.
// The phase pages of the Alamo are the battle implementor's: 060 is left free for their include folder.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/texas-revolution/pages/030-the-alamo';
const HEAD = '# Written by content/texas-revolution/.plans/pages030.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the towns as the zone generator's points (zones.mjs, T); the buildings of Béxar by their present sites.
const P = {
  bexar: [-98.49, 29.42], goliad: [-97.39, 28.67], gonzales: [-97.45, 29.50], sanFelipe: [-96.10, 29.80],
  washington: [-96.15, 30.33], refugio: [-97.27, 28.31], sanPatricio: [-97.772, 27.958], saltillo: [-101.00, 25.42],
  monclova: [-101.42, 26.91], sanJuanBautista: [-100.37, 28.31], matamoros: [-97.50, 25.88],
  // the Alamo church and San Fernando, today's buildings on the old sites
  alamo: [-98.4861, 29.4259], sanFernando: [-98.4938, 29.4245],
  // the north wall ran across the north end of the plaza, about 140 m north of the church; the palisade closed the
  // gap between the church and the low barrack on the south (030.39, 030.43). Neither is measured in a source.
  northWall: [-98.4864, 29.4271], palisade: [-98.4866, 29.4257],
  // reconstruction: Urrea puts the ambush at the crossing of Agua Dulce, ten leagues from San Patricio (030.28);
  // the point is on the creek south-west of San Patricio, on the road to Matamoros
  aguaDulce: [-97.93, 27.75],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-a-divided-texas', id: 'a-divided-texas',
    bbox: [-99.3, 25.6, -95.5, 30.3], zones: ['mexico-1821', 'texas-1835'],
    routes: ['johnson-grant-1835-goliad', 'bowie-1836-alamo', 'houston-1836-refugio'],
    routeFiles: {
      // down the San Antonio River road from Béxar to Goliad
      'johnson-grant-1835-goliad': route('Frank W. Johnson and James Grant take the volunteers from Béxar to Goliad, December 1835', 'texas',
        [P.bexar, [-98.20, 29.15], [-97.85, 28.90], P.goliad]),
      // the same road back up, beside the way down
      'bowie-1836-alamo': route('James Bowie rides from Goliad to the Alamo, January 1836', 'texas',
        [P.goliad, [-97.85, 28.90], [-98.20, 29.15], P.bexar], { offset: 5 }),
      // only the two towns are given: straight south
      'houston-1836-refugio': route('Sam Houston rides from Goliad to Refugio, January 1836', 'texas',
        [P.goliad, [-97.32, 28.50], P.refugio]),
    },
    markers: {
      'san-felipe-council': { lnglat: P.sanFelipe, icon: 'landmark', color: 'texas', label: 'San Felipe',
        note: 'Governor Henry Smith and the council break, January 1836' },
      'alamo-neill': { lnglat: P.alamo, icon: 'castle', color: 'texas', label: 'the Alamo',
        image: 'james-bowie-alamo', note: 'Under 100 men stay with James C. Neill, January 1836' },
      'goliad-fannin-quarters': { lnglat: P.goliad, icon: 'flag', color: 'texas', label: 'Goliad',
        note: 'James W. Fannin gathers about 400 men, early February 1836' },
      refugio: { lnglat: P.refugio, icon: 'flag', color: 'texas', label: 'Refugio',
        note: 'Sam Houston talks volunteers out of the plan, January 1836' },
      matamoros: { lnglat: P.matamoros, icon: 'target', color: 'mexico', label: 'Matamoros',
        note: 'The goal of the Texian volunteers, winter 1835–36' },
    } },
  { dir: '020-santa-anna-marches-north', id: 'santa-anna-marches-north',
    bbox: [-102.0, 25.0, -96.8, 30.0], zones: ['mexico-1821', 'texas-1835'],
    routes: [['santa-anna-1836-north', 'urrea-1836-matamoros']],
    routeFiles: {
      // north from Saltillo to Monclova, on north-east to the Rio Grande at San Juan Bautista, then the vanguard's
      // road north-east across the brush country to Béxar; the towns are Martínez Caro's and Rives's
      'santa-anna-1836-north': route('Antonio López de Santa Anna marches from Saltillo by Monclova to Béxar, January – February 1836', 'mexico',
        [P.saltillo, [-101.10, 26.00], [-101.30, 26.50], P.monclova, [-101.00, 27.50], [-100.60, 28.00],
          P.sanJuanBautista, [-99.90, 28.60], [-99.40, 28.90], [-98.90, 29.20], P.bexar]),
      // Urrea gives Saltillo and Matamoros; between them the line runs by Monterrey and down the San Juan valley to
      // the Rio Grande, no source's road
      'urrea-1836-matamoros': route('José de Urrea marches from Saltillo to Matamoros, February 1836', 'mexico',
        [P.saltillo, [-100.31, 25.67], [-99.60, 25.90], [-98.80, 26.10], [-98.20, 26.00], P.matamoros]),
    },
    markers: {
      'saltillo-1836': { lnglat: P.saltillo, icon: 'tent', color: 'mexico', label: 'Saltillo',
        note: 'Santa Anna reviews his army, January 1836' },
      monclova: { lnglat: P.monclova, icon: 'flag', color: 'mexico', label: 'Monclova',
        note: "Martín Perfecto de Cos's men join, early February 1836" },
      'presidio-del-rio-grande': { lnglat: P.sanJuanBautista, icon: 'castle', color: 'mexico', label: 'San Juan Bautista',
        note: 'Santa Anna reaches the Rio Grande, 12 February 1836' },
      'matamoros-urrea': { lnglat: P.matamoros, icon: 'flag', color: 'mexico', label: 'Matamoros',
        image: 'jose-urrea-portrait', note: 'José de Urrea crosses the Rio Grande, 17 February 1836' },
    } },
  { dir: '030-the-siege-begins', id: 'the-siege-begins',
    bbox: [-98.4985, 29.4205, -98.4805, 29.4300], zones: ['texas-1835'],
    routes: [], routeFiles: {},
    markers: {
      'san-fernando-church': { lnglat: P.sanFernando, icon: 'church', color: 'mexico', label: 'the church of San Fernando',
        image: 'san-fernando-church-bexar', note: 'Santa Anna raises a red flag of no quarter, 23 February 1836', rank: 1 },
      'alamo-church': { lnglat: P.alamo, icon: 'castle', color: 'texas', label: 'the Alamo',
        image: 'alamo-church-1840s', note: 'The garrison shuts itself in, 23 February 1836', rank: 2 },
    } },
  { dir: '040-while-the-alamo-holds', id: 'while-the-alamo-holds',
    bbox: [-99.0, 27.4, -95.6, 30.6], zones: ['mexico-1821', 'republic-of-texas-1836'],
    routes: ['urrea-1836-coast', 'gonzales-men-1836'],
    routeFiles: {
      // north from Matamoros across the brush country, inland of Baffin Bay, to San Patricio, then back south-west
      // ten leagues to the crossing of Agua Dulce; the stations are Urrea's diary's
      'urrea-1836-coast': route('José de Urrea marches from Matamoros to San Patricio and Agua Dulce Creek, February – March 1836', 'mexico',
        [P.matamoros, [-97.70, 26.30], [-97.90, 26.90], [-97.95, 27.30], [-97.72, 27.60], [-97.72, 27.90],
          P.sanPatricio, [-97.85, 27.88], P.aguaDulce]),
      // only the two towns are given: west along the old road from Gonzales to Béxar
      'gonzales-men-1836': route('Men from Gonzales ride into the Alamo, 1 March 1836', 'texas',
        [P.gonzales, [-97.80, 29.55], [-98.15, 29.50], P.bexar]),
    },
    markers: {
      'goliad-fannin': { lnglat: P.goliad, icon: 'flag', color: 'texas', label: 'Goliad',
        note: "James W. Fannin's relief turns back, late February 1836" },
      'san-patricio-1836': { lnglat: P.sanPatricio, icon: 'swords', color: 'mexico', label: 'San Patricio',
        note: 'José de Urrea surprises the Texians, 27 February 1836' },
      'agua-dulce': { lnglat: P.aguaDulce, icon: 'swords', color: 'mexico', label: 'Agua Dulce Creek',
        note: "José de Urrea's dragoons kill James Grant, 2 March 1836" },
      'washington-on-the-brazos': { lnglat: P.washington, icon: 'scroll', color: 'texas', label: 'Washington-on-the-Brazos',
        image: 'washington-on-the-brazos-hall', note: 'Texas declares its independence, 2 March 1836' },
      'alamo-holds': { lnglat: P.alamo, icon: 'castle', color: 'texas', label: 'the Alamo',
        note: 'Men from Gonzales ride in, 1 March 1836' },
    } },
  { dir: '050-the-assault', id: 'the-assault', battle: 'alamo-1836',
    bbox: [-98.4890, 29.4235, -98.4835, 29.4280], zones: ['republic-of-texas-1836'],
    routes: [], routeFiles: {},
    markers: {
      'north-wall': { lnglat: P.northWall, icon: 'brick-wall', color: 'texas', label: 'the north wall',
        note: "Goal of Francisco Duque's column, 6 March 1836" },
      palisade: { lnglat: P.palisade, icon: 'fence', color: 'texas', label: 'the palisade',
        note: "Goal of Juan Morales's column, 6 March 1836" },
    } },
  { dir: '070-the-dead-and-the-living', id: 'the-dead-and-the-living',
    bbox: [-98.7, 29.2, -97.2, 29.75], zones: ['republic-of-texas-1836'],
    routes: ['dickinson-1836-gonzales'],
    routeFiles: {
      // only the two towns are given: east along the old road from Béxar to Gonzales
      'dickinson-1836-gonzales': route('Susanna Dickinson and Joe carry the news from Béxar to Gonzales, March 1836', 'texas',
        [P.bexar, [-98.15, 29.50], [-97.80, 29.55], P.gonzales]),
    },
    markers: {
      'alamo-fallen': { lnglat: P.alamo, icon: 'skull', color: 'mexico', label: 'the Alamo',
        note: 'The garrison dies to a man, 6 March 1836' },
    } },
];

// Title, date and when are the plan's (pages.yaml); the sources are the plan's too (text.yaml, each page's `sources`).
const planDir = 'content/texas-revolution/.plan/030-the-alamo';
const pagesPlan = fs.readFileSync(path.join(planDir, 'pages.yaml'), 'utf8');
const planField = (id, key) => {
  const at = pagesPlan.indexOf(`- id: ${id}\n`);
  if (at < 0) throw new Error('no plan for ' + id);
  const m = pagesPlan.slice(at).match(new RegExp(`\\n  ${key}: (.*)\\n`));
  const v = m[1].trim();
  return v.startsWith('"') ? JSON.parse(v) : v;
};
const text = fs.readFileSync(path.join(planDir, 'text.yaml'), 'utf8');
const planSources = id => {
  const at = text.indexOf(`\n  ${id}:\n`);
  const rest = text.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Alamo"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(planField(p.id, 'title'))}\ndate: ${q(planField(p.id, 'date'))}\n` +
    `when: ${planField(p.id, 'when')}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  const ids = Object.keys(p.routeFiles);
  if (ids.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const id of ids) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(p.routeFiles[id]) + '\n');
  }
}
console.log('section 030: wrote', pages.length, 'pages');
