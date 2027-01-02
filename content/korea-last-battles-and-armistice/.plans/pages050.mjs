// Writes the page files, routes and markers of section 050, kumsong-and-the-armistice. Run from the repo root:
//   node content/korea-last-battles-and-armistice/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is .plan/050-kumsong-and-the-armistice/{pages,map,text}.yaml of the story: titles, dates, boxes, zones,
// the order of the markers, labels, notes, ranks, images and sources are read from it. This script adds the place, icon
// and colour of each marker, and the line of each route. The phase pages of kumsong-1953 take the numbers 020 to 040 and
// are the battle implementor's.
// A marker that two pages show stands in shared/markers.yaml, between the lines SHARED_FROM and SHARED_TO.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-last-battles-and-armistice';
const PLAN = `${STORY}/.plan/050-kumsong-and-the-armistice`;
const SEC = `${STORY}/pages/050-kumsong-and-the-armistice`;
const HEAD = `# Written by ${STORY}/.plans/pages050.mjs. Change it there and run it again.\n`;
const SHARED_FROM = '# section 050: written by .plans/pages050.mjs, never by hand\n', SHARED_TO = '# section 050: the end\n';
const q = s => JSON.stringify(s);
const read = f => yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA });
const readIf = f => (fs.existsSync(f) ? read(f) : null) ?? {};

const P = {
  // the plan's points: the hills are inferred there from the distances and directions of the marine histories
  // Vegas and the Hook stand at their points of pages020.mjs, pages030.mjs and zones.mjs, so that no hill moves between pages
  kumsong: [127.5945, 38.4206], gimhwa: [127.46, 38.29], jiaoyanshan: [127.63, 38.393],
  berlin: [126.815, 38.0025], eastBerlin: [126.8205, 38.003], boulderCity: [126.818, 37.9975], vegas: [126.804, 38.007],
  hill139: [126.8125, 38.008], hill111: [126.829, 38.003], hook: [126.8425, 38.0291], munsan: [126.79, 37.86],
  // the plan's points for the two rivers, put on the nearest point of the courses of .plan/ground/ (OpenStreetMap)
  // the Kumsong River stands where it turns east, so that its marker waits under the card of kumsong-1953
  kumsongRiver: [127.67832, 38.33322], bukhan: [127.7811, 38.3488],
  // the coordinates of the Wikipedia articles
  panmunjom: [126.665, 37.96], kaesong: [126.5527, 37.9716], seoul: [126.9782, 37.5666], pyongyang: [125.7526, 39.0196],
};

const DIRS = {
  'kumsong-bulge': '010', 'kumsong-river-line': '050', 'berlin-outposts': '060', 'boulder-city': '070',
  'armistice-signed': '080', 'prisoners-go-home': '090', 'line-of-the-armistice': '100',
};

// The colour is the family that holds the place. A hill fought over on its page has the colour of the zone it lies in
// when the page opens, and a river has none.
const MARKERS = {
  'kumsong-july': { lnglat: P.kumsong, icon: 'map-pin', color: 'north-korea' },
  'gimhwa-july': { lnglat: P.gimhwa, icon: 'map-pin', color: 'south-korea' },
  'jiaoyanshan-july': { lnglat: P.jiaoyanshan, icon: 'mountain', color: 'south-korea' },
  'kumsong-river': { lnglat: P.kumsongRiver, icon: 'waves' },
  'kumsong-river-front': { lnglat: P.kumsongRiver, icon: 'waves' },
  'bukhan-july': { lnglat: P.bukhan, icon: 'waves' },
  'berlin-outpost': { lnglat: P.berlin, icon: 'shield', color: 'south-korea' },
  'east-berlin-outpost': { lnglat: P.eastBerlin, icon: 'shield', color: 'south-korea' },
  'boulder-city': { lnglat: P.boulderCity, icon: 'mountain', color: 'south-korea' },
  'vegas-july': { lnglat: P.vegas, icon: 'mountain', color: 'north-korea' },
  'hill-139-july': { lnglat: P.hill139, icon: 'mountain', color: 'north-korea' },
  'boulder-city-attacked': { lnglat: P.boulderCity, icon: 'mountain', color: 'south-korea' },
  'hill-111': { lnglat: P.hill111, icon: 'mountain', color: 'south-korea' },
  'hook-july': { lnglat: P.hook, icon: 'shield', color: 'south-korea' },
  'berlin-lost': { lnglat: P.berlin, icon: 'flag', color: 'north-korea' },
  'east-berlin-lost': { lnglat: P.eastBerlin, icon: 'flag', color: 'north-korea' },
  'panmunjom-signing': { lnglat: P.panmunjom, icon: 'scroll', color: 'demilitarized' },
  'munsan-signing': { lnglat: P.munsan, icon: 'scroll', color: 'south-korea' },
  'seoul-july': { lnglat: P.seoul, icon: 'landmark', color: 'south-korea' },
  'pyongyang-july': { lnglat: P.pyongyang, icon: 'landmark', color: 'north-korea' },
  'kaesong-august': { lnglat: P.kaesong, icon: 'tent', color: 'north-korea' },
  'panmunjom-exchange': { lnglat: P.panmunjom, icon: 'handshake', color: 'demilitarized' },
  'freedom-village': { lnglat: P.munsan, icon: 'tent', color: 'south-korea' },
  'panmunjom-september': { lnglat: P.panmunjom, icon: 'map-pin', color: 'demilitarized' },
  'kaesong-september': { lnglat: P.kaesong, icon: 'map-pin', color: 'north-gained' },
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });

