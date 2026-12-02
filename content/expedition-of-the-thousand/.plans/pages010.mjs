// Writes the page files, routes and markers of section 010, italy-divided. Run from the repo root:
//   node content/expedition-of-the-thousand/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/expedition-of-the-thousand/.plan/010-italy-divided/{pages,map}.yaml. The zones are the
// map keeper's (zones.mjs); this script draws none. The comment over each route says what its line follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/expedition-of-the-thousand';
const SEC = `${STORY}/pages/010-italy-divided`;
const HEAD = '# Written by content/expedition-of-the-thousand/.plans/pages010.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the plan's coordinates (map.yaml, each marker's `what`) where it gives them, else the town's own.
const P = {
  nice: [7.27, 43.70], rome1849: [12.461, 41.886], sanMarino: [12.447, 43.936], mandriole: [12.24, 44.58],
  // the column left from under the Porta San Giovanni (010.33), across the city from the marker on the Janiculum
  romeGate: [12.509, 41.886],
  tivoli: [12.798, 41.963], terni: [12.646, 42.563], todi: [12.407, 42.782], orvieto: [12.111, 42.718],
  montepulciano: [11.785, 43.093], arezzo: [11.880, 43.463], citerna: [12.115, 43.498],
  cesenatico: [12.400, 44.199],
  // the landing about four miles north of Magnavacca, today Porto Garibaldi (12.245, 44.677), not at the port:
  // Trevelyan, ch. XV, note 1. The route keeps off the port's point.
  landing: [12.243, 44.733],
  turin: [7.686, 45.070], milan: [9.190, 45.464], venice: [12.335, 45.438], florence: [11.256, 43.769],
  rome: [12.453, 41.902], naples: [14.268, 40.852], palermo: [13.361, 38.116],
  castelletto: [8.637, 45.718], sestoCalende: [8.633, 45.726], varese: [8.825, 45.820], sanFermo: [9.044, 45.809],
  como: [9.085, 45.810],
  magenta: [8.884, 45.465], solferino: [10.566, 45.372], sanMartino: [10.553, 45.437], villafranca: [10.845, 45.354],
  bologna: [11.343, 44.494], chambery: [5.917, 45.564], gancia: [13.370, 38.117],
};

const route = (id, name, color, coords) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-garibaldi-before-1859', id: 'garibaldi-before-1859',
    title: 'Garibaldi Before 1859', date: '1807 – 1849', when: '1849-04-30',
    bbox: [6.6, 41.3, 13.6, 45.2],
    // no zones: no claim gives the borders of 1849 (map.yaml, `bare`)
    zones: [],
    routes: ['garibaldi-1849-retreat'],
    routeFiles: {
      // Trevelyan's stations in his order (Defence of the Roman Republic, ch. XII-XV). Out of Rome east to Tivoli,
      // north up the Tiber country by Terni, Todi and Orvieto, into Tuscany by Montepulciano and Arezzo, east over
      // the Apennines by Citerna to San Marino and down to Cesenatico; the line between stations is drawn by the
      // roads for legibility. From Cesenatico the column put to sea: the leg runs off the coast to the landing four
      // miles north of Magnavacca, as the plan's `why` says; from there the party was rowed south across the lagoon
      // to the Chiavica di Mezzo on its southern shore and carted to the farm at Mandriole (Trevelyan, ch. XV).
      'garibaldi-1849-retreat': route('garibaldi-1849-retreat',
        "Giuseppe Garibaldi's column leaves Rome for San Marino and the coast, July – August 1849", 'garibaldi',
        [P.romeGate, [12.62, 41.93], P.tivoli, [12.72, 42.20], [12.66, 42.42], P.terni, [12.52, 42.68], P.todi,
          [12.25, 42.76], P.orvieto, [11.93, 42.92], P.montepulciano, [11.82, 43.30], P.arezzo, P.citerna,
          [12.22, 43.70], [12.36, 43.85], P.sanMarino, [12.42, 44.07], P.cesenatico,
          [12.44, 44.26], [12.40, 44.40], [12.36, 44.55], [12.31, 44.66], [12.29, 44.72], P.landing,
          [12.20, 44.70], [12.19, 44.64], [12.22, 44.60], P.mandriole]),
    },
    markers: {
      nice: { lnglat: P.nice, icon: 'home', color: 'garibaldi', label: 'Nice', rank: 3,
        note: 'Giuseppe Garibaldi is born here, 4 July 1807' },
      'rome-1849': { lnglat: P.rome1849, icon: 'shield', color: 'garibaldi', label: 'Rome', rank: 5,
        image: 'san-pancrazio-1849-0e3874',
        note: 'Garibaldi beats the French at San Pancrazio, 30 April 1849' },
      'san-marino': { lnglat: P.sanMarino, icon: 'flag', label: 'San Marino', rank: 4,
        note: "Garibaldi's column reaches the republic, late July 1849" },
      mandriole: { lnglat: P.mandriole, icon: 'cross', color: 'garibaldi', label: 'Mandriole', rank: 4,
        image: 'anita-garibaldi-portrait-5dff62',
        note: 'By one account Anita Garibaldi dies here, 4 August 1849' },
    } },
  { dir: '020-italy-in-1859', id: 'italy-in-1859',
    title: 'Italy in 1859', date: 'January 1859', when: '1859-01',
    bbox: [6.0, 37.4, 18.6, 46.8],
    zones: ['piedmont-1859', 'austria-1859', 'parma-1859', 'modena-1859', 'tuscany-1859', 'papal-1859',
      'two-sicilies-1859'],
    routes: [],
    routeFiles: {},
    markers: {
      turin: { lnglat: P.turin, icon: 'crown', color: 'piedmont-sardinia', label: 'Turin', rank: 5,
        image: 'cavour-portrait-83eaf5',
        note: "Victor Emmanuel II's capital; Count Cavour governs, 1859" },
      milan: { lnglat: P.milan, icon: 'landmark', color: 'austria', label: 'Milan', rank: 4,
        note: 'Austria rules Lombardy-Venetia from here, 1859' },
      venice: { lnglat: P.venice, icon: 'landmark', color: 'austria', label: 'Venice', rank: 3,
        note: "Venetia's chief city, under Austria in 1859" },
      florence: { lnglat: P.florence, icon: 'crown', color: 'tuscany', label: 'Florence', rank: 3,
        note: 'Seat of the Grand Duke of Tuscany, 1859' },
      rome: { lnglat: P.rome, icon: 'church', color: 'papal', label: 'Rome', rank: 4,
        note: 'Seat of Pius IX, ruler of the Papal States, 1859' },
      naples: { lnglat: P.naples, icon: 'crown', color: 'two-sicilies', label: 'Naples', rank: 4,
        image: 'ferdinand-ii-two-sicilies-portrait-898557',
        note: "Ferdinand II's capital; he dies on 22 May 1859" },
      palermo: { lnglat: P.palermo, icon: 'landmark', color: 'two-sicilies', label: 'Palermo', rank: 3,
        note: 'Chief city of Sicily, in the Two Sicilies, 1859' },
    } },
  { dir: '030-the-war-of-1859', id: 'the-war-of-1859',
    title: 'The War of 1859', date: 'April – July 1859', when: '1859-04-29',
    bbox: [8.2, 44.9, 11.4, 46.1], battle: 'solferino-1859',
    zones: ['piedmont-1859', 'austria-1859', 'parma-1859', 'modena-1859', 'tuscany-1859', 'papal-1859',
      'two-sicilies-1859'],
    routes: ['garibaldi-1859-alps', 'allies-1859-magenta-solferino'],
    routeFiles: {
      // Trevelyan's stations in his order (Garibaldi and the Thousand, ch. V): over the Ticino by night from
      // Castelletto to Sesto Calende, north-east to Varese, east to San Fermo and down to Como; the line between
      // them follows the roads, drawn for legibility
      'garibaldi-1859-alps': route('garibaldi-1859-alps',
        "Giuseppe Garibaldi's Cacciatori delle Alpi cross the Ticino to Varese and Como, May 1859", 'garibaldi',
        [P.castelletto, P.sestoCalende, [8.72, 45.77], P.varese, [8.94, 45.80], P.sanFermo, P.como]),
      // a reconstruction: Bolton King gives Magenta, Milan and Solferino and no road, so the line joins the three
      'allies-1859-magenta-solferino': route('allies-1859-magenta-solferino',
        'The French and Piedmontese army marches from Magenta by Milan to Solferino, June 1859', 'france',
        [P.magenta, P.milan, P.solferino]),
    },
    markers: {
      magenta: { lnglat: P.magenta, icon: 'flag', color: 'france', label: 'Magenta', rank: 4,
        image: 'magenta-1859-painting-2f19b3',
        note: 'The French and Piedmontese beat Ferenc Gyulai, 4 June 1859' },
      varese: { lnglat: P.varese, icon: 'flag', color: 'garibaldi', label: 'Varese', rank: 3,
        note: 'The Cacciatori delle Alpi beat Karl von Urban, late May 1859' },
      'san-fermo': { lnglat: P.sanFermo, icon: 'flag', color: 'garibaldi', label: 'San Fermo', rank: 3,
        image: 'cacciatori-delle-alpi-1859-681c0f',
        note: 'The Cacciatori delle Alpi take the heights, 27 May 1859' },
      solferino: { lnglat: P.solferino, icon: 'flag', color: 'france', label: 'Solferino', rank: 2,
        note: 'The French take the heights of Solferino, 24 June 1859' },
      'san-martino': { lnglat: P.sanMartino, icon: 'shield', color: 'piedmont-sardinia', label: 'San Martino', rank: 3,
        note: "The Piedmontese fight Benedek's corps all day, 24 June 1859" },
      villafranca: { lnglat: P.villafranca, icon: 'handshake', label: 'Villafranca', rank: 4,
        note: 'Napoleon III and Franz Joseph agree the peace, July 1859' },
    } },
  { dir: '040-nice-and-savoy', id: 'nice-and-savoy',
    title: 'Nice and Savoy', date: 'March – April 1860', when: '1860-03-11',
    bbox: [5.5, 37.6, 18.6, 46.8],
    zones: ['piedmont-1860', 'austria-venetia-1859', 'france-nice-savoy-1860', 'papal-1860', 'two-sicilies-1859'],
    routes: [],
    routeFiles: {},
    markers: {
      'florence-plebiscite': { lnglat: P.florence, icon: 'vote', color: 'piedmont-sardinia', label: 'Florence', rank: 4,
        image: 'tuscany-plebiscite-1860-cf0c14',
        note: 'Tuscany votes to join Piedmont, 11–12 March 1860' },
      bologna: { lnglat: P.bologna, icon: 'vote', color: 'piedmont-sardinia', label: 'Bologna', rank: 3,
        note: 'Emilia votes to join Piedmont, 11–12 March 1860' },
      'nice-1860': { lnglat: P.nice, icon: 'scroll-text', color: 'france', label: 'Nice', rank: 5,
        image: 'nice-1860-cession-972c29',
        note: 'Ceded to France by the Treaty of Turin, 24 March 1860' },
      chambery: { lnglat: P.chambery, icon: 'scroll-text', color: 'france', label: 'Chambéry', rank: 3,
        note: 'Savoy is ceded to France with Nice, 24 March 1860' },
      gancia: { lnglat: P.gancia, icon: 'bell', color: 'two-sicilies', label: 'Gancia convent', rank: 5,
        image: 'gancia-convent-palermo-f5d3bc',
        note: 'Its bell starts a revolt, put down by troops, 4 April 1860' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/010-italy-divided/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page ' + id + ' in text.yaml');
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z0-9-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30) throw new Error(`${id}: label over 30`);
  if (m.note.length > 60) throw new Error(`${id}: note over 60 (${m.note.length})`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Italy Divided"\n');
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
  const routes = Object.entries(p.routeFiles);
  if (routes.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of routes) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 010: wrote', pages.length, 'pages');
