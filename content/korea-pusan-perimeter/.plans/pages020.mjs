// Writes the page files, routes and markers of section 020, the-battles-of-august. Run from the repo root:
//   node content/korea-pusan-perimeter/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is .plan/020-the-battles-of-august/{pages,map,text}.yaml. Titles, dates, frames, zones, sources, labels
// and notes are read from it; the places, the lines, the icons and the colours are set here. It takes the zones of
// .plan/zone-patches.yaml and the stages of .plan/stages.yaml where they are written.
//
// The comment over each route says what its line follows. The sites are those of OpenStreetMap, today's, with zones.mjs
// where it has the place; a place the map of today does not name is set by the distances Appleman gives, and says so.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const yaml = createRequire(path.resolve('package.json'))('js-yaml');

const STORY = 'content/korea-pusan-perimeter';
const PLAN = `${STORY}/.plan/020-the-battles-of-august`;
const SEC = `${STORY}/pages/020-the-battles-of-august`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) ?? {} : {};

const P = {
  daegu: [128.597, 35.876], waegwan: [128.4005, 35.992], yakmok: [128.3703, 36.0307], dabuDong: [128.523, 36.045],
  yuhak: [128.5041, 36.0658], suam: [128.4403, 36.0582], gasan: [128.5826, 36.0376], hill303: [128.4115, 36.0124],
  // the peak the map of today names 328
  hill328: [128.4328, 36.0416],
  // the middle of the bombed rectangle, 3 1/2 by 7 1/2 miles, its south-east corner just north of Waegwan
  bombed: [128.350, 36.060],
  // the valley road, as the plan of the battle in the Bowling Alley sets it by Appleman's miles
  soiRi: [128.538, 36.070], fork: [128.5355, 36.093], sinjumak: [128.526, 36.1005], valley: [128.5385, 36.0825],
  goseong: [128.3202, 34.9776], tongyeong: [128.422, 34.843], wonmun: [128.4164, 34.8685], jangpyeong: [128.4647, 34.880],
  geoje: [128.62, 34.88],
  // Maeil hill: no map names it. The peak Mangil, 149 m, stands above the town on the side of the landing
  maeil: [128.4397, 34.849],
  jungamRi: [128.3396, 35.267], komamRi: [128.402, 35.272], masan: [128.568, 35.197],
  // on the road from Haman to Masan of today, east of the pass
  masanRoad: [128.4853, 35.266],
  // Sibidang mountain: the only peak of about 900 feet (272 m) two miles west of Komam-ri
  sibidang: [128.3751, 35.2866],
  // Pil peak is the mountain Yeohang, three miles south-west of Haman, and Battle Mountain the peak Misan, a mile
  // north-west of it, as in zones.mjs
  haman: [128.4253, 35.2351], pil: [128.4064, 35.196], battle: [128.3893, 35.2069],
  // Dundeok: beside the village of Ogok (128.3714, 35.2083), one and a quarter miles west of the crest
  dundeok: [128.3685, 35.2035],
};