const ROUTES = {
  // reconstruction: Meid names Hill 139 and the order of the two outposts; the line passes north of Berlin to East
  // Berlin, and turns west from there to Berlin
  'chinese-1953-berlin-outposts': route('Chinese troops take East Berlin and then Berlin, night of 19 – 20 July 1953', 'china',
    [P.hill139, [126.8165, 38.0069], [126.8198, 38.0052], P.eastBerlin, [126.8178, 38.0035], P.berlin]),
  // reconstruction: Meid has the Chinese reach Boulder City from the two lost outposts; the line between the hills is
  // straight
  'chinese-1953-boulder-city': route('Chinese troops attack Boulder City from Berlin, 24 – 27 July 1953', 'china',
    [P.berlin, P.boulderCity]),
  // sourced: the three stations are Meid's; no source read gives the road, so the line is straight between them
  'prisoners-1953-big-switch-south': route('Freed prisoners go by Panmunjom to Freedom Village, August – September 1953', 'prisoners',
    [P.kaesong, P.panmunjom, P.munsan]),
};

const pages = read(`${PLAN}/pages.yaml`).filter(p => !p.phase_of);
const maps = read(`${PLAN}/map.yaml`);
const texts = read(`${PLAN}/text.yaml`).pages;
const stages = readIf(`${STORY}/.plan/stages.yaml`);
const patches = readIf(`${STORY}/.plan/zone-patches.yaml`);

// The plan's zones, then the added ones, then each stage in its zone's place.
const zonesOf = id => {
  const zones = [...maps[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!zones.includes(z)) zones.push(z);
  return zones.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};

const imageOf = {};
for (const t of Object.values(texts)) {
  for (const i of t.images ?? []) {
    const m = /^marker (\S+)$/.exec(i.on ?? '');
    if (m) imageOf[m[1]] = i.name;
  }
}

const yamlMarker = (id, plan) => {
  const m = MARKERS[id];
  let out = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) out += `  color: ${m.color}\n`;
  if (imageOf[id]) out += `  image: ${imageOf[id]}\n`;
  out += `  label: ${q(plan.name)}\n`;
  if (plan.note) out += `  note: ${q(plan.note)}\n`;
  if (plan.rank) out += `  rank: ${plan.rank}\n`;
  return out;
};

const isShared = id => pages.filter(p => p.markers.includes(id)).length > 1;
const shared = {};
fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Kumsong and the Armistice"\n');
for (const p of pages) {
  const map = maps[p.id];
  const dir = path.join(SEC, `${DIRS[p.id]}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  const routes = (map.routes ?? []).map(r => r.id);
  const when = p.until ? `{ from: ${q(p.when)}, to: ${q(p.until)} }` : q(p.when);
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: [${routes.join(', ')}]\nmarkers: [${p.markers.join(', ')}]\n`;
  if (p.battles.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);

  for (const id of p.markers.filter(isShared)) shared[id] = map.markers[id];
  const own = p.markers.filter(id => !isShared(id));
  if (own.length) fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + own.map(id => yamlMarker(id, map.markers[id])).join(''));
  if (routes.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const id of routes) {
    const { type, properties, geometry } = ROUTES[id];
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify({ type, properties: { id, ...properties }, geometry }) + '\n');
  }
}

const sharedFile = `${STORY}/shared/markers.yaml`;
const block = SHARED_FROM + Object.entries(shared).map(([id, m]) => yamlMarker(id, m)).join('') + SHARED_TO;
const old = fs.existsSync(sharedFile) ? fs.readFileSync(sharedFile, 'utf8') : '';
const from = old.indexOf(SHARED_FROM), to = old.indexOf(SHARED_TO);
fs.writeFileSync(sharedFile, from < 0 ? (old && !old.endsWith('\n') ? old + '\n' : old) + block
  : old.slice(0, from) + block + old.slice(to + SHARED_TO.length));
console.log('section 050: wrote', pages.length, 'pages');
