// Writes the page files, routes and markers of section 070, baghdad-and-gaza. Run from the repo root:
//   node content/ww1-ottoman-1914-1918/.plans/pages070.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones, battles and the notes and ranks of the markers are read from
// content/ww1-ottoman-1914-1918/.plan/070-baghdad-and-gaza, so a change of the plan needs a rerun alone. The sources give
// the stations of a route and seldom the road, and the comment over each route says what the line follows.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-ottoman-1914-1918';
const PLAN = `${STORY}/.plan/070-baghdad-and-gaza`;
const SEC = `${STORY}/pages/070-baghdad-and-gaza`;
const HEAD = `# Written by ${STORY}/.plans/pages070.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places by the plan's coordinates, but for those with a comment. Places on a river are set on their own bank of the
// lines in .plan/ground (tigris, diyala-river), which the zones are cut by.
const P = {
  kut: [45.822, 32.513],
  sannaiyat: [46.04, 32.645], // the plan's point falls on the right bank of that line, and the lines were on the left
  shumran: [45.735, 32.526], // inside the bend, on the north bank, where the crossing came ashore
  baghdad: [44.394, 33.341], samarra: [43.874, 34.198],
  diyala: [44.515, 33.231],
  gaza: [34.460, 31.508], aliMuntar: [34.478, 31.490], wadiGhazze: [34.42, 31.42],
  sheikhAbbas: [34.50, 31.44],
  hareira: [34.607, 31.382], beersheba: [34.787, 31.252], // these two and Gaza as section 080 has them
  aqaba: [35.00, 29.53], lissal: [35.49, 30.08], maan: [35.73, 30.19], wejh: [36.46, 26.235],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-the-tigris-crossed', id: 'the-tigris-crossed',
    routes: ['ottoman-retreat-kut-1917'],
    routeFiles: {
      // Moberly, vol. 3, gives the two ends, Sannaiyat and Qala Shadi, which he has twenty miles west of Kut. The
      // line keeps to the left bank all the way, north of Kut and north of the neck of the Shumran bend, whose
      // north-west corner the rear guard held
      'ottoman-retreat-kut-1917': route(
        'The Ottoman 51st Division goes back from Sannaiyat past Kut, 24 February 1917', 'ottoman',
        [P.sannaiyat, [45.94, 32.632], [45.85, 32.58], [45.75, 32.572], [45.66, 32.59], [45.59, 32.592],
          [45.51, 32.615]]),
    },
    markers: {
      'kut-february-1917': { lnglat: P.kut, icon: 'castle', color: 'ottoman', label: 'Kut' },
      'shumran-bend': { lnglat: P.shumran, icon: 'waves', color: 'britain', label: 'the Shumran bend' },
      'sannaiyat-february-1917': { lnglat: P.sannaiyat, icon: 'shield', color: 'ottoman', label: 'Sannaiyat' },
    } },
  { dir: '020-baghdad-falls', id: 'baghdad-falls',
    // the two columns came to the city together, one on each bank, so they draw together
    routes: [['british-right-bank-1917', 'british-over-the-diyala-1917'], 'british-to-samarra-1917'],
    routeFiles: {
      // over the bridge half a mile below Bawi, up the bank for five and a half miles, west to the road from
      // Mahmudiya at Shawa Khan, and north through the lines of Tel Aswad and Umm at Tubul to the railway station, on
      // the right bank (Moberly, vol. 3, ch. XXXIII)
      'british-right-bank-1917': route(
        'The British go up the right bank of the Tigris from Bawi to Baghdad, 8–11 March 1917', 'britain',
        [[44.56, 33.085], [44.53, 33.135], [44.47, 33.165], [44.39, 33.18], [44.34, 33.235], [44.345, 33.29],
          [44.37, 33.331]]),
      // over the river by Diyala village, near its mouth, and up the left bank of the Tigris to the city
      'british-over-the-diyala-1917': route(
        'The British 13th Division crosses the Diyala and marches to Baghdad, 10–11 March 1917', 'britain',
        [[44.555, 33.222], P.diyala, [44.495, 33.265], [44.462, 33.302], [44.425, 33.322], P.baghdad]),
      // along the railway on the right bank, by Balad station, where Moberly has a fight, and Istabulat, to the station
      // of Samarra, over the river from the town
      'british-to-samarra-1917': route(
        'The British advance along the railway from Baghdad to Samarra, to 23 April 1917', 'britain',
        [[44.37, 33.331], [44.325, 33.40], [44.26, 33.53], [44.23, 33.69], [44.22, 33.85], [44.08, 33.97],
          [43.945, 34.075], [43.87, 34.13], [43.846, 34.185]]),
    },
    markers: {
      'baghdad-march-1917': { lnglat: P.baghdad, icon: 'landmark', color: 'britain', label: 'Baghdad' },
      'diyala-mouth': { lnglat: P.diyala, icon: 'waves', color: 'britain', label: 'the Diyala' },
      'samarra-1917': { lnglat: P.samarra, icon: 'train-front', color: 'britain', label: 'Samarra' },
    } },
  { dir: '030-first-gaza', id: 'first-gaza',
    // both crossed the wadi before dawn on 26 March, so they draw together
    routes: [['british-infantry-first-gaza', 'british-mounted-first-gaza']],
    routeFiles: {
      // the 53rd Division from El Breij on the wadi to the ridge of Mansura, and north to the height
      'british-infantry-first-gaza': route(
        'The British infantry attacks from the Wadi Ghazze by Mansura to Ali Muntar, 26 March 1917', 'britain',
        [[34.395, 31.428], [34.425, 31.44], [34.467, 31.456], P.aliMuntar]),
      // over the wadi above the infantry, by Sheikh Abbas and over the road to Beersheba to Beit Durdis, east of
      // Gaza, then north-west to Jebaliye, two miles north-east of the town, and into it from there
      'british-mounted-first-gaza': route(
        'The British mounted troops ride round Gaza by Sheikh Abbas and into the town, 26 March 1917', 'britain',
        [[34.405, 31.385], [34.445, 31.402], P.sheikhAbbas, [34.535, 31.47], [34.538, 31.50], [34.515, 31.525],
          [34.484, 31.529], [34.464, 31.512]]),
    },
    markers: {
      'gaza-march-1917': { lnglat: P.gaza, icon: 'castle', color: 'ottoman', label: 'Gaza' },
      'ali-muntar-march-1917': { lnglat: P.aliMuntar, icon: 'mountain', color: 'ottoman', label: 'Ali Muntar' },
      'wadi-ghazze-march-1917': { lnglat: P.wadiGhazze, icon: 'waves', color: 'britain', label: 'the Wadi Ghazze' },
    } },
  { dir: '040-second-gaza', id: 'second-gaza',
    markers: {
      'gaza-april-1917': { lnglat: P.gaza, icon: 'castle', color: 'ottoman', label: 'Gaza' },
      'sheikh-abbas': { lnglat: P.sheikhAbbas, icon: 'mountain', color: 'britain', label: 'Sheikh Abbas' },
      'hareira-april-1917': { lnglat: P.hareira, icon: 'shield', color: 'ottoman', label: 'Hareira' },
      'beersheba-april-1917': { lnglat: P.beersheba, icon: 'map-pin', color: 'ottoman', label: 'Beersheba' },
    } },
  { dir: '050-aqaba', id: 'aqaba',
    routes: ['arab-ride-to-aqaba-1917'],
    routeFiles: {
      // Lawrence, Revolt in the Desert, ch. VII to XI, and MacMunn and Falls, vol. 1, ch. XIII, give the stations in
      // their order and few of them a place: inland from Wejh, over the railway between Tebuk and Medain Saleh, over
      // the plain of El Houl and past the edge of the Nefud to the wells of Arfaja in the Wadi Sirhan, up it to Nebk
      // (130 miles from Ma'an), west by the wells of Bair and Jefer, over the railway at Ghadir el Haj, the first
      // station south of Ma'an, and down by Abu el Lissal, Guweira, Kethira and Khadra, at the mouth of the Itm
      'arab-ride-to-aqaba-1917': route(
        "The Arab force rides from Wejh by the Wadi Sirhan to Aqaba, 9 May – 6 July 1917", 'sharifate',
        [P.wejh, [36.75, 26.75], [37.1, 27.55], [37.9, 28.4], [38.3, 29.2], [38.55, 30.35], [37.98, 30.7],
          [37.75, 30.88], [36.68, 30.76], [36.21, 30.29], [35.84, 29.98], [35.62, 30.03], P.lissal, [35.32, 29.80],
          [35.17, 29.68], [35.06, 29.58], P.aqaba]),
    },
    markers: {
      'aqaba-july-1917': { lnglat: P.aqaba, icon: 'anchor', color: 'sharifate', label: 'Aqaba' },
      'abu-el-lissal': { lnglat: P.lissal, icon: 'mountain', color: 'sharifate', label: 'Abu el Lissal' },
      'maan-july-1917': { lnglat: P.maan, icon: 'train-front', color: 'ottoman', label: "Ma'an" },
      'wejh-july-1917': { lnglat: P.wejh, icon: 'anchor', color: 'sharifate', label: 'Wejh' },
    } },
];

const load = name => yaml.load(fs.readFileSync(path.join(PLAN, name), 'utf8'), { schema: yaml.CORE_SCHEMA });
const plan = load('pages.yaml'), mapPlan = load('map.yaml'), text = load('text.yaml'), battles = load('battles.yaml');

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30 || m.note.length > 60) throw new Error(`${id}: label or note too long`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n` +
    `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Baghdad and Gaza"\n');
for (const p of pages) {
  const pp = plan.find(x => x.id === p.id), mp = mapPlan[p.id];
  if (Object.keys(p.markers).join() !== pp.markers.join()) throw new Error(`${p.id}: the markers are not the plan's`);
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const when = pp.until ? `{ from: ${pp.when}, to: ${pp.until} }` : pp.when;
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\nwhen: ${when}\nbbox: [${mp.bbox.join(', ')}]\n` +
    `zones: ${list(mp.zones)}\nroutes: ${list(p.routes ?? [])}\nmarkers: ${list(pp.markers)}\n`;
  const battle = battles.find(b => b.page === p.id);
  if (battle) y += `battle: ${battle.id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text.pages[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + Object.entries(p.markers)
    .map(([id, m]) => yamlMarker(id, { ...m, note: mp.markers[id].note, rank: mp.markers[id].rank })).join(''));
  if (p.routeFiles) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles)) {
      fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
    }
  }
}
console.log('section 070: wrote', pages.length, 'pages');
