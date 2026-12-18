// Writes the page files, routes and markers of section 020, tannenberg-and-rawa. Run from the repo root:
//   node content/ww1-east-1914-1916/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-east-1914-1916/.plan/020-tannenberg-and-rawa/{pages,map,text}.yaml. The numbers
// 020 to 040 are left to the three Tannenberg phase pages, which the battle implementor writes.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-east-1914-1916';
const SEC = `${STORY}/pages/020-tannenberg-and-rawa`;
const HEAD = '# Written by content/ww1-east-1914-1916/.plans/pages020.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, [lng, lat], from the coordinates (Wikidata P625) of each place's English Wikipedia article under its
// name of today; fetched 18 December 2026. A river or a lake is placed on the stretch the page's event turns on.
const P = {
  ortelsburg: [21.0, 53.5667],        // Szczytno
  soldau: [20.1833, 53.2333],         // Działdowo
  neidenburg: [20.425, 53.3583],      // Nidzica
  lahna: [20.4067, 53.4388],          // Łyna, the village (Wikidata Q384247)
  hohenstein: [20.2833, 53.5833],     // Olsztynek
  bischofsburg: [20.9569, 53.8647],   // Biskupiec
  allenstein: [20.4942, 53.78],       // Olsztyn
  tannenberg: [20.1358, 53.4961],     // Stębark
  lotzen: [21.7589, 54.04],           // Giżycko
  lakes: [21.7847, 53.9833],          // Lake Niegocin, the lake south of Lötzen, for the Masurian Lakes
  allenburg: [21.1922, 54.4925],      // Druzhba, Pravdinsky District (names.yaml); Pravdinsk is Friedland
  widminnen: [22.0333, 53.9833],      // Wydminy
  lyck: [22.3528, 53.8228],           // Ełk
  goldap: [22.3036, 54.3063],         // Gołdap
  insterburg: [21.8167, 54.6333],     // Chernyakhovsk
  rawaRuska: [23.6167, 50.25],        // Rava-Ruska
  lemberg: [24.0316, 49.842],         // Lviv
  komarow: [23.4833, 50.6333],        // Komarów-Osada
  niemirow: [23.4344, 50.1039],       // Nemyriv, Lviv Oblast
  przemysl: [22.7842, 49.7835],       // Przemyśl
  jaroslau: [22.6778, 50.0162],       // Jarosław
  biala: [20.9133, 50.0363],          // Biała, at its mouth in the Dunajec by Tarnów
  // the rivers, on the story's ground files (.plan/ground/san.geojson, dunajec.geojson)
  sanRawa: [22.599, 50.161],          // the San below Jaroslau, the line the armies were ordered back behind
  dunajec: [20.836, 49.891],          // the Dunajec in the foothills, where the armies stood in late September
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-tannenberg', id: 'tannenberg',
    title: 'Tannenberg', date: '26 August 1914', when: '1914-08-26',
    bbox: [19.4, 52.9, 21.6, 54.1], battle: 'tannenberg-1914',
    zones: ['germany-1914', 'russia-1914'],
    routes: ['second-army-aug-1914'],
    routeFiles: {
      // sourced: the stations are the plan's (020.1); the line runs straight between them, by the road north
      'second-army-aug-1914': route("Samsonov's Russian Second Army moves on Hohenstein, 22 – 23 August 1914", 'russia',
        [P.neidenburg, P.lahna, P.hohenstein]),
    },
    markers: {
      ortelsburg: { shared: true, lnglat: P.ortelsburg, icon: 'flag', color: 'russia', label: 'Ortelsburg',
        note: 'Taken by the Russian VI Corps, August 1914' },
      soldau: { shared: true, lnglat: P.soldau, icon: 'map-pin', color: 'germany', label: 'Soldau' },
      neidenburg: { shared: true, lnglat: P.neidenburg, icon: 'map-pin', color: 'germany', label: 'Neidenburg' },
      bischofsburg: { shared: true, lnglat: P.bischofsburg, icon: 'flag', color: 'germany', label: 'Bischofsburg',
        note: 'The Russian VI Corps sent here, apart, 24 August 1914' },
      allenstein: { shared: true, lnglat: P.allenstein, icon: 'map-pin', color: 'germany', label: 'Allenstein', rank: 2 },
      tannenberg: { shared: true, lnglat: P.tannenberg, icon: 'landmark', color: 'germany', label: 'Tannenberg', rank: 1 },
    } },
  { dir: '050-first-masurian-lakes', id: 'first-masurian-lakes',
    title: 'The First Masurian Lakes', date: '2 – 16 September 1914', when: '1914-09-02',
    bbox: [20.6, 53.6, 22.9, 54.9], battle: 'first-masurian-lakes-1914',
    zones: ['germany-1914', 'russia-1914'],
    routes: ['german-flank-sep-1914'],
    routeFiles: {
      // sourced: Lötzen, Widminnen and Lyck are Ludendorff's and the article's (020.22); straight between them
      'german-flank-sep-1914': route('The German I and XVII Corps go round the Russian southern flank, September 1914',
        'germany', [P.lotzen, P.widminnen, P.lyck]),
    },
    markers: {
      'masurian-lakes-sep': { lnglat: P.lakes, icon: 'waves', color: 'germany', label: 'the Masurian Lakes',
        note: 'German corps pass through the lakes, 7 to 9 September 1914' },
      allenburg: { lnglat: P.allenburg, icon: 'flag', color: 'germany', label: 'Allenburg',
        note: "On the Russian First Army's line, early September 1914" },
      widminnen: { lnglat: P.widminnen, icon: 'flag', color: 'germany', label: 'Widminnen',
        note: 'German I Corps takes up to 1,000 prisoners, September 1914' },
      lyck: { lnglat: P.lyck, icon: 'map-pin', color: 'germany', label: 'Lyck',
        note: 'German corps strike towards it, September 1914' },
      'goldap-sep': { lnglat: P.goldap, icon: 'flag', color: 'germany', label: 'Goldap',
        note: 'Taken by the German I Reserve Corps, 10 September 1914' },
      'insterburg-sep': { lnglat: P.insterburg, icon: 'map-pin', color: 'germany', label: 'Insterburg',
        note: 'The German I Reserve Corps advances on it, September 1914' },
    } },
  { dir: '060-rawa', id: 'rawa',
    title: 'Rawa', date: '3 – 11 September 1914', when: '1914-09-03',
    bbox: [22.2, 49.5, 24.5, 51.0], battle: 'rawa-1914',
    zones: ['austria-hungary-sep-1914', 'russia-1914', 'russia-occupied-sep-1914'],
    routes: ['fifth-army-sep-1914'],
    routeFiles: {
      // sourced: from Komarów south-west into the rear at Rawa Ruska (020.28); straight between the two
      'fifth-army-sep-1914': route("Plehve's Russian Fifth Army moves from Komarów on Rawa Ruska, September 1914",
        'russia', [P.komarow, P.rawaRuska]),
    },
    markers: {
      'rawa-ruska': { lnglat: P.rawaRuska, icon: 'flag', color: 'austria-hungary', label: 'Rawa Ruska',
        note: 'Russian Fifth Army in the Austro-Hungarian rear, Sept. 1914' },
      'lemberg-sep': { lnglat: P.lemberg, icon: 'castle', color: 'russia', label: 'Lemberg',
        note: 'Taken by the Russian Third Army, 3 September 1914' },
      'komarow-sep': { lnglat: P.komarow, icon: 'flag', color: 'russia', label: 'Komarów',
        note: 'The Russian Fifth Army sets out from here, 4 September 1914' },
      niemirow: { lnglat: P.niemirow, icon: 'map-pin', color: 'austria-hungary', label: 'Niemirów',
        note: "Austro-Hungarian Fourth Army's right, 5 September 1914" },
      'san-sep': { shared: true, lnglat: P.sanRawa, icon: 'waves', label: 'the San' },
    } },
  { dir: '070-przemysl-besieged', id: 'przemysl-besieged',
    title: 'Przemyśl Besieged', date: '16 September 1914', when: '1914-09-16',
    bbox: [20.2, 49.3, 23.5, 50.5],
    zones: ['austria-hungary-late-sep-1914', 'russia-1914', 'russia-occupied-late-sep-1914'],
    routes: [],
    routeFiles: {},
    markers: {
      'przemysl-sep': { lnglat: P.przemysl, icon: 'castle', color: 'austria-hungary', label: 'Przemyśl', rank: 2,
        image: 'przemysl-1914-fort',
        note: 'The fortress left to hold out alone, 16 September 1914' },
      'san-sep': 'shared',   // defined once, in shared/markers.yaml
      dunajec: { lnglat: P.dunajec, icon: 'waves', color: 'austria-hungary', label: 'the Dunajec',
        note: 'The Austro-Hungarian armies go back to it, September 1914' },
      biala: { lnglat: P.biala, icon: 'waves', color: 'austria-hungary', label: 'the Biała',
        note: 'The Austro-Hungarian armies go back to it, September 1914' },
      jaroslau: { lnglat: P.jaroslau, icon: 'flag', color: 'russia', label: 'Jaroslau',
        note: "Taken by Plehve; Przemyśl's railway cut, September 1914" },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/020-tannenberg-and-rawa/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no text plan for ' + id);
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
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Tannenberg and Rawa"\n');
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
    HEAD + Object.entries(p.markers).filter(([, m]) => typeof m === 'object' && !m.shared)
      .map(([id, m]) => yamlMarker(id, m)).join(''));
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
// A marker that pages of other sections or the Tannenberg phase pages also show is defined once, in the story's
// shared/markers.yaml. The file is shared with other generators: only this section's ids are rewritten there.
const SHARED = `${STORY}/shared/markers.yaml`;
const mine = new Map();
for (const p of pages) for (const [id, m] of Object.entries(p.markers)) if (typeof m === 'object' && m.shared) mine.set(id, m);
const text = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
// Our markers stay where they stand in the file, as one block in the place of the first of them, so a rerun
// changes nothing that another generator wrote, nor the order: a file with none of them gets the block at its end.
const ours = [...mine].map(([id, m]) => '# pages020.mjs\n' + yamlMarker(id, m)).join('');
const out = [];
let placed = false, skip = false;
for (const line of (text || '# The markers that pages of more than one section show, each defined once.\n')
  .replace(/\n$/, '').split('\n')) {
  if (/^[^\s#]/.test(line)) {
    skip = mine.has(line.slice(0, line.indexOf(':')).replace(/['"]/g, '').trim());
    if (skip) {
      if (out.length && out[out.length - 1] === '# pages020.mjs') out.pop();
      if (!placed) { out.push(ours.replace(/\n$/, '')); placed = true; }
      continue;
    }
  } else if (skip && /^\s/.test(line)) continue;
  else skip = false;
  out.push(line);
}
if (out.length && out[out.length - 1] === '# pages020.mjs') out.pop();
if (!placed && ours) out.push(ours.replace(/\n$/, ''));
fs.writeFileSync(SHARED, out.join('\n') + '\n');
console.log('section 020: wrote', pages.length, 'pages');
