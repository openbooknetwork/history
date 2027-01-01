// Writes the page files, routes and markers of section 020, first-blow-and-pause. Run from the repo root:
//   node content/korea-chosin-and-the-chinese/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones, ranks, images and sources come from the plan,
// content/korea-chosin-and-the-chinese/.plan/020-first-blow-and-pause/{pages,map,text,battles}.yaml, with the zones of
// zone-patches.yaml and the stages of stages.yaml where they are written.
// Where a route follows a road, it is that of OpenStreetMap today, simplified: no source read maps the roads of 1950. The comment over each
// route says what its line follows, and the plan gives its basis.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-chosin-and-the-chinese';
const PLAN = `${STORY}/.plan/020-first-blow-and-pause`;
const SEC = `${STORY}/pages/020-first-blow-and-pause`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const read = f => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null;

// Places: the towns as zones.mjs has them (its T), the rest by the coordinates map.yaml gives.
const P = {
  unsan: [125.803, 39.972], turtle: [125.751, 39.907], camel: [125.782, 39.935], ipsok: [125.90, 39.91],
  yongsanDong: [125.82, 39.85], yongbyon: [125.805, 39.814], // Yongbyon by OpenStreetMap's town
  hamhung: [127.546, 39.911], majonDong: [127.38, 40.05], sudong: [127.33, 40.13], chinhungNi: [127.30, 40.17],
  funchilin: [127.295, 40.215], reservoirSouth: [127.25, 40.40], reservoir: [127.20, 40.50],
  anju: [125.655, 39.622], kunuRi: [125.89, 39.702], hill622: [125.94, 39.73], hill123: [125.68, 39.70],
  taechon: [125.492, 39.919], pakchon: [125.582, 39.723], battery: [125.59, 39.695], ridge: [125.61, 39.705],
  jian: [126.18, 41.12], linjiang: [126.913, 41.809], dayudong: [125.60, 40.25], sinuiju: [124.402, 40.107],
  manpo: [126.282, 41.152], kanggye: [126.593, 40.971], yudamNi: [127.112, 40.480],
  yongwon: [126.543, 39.823], tokchon: [126.31, 39.76],
  kasan: [125.475, 39.702], chongju: [125.21, 39.693], hagaruRi: [127.249, 40.384],
  iwon: [128.652, 40.324], pukchong: [128.309, 40.243], pungsan: [128.156, 40.819], kapsan: [128.292, 41.094],
  hyesanjin: [128.18, 41.40],
};

const route = (name, color, coords) => ({ name, color, coords });
const m = (lnglat, icon, label, note) => ({ lnglat, icon, label, note });

