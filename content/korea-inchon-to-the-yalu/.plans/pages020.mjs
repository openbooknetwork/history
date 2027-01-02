// Writes the page files, routes and markers of section 020, army-in-the-south-breaks. Run from the repo root:
//   node content/korea-inchon-to-the-yalu/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is .plan/020-army-in-the-south-breaks/{pages,map,text,battles}.yaml. Titles, dates, frames, zones,
// sources, labels, holders and notes are read from it; the places, the lines and the icons are set here. It takes the
// zones of .plan/zone-patches.yaml and the stages of .plan/stages.yaml where they are written.
//
// A marker that two pages show stands in shared/markers.yaml, between the two lines SHARED_FROM and SHARED_TO: the
// rest of that file belongs to the other sections and stays as it is.
//
// The comment over each route says what the line follows. A town between two stations has the site OpenStreetMap gives
// it. Heights are read from the public elevation tiles (Terrarium, zoom 13).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const yaml = createRequire(path.resolve('package.json'))('js-yaml');

const STORY = 'content/korea-inchon-to-the-yalu';
const PLAN = `${STORY}/.plan/020-army-in-the-south-breaks`;
const SEC = `${STORY}/pages/020-army-in-the-south-breaks`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) ?? {} : {};

const P = {
  // the towns, as zones.mjs has them; Busan at its port
  daegu: [128.597, 35.876], waegwan: [128.4005, 35.992], dabuDong: [128.5226, 36.0451], inchon: [126.632, 37.468],
  yeongdeungpo: [126.9075, 37.5156], suwon: [127.0002, 37.2655], nakdongRi: [128.308, 36.361], seongju: [128.2803, 35.9252],
  sangju: [128.159, 36.411], boeun: [127.7171, 36.4833], gimcheon: [128.1136, 36.125], andong: [128.7329, 36.5627],
  daejeon: [127.4334, 36.3314], jeonju: [127.1482, 35.8241], nonsan: [127.0987, 36.1872], jeongeup: [126.856, 35.5699],
  seoul: [126.985, 37.566], cheongju: [127.489, 36.6425], cheonan: [127.1468, 36.8103], osan: [127.0686, 37.1441],
  wonju: [127.945, 37.345], yangpyeong: [127.4886, 37.4914], inje: [128.1724, 38.0703], pyonggang: [127.2887, 38.4114],
  busan: [129.04, 35.103], gigye: [129.21, 36.072], jiri: [127.7306, 35.3369],
  // from the article on the second battle of Seoul
  haengju: [126.809, 37.607], hill80: [126.878, 37.542], hill85: [126.880, 37.543], dike: [126.909, 37.521],
  hill105north: [126.950, 37.573], hill105center: [126.951, 37.571],
  // the Galcheon is the Anyangcheon of today, here where the line of Barrow's company meets it
  galcheon: [126.880, 37.5215],
  // Hill 296: the peak of Ansan, 293 m
  hill296: [126.9462, 37.5769],
  // Hill 105 South: a peak of 104 m between the railway and the Han, where the claims have it. The article's point,
  // 37.569 N 126.9545 E, is a ridge of 179 m north of the railway, beside Hill 105 Centre
  hill105south: [126.9418, 37.5532],
  // Hill 104, a peak of 97 m, and Hills 56 and 88: from the article on the second battle of Seoul
  hill104: [126.9222, 37.5686], hill56: [126.936, 37.566], hill88: [126.947, 37.569],
  // no source gives coordinates: measured from Hill 56, about 750 yards north-east over the saddle, on the spur of Hill 296
  smithsRidge: [126.9415, 37.570],
  // no source gives coordinates: inferred from the height, a peak of 215 m north-west of Hill 296
  hill216: [126.928, 37.589],
  // as zones.mjs has it: no source gives coordinates
  hill140: [128.165, 36.140],
  // Hill 113: a peak of 118 m east of the road, between Suwon and Osan: the attack on it went eastward
  hill113: [127.0526, 37.1841],
  // from the article on the battle; the peaks there are 283 m and 374 m
  hill282: [128.324, 35.905], hill388: [128.313, 35.900],
};

