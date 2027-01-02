// Writes the page files, routes and markers of section 040, the-april-offensive. Run from the repo root:
//   node content/korea-war-of-movement-1951/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is .plan/040-the-april-offensive/{pages,map,text,battles}.yaml. Titles, dates, frames, zones,
// sources, labels and ranks are read from it; the places, the lines, the icons and the colours are set here, and a note
// where NOTES has one. It takes the zones of .plan/zone-patches.yaml and the stages of .plan/stages.yaml where they
// are written.
//
// Every route is a reconstruction, for the reason map.yaml gives under `why`; the comment over each says what the
// line follows. No source gives a road: the lines keep to the valleys of the rivers of OpenStreetMap, as they run today.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const yaml = createRequire(path.resolve('package.json'))('js-yaml');

const STORY = 'content/korea-war-of-movement-1951';
const PLAN = `${STORY}/.plan/040-the-april-offensive`;
const SEC = `${STORY}/pages/040-the-april-offensive`;
const HEAD = `# Written by ${STORY}/.plans/pages040.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) ?? {} : {};

const P = {
  // towns, villages, peaks and the dam, by OpenStreetMap, as zones.mjs has them
  sachang: [127.5212, 38.0742], hwaak: [127.5033, 37.9948], kapyong: [127.5166, 37.8253], chuncheon: [127.7298, 37.8811],
  hwacheon: [127.7074, 38.1042], dam: [127.7785, 38.1179], seolma: [126.9453, 37.9392], gamak: [126.9701, 37.9412],
  haengju: [126.8171, 37.6017], uijeongbu: [127.046, 37.738], seoul: [126.980, 37.570],
  hill504: [127.5662, 37.8841], hill677: [127.500, 37.888],
  // Yuchon-ri in Gandong, at the western tip of the reservoir: Mossman's Yuch'on-ni of 24 April, and not the village of
  // that name on Route 20
  yuchon: [127.7885, 38.0537],
  // by the Wikipedia articles on Hwacheon, the Imjin River and Yultong
  horseshoe: [127.596, 38.058], castleHill: [126.920, 37.964], hill235: [126.930, 37.945], hill194: [126.9463, 37.9997],
  yultong: [127.0664, 38.1292],
  // the ford: a reconstruction, on the upper arm of the river's large bend, west of Hill 504
  ford: [127.546, 37.875],
  // where the No Name Line of zones.mjs meets the Bukhan, five miles above its mouth
  bukhan: [127.342, 37.608],
};

const S = 'south-korea', N = 'north-korea';
// `routes` groups the routes travelled at the same time: they are one leg.
const pages = {
  'the-gap-at-sachang-ri': { nnn: '010',
    routes: ['chinese-60th-division-1951-sachang-ri', 'south-korean-6th-division-1951-sachang-ri'],
    lines: {
      // south through the hills west of the other line, by the ridge of Seongnyong-san, to Hwaak-san
      'chinese-60th-division-1951-sachang-ri': ['The Chinese 60th Division strikes south from Sachang-ri, 22–23 April 1951',
        [P.sachang, [127.503, 38.057], [127.485, 38.035], [127.480, 38.012], P.hwaak]],
      // over the pass just east of the summit of Hwaak-san, down the valley of the Hwaak stream to the Kapyong, and
      // down that river to the town
      'south-korean-6th-division-1951-sachang-ri': ['The South Korean 6th Division flees toward Kapyong, 22–23 April 1951',
        [P.sachang, [127.535, 38.050], [127.534, 38.022], [127.522, 37.999], [127.5255, 37.980], [127.5287, 37.9544], [127.5444, 37.9362], [127.5619, 37.9374], [127.5681, 37.9304], [127.5629, 37.9109], [127.5577, 37.9000],
          [127.5435, 37.8851], [127.5456, 37.8746], [127.5263, 37.8749], [127.5305, 37.8596], [127.513, 37.8557], [127.5137, 37.839], P.kapyong]],
    },
    markers: { 'sachang-ri': [P.sachang, 'house'], hwaaksan: [P.hwaak, 'mountain', S] } },
  'the-marines-bend-back': { nnn: '020',
    routes: ['first-marines-1951-horseshoe-ridge', 'marines-1951-line-kansas'],
    lines: {
      // up the Bukhan from Chuncheon to Jichon-ri, then west up the stream that comes down from Sachang-ri
      'first-marines-1951-horseshoe-ridge': ['The 1st Battalion, 1st Marines, goes to Horseshoe Ridge, night of 22 April 1951',
        [P.chuncheon, [127.7147, 37.9123], [127.7189, 37.9298], [127.6932, 37.9562], [127.6701, 37.9638], [127.6754, 37.9769], [127.6516, 37.985], [127.6487, 37.9989], [127.6674, 38.0048], [127.6746, 38.0234], [127.654, 38.0271],
          [127.641, 38.0428], [127.618, 38.050], P.horseshoe]],
      // along the Bukhan to below the dam, then south over the low ground to the western tip of the reservoir
      'marines-1951-line-kansas': ['The marines fall back from Hwacheon to Line Kansas, 24 April 1951',
        [P.hwacheon, [127.7178, 38.0997], [127.7368, 38.0865], [127.7497, 38.0837], [127.768, 38.070], P.yuchon]],
    },
    markers: {
      'hwacheon-marines': [P.hwacheon, 'house', S], 'hwacheon-dam-marines': [P.dam, 'waves', S],
      'horseshoe-ridge': [P.horseshoe, 'mountain', S],
    } },
  'the-imjin-river': { nnn: '030', // 040 and 050 are the phase pages
    routes: [], lines: {},
    markers: {
      'castle-hill': [P.castleHill, 'castle', S], 'hill-235': [P.hill235, 'mountain', S], 'seolma-ri': [P.seolma, 'house', S],
      gamaksan: [P.gamak, 'mountain', S], 'belgian-hill': [P.hill194, 'flag', S], yultong: [P.yultong, 'flag', S],
    } },
  kapyong: { nnn: '060', // 070, 080 and 090 are the phase pages
    routes: [['australians-1951-hill-504', 'canadians-1951-hill-677']],
    lines: {
      // up the valley of the Kapyong to the ford, then up the western side of the hill
      'australians-1951-hill-504': ['The Australians take Hill 504, 23 April 1951',
        [P.kapyong, [127.5137, 37.839], [127.513, 37.8557], [127.5305, 37.8596], [127.5263, 37.8749], P.ford, [127.556, 37.879], P.hill504]],
      // the same valley, beside the Australians, then up the eastern side of the hill
      'canadians-1951-hill-677': ['The Canadians take Hill 677, 23 April 1951',
        [P.kapyong, [127.5137, 37.839], [127.513, 37.8557], [127.518, 37.868], [127.511, 37.880], P.hill677], { offset: -5 }],
    },
    markers: {
      'kapyong-town': [P.kapyong, 'house', S], 'hill-504': [P.hill504, 'mountain', S], 'hill-677': [P.hill677, 'mountain', S],
      'kapyong-ford': [P.ford, 'flag', S],
    } },
  'the-stand-before-seoul': { nnn: '100',
    routes: ['i-corps-1951-seoul'],
    lines: {
      // down the valley of Route 3 to the forts on the northern edge of the city
      'i-corps-1951-seoul': ['The US I Corps falls back to the forts above Seoul, 27–28 April 1951',
        [P.uijeongbu, [127.046, 37.705], [127.044, 37.675], [127.028, 37.645], [127.018, 37.620]]],
    },
    markers: {
      'seoul-april': [P.seoul, 'landmark', S], haengju: [P.haengju, 'ship', N], 'uijeongbu-april': [P.uijeongbu, 'house', N],
      'bukhan-april': [P.bukhan, 'waves', S],
    } },
};

// Notes where the plan's leaves out whom it means or the day.
const NOTES = {
  'sachang-ri': 'The South Korean 6th Division breaks, night of 22 April 1951',
  hwaaksan: 'About 2,500 South Koreans gather behind it, 23 April 1951',
  'hwacheon-dam-marines': "The marines' bent line of 23 April 1951 begins near it",
  'horseshoe-ridge': 'US Marines hold it through the night of 23 April 1951',
  'castle-hill': 'A Company of the British Gloucesters, over the ford',
  'hill-235': "Height behind the British Gloucesters' forward companies",
  'seolma-ri': "On the British Gloucesters' road to the south",
  yultong: 'The Philippine battalion fights here, night of 22 April 1951',
  'kapyong-town': 'The town on Route 17 that the Commonwealth brigade covers',
  'hill-504': 'The Australians take it, afternoon of 23 April 1951',
  'hill-677': 'The Canadians take it, 23 April 1951',
  'kapyong-ford': 'The Australian headquarters and American tanks',
  'seoul-april': 'Van Fleet means to hold the capital, April 1951',
};

const plan = load(`${PLAN}/pages.yaml`).filter(p => !p.phase_of);
const maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const battles = Object.fromEntries(load(`${PLAN}/battles.yaml`).map(b => [b.page, b.id]));
const patches = load(`${STORY}/.plan/zone-patches.yaml`), stages = load(`${STORY}/.plan/stages.yaml`);
const zonesOf = id => {
  const ids = [...maps[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!ids.includes(z)) ids.push(z);
  return ids.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};
const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const marker = (page, id, [lnglat, icon, color]) => {
  const m = maps[page].markers[id];
  return `${id}:\n  lnglat: [${lnglat.join(', ')}]\n  icon: ${icon}\n` + (color ? `  color: ${color}\n` : '') +
    `  label: ${q(m.name)}\n  note: ${q(NOTES[id] ?? m.note)}\n` + (m.rank ? `  rank: ${m.rank}\n` : '');
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "The April Offensive"\n');
for (const p of plan) {
  const d = pages[p.id], dir = `${SEC}/${d.nnn}-${p.id}`, file = `${dir}/page.yaml`;
  fs.mkdirSync(dir, { recursive: true });
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  const when = p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when;
  fs.writeFileSync(file, HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${when}\nbbox: ${list(maps[p.id].bbox)}\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(d.routes)}\nmarkers: ${list(p.markers)}\n` +
    (battles[p.id] ? `battle: ${battles[p.id]}\n` : '') +
    (kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('')));
  fs.writeFileSync(`${dir}/markers.yaml`, HEAD + p.markers.map(m => marker(p.id, m, d.markers[m])).join(''));
  for (const [id, [name, coordinates, extra = {}]] of Object.entries(d.lines)) {
    const color = maps[p.id].routes.find(r => r.id === id).family;
    fs.mkdirSync(`${dir}/routes`, { recursive: true });
    fs.writeFileSync(`${dir}/routes/${id}.geojson`, JSON.stringify({ type: 'Feature',
      properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } }) + '\n');
  }
}
console.log('section 040: wrote', plan.length, 'pages');