const pages = [
  { dir: '010-unsan-surrounded', routes: {
      // up the valley of the Kuryong to the ridge just south of the bend, where the Chinese block stood
      '5th-cavalry-1950-turtle-head-bend': route('US 5th Cavalry goes north and finds the road blocked, 1 November 1950', 'usa',
        [P.yongsanDong, [125.797, 39.857], [125.776, 39.868], [125.762, 39.882], [125.751, 39.894]]),
    }, markers: {
      'unsan-november': m(P.unsan, 'shield', 'Unsan', 'US 8th Cavalry stands on three sides, 1 November 1950'),
      'turtle-head-bend': m(P.turtle, 'swords', 'the Turtle Head Bend', 'The Chinese block the road by noon, 1 November 1950'),
      'camels-head-bend': m(P.camel, 'shield', "the Camel's Head Bend", 'An American battalion guards its bridge, 1 November 1950'),
      'ipsok': m(P.ipsok, 'map-pin', 'Ipsok', 'On the one road out to the east, 1 November 1950'),
      'yongsan-dong': m(P.yongsanDong, 'tent', 'Yongsan-dong', 'Command post of the American 1st Cavalry Division'),
    } },
  // 020 to 040 are the phase pages of unsan-1950
  { dir: '050-sudong', routes: {
      // the one road up the valley, as it runs today
      '7th-marines-1950-sudong': route('US 7th Marines fight up the road to Chinhung-ni, 2–4 November 1950', 'usa',
        [P.majonDong, [127.360, 40.077], [127.355, 40.100], [127.334, 40.110], [127.333, 40.130], [127.344, 40.137],
          [127.345, 40.151], [127.326, 40.170], P.chinhungNi]),
      // only the two ends are given: through the hills on the west side of the road, past Chinhung-ni to Hills 891 and 987
      '124th-division-1950-chinhung-ni': route('Chinese 124th Division falls back to the hills, night of 3 November 1950', 'china',
        [[127.318, 40.132], [127.295, 40.145], [127.278, 40.165], [127.280, 40.185], [127.290, 40.199]]),
    }, markers: {
      'hamhung-november': m(P.hamhung, 'flag', 'Hamhung', 'US 7th Marines set out from here, 1 November 1950'),
      'majon-dong': m(P.majonDong, 'flag', 'Majon-dong', 'US marines relieve the South Koreans, 2 November 1950'),
      'sudong': m(P.sudong, 'map-pin', 'Sudong', 'The marines pass through it on 4 November 1950'),
      'chinhung-ni': m(P.chinhungNi, 'flame', 'Chinhung-ni', 'The last North Korean tanks are destroyed, 4 November 1950'),
      'funchilin-pass-november': m(P.funchilin, 'mountain', 'Funchilin Pass', 'The Chinese hold two hills below it to 6 November 1950'),
      'chosin-reservoir-early-november': m(P.reservoirSouth, 'waves', 'the Chosin Reservoir', 'Where the road from Hamhung leads'),
    } },
  { dir: '060-chongchon-bridgehead', routes: {
      // today's road down the valley of the Taeryong, on its east side
      '27th-brigade-1950-pakchon': route('27th British Commonwealth Brigade goes back to Pakchon, 3 November 1950', 'britain',
        [P.taechon, [125.530, 39.904], [125.584, 39.881], [125.624, 39.871], [125.637, 39.857], [125.622, 39.817],
          [125.611, 39.784], [125.617, 39.758], [125.598, 39.737], P.pakchon]),
      // the two ends are the plan's; between them today's road, over the Chongchon at Anju
      'south-korean-1st-division-1950-chongchon': route('South Korean 1st Division goes back over the river, 3–4 November 1950', 'south-korea',
        [P.yongbyon, [125.810, 39.797], [125.788, 39.780], [125.774, 39.754], [125.758, 39.729], [125.753, 39.690],
          [125.724, 39.665], [125.705, 39.634], P.anju]),
      // down the Chongchon valley through the area of Won-ni, four miles north-east of Kunu-ri, and up the hill. The
      // line begins some miles beyond Won-ni: from the village itself to the hill it is a mile, too short to be seen
      '38th-army-1950-hill-622': route('Chinese 38th Army attacks Hill 622 by Won-ni, 4 November 1950', 'china',
        [[126.005, 39.800], [125.972, 39.775], [125.948, 39.748], P.hill622]),
    }, markers: {
      'anju': m(P.anju, 'flag', 'Anju', 'The bridges behind the bridgehead'),
      'kunu-ri-november': m(P.kunuRi, 'shield', 'Kunu-ri', 'The Chinese attack is stopped, 4 November 1950'),
      'hill-622': m(P.hill622, 'mountain', 'Hill 622', 'It changes hands several times, 4 November 1950'),
      'hill-123': m(P.hill123, 'mountain', 'Hill 123', 'Overrun from the rear in the night of 5 November 1950'),
    } },
  { dir: '070-pakchon', routes: {
      // round the town on the east through the hills, and on the guns from the east, as Appleman has the fire come
      'chinese-1950-pakchon-battery': route('Chinese troops pass round Pakchon to the guns, 4–5 November 1950', 'china',
        [[125.632, 39.752], [125.648, 39.730], [125.648, 39.708], [125.630, 39.694], [125.597, 39.694]]),
      // down the west bank of the Taeryong, over it south of the ridge, and north up to the ridge
      'australians-1950-pakchon': route('Australian 3rd Battalion crosses back and storms the ridge, 5 November 1950', 'britain',
        [[125.562, 39.727], [125.557, 39.712], [125.564, 39.695], [125.576, 39.685], [125.598, 39.682], [125.609, 39.690], P.ridge]),
      // today's road south; the end is 5,000 yards north of the Chongchon
      '27th-brigade-1950-chongchon': route('27th British Commonwealth Brigade goes back to the south, 5 November 1950', 'britain',
        [P.pakchon, [125.580, 39.705], [125.594, 39.689], [125.594, 39.665]]),
    }, markers: {
      'pakchon': m(P.pakchon, 'flag', 'Pakchon', 'The Commonwealth brigade gives it up, 5 November 1950'),
      'pakchon-battery': m(P.battery, 'target', 'the battery below Pakchon', 'American guns fire 1,400 rounds, 5 November 1950'),
      'pakchon-ridge': m(P.ridge, 'mountain', 'the ridge below Pakchon', 'The Australians take it, and lose part of it by night'),
    } },
  { dir: '080-the-hidden-army',
    // the army from Jian and the two from Linjiang march in the same days: one leg
    order: [['9th-army-group-1950-jian', '9th-army-group-1950-linjiang'], '42nd-army-1950-tokchon'],
    routes: {
      // over the Yalu to Manpo, then the roads of today by Kanggye and over the mountains to Yudam-ni, the way of the
      // 42nd Army in October, and to the west shore of the reservoir
      '9th-army-group-1950-jian': route('Chinese 9th Army Group: one army from Jian to the reservoir, November 1950', 'china',
        [P.jian, [126.23, 41.145], P.manpo, [126.34, 41.155], [126.34, 41.11], [126.379, 41.042], [126.453, 40.994], P.kanggye,
          [126.609, 40.902], [126.546, 40.876], [126.562, 40.798], [126.495, 40.715], [126.457, 40.689], [126.462, 40.617],
          [126.553, 40.58], [126.678, 40.523], [126.801, 40.616], [126.882, 40.641], [126.913, 40.573], [126.859, 40.486],
          [127.007, 40.497], P.yudamNi, [127.135, 40.497]]),
      // only the two ends are given: a plain line south-east over the mountains to the north-west shore, along no road
      '9th-army-group-1950-linjiang': route('Chinese 9th Army Group: two armies from Linjiang to the reservoir, November 1950', 'china',
        [P.linjiang, [126.925, 41.620], [126.985, 41.400], [127.045, 41.170], [127.075, 40.950], [127.105, 40.740], [127.150, 40.560]]),
      // from Yudam-ni south through the mountains to Taehung and south-west by Yongwon; only the two ends are given
      '42nd-army-1950-tokchon': route('Chinese 42nd Army moves south-west towards Tokchon, November 1950', 'china',
        [[127.125, 40.470], [127.060, 40.350], [126.980, 40.220], [126.936, 40.092], [126.760, 39.960], P.yongwon,
          [126.420, 39.780], P.tokchon]),
    }, markers: {
      'jian-november': m(P.jian, 'waves', 'Jian', 'One Chinese army crosses here, November 1950'),
      'linjiang': m(P.linjiang, 'waves', 'Linjiang', 'Two Chinese armies cross here, November 1950'),
      'dayudong': m(P.dayudong, 'tent', 'Dayudong', "Peng Dehuai's command meets, 13 November 1950"),
      'chosin-reservoir-mid-november': m(P.reservoir, 'mountain', 'the Chosin Reservoir', 'The Chinese 9th Army Group gathers in the hills round it'),
      'sinuiju-november': m(P.sinuiju, 'flame', 'Sinuiju', 'Raided by 79 American bombers, 8 November 1950'),
    } },
  { dir: '090-to-end-the-war',
    // the march to the Yalu ended on 21 November, before the attack; the three columns of 24 November go
    // forward together
    order: ['17th-infantry-1950-hyesanjin', ['21st-infantry-1950-chongju', 'south-korean-1st-division-1950-taechon', '25th-division-1950-unsan']],
    routes: {
      // west along the coast road, to the edge of the stage of 24 November
      '21st-infantry-1950-chongju': route('US 21st Infantry marches towards Chongju, 24 November 1950', 'usa',
        [P.kasan, [125.430, 39.703], [125.384, 39.697], [125.325, 39.698]]),
      // up the Taeryong, to four miles short of Taechon
      'south-korean-1st-division-1950-taechon': route('South Korean 1st Division goes up the Taeryong, 24 November 1950', 'south-korea',
        [P.pakchon, [125.592, 39.750], [125.592, 39.813], [125.600, 39.843], [125.570, 39.862], [125.535, 39.866]]),
      // up the Kuryong, to the edge of the stage of 24 November
      '25th-division-1950-unsan': route('US 25th Division goes up the Kuryong towards Unsan, 24 November 1950', 'usa',
        [P.yongsanDong, [125.800, 39.870], [125.797, 39.900], [125.802, 39.930]]),
      // the roads of today: along the coast to Pukchong, then north over the mountains by Pungsan and Kapsan
      '17th-infantry-1950-hyesanjin': route('US 17th Infantry marches from Iwon to the Yalu, 29 October – 21 November 1950', 'usa',
        [P.iwon, [128.613, 40.326], [128.600, 40.200], [128.562, 40.180], [128.366, 40.180], P.pukchong, [128.268, 40.325],
          [128.293, 40.381], [128.300, 40.516], [128.279, 40.583], [128.135, 40.703], [128.142, 40.762], P.pungsan,
          [128.105, 40.870], [128.105, 40.960], [128.200, 40.993], [128.288, 41.044], P.kapsan, [128.238, 41.174],
          [128.215, 41.290], P.hyesanjin]),
    }, markers: {
      'chongju': m(P.chongju, 'target', 'Chongju', 'The Americans come halfway to it, 24 November 1950'),
      'taechon': m(P.taechon, 'target', 'Taechon', 'The South Koreans stop four miles short, 24 November 1950'),
      'hagaru-ri-november': m(P.hagaruRi, 'flag', 'Hagaru-ri', 'Held by the US marines since 15 November 1950'),
      'iwon': m(P.iwon, 'anchor', 'Iwon', 'The US 7th Division lands from 29 October 1950'),
      'hyesanjin': m(P.hyesanjin, 'flag', 'Hyesanjin', 'Americans on the Yalu since 21 November 1950'),
    } },
];

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const planned = read(`${PLAN}/pages.yaml`), maps = read(`${PLAN}/map.yaml`), texts = read(`${PLAN}/text.yaml`);
const battles = read(`${PLAN}/battles.yaml`) ?? [];
const patches = read(`${STORY}/.plan/zone-patches.yaml`) ?? {}, stages = read(`${STORY}/.plan/stages.yaml`) ?? {};
// text.yaml holds the pages at its top or under `pages`
const textOf = id => texts[id] ?? texts.pages?.[id] ?? Object.values(texts).find(v => v?.[id])?.[id];

