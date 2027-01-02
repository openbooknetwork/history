// Writes the page files, routes and markers of section 010, autumn-hills. Run from the repo root:
//   node content/korea-last-battles-and-armistice/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, days, frames, zones, names and notes are read from .plan/010-autumn-hills/{pages,map,battles,text}.yaml,
// the added zones from .plan/zone-patches.yaml and the stages from .plan/stages.yaml, where the two are written. A
// marker that two pages show goes into this section's block of shared/markers.yaml, and the other blocks stay as they are.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-last-battles-and-armistice';
const SEC = `${STORY}/pages/010-autumn-hills`;
const PLAN = `${STORY}/.plan`;
const HEAD = `# Written by ${STORY}/.plans/pages010.mjs. Change it there and run it again.\n`;
const SHARED_FROM = '# section 010: written by .plans/pages010.mjs, never by hand\n', SHARED_TO = '# section 010: the end\n';
const q = s => JSON.stringify(s);
const load = f => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) ?? {} : {};

// `when` is the plan's day alone: two pages that open on one day share their markers' notes, and `date` tells the span.
// The numbers leave a gap after White Horse and Triangle Hill for their phase pages.
const DIRS = { 'arrowhead-the-hill-across-the-valley': '010', 'white-horse-the-warning': '020', 'sniper-ridge': '060',
  'triangle-hill-two-battalions': '070', 'jackson-heights': '100', 'hook-the-marines': '110',
  'anchor-hill-in-november': '120', 'hook-the-black-watch': '130' };

// The places. Where no source gives a point it is that of zones.mjs (P), which the front is drawn round.
const P = {
  arrowhead: [127.100, 38.284],     // zones.mjs: across the Yeokgokcheon, west of White Horse, after Miller (010.4)
  white: [127.150, 38.290],         // Wikipedia, Battle of White Horse Hill
  yeokgokcheon: [127.1175, 38.2906], // the stream between the two hills: OpenStreetMap, battles/white-horse-1952-ground.geojson
  pongnae: [127.1802, 38.4100],     // OpenStreetMap, way 37220173: eight miles north of White Horse, seven in Hermes (010.15)
  cheorwon: [127.203, 38.254],      // zones.mjs: the old town
  gimhwa: [127.460, 38.290],        // zones.mjs
  osongsan: [127.500, 38.370],      // zones.mjs
  sniper: [127.4853, 38.3289],      // Wikipedia, Battle of Triangle Hill, the point it gives for Sniper Ridge
  triangle: [127.4644, 38.3214],    // Wikipedia, Battle of Triangle Hill
  pike: [127.457, 38.333], jane: [127.470, 38.333], sandy: [127.469, 38.327], // zones.mjs, from the V of 010.41
  jackson: [127.254, 38.333],       // Wikipedia, Battle of Jackson Heights
  hill391: [127.254, 38.3405],      // zones.mjs: just north of the height (010.59)
  camelBack: [127.2333, 38.3493],   // 2,800 yards northwest of the height, in Hermes (010.61)
  hook: [126.8425, 38.0291],        // Wikipedia, Second and Third Battle of the Hook
  ronson: [126.8396, 38.0291],      // 275 yards west of the Hook (010.71)
  warsaw: [126.8469, 38.0326],      // about 600 yards northeast of the Hook (010.71)
  hill146: [126.852, 38.020],       // zones.mjs: 1,500 yards southeast of the Hook (010.70)
  hill121: [126.838, 38.010],       // zones.mjs: south of the Hook (010.83)
  samicheon: [126.8692, 38.0212],   // on the stream east of the Hook: OpenStreetMap, way 129078741
  anchor: [128.330, 38.619], hill268: [128.322, 38.595], hill345: [128.343, 38.594], // zones.mjs, by distance (010.79, 010.81)
  kosong: [128.318, 38.668],        // Wikipedia, Kosong County
};

