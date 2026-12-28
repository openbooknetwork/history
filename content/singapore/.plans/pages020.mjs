// Writes the page files, routes and markers of section 020, the-free-port. Run from the repo root:
//   node content/singapore/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones, tallies and sources come from content/singapore/.plan/020-the-free-port/.
// The sources give the stations of a route and no ship's course: the comment over each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/singapore';
const PLAN = `${STORY}/.plan/020-the-free-port`;
const SEC = `${STORY}/pages/020-the-free-port`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
// strings stay strings: a date must reach the page as the plan writes it
const read = file => fs.existsSync(file) ? yaml.load(fs.readFileSync(file, 'utf8'), { schema: yaml.CORE_SCHEMA }) ?? {} : {};

const planned = read(`${PLAN}/pages.yaml`);
const maps = read(`${PLAN}/map.yaml`);
const texts = read(`${PLAN}/text.yaml`).pages;
const patches = read(`${STORY}/.plan/zone-patches.yaml`);
const stages = read(`${STORY}/.plan/stages.yaml`);

// Coordinates of the places' Wikipedia articles, except where a line says otherwise.
const P = {
  singapore: [103.8531, 1.2875], // the Singapore River, since the town of 1819 stood by it
  tanjongKatong: [103.8975, 1.2992], // the station of that name, at the east end of the zone of the British strip
  penang: [100.3292, 5.4144], // George Town
  karimun: [103.3667, 1.05],
  riau: [104.4554, 0.9188], // Tanjungpinang on Bintan
  malacca: [102.2486, 2.1944],
  bengkulu: [102.2592, -3.7956],
  jakarta: [106.83, -6.18],
  kolkata: [88.37, 22.5675],
  suezCanal: [32.3442, 30.705],
  shanghai: [121.4692, 31.2325],
  xiamen: [118.0889, 24.4796],
  shantou: [116.682, 23.354],
  southIndia: [79, 11], // Tamil Nadu: the plan infers the south from the Madras convicts and the Tamil labourers
  malayPeninsula: [102.4, 4.4], // near the middle of the part south of Siam, by the plan's reconstruction
  sembawang: [103.8232, 1.4624], // the King George VI dock, as OpenStreetMap has it
  keppel: [103.8333, 1.2667],
  johorStrait: [103.7536, 1.4467],
};

