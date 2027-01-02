// Writes the page files, routes and markers of section 010, china-crosses-the-yalu. Run from the repo root:
//   node content/korea-chosin-and-the-chinese/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones, marker names, notes (but those of NOTES) and ranks, image names and sources are read from the plan,
// .plan/010-china-crosses-the-yalu/; the zones then from .plan/zone-patches.yaml and .plan/stages.yaml where they are
// written. Here stand the places, the icons and the lines of the routes.
//
// Every route is a reconstruction: the sources give the stations and no road. Where a comment says "today's road", the
// line is a simplified line of the road of today between the stations, from OpenStreetMap by its route server, and
// that the march took it is inferred.
import fs from 'node:fs';
import path from 'node:path';
import { load, JSON_SCHEMA } from 'js-yaml';

const STORY = 'content/korea-chosin-and-the-chinese', PLAN = `${STORY}/.plan/010-china-crosses-the-yalu`;
const SEC = `${STORY}/pages/010-china-crosses-the-yalu`;
const HEAD = `# Written by ${STORY}/.plans/pages010.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const read = f => fs.existsSync(f) ? load(fs.readFileSync(f, 'utf8'), { schema: JSON_SCHEMA }) ?? {} : {};

// Places: the towns are the sites of OpenStreetMap, or the plan's, and agree with the zone generator's table (zones.mjs,
// T) where it has the place, to a kilometre or so, but for Yongbyon.
const P = {
  beijing: [116.40, 39.91], antung: [124.382, 40.124], sinuiju: [124.398, 40.094], jian: [126.183, 41.124],
  // the bank of the Yalu below the town of Changdian (124.804, 40.480): the river mouth the Chinese chronology names
  changdian: [124.848, 40.436],
  manpo: [126.288, 41.155], chunggang: [126.873, 41.777],   // the town's own point: the border of the zones, drawn coarser, passes half a kilometre south of it
  kanggye: [126.594, 40.971],
  pyongyang: [125.753, 39.020], kaesong: [126.553, 37.972], wonsan: [127.428, 39.173], yangyang: [128.624, 38.081],
  huichon: [126.276, 40.171], onjong: [125.896, 40.109], chosan: [125.805, 40.831], unsan: [125.803, 39.972], anju: [125.661, 39.617],
  // eighteen air miles south of Chosan (010.23), on the road: the zone generator's point
  kojang: [125.850, 40.565],
  // eight miles out of Onjong along today's road to Pukchin (010.24)
  liangshuidong: [125.787, 40.172],
  // the town; the point 125.755, 39.797 of a Wikipedia article, which zones.mjs has, is the works west of it
  yongbyon: [125.805, 39.814],
  // the point of the Wikipedia article on the battle of the Chongchon, 39.8266 N 125.69 E, as in chongchon-1950.mjs: west
  // of Yongbyon, and some twelve miles south of Unsan, as Appleman has it
  yongsandong: [125.690, 39.827],
};

// Roads that two routes share
const TO_KANGGYE = [P.jian, P.manpo, [126.336, 41.156], [126.348, 41.097], [126.374, 41.054], [126.426, 41.046], [126.439, 41.013],
  [126.503, 40.993], [126.563, 40.993], P.kanggye];
const ONJONG_KOJANG = [P.onjong, [125.969, 40.204], [125.959, 40.241], [125.995, 40.322], [126.000, 40.364], [125.960, 40.383],
  [125.936, 40.432], [125.885, 40.465], [125.880, 40.525], P.kojang];
const HUICHON_ONJONG = [P.huichon, [126.270, 40.132], [126.234, 40.099], [126.198, 40.060], [126.160, 40.058], [126.110, 40.058],
  [126.056, 40.075], [126.025, 40.097], [125.962, 40.106], P.onjong];

const km = (a, b) => Math.hypot((a[0] - b[0]) * 111.32 * Math.cos((a[1] + b[1]) * Math.PI / 360), (a[1] - b[1]) * 110.95);
// the first `len` kilometres of a line
const first = (line, len) => {
  const out = [line[0]];
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], d = km(a, b);
    if (d >= len) return [...out, a.map((v, j) => +(v + (b[j] - v) * len / d).toFixed(3))];
    out.push(b); len -= d;
  }
  return out;
};

// id: [family, name, points, more properties]
const ROUTES = {
  // up the coast road from the parallel by Yangyang, and the towns of the coast, to Tongchon, short of Wonsan; the page's
  // day is the 8th, and they were at the south edge of the city on the 9th
  'rok-3rd-capital-divisions-1950-wonsan': ['south-korea', 'South Korean divisions go up the east coast towards Wonsan, October 1950',
    [[128.733, 38.0], P.yangyang, [128.575, 38.207], [128.460, 38.378], [128.415, 38.429], [128.330, 38.560], [128.186, 38.735], [128.060, 38.790], [127.960, 38.850], [127.891, 38.940]]],
  // over the bridge, then today's road by Kusong to north of Taechon, and into the hills above Unsan
  'cpv-39th-army-1950-unsan': ['china', 'The Chinese 39th Army marches to the hills above Unsan, October 1950',
    [P.antung, P.sinuiju, [124.497, 40.048], [124.617, 40.014], [124.780, 40.000], [124.973, 40.015], [125.064, 40.039], [125.200, 40.022], [125.254, 39.985],
      [125.400, 40.010], [125.560, 40.040], [125.690, 40.055], [125.775, 40.050]]],
  // over the bridge, then today's road by Uiju, south of Sakju and by Taegwan to Pukchin, and down towards Onjong
  'cpv-40th-army-1950-onjong': ['china', 'The Chinese 40th Army marches to the hills near Onjong, October 1950',
    [P.antung, P.sinuiju, [124.531, 40.190], [124.668, 40.271], [124.779, 40.297], [124.901, 40.293], [125.012, 40.265], [125.129, 40.260], [125.256, 40.275],
      [125.370, 40.318], [125.518, 40.295], [125.632, 40.241], [125.748, 40.202], [125.787, 40.172], [125.830, 40.146]]],
  // today's road by Manpo, Kanggye and Chonchon, and off it into the hills north-west of Huichon
  'cpv-38th-army-1950-huichon': ['china', 'The Chinese 38th Army marches towards Huichon, October 1950',
    [...TO_KANGGYE, [126.610, 40.929], [126.554, 40.875], [126.560, 40.803], [126.492, 40.725], [126.449, 40.671], [126.447, 40.617], [126.392, 40.530],
      [126.371, 40.448], [126.314, 40.368], [126.240, 40.300], [126.200, 40.250]]],
  // the same road to Kanggye, then today's road east over the mountains and down the Changjin to the west side of the lake
  'cpv-42nd-army-1950-chosin-reservoir': ['china', 'The Chinese 42nd Army marches to the Chosin Reservoir, October 1950',
    [...TO_KANGGYE, [126.698, 40.990], [126.750, 41.012], [126.834, 40.975], [126.900, 40.944], [127.026, 40.966], [127.129, 40.953],
      [127.156, 40.891], [127.193, 40.872], [127.173, 40.820], [127.152, 40.764], [127.140, 40.712], [127.158, 40.681], [127.159, 40.616], [127.131, 40.541]], { offset: 4 }],
  // today's road to Onjong and north to Kojang, then straight down the valley to Chosan
  'rok-7th-regiment-1950-chosan': ['south-korea', 'The South Korean 7th Regiment goes by Onjong and Kojang to Chosan, 24–26 October 1950',
    [...HUICHON_ONJONG, ...ONJONG_KOJANG.slice(1), [125.845, 40.620], [125.858, 40.690], [125.858, 40.735], [125.850, 40.786], P.chosan]],
  // the same road, to where it comes out above Onjong, some three miles short
  'rok-10th-19th-regiments-1950-onjong': ['south-korea', 'Two South Korean regiments go west towards Onjong, 27–28 October 1950',
    HUICHON_ONJONG.slice(0, -1), { offset: 6 }],
  // back down the road from Kojang for twenty miles, 32 km
  'rok-7th-regiment-1950-south-from-kojang': ['south-korea', 'The South Korean 7th Regiment starts south from Kojang, 29 October 1950',
    first([...ONJONG_KOJANG].reverse(), 32), { offset: 6 }],
  // over the Chongchon by the division's bridge at Anju, which Appleman gives, and up today's road by Yongbyon, over the
  // Kuryong at the Camel's Head Bend, to the bridge a mile and a half north-east of Unsan
  'rok-1st-division-1950-unsan': ['south-korea', 'The South Korean 1st Division advances by Yongbyon to Unsan, 25 October 1950',
    [[125.665, 39.640], [125.722, 39.660], [125.755, 39.699], [125.758, 39.729], [125.782, 39.767], P.yongbyon, [125.820, 39.850],
      [125.808, 39.890], [125.800, 39.919], [125.784, 39.933], [125.808, 39.951], P.unsan, [125.820, 39.988]]],
  // over the same bridge at Anju, then today's road west of Yongbyon to Yongsan-dong, and north by the Turtle Head Bend and
  // the Camel's Head Bend to the town: Appleman has the main supply road pass both bends
  'us-8th-cavalry-1950-unsan': ['usa', 'The American 8th Cavalry comes up by Yongsan-dong to Unsan, 29–31 October 1950',
    [P.anju, [125.665, 39.640], [125.722, 39.660], [125.745, 39.682], [125.721, 39.693], [125.698, 39.712],
      [125.677, 39.712], [125.648, 39.733], [125.611, 39.749], [125.628, 39.775], [125.649, 39.793], P.yongsandong,
      [125.705, 39.839], [125.724, 39.847], [125.736, 39.873], [125.748, 39.907], [125.767, 39.912], [125.787, 39.907], [125.800, 39.920],
      [125.782, 39.935], [125.808, 39.951], [125.815, 39.960], P.unsan], { offset: 6 }],
  // up the Korean side of the Yalu: the line of the border, one to two kilometres inside it, simplified; no road is given
  'prisoners-1950-manpo-chunggang-jin': ['civilians', 'The prisoners march from Manpo to Chunggang-jin, 31 October – 9 November 1950',
    [P.manpo, [126.323, 41.197], [126.358, 41.225], [126.396, 41.281], [126.453, 41.334], [126.471, 41.346],
      [126.490, 41.326], [126.536, 41.342], [126.539, 41.381], [126.519, 41.432], [126.559, 41.480], [126.599, 41.568], [126.587, 41.606], [126.628, 41.649],
      [126.687, 41.655], [126.739, 41.688], [126.794, 41.680], [126.822, 41.715], [126.875, 41.733], [126.890, 41.760], P.chunggang]],
};

// marker: [point, icon]
const MARKERS = {
  beijing: [P.beijing, 'scroll-text'], 'antung-october': [P.antung, 'tent'], 'kaesong-october': [P.kaesong, 'shield'],
  'wonsan-october': [P.wonsan, 'anchor'], 'pyongyang-october': [P.pyongyang, 'landmark'],
  'antung-crossing': [P.antung, 'train-front'], 'sinuiju-october': [P.sinuiju, 'flag'], changdian: [P.changdian, 'footprints'],
  'jian-october': [P.jian, 'footprints'], manpo: [P.manpo, 'flag'], 'pyongyang-entered': [P.pyongyang, 'landmark'],
  onjong: [P.onjong, 'flag'], liangshuidong: [P.liangshuidong, 'flame'], chosan: [P.chosan, 'flag'], kojang: [P.kojang, 'tent'],
  'huichon-october': [P.huichon, 'shield'],
  'unsan-october': [P.unsan, 'shield'], 'yongbyon-october': [P.yongbyon, 'tent'], 'yongsan-dong-october': [P.yongsandong, 'flag'],
  'manpo-march': [P.manpo, 'footprints'], 'chunggang-jin': [P.chunggang, 'flag'],
};
// the four armies marched in the same days: one leg
const TOGETHER = new Set(['across-the-yalu-by-night']);

// notes that the names check wants in other words than the plan's
const NOTES = { kojang: 'South Korean 7th Regiment cut off here, 26–29 October 1950' };

const pages = read(`${PLAN}/pages.yaml`), maps = read(`${PLAN}/map.yaml`), texts = read(`${PLAN}/text.yaml`).pages;
const stages = read(`${STORY}/.plan/stages.yaml`), patches = read(`${STORY}/.plan/zone-patches.yaml`);
const zonesOf = id => {
  const list = [...maps[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!list.includes(z)) list.push(z);
  return list.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "China Crosses the Yalu"\n');
pages.forEach((p, i) => {
  const map = maps[p.id], text = texts[p.id], dir = path.join(SEC, `${String((i + 1) * 10).padStart(3, '0')}-${p.id}`);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  const ids = map.routes.map(r => r.id);
  const when = p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when;
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: [${TOGETHER.has(p.id) ? `[${ids.join(', ')}]` : ids.join(', ')}]\n` +
    `markers: [${p.markers.join(', ')}]\n`;
  if (p.battles.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + p.markers.map(id => {
    const m = { ...map.markers[id], note: NOTES[id] ?? map.markers[id].note }, [at, icon] = MARKERS[id], image = (text.images ?? []).find(x => x.on === `marker ${id}`)?.name;
    if (m.name.length > 30 || m.note.length > 60) throw new Error(`${id}: label or note too long`);
    return `${id}:\n  lnglat: [${at.join(', ')}]\n  icon: ${icon}\n` + (m.holder === 'contested' ? '' : `  color: ${m.holder}\n`) +
      (image ? `  image: ${image}\n` : '') + `  label: ${q(m.name)}\n  note: ${q(m.note)}\n` + (m.rank ? `  rank: ${m.rank}\n` : '');
  }).join(''));
  for (const r of map.routes) {
    const [color, name, coordinates, more = {}] = ROUTES[r.id];
    if (color !== r.family) throw new Error(`${r.id}: the plan has ${r.family}`);
    fs.writeFileSync(path.join(dir, 'routes', `${r.id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id: r.id, name, style: 'solid', arrows: true, color, ...more }, geometry: { type: 'LineString', coordinates } }) + '\n');
  }
});
console.log('section 010: wrote', pages.length, 'pages');