const MARKS = {
  'arrowhead-october': [P.arrowhead, 'mountain'], 'white-horse-october': [P.white, 'mountain'],
  'yeokgokcheon-valley': [P.yeokgokcheon, 'waves'], 'pongnae-reservoir': [P.pongnae, 'waves'],
  'cheorwon-october': [P.cheorwon, 'house'], 'gimhwa-october': [P.gimhwa, 'house'],
  'sniper-ridge-october': [P.sniper, 'mountain'], 'triangle-hill-october': [P.triangle, 'mountain'],
  'osongsan-october': [P.osongsan, 'mountain'], 'pikes-peak': [P.pike, 'mountain'],
  'jane-russell-hill': [P.jane, 'mountain'], 'sandy-ridge': [P.sandy, 'mountain'],
  'jackson-heights': [P.jackson, 'mountain'], 'hill-391': [P.hill391, 'mountain'], 'camel-back-hill': [P.camelBack, 'mountain'],
  'hook-autumn': [P.hook, 'mountain'], ronson: [P.ronson, 'shield'], 'warsaw-autumn': [P.warsaw, 'shield'],
  'samicheon-valley-autumn': [P.samicheon, 'waves'], 'hill-146': [P.hill146, 'mountain'],
  'hill-121-november': [P.hill121, 'mountain'], 'anchor-hill-november': [P.anchor, 'mountain'],
  'hill-268': [P.hill268, 'mountain'], 'hill-345': [P.hill345, 'mountain'], 'kosong-november': [P.kosong, 'house'],
};

// A note of the plan that does not tell by itself whom or which place it means, said in full
const NOTES = {
  'yeokgokcheon-valley': 'The stream between White Horse and Arrowhead',
  'jackson-heights': 'An American company holds it from 25 to 27 October',
  'hill-391': 'The higher hill just north of Jackson Heights',
  'camel-back-hill': 'Chinese guns fire on Jackson Heights from here',
  'pikes-peak': 'The end of the left arm of Triangle Hill, with deep tunnels',
  'jane-russell-hill': 'The north end of the right arm of Triangle Hill',
  'sandy-ridge': 'On the right arm of Triangle Hill, next to the main peak',
  ronson: 'Overrun by the Chinese on the evening of 26 October',
  'hill-268': 'A short North Korean foothold, lost again on 10 November',
};

// Every route is a reconstruction: the sources give the ends and no path. The comment says what the line follows.
const route = (name, color, coordinates) => ({ name, color, coordinates });
const ROUTES = {
  // north from the side of the town to the ridge
  'south-korean-2nd-division-1952-sniper-ridge': route('The South Korean 2nd Division attacks Sniper Ridge, 14 October 1952', 'south-korea',
    [P.gimhwa, [127.468, 38.302], [127.4785, 38.3165], [127.4848, 38.3275]]),
  // down the spur that runs from the mountain toward Gimhwa (010.30)
  'chinese-15th-army-1952-sniper-ridge': route('The Chinese 15th Army strikes back at Sniper Ridge, from 14 October 1952', 'china',
    [P.osongsan, [127.497, 38.356], [127.490, 38.342], [127.4858, 38.3303]]),
  // by the camp two miles north of the town (010.96), then up the east side of the plain
  'us-65th-regiment-1952-jackson-heights': route('The US 65th Regiment goes up to Jackson Heights, October 1952', 'usa',
    [P.cheorwon, [127.210, 38.282], [127.235, 38.297], [127.252, 38.314], P.jackson]),
  // from the north over Hill 391; the line begins on the far side of the hill, so that it reads at the page's scale
  'chinese-87th-regiment-1952-jackson-heights': route('The Chinese 87th Regiment attacks Jackson Heights, 27 October 1952', 'china',
    [[127.256, 38.356], P.hill391, P.jackson]),
  // from in front of Ronson over the outpost and the Hook, then along the ridge, and short of Hill 146 (010.73, 010.74)
  'chinese-357th-regiment-1952-the-hook': route('The Chinese 357th Regiment overruns Ronson and the Hook, 26 – 27 October 1952', 'china',
    [[126.834, 38.0335], P.ronson, P.hook, [126.8470, 38.0262], [126.8498, 38.0230]]),
  // along the ridge from beside Hill 146, a little south of the Chinese line so that the two stand apart
  'us-marines-1952-the-hook': route('US marines win back the Hook, 27 – 28 October 1952', 'usa',
    [[126.8495, 38.0203], [126.8455, 38.0238], [126.8422, 38.0280]]),
  // south from the side of Kosong
  'north-korean-battalions-1952-anchor-hill': route('Two North Korean battalions attack Anchor Hill, 9 November 1952', 'north-korea',
    [P.kosong, [128.320, 38.645], [128.327, 38.630], P.anchor]),
  // by the spur on which Warsaw stands; the line begins in front of the outpost
  'chinese-companies-1952-hook-november': route('The Chinese attack the Hook from the side of Warsaw, 18 November 1952', 'china',
    [[126.8488, 38.0385], P.warsaw, P.hook]),
  // from the reserve about 3,000 yards south of Hill 121 (010.83), past that hill to the ridge
  'canadian-c-company-1952-the-hook': route('A Canadian company goes up to the Hook, 19 November 1952', 'canada',
    [[126.842, 37.985], [126.8405, 37.998], [126.8395, 38.0100], [126.8405, 38.0200], [126.8420, 38.0280]]),
};

