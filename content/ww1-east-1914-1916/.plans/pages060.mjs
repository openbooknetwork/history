// Writes the page files, routes and markers of section 060, the-great-retreat. Run from the repo root:
//   node content/ww1-east-1914-1916/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-east-1914-1916/.plan/060-the-great-retreat/{pages,map,text}.yaml. Every route is a
// reconstruction: the sources give the stations and no road, and the comment over each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-east-1914-1916';
const SEC = `${STORY}/pages/060-the-great-retreat`;
const PLAN = `${STORY}/.plan/060-the-great-retreat`;
const HEAD = '# Written by content/ww1-east-1914-1916/.plans/pages060.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places. Those the zone generator has (zones.mjs) take its points, so a marker stands where its zone puts the town.
// The rest are OpenStreetMap's (Nominatim), since Wikipedia's servers refused every request on 18 December 2026.
// The two river markers and the Windau station stand on the courses of .plan/ground and Natural Earth.
const P = {
  // zones.mjs
  warsaw: [21.01, 52.23], radom: [21.15, 51.40], lublin: [22.57, 51.25], chelm: [23.47, 51.13],
  ivangorod: [21.85, 51.56], novogeorgievsk: [20.70, 52.43], libau: [21.01, 56.51], kovno: [23.90, 54.90],
  brest: [23.66, 52.08], kovel: [24.72, 51.21], riga: [24.11, 56.95], mogilev: [30.33, 53.90],
  // OpenStreetMap
  baranovichi: [26.018, 53.132], przasnysz: [20.88, 53.019], pultusk: [21.084, 52.705], rozan: [21.399, 52.889],
  shavli: [23.316, 55.934], mitau: [23.729, 56.652], uxkull: [24.498, 56.838], friedrichstadt: [25.08, 56.616],
  krasnystaw: [23.17, 50.983], byelsk: [23.193, 52.769],
  // the Narew near Ostrołęka, between the breakthrough and the crossings (.plan/ground/narew.geojson)
  narew: [21.552, 53.079],
  // the Bug below its bend at Brok, north-east of Warsaw (.plan/ground/bug.geojson)
  bug: [21.821, 52.693],
  // the Windau where it bends east to Kuršėnai, west of Shavli (Natural Earth, Venta)
  windau: [22.862, 56.078],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-baranovichi-council', id: 'baranovichi-council',
    bbox: [17.0, 49.5, 28.5, 55.5],
    zones: ['germany-1914', 'austria-hungary-1915', 'russia-dec-1914', 'romania-1914',
      'central-powers-occupied-dec-1914', 'russia-occupied-1915'],
    routes: [], routeFiles: {},
    markers: {
      'warsaw-jul-1915': { lnglat: P.warsaw, icon: 'flag', color: 'russia', label: 'Warsaw', rank: 2,
        note: 'The Russians plan to give up the salient, July 1915' },
      baranovichi: { lnglat: P.baranovichi, icon: 'landmark', color: 'russia', label: 'Baranovichi', rank: 1 },
    } },
  { dir: '020-bug-and-narew', id: 'bug-and-narew',
    bbox: [19.5, 51.8, 23.5, 53.9], battle: 'bug-narew-1915',
    zones: ['germany-1914', 'austria-hungary-1915', 'russia-dec-1914', 'central-powers-occupied-dec-1914'],
    routes: ['gallwitz-1915-narew'],
    routeFiles: {
      // only the two ends are given: straight south from the breakthrough at Przasnysz to the crossing at Pułtusk
      'gallwitz-1915-narew': route("Max von Gallwitz's army attacks from Przasnysz to Pułtusk, July 1915", 'germany',
        [P.przasnysz, [20.98, 52.86], P.pultusk]),
    },
    markers: {
      'przasnysz-1915': { lnglat: P.przasnysz, icon: 'flag', color: 'germany', label: 'Przasnysz',
        note: 'The Russian line breaks on both sides, 13 July 1915' },
      pultusk: { lnglat: P.pultusk, icon: 'flag', color: 'germany', label: 'Pułtusk', rank: 2,
        note: 'German bridgehead over the Narew, 23 July 1915' },
      rozan: { lnglat: P.rozan, icon: 'flag', color: 'germany', label: 'Różan', rank: 1,
        note: 'Stormed with Pułtusk, 23 July 1915' },
      'narew-1915': { lnglat: P.narew, icon: 'waves', color: 'russia', label: 'the Narew',
        note: 'Russian First and Twelfth Armies fall back, 17 July 1915' },
      'bug-1915': { lnglat: P.bug, icon: 'waves', color: 'russia', label: 'the Bug',
        note: 'The Russian army draws back beyond it, August 1915' },
    } },
  { dir: '030-riga-schaulen', id: 'riga-schaulen',
    bbox: [20.5, 54.8, 26.5, 57.6], battle: 'riga-schaulen-1915',
    zones: ['germany-1914', 'russia-dec-1914', 'central-powers-occupied-dec-1914'],
    routes: ['niemen-army-1915'],
    routeFiles: {
      // the three places joined: across the Windau where it bends east, south-east to Shavli, north-east to Mitau
      'niemen-army-1915': route("Otto von Below's Army of the Niemen marches by Shavli to Mitau, July 1915", 'germany',
        [P.windau, [23.10, 56.00], P.shavli, [23.50, 56.30], P.mitau]),
    },
    markers: {
      shavli: { lnglat: P.shavli, icon: 'flag', color: 'germany', label: 'Shavli',
        note: 'The Russian Fifth Army is beaten and falls back, July 1915' },
      mitau: { lnglat: P.mitau, icon: 'flag', color: 'germany', label: 'Mitau', image: 'mitau-1915',
        note: 'Given up by the Russian army and taken, 1 August 1915' },
      libau: { lnglat: P.libau, icon: 'anchor', color: 'germany', label: 'Libau',
        note: 'Taken by German cavalry with hardly a fight, 7 May 1915' },
      riga: { lnglat: P.riga, icon: 'shield', color: 'russia', label: 'Riga', rank: 2,
        note: 'The Russians hold a bridgehead south of it, September 1915' },
      uxkull: { lnglat: P.uxkull, icon: 'flag', color: 'germany', label: 'Uxküll', rank: 1,
        note: 'The Germans reach the Dvina here, early September 1915' },
      friedrichstadt: { lnglat: P.friedrichstadt, icon: 'flag', color: 'germany', label: 'Friedrichstadt',
        note: 'The Germans reach the Dvina here, early September 1915' },
    } },
  { dir: '040-fall-of-warsaw', id: 'fall-of-warsaw',
    bbox: [20.0, 50.6, 24.2, 52.6],
    zones: ['germany-1914', 'austria-hungary-1915', 'russia-dec-1914', 'central-powers-occupied-dec-1914',
      'russia-occupied-1915'],
    routes: ['mackensen-1915-lublin'],
    routeFiles: {
      // only the two ends are given: straight north-west from Krasnystaw to Lublin
      'mackensen-1915-lublin': route("August von Mackensen's Eleventh Army takes Krasnystaw and Lublin, July 1915",
        'germany', [P.krasnystaw, [22.87, 51.12], P.lublin]),
    },
    markers: {
      'krasnystaw-1915': { lnglat: P.krasnystaw, icon: 'flag', color: 'germany', label: 'Krasnystaw',
        note: 'August von Mackensen breaks the Russian line, 16 July 1915' },
      chelm: { lnglat: P.chelm, icon: 'flag', color: 'germany', label: 'Chełm',
        note: 'Given up by the Russian Third Army, 1 August 1915' },
      radom: { lnglat: P.radom, icon: 'flag', color: 'germany', label: 'Radom',
        note: "Taken by Remus von Woyrsch's detachment, July 1915" },
      'lublin-1915': { lnglat: P.lublin, icon: 'flag', color: 'germany', label: 'Lublin',
        note: 'Given up by the Russian Fourth Army, night of 31 July 1915' },
      'ivangorod-1915': { lnglat: P.ivangorod, icon: 'castle', color: 'germany', label: 'Ivangorod',
        note: 'The Russian army gives up the fortress, early August 1915' },
      'warsaw-1915': { lnglat: P.warsaw, icon: 'flag', color: 'germany', label: 'Warsaw',
        image: 'warsaw-german-entry-1915', note: 'The German Ninth Army marches in, 5 August 1915' },
    } },
  { dir: '050-novogeorgievsk', id: 'novogeorgievsk',
    bbox: [20.2, 52.1, 21.3, 52.7], battle: 'novogeorgievsk-1915',
    zones: ['russia-aug-1915', 'central-powers-occupied-aug-1915'],
    routes: [], routeFiles: {},
    markers: {
      novogeorgievsk: { lnglat: P.novogeorgievsk, icon: 'castle', color: 'germany', label: 'Novogeorgievsk',
        note: 'The garrison gives up to the German army, August 1915' },
    } },
  { dir: '060-kovno-and-brest', id: 'kovno-and-brest',
    bbox: [22.0, 50.8, 31.0, 55.5],
    zones: ['germany-1914', 'russia-aug-1915', 'central-powers-occupied-aug-1915', 'austria-hungary-1915',
      'romania-1914', 'russia-occupied-1915'],
    routes: ['stavka-1915-mogilev'],
    routeFiles: {
      // only the two ends are given: straight east from Baranovichi to Mogilev
      'stavka-1915-mogilev': route('The Russian army\u2019s Stavka moves to Mogilev, August 1915', 'russia',
        [P.baranovichi, [28.20, 53.52], P.mogilev]),
    },
    markers: {
      kovno: { lnglat: P.kovno, icon: 'castle', color: 'germany', label: 'Kovno', image: 'kovno-fortress-1915',
        note: 'The fortress falls to the German Tenth Army, August 1915' },
      'brest-litovsk': { lnglat: P.brest, icon: 'castle', color: 'germany', label: 'Brest-Litovsk',
        note: 'The Russian army loses the citadel, 26 August 1915' },
      kovel: { lnglat: P.kovel, icon: 'flag', color: 'russia', label: 'Kovel',
        note: 'Given up by the Russian army, 21 August 1915' },
      baranovichi: { lnglat: P.baranovichi, icon: 'landmark', color: 'russia', label: 'Baranovichi' },
      mogilev: { lnglat: P.mogilev, icon: 'landmark', color: 'russia', label: 'Mogilev',
        note: "Stavka's new seat, by 7 September 1915" },
      byelsk: { lnglat: P.byelsk, icon: 'users', color: 'russia', label: 'Byelsk', image: 'refugees-1915',
        note: 'Twenty miles of refugees go east with the army, August 1915' },
    } },
];

