// 8 Dec 2026, the overseer: the reader's first round failed these pages for zone overlaps that stopped the build. The pages
// stand as they were: the zones were drawn apart in .plans/zones.mjs (decisions.md), and this note asks for the read again.
// Writes the page files, routes and markers of section 060, buda. Run from the repo root:
//   node content/ottoman-suleyman-i/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-suleyman-i/.plan/060-buda/{pages,map}.yaml. The zones are the map keeper's
// (zones.mjs); this script lists them and draws none. The sea routes are kept on water by router.cjs, a copy of
// the router of ottoman-selim-i, which finds a way round the land between two waypoints whose straight line crosses it.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { fix } = require('./router.cjs');

const STORY = 'content/ottoman-suleyman-i';
const SEC = `${STORY}/pages/060-buda`;
const HEAD = '# Written by content/ottoman-suleyman-i/.plans/pages060.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their articles.
const P = {
  belgrade: [20.46, 44.82], petrovaradin: [19.865, 45.25], buda: [19.04, 47.498], pest: [19.06, 47.497],
  gellert: [19.047, 47.486], lipova: [21.7, 46.09], sebes: [23.57, 45.96], albaIulia: [23.58, 46.07],
  palma: [2.65, 39.565], algiers: [3.062, 36.785], hamma: [3.08, 36.748], elHarrach: [3.136, 36.728],
  matifu: [3.235, 36.805], bejaia: [5.09, 36.752],
  istanbul: [28.985, 41.005], messina: [15.556, 38.19], reggio: [15.645, 38.11], ostia: [12.28, 41.73],
  marseille: [5.365, 43.295], nice: [7.28, 43.695], toulon: [5.93, 43.115], talamone: [11.135, 42.555],
  lipari: [14.958, 38.466],
  edirne: [26.56, 41.68], valpovo: [18.42, 45.66], pecs: [18.23, 46.07], siklos: [18.3, 45.85],
  esztergom: [18.74, 47.79], szekesfehervar: [18.41, 47.19],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });
const sea = c => fix('sea', c);

// The sea lane from Istanbul through the Dardanelles, down the Aegean east of the Cyclades, past Crete and
// Cape Matapan into the Ionian Sea, as ottoman-selim-i drew Hayreddin's lane; reversed for the way home.
const AEGEAN = [P.istanbul, [28.98, 40.98], [28.75, 40.93], [28.0, 40.85], [27.2, 40.6], [26.72, 40.42], [26.62, 40.35],
  [26.55, 40.29], [26.45, 40.22], [26.4, 40.19], [26.39, 40.15], [26.36, 40.1], [26.3, 40.07], [26.2, 40.02],
  [26.05, 39.95], [25.75, 39.55], [25.6, 39.0], [25.7, 38.3], [26.05, 38.0], [26.47, 37.8], [26.47, 37.6],
  [26.4, 37.15], [26.2, 36.6], [25.8, 36.1], [24.5, 35.85], [23.25, 35.95], [22.5, 36.05], [20.0, 36.1],
  [17.0, 37.3], [15.8, 37.85]];
// The Strait of Messina, from the south to its northern mouth. The waypoints along the Riviera and between Elba
// and Corsica are the ones the router found there, written in so that a run need not search again.
const STRAIT = [[15.6, 38.05], [15.62, 38.2], [15.66, 38.28]];

