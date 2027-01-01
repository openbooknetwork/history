// Writes the page files, routes and markers of section 040, daegu-and-yeongcheon. Run from the repo root:
//   node content/korea-pusan-perimeter/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is .plan/040-daegu-and-yeongcheon/{pages,map,text}.yaml. Titles, dates, frames, zones, sources, labels
// and notes are read from it; the places, the lines, the icons and the colours are set here. It takes the zones of
// .plan/zone-patches.yaml and the stages of .plan/stages.yaml where they are written.
//
// A marker that two pages show stands in shared/markers.yaml, between the two lines SHARED_FROM and SHARED_TO: the
// rest of that file belongs to the other sections and stays as it is.
//
// Every route is a reconstruction, for the reason map.yaml gives under `why`; the comment over each says what the
// line follows. The hills with a number alone have no name on a map of today. Each is set on the peak that fits both its
// height in metres and Appleman's distances, read from the public elevation tiles (Terrarium, zoom 13).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const yaml = createRequire(path.resolve('package.json'))('js-yaml');

const STORY = 'content/korea-pusan-perimeter';
const PLAN = `${STORY}/.plan/040-daegu-and-yeongcheon`;
const SEC = `${STORY}/pages/040-daegu-and-yeongcheon`;
const HEAD = `# Written by ${STORY}/.plans/pages040.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) ?? {} : {};

const P = {
  // the towns, as zones.mjs has them; Busan at its port
  daegu: [128.597, 35.876], waegwan: [128.4005, 35.992], yongpo: [128.400, 35.760], dabuDong: [128.523, 36.045],
  yeongcheon: [128.939, 35.973], sinnyeong: [128.785, 36.045], uiseong: [128.7016, 36.3439], pohang: [129.367, 36.035],
  gyeongju: [129.225, 35.856], yeongsan: [128.523, 35.447], masan: [128.568, 35.197], busan: [129.04, 35.115],
  inchon: [126.618, 37.474],
  // the named mountains
  yuhak: [128.5041, 36.0658], bohyeon: [128.977, 36.165], gasan: [128.5826, 36.0376], palgong: [128.695, 36.0163],
  // Hill 518: the peak of Suam mountain, five miles north-east of Waegwan
  hill518: [128.4403, 36.0582], hill303: [128.4115, 36.0124],
  // Hill 464: a peak of about 470 m across the road from Hill 518, with one of about 380 m half a mile south of it, as
  // Appleman has Hill 380
  hill464: [128.456, 36.0283],
  // Hill 448: a spur of about 450 m, two miles north of Dabu-dong and just west of the valley road
  hill448: [128.527, 36.074],
  // Hill 755: a peak of 749 m at the southern end of the summit of Gasan
  hill755: [128.603, 36.026],
  // Hill 570: a peak of 565 m, two miles south-west of Gasan
  hill570: [128.5662, 36.0118],
  // Hill 314: the southern knob, of about 313 m, of a ridge a mile long, about two miles south-east of Hill 570
  hill314: [128.5835, 35.9915],
  // Hill 660: a peak of 652 m, the next to the east of Hill 314
  hill660: [128.603, 35.9893],
};

const S = 'south-korea', N = 'north-korea', US = 'usa';
// `routes` groups the routes travelled at the same time: they are one leg.
const pages = {
  'hill-518': { nnn: '010',
    routes: ['7th-cavalry-1950-hill-518', 'northern-3rd-division-1950-hill-464', ['7th-cavalry-1950-back-to-daegu', '5th-cavalry-1950-below-waegwan']],
    lines: {
      // up the south-eastern side from the high ground across the road; it ends just below the crest
      '7th-cavalry-1950-hill-518': ['The American 7th Cavalry attacks Hill 518, 2 September 1950',
        [[128.462, 36.041], [128.455, 36.049], [128.449, 36.053], [128.4425, 36.0565]]],
      // down the south-western slope, through the gap west of the battalion on the southern one, east along the valley of
      // the Dabu-dong road, south up the side valley east of Hill 464, then west onto the hill: Appleman has the force
      // turn west to occupy it
      'northern-3rd-division-1950-hill-464': ['The northern 3rd Division passes round to Hill 464, night of 4 September 1950',
        [[128.438, 36.055], [128.4395, 36.047], [128.446, 36.0425], [128.452, 36.0425], [128.457, 36.0435], [128.459, 36.0365],
          [128.4635, 36.0325], [128.4625, 36.0295], P.hill464]],
      // west down the valley of the Dabu-dong road to Waegwan, then by the main road and railway down to the Geumho;
      // it ends short of the city
      '7th-cavalry-1950-back-to-daegu': ['The American 7th Cavalry draws back towards Daegu, 5–7 September 1950',
        [[128.450, 36.047], [128.441, 36.038], [128.434, 36.028], [128.429, 36.016], [128.422, 36.004], P.waegwan,
          [128.412, 35.982], [128.425, 35.972], [128.445, 35.960], [128.475, 35.945], [128.505, 35.925], [128.535, 35.905], [128.555, 35.895]]],
      // the hill, the town and a few kilometres of the main road; beside the 7th Cavalry's line where both take it
      '5th-cavalry-1950-below-waegwan': ['The American 5th Cavalry draws back below Waegwan, 6–8 September 1950',
        [P.hill303, [128.406, 36.002], P.waegwan, [128.412, 35.982], [128.425, 35.972], [128.434, 35.9665]], { offset: 5 }],
    },
    markers: {
      'hill-518': [P.hill518, 'mountain', N], 'waegwan-september': [P.waegwan, 'house', S],
      'hill-303': [P.hill303, 'mountain', N], 'hill-464': [P.hill464, 'mountain', S],
      'yongpo-british': [P.yongpo, 'flag', 'britain'],
    } },
  'walls-of-gasan': { nnn: '020',
    routes: [['northern-13th-division-1950-hill-448', 'northern-1st-division-1950-gasan'], '8th-engineers-1950-hill-755', 'southern-1st-division-1950-gasan'],
    lines: {
      // from Cheonpyeong in the valley up to the hill on its western side, and down the slope to the village
      'northern-13th-division-1950-hill-448': ['The northern 13th Division takes Hill 448 and Dabu-dong, 2–3 September 1950',
        [[128.5355, 36.093], [128.534, 36.083], P.hill448, [128.529, 36.060], P.dabuDong]],
      // the ridge that runs north from Gasan, then the high crest by Hanti pass to Palgong mountain
      'northern-1st-division-1950-gasan': ['The northern 1st Division takes Gasan and goes on to Palgong mountain, 3–10 September 1950',
        [[128.6005, 36.1038], [128.598, 36.0745], [128.588, 36.064], [128.584, 36.052], P.gasan, [128.5945, 36.030], [128.610, 36.0265],
          [128.6236, 36.0234], [128.638, 36.0095], [128.6553, 36.0097], [128.668, 36.0143], P.palgong], { offset: 4 }],
      // the spur that climbs from the south to Hill 755
      '8th-engineers-1950-hill-755': ['American engineers climb to Hill 755, 4 September 1950',
        [[128.600, 36.007], [128.6015, 36.017], P.hill755]],
      // the same crest the other way, beside the northern line
      'southern-1st-division-1950-gasan': ['The southern 1st Division fights its way to Hill 755, 12–14 September 1950',
        [P.palgong, [128.668, 36.0143], [128.6553, 36.0097], [128.638, 36.0095], [128.6236, 36.0234], [128.610, 36.0265], P.hill755], { offset: 4 }],
    },
    markers: {
      'hill-448': [P.hill448, 'mountain', N], 'hill-755': [P.hill755, 'mountain', N], palgongsan: [P.palgong, 'mountain', S],
    } },
  yeongcheon: { nnn: '030', // 040, 050 and 060 are the phase pages
    routes: [['northern-15th-division-1950-to-yeongcheon', 'northern-8th-division-1950-sinnyeong']],
    lines: {
      // north behind the front by Gunwi to Uiseong, then south-east through the mountains; no source gives the roads
      'northern-15th-division-1950-to-yeongcheon': ['The northern 15th Division moves from Yuhak mountain to Bohyeon mountain, from about 20 August 1950',
        [P.yuhak, [128.515, 36.13], [128.545, 36.20], [128.573, 36.243], [128.64, 36.30], P.uiseong, [128.80, 36.345], [128.90, 36.30], [128.955, 36.23], P.bohyeon]],
      // down the valley of the Andong road from 20 to about 14 air miles from Yeongcheon. Hwajong-dong stands where
      // Appleman has it, just above the narrows between Hwa mountain on the east and the lesser peaks on the west
      'northern-8th-division-1950-sinnyeong': ['The northern 8th Division attacks towards Sinnyeong, 2–12 September 1950',
        [[128.728, 36.20], [128.732, 36.176], [128.740, 36.155], [128.753, 36.126]]],
    },
    markers: {
      yeongcheon: [P.yeongcheon, 'landmark', S, 'yeongcheon-1950'],
      'pohang-early-september': [P.pohang, 'anchor', S], 'gyeongju-mid-september': [P.gyeongju, 'landmark', S], sinnyeong: [P.sinnyeong, 'shield', S], 'bohyeon-mountain': [P.bohyeon, 'mountain', N],
    } },
  'hill-314': { nnn: '070',
    routes: ['7th-cavalry-1950-hill-314'],
    lines: {
      // from the southern foot up the ridge that runs north
      '7th-cavalry-1950-hill-314': ['The American 7th Cavalry storms Hill 314, 12 September 1950',
        [[128.584, 35.973], [128.583, 35.981], P.hill314]],
    },
    markers: { 'hill-314': [P.hill314, 'mountain', N], 'hill-570': [P.hill570, 'mountain', N], 'hill-660': [P.hill660, 'mountain', S] } },
  'the-line-still-stands': { nnn: '080', routes: [], lines: {},
    markers: {
      inchon: [P.inchon, 'ship', S, 'inchon-sea-wall-1950'], 'busan-september': [P.busan, 'anchor', S],
      'masan-mid-september': [P.masan, 'shield', S], 'yeongsan-mid-september': [P.yeongsan, 'shield', S],
      'pohang-mid-september': [P.pohang, 'anchor', N],
    } },
};
// The markers of two pages and more, with a label and no note. Pohang has two markers, each on its own page: it is
// southern on 3 September and northern on the 15th.
const shared = {
  'daegu-september': [P.daegu, 'landmark', S], 'dabu-dong': [P.dabuDong, 'house', N], gasan: [P.gasan, 'castle', N],
};

// Notes of the plan that name no side: the note here says who. The plan's note on Bohyeon mountain tells what the
// next page tells, so the note here keeps to the eve of the battle.
const NOTES = {
  'hill-518': 'The American 7th Cavalry attacks and fails, 2–4 September',
  'hill-303': 'The Americans take it on 4 September, leave on 6 September',
  'hill-314': 'The American 7th Cavalry storms the ridge on 12 September',
  'bohyeon-mountain': 'The southern line north of Yeongcheon runs here',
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
const planned = id => {
  const all = Object.values(maps).map(m => m.markers?.[id]).filter(Boolean);
  if (!all.length) throw new Error('no marker ' + id + ' in map.yaml');
  return { name: all[0].name, note: NOTES[id] ?? all[0].note, rank: all.map(m => m.rank).find(Boolean) };
};
const marker = (id, [lnglat, icon, color, image]) => {
  const m = planned(id);
  return `${id}:\n  lnglat: [${lnglat.join(', ')}]\n  icon: ${icon}\n` + (color ? `  color: ${color}\n` : '') +
    (image ? `  image: ${image}\n` : '') + `  label: ${q(m.name)}\n` + (m.note ? `  note: ${q(m.note)}\n` : '') + (m.rank ? `  rank: ${m.rank}\n` : '');
};
const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "Daegu and Yeongcheon"\n');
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
  for (const [id, [name, coordinates, extra = {}]] of Object.entries(d.lines)) {
    const color = maps[p.id].routes.find(r => r.id === id).family;
    fs.mkdirSync(`${dir}/routes`, { recursive: true });
    fs.writeFileSync(`${dir}/routes/${id}.geojson`, JSON.stringify({ type: 'Feature',
      properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } }) + '\n');
  }
}

const SHARED_FROM = '# section 040: written by .plans/pages040.mjs, never by hand\n', SHARED_TO = '# section 040: the end\n';
const sharedFile = `${STORY}/shared/markers.yaml`;
const block = SHARED_FROM + Object.entries(shared).map(([id, m]) => marker(id, m)).join('') + SHARED_TO;
const old = fs.existsSync(sharedFile) ? fs.readFileSync(sharedFile, 'utf8') : '';
const from = old.indexOf(SHARED_FROM), to = old.indexOf(SHARED_TO);
fs.writeFileSync(sharedFile, from < 0 ? (old && !old.endsWith('\n') ? old + '\n' : old) + block : old.slice(0, from) + block + old.slice(to + SHARED_TO.length));
console.log('section 040: wrote', plan.length, 'pages');
