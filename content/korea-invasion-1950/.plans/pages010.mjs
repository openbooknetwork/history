// Writes the page files, routes and markers of section 010, across-the-parallel. Run from the repo root:
//   node content/korea-invasion-1950/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-invasion-1950/.plan/010-across-the-parallel/{pages,map,text}.yaml: titles, dates,
// frames, zones, labels, notes, sources and images are read from it, and the stages of the zones from
// .plan/stages.yaml. The phase pages of chuncheon-1950 are the battle implementor's: the numbers after 050 are theirs.
// The points between two stations follow the main roads and the railway of today that join them (OpenStreetMap,
// 31 December 2026), without the motorways, thinned to about 350 m, unless the comment over a route says otherwise.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-invasion-1950';
const PLAN = `${STORY}/.plan/010-across-the-parallel`;
const SEC = `${STORY}/pages/010-across-the-parallel`;
const HEAD = `# Written by ${STORY}/.plans/pages010.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`).filter(p => !p.phase_of), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

// Places by the coordinates of their Wikipedia articles; those marked OSM have none there, and are OpenStreetMap's
const P = {
  ongjin: [125.357, 37.931], haeju: [125.717, 38.033], cheorwon: [127.218, 38.209], hwacheon: [127.714, 38.108],
  inje: [128.167, 38.067], kaesong: [126.553, 37.972], munsan: [126.785, 37.853], dongducheon: [127.067, 37.917],
  pocheon: [127.200, 37.895], uijeongbu: [127.039, 37.749], gangneung: [128.892, 37.753], samcheok: [129.165, 37.45],
  jeongdongjin: [129.033, 37.691], imwonjin: [129.346, 37.230], daegwallyeong: [128.754, 37.684],
  chuncheon: [127.733, 37.867], hongcheon: [127.88, 37.693], wonju: [127.921, 37.342], icheon: [127.433, 37.267],
  suwon: [127.017, 37.267],
  bupo: [125.593, 37.819],         // OSM, the port of Bupo
  songaksan: [126.537, 38.004],    // OSM, the peak
  imjinBridge: [126.734, 37.891],  // OSM, the old railway bridge
  gorangpo: [126.845, 37.986],     // OSM, the old river port, on the north bank and just east of the zone's edge
  bongilcheon: [126.818, 37.744],  // OSM
  hajinbu: [128.547, 37.631],      // OSM
  susaek: [126.896, 37.581],       // OSM, the station
  kaesongStation: [126.541, 37.969],
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });
const N = 'north-korea', S = 'south-korea';

// Two pages show these: ids are global, so each is written once, in this script's block of shared/markers.yaml. The
// rest of that file is left as it is. They have a label and no note, though the plan gives one, since the `when` of
// the two pages differs: 25-26 June and 25 June. The texts tell which division starts from each.
const SHARED = {
  hwacheon: { at: P.hwacheon, icon: 'tent', color: N },
  inje: { at: P.inje, icon: 'tent', color: N },
};

