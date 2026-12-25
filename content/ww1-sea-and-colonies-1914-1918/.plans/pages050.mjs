// Writes the page files, routes and markers of section 050, the-gamble. Run from the repo root:
//   node content/ww1-sea-and-colonies-1914-1918/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-sea-and-colonies-1914-1918/.plan/050-the-gamble/{pages,map,text}.yaml. The comment over
// each route says which of its points a source gives; the way between them is inferred.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-sea-and-colonies-1914-1918';
const SEC = `${STORY}/pages/050-the-gamble`;
const PLAN = `${STORY}/.plan/050-the-gamble`;
const HEAD = `# Written by ${STORY}/.plans/pages050.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

const P = {
  scapa: [-3.05, 58.90], jade: [8.15, 53.60], harwich: [1.29, 51.95], sunderland: [-1.38, 54.91],
  nottingham: [0.25, 55.6], falmouth: [0.02, 54.03],
  tabora: [32.80, -5.02], usoke: [32.30, -5.10], lulanguru: [32.60, -5.05], itaga: [32.80, -4.85],
  kigoma: [29.63, -4.88], mwanza: [32.90, -2.52], shinyanga: [33.42, -3.66],
  // the Tabora article links St Michael to Kahama
  stMichael: [32.60, -3.83],
  kiel: [10.14, 54.32], faroes: [-6.9, 62.0], voltaire: [-36.80, 41.72], dassen: [18.09, -33.42],
  colombo: [79.80, 6.95], bombay: [72.75, 18.93],
  berlin: [13.38, 52.52], london: [-0.13, 51.51], washington: [-77.04, 38.90], mexico: [-99.13, 19.43],
  texas: [-99.3, 31.5], newMexico: [-106.1, 34.4], arizona: [-111.7, 34.3],
  barred: [-13.0, 51.5], mediterranean: [6.0, 38.5], housatonic: [-7.8, 49.9], vigilancia: [-10.3, 49.9],
  healdton: [4.6, 53.6],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });
// a plain curve from a to b, drawn towards the point c
const curve = (a, c, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [0, 1].map(k => +(u * u * a[k] + 2 * u * t * c[k] + t * t * b[k]).toFixed(3));
});
// Kiel to the Skagerrak by the Great Belt and the Kattegat
const BELT = [[10.165, 54.345], [10.18, 54.39], [10.25, 54.45], [10.45, 54.58], [10.85, 54.65], [11.02, 54.85], [10.98, 55.10], [10.93, 55.35],
  [10.84, 55.60], [10.82, 55.75], [10.95, 55.90], [11.35, 56.20], [11.85, 56.70], [11.20, 57.40], [10.70, 57.90], [9.0, 58.0]];

// Two pages show it. harita takes a marker id once in the whole story, so it goes into shared/markers.yaml, in a block
// of this section's own.
const VIGILANCIA = { lnglat: P.vigilancia, icon: 'ship', color: 'usa', label: '150 miles west of Bishop Rock', shared: true };

const pages = [
  { dir: '010-the-fleets-miss', id: 'the-fleets-miss', battle: 'north-sea-1916',
    // the three forces were at sea in the same hours: one leg
    routes: [['high-seas-fleet-1916-sunderland', 'grand-fleet-1916-north-sea', 'harwich-force-1916-brown-ridge']],
    routeFiles: {
      // Newbolt's points: about 60 miles north of Terschelling, 54.53 N 1.70 E at half past twelve, 54.23 N 2.03 E at
      // 2.45 p.m.; the way out of the Jade and home is inferred
      'high-seas-fleet-1916-sunderland': route('The High Seas Fleet sails west, turns south-east and goes home, 18–19 August 1916',
        'germany', [P.jade, [8.05, 53.72], [7.90, 53.90], [7.20, 54.15], [5.0, 54.4], [3.3, 54.5], [1.70, 54.53], [2.03, 54.23],
          [3.6, 54.02], [5.6, 53.98], [7.2, 53.92], [7.88, 53.84]]),
      // Newbolt's meeting point, 56.50 N 0.33 E; the end is reckoned from his bearing at 2 p.m.
      'grand-fleet-1916-north-sea': route('The Grand Fleet sails south from Scapa Flow, 18–19 August 1916',
        'britain', [P.scapa, [-3.06, 58.82], [-3.06, 58.75], [-2.95, 58.715], [-2.6, 58.70], [-1.5, 58.25], [0.33, 56.50], [1.25, 55.15]]),
      // Brown Ridge by 3 a.m., then north at 20 knots for about three hours: the end is reckoned
      'harwich-force-1916-brown-ridge': route('The Harwich Force sails to Brown Ridge and north, 18–19 August 1916',
        'britain', [P.harwich, [1.30, 51.93], [1.40, 51.92], [2.2, 52.15], [3.3, 52.6], [3.25, 53.0], [3.0, 53.5]]),
    },
    markers: {
      'scapa-flow-august-1916': { lnglat: P.scapa, icon: 'anchor', color: 'britain', label: 'Scapa Flow' },
      'jade-august-1916': { lnglat: P.jade, icon: 'anchor', color: 'germany', label: 'the Jade' },
      'harwich-august-1916': { lnglat: P.harwich, icon: 'anchor', color: 'britain', label: 'Harwich' },
      'sunderland-august-1916': { lnglat: P.sunderland, icon: 'target', color: 'britain', label: 'Sunderland' },
      'nottingham-sunk': { lnglat: P.nottingham, icon: 'ship', color: 'britain', label: 'cruiser sunk in the North Sea' },
      'falmouth-sunk': { lnglat: P.falmouth, icon: 'ship', color: 'britain', label: 'Flamborough Head' },
    } },
  { dir: '020-tabora', id: 'tabora', battle: 'tabora-1916',
    // the three columns marched at the same time: one leg
    routes: [['olsen-1916-tabora', 'molitor-1916-tabora', 'crewe-1916-shinyanga']],
    routeFiles: {
      // the railway in few points: up the Malagarasi country from Kigoma, then level with Usoke, Lulanguru and Tabora
      'olsen-1916-tabora': route('Olsen marches from Kigoma along the railway to Tabora, August–September 1916', 'belgium',
        [P.kigoma, [29.95, -5.02], [30.39, -5.10], [30.87, -5.11], [31.79, -5.06], P.usoke, P.lulanguru, P.tabora]),
      'molitor-1916-tabora': route('The northern brigade marches from St Michael by Itaga to Tabora, August–September 1916', 'belgium',
        [P.stMichael, [32.68, -4.35], P.itaga, P.tabora]),
      'crewe-1916-shinyanga': route('Crewe marches from Mwanza to Shinyanga, August 1916', 'britain',
        [P.mwanza, [33.03, -2.72], [33.18, -3.10], P.shinyanga]),
    },
    markers: {
      'tabora-1916': { lnglat: P.tabora, icon: 'flag', color: 'belgium', label: 'Tabora' },
      'usoke-1916': { lnglat: P.usoke, icon: 'train-front', color: 'belgium', label: 'Usoke' },
      'lulanguru-1916': { lnglat: P.lulanguru, icon: 'shield', color: 'belgium', label: 'Lulanguru' },
      'itaga-1916': { lnglat: P.itaga, icon: 'mountain', color: 'germany', label: 'Itaga' },
      'kigoma-1916': { lnglat: P.kigoma, icon: 'train-front', color: 'belgium', label: 'Kigoma', image: 'olsen-brigade-kigoma' },
      'mwanza-1916': { lnglat: P.mwanza, icon: 'anchor', color: 'britain', label: 'Mwanza' },
    } },
  { dir: '030-raiders-and-turnips', id: 'raiders-and-turnips',
    // two ships, each on a cruise of its own in the same months: no legs of one journey
    routes: [['moewe-1916-atlantic', 'wolf-1916-indian-ocean']],
    routeFiles: {
      // Newbolt, vol. 4, pp. 179-191: the eastern side of the North Sea, west in the latitude of the Faroes, the
      // Voltaire at 41.72 N 36.80 W, south to the Rocas area in January, the Cape route between 15 and 30 S from 22 January
      // to 2 February, about 300 miles east-south-east of the Abrolhos Rocks on 15 February, then home up the middle of
      // the ocean, off the latitude of Lisbon on 12 March; Scheer has the Kattegat and Kiel
      'moewe-1916-atlantic': route('The Möwe cruises in the Atlantic and comes home to Kiel, November 1916 – March 1917', 'germany',
        [[6.6, 55.0], [5.6, 57.0], [3.8, 59.5], [1.5, 61.8], [-3.0, 62.8], [-8.5, 62.8], [-17.0, 60.0], [-27.0, 52.0],
          P.voltaire, [-37.5, 25.0], [-33.5, 5.0], [-31.0, -3.0], [-22.0, -9.0], [-8.0, -15.0], [2.0, -22.0], [-5.0, -26.0],
          [-20.0, -23.0], [-33.7, -19.8], [-27.5, -10.0], [-26.0, 8.0], [-29.0, 25.0], [-29.0, 38.7], [-23.0, 52.0],
          [-14.0, 60.5], [-6.0, 63.4], [1.5, 62.6], [3.6, 60.0], [5.0, 58.0], [7.0, 57.6], ...BELT.toReversed(), P.kiel]),
      // Newbolt gives the mines off Dassen Island, south of Cape Agulhas and off Colombo, then Bombay, and the ocean
      // between them well clear of the shipping routes; Nerger the far north; the article Kiel and the Skagerrak
      'wolf-1916-indian-ocean': route('The Wolf goes round the Cape and lays mines off Colombo and Bombay, 1916–17', 'germany',
        [P.kiel, ...BELT, [6.8, 57.7], [5.0, 58.1], [4.0, 59.6], [2.5, 62.5], [-3.0, 64.2], [-9.5, 64.0], [-20.0, 60.5], [-29.5, 48.0],
          [-31.5, 32.0], [-28.5, 12.0], [-21.0, -4.0], [-9.0, -19.0], [6.0, -30.0], [15.5, -33.0], [17.9, -33.42],
          [17.2, -34.3], [18.2, -35.3], [20.0, -35.7], [25.0, -36.5], [38.0, -35.5], [56.0, -27.0], [70.0, -12.0],
          [77.2, 1.0], [79.3, 6.2], [79.72, 6.95], [78.9, 7.0], [77.2, 7.1], [75.0, 10.0], [73.0, 14.5], [72.3, 18.2], [72.7, 18.90]]),
    },
    markers: {
      'kiel-march-1917': { lnglat: P.kiel, icon: 'anchor', color: 'germany', label: 'Kiel' },
      'faroes-1916': { lnglat: P.faroes, icon: 'ship', color: 'neutral', label: 'the Faroe Islands' },
      'moewe-atlantic': { lnglat: P.voltaire, icon: 'ship', color: 'germany', label: 'the Atlantic' },
      'dassen-island': { lnglat: P.dassen, icon: 'bomb', color: 'britain', label: 'Dassen Island' },
      'colombo-1917': { lnglat: P.colombo, icon: 'bomb', color: 'britain', label: 'Colombo' },
      'bombay-1917': { lnglat: P.bombay, icon: 'bomb', color: 'britain', label: 'Bombay' },
    } },
  { dir: '040-the-zimmermann-telegram', id: 'the-zimmermann-telegram',
    routes: ['zimmermann-telegram-1917'],
    routeFiles: {
      // Boghardt gives the three ends; no source read gives the way of the cable, so it is a plain curve
      'zimmermann-telegram-1917': route("The Zimmermann telegram goes by Washington to Mexico, January 1917", 'germany',
        [...curve(P.berlin, [-30, 64], P.washington), ...curve(P.washington, [-84, 26], P.mexico).slice(1)], { style: 'dashed' }),
    },
    markers: {
      'berlin-telegram': { lnglat: P.berlin, icon: 'scroll-text', color: 'germany', label: 'Berlin', image: 'arthur-zimmermann',
        // the plan's note says Zimmermann alone, and the story has two
        note: 'Arthur Zimmermann cables his offer, 16 January 1917' },
      'london-telegram': { lnglat: P.london, icon: 'scroll-text', color: 'britain', label: 'London' },
      'washington-telegram': { lnglat: P.washington, icon: 'landmark', color: 'usa', label: 'Washington' },
      'mexico-telegram': { lnglat: P.mexico, icon: 'landmark', color: 'mexico', label: 'Mexico' },
      texas: { lnglat: P.texas, icon: 'map-pin', color: 'usa', label: 'Texas' },
      'new-mexico': { lnglat: P.newMexico, icon: 'map-pin', color: 'usa', label: 'New Mexico' },
      arizona: { lnglat: P.arizona, icon: 'map-pin', color: 'usa', label: 'Arizona' },
    } },
  { dir: '050-unrestricted-war', id: 'unrestricted-war', routes: [], routeFiles: {},
    markers: {
      'barred-zone': { lnglat: P.barred, icon: 'ban', color: 'germany', label: 'declared war zone' },
      'mediterranean-zone': { lnglat: P.mediterranean, icon: 'ban', color: 'germany', label: 'the Mediterranean' },
      'washington-february-1917': { lnglat: P.washington, icon: 'landmark', color: 'usa', label: 'Washington' },
      'housatonic-sunk': { lnglat: P.housatonic, icon: 'ship', color: 'usa', label: 'the Scilly Isles', image: 'hans-rose-u53' },
      'vigilancia-sunk': VIGILANCIA,
    } },
  { dir: '060-america-declares-war', id: 'america-declares-war', routes: [], routeFiles: {},
    markers: {
      'washington-april-1917': { lnglat: P.washington, icon: 'landmark', color: 'usa', label: 'Washington',
        image: 'wilson-asks-congress' },
      'vigilancia-sunk': VIGILANCIA,
      'healdton-mined': { lnglat: P.healdton, icon: 'ship', color: 'usa', label: 'tanker off the Netherlands' },
      'berlin-april-1917': { lnglat: P.berlin, icon: 'landmark', color: 'germany', label: 'Berlin' },
      'london-april-1917': { lnglat: P.london, icon: 'landmark', color: 'britain', label: 'London' },
    } },
];
pages[0].markers['falmouth-sunk'].image = 'falmouth-cruiser';

// Title, date and when are pages.yaml's; bbox, zones, and each marker's note and rank map.yaml's; the sources text.yaml's.
const load = f => yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA });
const planPages = Object.fromEntries(load(`${PLAN}/pages.yaml`).map(p => [p.id, p]));
const planMap = load(`${PLAN}/map.yaml`);
const planText = load(`${PLAN}/text.yaml`);
const stages = Object.entries(load(`${STORY}/.plan/stages.yaml`));
// a zone that loses land on this page is listed as its stage
const zoneOn = (zone, page) => stages.find(([, s]) => s.zone === zone && s.pages.includes(page))?.[0] ?? zone;

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m, plan) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  const note = m.note ?? plan.note;
  if (note) s += `  note: ${q(note)}\n`;
  if (plan.rank) s += `  rank: ${plan.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Gamble"\n');
for (const p of pages) {
  const pp = planPages[p.id], pm = planMap[p.id];
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const when = pp.until ? `{ from: ${pp.when}, to: ${pp.until} }` : pp.when;
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\nwhen: ${when}\nbbox: [${pm.bbox.join(', ')}]\n` +
    `zones: ${list(pm.zones.map(z => zoneOn(z, p.id)))}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planText.pages[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + Object.entries(p.markers)
    .filter(([, m]) => !m.shared).map(([id, m]) => yamlMarker(id, m, pm.markers[id])).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
const SHARED = `${STORY}/shared/markers.yaml`, OPEN = '# --- 050 the-gamble ---\n', CLOSE = '# --- end 050 ---\n';
const block = OPEN + yamlMarker('vigilancia-sunk', VIGILANCIA, planMap['unrestricted-war'].markers['vigilancia-sunk']) + CLOSE;
const now = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
const from = now.indexOf(OPEN), to = now.indexOf(CLOSE);
fs.writeFileSync(SHARED, from < 0 ? now + block : now.slice(0, from) + block + now.slice(to + CLOSE.length));
console.log('section 050: wrote', pages.length, 'pages');
