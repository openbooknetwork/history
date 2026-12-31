// Writes the page files, routes and markers of section 010, two-occupations. Run from the repo root:
//   node content/korea-road-to-war/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-road-to-war/.plan/010-two-occupations/{pages,map,text}.yaml: titles, dates, boxes,
// zones, the order of the routes and markers, labels, notes, ranks, images and sources are read from it. This script
// adds the place, icon and colour of each marker and the course of each route.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-road-to-war';
const PLAN = `${STORY}/.plan/010-two-occupations`;
const SEC = `${STORY}/pages/010-two-occupations`;
const HEAD = `# Written by ${STORY}/.plans/pages010.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const read = f => yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA });
const readIf = f => (fs.existsSync(f) ? read(f) : null) ?? {};

// Places, from the search of OpenStreetMap (Nominatim, 31 December 2026). Seoul and Pyongyang are the points of the
// section 020 and the zone generator.
const P = {
  seoul: [126.9782, 37.5666], pyongyang: [125.7526, 39.0196],
  // The Kyonghung of 1945 is Wonjong-ni on the Tumen: the GeoNames gazetteer (2039401) gives it the older names
  // Kyŏnghŭng and Keikō. The Gyeongheung-eup of today's maps, 15 km to the south-west, was Aoji in 1945.
  kyonghung: [130.5031, 42.5789],
  chonghak: [130.4514, 42.4713],    // the station of Chonghak, for the route alone
  unggi: [130.3789, 42.3528],       // the station of Sonbong, the Unggi of 1945
  najin: [130.2910, 42.2486],       // the station of Rajin
  chongjin: [129.8207, 41.7832], kaesong: [126.5528, 37.9717],
  ongjin: [125.3635, 37.9346],      // the county of Ongjin, on the peninsula and south of the parallel
  inchon: [126.6173, 37.4760],      // the station of Incheon, by the old port
  daegu: [128.5961, 35.8760],       // Daegu station, where the police fired
  seongju: [128.2803, 35.9252], yeongcheon: [128.9389, 35.9733], tongyeong: [128.4334, 34.8541],
  jinju: [128.1077, 35.1802],
  masan: [128.5678, 35.1971],       // the office of Masanhappo, the old town
  // towns the roads pass, for the routes alone
  kyongsong: [129.6046, 41.5857], myongchon: [129.6280, 41.0582], kilju: [129.3230, 40.9610],
  kimchaek: [129.1960, 40.6667], tanchon: [128.9039, 40.4591], pukchong: [128.5002, 40.1610],
  hongwon: [127.9609, 40.0229], hamhung: [127.5384, 39.9165], kowon: [127.2438, 39.4404],
  yangdok: [126.6473, 39.2199], songchon: [126.2235, 39.2898], hwangju: [125.7606, 38.6947],
  sariwon: [125.7555, 38.5094], pyongsan: [126.3979, 38.3381], kumchon: [126.4749, 38.1632],
  bupyeong: [126.7230, 37.4933], yeongdeungpo: [126.9075, 37.5156],
};

const DIRS = {
  'the-soviet-army-comes': '010', 'a-line-at-the-38th-parallel': '020', 'the-americans-land-at-inchon': '030',
  'a-trusteeship-for-korea': '040', 'a-government-in-pyongyang': '050', 'the-risings-of-october': '060',
  'one-election-for-all-korea': '070',
};

const ROUTES = {
  // Reconstruction. The towns and their order are Glantz's (010.3 to 010.6), with the attack south of Chonghak on the
  // way to Unggi (August Storm, page 136); the road between them is inferred, along the coast. The points with no name only keep the line on land behind the bays.
  'soviet-army-1945-chongjin': {
    name: 'The Soviet army advances from Kyonghung to Chongjin, August 1945',
    line: [P.kyonghung, P.chonghak, P.unggi, P.najin, [130.20, 42.24], [130.10, 42.17], [130.00, 42.09],
      [129.92, 41.98], [129.83, 41.87], P.chongjin] },
  // Reconstruction. Chongjin, Pyongyang and Kaesong are the sources' (010.6, 010.7, 010.16); the road between them is
  // inferred: down the east coast to Hamhung, over the hills by Yangdok, and south from Pyongyang by Sariwon. The
  // first bend, inland of Chongjin, keeps the route's number clear of the label Chongjin.
  'soviet-army-1945-kaesong': {
    name: 'The Soviet army goes on from Chongjin to Pyongyang and Kaesong',
    line: [P.chongjin, [129.51, 41.69], P.kyongsong, P.myongchon, P.kilju, P.kimchaek, P.tanchon,
      [128.76, 40.42], [128.62, 40.33], P.pukchong, [128.12, 40.12], [128.02, 40.08], P.hongwon, P.hamhung,
      P.kowon, P.yangdok, P.songchon, P.pyongyang, P.hwangju, P.sariwon, P.pyongsan, P.kumchon, P.kaesong] },
  // Both ends are Sawyer's (010.19, 010.50); between them the line follows the towns on the road.
  'us-7th-division-1945-seoul': {
    name: 'The US 7th Infantry Division goes from Inchon to Seoul, 9 September 1945',
    line: [P.inchon, P.bupyeong, P.yeongdeungpo, P.seoul] },
};

const soviet = 'soviet', usa = 'usa', insurgents = 'insurgents';
const MARKERS = {
  // A note here takes the place of the plan's. The plan's note of Kyonghung is too long to stand above its icon at a
  // laptop's size: it moves aside, and the route's number covers its date.
  kyonghung: { lnglat: P.kyonghung, icon: 'flag', color: soviet, note: 'The Tumen is crossed, 9 August 1945' },
  unggi: { lnglat: P.unggi, icon: 'anchor', color: soviet },
  najin: { lnglat: P.najin, icon: 'anchor', color: soviet },
  chongjin: { lnglat: P.chongjin, icon: 'anchor', color: soviet },
  pyongyang: { lnglat: P.pyongyang, icon: 'landmark', color: soviet },
  seoul: { lnglat: P.seoul, icon: 'landmark', color: usa },
  kaesong: { lnglat: P.kaesong, icon: 'house', color: usa },
  ongjin: { lnglat: P.ongjin, icon: 'map-pin', color: usa },
  inchon: { lnglat: P.inchon, icon: 'anchor', color: usa },
  'seoul-surrender-1945': { lnglat: P.seoul, icon: 'landmark', color: usa },
  'pyongyang-committee-1946': { lnglat: P.pyongyang, icon: 'landmark', color: soviet },
  daegu: { lnglat: P.daegu, icon: 'megaphone', color: insurgents },
  seongju: { lnglat: P.seongju, icon: 'megaphone', color: insurgents },
  yeongcheon: { lnglat: P.yeongcheon, icon: 'megaphone', color: insurgents },
  tongyeong: { lnglat: P.tongyeong, icon: 'megaphone', color: insurgents },
  jinju: { lnglat: P.jinju, icon: 'megaphone', color: insurgents },
  masan: { lnglat: P.masan, icon: 'megaphone', color: insurgents },
  'seoul-un-commission-1948': { lnglat: P.seoul, icon: 'landmark', color: usa },
  'pyongyang-un-commission-1948': { lnglat: P.pyongyang, icon: 'landmark', color: soviet },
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
  let out = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n`;
  if (imageOf[id]) out += `  image: ${imageOf[id]}\n`;
  out += `  label: ${q(plan.name)}\n`;
  const note = m.note ?? plan.note;
  if (note) out += `  note: ${q(note)}\n`;
  if (plan.rank) out += `  rank: ${plan.rank}\n`;
  return out;
};

