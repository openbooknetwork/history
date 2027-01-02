// Writes the page files, routes and markers of section 010, landing-at-inchon. Run from the repo root:
//   node content/korea-inchon-to-the-yalu/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is .plan/010-landing-at-inchon/{pages,map,text}.yaml. Titles, dates, frames, zones, sources, labels,
// notes and holders are read from it, but for the frame of waegwan-taken; the places, the lines and the icons are set here. It takes the zones of
// .plan/zone-patches.yaml and the stages of .plan/stages.yaml where they are written. The numbers 040 to 060 are left
// for the phase pages of inchon-1950, which the battle implementor writes.
//
// A marker whose holder is `contested` or `none` has no colour. Roads, peaks, towns and buoys are OpenStreetMap's of
// today, read on 1 January 2027. Almost every route is a reconstruction, for the reason map.yaml gives under `why`;
// the comment over each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const yaml = createRequire(path.resolve('package.json'))('js-yaml');

const STORY = 'content/korea-inchon-to-the-yalu';
const PLAN = `${STORY}/.plan/010-landing-at-inchon`;
const SEC = `${STORY}/pages/010-landing-at-inchon`;
const HEAD = `# Written by ${STORY}/.plans/pages010.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) ?? {} : {};

const P = {
  // towns, as the two stories before this one have them
  inchon: [126.618, 37.474], seoul: [126.978, 37.566], busan: [129.04, 35.115], daegu: [128.597, 35.876],
  pohang: [129.367, 36.035], waegwan: [128.4005, 35.992], changnyeong: [128.496, 35.53], yeongdeungpo: [126.907, 37.517],
  yeongdeok: [129.3653, 36.415],         // the county office, in the town
  jangsa: [129.376, 36.282],             // the article on the battle
  jangsaHills: [129.3637, 36.2898],      // the nearest height behind the beach, about 95 m, by the elevation tiles
  hyeongsan: [129.3736, 36.0112],        // the old Hyeongsan bridge; that it is the bridge of 1950 is inferred
  nakdong: [128.3892, 35.8796],             // on the river, west of Daegu
  wolmido: [126.6023, 37.4723],          // its article
  // the middle of the causeway, between the island and the shore as the zones have them
  causeway: [126.608, 37.4778],
  // in the channel just north of Palmi-do, at the southern edge of the frame
  channel: [126.52, 37.374],
  // the two beaches: no source read gives coordinates. Red Beach is on the shore just north of the causeway, and Blue
  // Beach nearly three miles south-east of it (010.45, 010.49), each on the edge of its zone of that evening
  red: [126.6135, 37.4815], blue: [126.632, 37.443],
  // Hill 268: Geummusan, 279 m, south-east of the town. Hill 121: Dalsan, 116 m, by the river road a good mile south
  hill268: [128.4264, 35.9601], hill121: [128.4005, 35.9714],
  // Hill 308: Seongsan, 302 m, by the road to Chogye, a little over a mile west of the river across from Changnyeong
  hill308: [128.3277, 35.5537],
  gimpo: [126.791, 37.558], ascom: [126.7244, 37.4905],   // Bupyeong, by the station
  mahangri: [126.7537, 37.4885],         // 3,000 yards along the road from Ascom City (Montross and Canzona, ch. IX)
  // Sosa: the centre of Bucheon. The hill of 124 m about a mile east of it, just north of the railway, is Hill 123 as
  // Montross and Canzona have it; no such hill lies a mile east of the station that is called Sosa today
  sosa: [126.783, 37.4845], hill123: [126.7963, 37.4898],
};

const S = 'south-korea', N = 'north-korea', US = 'usa';
// `routes` groups the routes of one family that are no legs of one march: they draw together, with no number.
const pages = {
  'a-landing-far-behind-the-front': { nnn: '010', routes: [], lines: {},
    markers: { 'inchon-plan': [P.inchon, 'target'], 'seoul-plan': [P.seoul, 'landmark'], 'busan-perimeter': [P.busan, 'anchor'],
      'daegu-perimeter': [P.daegu, 'shield'], 'nakdong-front': [P.nakdong, 'waves'] } },
  jangsa: { nnn: '020',
    routes: [['miryang-battalion-1950-jangsa', 'southern-3rd-division-1950-hyeongsan'], 'northern-12th-regiment-1950-jangsa'],
    lines: {
      // from a short way off the beach to the height behind it
      'miryang-battalion-1950-jangsa': ['The Miryang Guerrilla Battalion lands at Jangsa, night of 14–15 September 1950', S,
        [[129.392, 36.278], P.jangsa, P.jangsaHills]],
      // the last stretch alone, back down from the height, and short of the beach
      'northern-12th-regiment-1950-jangsa': ['The North Korean 12th Regiment drives the battalion to the beach, 15 September 1950', N,
        [[129.3645, 36.2945], [129.3695, 36.2905], [129.3735, 36.2855]]],
      // from the south up to the near end of the bridge
      'southern-3rd-division-1950-hyeongsan': ['The South Korean 3rd Division attacks at the Hyeongsan, 16–18 September 1950', S,
        [[129.361, 35.955], [129.367, 35.985], [129.3745, 36.0095]]],
    },
    markers: { 'jangsa-beach': [P.jangsa, 'anchor'], 'pohang-front': [P.pohang, 'flag'], 'hyeongsan-river': [P.hyeongsan, 'waves'],
      yeongdeok: [P.yeongdeok, 'house'] } },
  inchon: { nnn: '030', routes: ['x-corps-fleet-1950-inchon'],
    lines: {
      // the buoys of the fairway of today, from the south past Palmi-do to the outer harbour; it stops short of Wolmi-do
      'x-corps-fleet-1950-inchon': ['The invasion fleet comes up Flying Fish Channel to Inchon, 13–15 September 1950', US,
        [[126.455, 37.29], [126.49, 37.345], P.channel, [126.547, 37.4], [126.5715, 37.413], [126.584, 37.428], [126.5875, 37.4415], [126.59, 37.455]]],
    },
    markers: { 'inchon-city': [P.inchon, 'landmark'], 'wolmi-do': [P.wolmido, 'flame'], 'wolmi-do-causeway': [P.causeway, 'link'],
      'flying-fish-channel': [P.channel, 'ship'], 'red-beach': [P.red, 'anchor'], 'blue-beach': [P.blue, 'anchor'] } },
  // The plan's frame ends at 35.42 in the south, and the legend then covers Changnyeong, Hill 308 and the two southern
  // routes. The south edge at 35.0 lifts them clear of it; the other three edges are the plan's.
  'waegwan-taken': { nnn: '070', bbox: [128.15, 35.0, 128.8, 36.12],
    routes: [['5th-rct-1950-waegwan', '5th-rct-1950-hill-268', '38th-infantry-1950-hill-308'],
      ['northern-3rd-division-1950-over-the-nakdong', 'northern-2nd-division-1950-over-the-nakdong']],
    lines: {
      // the road up the east bank of the river, past Hill 121
      '5th-rct-1950-waegwan': ['The American 5th Regimental Combat Team takes Waegwan, 16–19 September 1950', US,
        [[128.4102, 35.9054], [128.4109, 35.9097], [128.4059, 35.9224], [128.4027, 35.942], [128.3975, 35.9625], P.hill121, [128.3989, 35.9855], P.waegwan]],
      // along the same road, then north-east to the hill
      '5th-rct-1950-hill-268': ['The American 5th Regimental Combat Team attacks Hill 268, 18–19 September 1950', US,
        [[128.4135, 35.906], [128.4125, 35.923], [128.417, 35.942], P.hill268]],
      // over the river just north of the town
      'northern-3rd-division-1950-over-the-nakdong': ['The North Korean 3rd Division flees over the Nakdong, 19 September 1950', N,
        [P.waegwan, [128.401, 36.002], [128.392, 36.008], [128.376, 36.011]]],
      // due west from the hills before the town, over the river
      'northern-2nd-division-1950-over-the-nakdong': ['The North Korean 2nd Division goes back over the Nakdong, from 16 September 1950', N,
        [[128.442, 35.53], [128.4, 35.531], [128.365, 35.53], [128.34, 35.529]]],
      // over the river by the road to Chogye
      '38th-infantry-1950-hill-308': ['The American 38th Infantry crosses the Nakdong to Hill 308, 18 September 1950', US,
        [[128.364, 35.541], [128.35, 35.544], [128.338, 35.549], P.hill308]],
    },
    markers: { 'waegwan-breakout': [P.waegwan, 'flag'], 'hill-268-breakout': [P.hill268, 'mountain'], 'hill-121': [P.hill121, 'mountain'],
      'daegu-breakout': [P.daegu, 'landmark'], 'changnyeong-breakout': [P.changnyeong, 'shield'], 'hill-308': [P.hill308, 'mountain'] } },
  'gimpo-airfield': { nnn: '080',
    routes: ['northern-tanks-1950-ascom-city', ['5th-marines-1950-gimpo', '1st-marines-1950-seoul-road']],
    lines: {
      // the last stretch of the Seoul road
      'northern-tanks-1950-ascom-city': ['North Korean tanks come down the Seoul road to Ascom City, dawn of 17 September 1950', N,
        [[126.7653, 37.4884], P.mahangri, [126.7425, 37.4887], [126.7345, 37.4893], [126.729, 37.4911], P.ascom]],
      // the roads of today from the eastern edge of the place north-east to the southern end of the runway
      '5th-marines-1950-gimpo': ['The American 5th Marines march from Ascom City to Gimpo airfield, 17 September 1950', US,
        [P.ascom, [126.7302, 37.4909], [126.7352, 37.4938], [126.7551, 37.4941], [126.7609, 37.5151], [126.7611, 37.5201], [126.7673, 37.5202],
          [126.7712, 37.5237], [126.778, 37.5258], [126.7815, 37.5261], [126.8038, 37.5424]]],
      // the main road by Mahang-ri and Sosa, then over the railway to the hill
      '1st-marines-1950-seoul-road': ['The American 1st Marines push along the Seoul road to Hill 123, 17–18 September 1950', US,
        [P.ascom, [126.7289, 37.4911], [126.7368, 37.489], P.mahangri, [126.7653, 37.4884], P.sosa, [126.79, 37.4853], P.hill123], { offset: 5 }],
    },
    markers: { 'gimpo-airfield': [P.gimpo, 'plane'], 'ascom-city': [P.ascom, 'bomb'], 'inchon-beachhead': [P.inchon, 'anchor'],
      sosa: [P.sosa, 'shield'], 'yeongdeungpo-ahead': [P.yeongdeungpo, 'house'], 'seoul-ahead': [P.seoul, 'landmark'] } },
};

const plan = load(`${PLAN}/pages.yaml`).filter(p => !p.phase_of), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`), stages = load(`${STORY}/.plan/stages.yaml`);
const same = (a, b, what) => { if ([...a].sort().join() !== [...b].sort().join()) throw new Error(`${what}: the plan has ${a}, the script ${b}`); };
// the plan's zones, then those the patches add, then each zone's stage in its place
const zonesOf = id => {
  const list = [...maps[id].zones], patch = patches[id];
  for (const z of (Array.isArray(patch) ? patch : patch?.zones) ?? []) if (!list.includes(z.id ?? z)) list.push(z.id ?? z);
  return list.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};
