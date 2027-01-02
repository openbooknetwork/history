// Writes the page files, routes and markers of section 030, back-over-the-parallel. Run from the repo root:
//   node content/korea-war-of-movement-1951/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is .plan/030-back-over-the-parallel/{pages,map,text}.yaml. Titles, dates, frames, zones, sources,
// labels, notes, ranks and images are read from it; the places, the lines and the icons are set here. It takes the
// zones of .plan/zone-patches.yaml and the stages of .plan/stages.yaml where they are written.
//
// The sources give the stations of a route and seldom its road. Between two stations a line follows the main roads and
// the rivers of today that join them (OpenStreetMap, 1 January 2027), without the motorways and thinned, unless the
// comment over it says otherwise. What is inferred is in map.yaml under `why`.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const yaml = createRequire(path.resolve('package.json'))('js-yaml');

const STORY = 'content/korea-war-of-movement-1951';
const PLAN = `${STORY}/.plan/030-back-over-the-parallel`;
const SEC = `${STORY}/pages/030-back-over-the-parallel`;
const HEAD = `# Written by ${STORY}/.plans/pages030.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) ?? {} : {});
const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`), stages = load(`${STORY}/.plan/stages.yaml`);

const P = {
  // towns by OpenStreetMap, as zones.mjs has them. Cheorwon and Gimhwa are the old towns of 1951, and not those
  // built south of them after the war
  wonju: [127.9476, 37.3513], hoengseong: [127.9926, 37.4923], yeongwol: [128.466, 37.1873], pyeongchang: [128.3974, 37.3688],
  yangpyeong: [127.4886, 37.4914], hongcheon: [127.8843, 37.6894], chuncheon: [127.7298, 37.8811], seoul: [126.980, 37.570],
  pyongyang: [125.750, 39.030], munsan: [126.7845, 37.8585], uijeongbu: [127.046, 37.738], kapyong: [127.5166, 37.8253],
  jumunjin: [128.8314, 37.8954], yangyang: [128.6241, 38.0806], yeoju: [127.637, 37.2983], yeongpyeong: [127.2223, 38.0284],
  cheorwon: [127.2015, 38.2489], gimhwa: [127.4488, 38.2821], pyonggang: [127.2916, 38.4144], hwacheon: [127.7074, 38.1042],
  sinuiju: [124.3978, 40.0941],
  // the building of MacArthur's headquarters, the Dai-ichi building by the palace moat (OpenStreetMap)
  tokyo: [139.761, 35.6758],
  dam: [127.7789, 38.1172],         // the coordinates of its Wikipedia article
  hanMouth: [127.311, 37.525],      // where the Bukhan runs into the Han
  imjin: [126.838, 37.955],         // on the south bank, on the reach below Gorangpo
  reservoir: [127.843, 38.112],     // on the water, in the middle of the lake
  yuchon: [127.7885, 38.0537],      // Yuchon-ri, at the south-western tip of the reservoir
};