const isShared = id => pages.filter(p => p.markers.includes(id)).length > 1;
fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Two Occupations"\n');
for (const p of pages) {
  const map = maps[p.id];
  const dir = path.join(SEC, `${DIRS[p.id]}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  const routes = map.routes ?? [];
  const when = p.until ? `{ from: ${q(p.when)}, to: ${q(p.until)} }` : q(p.when);
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: [${routes.map(r => r.id).join(', ')}]\n` +
    `markers: [${p.markers.join(', ')}]\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);

  for (const r of routes) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', `${r.id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id: r.id, name: ROUTES[r.id].name, style: 'solid', arrows: true, color: r.family },
      geometry: { type: 'LineString', coordinates: ROUTES[r.id].line } }) + '\n');
  }

  const own = p.markers.filter(id => !isShared(id));
  const markerFile = path.join(dir, 'markers.yaml');
  if (own.length) fs.writeFileSync(markerFile, HEAD + own.map(id => yamlMarker(id, map.markers[id])).join(''));
  else fs.rmSync(markerFile, { force: true });
}

// A marker several pages show is written once, in the story's shared markers. The other sections write there too:
// this script changes its own block alone.
const OPEN = `# section 010: written by ${STORY}/.plans/pages010.mjs. Change it there and run it again.\n`;
const CLOSE = '# section 010: the end\n';
const sharedFile = `${STORY}/shared/markers.yaml`;
const old = fs.existsSync(sharedFile) ? fs.readFileSync(sharedFile, 'utf8') : '';
const block = OPEN + [...new Set(pages.flatMap(p => p.markers))].filter(isShared)
  .map(id => yamlMarker(id, maps[pages.find(p => p.markers.includes(id)).id].markers[id])).join('') + CLOSE;
const at = old.indexOf(OPEN);
const end = old.indexOf(CLOSE);
fs.writeFileSync(sharedFile, at < 0 ? old + (old && !old.endsWith('\n') ? '\n' : '') + block
  : old.slice(0, at) + block + old.slice(end + CLOSE.length));
console.log('section 010: wrote', pages.length, 'pages');
