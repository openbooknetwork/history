// Writes the page files, routes and markers of section 050, the-model-and-its-critics. Run from the repo root:
//   node content/singapore/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/singapore/.plan/050-the-model-and-its-critics/{pages,map,text}.yaml.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';
import { yearOf } from './tally-years.mjs';

const STORY = 'content/singapore';
const SEC = `${STORY}/pages/050-the-model-and-its-critics`;
const HEAD = `# Written by ${STORY}/.plans/pages050.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places, by the coordinates of their Wikipedia articles.
const P = {
  singapore: [103.8333, 1.2833],
  suzhouPark: [120.7233, 31.324],         // Suzhou Industrial Park
  nanyangUniversity: [103.6825, 1.3428],
  changiAirport: [103.9894, 1.3592],
  payaLebar: [103.9094, 1.3603],          // Paya Lebar Air Base, the old airport
  tanjongPagar: [103.840, 1.264],         // Port of Singapore, whose point lies at the Tanjong Pagar docks
  // no source gives the villa's address: Sri Temasek, a house in the grounds of the Istana, stands for the grounds
  istana: [103.8431, 1.3039],
  anson: [103.844, 1.273],
  potongPasir: [103.8561, 1.336],
  // no article of the place gives a point: the metro station of that name
  eunos: [103.9031, 1.3197],
  aljunied: [103.8828, 1.3164],
  // the first five metro stations, north to south
  yioChuKang: [103.8448, 1.3819], angMoKio: [103.8495, 1.3700], bishan: [103.8483, 1.3511],
  braddell: [103.8467, 1.3403], toaPayoh: [103.8475, 1.3328],
};

const ISLAND = [103.6, 1.2, 104.1, 1.48];
const ZONES = ['singapore-1965', 'malaysia-1963', 'indonesia-1963'];

const pages = [
  { dir: '010-a-model-for-others', id: 'a-model-for-others',
    title: 'A Model for Others', date: '1978 – 1994', from: '1978', to: '1994',
    bbox: [98.0, -2.0, 124.0, 34.0], zones: [...ZONES, 'china-1978'],
    show: ['singapore-1978', 'suzhou-1994'],
    markers: {
      'suzhou-1994': { lnglat: P.suzhouPark, icon: 'factory', color: 'china', image: 'suzhou-industrial-park',
        label: 'Suzhou', note: 'The two states begin an industrial park, 1994' },
    }, },
  { dir: '020-english-in-schools', id: 'english-in-schools',
    title: 'English in the Schools', date: '1979 – 1987', from: '1979', to: '1987',
    bbox: ISLAND, zones: ZONES,
    show: ['singapore-1978', 'nanyang-university-1979'],
    markers: {
      'nanyang-university-1979': { lnglat: P.nanyangUniversity, icon: 'graduation-cap', color: 'singapore',
        image: 'nanyang-university', label: 'Jurong', note: 'Nanyang University, merged in 1980' },
    } },
  { dir: '030-port-airport-and-metro', id: 'port-airport-and-metro',
    title: 'Port, Airport and Metro', date: '1 July 1981 – 7 November 1987', from: '1981-07-01', to: '1987-11-07',
    bbox: ISLAND, zones: ZONES,
    routes: {
      // the sources give the two ends and the count of five stations; the line runs through the five stations that
      // stand between them on the railway of today. No arrows: it is a railway line, not a march.
      'singapore-metro-1987-toa-payoh': { type: 'Feature',
        properties: { id: 'singapore-metro-1987-toa-payoh',
          name: 'The first metro line, from Yio Chu Kang to Toa Payoh, 7 November 1987',
          style: 'solid', arrows: false, color: 'singapore' },
        geometry: { type: 'LineString',
          coordinates: [P.yioChuKang, P.angMoKio, P.bishan, P.braddell, P.toaPayoh] } },
    },
    show: ['changi-airport-1981', 'paya-lebar-1981', 'tanjong-pagar-1981', 'yio-chu-kang-1987', 'toa-payoh-1987'],
    markers: {
      'changi-airport-1981': { lnglat: P.changiAirport, icon: 'plane-landing', color: 'singapore',
        image: 'changi-airport-tower', label: 'Changi', note: 'The new airport opens, 1 July 1981' },
      'paya-lebar-1981': { lnglat: P.payaLebar, icon: 'plane', color: 'singapore', label: 'Paya Lebar',
        note: 'The old airport closes, night of 30 June 1981' },
      'tanjong-pagar-1981': { lnglat: P.tanjongPagar, icon: 'container', color: 'singapore',
        image: 'tanjong-pagar-containers', label: 'Tanjong Pagar', note: 'Containers land here from 23 June 1972' },
      'yio-chu-kang-1987': { lnglat: P.yioChuKang, icon: 'train-front', color: 'singapore', label: 'Yio Chu Kang',
        note: 'North end of the first metro line, 7 November 1987' },
      'toa-payoh-1987': { lnglat: P.toaPayoh, icon: 'train-front', color: 'singapore', label: 'Toa Payoh',
        note: 'South end of the first metro line, 7 November 1987' },
    } },
  { dir: '040-clean-government', id: 'clean-government',
    title: 'Clean Government', date: 'November 1986 – December 1987', from: '1986-11', to: '1987-12-18',
    bbox: ISLAND, zones: ZONES,
    show: ['singapore-1978', 'istana-1986'],
    markers: {
      'istana-1986': { lnglat: P.istana, icon: 'search', color: 'singapore', label: 'Istana Villa',
        note: 'The bureau questions Teh, 2 December 1986', rank: 1 },
    } },
  { dir: '050-critics-in-court', id: 'critics-in-court',
    title: 'The Critics', date: '21 May 1987 – 1990', from: '1987-05-21', to: '1990',
    bbox: ISLAND, zones: ZONES,
    show: ['anson-1981', 'eunos-1988', 'potong-pasir-1988'],
    markers: {
      'anson-1981': { lnglat: P.anson, icon: 'vote', color: 'singapore', image: 'jeyaretnam-portrait',
        label: 'Anson', note: "Jeyaretnam's seat, won in 1981 and lost in 1986" },
      'eunos-1988': { lnglat: P.eunos, icon: 'vote', color: 'singapore', label: 'Eunos',
        note: 'The ruling party wins by 1,279 votes, 3 September 1988' },
      'potong-pasir-1988': { lnglat: P.potongPasir, icon: 'vote', color: 'singapore', label: 'Potong Pasir',
        note: 'The one opposition seat, 3 September 1988' },
    } },
  { dir: '060-after-lee', id: 'after-lee',
    title: 'After Lee', date: '28 November 1990 – today', from: '1990-11-28', to: '2026',
    bbox: ISLAND, zones: ZONES,
    show: ['singapore-1978', 'aljunied-2011', 'changi-airport-2026'],
    markers: {
      'aljunied-2011': { lnglat: P.aljunied, icon: 'vote', color: 'singapore', label: 'Aljunied',
        note: 'The first group district lost by the ruling party, 2011' },
      'changi-airport-2026': { lnglat: P.changiAirport, icon: 'plane', color: 'singapore', label: 'Changi',
        note: 'The airport, partly on land won from the sea' },
    } },
];

// Four pages of this section show it, so it has no note and is defined once, in the story's shared markers.
const shared = {
  'singapore-1978': { lnglat: P.singapore, icon: 'landmark', color: 'singapore', label: 'Singapore' },
};

const markerBlock = (id, m) =>
  [`${id}:`, `  lnglat: [${m.lnglat.join(', ')}]`, `  icon: ${m.icon}`, `  color: ${m.color}`,
    ...(m.image ? [`  image: ${m.image}`] : []), `  label: ${q(m.label)}`,
    ...(m.note ? [`  note: ${q(m.note)}`] : []), ...(m.rank ? [`  rank: ${m.rank}`] : [])].join('\n');

const read = file => fs.existsSync(file) ? yaml.load(fs.readFileSync(file, 'utf8')) ?? {} : {};
const patches = read(`${STORY}/.plan/zone-patches.yaml`);
const stages = read(`${STORY}/.plan/stages.yaml`);
const texts = read(`${STORY}/.plan/050-the-model-and-its-critics/text.yaml`);
const planned = texts.pages ?? texts;
const maps = read(`${STORY}/.plan/050-the-model-and-its-critics/map.yaml`);

// the plan's zones, then the patches, then each stage in its zone's place
function zonesOf(page) {
  const list = [...page.zones];
  for (const zone of patches[page.id]?.zones ?? []) if (!list.includes(zone)) list.push(zone);
  return list.map(zone =>
    Object.keys(stages).find(s => stages[s].zone === zone && stages[s].pages.includes(page.id)) ?? zone);
}

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), `${HEAD}title: "The Model and Its Critics"\n`);
// a page's figures by id, as the plan gives them: a number, or a range [low, high]
const tallyOf = figures => `{ ${Object.entries(figures).map(([id, n]) => `${id}: ${Array.isArray(n) ? `[${n.join(', ')}]` : n}`).join(', ')} }`;
for (const page of pages) {
  const dir = path.join(SEC, page.dir);
  fs.mkdirSync(dir, { recursive: true });
  const routes = page.routes ?? {};
  const sources = planned[page.id].sources.map(s => s.replace(/\.$/, ''));
  fs.writeFileSync(path.join(dir, 'page.yaml'), HEAD + [
    `title: ${q(page.title)}`,
    `date: ${q(page.date)}`,
    `when: { from: ${q(page.from)}, to: ${q(page.to)} }`,
    `bbox: [${page.bbox.join(', ')}]`,
    `zones: [${zonesOf(page).join(', ')}]`,
    `routes: [${Object.keys(routes).join(', ')}]`,
    `markers: [${page.show.join(', ')}]`,
    `tally: ${tallyOf(maps[page.id].tally)}`,
    yearOf(page.id),
    'sources:', ...sources.map(s => `  - ${q(s)}`), ''].join('\n'));
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(page.markers).map(([id, m]) => markerBlock(id, m)).join('\n') + '\n');
  fs.rmSync(path.join(dir, 'routes'), { recursive: true, force: true });
  for (const [id, feature] of Object.entries(routes)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(feature, null, 1) + '\n');
  }
}

// The file holds the markers of other sections too: only the block between this section's two lines is rewritten.
const SHARED = `${STORY}/shared/markers.yaml`;
const OPEN = '# section 050: written by .plans/pages050.mjs, never by hand';
const CLOSE = '# section 050: the end';
const block = [OPEN, ...Object.entries(shared).map(([id, m]) => markerBlock(id, m)), CLOSE].join('\n') + '\n';
const before = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
const start = before.indexOf(OPEN), end = before.indexOf(CLOSE);
const after = start >= 0 && end > start
  ? before.slice(0, start) + block + before.slice(end + CLOSE.length + 1)
  : before + (before && !before.endsWith('\n') ? '\n' : '') + block;
if (after !== before) fs.writeFileSync(SHARED, after);
