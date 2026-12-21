// Writes the page files, routes and markers of section 010, serbia-1914. Run from the repo root:
//   node content/ww1-south-1914-1918/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-south-1914-1918/.plan/010-serbia-1914/{pages,map,text}.yaml. The section has no
// phase pages. Marker ids are global in a story, so a marker that several pages show is written once, in the
// story's shared/markers.yaml, in this section's block there.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-south-1914-1918';
const SEC = `${STORY}/pages/010-serbia-1914`;
const HEAD = '# Written by content/ww1-south-1914-1918/.plans/pages010.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places. Towns by the points of the zone generator (.plans/zones.mjs, T). Cer and Jagodnja by their battle cards'
// lnglat. The Kolubara by the coordinates of the article "Battle of Kolubara". The rivers by vertices of the border
// of serbia-1914, which follows the Drina and the Sava. Syrmia is a region: a point in the land between the Sava
// and the Danube, inside the frame of the-drina.
const P = {
  belgrade: [20.46, 44.82], sabac: [19.69, 44.75], loznica: [19.22, 44.53], valjevo: [19.89, 44.27],
  cer: [19.47, 44.62], jagodnja: [19.32, 44.32], kolubara: [20.263, 44.382],
  drina: [19.143, 44.43],              // the lower Drina, between Loznica and Zvornik
  drinaLoznica: [19.179, 44.538],      // the Drina west of Loznica
  drinaUpper: [19.324, 44.264],        // the Drina below Jagodnja
  sava: [19.983, 44.696],              // the Sava between Šabac and Belgrade
  savaSabac: [19.701, 44.808],         // the Sava north of Šabac
  savaMitrovica: [19.619, 44.964],     // the Sava at Mitrovica, where Syrmia begins
  syrmia: [19.75, 45.08],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// The sources of each page: the files text.yaml gives it, as references.urls and the Wikipedia titles name them.
const CITE = {
  'e-book.fwf.ac.at-api-object-o-539-download.txt':
    'Manfried Rauchensteiner, The First World War and the End of the Habsburg Monarchy, 1914-1918 (Böhlau 2014)',
  'archive.org-stream-military-operations-macedonia-vol-1-WebPage-djvu.txt.txt':
    'Cyril Falls, Military Operations: Macedonia, vol. 1 (HMSO 1933)',
  'web.archive.org-web-2022id-https-encyclopedia.1914-1918-online.net-article-serbia.txt':
    'Mile Bjelajac, "Serbia", 1914-1918-online',
  'web.archive.org-web-2022id-https-encyclopedia.1914-1918-online.net-article-montenegro.txt':
    'Radoslav Raspopović, "Montenegro", 1914-1918-online',
  'web.archive.org-d-https-encyclopedia.1914-1918-online.net-article-warfare-1914-1918-south-east-europe.txt':
    'Dmitar Tasić, "Warfare 1914-1918 (South East Europe)", 1914-1918-online',
  'archive.org-stream-fromserbiatojugo00gordrich-fromserbiatojugo00gordrich-djvu.txt.txt':
    'Gordon Gordon-Smith, From Serbia to Jugoslavia (1920)',
};
const text = fs.readFileSync(`${STORY}/.plan/010-serbia-1914/text.yaml`, 'utf8');
const planSources = id => {
  const at = text.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no text plan for ' + id);
  const rest = text.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  return [...block.matchAll(/\{ file: ([^,}\s]+)/g)].map(([, f]) => {
    const name = path.basename(f);
    if (f.startsWith('.wikipedia/')) return `"${name.replace(/\.wiki$/, '').replace(/_/g, ' ')}", Wikipedia`;
    if (!CITE[name]) throw new Error('no citation for ' + f);
    return CITE[name];
  });
};

const pages = [
  { dir: '010-war-on-serbia', id: 'war-on-serbia',
    title: 'War on Serbia', date: '28 July – 11 August 1914', when: '1914-07-28',
    bbox: [17.5, 40.6, 23.5, 46.3],
    zones: ['austria-hungary-1914', 'serbia-1914', 'montenegro-1914', 'bulgaria-1914', 'albania-1913', 'greece-1914'],
    routes: [], routeFiles: {},
    markers: {
      belgrade: { lnglat: P.belgrade, icon: 'bomb', color: 'serbia', label: 'Belgrade', rank: 2,
        image: 'belgrade-shelled-1914', note: 'Shelled from the Danube and Semlin, 29 July 1914' },
      // shown on three pages of different `when`: a label and no note
      drina: { lnglat: P.drina, icon: 'waves', label: 'the Drina', rank: 1, shared: true },
      // shown on two pages of different `when`: a label and no note
      sava: { lnglat: P.sava, icon: 'waves', label: 'the Sava', rank: 1, shared: true },
    } },
  { dir: '020-cer', id: 'cer',
    title: 'Cer', date: '12 – 24 August 1914', when: '1914-08-12',
    bbox: [19.0, 44.3, 20.1, 45.1], battle: 'cer-1914',
    zones: ['austria-hungary-1914', 'serbia-1914'],
    routes: ['austria-hungary-1914-08-fifth-army', 'austria-hungary-1914-08-sava'],
    routeFiles: {
      // reconstruction: over the Drina west of Loznica, into the town, and north-east up to the Cer range; the
      // stations are Bjelajac's and Tasić's, the line from Loznica to Cer is inferred
      'austria-hungary-1914-08-fifth-army': route(
        'The Austro-Hungarian Fifth Army crosses the Drina by Loznica toward Cer, 12–16 August 1914', 'austria-hungary',
        [[19.12, 44.545], P.drinaLoznica, P.loznica, [19.33, 44.585], P.cer]),
      // sourced: across the Sava to Šabac
      'austria-hungary-1914-08-sava': route(
        'Austro-Hungarian troops cross the Sava and take Šabac, Aug. 1914', 'austria-hungary',
        [[19.70, 44.85], P.savaSabac, P.sabac]),
    },
    markers: {
      cer: { lnglat: P.cer, icon: 'mountain', color: 'serbia', label: 'Cer', rank: 1,
        note: 'Serbs throw the invaders back from the range, Aug. 1914' },
      sabac: { lnglat: P.sabac, icon: 'castle', color: 'serbia', label: 'Šabac', rank: 2,
        note: 'Taken by the invaders, and lost again by 24 Aug. 1914' },
      // shown on two pages of different `when`: a label and no note
      loznica: { lnglat: P.loznica, icon: 'flag', color: 'serbia', label: 'Loznica', rank: 2, shared: true },
      drina: null,
    } },
  { dir: '030-the-drina', id: 'the-drina',
    title: 'The Drina', date: '7 – 24 September 1914', when: '1914-09-07',
    bbox: [18.9, 44.0, 20.3, 45.2], battle: 'drina-1914',
    zones: ['austria-hungary-1914', 'serbia-1914', 'montenegro-1914'],
    routes: ['serbia-1914-09-syrmia', 'austria-hungary-1914-09-sixth-army'],
    routeFiles: {
      // sourced: Falls has the Serbian First Army cross the Sava into Syrmia on 6 September
      'serbia-1914-09-syrmia': route(
        'The Serbian First Army crosses the Sava into Syrmia, 6 September 1914', 'serbia',
        [[19.64, 44.92], P.savaMitrovica, P.syrmia]),
      // reconstruction: over the Drina below Jagodnja and up to its ridges, where the card stands; the crossing
      // place is inferred
      'austria-hungary-1914-09-sixth-army': route(
        'The Austro-Hungarian Sixth Army crosses the Drina to Jagodnja, September 1914', 'austria-hungary',
        [[19.27, 44.25], P.drinaUpper, P.jagodnja]),
    },
    markers: {
      drina: null,
      syrmia: { lnglat: P.syrmia, icon: 'flag', color: 'austria-hungary', label: 'Syrmia', rank: 1,
        note: 'Serbian First Army crosses in, 6 September; out by the 14th' },
      sava: null,
      loznica: null,
    } },
  { dir: '040-kolubara', id: 'kolubara',
    title: 'Kolubara', date: '31 October – 22 December 1914', when: '1914-10-31',
    bbox: [19.0, 43.9, 20.8, 45.0], battle: 'kolubara-1914',
    zones: ['austria-hungary-1914', 'serbia-1914', 'montenegro-1914'],
    routes: ['austria-hungary-1914-11-advance', 'serbia-1914-12-belgrade'],
    routeFiles: {
      // reconstruction: from the front of the-drina on the river east to Valjevo, and on to the Kolubara line; only
      // the places are Rauchensteiner's
      'austria-hungary-1914-11-advance': route(
        'The Austro-Hungarian Fifth and Sixth Armies advance from the Drina by Valjevo to the Kolubara, November 1914',
        'austria-hungary', [P.drinaUpper, [19.55, 44.27], P.valjevo, [20.08, 44.33], P.kolubara]),
      // reconstruction: from the Kolubara line north to Belgrade; Falls gives the two ends, the road is inferred
      'serbia-1914-12-belgrade': route(
        'The Serbian counter-attack from the Kolubara to Belgrade, 3–15 December 1914', 'serbia',
        [P.kolubara, [20.33, 44.58], P.belgrade]),
    },
    markers: {
      kolubara: { lnglat: P.kolubara, icon: 'waves', color: 'serbia', label: 'the Kolubara', rank: 1,
        note: 'Serbian counter-attack breaks the invaders, 3 December 1914' },
      valjevo: { lnglat: P.valjevo, icon: 'castle', color: 'serbia', label: 'Valjevo', rank: 2,
        note: 'Entered by the Austro-Hungarians, 15 November 1914' },
      'belgrade-retaken': { lnglat: P.belgrade, icon: 'flag', color: 'serbia', label: 'Belgrade', rank: 2,
        image: 'belgrade-retaken-1914', note: 'Serbian cavalry rides back in, 15 December 1914' },
    } },
];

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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Serbia, July – December 1914"\n');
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
  const own = Object.entries(p.markers).filter(([, m]) => m && !m.shared);
  if (own.length) fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + own.map(([id, m]) => yamlMarker(id, m)).join(''));
  if (Object.keys(p.routeFiles).length) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles)) {
      fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
    }
  }
}
// This section's block of shared/markers.yaml, written in place: the other sections' blocks stay as they are.
{
  const SHARED = `${STORY}/shared/markers.yaml`;
  const shared = {};
  for (const p of pages) for (const [id, m] of Object.entries(p.markers)) if (m && m.shared) shared[id] = m;
  const block = '# --- 010 serbia-1914 ---\n' +
    Object.entries(shared).map(([id, m]) => yamlMarker(id, m)).join('') + '# --- end 010 ---\n';
  let s = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
  const re = /# --- 010 serbia-1914 ---\n[\s\S]*?# --- end 010 ---\n/;
  s = re.test(s) ? s.replace(re, block) : s + (s && !s.endsWith('\n') ? '\n' : '') + block;
  fs.writeFileSync(SHARED, s);
}
console.log('section 010: wrote', pages.length, 'pages');