const list = a => `[${a.map(x => Array.isArray(x) ? list(x) : x).join(', ')}]`;
const marker = (id, [at, icon], m) => `${id}:\n  lnglat: [${at.join(', ')}]\n  icon: ${icon}\n` +
  (['contested', 'none'].includes(m.holder) ? '' : `  color: ${m.holder}\n`) + `  label: ${q(m.name)}\n` +
  (m.note ? `  note: ${q(m.note)}\n` : '') + (m.rank ? `  rank: ${m.rank}\n` : '');

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Landing at Inchon"\n');
for (const p of plan) {
  const page = pages[p.id], map = maps[p.id];
  same((map.routes ?? []).map(r => r.id), page.routes.flat(), p.id);
  same(page.routes.flat(), Object.keys(page.lines), p.id);
  same(p.markers, Object.keys(page.markers), p.id);
  const dir = path.join(SEC, `${page.nnn}-${p.id}`), file = path.join(dir, 'page.yaml');
  fs.mkdirSync(page.routes.length ? path.join(dir, 'routes') : dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\n` +
    `when: ${p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when}\nbbox: ${list(page.bbox ?? map.bbox)}\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(page.routes)}\nmarkers: ${list(p.markers)}\n`;
  if (p.battles?.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  if (['waegwan-taken', 'gimpo-airfield'].includes(p.id))
    y += 'map_sources:\n  - text: "Roads: © OpenStreetMap contributors, ODbL"\n    url: https://www.openstreetmap.org/copyright\n';
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + p.markers.map(id => marker(id, page.markers[id], map.markers[id])).join(''));
  for (const [id, [name, color, coordinates, extra]] of Object.entries(page.lines))
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id, name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } }) + '\n');
}
console.log('section 010: wrote', plan.length, 'pages');
