// Writes the page files, routes and markers of section 050, the-mountain-roads. Run from the repo root:
//   node content/korea-invasion-1950/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-invasion-1950/.plan/050-the-mountain-roads/{pages,map,text,battles}.yaml: titles,
// dates, frames, zones, sources and images are read from it, and the stages of the zones from .plan/stages.yaml.
// The section has no battle with phase pages. Two markers that several pages show go into shared/markers.yaml, in a
// block of this script's own: the rest of that file is left as it is.
// The places are those of the plan and of today's map (OpenStreetMap). The roads between stations are taken from the
// course of today's roads, the old main roads and not the motorways, thinned to about 150 m.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-invasion-1950';
const PLAN = `${STORY}/.plan/050-the-mountain-roads`;
const SEC = `${STORY}/pages/050-the-mountain-roads`;
const HEAD = `# Written by ${STORY}/.plans/pages050.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

// Places, as the plan's markers give them; those of the last two lines from today's map.
const P = {
  yeongju: [128.624, 36.806], andong: [128.730, 36.568], andongBridges: [128.722, 36.555],
  sangju: [128.159, 36.411], hillsWest: [128.11, 36.42],
  yeongdong: [127.783, 36.175], daejeon: [127.43, 36.33], northWest: [127.73, 36.21], southWest: [127.755, 36.155],
  boeun: [127.717, 36.483], hwanggan: [127.897, 36.236], gimcheon: [128.12, 36.12], chirye: [128.05, 35.97],
  noGunRi: [127.8803, 36.2153],
  jugok: [127.8244, 36.17], imgye: [127.8547, 36.1586], punggi: [128.5235, 36.8741], okcheon: [127.5748, 36.300],
  gallyeong: [127.9213, 36.5107], hwaryeongjang: [127.9527, 36.4465], sangyong: [127.8223, 36.2722], muju: [127.6609, 36.0064],
};
// the old road ten miles west of Sangju, by the battle's card: where the two armies' lines meet
const TEN_MILES = [128.0049, 36.4373];

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });

const pages = {
  'the-road-to-andong': { dir: '010',
    routes: {
      // the road by Punggi and Yeongju (050.1, 050.2), then south by Ongcheon to Andong
      'northern-12th-1950-andong': route('The northern 12th Division fights its way from Punggi by Yeongju to Andong, July – 1 August 1950', 'north-korea',
        [P.punggi, [128.523, 36.8652], [128.5485, 36.8536], [128.5586, 36.8452], [128.6046, 36.8302], [128.6048, 36.8161],
          [128.6082, 36.8103], [128.6138, 36.8073], P.yeongju, [128.6288, 36.8059], [128.6321, 36.7933], [128.6415, 36.7821],
          [128.6466, 36.7784], [128.6643, 36.774], [128.6898, 36.7603], [128.7011, 36.7477], [128.7113, 36.7409], [128.7189, 36.7265],
          [128.7134, 36.7034], [128.706, 36.6966], [128.6998, 36.6806], [128.7038, 36.6756], [128.7022, 36.6614], [128.6879, 36.6378],
          [128.6901, 36.6338], [128.7064, 36.6211], [128.7003, 36.6083], [128.7005, 36.601], [128.7145, 36.6002], [128.7335, 36.5806],
          P.andong]),
    },
    markers: {
      yeongju: { at: P.yeongju, icon: 'flag', color: 'north-korea' },
      andong: { at: P.andong, icon: 'landmark', color: 'south-korea' },
      'andong-bridges': { at: P.andongBridges, icon: 'unlink', color: 'south-korea', label: 'The Nakdong at Andong' },
    } },
  'the-road-to-sangju': { dir: '020',
    routes: {
      // over the pass and down the road of the ambushes, as section 040 draws it, to Hwaryeongjang, and out on the Sangju
      // road to where the regiment stood on 26 July (050.18)
      'northern-15th-1950-sangju': route('The northern 15th Division comes by Hwaryeongjang towards Sangju, July 1950', 'north-korea',
        [P.gallyeong, [127.9228, 36.5094], [127.9246, 36.5011], [127.927, 36.4957], [127.9255, 36.4913], [127.921, 36.4879],
          [127.9309, 36.4845], [127.9326, 36.4803], [127.9407, 36.478], [127.9525, 36.476], [127.9634, 36.4731], [127.9737, 36.4681],
          [127.9792, 36.4618], [127.979, 36.4583], [127.9704, 36.4537], [127.9677, 36.4494], [127.9676, 36.4444], [127.9606, 36.4461],
          P.hwaryeongjang, [127.9606, 36.4461], [127.9679, 36.4444], [127.9728, 36.4462], [127.9778, 36.4439], [127.9877, 36.4448],
          [127.9992, 36.4429], TEN_MILES]),
      // back down the same road to the town (050.21, 050.22)
      '24th-infantry-1950-sangju': route('The American 24th Infantry falls back to Sangju, 26–31 July 1950', 'usa',
        [TEN_MILES, [128.013, 36.4381], [128.0183, 36.4353], [128.0203, 36.4275], [128.0172, 36.4186], [128.0224, 36.406],
          [128.0317, 36.3977], [128.046, 36.3965], [128.0605, 36.412], [128.0815, 36.411], [128.0993, 36.406], [128.1172, 36.4106],
          [128.1261, 36.4094], [128.1345, 36.4161], [128.1593, 36.4157], P.sangju]),
    },
    markers: {
      'sangju-town': { at: P.sangju, icon: 'landmark', color: 'usa' },
      'hills-west-of-sangju': { at: P.hillsWest, icon: 'mountain', color: 'usa', label: 'Hills west of Sangju' },
    } },
  yeongdong: { dir: '030',
    routes: {
      // the main road by Okcheon (050.26)
      'northern-3rd-1950-yeongdong': route('The northern 3rd Division comes down the main road from Daejeon to Yeongdong, 22–25 July 1950', 'north-korea',
        [P.daejeon, [127.4368, 36.3237], [127.4409, 36.3246], [127.4541, 36.3174], [127.4689, 36.319], [127.4751, 36.3309],
          [127.4912, 36.3399], [127.4953, 36.3478], [127.5087, 36.3382], [127.5298, 36.3335], [127.5423, 36.3255], [127.5461, 36.3182],
          [127.5545, 36.3171], [127.5663, 36.302], P.okcheon, [127.5798, 36.2886], [127.5903, 36.2815], [127.588, 36.2702],
          [127.5946, 36.2689], [127.6099, 36.2727], [127.6214, 36.2701], [127.6275, 36.2532], [127.6339, 36.2498], [127.6535, 36.2494],
          [127.6675, 36.2382], [127.6696, 36.2277], [127.6745, 36.2206], [127.6943, 36.2134], [127.7002, 36.2078], [127.7093, 36.2101],
          [127.7154, 36.204], [127.7374, 36.2027], [127.7546, 36.1961], [127.7608, 36.1926], [127.7665, 36.1804], [127.7739, 36.1738],
          P.yeongdong]),
    },
    markers: {
      // no colour: three pages show it, before and after its fall
      'yeongdong-town': { at: P.yeongdong, icon: 'landmark', shared: true },
      'daejeon-late-july': { at: P.daejeon, icon: 'landmark', color: 'north-korea' },
      'battalion-north-west': { at: P.northWest, icon: 'shield', color: 'usa', label: 'Hills north-west of Yeongdong' },
      'battalion-south-west': { at: P.southWest, icon: 'shield', color: 'usa', label: 'Road south-west of Yeongdong' },
    } },
  'the-road-to-hwanggan': { dir: '040',
    // the two northern columns move in the same days: one leg
    legs: [['northern-2nd-1950-hwanggan', 'northern-7th-regiment-1950-chirye'], '27th-infantry-1950-gimcheon'],
    routes: {
      // the road from Boeun by Sangyong-ri (050.38, 050.40), to the hills short of Hwanggan (050.42)
      'northern-2nd-1950-hwanggan': route('The northern 2nd Division comes down from Boeun towards Hwanggan, 24–28 July 1950', 'north-korea',
        [P.boeun, [127.7216, 36.4851], [127.7229, 36.4735], [127.7352, 36.4576], [127.7335, 36.4506], [127.7359, 36.4376],
          [127.728, 36.4098], [127.734, 36.3938], [127.735, 36.3787], [127.7326, 36.3738], [127.7352, 36.3651], [127.7407, 36.3591],
          [127.7441, 36.3484], [127.7579, 36.3349], [127.7636, 36.3343], [127.7801, 36.344], [127.7867, 36.3454], [127.8158, 36.3258],
          [127.8148, 36.3168], [127.823, 36.2891], P.sangyong, [127.8255, 36.2702], [127.8291, 36.2598], [127.8377, 36.2601],
          [127.8443, 36.2628], [127.8605, 36.2548]]),
      // south-west on the Muju road (050.45), then east over the mountains by the one road to Chirye (050.66)
      'northern-7th-regiment-1950-chirye': route('The 7th Regiment of the northern 3rd Division goes round to Chirye, July 1950', 'north-korea',
        [P.yeongdong, [127.7569, 36.1597], [127.7549, 36.1498], [127.7462, 36.1424], [127.7354, 36.1275], [127.7051, 36.1264],
          [127.6987, 36.1123], [127.6832, 36.0989], [127.6741, 36.1059], [127.6609, 36.1042], [127.6556, 36.0957], [127.6468, 36.0965],
          [127.6486, 36.0839], [127.6567, 36.0761], [127.6606, 36.0508], [127.6707, 36.0325], [127.677, 36.0138], P.muju,
          [127.6757, 36.0105], [127.6877, 36.0112], [127.6907, 36.0193], [127.6995, 36.0233], [127.7102, 36.0325], [127.7177, 36.0253],
          [127.7126, 36.0178], [127.7273, 36.0148], [127.7305, 36.0274], [127.7346, 36.0291], [127.7464, 36.0225], [127.7495, 36.0163],
          [127.7719, 36.0108], [127.7855, 36.0113], [127.7946, 35.9958], [127.809, 35.9972], [127.8204, 35.9882], [127.8167, 35.9817],
          [127.8232, 35.979], [127.8268, 35.9733], [127.8396, 35.9651], [127.8794, 35.9567], [127.9004, 35.9479], [127.9008, 35.936],
          [127.9259, 35.925], [127.9354, 35.9262], [127.9591, 35.9167], [127.966, 35.9165], [127.9718, 35.9212], [127.9775, 35.938],
          [127.9887, 35.9422], [128.0, 35.952], [128.0142, 35.958], [128.0223, 35.9694], [128.0379, 35.9778], P.chirye]),
      // the main road over the hills to Gimcheon (050.44)
      '27th-infantry-1950-gimcheon': route('The American 27th Infantry withdraws from Hwanggan to Gimcheon, 29 July 1950', 'usa',
        [P.hwanggan, [127.9061, 36.234], [127.9107, 36.2251], [127.9212, 36.2269], [127.9295, 36.2222], [127.937, 36.2213],
          [127.9481, 36.2131], [127.9619, 36.2122], [127.9864, 36.2169], [128.0056, 36.2065], [128.017, 36.1671], [128.0244, 36.1584],
          [128.0267, 36.1416], [128.0324, 36.1354], [128.0863, 36.124], [128.1022, 36.1239], [128.1094, 36.1265], P.gimcheon]),
    },
    markers: {
      'boeun-town': { at: P.boeun, icon: 'binoculars', color: 'north-korea', note: 'American patrol meets northern column, night of 23 July 1950' },
      hwanggan: { at: P.hwanggan, icon: 'landmark', color: 'usa', shared: true },
      'yeongdong-town': null,
      'gimcheon-town': { at: P.gimcheon, icon: 'tent', color: 'usa', note: 'The 1st Cavalry Division falls back here from 29 July 1950' },
      chirye: { at: P.chirye, icon: 'flag', color: 'north-korea' },
    } },
  'no-gun-ri': { dir: '050',
    routes: {
      // from the village in the hills down to the main road at Jugok-ri and along it (050.51); the last stretch leaves
      // the road for the railway at the bridge (050.52)
      'refugees-1950-no-gun-ri': route('Refugees go from Imgye-ri and Jugok-ri to No Gun Ri, 25–26 July 1950', 'civilians',
        [P.imgye, [127.8561, 36.165], [127.8539, 36.1664], [127.8457, 36.1686], [127.8416, 36.1686], [127.8405, 36.1694],
          [127.8349, 36.1704], [127.8316, 36.1723], P.jugok, [127.8301, 36.1713], [127.833, 36.1723], [127.8371, 36.1757], [127.8507, 36.184],
          [127.858, 36.1925], [127.8642, 36.195], [127.8707, 36.1998], [127.8755, 36.2021], [127.8753, 36.2031], [127.8782, 36.2047],
          [127.8764, 36.2074], [127.8796, 36.2119], P.noGunRi]),
    },
    markers: {
      'no-gun-ri-bridge': { at: P.noGunRi, icon: 'skull', color: 'usa', note: 'American soldiers fire on refugees here, 26–29 July 1950' },
      'yeongdong-town': null,
      hwanggan: null,
      'jugok-ri': { at: P.jugok, icon: 'house', color: 'south-korea' },
      'imgye-ri': { at: P.imgye, icon: 'house', color: 'south-korea' },
    } },
};
// a marker given as null is another page's, in the shared file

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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Mountain Roads"\n');
let shared = '';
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
    if (!d) continue;
    const image = (texts[p.id].images || []).find(i => i.on === `marker ${id}`);
    const note = d.note || own.note;
    const text = `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n` + (d.color ? `  color: ${d.color}\n` : '') +
      (image ? `  image: ${image.name}\n` : '') + `  label: ${q(d.label || own.name)}\n` + (note ? `  note: ${q(note)}\n` : '') +
      (own.rank ? `  rank: ${own.rank}\n` : '');
    if (d.shared) shared += text; else m += text;
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, f] of Object.entries(routes)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
// the shared markers, in this script's block of the story's file
const OPEN = `# section 050: written by ${STORY}/.plans/pages050.mjs\n`, CLOSE = '# section 050: the end\n';
const FILE = `${STORY}/shared/markers.yaml`;
const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';
const from = old.indexOf(OPEN), to = old.indexOf(CLOSE);
const block = OPEN + shared + CLOSE;
fs.writeFileSync(FILE, from < 0 ? old + (old && !old.endsWith('\n') ? '\n' : '') + block : old.slice(0, from) + block + old.slice(to + CLOSE.length));
console.log('section 050: wrote', Object.keys(pages).length, 'pages');