// `routes` groups the routes travelled at the same time: they are one leg.
const pages = {
  yeongdeungpo: { nnn: '010',
    routes: ['fifth-marines-1950-haengju', ['first-marines-north-1950-yeongdeungpo', 'first-marines-south-1950-yeongdeungpo', 'barrow-company-1950-yeongdeungpo']],
    lines: {
      // east to the railway at Hwajeon, then south-east by it and the road past Susaek to the foot of the hills
      'fifth-marines-1950-haengju': ['The American 5th Marines advance from Haengju to the edge of Seoul, 20–21 September 1950',
        [P.haengju, [126.835, 37.608], [126.867, 37.605], [126.885, 37.590], [126.897, 37.580], [126.913, 37.573]]],
      // over the creek by its mouth, then along the river dike
      'first-marines-north-1950-yeongdeungpo': ['The 1st Battalion of the American 1st Marines attacks along the Han, 21 September 1950',
        [P.hill80, P.hill85, [126.8865, 37.5415], [126.893, 37.5405], [126.899, 37.5375], [126.904, 37.535]]],
      // the Inchon road, over the creek to the ground between its two arms, where the attack stops
      'first-marines-south-1950-yeongdeungpo': ['The American 1st Marines attack by the Inchon road, 21 September 1950',
        [[126.855, 37.499], [126.864, 37.504], [126.8735, 37.5083], [126.8795, 37.5105], [126.886, 37.512]]],
      // between the two others, from the hills straight east through the town
      'barrow-company-1950-yeongdeungpo': ["Captain Robert Barrow's company goes through Yeongdeungpo to the dike, 21 September 1950",
        [[126.866, 37.525], P.galcheon, [126.895, 37.5195], P.dike]],
    },
    markers: { 'yeongdeungpo-ridges': [P.yeongdeungpo, 'house'], 'haengju-ridges': [P.haengju, 'waves'],
      'kalchon-creek': [P.galcheon, 'waves'], 'barrows-dike': [P.dike, 'shield'] } },
  'the-ridges-before-seoul': { nnn: '020',
    routes: [['fifth-marines-south-1950-hill-105', 'fifth-marines-north-1950-hill-296'], 'south-korean-marines-1950-hill-56', 'fifth-marines-centre-1950-smiths-ridge'],
    lines: {
      'fifth-marines-south-1950-hill-105': ['The 1st Battalion of the American 5th Marines takes Hill 105 South, 22 September 1950',
        [[126.912, 37.5555], [126.920, 37.5535], [126.931, 37.5525], P.hill105south]],
      // from Hill 216, taken the evening before, straight to the top; the place of Hill 216 is inferred from its height
      'fifth-marines-north-1950-hill-296': ['The 3rd Battalion of the American 5th Marines takes the top of Hill 296, 22 September 1950',
        [P.hill216, P.hill296]],
      // from Hill 104 over the low ground; stopped before the hill: it ends at the western foot
      'south-korean-marines-1950-hill-56': ['The South Korean marines attack toward Hill 56, 22–23 September 1950',
        [P.hill104, [126.933, 37.5665]]],
      // over the saddle to the ridge, north up it toward Hill 296, then south-east to Hill 88
      'fifth-marines-centre-1950-smiths-ridge': ["The 2nd Battalion of the American 5th Marines takes Smith's Ridge and Hill 88, 23–25 September 1950",
        [P.hill56, P.smithsRidge, [126.9432, 37.5728], [126.9452, 37.5718], P.hill88]],
    },
    markers: { 'hill-296': [P.hill296, 'mountain'], 'hill-105-north': [P.hill105north, 'mountain'], 'hill-105-center': [P.hill105center, 'mountain'],
      'hill-105-south': [P.hill105south, 'mountain'], 'hill-66': [P.smithsRidge, 'mountain'] } },
  'the-road-to-osan': { nnn: '030', routes: [['seventh-division-1950-suwon', 'task-force-lynch-1950-osan']],
    lines: {
      // by Sosa and south of Yeongdeungpo to Anyang, into Suwon from the north, then the Osan road to the hill
      'seventh-division-1950-suwon': ['The American 7th Division goes from Inchon to Suwon and the hills north of Osan, 21–28 September 1950',
        [P.inchon, [126.720, 37.475], [126.7955, 37.4827], [126.860, 37.455], [126.905, 37.425], [126.935, 37.390], [126.975, 37.330], P.suwon,
          [127.018, 37.225], P.hill113]],
      // the strips of zones.mjs as far as Boeun; then by Miwon to Cheongju, north-west to the main Seoul highway
      // just south of Cheonan, and north by Seonghwan to the bridge just beyond Osan
      'task-force-lynch-1950-osan': ['Task Force Lynch drives from Dabu-dong to Osan, 22–27 September 1950',
        [P.dabuDong, [128.530, 36.060], [128.500, 36.130], [128.430, 36.200], [128.390, 36.265], [128.345, 36.330], P.nakdongRi,
          [128.240, 36.385], P.sangju, [127.9495, 36.4443], [127.850, 36.470], P.boeun, [127.700, 36.570], [127.6727, 36.6539], P.cheongju,
          [127.158, 36.767], P.cheonan, [127.1251, 36.9158], [127.085, 36.992], P.osan, [127.064, 37.156]]],
    },
    markers: { 'dabu-dong-retreat': [P.dabuDong, 'flag'], 'nakdong-ni-crossing': [P.nakdongRi, 'waves', 'nakdong-ri-crossing-1950'],
      'sangju-retreat': [P.sangju, 'house'], 'boeun-retreat': [P.boeun, 'house'], 'cheonan-retreat': [P.cheonan, 'landmark'],
      'osan-retreat': [P.osan, 'link'], 'suwon-retreat': [P.suwon, 'plane'] } },
  'hill-282': { nnn: '040', routes: ['argylls-1950-hill-282', 'north-koreans-1950-hill-282', 'nineteenth-infantry-1950-seongju'],
    lines: {
      // from the river west, south of the Seongju road, and up the eastern side
      'argylls-1950-hill-282': ['The British Argylls climb Hill 282 before dawn, 23 September 1950',
        [[128.403, 35.915], [128.380, 35.9125], [128.355, 35.910], [128.338, 35.908], P.hill282]],
      'north-koreans-1950-hill-282': ['North Koreans attack from Hill 388 across the saddle, 23 September 1950',
        [P.hill388, [128.318, 35.9015], P.hill282]],
      // from Pusang-dong on the highway (Busang-ri of today), beyond the north edge, south to the town
      'nineteenth-infantry-1950-seongju': ['The American 19th Infantry attacks south to Seongju, night of 23 September 1950',
        [[128.220, 36.080], [128.245, 36.020], [128.265, 35.975], P.seongju]],
    },
    markers: { 'hill-282': [P.hill282, 'mountain'], 'hill-388': [P.hill388, 'mountain'], 'seongju-retreat': [P.seongju, 'house'] } },
  'an-army-falls-apart': { nnn: '050',
    routes: [['north-korean-3rd-division-1950-pyonggang', 'north-korean-1st-division-1950-inje', 'north-korean-12th-division-1950-inje']],
    lines: {
      // over the Sobaek mountains by Mungyeong to Chungju, then north between Wonju and the Han, by Gimhwa
      'north-korean-3rd-division-1950-pyonggang': ['Survivors of the North Korean 3rd Division retreat to Pyonggang, late September 1950',
        [P.nakdongRi, P.sangju, [128.1074, 36.736], [127.9945, 36.7692], [127.9259, 36.9907], [127.740, 37.280], [127.660, 37.520],
          [127.600, 37.750], [127.500, 38.000], [127.4199, 38.2532], P.pyonggang]],
      // by Hoengseong and Hongcheon, the towns between the two places
      'north-korean-1st-division-1950-inje': ['The North Korean 1st Division retreats through Wonju to Inje, late September 1950',
        [P.wonju, [127.985, 37.4916], [127.8888, 37.6967], [128.020, 37.870], P.inje]],
      // by Cheongsong to Andong, then the Taebaek mountains by Bonghwa, Jeongseon, Jinbu and Sangnam
      'north-korean-12th-division-1950-inje': ['The North Korean 12th Division retreats from Gigye through Andong to Inje, late September 1950',
        [P.gigye, [129.0919, 36.4199], P.andong, [128.711, 36.890], [128.6618, 37.3796], [128.5555, 37.623], [128.4016, 37.7932],
          [128.269, 37.8872], P.inje]],
    },
    markers: { 'busan-retreat': [P.busan, 'anchor'], 'jiri-mountains-retreat': [P.jiri, 'mountain'], 'andong-retreat': [P.andong, 'house'],
      'wonju-retreat': [P.wonju, 'house'], 'inje-retreat': [P.inje, 'tent'] } },
  'killings-in-the-retreat': { nnn: '060', routes: [], lines: {},
    markers: { 'daejeon-retreat': [P.daejeon, 'skull'], 'jeonju-retreat': [P.jeonju, 'skull'], 'jeongeup-retreat': [P.jeongeup, 'skull'],
      'nonsan-retreat': [P.nonsan, 'skull'], 'seoul-retreat': [P.seoul, 'skull'], 'yangpyeong-retreat': [P.yangpyeong, 'skull'] } },
  gimcheon: { nnn: '070', routes: ['fifth-regimental-combat-team-1950-gimcheon', 'twenty-first-infantry-1950-gimcheon'],
    lines: {
      // the highway, as the strip of zones.mjs has it, past the southern foot of Hill 140
      'fifth-regimental-combat-team-1950-gimcheon': ['The American 5th Regimental Combat Team attacks along the highway to Gimcheon, 24–25 September 1950',
        [P.waegwan, [128.370, 36.031], [128.320, 36.045], [128.275, 36.050], [128.220, 36.095], [128.190, 36.103], [128.165, 36.115], P.gimcheon]],
      // off the highway and round the north of Hill 140; the width of the swing is inferred
      'twenty-first-infantry-1950-gimcheon': ['The American 21st Infantry swings north of the highway to Gimcheon, night of 24 September 1950',
        [[128.205, 36.100], [128.207, 36.135], [128.188, 36.162], [128.153, 36.165], [128.126, 36.148], P.gimcheon]],
    },
    markers: { 'gimcheon-retreat': [P.gimcheon, 'landmark'], 'hill-140': [P.hill140, 'mountain'], 'waegwan-retreat': [P.waegwan, 'link'],
      'daejeon-ahead': [P.daejeon, 'landmark'] } },
};
// The markers of two pages, with a label and no note.
const shared = { 'seoul-ridges': [P.seoul, 'landmark'], 'daegu-retreat': [P.daegu, 'landmark'] };