const routes = {
  'raffles-lands': {
    // out by the south channel of Penang and down the middle of the Strait of Malacca, round the north of Great
    // Karimun to its east shore, since the sources have the ships put in there, then out to the anchorage off St
    // John's Island and in to the river
    'raffles-1819-singapore': ["Stamford Raffles's ships sail from Penang to Singapore, January 1819", 'britain',
      [P.penang, [100.355, 5.40], [100.33, 5.27], [100.22, 5.05], [100.3, 4.4], [100.6, 3.4], [101.1, 2.75],
        [101.7, 2.3], [102.2, 2.0], [102.9, 1.58], [103.22, 1.27], [103.35, 1.165], [103.405, 1.13],
        [103.412, 1.06], [103.45, 1.09], [103.6, 1.15], [103.84, 1.205], [103.866, 1.25], P.singapore]],
  },
  'steam-tin-and-rubber': {
    // from the coast of the Tamil country across the Bay of Bengal, between Great Nicobar and Sumatra, and down the
    // Strait of Malacca; the plan infers the start and the way
    'indian-migrants-1869-singapore': ['Ships bring migrants from India to Singapore, from 1869', 'india',
      [[79.9, 10.9], [81.2, 10.2], [84, 8.8], [89, 7.3], [94, 6.45], [96, 6.3], [97.8, 5.8], [99.4, 4.6],
        [100.6, 3.4], [101.1, 2.75], [101.7, 2.3], [102.2, 2.0], [102.9, 1.58], [103.25, 1.28], [103.4, 1.19],
        [103.6, 1.16], [103.84, 1.205], [103.866, 1.25], P.singapore], { offset: 5 }],
    // down the coast from Xiamen by Shantou, then west of the Paracels and along the coast of Vietnam, so it stands
    // apart from the steamers' line
    'chinese-migrants-1869-singapore': ['Ships bring migrants from China to Singapore, from 1869', 'china',
      [P.xiamen, [118.07, 24.43], [118.12, 24.39], [118.22, 24.15], [118.1, 23.8], [117.7, 23.4],
        [116.9, 23.32], [116.78, 23.345], P.shantou, [116.78, 23.34], [116.9, 23.25], [116.7, 22.8],
        [114, 20.6], [111.6, 18], [110.3, 15.5], [109.9, 12.5], [109.2, 10.2], [107.2, 7.3], [104.7, 3.6],
        [104.5, 1.7], [104.35, 1.27], [104.05, 1.23], [103.866, 1.25], P.singapore]],
    // down the canal, the Red Sea and the Gulf of Aden, round the south of India and Ceylon, as Wong has the lines
    // hug the coast of southern Asia, down the Strait of Malacca, and east of the Paracels by the Taiwan Strait
    'steamships-1869-shanghai': ['British steamships sail from Suez by Singapore to Shanghai, from 1869', 'britain',
      [P.suezCanal, [32.31, 30.58], [32.38, 30.35], [32.56, 30.1], [32.55, 29.9], [32.65, 29.5], [33.0, 28.8],
        [33.7, 27.9], [34.4, 27.2], [35.7, 25.3], [37.6, 22.3], [39.2, 19], [41.2, 15.7], [42.6, 13.6],
        [43.3, 12.65], [43.7, 12.2], [46, 12.3], [51.5, 13], [58, 13.3], [68, 11], [73.5, 8.3], [77.3, 7.3],
        [80.2, 5.6], [82.2, 5.6], [88, 6], [94, 6.2], [96, 6.15], [97.8, 5.7], [99.4, 4.5], [100.6, 3.4],
        [101.1, 2.75], [101.7, 2.3], [102.2, 2.0], [102.9, 1.58], [103.25, 1.28], [103.4, 1.19], [103.6, 1.16],
        [103.84, 1.205], P.singapore, [103.866, 1.25], [104.05, 1.23], [104.35, 1.27], [104.65, 1.9],
        [105, 3], [105.7, 4.3], [107.6, 6.2], [110.4, 9.6], [113.2, 14.5], [115, 18.8], [117, 21.9], [118.7, 23.6], [120.1, 25.3],
        [121.3, 26.8], [122.4, 28.5], [123, 30.2], [122.5, 31], [121.9, 31.25], [121.53, 31.4], P.shanghai]],
  },
};

// An id that several pages show is written once, in shared/markers.yaml, with a label and no note, since their `when`
// differs. Every other marker is written in its page's folder. Malacca passes from the Dutch to the British in 1825, so
// it has an id for each holder. The Karimun Islands and the places no family of the story holds take no colour.
const markers = {
  'singapore-1819': { lnglat: P.singapore, icon: 'anchor', color: 'britain' },
  'trading-post-1819': { lnglat: P.tanjongKatong, icon: 'flag', color: 'britain' },
  'penang-1819': { lnglat: P.penang, icon: 'flag', color: 'britain' },
  'carimon-islands-1819': { lnglat: P.karimun, icon: 'map-pin' },
  'riau-1819': { lnglat: P.riau, icon: 'crown', color: 'netherlands' },
  'malacca-1819': { lnglat: P.malacca, icon: 'landmark', color: 'netherlands' },
  'malacca-1826': { lnglat: P.malacca, icon: 'landmark', color: 'britain' },
  'bencoolen-1824': { lnglat: P.bengkulu, icon: 'flag', color: 'britain' },
  'batavia-1824': { lnglat: P.jakarta, icon: 'landmark', color: 'netherlands' },
  'calcutta-1826': { lnglat: P.kolkata, icon: 'landmark', color: 'britain' },
  'suez-canal-1869': { lnglat: P.suezCanal, icon: 'ship' },
  'shanghai-1869': { lnglat: P.shanghai, icon: 'anchor', color: 'china' },
  'malay-peninsula-1869': { lnglat: P.malayPeninsula, icon: 'pickaxe' },
  'south-china-1869': { lnglat: P.xiamen, icon: 'users', color: 'china' },
  'south-india-1869': { lnglat: P.southIndia, icon: 'users', color: 'india' },
  'naval-base-1923': { lnglat: P.sembawang, icon: 'anchor', color: 'britain' },
  'keppel-harbour-1923': { lnglat: P.keppel, icon: 'ship', color: 'britain' },
  'johore-strait-1923': { lnglat: P.johorStrait, icon: 'waves' },
};