const pages = {
  'operation-killer': { nnn: '010',
    legs: [['us-marines-1951-hoengseong', 'us-7th-division-1951-pyeongchang']],
    lines: {
      // up Route 29, the road of today
      'us-marines-1951-hoengseong': ['US Marines attack from Wonju to Hoengseong, 21 February – 2 March 1951',
        [P.wonju, [127.9473, 37.3693], [127.9486, 37.3884], [127.9619, 37.4141], [127.9649, 37.4254], [127.9782, 37.4376], [127.9783, 37.4591], [127.974, 37.4653], [127.9865, 37.491], P.hoengseong]],
      // up Route 60, the road of today
      'us-7th-division-1951-pyeongchang': ['The US 7th Division attacks from Yeongwol toward Pyeongchang, February 1951',
        [P.yeongwol, [128.4575, 37.1946], [128.4388, 37.1982], [128.4313, 37.2141], [128.4172, 37.2123], [128.4233, 37.2337], [128.4295, 37.2403], [128.4293, 37.2637], [128.4192, 37.2709], [128.4126, 37.2847], [128.3985, 37.2895], [128.391, 37.3118], [128.376, 37.3224], [128.3733, 37.3374], [128.3884, 37.3498], [128.3868, 37.3658], P.pyeongchang]],
    },
    icons: { 'yangpyeong-arizona': [P.yangpyeong, 'flag'], 'hoengseong-march': [P.hoengseong, 'flag'], 'pyeongchang-february': [P.pyeongchang, 'flag'] } },

  'across-the-han': { nnn: '020',
    legs: [['us-25th-division-1951-bukhan', 'us-marines-1951-hongcheon', 'us-1st-cavalry-division-1951-chuncheon']],
    lines: {
      // from the south bank, over the Han at the mouth of the Bukhan and about five miles up that river
      'us-25th-division-1951-bukhan': ['The US 25th Division crosses the Han and goes up the Bukhan, March 1951',
        [[127.330, 37.505], P.hanMouth, [127.311, 37.544], [127.330, 37.572], [127.342, 37.593]]],
      // up Route 29 by Changbong-ri, the road of today
      'us-marines-1951-hongcheon': ['US Marines advance from Hoengseong to Hongcheon, 7–15 March 1951',
        [P.hoengseong, [127.9835, 37.491], [127.9749, 37.499], [127.9639, 37.4988], [127.9548, 37.5068], [127.9525, 37.5199], [127.9648, 37.5389], [127.9542, 37.5665], [127.9441, 37.5745], [127.8972, 37.581], [127.8999, 37.6019], [127.8909, 37.6508], [127.8723, 37.6769], P.hongcheon]],
      // from the river below the town of Hongcheon, north by the side roads to Route 29, and into Chuncheon from the south
      'us-1st-cavalry-division-1951-chuncheon': ['The US 1st Cavalry Division advances to Chuncheon, 14–21 March 1951',
        [[127.766, 37.680], [127.775, 37.692], [127.788, 37.708], [127.803, 37.719], [127.796, 37.727], [127.796, 37.754], [127.775, 37.758], [127.764, 37.769], [127.757, 37.787], [127.772, 37.793], [127.774, 37.803], [127.757, 37.818], [127.759, 37.844], [127.730, 37.869], P.chuncheon]],
    },
    icons: { 'han-crossing-march': [P.hanMouth, 'waves'], 'hongcheon-march': [P.hongcheon, 'house'], 'chuncheon-march': [P.chuncheon, 'flag'] } },

  'seoul-retaken': { nnn: '030',
    lines: {
      // down the main road by Sinanju to Pyongyang, and south by Sariwon to the hills above the parallel between the
      // Yesong and the Imjin
      'chinese-xix-army-group-1951-sinuiju': ['The Chinese XIX Army Group marches from Sinuiju to the front, February–March 1951',
        [P.sinuiju, [124.453, 40.064], [124.506, 40.043], [124.517, 40.003], [124.570, 39.953], [124.615, 39.893], [124.702, 39.856], [124.882, 39.845], [124.938, 39.768], [124.987, 39.729], [125.041, 39.678], [125.193, 39.695], [125.291, 39.674], [125.452, 39.698], [125.580, 39.703], [125.595, 39.655], [125.622, 39.593], [125.620, 39.494], [125.686, 39.375], [125.689, 39.284], [125.707, 39.198], [125.731, 39.152],
          P.pyongyang, [125.719, 38.974], [125.681, 38.792], [125.731, 38.566], [125.853, 38.494], [126.079, 38.466], [126.212, 38.394], [126.338, 38.327], [126.467, 38.158], [126.550, 38.100]]],
      // over the Han from Yeongdeungpo to the capitol; only the river and the city are the source's
      'south-korean-1st-division-1951-seoul': ['South Korean patrols cross the Han into Seoul, 14 March 1951',
        [[126.945, 37.510], [126.962, 37.535], P.seoul]],
    },
    icons: { 'seoul-march': [P.seoul, 'flag'], 'sinuiju-march': [P.sinuiju, 'tent'] } },

  'the-drop-at-munsan': { nnn: '040',
    legs: [['task-force-growdon-1951-munsan', 'us-3rd-division-1951-uijeongbu'], 'us-187th-airborne-1951-uijeongbu'],
    lines: {
      // up Route 1 by Goyang and Bongilcheon, the road of today
      'task-force-growdon-1951-munsan': ['Task Force Growdon drives from Seoul to Munsan, 23 March 1951',
        [P.seoul, [126.958, 37.581], [126.936, 37.601], [126.9116, 37.6137], [126.920, 37.6269], [126.9155, 37.6424], [126.8989, 37.6502], [126.8859, 37.6736], [126.9006, 37.6852], [126.9027, 37.7068], [126.9009, 37.7175], [126.8894, 37.731], [126.8662, 37.7484], [126.8474, 37.7423], [126.8376, 37.7303], [126.8115, 37.7423], [126.7962, 37.7582], [126.7883, 37.781], [126.7938, 37.8066], [126.790, 37.845], P.munsan]],
      // by Uijeongbu and up Route 33, to the heights about ten miles north of that town
      'us-3rd-division-1951-uijeongbu': ['The US 3rd Division advances by Uijeongbu up Route 33, 23–28 March 1951',
        [P.seoul, [127.002, 37.587], [127.018, 37.593], [127.064, 37.633], [127.056, 37.641], [127.052, 37.679], [127.046, 37.700], [127.034, 37.731], P.uijeongbu, [127.043, 37.758], [127.046, 37.818], [127.0555, 37.838], [127.054, 37.8557], [127.0607, 37.8679], [127.0561, 37.8806]]],
      // east over the hills by the side roads of today, to the west side of Route 33
      'us-187th-airborne-1951-uijeongbu': ['The US 187th Airborne Regiment marches east to Route 33, 24–28 March 1951',
        [P.munsan, [126.7947, 37.8577], [126.8124, 37.8689], [126.830, 37.8604], [126.860, 37.8496], [126.8917, 37.8454], [126.9041, 37.8506], [126.9178, 37.8466], [126.9289, 37.8512], [126.9613, 37.8541], [126.9909, 37.8717], [127.0215, 37.8694], [127.040, 37.881]]],
    },
    icons: { 'munsan-march': [P.munsan, 'plane'], 'uijeongbu-march': [P.uijeongbu, 'mountain'] } },

  'to-line-kansas': { nnn: '050',
    legs: [['us-25th-division-1951-hantan', 'british-27th-brigade-1951-kapyong', 'us-1st-cavalry-division-1951-hwacheon-reservoir', 'south-korean-i-corps-1951-yangyang']],
    lines: {
      // by Route 3 to below Pocheon, and from there on the west side of that road, over the Yeongpyeong to the heights
      // between it and the Hantan
      'us-25th-division-1951-hantan': ['The US 25th Division attacks to the heights over the Hantan, 3–5 April 1951',
        [P.uijeongbu, [127.070, 37.737], [127.086, 37.730], [127.109, 37.749], [127.123, 37.747], [127.120, 37.772], [127.138, 37.811], [127.158, 37.826], [127.164, 37.843], [127.168, 37.900], [127.172, 37.960], [127.166, 38.005], [127.163, 38.040]]],
      // up the Kapyong, and from its head over the mountains to the line
      'british-27th-brigade-1951-kapyong': ['The British 27th Brigade goes up the Kapyong to Line Kansas, April 1951',
        [P.kapyong, [127.514, 37.839], [127.508, 37.850], [127.513, 37.856], [127.531, 37.860], [127.526, 37.875], [127.546, 37.875], [127.551, 37.880], [127.521, 37.900], [127.505, 37.896], [127.498, 37.915], [127.495, 37.930], [127.481, 37.949], [127.471, 37.964], [127.446, 37.966], [127.424, 37.969], [127.412, 38.000], [127.405, 38.035]]],
      // north through the hills east of the Bukhan to the south-western tip of the reservoir, as the 7th and 8th Cavalry
      // Regiments went. Mossman calls that ground virtually roadless, so the line follows no road: only the side of the
      // river and the goal are the source's
      'us-1st-cavalry-division-1951-hwacheon-reservoir': ['The US 1st Cavalry Division advances to the Hwacheon reservoir, April 1951',
        [P.chuncheon, [127.732, 37.905], [127.738, 37.935], [127.746, 37.965], [127.757, 37.995], [127.771, 38.025], P.yuchon]],
      // up the coast road of today
      'south-korean-i-corps-1951-yangyang': ['The South Korean I Corps advances up the coast to Yangyang, April 1951',
        [P.jumunjin, [128.757, 37.967], [128.756, 37.981], [128.720, 38.022], [128.699, 38.037], [128.680, 38.036], [128.654, 38.046], [128.641, 38.068], P.yangyang]],
    },
    icons: { 'imjin-april': [P.imjin, 'waves'], 'hwacheon-reservoir-april': [P.reservoir, 'waves'], 'yangyang-april': [P.yangyang, 'flag'] } },

  'the-hwacheon-dam': { nnn: '060',
    lines: {
      // the road north along the reservoir and west through the valley, to the foot of the western ridge (Mossman)
      'us-7th-cavalry-1951-hwacheon-dam': ['The US 7th Cavalry attacks toward the Hwacheon dam, 9–11 April 1951',
        [P.yuchon, [127.7803, 38.0596], [127.7849, 38.0719], [127.778, 38.0817], [127.7835, 38.0874], [127.7815, 38.0895], [127.7821, 38.0956], [127.7719, 38.0956], [127.767, 38.094]]],
      // over the water from the south shore to the tip of the eastern ridge, a mile from the dam, and up it to half a
      // mile from the dam
      'us-rangers-1951-hwacheon-dam': ['American Rangers paddle over the Hwacheon reservoir, 11 April 1951',
        [[127.800, 38.097], [127.794, 38.103], [127.791, 38.1085], [127.787, 38.113]]],
    },
    icons: { 'hwacheon-dam-april': [P.dam, 'waves'], 'chuncheon-april': [P.chuncheon, 'unlink'] } },

  'macarthur-relieved': { nnn: '070',
    lines: {
      // no source gives the course of the flight: a shallow arc joins its two ends
      'ridgway-1951-tokyo': ['Matthew Ridgway flies from Korea to Tokyo, April 1951',
        [P.yeoju, [129.800, 37.350], [132.000, 37.250], [134.300, 36.980], [136.600, 36.550], [138.400, 36.100], P.tokyo]],
    },
    icons: { 'tokyo-april': [P.tokyo, 'radio'], 'yeoju-april': [P.yeoju, 'tent'] } },

  'toward-the-iron-triangle': { nnn: '080',
    legs: [['us-25th-division-1951-cheorwon', 'us-24th-division-1951-gimhwa'], 'us-marines-1951-hwacheon'],
    lines: {
      // from where the line of the page on Line Kansas ends, over the Hantan and north through the hills to Line Utah
      'us-25th-division-1951-cheorwon': ['The US 25th Division attacks over the Hantan toward Cheorwon, 11–20 April 1951',
        [[127.163, 38.040], [127.150, 38.058], [127.148, 38.100], [127.162, 38.145], [127.170, 38.185]]],
      // up Route 3, the road of today, to Line Utah
      'us-24th-division-1951-gimhwa': ['The US 24th Division attacks up Route 3 toward Gimhwa, 11–20 April 1951',
        [P.yeongpyeong, [127.259, 38.025], [127.274, 38.074], [127.266, 38.091], [127.291, 38.112], [127.307, 38.142], [127.319, 38.150], [127.320, 38.170], [127.338, 38.195]]],
      // up the Bukhan from Line Kansas to the town
      'us-marines-1951-hwacheon': ['The US 1st Marine Division advances up the Bukhan to Hwacheon, 21–22 April 1951',
        [[127.671, 38.050], [127.6819, 38.0671], [127.6842, 38.0881], [127.6906, 38.0968], P.hwacheon]],
    },
    icons: { 'cheorwon-april': [P.cheorwon, 'landmark'], 'gimhwa-april': [P.gimhwa, 'landmark'], 'pyonggang-april': [P.pyonggang, 'tent'] } },
};

