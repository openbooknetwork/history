// Writes the page files, routes and markers of section 030, border-and-decision. Run from the repo root:
//   node content/korea-road-to-war/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-road-to-war/.plan/030-border-and-decision/{pages,map,text}.yaml: titles, dates, boxes,
// zones, the order of the markers, labels, notes, ranks, images and sources are read from it. This script adds the
// place, icon and colour of each marker, and the line of each route. No battle of the section has phase pages.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-road-to-war';
const PLAN = `${STORY}/.plan/030-border-and-decision`;
const SEC = `${STORY}/pages/030-border-and-decision`;
const HEAD = `# Written by ${STORY}/.plans/pages030.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const read = f => yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA });
const readIf = f => (fs.existsSync(f) ? read(f) : null) ?? {};

const P = {
  // the points of the zone generator (zones.mjs)
  songak: [126.537, 38.0041], unpa: [125.47, 38.012], ongjin: [125.3634, 37.9345], kaesong: [126.5527, 37.9716],
  seoul: [126.9782, 37.5666], pyongyang: [125.7526, 39.0196],
  // the coordinates of the English Wikipedia articles; Inchon's stands by the old port, Mungyeong's is that of the
  // article on the massacre, for the village of Seokdal, and Taebaek's is that of the mountain Taebaeksan, where
  // North Gyeongsang and Gangwon meet
  chuncheon: [127.7333, 37.8667], hongcheon: [127.88, 37.6925], inchon: [126.6333, 37.4833], shenyang: [123.4281, 41.8025],
  sinuiju: [124.4, 40.1], jiri: [127.7306, 35.3369], taebaek: [128.9153, 37.0958], odae: [128.5431, 37.7981],
  seokdal: [128.2122, 36.7239], moscow: [37.6178, 55.7558], okinawa: [127.9278, 26.4794], uijeongbu: [127.0389, 37.7486],
  // OpenStreetMap: the old town of Cheorwon, by the party building of 1946 that still stands there; the pass Malgogae
  // on the road from Chuncheon to Hwacheon; the village Hyeon-ri in Inje county
  cheorwon: [127.2019, 38.2552], malgogae: [127.6306, 38.0077], hyeonri: [128.3139, 37.949],
  // 12 km north of the parallel, inside the 10 to 15 km of the sources, on the line of the road through Uijeongbu
  mainForce: [127.07, 38.108],
};

const DIRS = {
  'heights-at-kaesong': '010', 'last-americans-sail': '020', 'divisions-from-manchuria': '030',
  'war-in-the-mountains': '040', 'unpa-mountain': '050', 'stalin-is-ready': '060', 'march-to-the-parallel': '070',
};

const MARKERS = {
  'kaesong-heights': { lnglat: P.songak, icon: 'mountain', color: 'north-korea' },
  'chuncheon-1949': { lnglat: P.chuncheon, icon: 'tent', color: 'south-korea' },
  'hongcheon-1949': { lnglat: P.hongcheon, icon: 'tent', color: 'south-korea' },
  'inchon-1949': { lnglat: P.inchon, icon: 'ship', color: 'south-korea' },
  'seoul-advisers': { lnglat: P.seoul, icon: 'landmark', color: 'south-korea' },
  'pyongyang-1949': { lnglat: P.pyongyang, icon: 'landmark', color: 'north-korea' },
  'manchuria-1949': { lnglat: P.shenyang, icon: 'flag', color: 'china' },
  'sinuiju-1949': { lnglat: P.sinuiju, icon: 'flag', color: 'north-korea' },
  'jiri-mountains-1949': { lnglat: P.jiri, icon: 'mountain', color: 'insurgents' },
  'taebaek-mountains-1949': { lnglat: P.taebaek, icon: 'mountain', color: 'insurgents' },
  'odae-mountains-1949': { lnglat: P.odae, icon: 'mountain', color: 'insurgents' },
  mungyeong: { lnglat: P.seokdal, icon: 'flame', color: 'south-korea' },
  'unpa-mountain': { lnglat: P.unpa, icon: 'mountain', color: 'south-korea' },
  'ongjin-peninsula': { lnglat: P.ongjin, icon: 'shield', color: 'south-korea' },
  'seoul-rhee': { lnglat: P.seoul, icon: 'landmark', color: 'south-korea' },
  'moscow-1950': { lnglat: P.moscow, icon: 'landmark', color: 'soviet' },
  'pyongyang-1950': { lnglat: P.pyongyang, icon: 'landmark', color: 'north-korea' },
  'pacific-defence-line': { lnglat: P.okinawa, icon: 'shield', color: 'usa' },
  'northern-main-force': { lnglat: P.mainForce, icon: 'swords', color: 'north-korea', label: 'Northern main force' },
  'uijeongbu-road': { lnglat: P.uijeongbu, icon: 'map-pin', color: 'south-korea' },
  'seoul-1950': { lnglat: P.seoul, icon: 'landmark', color: 'south-korea' },
  'kaesong-1950': { lnglat: P.kaesong, icon: 'map-pin', color: 'south-korea' },
  'cheorwon-1950': { lnglat: P.cheorwon, icon: 'map-pin', color: 'north-korea' },
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });

const ROUTES = {
  // reconstruction: the newspaper gives the two ends; the line bends north-west with the road over the pass
  'first-battalion-1949-chuncheon': route('The 1st Battalion is led from Chuncheon to Malgogae, May 1949', 'south-korea',
    [P.chuncheon, [127.69, 37.93], P.malgogae], { style: 'dashed' }),
  // reconstruction: the newspaper gives Hongcheon and the direction of Hyeon-ri. The village lies some 6 km south of
  // the parallel, so the line passes it and stops just over the parallel, on the way to Inje
  'second-battalion-1949-hongcheon': route('The 2nd Battalion is led from Hongcheon over the parallel, 5 May 1949', 'south-korea',
    [P.hongcheon, P.hyeonri, [128.28, 38.008]], { style: 'dashed' }),
  // reconstruction: no source gives the start or the road, so the line is straight from the marker to Sinuiju
  '166th-division-1949-sinuiju': route('The 166th Division moves from Manchuria to Sinuiju, July – August 1949', 'china',
    [P.shenyang, P.sinuiju], { style: 'dashed' }),
  // sourced: the four places in the order of the speech, down the Aleutian Islands, along Japan, down the Ryukyu
  // Islands and along the Philippines. It keeps east of the Kuril Islands and of Taiwan, which the speech does not name
  'defence-line-1950-pacific': route('The American defence line in the Pacific, January 1950', 'usa',
    [[178.9, 51.5], [177.5, 51.95], [172.9, 52.9], [165, 50.5], [155, 46], [147, 43], [143.2, 42.8], [141, 40], [139.5, 36.5],
      [136, 35.2], [132.5, 34.2], [130.7, 32], [129.5, 28.4], P.okinawa, [125.3, 24.8], [123.2, 23.6], [122, 20.5], [121.3, 17.5],
      [121, 14.6], [123.5, 11.5], [125.3, 7.5]], { arrows: false }),
};
// the two battalions crossed at the same time: they draw together, as one leg
const ROUTE_LIST = { 'heights-at-kaesong': '[[first-battalion-1949-chuncheon, second-battalion-1949-hongcheon]]' };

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
  out += `  label: ${q(m.label ?? plan.name)}\n`;
  if (plan.note) out += `  note: ${q(plan.note)}\n`;
  if (plan.rank) out += `  rank: ${plan.rank}\n`;
  return out;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Border and the Decision"\n');
for (const p of pages) {
  const map = maps[p.id];
  const dir = path.join(SEC, `${DIRS[p.id]}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  const routes = (map.routes ?? []).map(r => r.id);
  const when = p.until ? `{ from: ${q(p.when)}, to: ${q(p.until)} }` : q(p.when);
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: ${ROUTE_LIST[p.id] ?? `[${routes.join(', ')}]`}\nmarkers: [${p.markers.join(', ')}]\n`;
  if (p.battles.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);

  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + p.markers.map(id => yamlMarker(id, map.markers[id])).join(''));
  if (routes.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const id of routes) fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(ROUTES[id]) + '\n');
}
console.log('section 030: wrote', pages.length, 'pages');