// Notes of the plan that do not say who: the note here does.
const NOTES = {
  'haengju-ridges': 'The American 5th Marines crossed here, 20 September 1950',
  'kalchon-creek': 'Crossed by the American marines on 21 September 1950',
  'barrows-dike': 'An American company holds it, night of 21 September 1950',
  'hill-105-south': 'Taken by the Americans late on 22 September 1950',
  'hill-66': 'Stormed by an American company, 24 September 1950',
  'dabu-dong-retreat': 'An American column sets out from here, 22 September 1950',
  'nakdong-ni-crossing': 'The Americans wade the river before dawn, 23 September',
  'boeun-retreat': 'The Americans enter before dark, 24 September 1950',
  'cheonan-retreat': 'Full of North Koreans as the Americans pass, 26 September',
  'osan-retreat': 'Two American forces meet north of here, 27 September 1950',
  'suwon-retreat': 'Entered by the American 7th Division, 21 September 1950',
  'hill-282': 'Taken by the Argylls at dawn, lost by 15:00, 23 September',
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
const marker = (id, [lnglat, icon, image]) => {
  const all = Object.values(maps).map(m => m.markers?.[id]).filter(Boolean);
  if (!all.length) throw new Error('no marker ' + id + ' in map.yaml');
  const { name, holder } = all[0], note = NOTES[id] ?? all[0].note, rank = all.map(m => m.rank).find(Boolean);
  return `${id}:\n  lnglat: [${lnglat.join(', ')}]\n  icon: ${icon}\n` + (['contested', 'none'].includes(holder) ? '' : `  color: ${holder}\n`) +
    (image ? `  image: ${image}\n` : '') + `  label: ${q(name)}\n` + (note ? `  note: ${q(note)}\n` : '') + (rank ? `  rank: ${rank}\n` : '');
};
const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "The Army in the South Breaks"\n');
for (const p of plan) {
  const d = pages[p.id], dir = `${SEC}/${d.nnn}-${p.id}`, file = `${dir}/page.yaml`;
  fs.mkdirSync(dir, { recursive: true });
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  fs.writeFileSync(file, HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: ${list(maps[p.id].bbox)}\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(d.routes)}\nmarkers: ${list(p.markers)}\n` +
    (battles[p.id] ? `battle: ${battles[p.id]}\n` : '') +
    (kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('')));
  fs.writeFileSync(`${dir}/markers.yaml`, HEAD + p.markers.filter(m => d.markers[m]).map(m => marker(m, d.markers[m])).join(''));
  for (const [id, [name, coordinates]] of Object.entries(d.lines)) {
    const color = maps[p.id].routes.find(r => r.id === id).family;
    fs.mkdirSync(`${dir}/routes`, { recursive: true });
    fs.writeFileSync(`${dir}/routes/${id}.geojson`, JSON.stringify({ type: 'Feature',
      properties: { id, name, style: 'solid', arrows: true, color }, geometry: { type: 'LineString', coordinates } }) + '\n');
  }
}

const SHARED_FROM = '# section 020: written by .plans/pages020.mjs, never by hand\n', SHARED_TO = '# section 020: the end\n';
const sharedFile = `${STORY}/shared/markers.yaml`;
const block = SHARED_FROM + Object.entries(shared).map(([id, m]) => marker(id, m)).join('') + SHARED_TO;
const old = fs.existsSync(sharedFile) ? fs.readFileSync(sharedFile, 'utf8') : '';
const from = old.indexOf(SHARED_FROM), to = old.indexOf(SHARED_TO);
fs.writeFileSync(sharedFile, from < 0 ? (old && !old.endsWith('\n') ? old + '\n' : old) + block : old.slice(0, from) + block + old.slice(to + SHARED_TO.length));
console.log('section 020: wrote', plan.length, 'pages');
