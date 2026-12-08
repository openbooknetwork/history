// 8 Dec 2026, the overseer: the reader's first round failed these pages for zone overlaps that stopped the build. The pages
// stand as they were: the zones were drawn apart in .plans/zones.mjs (decisions.md), and this note asks for the read again.
// Writes the page files, routes and markers of section 020, mohacs. Run from the repo root:
//   node content/ottoman-suleyman-i/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-suleyman-i/.plan/020-mohacs/{pages,map}.yaml. The stations of each route are the
// plan's; the line between them is drawn here, and the comment over each route says what it follows. Every route
// is a land route and goes through router.cjs, which keeps it on land.
// The phase pages of Mohács (041 to 043) are the battle implementor's: this script leaves their numbers free.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { fix } = require('./router.cjs');

const STORY = 'content/ottoman-suleyman-i';
const SEC = `${STORY}/pages/020-mohacs`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places, as the plan's markers and stations give them; the rest are towns on the roads, today's, for the line alone.
const P = {
  istanbul: [28.98, 41.01], cairo: [31.26, 30.03], tabriz: [46.29, 38.08], pavia: [9.16, 45.19],
  madrid: [-3.70, 40.42], edirne: [26.56, 41.68], plovdiv: [24.75, 42.15], krusevac: [21.33, 43.58],
  belgrade: [20.46, 44.82], petrovaradin: [19.87, 45.25], ilok: [19.38, 45.22], osijek: [18.69, 45.56],
  buda: [19.03, 47.50], pest: [19.07, 47.50], paks: [18.86, 46.62], tolna: [18.79, 46.42],
  mohacs: [18.68, 45.99], szekesfehervar: [18.41, 47.19], bratislava: [17.11, 48.14], tokaj: [21.41, 48.12],
  karaman: [33.22, 37.18],
  // the plain south of Mohács: the card of mohacs-1526 stands at [18.66, 45.94]; the Hungarian line ends a little
  // north of it, about a Hungarian mile south of the town (020.25), and the Ottoman line on the hills at the south
  // end of the plain (020.39)
  plainNorth: [18.67, 45.96], plainSouth: [18.64, 45.91],
  // on the roads
  corlu: [27.80, 41.16], luleburgaz: [27.36, 41.40], svilengrad: [26.20, 41.77], harmanli: [25.90, 41.93],
  chirpan: [25.33, 42.20], pazardzhik: [24.33, 42.19], ihtiman: [23.82, 42.43], sofia: [23.32, 42.70],
  dragoman: [22.93, 42.92], pirot: [22.59, 43.15], bela_palanka: [22.31, 43.22], nis: [21.90, 43.32],
  aleksinac: [21.70, 43.54], jagodina: [21.26, 43.98], lapovo: [21.10, 44.18], mladenovac: [20.69, 44.44],
  zemun: [20.41, 44.84], stara_pazova: [20.16, 44.98], beocin: [19.72, 45.21], cerevic: [19.62, 45.20],
  vukovar: [19.00, 45.35], dalj: [18.98, 45.48], erd: [18.92, 47.39], ercsi: [18.90, 47.25],
  pentele: [18.93, 46.97], dunafoldvar: [18.93, 46.81], szekszard: [18.70, 46.35], bataszek: [18.72, 46.19],
  darda: [18.69, 45.63], beli_manastir: [18.61, 45.77], dunaharaszti: [19.09, 47.35], domsod: [19.01, 47.09],
  solt: [19.00, 46.80], kalocsa: [18.98, 46.53], baja: [18.96, 46.18], apatin: [18.98, 45.67],
  bac: [19.24, 45.39], futog: [19.70, 45.24], novi_sad: [19.84, 45.26],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: fix('land', coords) } });