const zonesOf = id => {
  const zones = [...maps[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!zones.includes(z)) zones.push(z);
  return zones.map(z => Object.entries(stages).find(([, s]) => s.zone === z && s.pages.includes(id))?.[0] ?? z);
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "First Blow and Pause"\n');
for (const p of pages) {
  const id = p.dir.slice(4), plan = planned.find(x => x.id === id), map = maps[id], text = textOf(id);
  const names = Object.keys(p.markers);
  if (names.join() !== plan.markers.join()) throw new Error(`${id}: the markers differ from the plan`);
  const dir = path.join(SEC, p.dir), file = path.join(dir, 'page.yaml');
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  const battle = battles.find(b => b.page === id);
  let y = HEAD + `title: ${q(plan.title)}\ndate: ${q(plan.date)}\n` +
    `when: ${plan.until ? `{ from: ${plan.when}, to: ${plan.until} }` : plan.when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: ${list(zonesOf(id))}\nroutes: ${list(p.order ?? Object.keys(p.routes))}\nmarkers: ${list(names)}\n`;
  if (battle) y += `battle: ${battle.id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);

  let out = HEAD;
  for (const [name, k] of Object.entries(p.markers)) {
    if (k.label.length > 30 || k.note.length > 60) throw new Error(`${name}: label or note too long`);
    const { holder, rank } = map.markers[name];
    const image = (text.images ?? []).find(i => i.on === `marker ${name}`)?.name;
    out += `${name}:\n  lnglat: [${k.lnglat.join(', ')}]\n  icon: ${k.icon}\n`;
    if (!['contested', 'none'].includes(holder)) out += `  color: ${holder}\n`; // a contested place has the accent colour
    if (image) out += `  image: ${image}\n`;
    out += `  label: ${q(k.label)}\n  note: ${q(k.note)}\n`;
    if (rank) out += `  rank: ${rank}\n`;
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), out);
  for (const [name, r] of Object.entries(p.routes)) {
    fs.writeFileSync(path.join(dir, 'routes', `${name}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id: name, name: r.name, style: 'solid', arrows: true, color: r.color },
      geometry: { type: 'LineString', coordinates: r.coords } }) + '\n');
  }
}
console.log('section 020: wrote', pages.length, 'pages');
