// Writes the page files, routes and markers of section 020, winter-and-stalin. Run from the repo root:
//   node content/korea-last-battles-and-armistice/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, labels, notes, ranks and images come from the plan in
// content/korea-last-battles-and-armistice/.plan/020-winter-and-stalin/; the zones come from its map.yaml, then from
// zone-patches.yaml and stages.yaml where they are written. Every route is a reconstruction: the sources give the
// stations and no line between them, and the comment over each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-last-battles-and-armistice';
const PLAN = `${STORY}/.plan/020-winter-and-stalin`;
const SEC = `${STORY}/pages/020-winter-and-stalin`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const read = f => yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.CORE_SCHEMA });
const readIf = f => (fs.existsSync(f) ? read(f) : {}) ?? {};

// Places. Pork Chop and Panmunjom stand at their articles' points. Old Baldy stands at the plan's point, which its
// battle card shares; its article has it some 400 metres to the south-east. The other hills stand where map.yaml
// infers them, which are the points the zone generator tests. Bongam stands on Chubong, its name of today, at the point
// of that island's article.
// The Noris stand on the two crests of the ridge at their article's point, 38.146 N 126.96 E, on the west bank of the
// Imjin, as Map 7 of Hermes (page 381) draws them. Hill 69 is Hermes's 300 yards east of Little Nori. Hill Betty and
// Hill 105 are inferred: the crests on the west bank nearest his three quarters of a mile south and mile south-west.
const P = {
  littleNori: [126.962, 38.145], bigNori: [126.960, 38.147], hill69: [126.9651, 38.145], betty: [126.957, 38.1367], hill105: [126.947, 38.137],
  bongam: [128.524, 34.761], geoje: [128.62, 34.88], busan: [129.04, 35.10],
  moscow: [37.62, 55.75], beijing: [116.40, 39.90], pyongyang: [125.75, 39.02], seoul: [126.98, 37.57],
  baldy: [127.002, 38.232], porkchop: [127.0194, 38.2414], westview: [127.011, 38.223],
  vegas: [126.804, 38.007], reno: [126.794, 38.010], carson: [126.785, 38.003], ungok: [126.773, 38.006], hill67: [126.780, 38.013], hill190: [126.797, 38.024],
  hill200: [127.029, 38.230], hill347: [127.024, 38.221], hasakkol: [127.014, 38.254], pokkae: [127.036, 38.250],
  panmunjom: [126.665, 37.96], munsan: [126.785, 37.855],
  // towns between Busan and Seoul, at the points of their markers in the Korean stories before this one
  samnangjin: [128.8368, 35.426], miryang: [128.75, 35.49], daegu: [128.597, 35.876], waegwan: [128.4005, 35.992], gimcheon: [128.12, 36.12],
  yeongdong: [127.783, 36.175], daejeon: [127.43, 36.33], cheonan: [127.1475, 36.81], suwon: [127.0, 37.266],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// Markers as [point, icon, colour]. A place the plan calls contested has no family's colour.
const pages = [
  { id: 'the-noris',
    // wider than the battle: it also holds the card's point of before, 127.0, 38.137, and the plan's frame misses the
    // hills. Once the card stands on the ridge, [126.935, 38.125, 126.98, 38.157] is enough.
    bbox: [126.935, 38.12, 127.005, 38.16],
    routes: ['1st-division-1952-little-nori'],
    routeFiles: {
      // the two ends alone: back along the ridge from the hill the South Koreans had fallen back to
      '1st-division-1952-little-nori': route('The South Korean 1st Division wins back Little Nori, 13 December 1952', 'south-korea', [P.hill69, P.littleNori]),
    },
    markers: {
      'little-nori-1952': [P.littleNori, 'mountain'],
      'big-nori-1952': [P.bigNori, 'mountain'],
      'hill-69-1952': [P.hill69, 'mountain', 'south-korea'],
      'hill-betty-1952': [P.betty, 'mountain', 'south-korea'],
      'hill-105-1952': [P.hill105, 'mountain'],
    } },
  { id: 'bongam-island', routes: [],
    markers: {
      'bongam-1952': [P.bongam, 'skull', 'south-korea'],
      'geoje-december-1952': [P.geoje, 'tent', 'south-korea'],
      'busan-december-1952': [P.busan, 'anchor', 'south-korea'],
    } },
  { id: 'stalin-dies', routes: [],
    markers: {
      'moscow-march-1953': [P.moscow, 'landmark', 'soviet'],
      'beijing-march-1953': [P.beijing, 'landmark', 'china'],
      'pyongyang-march-1953': [P.pyongyang, 'landmark', 'north-korea'],
      'seoul-march-1953': [P.seoul, 'landmark', 'south-korea'],
    } },
  { id: 'old-baldy-lost',
    routes: ['31st-regiment-1953-old-baldy'],
    routeFiles: {
      // the two ends alone: north-west from the next hill
      '31st-regiment-1953-old-baldy': route('B Company of the US 31st Regiment attacks from Westview, night of 23 March 1953', 'usa', [P.westview, P.baldy]),
    },
    markers: {
      'old-baldy-march-1953': [P.baldy, 'mountain'],
      'pork-chop-march-1953': [P.porkchop, 'mountain'],
      'westview-march-1953': [P.westview, 'mountain', 'south-korea'],
    } },
  { id: 'vegas-reno-carson',
    // the three attacks open together, at ten past seven in the evening
    routes: [['358th-regiment-1953-carson', '358th-regiment-1953-reno-west', '358th-regiment-1953-reno-north']],
    routeFiles: {
      // the two ends alone
      '358th-regiment-1953-carson': route('Chinese platoons attack Carson from Ungok, 26 March 1953', 'china', [P.ungok, P.carson]),
      // the two ends alone: across the Seoul road
      '358th-regiment-1953-reno-west': route('A Chinese company attacks Reno from Hill 67, 26 March 1953', 'china', [P.hill67, P.reno]),
      // down from the north, west of Reno, which is its left flank as it faces the Chinese, and in from behind
      '358th-regiment-1953-reno-north': route('A Chinese company comes round Reno from Hill 190, 26 March 1953', 'china',
        [P.hill190, [126.7935, 38.0195], [126.7905, 38.0150], [126.7893, 38.0112], [126.7905, 38.0086], P.reno]),
    },
    markers: {
      'vegas-march-1953': [P.vegas, 'mountain'],
      'reno-march-1953': [P.reno, 'mountain'],
      'carson-march-1953': [P.carson, 'mountain', 'south-korea'],
      'ungok-march-1953': [P.ungok, 'mountain', 'north-korea'],
      'hill-67-march-1953': [P.hill67, 'mountain', 'north-korea'],
      'hill-190-march-1953': [P.hill190, 'mountain', 'north-korea'],
    } },
  { id: 'pork-chop-in-april',
    routes: ['31st-regiment-1953-pork-chop', '17th-regiment-1953-pork-chop'],
    routeFiles: {
      // down the road from Hill 200, then up the rear slope, which is the south side
      '31st-regiment-1953-pork-chop': route('K Company of the US 31st Regiment climbs Pork Chop, 17 April 1953', 'usa',
        [P.hill200, [127.0235, 38.2325], [127.0200, 38.2360], P.porkchop]),
      // between the two hills, out in front of the American line, and up the east finger with its back to Pokkae
      '17th-regiment-1953-pork-chop': route('E Company of the US 17th Regiment attacks round the east side, 18 April 1953', 'usa',
        [P.hill200, [127.0285, 38.2355], [127.0290, 38.2405], [127.0268, 38.2432], P.porkchop]),
    },
    markers: {
      'pork-chop-april-1953': [P.porkchop, 'mountain'],
      'old-baldy-april-1953': [P.baldy, 'mountain', 'north-korea'],
      'hill-200-april-1953': [P.hill200, 'mountain', 'south-korea'],
      'hill-347-april-1953': [P.hill347, 'mountain', 'south-korea'],
      'hasakkol-april-1953': [P.hasakkol, 'mountain', 'north-korea'],
      'pokkae-april-1953': [P.pokkae, 'mountain', 'north-korea'],
    } },
  { id: 'the-sick-go-home',
    routes: ['prisoners-1953-panmunjom', 'freed-prisoners-1953-munsan'],
    routeFiles: {
      // by train from Busan to Munsan: no source names the railway, and the line goes by the towns between Busan and
      // Seoul; from Munsan straight to Panmunjom
      'prisoners-1953-panmunjom': route('Sick Chinese and North Korean prisoners go from Busan to Panmunjom, April 1953', 'prisoners',
        [P.busan, P.samnangjin, P.miryang, P.daegu, P.waegwan, P.gimcheon, P.yeongdong, P.daejeon, P.cheonan, P.suwon, P.seoul, P.munsan, P.panmunjom]),
      // the two ends alone, beside the way out
      'freed-prisoners-1953-munsan': route('Prisoners freed in the north go from Panmunjom to Munsan, April 1953', 'prisoners',
        [P.panmunjom, P.munsan], { offset: 5 }),
    },
    markers: {
      'panmunjom-april-1953': [P.panmunjom, 'tent', 'demilitarized'],
      'munsan-april-1953': [P.munsan, 'train-front', 'south-korea'],
      'busan-april-1953': [P.busan, 'anchor', 'south-korea'],
      'geoje-april-1953': [P.geoje, 'tent', 'south-korea'],
    } },
];

const plan = read(`${PLAN}/pages.yaml`);
const maps = read(`${PLAN}/map.yaml`);
const texts = read(`${PLAN}/text.yaml`);
const textOf = id => texts[id] ?? texts.pages?.[id];
const patches = readIf(`${STORY}/.plan/zone-patches.yaml`);
const stages = Object.entries(readIf(`${STORY}/.plan/stages.yaml`));

// The plan's zones, then the patched ones, then each zone's stage in its place.
const zonesOf = id => {
  const zones = [...new Set([...maps[id].zones, ...(patches[id]?.zones ?? [])])];
  return zones.map(z => stages.find(([, s]) => s.zone === z && s.pages.includes(id))?.[0] ?? z);
};
const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Winter and Stalin"\n');
if (pages.map(p => p.id).join() !== plan.map(p => p.id).join()) throw new Error('pages differ from the plan');
pages.forEach((p, n) => {
  const pp = plan[n], mp = maps[p.id];
  const ids = Object.keys(p.markers);
  if (ids.join() !== pp.markers.join()) throw new Error(`${p.id}: markers differ from the plan`);
  const dir = path.join(SEC, `${String((n + 1) * 10).padStart(3, '0')}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\n` +
    `when: ${pp.until ? `{ from: ${pp.when}, to: ${pp.until} }` : pp.when}\n` +
    `bbox: [${(p.bbox ?? mp.bbox).join(', ')}]\nzones: ${list(zonesOf(p.id))}\nroutes: ${list(p.routes)}\nmarkers: ${list(ids)}\n`;
  if (pp.battles.length) y += `battle: ${pp.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + textOf(p.id).sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);

  const images = Object.fromEntries((textOf(p.id).images ?? []).filter(i => i.on?.startsWith('marker ')).map(i => [i.on.slice(7), i.name]));
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + ids.map(id => {
    const [point, icon, color] = p.markers[id], m = mp.markers[id];
    if (m.name.length > 30 || (m.note ?? '').length > 60) throw new Error(`${id}: label or note too long`);
    return `${id}:\n  lnglat: [${point.join(', ')}]\n  icon: ${icon}\n` + (color ? `  color: ${color}\n` : '') +
      (images[id] ? `  image: ${images[id]}\n` : '') + `  label: ${q(m.name)}\n` +
      (m.note ? `  note: ${q(m.note)}\n` : '') + (m.rank ? `  rank: ${m.rank}\n` : '');
  }).join(''));
  for (const [id, f] of Object.entries(p.routeFiles ?? {})) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
});
console.log('section 020: wrote', pages.length, 'pages');