const pages = [
  { dir: '010-ibrahim-and-egypt', id: 'ibrahim-and-egypt',
    title: 'İbrahim and Egypt', date: '1523–1525', when: '1523-06',
    bbox: [24.0, 28.5, 37.0, 42.5],
    zones: ['ottomans-1523', 'venice-1520', 'sharifate-1520'],
    routes: [], routeFiles: {},
    // map.yaml: no source read names a station of İbrahim's road through Syria, so no route is drawn
    markers: {
      'istanbul-1523b': { lnglat: P.istanbul, icon: 'scroll', color: 'ottomans', label: 'Istanbul',
        note: 'İbrahim made grand vizier, June 1523' },
      'cairo-1524': { lnglat: P.cairo, icon: 'crown', color: 'ottomans', label: 'Cairo',
        image: 'cairo-citadel',
        note: 'Ahmed Pasha of Egypt takes the title of sultan, January 1524' },
    } },
  { dir: '020-pavia-and-tabriz', id: 'pavia-and-tabriz',
    title: 'A king in prison, a shah a child', date: '1524–1526', when: '1525-02',
    bbox: [-10.0, 33.0, 50.0, 50.5],
    zones: ['ottomans-1523', 'safavids-1520', 'hungary-1521', 'habsburgs-1520', 'venice-1520', 'papal-states-1520',
      'france-1520', 'spain-1520', 'portugal-1520', 'poland-1520', 'moldavia-1520', 'wallachia-1520', 'georgia-1520',
      'sharifate-1520'],
    routes: [], routeFiles: {},
    markers: {
      'tabriz-1524': { lnglat: P.tabriz, icon: 'crown', color: 'safavids', label: 'Tabriz',
        image: 'young-tahmasp',
        note: 'Shah Ismail dies; Tahmasp, ten, succeeds, May 1524' },
      // Pavia was held by Charles V's garrison: the marker takes the colour of his Spanish crown
      'pavia-1525': { lnglat: P.pavia, icon: 'flag', color: 'spain', label: 'Pavia',
        image: 'pavia-tapestry',
        note: "Francis I taken by Charles V's army, February 1525" },
      'madrid-1525': { lnglat: P.madrid, icon: 'lock', color: 'spain', label: 'Madrid',
        note: 'Francis I held prisoner, 1525 to March 1526' },
      'istanbul-1526': { lnglat: P.istanbul, icon: 'mail', color: 'ottomans', label: 'Istanbul',
        note: 'Süleyman answers Francis I, early 1526' },
    } },
  { dir: '030-up-the-danube', id: 'up-the-danube',
    title: 'Up the Danube', date: 'April – August 1526', when: '1526-04',
    bbox: [17.5, 40.3, 30.0, 47.8],
    zones: ['ottomans-1523', 'hungary-1521', 'habsburgs-1520', 'venice-1520', 'wallachia-1520', 'moldavia-1520', 'poland-1520'],
    routes: ['suleyman-1526-march', 'louis-1526-march'],
    routeFiles: {
      // Istanbul by Çorlu and Lüleburgaz to Edirne, up the Maritsa by Svilengrad and Harmanli to Plovdiv; by
      // Pazardzhik and Ihtiman to Sofia, by Pirot to Niš and down the Morava by Aleksinac to Kruševac; north by
      // Jagodina and Lapovo to Belgrade; over the Sava by Zemun and along the right bank of the Danube to
      // Petrovaradin, Ilok and by Vukovar to Osijek. The stations are the plan's (Emecen, Merriman, Kemalpaşazade);
      // Sofia and Niš are a reconstruction (map.yaml), the road the stations imply, and the towns between none of theirs.
      'suleyman-1526-march': route('suleyman-1526-march', 'Süleyman marches from Istanbul to Osijek, April – August 1526', 'ottomans',
        [P.istanbul, [28.82, 41.08], [28.68, 41.13], [28.50, 41.15], P.corlu, P.luleburgaz, P.edirne, P.svilengrad,
          P.harmanli, P.chirpan, P.plovdiv, P.pazardzhik, P.ihtiman, P.sofia, P.dragoman, P.pirot, P.bela_palanka,
          P.nis, P.aleksinac, P.krusevac, P.jagodina, P.lapovo, P.mladenovac, P.belgrade, P.zemun, P.stara_pazova,
          P.petrovaradin, P.beocin, P.cerevic, P.ilok, P.vukovar, P.dalj, P.osijek]),
      // down the right bank of the Danube by Érd, Ercsi, Pentele and Dunaföldvár to Paks and Tolna (Brodarics)
      'louis-1526-march': route('louis-1526-march', 'Louis II marches from Buda to Tolna, summer 1526', 'hungary',
        [P.buda, P.erd, P.ercsi, P.pentele, P.dunafoldvar, P.paks, P.tolna]),
    },
    markers: {
      'istanbul-1526b': { lnglat: P.istanbul, icon: 'flag', color: 'ottomans', label: 'Istanbul',
        note: 'The sultan sets out for Hungary, 23 April 1526' },
      'belgrade-1526': { lnglat: P.belgrade, icon: 'flag', color: 'ottomans', label: 'Belgrade',
        note: 'The army crosses the Sava on a ready bridge, July 1526' },
      // Petrovaradin, Ilok and Osijek fall to the sultan, so the markers take his colour
      'petrovaradin-1526': { lnglat: P.petrovaradin, icon: 'castle', color: 'ottomans', label: 'Petrovaradin',
        image: 'petrovaradin-fortress',
        note: 'Taken by İbrahim, citadel stormed 27 July 1526' },
      'ilok-1526': { lnglat: P.ilok, icon: 'castle', color: 'ottomans', label: 'Ilok',
        note: 'Falls to the sultan, 8 August 1526' },
      'osijek-1526': { lnglat: P.osijek, icon: 'key', color: 'ottomans', label: 'Osijek',
        note: 'Drava bridged; army over by 21 August 1526' },
      'tolna-1526': { lnglat: P.tolna, icon: 'users', color: 'hungary', label: 'Tolna',
        note: 'Louis II gathers his army, summer 1526' },
    } },
  { dir: '040-mohacs', id: 'mohacs',
    title: 'Mohács', date: '29 August 1526', when: '1526-08-29',
    bbox: [18.25, 45.45, 19.25, 46.5], battle: 'mohacs-1526',
    zones: ['ottomans-1523', 'hungary-1521'],
    routes: ['suleyman-1526-to-mohacs', 'louis-1526-to-mohacs'],
    routeFiles: {
      // north from Osijek by Darda and Beli Manastir, west of the marsh by the Danube, to the hills at the south end
      // of the plain, where it stops (map.yaml: a reconstruction; no halt between is placed)
      'suleyman-1526-to-mohacs': route('suleyman-1526-to-mohacs', 'Süleyman comes from Osijek to the plain of Mohács, August 1526', 'ottomans',
        [P.osijek, P.darda, P.beli_manastir, [18.64, 45.86], P.plainSouth]),
      // down the right bank by Szekszárd and Bátaszék to Mohács and the plain south of it (Brodarics)
      'louis-1526-to-mohacs': route('louis-1526-to-mohacs', 'Louis II moves from Tolna to the plain of Mohács, August 1526', 'hungary',
        [P.tolna, P.szekszard, P.bataszek, [18.70, 46.10], P.mohacs, P.plainNorth]),
    },
    markers: {
      // on the town; the camp south of it is told in the note, and the card stands on the field
      'mohacs-1526': { lnglat: P.mohacs, icon: 'tent', color: 'hungary', label: 'Mohács',
        image: 'mohacs-plain',
        note: "Louis II's army camps south of the town, August 1526" },
    } },
  { dir: '050-two-kings', id: 'two-kings',
    title: 'Two kings', date: '1526–1528', when: '1526-09',
    bbox: [16.0, 36.5, 36.0, 50.0],
    zones: ['ottomans-1526', 'hungary-1526', 'habsburgs-1526', 'venice-1520', 'poland-1520', 'wallachia-1520', 'moldavia-1520', 'safavids-1520'],
    routes: ['suleyman-1526-return'],
    routeFiles: {
      // up the right bank of the Danube by Szekszárd, Tolna, Paks and Pentele to Buda; over the bridge of boats to
      // Pest; down the left bank by Solt, Kalocsa, Baja, Apatin and Bač to Novi Sad, over to Petrovaradin (Merriman)
      'suleyman-1526-return': route('suleyman-1526-return', 'Süleyman goes from Mohács by Buda and Pest to Petrovaradin, September 1526', 'ottomans',
        [P.mohacs, P.bataszek, P.szekszard, P.tolna, P.paks, P.dunafoldvar, P.pentele, P.ercsi, P.erd, P.buda, P.pest,
          P.dunaharaszti, P.domsod, P.solt, P.kalocsa, P.baja, P.apatin, P.bac, P.futog, P.novi_sad, P.petrovaradin]),
    },
    markers: {
      'buda-1526': { lnglat: P.buda, icon: 'flame', color: 'hungary', label: 'Buda',
        image: 'corvina-codex',
        note: 'Entered by the sultan, September 1526, then burned' },
      'szekesfehervar-1526': { lnglat: P.szekesfehervar, icon: 'crown', color: 'hungary', label: 'Székesfehérvár',
        note: 'Lesser nobles elect and crown Zápolya, November 1526' },
      'pozsony-1526': { lnglat: P.bratislava, icon: 'crown', color: 'hungary', label: 'Bratislava (Pozsony)',
        image: 'ferdinand-i-portrait',
        note: 'Magnates elect Ferdinand king, 17 December 1526' },
      // Tarcal, the field, lies a few kilometres from Tokaj (map.yaml)
      'tokaj-1527': { lnglat: P.tokaj, icon: 'flag', color: 'hungary', label: 'Tokaj',
        note: 'Zápolya beaten at Tarcal nearby, September 1527' },
      // the town of Karaman, which named the province (map.yaml: a reconstruction)
      'karaman-1527': { lnglat: P.karaman, icon: 'flame', color: 'ottomans', label: 'Karaman',
        note: "Kalenderoğlu's rising crushed by İbrahim, June 1527" },
      'istanbul-1528': { lnglat: P.istanbul, icon: 'scroll', color: 'ottomans', label: 'Istanbul',
        note: 'Süleyman recognizes Zápolya as king, February 1528' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/020-mohacs/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no plan text for ' + id);
  const rest = plan.slice(at + 1);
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Mohács"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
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
  const files = Object.entries(p.routeFiles);
  if (files.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of files) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 020: wrote', pages.length, 'pages');