// the plan's zones, then those the patches add, then each zone's stage in its place
const zonesOf = id => {
  const list = [...maps[id].zones], patch = patches[id];
  for (const z of (Array.isArray(patch) ? patch : patch?.zones) || []) {
    const zone = typeof z === 'string' ? z : z.id;
    if (!list.includes(zone)) list.push(zone);
  }
  return list.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) || z);
};
const list = a => '[' + a.map(x => (Array.isArray(x) ? list(x) : x)).join(', ') + ']';
const same = (a, b, what) => { if (a.join() !== b.join()) throw new Error(`${what}: the plan has ${a}, the script ${b}`); };

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Back over the Parallel"\n');
for (const p of plan.filter(x => !x.phase_of)) {
  const page = pages[p.id], map = maps[p.id], ids = Object.keys(page.lines);
  same(p.markers, Object.keys(page.icons), p.id);
  same(map.routes.map(r => r.id), ids, p.id);
  same((page.legs || ids).flat(), ids, `${p.id}, legs`);
  const dir = path.join(SEC, `${page.nnn}-${p.id}`);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: { from: ${p.when}, to: ${p.until} }\n` +
    `bbox: [${map.bbox.join(', ')}]\nzones: ${list(zonesOf(p.id))}\nroutes: ${list(page.legs || ids)}\nmarkers: ${list(p.markers)}\n`;
  if (p.battles?.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  if (p.id !== 'macarthur-relieved') y += 'map_sources:\n  - text: "Roads and rivers: © OpenStreetMap contributors, ODbL"\n    url: https://www.openstreetmap.org/copyright\n';
  fs.writeFileSync(file, y);
  let m = HEAD;
  for (const id of p.markers) {
    const [at, icon] = page.icons[id], own = map.markers[id];
    const image = (texts[p.id].images || []).find(i => i.on === `marker ${id}`);
    // the colour is the holder's; contested ground and ground outside Korea have none
    m += `${id}:\n  lnglat: [${at.join(', ')}]\n  icon: ${icon}\n` +
      (['contested', 'none'].includes(own.holder) ? '' : `  color: ${own.holder}\n`) +
      (image ? `  image: ${image.name}\n` : '') + `  label: ${q(own.name[0].toUpperCase() + own.name.slice(1))}\n` +
      (own.note ? `  note: ${q(own.note)}\n` : '') + (own.rank ? `  rank: ${own.rank}\n` : '');
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, [name, coordinates]] of Object.entries(page.lines)) {
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id, name, style: 'solid', arrows: true, color: map.routes.find(r => r.id === id).family },
      geometry: { type: 'LineString', coordinates } }) + '\n');
  }
}
console.log('section 030: wrote', Object.keys(pages).length, 'pages');
