// Writes the page files, routes and markers of section 050, the-runaway-scrape. Run from the repo root:
//   node content/texas-revolution/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/texas-revolution/.plan/050-the-runaway-scrape/{pages,map}.yaml. The comment over each
// route says what the line follows; the basis of each stays in map.yaml. The section has no battle, so the page
// numbers run on without gaps.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/texas-revolution';
const SEC = `${STORY}/pages/050-the-runaway-scrape`;
const HEAD = '# Written by content/texas-revolution/.plans/pages050.mjs. Change it there and run it again.\n';
const plan = fs.readFileSync(`${STORY}/.plan/050-the-runaway-scrape/text.yaml`, 'utf8');
const q = s => JSON.stringify(s);

// Places: the town of today that names.yaml gives, and for the crossings and farms of 1836 the site as the
// Handbook of Texas places it.
const P = {
  bexar: [-98.49, 29.42], gonzales: [-97.45, 29.50],
  // Burnam's Crossing on the Colorado below today's La Grange; Beason's at today's Columbus
  burnams: [-96.83, 29.85], beasons: [-96.54, 29.70],
  // Ramírez y Sesma's camp: on the west bank two miles above the Texians (Barker)
  sesma: [-96.57, 29.725],
  sanFelipe: [-96.10, 29.80], millCreek: [-96.10, 29.92],
  // Groce's landing on the Brazos near today's Hempstead; the army lay in the bottom across from it
  groces: [-96.06, 30.06], groceBottom: [-96.09, 30.05], donohos: [-96.03, 30.09],
  washington: [-96.16, 30.33], harrisburg: [-95.29, 29.72], oppositeHarrisburg: [-95.30, 29.735],
  // Thompson's Ferry on the Brazos by Fort Bend, today's Richmond
  thompsons: [-95.76, 29.58],
  // McCurley's on Spring Creek; Roberts's place, the fork of the road, near today's Tomball
  mccurleys: [-95.82, 30.04], roberts: [-95.62, 30.06],
  // New Washington on Morgan's Point
  newWashington: [-94.995, 29.675], anahuac: [-94.69, 29.765], galveston: [-94.80, 29.31],
  // Robbins's Ferry, where the road from the Brazos to Nacogdoches crossed the Trinity
  robbins: [-95.83, 31.08], nacogdoches: [-94.66, 31.60], sanAugustine: [-94.11, 31.53],
  // where the road from San Augustine reached the Sabine (Gaines Ferry)
  sabine: [-93.74, 31.45],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// The road east from Gonzales to the Colorado at Beason's
const GONZALES_COLORADO = [P.gonzales, [-97.15, 29.62], [-96.85, 29.70], [-96.62, 29.71], P.beasons];
// The Atascosito road from the Colorado at Beason's to San Felipe on the Brazos
const COLORADO_SAN_FELIPE = [P.beasons, [-96.35, 29.77], [-96.20, 29.79], P.sanFelipe];

const pages = [
  { dir: '010-on-the-colorado', id: 'on-the-colorado',
    title: 'On the Colorado', date: '11 – 26 March 1836', when: '1836-03-19',
    bbox: [-98.8, 28.9, -95.9, 30.3],
    zones: ['republic-of-texas-1836', 'mexico-1821'],
    routes: ['sesma-1836-to-the-colorado', 'houston-1836-gonzales-to-the-colorado'],
    routeFiles: {
      // the road from Béxar east to Gonzales, then on toward San Felipe to the west bank above Beason's
      'sesma-1836-to-the-colorado': route('Ramírez y Sesma marches from Béxar by Gonzales to the Colorado, March 1836',
        'mexico', [P.bexar, [-98.25, 29.46], [-97.95, 29.49], [-97.70, 29.50], P.gonzales, [-97.15, 29.63],
          [-96.85, 29.72], P.sesma]),
      // north-east from Gonzales to Burnam's Crossing, then down the east bank of the Colorado to Beason's
      'houston-1836-gonzales-to-the-colorado': route('Houston retreats from Gonzales to the Colorado, 13 – 20 March 1836',
        'texas', [P.gonzales, [-97.25, 29.66], [-97.02, 29.79], P.burnams, [-96.74, 29.82], [-96.64, 29.77],
          [-96.58, 29.73], P.beasons]),
    },
    markers: {
      'burned-gonzales': { lnglat: P.gonzales, icon: 'flame', color: 'texas', label: 'Gonzales', rank: 2,
        image: 'susanna-dickinson', note: "Burned as Houston's army leaves, night of 13 March 1836" },
      'burnams-crossing': { lnglat: P.burnams, icon: 'waves', color: 'texas', label: "Burnam's Crossing",
        note: "Houston's army crosses the Colorado, 17 March 1836" },
      'beasons-crossing': { lnglat: P.beasons, icon: 'tent', color: 'texas', label: "Beason's Crossing", rank: 2,
        image: 'colorado-at-columbus', note: "Houston's camp on the Colorado, 19 or 20 to 26 March 1836" },
      'sesma-on-the-colorado': { lnglat: P.sesma, icon: 'tent', color: 'mexico', label: "Ramírez y Sesma's camp",
        note: 'Mexican camp across the river, from 21 or 22 March 1836' },
    } },
  { dir: '020-the-runaway-scrape', id: 'the-runaway-scrape',
    title: 'The Runaway Scrape', date: 'March – April 1836', when: '1836-03-20',
    bbox: [-97.8, 28.8, -93.3, 31.9],
    zones: ['republic-of-texas-1836', 'mexico-1821', 'united-states-1821'],
    routes: ['settlers-1836-flight-east'],
    routeFiles: {
      // the army's road to the Brazos, up the Brazos to Groce's, north-east to the Trinity at Robbins's Ferry,
      // and the road by Nacogdoches and San Augustine to the Sabine
      'settlers-1836-flight-east': route('Texian settlers flee east from Gonzales toward the Sabine, March – April 1836',
        'texas', [...GONZALES_COLORADO, ...COLORADO_SAN_FELIPE.slice(1), [-96.09, 29.93], P.groceBottom,
          [-96.02, 30.35], [-95.95, 30.70], P.robbins, [-95.40, 31.30], [-95.00, 31.50], P.nacogdoches,
          [-94.40, 31.57], P.sanAugustine, [-93.92, 31.49], P.sabine]),
    },
    markers: {
      'gonzales-ruins': { lnglat: P.gonzales, icon: 'flame', color: 'mexico', label: 'Gonzales',
        note: 'Ramírez y Sesma finds only burned ruins, March 1836' },
      'trinity-crossing': { lnglat: P.robbins, icon: 'waves', color: 'texas', label: "Robbins's Ferry",
        note: 'Fleeing families cross the Trinity, April 1836' },
      'san-augustine-refuge': { lnglat: P.sanAugustine, icon: 'house', color: 'texas', label: 'San Augustine',
        image: 'juan-seguin', note: "Seguín's family ends its flight here, spring 1836" },
      'sabine-crossing': { lnglat: P.sabine, icon: 'users', color: 'texas', label: 'Sabine River',
        note: 'Fleeing settlers make for the United States, spring 1836' },
    } },
  { dir: '030-camp-on-the-brazos', id: 'camp-on-the-brazos',
    title: 'The Camp on the Brazos', date: '26 March – 12 April 1836', when: '1836-03-26',
    bbox: [-96.8, 29.4, -95.0, 30.5],
    zones: ['republic-of-texas-1836', 'mexico-1821'],
    routes: ['government-1836-to-harrisburg', 'houston-1836-colorado-to-groces'],
    routeFiles: {
      // straight from Washington-on-the-Brazos to Harrisburg: the sources give no road
      'government-1836-to-harrisburg': route("Burnet's government flees from Washington-on-the-Brazos to Harrisburg, March 1836",
        'texas', [P.washington, P.harrisburg]),
      // the Atascosito road to San Felipe, then up the west bank by Mill Creek to the bottom across from Groce's
      'houston-1836-colorado-to-groces': route("Houston's army marches from the Colorado to Groce's, 26 – 31 March 1836",
        'texas', [...COLORADO_SAN_FELIPE, P.millCreek, P.groceBottom]),
    },
    markers: {
      'washington-abandoned': { lnglat: P.washington, icon: 'scroll', color: 'texas', label: 'Washington-on-the-Brazos',
        note: 'Convention swears in Burnet, 17 March 1836' },
      'harrisburg-capital': { lnglat: P.harrisburg, icon: 'landmark', color: 'texas', label: 'Harrisburg',
        image: 'david-g-burnet', note: "Burnet's government moves its seat here, March 1836" },
      'san-felipe-burned': { lnglat: P.sanFelipe, icon: 'flame', color: 'texas', label: 'San Felipe',
        note: "Burned behind Houston's army, 29 or 30 March 1836" },
      'groces-landing': { lnglat: P.groces, icon: 'tent', color: 'texas', label: "Groce's", rank: 2,
        image: 'twin-sisters', note: "Houston's army camps and drills, 31 March – 12 April 1836" },
    } },
  { dir: '040-the-road-to-harrisburg', id: 'the-road-to-harrisburg',
    title: 'The Road to Harrisburg', date: '7 – 18 April 1836', when: '1836-04-07',
    bbox: [-96.8, 29.1, -94.6, 30.4],
    zones: ['republic-of-texas-1836', 'mexico-1821'],
    routes: ['houston-1836-groces-to-buffalo-bayou', 'burnet-1836-to-galveston', 'santa-anna-1836-to-harrisburg'],
    routeFiles: {
      // the Atascosito road to San Felipe, down the west bank to Thompson's Ferry, east to Harrisburg and down the
      // south side of Buffalo Bayou to New Washington
      'santa-anna-1836-to-harrisburg': route('Santa Anna marches from the Colorado by San Felipe to Harrisburg and New Washington, April 1836',
        'mexico', [...COLORADO_SAN_FELIPE, [-95.95, 29.70], [-95.85, 29.63], P.thompsons, [-95.60, 29.64],
          [-95.45, 29.69], P.harrisburg, [-95.18, 29.71], [-95.07, 29.69], P.newWashington]),
      // from the bottom across from Groce's over the Brazos to Donoho's, east by McCurley's to Roberts's place, and
      // the road south from the fork to Buffalo Bayou across from Harrisburg
      'houston-1836-groces-to-buffalo-bayou': route("Houston's army marches from Groce's to Buffalo Bayou, 12 – 18 April 1836",
        'texas', [P.groceBottom, P.donohos, [-95.93, 30.07], P.mccurleys, [-95.72, 30.05], P.roberts,
          [-95.52, 29.96], [-95.40, 29.83], P.oppositeHarrisburg]),
      // by boat down Buffalo Bayou to New Washington, across the bay to Anahuac and down it to Galveston Island
      'burnet-1836-to-galveston': route("Burnet's government flees from Harrisburg by water to Galveston Island, April 1836",
        'texas', [P.harrisburg, [-95.25, 29.737], [-95.15, 29.757], [-95.09, 29.765], [-95.05, 29.74],
          [-95.02, 29.70], [-94.985, 29.67], [-94.96, 29.635], [-94.86, 29.65], [-94.76, 29.71], [-94.71, 29.755], [-94.75, 29.65],
          [-94.82, 29.50], [-94.80, 29.38], [-94.79, 29.33], P.galveston]),
    },
    markers: {
      'thompsons-ferry-crossing': { lnglat: P.thompsons, icon: 'waves', color: 'mexico', label: "Thompson's Ferry",
        note: 'Santa Anna crosses the Brazos, 11 or 12 April 1836' },
      'harrisburg-burned': { lnglat: P.harrisburg, icon: 'flame', color: 'mexico', label: 'Harrisburg', rank: 2,
        note: 'Found empty and burned, 15 – 18 April 1836' },
      'new-washington': { lnglat: P.newWashington, icon: 'ship', color: 'texas', label: "Morgan's Point",
        note: 'Burnet escapes by boat, 17 April 1836' },
      'galveston-refuge': { lnglat: P.galveston, icon: 'anchor', color: 'texas', label: 'Galveston Island',
        note: "Burnet's government's last refuge, April 1836" },
      'the-fork-of-the-road': { lnglat: P.roberts, icon: 'signpost', color: 'texas', label: "Roberts's place",
        image: 'fork-of-the-road-marker', note: 'Houston takes the road to Harrisburg, 16 or 17 April 1836' },
    } },
];

const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page ' + id + ' in text.yaml');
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
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Runaway Scrape"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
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
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 050: wrote', pages.length, 'pages');