const S = 'south-korea', N = 'north-korea', US = 'usa';
// `routes` groups the routes travelled at the same time: they are one leg.
const pages = {
  'dabu-dong': { nnn: '010',
    routes: ['3rd-division-1950-hill-328', '13th-division-1950-dabu-dong', '15th-division-1950-yeongcheon'],
    lines: {
      // from the west bank straight over the river
      '3rd-division-1950-hill-328': ['The northern 3rd Division crosses the Nakdong from Yakmok to Hill 328, 13 August 1950',
        [P.yakmok, [128.402, 36.0375], P.hill328]],
      // along the ridge and down its eastern end to the road; it stops short of the village
      '13th-division-1950-dabu-dong': ['The northern 13th Division breaks through from Yuhak mountain to the road, 17 August 1950',
        [P.yuhak, [128.515, 36.066], [128.526, 36.0625], [128.5355, 36.059]]],
      // north round the front at Sinjumak and out of the frame, always north of the southern line
      '15th-division-1950-yeongcheon': ['The northern 15th Division leaves Yuhak mountain for Yeongcheon, about 20 August 1950',
        [P.yuhak, [128.498, 36.095], [128.503, 36.120], [128.540, 36.124], [128.600, 36.124], [128.660, 36.180], [128.800, 36.215]]],
    },
    markers: {
      'dabu-dong-village': [P.dabuDong, 'house', S], 'hill-328': [P.hill328, 'mountain', S], 'suam-mountain': [P.suam, 'mountain', S],
      'yuhak-mountain': [P.yuhak, 'mountain', N], 'daegu-shelled': [P.daegu, 'landmark', S], 'gasan-august': [P.gasan, 'castle', S],
    } },
  'hill-303': { nnn: '020',
    routes: ['3rd-division-1950-hill-303', '5th-cavalry-1950-hill-303'],
    lines: {
      // from the crossing six miles north of Waegwan down the east bank by the river road, to the north side of the hill
      '3rd-division-1950-hill-303': ['Northern troops turn south along the Nakdong to Hill 303, 14–15 August 1950',
        [[128.3915, 36.0795], [128.3895, 36.0745], [128.3925, 36.0680], [128.4035, 36.0515], [128.4090, 36.0400], [128.4095, 36.0315],
          [128.4065, 36.0220], P.hill303]],
      // from the town up the southern slope
      '5th-cavalry-1950-hill-303': ['The American 5th Cavalry climbs from Waegwan and retakes Hill 303, 17 August 1950',
        [P.waegwan, [128.4055, 35.9985], [128.4105, 36.0055], P.hill303]],
    },
    markers: {
      'hill-303-summit': [P.hill303, 'mountain', S], 'waegwan-below-hill-303': [P.waegwan, 'house', S], 'bombed-west-bank': [P.bombed, 'bomb', N, 'b-29-bombers-korea-1950'],
    } },
  'tongyeong-landing': { nnn: '030',
    routes: ['7th-division-1950-tongyeong', ['southern-marines-1950-tongyeong', 'southern-marines-1950-wonmun-pass']],
    lines: {
      // the coast road of today from Goseong, over the neck of land at the pass
      '7th-division-1950-tongyeong': ['The northern 7th Division enters Tongyeong from Goseong, 17 August 1950',
        [P.goseong, [128.334, 34.965], [128.345, 34.944], [128.358, 34.925], [128.364, 34.905], [128.385, 34.893], [128.403, 34.882],
          P.wonmun, [128.421, 34.856], P.tongyeong]],
      // from the narrow water by the islet of Jido to the landing place, then down the east side of the peninsula to the hill
      'southern-marines-1950-tongyeong': ['The southern Marines land at Jangpyeong and clear Tongyeong, 17–19 August 1950',
        [[128.484, 34.900], [128.475, 34.889], P.jangpyeong, [128.4528, 34.8706], [128.446, 34.859], P.maeil, [128.431, 34.8455], P.tongyeong]],
      // west over the peninsula by the village of Jangmun
      'southern-marines-1950-wonmun-pass': ['A company of the southern Marines closes the Wonmun pass, 18 August 1950',
        [P.jangpyeong, [128.448, 34.8800], [128.4323, 34.8766], P.wonmun]],
    },
    markers: {
      'tongyeong-town': [P.tongyeong, 'anchor', N, 'tongyeong-harbour'], 'jangpyeong-landing': [P.jangpyeong, 'flag', S],
      'wonmun-pass': [P.wonmun, 'shield', N], 'geoje-island': [P.geoje, 'map-pin', S],
    } },
  'komam-ri': { nnn: '040',
    routes: ['6th-division-1950-sibidang'],
    lines: {
      // from the road junction along the Masan road, then up to the southern spurs, where the fight was
      '6th-division-1950-sibidang': ['The northern 6th Division attacks Sibidang mountain from Jungam-ri, 17–22 August 1950',
        [P.jungamRi, [128.349, 35.270], [128.359, 35.2735], [128.367, 35.279]]],
    },
    markers: {
      'komam-ri-village': [P.komamRi, 'house', S], 'sibidang-mountain-august': [P.sibidang, 'mountain', S],
      'masan-road': [P.masanRoad, 'train-front', S], 'masan-august': [P.masan, 'anchor', S],
    } },
  'battle-mountain': { nnn: '050',
    routes: ['6th-division-1950-battle-mountain', '24th-infantry-1950-battle-mountain'],
    lines: {
      // up the long ridge that climbs from the mines to the top, by its knob of 557 m
      '6th-division-1950-battle-mountain': ['The northern 6th Division climbs from Dundeok to Battle Mountain, from 18 August 1950',
        [P.dundeok, [128.3765, 35.2025], [128.3835, 35.2030], P.battle]],
      // out of the valley by the village of Pasu, then up the eastern slope
      '24th-infantry-1950-battle-mountain': ['The American 24th Infantry climbs from Haman to Battle Mountain, August 1950',
        [P.haman, [128.414, 35.2285], [128.4012, 35.2225], [128.396, 35.2140], P.battle]],
    },
    markers: {
      'battle-mountain-peak': [P.battle, 'mountain', S], 'pil-peak': [P.pil, 'mountain', S], 'haman-valley': [P.haman, 'house', S],
      dundeok: [P.dundeok, 'pickaxe', N],
    } },
  'bowling-alley': { nnn: '060', // 070, 080 and 090 are the phase pages
    routes: ['27th-infantry-1950-soi-ri'],
    lines: {
      // up the valley road to just north of Soi-ri
      '27th-infantry-1950-soi-ri': ['The American 27th Infantry moves up the road from Dabu-dong to Soi-ri, 18 August 1950',
        [P.dabuDong, [128.529, 36.054], [128.536, 36.058], [128.5375, 36.066], [128.539, 36.073]]],
    },
    markers: {
      'bowling-alley-valley': [P.valley, 'map-pin', US, 'bowling-alley-valley-1950'], sinjumak: [P.sinjumak, 'flag', N],
      'cheonpyeong-fork': [P.fork, 'signpost', N], 'soi-ri': [P.soiRi, 'shield', S], 'dabu-dong-start': [P.dabuDong, 'house', S],
    } },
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
const cap = s => s[0].toUpperCase() + s.slice(1);
const marker = (id, m, [lnglat, icon, color, image]) =>
  `${id}:\n  lnglat: [${lnglat.join(', ')}]\n  icon: ${icon}\n  color: ${color}\n` + (image ? `  image: ${image}\n` : '') +
  `  label: ${q(cap(m.name))}\n` + (m.note ? `  note: ${q(m.note)}\n` : '') + (m.rank ? `  rank: ${m.rank}\n` : '');
const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "The Battles of August"\n');
for (const p of plan) {
  const d = pages[p.id], dir = `${SEC}/${d.nnn}-${p.id}`, file = `${dir}/page.yaml`;
  fs.mkdirSync(`${dir}/routes`, { recursive: true });
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  fs.writeFileSync(file, HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: ${list(maps[p.id].bbox)}\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(d.routes)}\nmarkers: ${list(p.markers)}\n` +
    (battles[p.id] ? `battle: ${battles[p.id]}\n` : '') +
    (kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('')));
  fs.writeFileSync(`${dir}/markers.yaml`, HEAD + p.markers.map(m => marker(m, maps[p.id].markers[m], d.markers[m])).join(''));
  for (const [id, [name, coordinates, extra = {}]] of Object.entries(d.lines)) {
    const color = maps[p.id].routes.find(r => r.id === id).family;
    fs.writeFileSync(`${dir}/routes/${id}.geojson`, JSON.stringify({ type: 'Feature',
      properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } }) + '\n');
  }
}
console.log('section 020: wrote', plan.length, 'pages');
