// Writes the page files, routes and markers of section 050, to-the-yalu. Run from the repo root:
//   node content/korea-inchon-to-the-yalu/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-inchon-to-the-yalu/.plan/050-to-the-yalu/{pages,map,text}.yaml: titles, dates,
// frames, zones, labels, notes, sources and images are read from it, and the stages of the zones from
// .plan/stages.yaml. Every route is a reconstruction: the sources give the stations, and the points between them follow
// the roads and the railway of today that join them (OpenStreetMap, 1 January 2027), thinned to some 400 to 700 m,
// unless the comment over a route says otherwise.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-inchon-to-the-yalu';
const PLAN = `${STORY}/.plan/050-to-the-yalu`;
const SEC = `${STORY}/pages/050-to-the-yalu`;
const HEAD = `# Written by ${STORY}/.plans/pages050.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

// Places, as the zone generator (zones.mjs) has them: the towns by OpenStreetMap, the others set from the sources
const P = {
  anju: [125.6611, 39.6174], kujin: [125.583, 39.696], westBank: [125.568, 39.698], pakchon: [125.5824, 39.7228],
  huichon: [126.283, 40.1718], onjong: [125.9007, 40.1118], kojang: [125.925, 40.57], chosan: [125.8053, 40.8312],
  // Kojo is the county town that is called Tongchon today; the Tongchon of 1950 lay south of it
  wonsan: [127.4284, 39.1726], kojo: [127.8907, 38.954], tongchon: [127.9058, 38.9045], majonNi: [127.1335, 39.1141],
  dam: [127.7787, 38.1179],
  // the summit of the road from Wonsan to Majon-ni, about 780 m by the terrain tiles and 34 km from Wonsan: the sources
  // have Munchon-ni near the top of the 3,000-foot pass
  munchonNi: [127.2214, 39.1582],
  // four miles back from the summit along the road, on its eastern side: where E Company was ambushed on 7 November
  ambush: [127.2479, 39.1501],
  // the town by OpenStreetMap: no source gives the point of the beach, which is some two miles off
  iwon: [128.6535, 40.3233], pungsan: [128.156, 40.8193], kapsan: [128.2918, 41.0941], hyesanjin: [128.1692, 41.3971],
  chongju: [125.2149, 39.6867], kwaksan: [125.083, 39.686],
  // on the coastal road, eighteen air miles (29 km) from Sinuiju at [124.398, 40.094]
  chonggoDong: [124.615, 39.893],
  // the river at Anju, on its line of .plan/ground/chongchon.geojson
  chongchon: [125.6673, 39.6312],
  songjin: [129.196, 40.6667], kilchu: [129.323, 40.961], nanam: [129.697, 41.7175], chongjin: [129.7988, 41.7829],
  // where the coastal road crosses the river
  orang: [129.661, 41.33],
  airfield: [129.735, 41.8],
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });

// The marker that two pages of the section show: ids are global, so it is written once, in shared/markers.yaml, in a
// block of this script's own. The rest of that file is left as it is. It has a label and no note, since the pages that
// show it have different days.
const SHARED = { 'wonsan-marines': { at: P.wonsan, icon: 'anchor', color: 'south-korea' } };

// The coastal road from the Orang to Nanam, which the three regiments of the last page share
const COAST = [P.orang, [129.659, 41.342], [129.713, 41.377], [129.72, 41.409], [129.7, 41.423], [129.673, 41.437], [129.651, 41.458],
  [129.626, 41.454], [129.596, 41.462], [129.586, 41.495], [129.607, 41.557], [129.608, 41.617], [129.629, 41.666],
  [129.642, 41.675], [129.665, 41.673], [129.656, 41.698], P.nanam];

// A marker whose holder in the plan is `contested` or `none` has no colour: no family holds the place on the page's day.
const pages = {
  'the-broken-bridge': { dir: '010',
    routes: {
      // from Anju to the wooden bridge three miles north-east of the town, which the South Korean 1st Division took and
      // repaired on 23-24 October (Appleman, chapter 33) and the brigade crossed (Appleman; Kelly, Hard Road to
      // Pakchon). No source gives its point: it is set on the river's line of .plan/ground/chongchon.geojson. From there
      // the roads of today go west along the north bank and up the east bank of the Taeryong
      'australians-1950-kujin': route('The Australian battalion moves from the Chongchon to Kujin, and two companies cross the Taeryong, 25 October 1950', 'australia',
        [P.anju, [125.663, 39.623], [125.682, 39.629], [125.703, 39.634], [125.702, 39.639], [125.699, 39.646],
          [125.678, 39.643], [125.674, 39.659], [125.651, 39.656], [125.639, 39.651], [125.632, 39.6525],
          [125.614, 39.649], [125.605, 39.645], [125.595, 39.654], [125.594, 39.689], P.kujin, P.westBank]),
      // three miles along the road to Chongju from the west bank
      'middlesex-1950-taeryong': route('The British Middlesex battalion moves from Kujin toward Chongju, 26–27 October 1950', 'britain',
        [P.kujin, P.westBank, [125.557, 39.7], [125.546, 39.699], [125.541, 39.697], [125.531, 39.699], [125.515, 39.698]]),
    },
    markers: {
      kujin: { at: P.kujin, icon: 'unlink' },
      pakchon: { at: P.pakchon, icon: 'house' },
    } },
  'the-yalu-at-chosan': { dir: '020',
    routes: {
      'south-korean-7th-regiment-1950-chosan': route('The South Korean 7th Regiment moves from Huichon by Onjong and Kojang to Chosan, 24–26 October 1950', 'south-korea',
        [P.huichon, [126.268, 40.127], [126.244, 40.119], [126.189, 40.048], [126.152, 40.062], [126.112, 40.053],
          [126.099, 40.069], [126.061, 40.072], [126.025, 40.097], P.onjong, [125.931, 40.115], [125.934, 40.157],
          [125.985, 40.215], [125.954, 40.24], [125.96, 40.265], [125.946, 40.28], [125.956, 40.301], [126.002, 40.325],
          [126.019, 40.361], [125.962, 40.377], [125.963, 40.413], [125.927, 40.445], [125.897, 40.447], [125.878, 40.481],
          [125.869, 40.493], [125.875, 40.514], [125.878, 40.54], [125.868, 40.564], P.kojang, [125.95, 40.587],
          [125.938, 40.624], [125.922, 40.642], [125.881, 40.657], [125.865, 40.692], [125.898, 40.706], [125.896, 40.725],
          [125.88, 40.736], [125.88, 40.759], [125.848, 40.779], [125.86, 40.801], P.chosan]),
    },
    markers: {
      chosan: { at: P.chosan, icon: 'flag' },
      kojang: { at: P.kojang, icon: 'tent', color: 'south-korea' },
      onjong: { at: P.onjong, icon: 'swords' },
      // the plan's note says "The 6th Division", and two armies have a division of that number
      huichon: { at: P.huichon, icon: 'flag', color: 'south-korea',
        note: 'The South Korean 6th Division arrives, 23 October 1950' },
    } },
  'night-at-kojo': { dir: '030',
    routes: {
      // the coastal railway, by Anbyon and back to the shore
      'marines-1950-kojo': route('An American marine battalion goes by train from Wonsan to Kojo, October 1950', 'usa',
        [P.wonsan, [127.441, 39.145], [127.462, 39.147], [127.478, 39.135], [127.491, 39.058], [127.504, 39.044],
          [127.533, 39.072], [127.554, 39.082], [127.557, 39.107], [127.62, 39.14], [127.655, 39.106], [127.689, 39.106],
          [127.732, 39.095], [127.736, 39.074], [127.773, 39.026], [127.812, 39.033], [127.838, 39.008], [127.849, 38.981],
          [127.873, 38.977], [127.871, 38.964], P.kojo]),
    },
    markers: {
      ...SHARED,
      kojo: { at: P.kojo, icon: 'swords' },
      tongchon: { at: P.tongchon, icon: 'bomb' },
    } },
  'the-road-to-majon-ni': { dir: '040',
    routes: {
      // 48 km, by the one road that climbs to a pass; the sources give 28 miles
      'marines-1950-majon-ni': route('An American marine battalion moves from Wonsan over the pass to Majon-ni, 28 October 1950', 'usa',
        [P.wonsan, [127.416, 39.162], [127.387, 39.177], [127.354, 39.169], [127.324, 39.187], [127.32, 39.197],
          [127.293, 39.199], [127.274, 39.188], [127.265, 39.15], [127.259, 39.155], P.ambush, [127.24, 39.148],
          [127.229, 39.154], [127.229, 39.161], P.munchonNi, [127.202, 39.153], [127.191, 39.13], [127.167, 39.123],
          [127.16, 39.113], P.majonNi]),
    },
    markers: {
      'majon-ni': { at: P.majonNi, icon: 'shield', color: 'south-korea' },
      'ambush-alley': { at: P.ambush, icon: 'mountain', color: 'south-korea' },
      'wonsan-marines': SHARED['wonsan-marines'],
      'hwacheon-dam': { at: P.dam, icon: 'waves', color: 'south-korea' },
    } },
  'iwon-to-hyesanjin': { dir: '050',
    routes: {
      // by the coast to Pukchong and inland from there: Appleman names the Pukchong–Pungsan–Hyesanjin road (chapter 33),
      // and his 50 miles to Cho-ri and 120 to Pungsan rule out the shorter road of today through the hills
      'american-17th-infantry-1950-hyesanjin': route('The American 17th Infantry moves from Iwon by Pungsan and Kapsan to Hyesanjin, 29 October – 21 November 1950', 'usa',
        [P.iwon, [128.635, 40.32], [128.613, 40.326], [128.615, 40.259], [128.583, 40.187], [128.479, 40.176], [128.462, 40.185], [128.442, 40.172],
          [128.365, 40.178], [128.275, 40.271], [128.269, 40.358], [128.293, 40.381], [128.285, 40.441], [128.303, 40.516],
          [128.279, 40.583], [128.237, 40.614], [128.231, 40.63], [128.188, 40.645], [128.192, 40.665], [128.129, 40.703],
          [128.124, 40.729], [128.142, 40.762], [128.196, 40.811], P.pungsan, [128.1, 40.857], [128.113, 40.876],
          [128.096, 40.887], [128.103, 40.938], [128.076, 40.963], [128.107, 40.972], [128.118, 40.99], [128.2, 40.993],
          [128.223, 41.008], [128.232, 41.034], [128.258, 41.046], [128.288, 41.044], P.kapsan, [128.246, 41.142],
          [128.238, 41.173], [128.271, 41.209], [128.285, 41.272], [128.252, 41.355], [128.275, 41.347], [128.306, 41.391],
          [128.281, 41.395], [128.266, 41.424], [128.23, 41.429], P.hyesanjin]),
    },
    markers: {
      iwon: { at: P.iwon, icon: 'ship', color: 'south-korea' },
      pungsan: { at: P.pungsan, icon: 'house', color: 'north-korea' },
      kapsan: { at: P.kapsan, icon: 'house', color: 'north-korea' },
      hyesanjin: { at: P.hyesanjin, icon: 'flag', color: 'north-korea' },
    } },
  chongju: { dir: '060',
    routes: {
      // to the ridge on the east bank of the Talchon, where the battle card stands
      'australians-1950-chongju': route('The Australian battalion moves from Kujin to the ridges before Chongju, by 29 October 1950', 'australia',
        [P.kujin, P.westBank, [125.557, 39.7], [125.522, 39.697], [125.501, 39.701], [125.488, 39.697], [125.469, 39.707],
          [125.453, 39.697], [125.419, 39.704], [125.394, 39.688], [125.365, 39.688], [125.291, 39.673], [125.262, 39.681]]),
      'american-21st-infantry-1950-chonggo-dong': route('The American 21st Infantry moves from Chongju by Kwaksan to Chonggo-dong, 30 October – 1 November 1950', 'usa',
        [P.chongju, [125.193, 39.695], [125.176, 39.693], [125.145, 39.675], P.kwaksan, [125.052, 39.686], [125.04, 39.679],
          [125.037, 39.688], [125.014, 39.697], [124.981, 39.746], [124.94, 39.769], [124.91, 39.817], [124.882, 39.845],
          [124.798, 39.861], [124.702, 39.856], [124.684, 39.863], [124.676, 39.878], [124.642, 39.892], P.chonggoDong]),
    },
    markers: {
      chongju: { at: P.chongju, icon: 'house', color: 'north-korea' },
      'chonggo-dong': { at: P.chonggoDong, icon: 'flag', color: 'north-korea' },
      'chongchon-river': { at: P.chongchon, icon: 'waves' },
    } },
  'the-orang-river': { dir: '070',
    routes: {
      'south-korean-capital-division-1950-orang': route('The South Korean Capital Division moves from Songjin by Kilchu to the Orang River, November 1950', 'south-korea',
        [P.songjin, [129.213, 40.723], [129.275, 40.761], [129.302, 40.797], [129.271, 40.845], [129.29, 40.873],
          [129.296, 40.923], P.kilchu, [129.322, 40.994], [129.347, 41.013], [129.358, 41.053], [129.383, 41.079],
          [129.37, 41.14], [129.407, 41.179], [129.421, 41.219], [129.414, 41.227], [129.465, 41.234], [129.519, 41.262],
          [129.613, 41.258], P.orang]),
      // it ends just north of the river, where the two sides met
      'north-korean-507th-brigade-1950-orang': route('North Korean troops move from Chongjin by Nanam to the Orang River, November 1950', 'north-korea',
        [P.chongjin, [129.742, 41.768], [129.727, 41.737], P.nanam, ...COAST.slice(3, -1).reverse(), [129.712, 41.376],
          [129.692, 41.368], [129.688, 41.356], [129.669, 41.346]]),
    },
    markers: {
      kilchu: { at: P.kilchu, icon: 'flag', color: 'south-korea' },
      'orang-river': { at: P.orang, icon: 'waves' },
    } },
  chongjin: { dir: '080',
    routes: {
      // the three share the coastal road to Nanam, so two of them run beside it
      'south-korean-18th-regiment-1950-chongjin': route('The South Korean 18th Regiment moves from the Orang River to the southern outskirts of Chongjin, 20–25 November 1950', 'south-korea',
        [...COAST, [129.727, 41.737], [129.742, 41.768]], { offset: 5 }),
      // it leaves the coastal road at Nanam: the points from there to the airfield are set by hand between the two
      'south-korean-cavalry-regiment-1950-chongjin': route('The South Korean Cavalry Regiment moves from the Orang River to Chongjin airfield, 20–25 November 1950', 'south-korea',
        [...COAST, [129.708, 41.74], [129.716, 41.775], P.airfield]),
      // round the landward side of the airfield to the valley road five miles from the city: set by hand from Nanam on
      'south-korean-1st-regiment-1950-chongjin': route('The South Korean 1st Regiment moves from the Orang River round Chongjin to the north, 20–25 November 1950', 'south-korea',
        [...COAST, [129.688, 41.752], [129.69, 41.788], [129.71, 41.822], [129.732, 41.845], [129.758, 41.855]], { offset: -5 }),
    },
    together: [['south-korean-18th-regiment-1950-chongjin', 'south-korean-cavalry-regiment-1950-chongjin',
      'south-korean-1st-regiment-1950-chongjin']],
    markers: {
      chongjin: { at: P.chongjin, icon: 'factory', color: 'north-korea' },
      'chongjin-airfield': { at: P.airfield, icon: 'plane', color: 'south-korea' },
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
  return `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n` + (d.color ? `  color: ${d.color}\n` : '') +
    (image ? `  image: ${image.name}\n` : '') + `  label: ${q(own.name)}\n` +
    (own.note ? `  note: ${q(d.note || own.note)}\n` : '') + (own.rank ? `  rank: ${own.rank}\n` : '');
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "To the Yalu"\n');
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
  y += 'map_sources:\n  - text: "Roads: © OpenStreetMap contributors, ODbL"\n    url: https://www.openstreetmap.org/copyright\n';
  fs.writeFileSync(file, y);
  const m = HEAD + p.markers.filter(id => !SHARED[id]).map(id => entry(id, page.markers[id], map.markers[id])).join('');
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, f] of Object.entries(page.routes)) {
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
const OPEN = `# section 050: written by ${STORY}/.plans/pages050.mjs\n`, CLOSE = '# section 050: the end\n';
const FILE = `${STORY}/shared/markers.yaml`;
const block = OPEN + Object.keys(SHARED).map(id =>
  entry(id, SHARED[id], maps[plan.find(x => x.markers.includes(id)).id].markers[id])).join('') + CLOSE;
const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';
const from = old.indexOf(OPEN), to = old.indexOf(CLOSE);
fs.writeFileSync(FILE, from < 0 ? old + (old && !old.endsWith('\n') ? '\n' : '') + block
  : old.slice(0, from) + block + old.slice(to + CLOSE.length));
console.log('section 050: wrote', plan.length, 'pages');
