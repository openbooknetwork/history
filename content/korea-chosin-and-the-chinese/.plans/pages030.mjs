// Writes the page files, routes and markers of section 030, the-great-attack. Run from the repo root:
//   node content/korea-chosin-and-the-chinese/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-chosin-and-the-chinese/.plan/030-the-great-attack/{pages,map,text}.yaml: titles,
// dates, frames, zones, labels, notes, ranks, sources and images are read from it, and the stages of the zones from
// .plan/stages.yaml. The gaps in the numbers are for the phase pages, which the battle implementor writes: 030 to 050
// of chongchon-1950, 080 and 090 of yudam-ni-1950, 110 and 120 of east-of-chosin-1950.
//
// Every route is a reconstruction: the sources give the stations. Where a comment says "the road of today", the line
// between them is the main road in OpenStreetMap, simplified; that it runs as the road of 1950 did is inferred.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-chosin-and-the-chinese';
const PLAN = `${STORY}/.plan/030-the-great-attack`;
const SEC = `${STORY}/pages/030-the-great-attack`;
const HEAD = `# Written by ${STORY}/.plans/pages030.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

// Places: the coordinates of the plan where it gives them, else those of the zone generator (zones.mjs, T)
const P = {
  // Yongwon is the town of today in OpenStreetMap, as in zones.mjs, north of Yongdong-ni
  tokchon: [126.31, 39.76], yongwon: [126.543, 39.823], yongdong: [126.535, 39.706], maengsan: [126.507, 39.657],
  pukchang: [126.301, 39.572], kujang: [126.032, 39.865], somin: [126.169, 39.880], kunuri: [125.89, 39.702],
  kaechon: [125.970, 39.675], sinnim: [126.010, 39.690], wawon: [126.06, 39.705],
  // on the Chongchon as OpenStreetMap has it, above Kujang-dong and behind the front of 25 November
  chongchon: [126.088, 39.943],
  // on the Kuryong as OpenStreetMap has it, south of Unsan and behind that front
  kuryong: [125.795, 39.900],
  kotori: [127.300, 40.284], hagaru: [127.249, 40.384], toktong: [127.161, 40.394], yudam: [127.112, 40.480],
  // on the water in the middle of the lake
  reservoir: [127.200, 40.490],
  hudong: [127.28, 40.43],
  // where the road turns round the head of the inlet
  inlet: [127.286, 40.489],
  // on the lake road 23 km from Hagaru-ri and five miles from the inlet, south of the lake's northern arm: Mossman has ten
  // miles and four (030.95), Coombs about 21 km, and the force was still to attack north to Kalchon, grid CV5191
  faith: [127.256, 40.525],
  songjin: [129.196, 40.667], kilchu: [129.334, 40.964], chongjin: [129.795, 41.780],
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });

const pages = {
  'the-front-breaks-at-tokchon': { dir: '010',
    routes: {
      // ten miles straight south to the town (030.5, 030.7): no file gives the track over the hills
      'chinese-38th-army-1950-tokchon': route('The Chinese 38th Army breaks through to Tokchon, 25–26 November 1950', 'china',
        [[126.31, 39.905], P.tokchon]),
      // from six miles east of Yongdong-ni, straight to the village and on to Maengsan (030.5, 030.11)
      'chinese-42nd-army-1950-maengsan': route('The Chinese 42nd Army comes by Yongdong-ni to Maengsan, 25–26 November 1950', 'china',
        [[126.648, 39.715], P.yongdong, P.maengsan]),
    },
    markers: {
      tokchon: { at: P.tokchon, icon: 'flag', color: 'north-korea' },
      yongwon: { at: P.yongwon, icon: 'flag', color: 'north-korea' },
      maengsan: { at: P.maengsan, icon: 'flag', color: 'north-korea' },
      'pukchang-ni': { at: P.pukchang, icon: 'shield', color: 'un-held' },
    } },
  'the-chongchon-valley': { dir: '020', markers: {
    'chongchon-valley': { at: P.chongchon, icon: 'waves', color: 'un-held' },
    'kujang-dong': { at: P.kujang, icon: 'signpost', color: 'un-held' },
    'somin-dong': { at: P.somin, icon: 'shield', color: 'un-held' },
    'kuryong-river': { at: P.kuryong, icon: 'waves', color: 'un-held' },
    'kunu-ri-25-november': { at: P.kunuri, icon: 'package', color: 'un-held' },
  } },
  // the three routes share one road between Wawon and Sinnim-ni: the offsets set the two Turkish legs on either side
  // of the Chinese line
  'the-turks-at-wawon': { dir: '060',
    routes: {
      // the road of today from Kunu-ri by Kaechon to Wawon (030.52, 030.53)
      'turkish-brigade-1950-wawon': route('The Turkish brigade marches from Kunu-ri to Wawon, 26–27 November 1950', 'turkey',
        [P.kunuri, [125.892, 39.693], [125.908, 39.680], [125.929, 39.677], [125.949, 39.680], P.kaechon, [125.999, 39.685],
          [126.022, 39.699], [126.036, 39.702], P.wawon], { offset: 5 }),
      // three miles back along the same road (030.56)
      'turkish-brigade-1950-sinnim-ni': route('The Turkish brigade falls back from Wawon to Sinnim-ni, 28 November 1950', 'turkey',
        [P.wawon, [126.036, 39.702], [126.022, 39.699], P.sinnim], { offset: 5 }),
      // the road of today from Tokchon to Wawon and on to Sinnim-ni (030.53, 030.55, 030.57)
      'chinese-38th-army-1950-wawon': route('The Chinese 38th Army comes from Tokchon by Wawon to Sinnim-ni, 27–29 November 1950', 'china',
        [P.tokchon, [126.299, 39.757], [126.247, 39.762], [126.236, 39.758], [126.212, 39.736], [126.196, 39.736],
          [126.146, 39.720], [126.121, 39.725], [126.094, 39.714], P.wawon, [126.036, 39.702], [126.022, 39.699], P.sinnim]),
    },
    markers: {
      wawon: { at: P.wawon, icon: 'shield', color: 'un-held' },
      'sinnim-ni': { at: P.sinnim, icon: 'shield', color: 'un-held' },
      'kunu-ri-27-november': { at: P.kunuri, icon: 'signpost', color: 'un-held' },
      'tokchon-27-november': { at: P.tokchon, icon: 'flag', color: 'north-korea' },
    } },
  'marines-at-yudam-ni': { dir: '070',
    routes: {
      // the road of today by Hagaru-ri and over Toktong Pass (020.98, 030.64, 030.65), its hairpins left out
      'marines-1950-yudam-ni': route('The US marines march from Koto-ri by Hagaru-ri to Yudam-ni, 10–27 November 1950', 'usa',
        [P.kotori, [127.300, 40.300], [127.290, 40.309], [127.294, 40.330], [127.266, 40.357], [127.250, 40.364], P.hagaru,
          [127.234, 40.383], [127.217, 40.391], [127.217, 40.400], [127.191, 40.403], P.toktong, [127.160, 40.403],
          [127.142, 40.399], [127.125, 40.410], [127.127, 40.454], [127.110, 40.458], P.yudam]),
      // the coast road of today by Kilchu, Myongchon and Kyongsong (010.77, 030.63), kept a little inland south of Orang, where it runs on the shore
      'capital-division-1950-chongjin': route('The South Korean Capital Division goes from Songjin to Chongjin, November 1950', 'south-korea',
        [P.songjin, [129.213, 40.723], [129.275, 40.761], [129.302, 40.797], [129.271, 40.845], [129.308, 40.947], P.kilchu,
          [129.383, 41.078], [129.370, 41.140], [129.407, 41.179], [129.414, 41.227], [129.519, 41.262], [129.614, 41.259],
          [129.663, 41.322], [129.705, 41.380], [129.708, 41.418], [129.651, 41.458], [129.595, 41.463], [129.586, 41.495],
          [129.607, 41.615], [129.630, 41.667], [129.666, 41.674], [129.657, 41.698], [129.727, 41.737], P.chongjin]),
    },
    markers: {
      'yudam-ni-november': { at: P.yudam, icon: 'tent', color: 'un-held' },
      // no side holds the lake, so it has no family's colour
      'chosin-reservoir-27-november': { at: P.reservoir, icon: 'snowflake' },
      'hagaru-ri-27-november': { at: P.hagaru, icon: 'package', color: 'un-held', shared: true },
      chongjin: { at: P.chongjin, icon: 'anchor', color: 'un-held' },
    } },
  'east-of-the-reservoir': { dir: '100',
    // the base map has no lake under 100 km2, so the page draws this one from the plan's ground file, as the phase pages do
    water: { file: 'east-of-chosin-1950-ground.geojson', id: 'reservoir', name: 'The Chosin Reservoir, frozen' },
    routes: {
      // the lake road of today round the inlet (030.93, 030.95), on the land side of the lake the page draws; it ends at
      // the camp
      'faiths-battalion-1950-north': route("Faith's US battalion goes from Hagaru-ri to its northern camp, 25–27 November 1950", 'usa',
        [P.hagaru, [127.2507, 40.3842], [127.2530, 40.3895], [127.2572, 40.3905], [127.2637, 40.3982], [127.2617, 40.4062],
          [127.2666, 40.4155], [127.2733, 40.4156], [127.2783, 40.4189], [127.2745, 40.4203], [127.2783, 40.4244], P.hudong,
          [127.2743, 40.4333], [127.2698, 40.4388], [127.2702, 40.4410], [127.2686, 40.4435], [127.2752, 40.4466], [127.2774, 40.4504],
          [127.2805, 40.4523], [127.2712, 40.4551], [127.2698, 40.4570], [127.2699, 40.4597], [127.2668, 40.4638], [127.2656, 40.4669],
          [127.2683, 40.4686], [127.2681, 40.4738], [127.2692, 40.4751], [127.2738, 40.4776], [127.2784, 40.4790], [127.2845, 40.4824],
          [127.2850, 40.4845], P.inlet, [127.2828, 40.4875], [127.2815, 40.4858], [127.2792, 40.4841], [127.2745, 40.4838],
          [127.2706, 40.4820], [127.2680, 40.4795], [127.2653, 40.4788], [127.2640, 40.4795], [127.2615, 40.4833], [127.2612, 40.4938],
          [127.2625, 40.4991], [127.2665, 40.5041], [127.2625, 40.5029], [127.2599, 40.5064], [127.2597, 40.5137], [127.2580, 40.5151],
          [127.2587, 40.5176], [127.2562, 40.5235], P.faith]),
    },
    markers: {
      'faiths-battalion': { at: P.faith, icon: 'tent', color: 'un-held',
        // the plan's note has the distance in miles
        note: 'The northern camp, about 6 km from the guns, 27 November' },
      'pungnyuri-inlet': { at: P.inlet, icon: 'tent', color: 'un-held' },
      'hudong-ni': { at: P.hudong, icon: 'tent', color: 'un-held' },
      // written once, with the page of Yudam-ni
      'hagaru-ri-27-november': { elsewhere: true },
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
const same = (a, b, what) => { if (a.join() !== b.join()) throw new Error(`${what}: the plan has ${a}, the script ${b}`); };

let shared = '';
fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Great Attack"\n');
for (const p of plan.filter(x => !x.phase_of)) {
  const page = pages[p.id], map = maps[p.id], routes = page.routes || {};
  same(p.markers, Object.keys(page.markers), p.id);
  same((map.routes || []).map(r => r.id), Object.keys(routes), p.id);
  const dir = path.join(SEC, `${page.dir}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\n` +
    `when: ${p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: [${Object.keys(routes).join(', ')}]\nmarkers: [${p.markers.join(', ')}]\n`;
  if (p.battles?.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  if (page.water) {
    const { file: ground, id, name } = page.water;
    y += 'map_sources:\n  - text: "Reservoir: © OpenStreetMap contributors, ODbL"\n    url: https://www.openstreetmap.org/copyright\n' +
      'emblem:\n  kind: battle-plan\n  water:\n' + JSON.parse(fs.readFileSync(`${PLAN}/battles/${ground}`, 'utf8')).features
      .map(f => `    - { area: ${JSON.stringify(f.geometry.coordinates[0])}, id: ${id}, name: ${q(name)} }\n`).join('');
  }
  fs.writeFileSync(file, y);
  let m = HEAD;
  for (const id of p.markers) {
    const d = page.markers[id], own = map.markers[id];
    if (d.elsewhere) continue;
    const image = (texts[p.id].images || []).find(i => i.on === `marker ${id}`);
    const entry = `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n` + (d.color ? `  color: ${d.color}\n` : '') +
      (image ? `  image: ${image.name}\n` : '') + `  label: ${q(own.name)}\n  note: ${q(d.note || own.note)}\n` +
      (own.rank ? `  rank: ${own.rank}\n` : '');
    if (d.shared) shared += entry; else m += entry;
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, f] of Object.entries(routes)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
// the marker that two pages show: ids are global, so it is written once, in this script's block of the story's file
const OPEN = `# section 030: written by ${STORY}/.plans/pages030.mjs\n`, CLOSE = '# section 030: the end\n';
const FILE = `${STORY}/shared/markers.yaml`;
const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';
const from = old.indexOf(OPEN), to = old.indexOf(CLOSE);
const block = OPEN + shared + CLOSE;
fs.writeFileSync(FILE, from < 0 ? old + (old && !old.endsWith('\n') ? '\n' : '') + block : old.slice(0, from) + block + old.slice(to + CLOSE.length));
console.log('section 030: wrote', Object.keys(pages).length, 'pages');
