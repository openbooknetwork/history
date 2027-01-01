// Writes the page files, routes and markers of section 050, roads-rails-and-the-talks. Run from the repo root:
//   node content/korea-air-and-sea/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-air-and-sea/.plan/050-roads-rails-and-the-talks/{pages,map,text}.yaml: titles, dates,
// frames, zones, labels, notes, sources and images are read from it, the zones added by rule from .plan/zone-patches.yaml
// and the stages of the zones from .plan/stages.yaml.
// The numbers 070 to 090 are left for the phase pages of namsi-1951, which the battle implementor writes.
//
// The places stand at their sites of today in OpenStreetMap, or at the map keeper's points (zones.mjs, T) where it has
// the place, except where the comment over them says otherwise. A road or a railway follows that of today, from the same
// map, simplified to some 200 m.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-air-and-sea';
const PLAN = `${STORY}/.plan/050-roads-rails-and-the-talks`;
const SEC = `${STORY}/pages/050-roads-rails-and-the-talks`;
const HEAD = `# Written by ${STORY}/.plans/pages050.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

const P = {
  pyongyang: [125.75, 39.03], wonsan: [127.443, 39.153], kojo: [127.8907, 38.954], sinuiju: [124.4, 40.1],
  antung: [124.385, 40.12], yangdok: [126.6473, 39.2199], yonan: [126.16, 37.91], kaesong: [126.555, 37.97],
  // the village of Majon-ri west of Wonsan, near the head of the Imjin
  majonni: [127.1335, 39.1141],
  // the airfields of the two towns: today's Sinuiju Airfield, and the field of Langtou southwest of Antung
  sinuijuField: [124.4094, 40.0904], antungField: [124.2814, 40.027],
  kalma: [127.49, 39.19], hodo: [127.555, 39.315],
  // the islet Umi-do of GeoNames (1867422), in the south of the harbour. Cagle and Manson have the guns behind Umi-do
  // 8,000 yards from Yo-do: the islet lies 7.8 km from it
  umido: [127.6032, 39.1639],
  sonchon: [124.9181, 39.7978], sinanju: [125.6063, 39.5963], sunchon: [125.933, 39.417], sariwon: [125.7555, 38.5093],
  // the middle of the water west of the anchorage, and the anchorage by the plan: 37°48.7' N, 126°20.6' E
  estuary: [126.27, 37.828], anchorage: [126.3433, 37.8117],
  // reconstruction: the bank at the river's mouth, where the water of the map's own coast ends. The guns' site is not given
  yesong: [126.418, 37.886],
  // reconstruction, by the ground of the battle's plan: the Panghyon Airport of today
  namsi: [125.21, 39.92],
  // the middle of the airfield a mile south of the town
  taechon: [125.4903, 39.9062],
  // reconstruction: the Kaechon airfield of today on the bank of the Chongchon, 2 km from the Saamch'am of GeoNames
  // [125.883, 39.75]. By the river of today it lies just south of the water, where the sources put it just north
  saamcham: [125.9029, 39.7538],
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });
const N = 'north-korea';
// no zone holds Antung: its markers take the family the map design gives the towns beyond the Yalu, as in section 030
const C = 'china';

const pages = {
  'the-roads-behind-the-front': { dir: '010',
    // both roads are used at the same time
    legs: [['northern-trucks-1951-wonsan-pyonggang', 'northern-trucks-1951-kojo-gimhwa']],
    routes: {
      // reconstruction: the history gives the two ends. Today's road by the pass of Sambang and Sepo, in the valley that
      // joins them
      'northern-trucks-1951-wonsan-pyonggang': route('Northern trucks drive from Wonsan to Pyonggang, June 1951', N, [
        [127.443, 39.1531], [127.4573, 39.1486], [127.4784, 39.1305], [127.4824, 39.0968], [127.4787, 39.0841], [127.4762, 39.0729], [127.4707, 39.0676],
        [127.4732, 39.0515], [127.4694, 39.0418], [127.4501, 39.0182], [127.453, 39.012], [127.4416, 39.0071], [127.4402, 38.9972], [127.4498, 38.965],
        [127.442, 38.9352], [127.44, 38.8907], [127.4203, 38.8654], [127.4219, 38.8568], [127.413, 38.8488], [127.4154, 38.846], [127.39, 38.8241],
        [127.3934, 38.8162], [127.3866, 38.8082], [127.3846, 38.795], [127.3888, 38.7889], [127.3785, 38.7688], [127.3735, 38.7366], [127.3692, 38.7242],
        [127.3655, 38.7231], [127.3692, 38.7208], [127.3616, 38.7156], [127.3663, 38.705], [127.3652, 38.6959], [127.3729, 38.6871], [127.3641, 38.6634],
        [127.3663, 38.6513], [127.3551, 38.6369], [127.3584, 38.633], [127.3541, 38.6243], [127.3553, 38.6138], [127.3453, 38.5867], [127.3277, 38.5723],
        [127.3296, 38.5682], [127.3227, 38.5673], [127.3088, 38.5397], [127.2856, 38.5135], [127.2824, 38.4972], [127.2753, 38.4906], [127.2731, 38.4812],
        [127.2803, 38.4688], [127.2783, 38.463], [127.2833, 38.4527], [127.2777, 38.4438], [127.2645, 38.4389], [127.292, 38.4144],
      ]),
      // reconstruction: the history gives the two ends. Today's road south of Kojo, past Hoeyang and down by Changdo. South
      // of 38.42 N no road crosses the demilitarized zone today: three points down the valley join it to Gimhwa
      'northern-trucks-1951-kojo-gimhwa': route('Northern trucks drive from Kojo to Gimhwa, June 1951', N, [
        [127.8907, 38.9539], [127.8819, 38.9385], [127.894, 38.9134], [127.8905, 38.9055], [127.9005, 38.8985], [127.8848, 38.8526], [127.8371, 38.8203],
        [127.8161, 38.8127], [127.8203, 38.8107], [127.811, 38.8049], [127.8132, 38.8032], [127.808, 38.7966], [127.8097, 38.7892], [127.8177, 38.7896],
        [127.8025, 38.7686], [127.801, 38.7625], [127.805, 38.7572], [127.7996, 38.7449], [127.7405, 38.7398], [127.7362, 38.735], [127.7401, 38.7307],
        [127.7383, 38.7145], [127.7312, 38.6973], [127.7199, 38.6886], [127.6993, 38.6858], [127.6941, 38.6808], [127.6769, 38.6775], [127.6615, 38.6822],
        [127.6497, 38.6846], [127.6433, 38.6734], [127.6435, 38.6504], [127.6222, 38.6302], [127.6338, 38.612], [127.6518, 38.6093], [127.6764, 38.6135],
        [127.6842, 38.6045], [127.6759, 38.5909], [127.677, 38.5776], [127.6616, 38.5601], [127.6612, 38.5118], [127.6549, 38.4716], [127.6477, 38.4642],
        [127.6475, 38.4436], [127.6365, 38.4398], [127.6347, 38.4179], [127.6264, 38.4106], [127.5941, 38.4203], [127.545, 38.36], [127.484, 38.294],
        [127.4549, 38.2916], [127.452, 38.2732], [127.42, 38.2533],
      ]),
    },
    markers: {
      'pyongyang-june-1951': { at: P.pyongyang, icon: 'bomb', color: N },
      yangdok: { at: P.yangdok, icon: 'bomb', color: N },
      'majon-ni': { at: P.majonni, icon: 'bomb', color: N },
      'wonsan-june-1951': { at: P.wonsan, icon: 'truck', color: N },
      kojo: { at: P.kojo, icon: 'truck', color: N },
      'sinuiju-may-1951': { at: P.sinuijuField, icon: 'bomb', color: N },
      'antung-may-1951': { at: P.antungField, icon: 'plane', color: C },
    } },
  'the-guns-of-wonsan': { dir: '020', markers: {
    'wonsan-july': { at: P.wonsan, icon: 'anchor', color: N },
    'hodo-pando-july-1951': { at: P.hodo, icon: 'target', color: N },
    'umi-do-july-1951': { at: P.umido, icon: 'target', color: N },
    'kalma-pando-july-1951': { at: P.kalma, icon: 'target', color: N },
  } },
  'frigates-in-the-han': { dir: '030',
    routes: {
      // reconstruction: Dyer has the one channel run west along the north of Gyodong-do, turn north at Inson Point and go
      // on east. The point is set off the northwest end of the island, and the line keeps to the water of the map's coast
      'frigates-1951-han-estuary': route('The frigates steam round by Inson Point to the mouth of the Yesong, July – September 1951', 'britain',
        [P.anchorage, [126.32, 37.82], [126.285, 37.8215], [126.245, 37.821], [126.215, 37.823], [126.203, 37.829], [126.208, 37.838],
          [126.235, 37.8425], [126.28, 37.8425], [126.325, 37.848], [126.36, 37.86], [126.38, 37.872], [126.385, 37.884]]),
    },
    markers: {
      // both sides stand on it: no family's colour
      'han-estuary': { at: P.estuary, icon: 'ship', color: '' },
      'han-anchorage-july-1951': { at: P.anchorage, icon: 'anchor', color: 'south-korea' },
      'yesong-mouth': { at: P.yesong, icon: 'target', color: N },
      yonan: { at: P.yonan, icon: 'flame', color: N },
      'kaesong-july-1951': { at: P.kaesong, icon: 'handshake', color: N },
    } },
  'cutting-the-railways': { dir: '040',
    routes: {
      // the main line of today, by the stations Futrell names. South of Sinuiju it crosses
      // the head of a tidal inlet of the Yalu, 1.2 km wide on the map's coast: the railway does so too
      'northern-trains-1951-sinuiju-sariwon': route('Northern trains run from Sinuiju by Pyongyang to Sariwon, August 1951', N, [
        [124.4, 40.1], [124.408, 40.1033], [124.436, 40.0825], [124.431, 40.0579], [124.4358, 40.0484], [124.441, 40.0067], [124.4543, 39.994],
        [124.4618, 39.9715], [124.4701, 39.9607], [124.5118, 39.9386], [124.5425, 39.9118], [124.579, 39.9052], [124.5985, 39.9091], [124.6062, 39.9061],
        [124.6072, 39.9012], [124.5966, 39.8847], [124.6067, 39.8653], [124.6279, 39.8663], [124.6432, 39.8589], [124.682, 39.8526], [124.7017, 39.8533],
        [124.755, 39.8629], [124.7713, 39.8588], [124.7904, 39.8611], [124.7987, 39.859], [124.8269, 39.8289], [124.8815, 39.8129], [124.8911, 39.8068],
        [124.9041, 39.8098], [124.9106, 39.8078], [124.9397, 39.769], [124.9586, 39.755], [124.9802, 39.7446], [124.9909, 39.7226], [125.0149, 39.6957],
        [125.0379, 39.6788], [125.0668, 39.6848], [125.0999, 39.6847], [125.1095, 39.6836], [125.1211, 39.6763], [125.1495, 39.6737], [125.1957, 39.69],
        [125.2297, 39.6833], [125.2399, 39.6717], [125.2689, 39.6576], [125.2712, 39.6376], [125.2816, 39.6266], [125.3172, 39.599], [125.3306, 39.5948],
        [125.4202, 39.6032], [125.4448, 39.6145], [125.4652, 39.6407], [125.4931, 39.6609], [125.5253, 39.6613], [125.554, 39.6686], [125.5677, 39.6591],
        [125.5905, 39.6547], [125.6006, 39.6444], [125.6117, 39.6178], [125.6018, 39.6075], [125.606, 39.5899], [125.5688, 39.5536], [125.5639, 39.5322],
        [125.5862, 39.509], [125.5955, 39.4903], [125.594, 39.4397], [125.609, 39.4166], [125.6257, 39.4059], [125.6214, 39.3743], [125.6301, 39.3609],
        [125.6362, 39.335], [125.6423, 39.329], [125.6578, 39.3258], [125.672, 39.3152], [125.6837, 39.2848], [125.7073, 39.2693], [125.6982, 39.2189],
        [125.6821, 39.2077], [125.6804, 39.2028], [125.6871, 39.1889], [125.6971, 39.1807], [125.7034, 39.1322], [125.7148, 39.1242], [125.7316, 39.1224],
        [125.7365, 39.1171], [125.7387, 39.1069], [125.7249, 39.0505], [125.7249, 39.0262], [125.7393, 38.9998], [125.7583, 38.9813], [125.7726, 38.9522],
        [125.7745, 38.9379], [125.7703, 38.9261], [125.7845, 38.9112], [125.789, 38.8988], [125.7851, 38.882], [125.7917, 38.8667], [125.7854, 38.8422],
        [125.7968, 38.8126], [125.7861, 38.7852], [125.7723, 38.7156], [125.7614, 38.7], [125.7532, 38.6487], [125.7432, 38.638], [125.7409, 38.6253],
        [125.7122, 38.5975], [125.7071, 38.5848], [125.7129, 38.5663], [125.7558, 38.5092],
      ]),
    },
    markers: {
      'pyongyang-august-1951': { at: P.pyongyang, icon: 'bomb', color: N },
      'sonchon-august-1951': { at: P.sonchon, icon: 'train-front', color: N },
      'sinanju-august-1951': { at: P.sinanju, icon: 'train-front', color: N },
      'sunchon-august-1951': { at: P.sunchon, icon: 'train-front', color: N },
      'sariwon-august-1951': { at: P.sariwon, icon: 'train-front', color: N },
    } },
  'the-mig-offensive': { dir: '050',
    routes: {
      // reconstruction: the base, the fights round Sinanju and the southern reach are the sources'. Straight between them
      'migs-1951-antung-pyongyang': route('Soviet MiGs fly from Antung by Sinanju as far as Pyongyang, September 1951', 'soviet',
        [P.antung, P.sinanju, P.pyongyang]),
    },
    markers: {
      'antung-september-1951': { at: P.antung, icon: 'plane', color: C },
      'sinuiju-september-1951': { at: P.sinuiju, icon: 'landmark', color: N },
      'sinanju-september-1951': { at: P.sinanju, icon: 'plane', color: N },
      'pyongyang-september-1951': { at: P.pyongyang, icon: 'landmark', color: N },
    } },
  namsi: { dir: '060', markers: {
    'namsi-airfield': { at: P.namsi, icon: 'target', color: N },
    'taechon-airfield': { at: P.taechon, icon: 'bomb', color: N },
    'saamcham-airfield': { at: P.saamcham, icon: 'bomb', color: N },
    'antung-october-1951': { at: P.antung, icon: 'plane', color: C },
  } },
};

// the plan's zones, then those the patches add, then each zone's stage in its place
const zonesOf = id => {
  const list = [...maps[id].zones];
  const patch = patches[id];
  for (const z of (Array.isArray(patch) ? patch : patch?.zones) || []) {
    const zone = typeof z === 'string' ? z : z.id;
    if (!list.includes(zone)) list.push(zone);
  }
  return list.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) || z);
};
const list = a => '[' + a.map(x => (Array.isArray(x) ? list(x) : x)).join(', ') + ']';
const same = (a, b, what) => { if (a.join() !== b.join()) throw new Error(`${what}: the plan has ${a}, the script ${b}`); };

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Roads, Rails and the Talks"\n');
for (const p of plan.filter(x => !x.phase_of)) {
  const page = pages[p.id], map = maps[p.id], routes = page.routes || {};
  same(p.markers, Object.keys(page.markers), p.id);
  same((map.routes || []).map(r => r.id), Object.keys(routes), p.id);
  const dir = path.join(SEC, `${page.dir}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\n` +
    `when: ${p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: ${list(page.legs || Object.keys(routes))}\nmarkers: [${p.markers.join(', ')}]\n`;
  if (p.battles?.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  let m = HEAD;
  for (const id of p.markers) {
    const d = page.markers[id], own = map.markers[id];
    const pictures = texts[p.id].images || [];
    const image = pictures.find(i => i.on === `marker ${id}`);
    const note = d.note || own.note;
    const text = `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n` + (d.color ? `  color: ${d.color}\n` : '') +
      (image ? `  image: ${image.name}\n` : '') + `  label: ${q(d.label || own.name)}\n` + (note ? `  note: ${q(note)}\n` : '') +
      (d.rank || own.rank ? `  rank: ${d.rank || own.rank}\n` : '');
    m += text;
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, f] of Object.entries(routes)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
console.log('section 050: wrote', Object.keys(pages).length, 'pages');