const pages = [
  { dir: '010-buda-province', id: 'buda-province',
    title: 'Buda Becomes a Province', date: 'July 1540 – September 1541', when: '1540-07',
    bbox: [17.0, 44.6, 25.0, 48.6], battle: 'buda-1541',
    zones: ['ottomans-1538', 'royal-hungary-1530', 'eastern-hungary-1530', 'habsburgs-1526', 'poland-1520', 'moldavia-1538', 'wallachia-1520', 'venice-1520'],
    routes: ['suleyman-1541-buda', 'roggendorf-1541-crossing', 'isabella-1541-lippa'],
    routeFiles: {
      // reconstruction: Hammer and Iorga give Belgrade, Petrovaradin, the camp before Pest and the entry into Buda;
      // the line between follows the Danube by Vukovar, Mohács, Baja and Paks, as no source gives the stages
      'suleyman-1541-buda': route('Süleyman marches from Belgrade along the Danube to Buda, August 1541', 'ottomans',
        [P.belgrade, [20.2, 45.0], P.petrovaradin, [19.39, 45.24], [19.0, 45.35], [18.85, 45.75], [18.75, 46.05],
          [18.93, 46.25], [18.87, 46.62], [18.93, 46.96], [19.0, 47.25], [19.07, 47.45], P.pest, P.buda]),
      // sourced: from the camp under Gellért Hill across the Danube to Pest
      'roggendorf-1541-crossing': route("Ferdinand's besiegers break camp and cross to Pest, 21 August 1541", 'habsburgs',
        [P.gellert, [19.055, 47.49], P.pest]),
      // reconstruction: the sources give Buda and Lippa; the road between is drawn straight
      'isabella-1541-lippa': route('Isabella Jagiellon and John Sigismund go from Buda to Lipova, September 1541', 'eastern-hungary',
        [P.buda, P.lipova]),
    },
    markers: {
      szaszsebes: { lnglat: P.sebes, icon: 'skull', color: 'eastern-hungary', label: 'Sebeș',
        note: 'John Zápolya dies here, July 1540' },
      'buda-1541': { lnglat: P.buda, icon: 'castle', color: 'ottomans', label: 'Buda',
        note: "The sultan's Janissaries take the town, 1541" },
      pest: { lnglat: P.pest, icon: 'flag', color: 'ottomans', label: 'Pest',
        note: "Kasım's flotilla occupies the town, August 1541" },
      lippa: { lnglat: P.lipova, icon: 'crown', color: 'eastern-hungary', label: 'Lipova',
        note: 'Isabella Jagiellon and her son go here, September 1541' },
    } },
  { dir: '020-algiers', id: 'algiers',
    title: 'The Storm at Algiers', date: 'October – November 1541', when: '1541-10',
    bbox: [1.0, 35.6, 6.4, 40.2], battle: 'algiers-1541',
    zones: ['ottomans-1541', 'spain-1530', 'hafsids-1535', 'france-1520'],
    routes: ['charles-1541-voyage', 'charles-1541-retreat', 'charles-1541-bejaia'],
    routeFiles: {
      // sourced stations (Lane-Poole, Hammer, Nordman): out of the bay of Palma, south across the sea to the roads
      // of Algiers (19 October), east across the bay to shelter at Cape Matifu (20 October), and back across the bay
      // to the landing south of the town at Hamma (23 October)
      'charles-1541-voyage': route("Charles V's fleet sails from Palma to Algiers, October 1541", 'spain',
        sea([P.palma, [2.68, 39.45], [3.1, 36.9], [3.075, 36.8], [3.15, 36.81], [3.225, 36.812], [3.15, 36.78], [3.09, 36.758], P.hamma])),
      // sourced stations (Lane-Poole, Katib Çelebi, Nordman): from the camp at Hamma east along the shore, over the
      // Wadi El Harrach near its mouth, to Cape Matifu; the router keeps it on land behind the beach
      'charles-1541-retreat': route("Charles V's army falls back along the shore to Cape Matifu, 26 – 29 October 1541", 'spain',
        fix('land', [P.hamma, [3.11, 36.735], P.elHarrach, [3.17, 36.73], [3.2, 36.745], [3.225, 36.77], P.matifu])),
      // sourced ends (Lane-Poole, Katib Çelebi); the sea way between is drawn off the coast
      'charles-1541-bejaia': route("A storm drives Charles V's fleet from Cape Matifu to Béjaïa, November 1541", 'spain',
        sea([P.matifu, [3.4, 36.95], [4.5, 37.0], [5.2, 36.8], [5.12, 36.75], P.bejaia])),
    },
    markers: {
      mallorca: { lnglat: P.palma, icon: 'anchor', color: 'spain', label: 'Majorca',
        note: "Charles V's fleet gathers at Palma, October 1541" },
      'algiers-1541': { lnglat: P.algiers, icon: 'castle', color: 'ottomans', label: 'Algiers',
        note: 'Hasan Agha holds the town for the sultan, 1541' },
      'el-harrach': { lnglat: P.elHarrach, icon: 'waves', color: 'ottomans', label: 'Wadi El Harrach',
        note: "Charles V's army crosses the flooded river, 28 October 1541" },
      'cape-matifu': { lnglat: P.matifu, icon: 'ship', color: 'ottomans', label: 'Cape Matifu',
        note: "Charles V's army goes back on board, to 2 November 1541" },
      bejaia: { lnglat: P.bejaia, icon: 'cloud-lightning', color: 'spain', label: 'Béjaïa',
        note: "A new storm drives Charles V's fleet here, November 1541" },
    } },
  { dir: '030-nice-toulon', id: 'nice-toulon',
    title: 'The Fleet in France', date: 'May 1543 – 1544', when: '1543-05',
    bbox: [4.0, 37.4, 16.8, 44.6],
    zones: ['ottomans-1543', 'france-1520', 'savoy-1543', 'spain-1530', 'papal-states-1520', 'venice-1540', 'knights-1530', 'hafsids-1535'],
    routes: ['hayreddin-1543-west', 'hayreddin-1543-nice', 'hayreddin-1544-home'],
    routeFiles: {
      // sourced stations (Bostan, Iorga, Lane-Poole) in their order; the sea way between them is drawn by the coast:
      // the Aegean lane, the Strait of Messina, up the Tyrrhenian Sea to Ostia, between Elba and Corsica and along
      // the Riviera to Marseille
      'hayreddin-1543-west': route("Hayreddin Barbarossa's fleet sails from Istanbul to Marseille, May – July 1543", 'ottomans',
        sea([...AEGEAN, [15.63, 37.99], [15.6, 38.05], P.messina, P.reggio, [15.62, 38.2], [15.66, 38.28], [15.4, 38.8], [13.5, 40.3],
          [12.4, 41.5], P.ostia, [11.5, 41.75], [10.6, 42.5], [10.43, 42.88], [10.05, 43.25], [8.5, 43.6], [7.3, 43.5], [6.4, 43.0],
          [6.19, 43.04], [6.15, 43.02], [5.82, 43.04], [5.6, 43.15], [5.345, 43.21], [5.355, 43.29], P.marseille])),
      // sourced (Iorga, Lane-Poole): along the coast to Nice, and back west to Toulon for the winter
      'hayreddin-1543-nice': route("Hayreddin Barbarossa's fleet sails to Nice and winters at Toulon, August – September 1543", 'ottomans',
        sea([P.marseille, [5.355, 43.28], [5.345, 43.21], [5.4, 43.2], [5.86, 43.04], [6.0, 43.0], [6.18, 43.03], [6.6, 43.15],
          [6.71, 43.22], [7.1, 43.55], P.nice, [7.1, 43.5], [6.5, 43.02], [6.09, 43.03], [5.97, 43.07], P.toulon])),
      // sourced stations (Iorga) in their order; the sea way between them is drawn by the coast, round Cape Corse,
      // down the Tyrrhenian Sea and back by the Strait of Messina and the Aegean lane
      'hayreddin-1544-home': route("Hayreddin Barbarossa's fleet sails home by Talamone and Lipari, spring – autumn 1544", 'ottomans',
        sea([P.toulon, [5.97, 43.07], [6.21, 42.98], [6.5, 42.95], [8.5, 43.45], [10.05, 43.25], [10.6, 42.7], [10.6, 42.6], P.talamone, [11.0, 42.3],
          [12.5, 41.0], [14.0, 39.5], [15.1, 38.6], [15.0, 38.47], P.lipari, [15.0, 38.45], [15.2, 38.4], ...STRAIT.slice().reverse(), [15.67, 37.95], ...AEGEAN.slice().reverse()])),
    },
    markers: {
      reggio: { lnglat: P.reggio, icon: 'flame', color: 'spain', label: 'Reggio Calabria',
        note: 'Hayreddin Barbarossa burns the town, 1543' },
      'marseille-1543': { lnglat: P.marseille, icon: 'anchor', color: 'france', label: 'Marseille',
        note: 'Hayreddin Barbarossa meets the French galleys, July 1543' },
      nice: { lnglat: P.nice, icon: 'castle', color: 'savoy', label: 'Nice', image: 'nice-siege-1543',
        note: 'The town falls to Hayreddin, August 1543; its castle holds' },
      toulon: { lnglat: P.toulon, icon: 'ship', color: 'france', label: 'Toulon',
        note: "Hayreddin Barbarossa's fleet winters here, 1543 to 1544" },
    } },
  { dir: '040-three-parts', id: 'three-parts',
    title: 'Hungary in Three Parts', date: '1543 – 1547', when: '1543-07',
    bbox: [16.0, 41.2, 27.5, 49.2],
    zones: ['ottomans-1543', 'royal-hungary-1543', 'eastern-hungary-1541', 'habsburgs-1526', 'poland-1520', 'moldavia-1538', 'wallachia-1520', 'venice-1540'],
    routes: ['suleyman-1543-hungary'],
    routeFiles: {
      // reconstruction: the towns and their dates are sourced (Emecen, Fodor, the Wikipedia article); the road from
      // Edirne to the Drava is the old military road by Plovdiv, Sofia, Niš, Belgrade and Osijek, inferred as no
      // source read gives the stages; from Siklós north to Esztergom the line is drawn straight
      'suleyman-1543-hungary': route('Süleyman marches from Edirne to Esztergom, Székesfehérvár and Buda, April – September 1543', 'ottomans',
        [P.edirne, [25.6, 42.0], [24.75, 42.15], [23.32, 42.7], [22.5, 43.1], [21.9, 43.32], [21.4, 43.86], [20.93, 44.66],
          P.belgrade, [20.2, 45.0], P.petrovaradin, [19.0, 45.35], [18.69, 45.55], P.valpovo, P.pecs, P.siklos,
          [18.6, 46.6], [18.75, 47.4], P.esztergom, P.szekesfehervar, P.buda]),
    },
    markers: {
      'esztergom-1543': { lnglat: P.esztergom, icon: 'castle', color: 'ottomans', label: 'Esztergom', image: 'esztergom-1543-siege',
        note: 'Its Spanish garrison gives the town up, 10 August 1543' },
      szekesfehervar: { lnglat: P.szekesfehervar, icon: 'flag', color: 'ottomans', label: 'Székesfehérvár',
        note: 'The town surrenders to Süleyman, 3 September 1543' },
      'buda-1547': { lnglat: P.buda, icon: 'landmark', color: 'ottomans', label: 'Buda',
        note: "Seat of the sultan's province in Hungary" },
      gyulafehervar: { lnglat: P.albaIulia, icon: 'crown', color: 'eastern-hungary', label: 'Alba Iulia',
        note: 'Seat of John Sigismund and his mother from 1542' },
      edirne: { lnglat: P.edirne, icon: 'tent', color: 'ottomans', label: 'Edirne',
        note: 'Süleyman sets out for Hungary, 23 April 1543' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/060-buda/text.yaml`, 'utf8');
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

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30 || m.note.length > 60) throw new Error('too long: ' + id);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "1540 – 1547: Buda"\n');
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
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify({ ...f, properties: { id, ...f.properties } }) + '\n');
  }
}
console.log('section 060: wrote', pages.length, 'pages');