const pages = load(`${PLAN}/010-autumn-hills/pages.yaml`).filter(p => !p.phase_of);
const maps = load(`${PLAN}/010-autumn-hills/map.yaml`), text = load(`${PLAN}/010-autumn-hills/text.yaml`);
const patches = load(`${PLAN}/zone-patches.yaml`), stages = load(`${PLAN}/stages.yaml`);
const zonesOf = id => [...new Set([...maps[id].zones, ...(patches[id]?.zones ?? [])])]
  .map(zone => Object.keys(stages).find(s => stages[s].zone === zone && stages[s].pages.includes(id)) ?? zone);

const yamlMarker = (id, plan) => {
  const [at, icon] = MARKS[id], note = NOTES[id] && plan.note ? NOTES[id] : plan.note?.replace(/\.$/, '');
  if (plan.name.length > 30 || (note ?? '').length > 60) throw new Error(`${id}: its label or its note is too long`);
  // a marker whose holder is `contested` or `none` has no colour of a family
  const color = ['contested', 'none'].includes(plan.holder) ? '' : `  color: ${plan.holder}\n`;
  return `${id}:\n  lnglat: [${at.join(', ')}]\n  icon: ${icon}\n${color}  label: ${q(plan.name)}\n` +
    (note ? `  note: ${q(note)}\n` : '') + (plan.rank ? `  rank: ${plan.rank}\n` : '');
};

const shared = {};
fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "Autumn Hills"\n');
for (const p of pages) {
  const map = maps[p.id], dir = path.join(SEC, `${DIRS[p.id]}-${p.id}`), file = path.join(dir, 'page.yaml');
  const routes = (map.routes ?? []).map(r => r.id);
  fs.mkdirSync(dir, { recursive: true });
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(/^sources:\n(?:  - .*\n)+/m);
  fs.writeFileSync(file, HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\n` +
    `when: ${q(p.when)}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: [${routes.join(', ')}]\nmarkers: [${p.markers.join(', ')}]\n` +
    `battle: ${p.battles[0].id}\n` + (kept ? kept[0] : 'sources:\n' + text.pages[p.id].sources.map(s => `  - ${q(s)}\n`).join('')));
  const isShared = id => pages.filter(other => other.markers.includes(id)).length > 1;
  for (const id of p.markers.filter(isShared)) shared[id] ??= map.markers[id];
  const own = p.markers.filter(id => !isShared(id));
  if (own.length) fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + own.map(id => yamlMarker(id, map.markers[id])).join(''));
  if (routes.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const id of routes) {
    const { name, color, coordinates } = ROUTES[id];
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id, name, style: 'solid', arrows: true, color }, geometry: { type: 'LineString', coordinates } }) + '\n');
  }
}

const sharedFile = `${STORY}/shared/markers.yaml`;
const block = SHARED_FROM + Object.entries(shared).map(([id, m]) => yamlMarker(id, m)).join('') + SHARED_TO;
const old = fs.existsSync(sharedFile) ? fs.readFileSync(sharedFile, 'utf8') : '';
const from = old.indexOf(SHARED_FROM), to = old.indexOf(SHARED_TO);
fs.writeFileSync(sharedFile, from < 0 ? (old && !old.endsWith('\n') ? old + '\n' : old) + block
  : old.slice(0, from) + block + old.slice(to + SHARED_TO.length));
console.log('section 010: wrote', pages.length, 'pages');