// The title, date and when of each page are the plan's (pages.yaml), and its sources too (text.yaml).
const planPages = Object.fromEntries(yaml.load(fs.readFileSync(`${PLAN}/pages.yaml`, 'utf8')).map(p => [p.id, p]));
const text = yaml.load(fs.readFileSync(`${PLAN}/text.yaml`, 'utf8'));
const when = w => (w instanceof Date ? w.toISOString().slice(0, 10) : String(w));

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30) throw new Error(`label of ${id} over 30`);
  if (m.note && m.note.length > 60) throw new Error(`note of ${id} over 60: ${m.note.length}`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

const SHARED = new Set(['baranovichi']);   // on baranovichi-council and kovno-and-brest, with a label and no note
const shared = {};
fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Great Retreat"\n');
for (const p of pages) {
  const plan = planPages[p.id];
  const order = plan.markers.join(',');
  if (Object.keys(p.markers).join(',') !== order) throw new Error(`markers of ${p.id} differ from the plan`);
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(plan.title)}\ndate: ${q(plan.date)}\nwhen: ${when(plan.when)}\n` +
    `bbox: [${p.bbox.join(', ')}]\nzones: ${list(p.zones)}\nroutes: ${list(p.routes)}\n` +
    `markers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  const sources = text.pages[p.id]?.sources;
  if (!kept && !sources) throw new Error('no sources for ' + p.id);
  y += kept ? kept[0] : 'sources:\n' + sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  // Markers are one set for the story: a marker two pages list goes once into shared/markers.yaml, below.
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + Object.entries(p.markers)
    .filter(([id]) => !SHARED.has(id)).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, m] of Object.entries(p.markers)) if (SHARED.has(id)) shared[id] = m;
  if (p.routes.length) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles)) {
      fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
    }
  }
}
// shared/markers.yaml holds the markers of every section that pages share: this script replaces only its own
// entries, each between a line naming it and the next marker or the end, and keeps the rest of the file.
const SHARED_FILE = `${STORY}/shared/markers.yaml`;
let all = fs.existsSync(SHARED_FILE) ? fs.readFileSync(SHARED_FILE, 'utf8') : '';
for (const [id, m] of Object.entries(shared)) {
  const own = `# ${id}: written by content/ww1-east-1914-1916/.plans/pages060.mjs\n`;
  // in place where it stands, so a rerun leaves the file as it was; at the end where it is new
  const re = new RegExp(`(?:# ${id}: written by [^\\n]*\\n)?^${id}:\\n(?:  .*\\n)*`, 'm');
  if (re.test(all)) all = all.replace(re, () => own + yamlMarker(id, m));
  else all += own + yamlMarker(id, m);
}
fs.writeFileSync(SHARED_FILE, all);
console.log('section 060: wrote', pages.length, 'pages');