const pages = {
  'war-at-ongjin': { dir: '010',
    routes: {
      // no source gives the road: down from the parallel by the road to Ongjin, then by the land to the port
      'north-1950-ongjin': route('Northern troops overrun the Ongjin peninsula, 25–26 June 1950', N,
        [[125.356, 38], [125.356, 37.975], [125.366, 37.947], P.ongjin, [125.402, 37.941], [125.447, 37.942], [125.517, 37.965],
          [125.527, 37.941], [125.509, 37.907], [125.533, 37.887], [125.56, 37.843], P.bupo]),
      // no source gives the track: open water south of Ganghwa and Yeongjong
      'southern-17th-regiment-1950-bupo': route('Ships take the southern 17th Regiment from Bupo to Incheon, 26 June 1950', S,
        [P.bupo, [125.63, 37.78], [125.80, 37.62], [126.05, 37.42], [126.30, 37.32], [126.48, 37.33], [126.58, 37.40], [126.60, 37.45]]),
    },
    markers: {
      ongjin: { at: P.ongjin, icon: 'bomb', color: N },
      bupo: { at: P.bupo, icon: 'anchor', color: S },
      haeju: { at: P.haeju, icon: 'radio', color: N },
      cheorwon: { at: P.cheorwon, icon: 'tent', color: N },
      hwacheon: SHARED.hwacheon, inje: SHARED.inje,
    } },
  'kaesong-and-the-imjin': { dir: '020',
    together: [['northern-6th-division-1950-train', 'northern-6th-division-1950-songaksan', 'northern-1st-division-1950-gorangpo'],
      ['southern-12th-regiment-1950-imjin', 'southern-11th-regiment-1950-munsan']],
    routes: {
      // the railway, from where it crosses the parallel into the station
      'northern-6th-division-1950-train': route('Northern soldiers come into Kaesong by train, 25 June 1950', N,
        [[126.448, 38], [126.455, 37.991], [126.447, 37.952], [126.468, 37.954], [126.48, 37.966], [126.493, 37.957],
          [126.518, 37.969], P.kaesongStation]),
      // straight down from the mountain
      'northern-6th-division-1950-songaksan': route('The northern 6th Division attacks Kaesong from Songaksan, 25 June 1950', N,
        [P.songaksan, [126.547, 37.988], P.kaesong]),
      // the shortest way; the parallel is only some 2 km from the place, so the line starts just north of it
      'northern-1st-division-1950-gorangpo': route('The northern 1st Division attacks towards Gorangpo, 25 June 1950', N,
        [[126.885, 38.03], [126.864, 38.005], P.gorangpo]),
      // the railway; no track is left on the 4 km before the river's north bank, and the line is straight there
      'southern-12th-regiment-1950-imjin': route('The southern 12th Regiment falls back over the Imjin to Munsan, 25 June 1950', S,
        [P.kaesong, [126.562, 37.964], [126.573, 37.962], [126.598, 37.949], [126.628, 37.946], [126.632, 37.933], [126.651, 37.926],
          [126.686, 37.906], P.imjinBridge, [126.759, 37.887], [126.772, 37.879], [126.788, 37.873], P.munsan]),
      // by train (Korean Wikipedia, the battle of Kaesong and Munsan): the railway from the camp at Susaek to Munsan
      'southern-11th-regiment-1950-munsan': route('The southern 11th Regiment comes up from Seoul to Munsan, 25 June 1950', S,
        [P.susaek, [126.863, 37.607], [126.851, 37.612], [126.827, 37.614], [126.814, 37.624], [126.784, 37.675],
          [126.761, 37.688], [126.761, 37.713], [126.772, 37.738], [126.765, 37.753], [126.765, 37.76], [126.788, 37.773],
          [126.788, 37.785], [126.795, 37.803], [126.788, 37.832], P.munsan]),
      // back down the same road, then south-west to the north bank of the Han
      'southern-1st-division-1950-han': route('The southern 1st Division withdraws from the Imjin to the Han, 28 June 1950', S,
        [P.munsan, [126.794, 37.807], [126.789, 37.776], [126.803, 37.748], P.bongilcheon, [126.841, 37.728], [126.858, 37.704],
          [126.835, 37.624], [126.826, 37.604]], { offset: 5 }),
    },
    markers: {
      kaesong: { at: P.kaesong, icon: 'train-front', color: N },
      songaksan: { at: P.songaksan, icon: 'mountain', color: N },
      'imjin-bridge': { at: P.imjinBridge, icon: 'link', color: N },
      munsan: { at: P.munsan, icon: 'shield', color: S },
      gorangpo: { at: P.gorangpo, icon: 'bomb', color: S },
    } },
  'uijeongbu-corridor': { dir: '030',
    together: [['northern-4th-division-1950-dongducheon', 'northern-3rd-division-1950-pocheon']],
    routes: {
      'northern-4th-division-1950-dongducheon': route('The northern 4th Division comes down the Dongducheon road, 25–26 June 1950', N,
        [[127.069, 38], [127.071, 37.988], [127.055, 37.938], P.dongducheon, [127.061, 37.868], [127.054, 37.856],
          [127.053, 37.827], [127.046, 37.818], [127.046, 37.77], P.uijeongbu]),
      'northern-3rd-division-1950-pocheon': route('The northern 3rd Division comes down the Pocheon road, 25–26 June 1950', N,
        [[127.246, 38], [127.243, 37.99], [127.251, 37.968], P.pocheon, [127.176, 37.868], [127.131, 37.806], [127.102, 37.81],
          [127.089, 37.806], [127.068, 37.784], [127.046, 37.77], P.uijeongbu]),
      // up the same road into Dongducheon: the 1st Regiment enters the town on 26 June and goes some 5 km on, to
      // Soyosan (Korean Wikipedia, the battle of Dongducheon, Pocheon and Uijeongbu); the line ends at the plan's station
      'southern-7th-division-1950-counterattack': route('The southern 7th Division attacks towards Dongducheon, 26 June 1950', S,
        [P.uijeongbu, [127.046, 37.77], [127.046, 37.818], [127.053, 37.827], [127.054, 37.856], [127.061, 37.868], P.dongducheon], { offset: 5 }),
    },
    markers: {
      dongducheon: { at: P.dongducheon, icon: 'flag', color: N },
      pocheon: { at: P.pocheon, icon: 'flag', color: N },
      uijeongbu: { at: P.uijeongbu, icon: 'shield', color: S },
    } },
  'east-coast-landings': { dir: '040',
    together: [['northern-5th-division-1950-gangneung', 'northern-945th-unit-1950-jeongdongjin', 'northern-766th-unit-1950-imwonjin']],
    routes: {
      'northern-5th-division-1950-gangneung': route('The northern 5th Division comes down the coast road to Gangneung, 25–27 June 1950', N,
        [[128.737, 38], [128.756, 37.981], [128.757, 37.967], [128.815, 37.911], [128.82, 37.883], [128.836, 37.869],
          [128.861, 37.795], [128.876, 37.782], [128.873, 37.759], P.gangneung]),
      // in from the sea, then the road north to the Gunseongang, where the southern 21st Regiment meets the battalion
      // (6·25 War History, vol. 3, p. 631-632); the river is OpenStreetMap's, and no source has the unit cross it
      'northern-945th-unit-1950-jeongdongjin': route('The northern 945th Unit lands and turns north towards Gangneung, 25 June 1950', N,
        [[129.053, 37.697], P.jeongdongjin, [128.998, 37.702], [128.989, 37.716], [128.981, 37.717], [128.968, 37.722]]),
      // in from the sea, then the coast road, short of Samcheok, which stays southern
      'northern-766th-unit-1950-imwonjin': route('The northern 766th Unit lands and goes north towards Samcheok, 25 June 1950', N,
        [[129.366, 37.226], P.imwonjin, [129.332, 37.258], [129.304, 37.277], [129.292, 37.303], [129.248, 37.332], [129.22, 37.378]]),
      'southern-8th-division-1950-daegwallyeong': route('The southern 8th Division withdraws over the Daegwallyeong pass, 27–28 June 1950', S,
        [P.gangneung, [128.86, 37.745], [128.827, 37.715], [128.792, 37.723], [128.779, 37.708], [128.761, 37.70], P.daegwallyeong,
          [128.714, 37.677], [128.695, 37.687], [128.664, 37.687], [128.631, 37.673], [128.591, 37.668], [128.573, 37.659], P.hajinbu]),
    },
    markers: {
      gangneung: { at: P.gangneung, icon: 'shield', color: S },
      samcheok: { at: P.samcheok, icon: 'bomb', color: S },
      jeongdongjin: { at: P.jeongdongjin, icon: 'anchor', color: N },
      imwonjin: { at: P.imwonjin, icon: 'anchor', color: N },
      daegwallyeong: { at: P.daegwallyeong, icon: 'mountain', color: S, label: 'Daegwallyeong pass' },
    } },
  'chuncheon-and-hongcheon': { dir: '050',
    together: [['northern-2nd-division-1950-plan', 'northern-second-corps-1950-plan']],
    // Both show the plan and no march, so both are dashed.
    routes: {
      // the valley road; the last stretch goes straight into the town, over the Soyang
      'northern-2nd-division-1950-plan': route('Planned: the northern 2nd Division to Chuncheon on 25 June 1950', N,
        [P.hwacheon, [127.692, 38.085], [127.69, 38.069], [127.703, 38.058], [127.719, 38.032], [127.733, 37.997], [127.735, 37.969],
          [127.721, 37.922], P.chuncheon], { style: 'dashed' }),
      // the towns are the encyclopedia's; the roads between them are not given
      'northern-second-corps-1950-plan': route('Planned: the northern II Corps by Hongcheon and Icheon to Suwon', N,
        [P.inje, [128.132, 38.032], [128.126, 38.01], [128.076, 37.964], [128.058, 37.916], [128.023, 37.883], [128.019, 37.847],
          [127.981, 37.786], [127.954, 37.763], [127.946, 37.738], P.hongcheon, [127.848, 37.667], [127.78, 37.63], [127.742, 37.572],
          [127.66, 37.518], [127.635, 37.513], [127.631, 37.461], [127.605, 37.414], [127.535, 37.40], [127.496, 37.351],
          P.icheon, [127.402, 37.256], [127.327, 37.254], [127.266, 37.225], [127.176, 37.239], [127.117, 37.271], P.suwon],
        { style: 'dashed' }),
    },
    markers: {
      chuncheon: { at: P.chuncheon, icon: 'shield', color: S },
      hongcheon: { at: P.hongcheon, icon: 'shield', color: S },
      'wonju-reserve': { at: P.wonju, icon: 'tent', color: S },
      hwacheon: SHARED.hwacheon, inje: SHARED.inje,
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
// routes travelled at the same time stand in a list of their own and count as one leg
const listed = (ids, together = []) => ids.flatMap(id => {
  const group = together.find(g => g.includes(id));
  return !group ? [id] : group[0] === id ? [`[${group.join(', ')}]`] : [];
}).join(', ');

const entry = (id, d, own) => {
  const image = plan.flatMap(x => (x.markers.includes(id) && texts[x.id].images) || []).find(i => i.on === `marker ${id}`);
  return `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n  color: ${d.color}\n` +
    (image ? `  image: ${image.name}\n` : '') + `  label: ${q(d.label || own.name)}\n` +
    (own.note ? `  note: ${q(own.note)}\n` : '') + (own.rank ? `  rank: ${own.rank}\n` : '');
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Across the Parallel"\n');
for (const p of plan) {
  const page = pages[p.id], map = maps[p.id], ids = Object.keys(page.routes);
  same(p.markers, Object.keys(page.markers), p.id);
  same(map.routes.map(r => r.id), ids, p.id);
  const dir = path.join(SEC, `${page.dir}-${p.id}`);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\n` +
    `when: ${p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: [${listed(ids, page.together)}]\nmarkers: [${p.markers.join(', ')}]\n`;
  if (p.battles?.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  y += 'map_sources:\n  - text: "Roads and railways: © OpenStreetMap contributors, ODbL"\n    url: https://www.openstreetmap.org/copyright\n';
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + p.markers.filter(id => !SHARED[id]).map(id => entry(id, page.markers[id], map.markers[id])).join(''));
  for (const [id, f] of Object.entries(page.routes)) {
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
const OPEN = `# section 010: written by ${STORY}/.plans/pages010.mjs\n`, CLOSE = '# section 010: the end\n';
const FILE = `${STORY}/shared/markers.yaml`;
const block = OPEN + Object.keys(SHARED).map(id =>
  entry(id, SHARED[id], { ...maps[plan.find(x => x.markers.includes(id)).id].markers[id], note: null })).join('') + CLOSE;
const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';
const from = old.indexOf(OPEN), to = old.indexOf(CLOSE);
fs.writeFileSync(FILE, from < 0 ? old + (old && !old.endsWith('\n') ? '\n' : '') + block
  : old.slice(0, from) + block + old.slice(to + CLOSE.length));
console.log('section 010: wrote', plan.length, 'pages');
