// Writes the page files, routes and markers of section 030, seoul-and-the-parallel. Run from the repo root:
//   node content/korea-inchon-to-the-yalu/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones, labels, notes, ranks, images and sources are read from the plan,
// content/korea-inchon-to-the-yalu/.plan/030-seoul-and-the-parallel/{pages,map,battles,text}.yaml, the zones added by
// rule from .plan/zone-patches.yaml and the stages of the zones from .plan/stages.yaml. Here stand the coordinates, the
// icons and the lines. The phase pages of seoul-recaptured-1950 are the battle implementor's: the numbers 030 to 050
// are left for them. A marker whose holder is `contested` or `none` has no colour.
// Every route is a reconstruction. The sources give the stations, and where a comment says "the roads of today" the
// points between follow OpenStreetMap's trunk, primary and secondary roads (read on 1 January 2027), without the
// motorways, thinned to some 500 m, or 150 m in Seoul.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-inchon-to-the-yalu';
const PLAN = `${STORY}/.plan/030-seoul-and-the-parallel`;
const SEC = `${STORY}/pages/030-seoul-and-the-parallel`;
const HEAD = `# Written by ${STORY}/.plans/pages030.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const read = f => yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA });
const readIf = f => (fs.existsSync(f) ? read(f) : null) ?? {};

const plan = read(`${PLAN}/pages.yaml`).filter(p => !p.phase_of), maps = read(`${PLAN}/map.yaml`);
const battles = read(`${PLAN}/battles.yaml`), texts = read(`${PLAN}/text.yaml`).pages;
const patches = readIf(`${STORY}/.plan/zone-patches.yaml`), stages = readIf(`${STORY}/.plan/stages.yaml`);

// The places: the plan's points, set against OpenStreetMap's towns and stations and zones.mjs, unless a comment says otherwise
const P = {
  sinsaRi: [127.018, 37.525],          // on the south bank, three miles east of the bridges, opposite Namsan (030.2)
  namsan: [126.988, 37.551],
  hill120: [127.024, 37.549],          // no source places it: two miles east of Namsan (030.8)
  hill348: [127.094, 37.574],          // the plan's point, four miles from Hill 120 (030.14)
  mapo: [126.951, 37.545],             // a place on the street, west of the station
  station: [126.971, 37.555], gwanghwamun: [126.977, 37.571], governmentHouse: [126.977, 37.578],
  prison: [126.956, 37.574],
  uijeongbuRoad: [127.022, 37.604],    // where the road leaves the city of 1950
  uijeongbu: [127.0459, 37.7387], gimpo: [126.791, 37.558],
  parallel: [127.0, 38.0],             // any point of the line of latitude
  daejeon: [127.43, 36.33], okcheon: [127.5748, 36.307], jinju: [128.085, 35.19], hadong: [127.751, 35.067],
  namwon: [127.3905, 35.4164], jeonju: [127.148, 35.824], jeongeup: [126.856, 35.5699], iri: [126.947, 35.94],
  gunsan: [126.71, 35.98],             // the port
  yeongdeok: [129.3653, 36.415], samcheok: [129.165, 37.45], gangneung: [128.892, 37.753],
  crossing: [128.739, 38.0],           // where the coast road of today meets latitude 38 N
  yangyang: [128.62, 38.08],
};
const A = 'usa', S = 'south-korea', N = 'north-korea';

const pages = {
  'across-the-han-to-namsan': { nnn: '010',
    together: [['32nd-infantry-1950-namsan', '32nd-infantry-1950-hill-120']],
    routes: {
      // over the river, then up the ridge, which runs north-west from the Han to the top (030.7)
      '32nd-infantry-1950-namsan': ['The American 32nd Infantry crosses the Han and climbs Namsan, 25 September 1950', A,
        [P.sinsaRi, [127.009, 37.533], [127.003, 37.541], [126.996, 37.547], P.namsan]],
      // along the north bank: the riverside road of today
      '32nd-infantry-1950-hill-120': ['The American 32nd Infantry goes east along the Han to Hill 120, 25 September 1950', A,
        [P.sinsaRi, [127.0125, 37.5345], [127.0173, 37.5395], [127.0235, 37.5440], P.hill120]],
      // behind the Americans past Hill 120, then the roads of today
      '17th-regiment-1950-hill-348': ['The South Korean 17th Regiment crosses the Han and attacks Hill 348, 25–26 September 1950', S,
        [P.sinsaRi, [127.0150, 37.5340], [127.0200, 37.5385], [127.0275, 37.5445], [127.0320, 37.5509], [127.0365, 37.5620],
          [127.0417, 37.5654], [127.0522, 37.5733], [127.0862, 37.5708], P.hill348], { offset: 4 }],
    },
    markers: { 'sinsa-ri-ferry': [P.sinsaRi, 'ship'], namsan: [P.namsan, 'mountain'], 'hill-120': [P.hill120, 'mountain'],
      'hill-348': [P.hill348, 'mountain'] } },
  'the-barricades-of-seoul': { nnn: '020',
    routes: {
      // no source gives the start: the north-east of the city, then the roads of today to Uijeongbu, beyond the frame
      '18th-division-1950-uijeongbu': ['The North Korean 18th Division leaves Seoul for Uijeongbu, evening of 25 September 1950', N,
        [[127.0025, 37.5715], [127.0015, 37.5857], [127.0192, 37.5947], P.uijeongbuRoad, [127.0351, 37.6115], [127.037, 37.6202],
          [127.0394, 37.6287], [127.0367, 37.6371], [127.0446, 37.6443], [127.046, 37.689], P.uijeongbu]],
    },
    markers: { 'mapo-boulevard': [P.mapo, 'construction'], 'seoul-station': [P.station, 'train-front'],
      gwanghwamun: [P.gwanghwamun, 'construction'], 'government-house': [P.governmentHouse, 'landmark'],
      'sodaemun-prison': [P.prison, 'lock'], 'uijeongbu-road': [P.uijeongbuRoad, 'signpost'] } },
  'leave-to-go-north': { nnn: '060', parallel: { from: 125.5, to: 128.4, width: 700 },
    routes: {
      // the roads of today through Yeongdeungpo, over the Han at the road bridge, where the pontoon bridge is taken to be
      // (Appleman puts those of the summer beside the rail and highway bridges), and by the station to Government House
      'macarthur-1950-seoul': ['General MacArthur drives from Gimpo airfield to Seoul, 29 September 1950', A,
        [P.gimpo, [126.8192, 37.5495], [126.8326, 37.5297], [126.8474, 37.5306], [126.9011, 37.5206], [126.914, 37.5188],
          [126.9274, 37.5147], [126.9466, 37.5168], [126.9561, 37.5139], [126.9586, 37.5174], [126.974, 37.5358],
          [126.9725, 37.555], [126.9771, 37.5646], [126.9772, 37.5714], P.governmentHouse]],
    },
    markers: { 'seoul-returned': [P.governmentHouse, 'landmark'], 'gimpo-airfield-september-29': [P.gimpo, 'plane'],
      'parallel-38': [P.parallel, 'signpost'] } },
  'back-to-daejeon': { nnn: '070',
    together: [['24th-division-1950-daejeon', 'task-force-matthews-1950-gunsan', 'task-force-dolvin-1950-geum']],
    routes: {
      // the main road of today between the two towns, over the heights
      '24th-division-1950-daejeon': ['The American 24th Division goes from Okcheon into Daejeon, 27–28 September 1950', A,
        [P.okcheon, [127.5646, 36.3016], [127.5547, 36.317], [127.5461, 36.3182], [127.5339, 36.3312], [127.5087, 36.3382],
          [127.4959, 36.3478], [127.4912, 36.3399], [127.4751, 36.3309], [127.4689, 36.319], [127.4555, 36.3172],
          [127.4378, 36.3217], P.daejeon]],
      // the roads of today, by Gurye up the Seomjin and by Sunchang, both of which Appleman names in the order to march
      'task-force-matthews-1950-gunsan': ['Task Force Matthews and the American 24th Infantry go from Jinju to Gunsan, 27–30 September 1950', A,
        [P.jinju, [128.0701, 35.1579], [128.0358, 35.1541], [128.0206, 35.1348], [127.9883, 35.1397], [127.9667, 35.118],
          [127.9221, 35.1083], [127.8932, 35.117], [127.8169, 35.1073], P.hadong, [127.7389, 35.0794], [127.7194, 35.0847],
          [127.6994, 35.1043], [127.6911, 35.1369], [127.6086, 35.1986], [127.5884, 35.2032], [127.5467, 35.1913],
          [127.4644, 35.2088], [127.4151, 35.2717], [127.4402, 35.3211], [127.4353, 35.3929], P.namwon, [127.3764, 35.4065],
          [127.3137, 35.394], [127.2842, 35.4067], [127.2612, 35.4189], [127.2321, 35.4118], [127.2086, 35.3944],
          [127.1368, 35.3769], [127.1149, 35.3694], [127.0733, 35.4214], [127.0502, 35.4344], [127.0495, 35.4627],
          [127.0149, 35.4801], [127.0079, 35.5004], [126.9799, 35.4972], [126.9632, 35.4824], [126.9395, 35.5266],
          [126.8961, 35.5277], P.jeongeup, [126.8703, 35.5943], [126.8678, 35.6222], [126.8896, 35.6735], [126.8827, 35.6927],
          [126.9178, 35.7824], [126.9055, 35.8053], [126.9315, 35.8172], [126.9081, 35.8334], [126.9155, 35.8622],
          [126.9301, 35.8743], P.iri, [126.9309, 35.9148], [126.7672, 35.9627], [126.7409, 35.9618], P.gunsan]],
      // the roads of today by Sancheong to Hamyang, over to Namwon, by Jeonju to Iri, and on to the Geum at Ganggyeong,
      // which Appleman names in the order to march
      'task-force-dolvin-1950-geum': ['Task Force Dolvin goes from Jinju by Jeonju to the Geum, 26–30 September 1950', A,
        [P.jinju, [128.0529, 35.1997], [127.9952, 35.2415], [127.99, 35.3074], [127.9465, 35.3244], [127.8941, 35.412],
          [127.862, 35.4185], [127.7917, 35.466], [127.7595, 35.4662], [127.7428, 35.4839], [127.7318, 35.5191],
          [127.6901, 35.4821], [127.5999, 35.4652], [127.5276, 35.4369], [127.5111, 35.4473], [127.4547, 35.4582],
          [127.4342, 35.4568], P.namwon, [127.3727, 35.4489], [127.3426, 35.5097], [127.3391, 35.5408], [127.3123, 35.5637],
          [127.3222, 35.6144], [127.2808, 35.6379], [127.284, 35.6491], [127.2465, 35.6971], [127.2146, 35.7642],
          [127.199, 35.7753], P.jeonju, [127.1425, 35.8689], [127.0699, 35.8793], [126.9841, 35.8779], [126.9552, 35.9045],
          P.iri, [126.937, 35.96], [126.9534, 35.9652], [126.956, 36.0009], [126.9432, 36.0181], [126.9676, 36.075],
          [126.9575, 36.1128], [127.0007, 36.1352], [127.005, 36.158]], { offset: 4 }],
    },
    markers: { 'daejeon-retaken': [P.daejeon, 'flag'], okcheon: [P.okcheon, 'shield'], 'jinju-september': [P.jinju, 'tent'],
      hadong: [P.hadong, 'flag'], namwon: [P.namwon, 'users'], gunsan: [P.gunsan, 'anchor'] } },
  'over-the-parallel': { nnn: '080', parallel: { from: 126.2, to: 131.6, width: 1500 },
    routes: {
      // the coast road of today, through Uljin
      '3rd-division-1950-yangyang': ['The South Korean 3rd Division goes up the coast to Yangyang, 25 September – 2 October 1950', S,
        [P.yeongdeok, [129.3783, 36.4151], [129.4086, 36.4749], [129.4129, 36.501], [129.402, 36.5161], [129.3956, 36.5598],
          [129.4121, 36.6086], [129.4101, 36.6234], [129.4371, 36.6718], [129.4429, 36.7169], [129.4557, 36.7305],
          [129.461, 36.7637], [129.4342, 36.8373], [129.4219, 36.8507], [129.4182, 36.8793], [129.3863, 36.9098],
          [129.3788, 36.9317], [129.3813, 36.9461], [129.3985, 36.9549], [129.4123, 36.994], [129.405, 37.0592],
          [129.372, 37.0794], [129.3604, 37.1016], [129.3564, 37.1532], [129.3276, 37.18], [129.341, 37.2312],
          [129.3321, 37.258], [129.3044, 37.2775], [129.2924, 37.3027], [129.2476, 37.332], [129.2194, 37.3882],
          [129.1794, 37.4302], P.samcheok, [129.1135, 37.4776], [129.1106, 37.5016], [129.1031, 37.5067], [129.1045, 37.5315],
          [129.0963, 37.5413], [129.1002, 37.5848], [129.0607, 37.6174], [129.0385, 37.6155], [129.0186, 37.6368],
          [129.0158, 37.6783], [128.9932, 37.6935], [128.9977, 37.7022], [128.9899, 37.7152], [128.8998, 37.7374],
          P.gangneung, [128.8725, 37.7594], [128.8755, 37.784], [128.8607, 37.7948], [128.8356, 37.8689], [128.82, 37.8825],
          [128.8152, 37.9112], [128.7573, 37.9671], [128.756, 37.981], P.crossing, [128.7177, 38.0234], [128.6989, 38.0371],
          [128.6803, 38.036], [128.6541, 38.0464], P.yangyang]],
    },
    markers: { 'yeongdeok-september': [P.yeongdeok, 'flag'], samcheok: [P.samcheok, 'plane'], gangneung: [P.gangneung, 'scroll-text'],
      'crossing-of-the-parallel': [P.crossing, 'signpost'], yangyang: [P.yangyang, 'tent'] } },
};

// The 38th parallel, a straight line along 38 N, past the edges of the frame on a laptop, a desktop and a phone. It is
// an emblem, in the colour and with the name of the Kumchon phase pages, since the plan gives the page no route for it.
// The width is in metres: at the opening view some five pixels on a laptop and nearly two on a phone.
const parallelOf = ({ from, to, width }) => 'emblem:\n  kind: battle-plan\n  works:\n' +
  `    - {side: '#b0562b', path: [[${from}, 38], [${to}, 38]], width: ${width}, id: parallel, ` +
  "name: 'The 38th parallel, the line that divided the two states'}\n";

// Notes of the plan that lack the army of a division or a regiment, which the story's rules ask for. A note has 60
// characters at most, so those of the ferry and the Uijeongbu road drop their hour.
const NOTES = {
  'sinsa-ri-ferry': 'The American 32nd Infantry crosses, 25 September 1950',
  'daejeon-retaken': 'Entered by the American 24th Division, 28 September 1950',
  'uijeongbu-road': 'The North Korean 18th Division leaves, 25 September 1950',
  yangyang: "South Korean 3rd Division's command post, 2 October 1950",
};

// the plan's zones, then those the patches add, then each zone's stage in its place
const zonesOf = id => {
  const list = [...maps[id].zones];
  for (const z of patches[id]?.zones ?? []) { const zone = z.id ?? z; if (!list.includes(zone)) list.push(zone); }
  return list.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};
const same = (a, b, what) => { if (a.join() !== b.join()) throw new Error(`${what}: the plan has ${a}, the script ${b}`); };
// routes travelled at the same time stand in a list of their own and count as one leg
const listed = (ids, together = []) => ids.flatMap(id => {
  const group = together.find(g => g.includes(id));
  return !group ? [id] : group[0] === id ? [`[${group.join(', ')}]`] : [];
}).join(', ');

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Seoul and the Parallel"\n');
for (const p of plan) {
  const page = pages[p.id], map = maps[p.id], text = texts[p.id], ids = Object.keys(page.routes);
  same(p.markers, Object.keys(page.markers), p.id);
  same(map.routes.map(r => r.id), ids, p.id);
  const dir = path.join(SEC, `${page.nnn}-${p.id}`), file = path.join(dir, 'page.yaml');
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  const battle = battles.find(b => b.page === p.id);
  // The writer or a reviewer may change the sources in page.yaml: a rerun keeps the lines already there.
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  .*\n)+/m);
  fs.writeFileSync(file, HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\n` +
    `when: ${p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: [${listed(ids, page.together)}]\nmarkers: [${p.markers.join(', ')}]\n` +
    (battle ? `battle: ${battle.id}\n` : '') + (page.parallel ? parallelOf(page.parallel) : '') +
    'map_sources:\n  - text: "Roads: © OpenStreetMap contributors, ODbL"\n    url: https://www.openstreetmap.org/copyright\n' +
    (kept ? kept[0] : 'sources:\n' + text.sources.map(s => `  - ${q(s)}\n`).join('')));
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + p.markers.map(id => {
    const m = { ...map.markers[id], ...(NOTES[id] && { note: NOTES[id] }) }, [at, icon] = page.markers[id];
    const image = (text.images ?? []).find(i => i.on === `marker ${id}`);
    return `${id}:\n  lnglat: [${at.join(', ')}]\n  icon: ${icon}\n` +
      (['contested', 'none'].includes(m.holder) ? '' : `  color: ${m.holder}\n`) + (image ? `  image: ${image.name}\n` : '') +
      `  label: ${q(m.name[0].toUpperCase() + m.name.slice(1))}\n` + (m.note ? `  note: ${q(m.note)}\n` : '') +
      (m.rank ? `  rank: ${m.rank}\n` : '');
  }).join(''));
  for (const [id, [name, color, coordinates, extra = {}]] of Object.entries(page.routes)) {
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id, name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } }) + '\n');
  }
}
console.log('section 030: wrote', plan.length, 'pages');