// The plan writes a range as words, "150 to 1,000", and the engine takes a list of two numbers.
// a page's figures by id, as the plan gives them: a number, or a range [low, high]
const tallyOf = figures => `{ ${Object.entries(figures).map(([id, n]) => `${id}: ${Array.isArray(n) ? `[${n.join(', ')}]` : n}`).join(', ')} }`;

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Free Port"\n');
const shows = id => planned.filter(page => page.markers.includes(id)).length;
let shared = '';
planned.forEach((page, n) => {
  const map = maps[page.id];
  const dir = path.join(SEC, `${String((n + 1) * 10).padStart(3, '0')}-${page.id}`);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });

  const zones = [...map.zones];
  for (const zone of patches[page.id]?.zones ?? []) if (!zones.includes(zone)) zones.push(zone);
  const shown = zones.map(zone =>
    Object.keys(stages).find(id => stages[id].zone === zone && stages[id].pages.includes(page.id)) ?? zone);

  let y = HEAD + `title: ${q(page.title)}\ndate: ${q(page.date)}\nwhen: { from: ${page.when}, to: ${page.until} }\n`
    + `bbox: [${map.bbox.join(', ')}]\nzones: [${shown.join(', ')}]\n`
    + `routes: [${(map.routes ?? []).map(r => r.id).join(', ')}]\nmarkers: [${page.markers.join(', ')}]\n`
    + `tally: ${tallyOf(map.tally)}\n`;
  // the writer may change the sources in page.yaml: a rerun keeps the lines already there
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + texts[page.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);

  const images = Object.fromEntries((texts[page.id].images ?? []).filter(i => i.on?.startsWith('marker '))
    .map(i => [i.on.slice('marker '.length), i.name]));
  let m = '';
  for (const id of page.markers) {
    const several = shows(id) > 1;
    if (several && shared.includes(`${id}:\n`)) continue;
    const own = markers[id], plan = map.markers[id];
    const entry = `${id}:\n  lnglat: [${own.lnglat.join(', ')}]\n  icon: ${own.icon}\n`
      + (own.color ? `  color: ${own.color}\n` : '') + (images[id] ? `  image: ${images[id]}\n` : '')
      + `  label: ${q(plan.name)}\n` + (plan.note ? `  note: ${q(plan.note)}\n` : '')
      + (plan.rank ? `  rank: ${plan.rank}\n` : '');
    if (several) shared += entry; else m += entry;
  }
  if (m) fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + m);

  for (const [id, [name, color, coordinates, extra]] of Object.entries(routes[page.id] ?? {})) {
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id, name, style: 'solid', arrows: true, color, ...extra },
      geometry: { type: 'LineString', coordinates } }) + '\n');
  }
});

// Other sections keep markers in the same file: only the lines between these two are this section's.
const START = `# section 020: written by ${STORY}/.plans/pages020.mjs, never by hand\n`, END = '# section 020: the end\n';
const sharedFile = `${STORY}/shared/markers.yaml`;
const before = fs.existsSync(sharedFile) ? fs.readFileSync(sharedFile, 'utf8') : '';
const from = before.indexOf(START), to = before.indexOf(END);
fs.writeFileSync(sharedFile, from < 0 ? before + START + shared + END
  : before.slice(0, from) + START + shared + before.slice(to));
console.log('section 020: wrote', planned.length, 'pages');
