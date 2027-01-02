// Writes the page files, routes and markers of section 040, the-northwest-and-the-coasts. Run from the repo root:
//   node content/korea-air-and-sea/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-air-and-sea/.plan/040-the-northwest-and-the-coasts/{pages,map,text}.yaml: titles,
// dates, frames, zones, labels, notes, ranks, sources and images are read from it, and the stages of the zones from
// .plan/stages.yaml. No battle of this section has phase pages. Every route is a reconstruction: the sources give its
// stations and no course, and the comment over each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-air-and-sea';
const PLAN = `${STORY}/.plan/040-the-northwest-and-the-coasts`;
const SEC = `${STORY}/pages/040-the-northwest-and-the-coasts`;
const HEAD = `# Written by ${STORY}/.plans/pages040.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

// Places. Those the zone generator has (zones.mjs, T) have its points, which its zones are tested with.
const P = {
  pyongyang: [125.75, 39.03], hungnam: [127.62, 39.84], sinuiju: [124.4, 40.1], wonsan: [127.443, 39.153],
  sindo: [127.5229, 39.222], yodo: [127.6257, 39.23], hwangtodo: [127.532, 39.1691], kalma: [127.49, 39.19],
  songjin: [129.1995, 40.6743], dam: [127.78, 38.117],
  // the coordinates of the Wikipedia articles
  antung: [124.3943, 40.1211], langtou: [124.2869, 40.026], bridge: [124.3925, 40.115], sinanju: [125.6167, 39.6],
  baengnyeong: [124.65, 37.9667], daegu: [128.6589, 35.8942], itazuke: [130.4517, 33.5844],
  // OpenStreetMap: the village Sanseong-ri in Yecheon, and Yeongchun near Danyang, which stands for the cave: no coordinates of the cave itself were found
  sansung: [128.5889, 36.6613], cave: [128.4711, 37.0834],
  // on the Chongchon, 30 km up the river from Sinanju by its OpenStreetMap course (.plan/ground/chongchon.geojson)
  chongchon: [125.878, 39.752],
  // the west coast of Hwanghae, on the land opposite Baengnyeong-do
  hwanghae: [124.8, 38.14],
  // no file places Kogunyong beyond "near Chongju": between the stations of Chongju and Hadan, just west of that town
  kogunyong: [125.19, 39.683],
  // on the railway of today, eight miles southwest of Kilchu, where a tunnel of it ends
  kilchuBridge: [129.2114, 40.8884],
  // the coast eight miles south of Songjin, where the railway runs beside the sea
  sorye: [129.155, 40.567],
  // the carrier Princeton off the front: no file gives her position
  princeton: [129.1, 38.25],
};

const route = (name, color, coordinates) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color }, geometry: { type: 'LineString', coordinates } });

const pages = {
  'fire-bombs-on-pyongyang': { dir: '010', markers: {
    'pyongyang-january': { at: P.pyongyang, icon: 'flame', color: 'north-korea' },
    'hungnam-january': { at: P.hungnam, icon: 'ship', color: 'north-korea' },
  } },
  'china-enters-the-air-war': { dir: '020',
    routes: {
      // from the airfield of Langtou over Sinanju and on to the bridge, straight between the three
      'chinese-migs-1951-chongchon': route('Chinese MiG-15s fly from Antung over Sinanju to the Chongchon, 21 January 1951', 'china',
        [P.langtou, P.sinanju, P.chongchon]),
    },
    markers: {
      'chongchon-bridge-january': { at: P.chongchon, icon: 'train-front', color: 'north-korea' },
      // no zone of the page holds Antung: the marker takes the family of China
      'antung-january': { at: P.antung, icon: 'plane', color: 'china' },
      'sansung-dong': { at: P.sansung, icon: 'map-pin', color: 'south-korea' },
      'danyang-cave': { at: P.cave, icon: 'map-pin', color: 'south-korea' },
    } },
  'islands-of-the-partisans': { dir: '030',
    routes: {
      // from the nearest shore of Hwanghae over the strait to the east end of the island
      'partisans-1951-baengnyeong-do': route('South Korean ships bring partisans from Hwanghae to Baengnyeong-do, early 1951', 'south-korea',
        [[124.79, 38.096], [124.765, 38.04], [124.733, 37.982]]),
      // only the two ends are given: straight
      'f-84s-1951-sinuiju': route('American F-84s fly from Daegu to Sinuiju, 23 January 1951', 'usa', [P.daegu, P.sinuiju]),
    },
    markers: {
      'baengnyeong-do': { at: P.baengnyeong, icon: 'shield', color: 'south-korea' },
      'hwanghae-coast': { at: P.hwanghae, icon: 'target', color: 'north-korea' },
      'sinuiju-airfield-january': { at: P.sinuiju, icon: 'plane', color: 'north-korea' },
    } },
  'the-siege-of-wonsan-opens': { dir: '040',
    routes: {
      // from the open sea by the mouth of the harbour, south of Yo-do and north of the Kalma peninsula, to the island
      'korean-marines-1951-sin-do': route('South Korean marines sail into Wonsan harbour and land on Sin-do, 24 February 1951', 'south-korea',
        [[127.8, 39.185], [127.69, 39.193], [127.61, 39.203], [127.56, 39.213], [127.53, 39.22]]),
    },
    markers: {
      'wonsan-february': { at: P.wonsan, icon: 'anchor', color: 'north-korea' },
      // northern as the page opens and southern as it ends: no family's colour
      'sin-do-february': { at: P.sindo, icon: 'target' },
      'yo-do-february': { at: P.yodo, icon: 'map-pin', color: 'north-korea' },
      'hwangto-do-february': { at: P.hwangtodo, icon: 'map-pin', color: 'north-korea' },
      'kalma-peninsula-february': { at: P.kalma, icon: 'map-pin', color: 'north-korea' },
    } },
  'the-bridge-below-kilchu': { dir: '050',
    routes: {
      // from a point in the open sea, since no file gives the position of the carrier, straight to the bridge
      'princeton-aircraft-1951-kilchu': route('Aircraft of the carrier Princeton fly to the bridge below Kilchu, March to April 1951', 'usa',
        [[130.0, 40.35], P.kilchuBridge]),
      // from the open sea on the side of Japan straight to the beach
      'royal-marines-1951-sorye-dong': route('British Royal Marines sail to Sorye Dong, 7 April 1951', 'britain',
        [[130.05, 39.6], [129.161, 40.564]]),
    },
    markers: {
      kogunyong: { at: P.kogunyong, icon: 'train-front', color: 'north-korea' },
      'kilchu-bridge': { at: P.kilchuBridge, icon: 'unlink', color: 'north-korea' },
      'songjin-march': { at: P.songjin, icon: 'anchor', color: 'north-korea' },
      'sorye-dong': { at: P.sorye, icon: 'bomb', color: 'north-korea' },
    } },
  'bombers-over-the-sinuiju-bridge': { dir: '060',
    routes: {
      // only the two ends are given: straight
      'f-84s-1951-sinuiju-bridge': route('American F-84s fly from Itazuke to escort the bombers at Sinuiju, 12 April 1951', 'usa',
        [P.itazuke, P.bridge]),
      // from the airfield of Langtou to the town, just before the bridge as the bombers come in
      'soviet-migs-1951-sinuiju-bridge': route('Soviet MiG-15s fly from Antung to Sinuiju, 12 April 1951', 'soviet',
        [P.langtou, P.sinuiju]),
    },
    markers: {
      'sinuiju-bridge-april': { at: P.bridge, icon: 'train-front', color: 'north-korea' },
      // at the airfield, clear of the bridge, as the plan has it, in the family of China
      'antung-april': { at: P.langtou, icon: 'landmark', color: 'china' },
    } },
  'torpedoes-at-the-hwacheon-dam': { dir: '070',
    routes: {
      // only the dam is given: straight from the inferred point of the carrier
      'princeton-aircraft-1951-hwacheon': route('Skyraiders of the carrier Princeton fly to the Hwacheon dam, 30 April and 1 May 1951', 'usa',
        [P.princeton, P.dam]),
    },
    markers: {
      'hwacheon-dam-april': { at: P.dam, icon: 'waves', color: 'north-korea' },
      'princeton-april': { at: P.princeton, icon: 'ship', color: 'usa' },
    } },
};

// the plan's zones, then those the patches add, then each zone's stage in its place
const zonesOf = id => {
  const list = [...maps[id].zones];
  for (const z of patches[id]?.zones || []) if (!list.includes(z)) list.push(z);
  return list.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) || z);
};
const same = (a, b, what) => { if (a.join() !== b.join()) throw new Error(`${what}: the plan has ${a}, the script ${b}`); };

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Northwest and the Coasts"\n');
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
  fs.writeFileSync(file, y);
  let m = HEAD;
  for (const id of p.markers) {
    const d = page.markers[id], own = map.markers[id];
    const image = (texts[p.id].images || []).find(i => i.on === `marker ${id}`);
    m += `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n` + (d.color ? `  color: ${d.color}\n` : '') +
      (image ? `  image: ${image.name}\n` : '') + `  label: ${q(own.name)}\n` + (own.note ? `  note: ${q(own.note)}\n` : '') +
      (own.rank ? `  rank: ${own.rank}\n` : '');
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, f] of Object.entries(routes)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
console.log('section 040: wrote', Object.keys(pages).length, 'pages');
