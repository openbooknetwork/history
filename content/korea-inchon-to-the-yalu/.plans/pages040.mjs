// Writes the page files, routes and markers of section 040, to-pyongyang. Run from the repo root:
//   node content/korea-inchon-to-the-yalu/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The titles, dates, frames, zones, route lists, marker names, notes and sources are read from the plan,
// content/korea-inchon-to-the-yalu/.plan/040-to-pyongyang/{pages,map,text}.yaml, and the stages of the zones from
// .plan/stages.yaml. Here stand the coordinates, the icons and the lines.
//
// Where the places come from. The towns are those of OpenStreetMap, as in zones.mjs. Opa-ri, Hills 163 and 281, the two
// drop zones and the roadblocks south of Sukchon are read from the army's grid of 1950, as Pittman gives them: UTM zone
// 51, Bessel ellipsoid, Tokyo datum, with a 7 before the three figures east and 43 before the three north. So read,
// his Yongyu (244531) falls 250 m from the town of today. No road is fetched: between the stations each line is an
// estimate of the road.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-inchon-to-the-yalu';
const PLAN = `${STORY}/.plan/040-to-pyongyang`;
const SEC = `${STORY}/pages/040-to-pyongyang`;
const HEAD = `# Written by ${STORY}/.plans/pages040.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const read = f => yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA });
const readIf = f => (fs.existsSync(f) ? read(f) : null) ?? {};

const planPages = read(`${PLAN}/pages.yaml`);
const planMap = read(`${PLAN}/map.yaml`);
const planText = read(`${PLAN}/text.yaml`).pages ?? read(`${PLAN}/text.yaml`);
const patches = readIf(`${STORY}/.plan/zone-patches.yaml`);
const stages = readIf(`${STORY}/.plan/stages.yaml`);

const P = {
  seoul: [126.985, 37.566], northeastSeoul: [127.022, 37.604], uijeongbu: [127.0459, 37.7387], gimpo: [126.7942, 37.559],
  chuncheon: [127.7302, 37.8814], hwacheon: [127.7074, 38.1042], wonju: [127.945, 37.345], yangyang: [128.620, 38.080],
  tongchon: [127.9058, 38.9045], kojo: [127.8907, 38.954],  // the Tongchon of 1950 lies south of Kojo: see zones.mjs
  wonsan: [127.4284, 39.1726], wonsanAirfield: [127.486, 39.167], wonsanSouthEdge: [127.440, 39.150],
  kaesong: [126.5528, 37.9717], kumchon: [126.476, 38.163], hanpoRi: [126.4578, 38.2252], paekchon: [126.302, 37.988],
  // no source places the bridge: on the Yesong where the road and the railway from Kaesong to Paekchon meet it
  yesongBridge: [126.388, 37.970],
  sinchon: [125.4893, 38.3481], geumjeongMine: [126.765, 37.690], namyangju: [127.1976, 37.7228], haeju: [125.7277, 38.0343],
  namchonjom: [126.432, 38.345], sohung: [126.2244, 38.4968], sariwon: [125.7638, 38.5043], hwangju: [125.7606, 38.6945],
  hukkyoRi: [125.7957, 38.8012], pyongyang: [125.7366, 39.005], sibyonNi: [126.6926, 38.3114], singye: [126.531, 38.5064],
  suan: [126.354, 38.7731], hamhung: [127.546, 39.9115], hungnam: [127.636, 39.8428],
  kojoDong: [125.850, 38.955],            // six miles from the city on the road from Suan (Appleman)
  sukchon: [125.6184, 39.4114], sunchon: [125.9372, 39.4226], sinuiju: [124.398, 40.094], manpojin: [126.2877, 41.1547],
  dandong: [124.3822, 40.1238], jian: [126.1831, 41.1241],
  myongucham: [125.870, 39.470],          // five air miles north-west of Sunchon (Appleman)
  dropSukchon: [125.6368, 39.403],        // Pittman, 272641
  dropSunchon: [125.9097, 39.4037],       // Pittman, 507649, two miles south-west of the town
  yongyu: [125.6036, 39.3054],
  opaRi: [125.640, 39.329],               // Pittman, 277559
  hill163: [125.602, 39.312],             // Pittman, 245539
  hill281: [125.621, 39.333],             // Pittman, 261563
  commandPost: [125.614, 39.336],         // the road below Hill 287, Pittman, 260564
  appleOrchard: [125.606, 39.3175],       // on the road between Hill 163 and the command post: no distance is given
};

const SK = 'south-korea', NK = 'north-korea', US = 'usa';
// Each route: its name, its family, its line, and where it has one its offset from a line it shares a road with.
const routes = {
  // --- Wonsan
  // the coast road by Sokcho, Kansong and Kosong, just inside the shore of the map
  'south-korean-3rd-division-1950-wonsan': ['The South Korean 3rd Division goes up the coast to Wonsan, 2–10 October 1950', SK,
    [P.yangyang, [128.560, 38.200], [128.445, 38.380], [128.340, 38.520], [128.270, 38.660], [128.160, 38.750], [128.020, 38.830],
      P.tongchon, P.kojo, [127.780, 38.975], [127.640, 39.020], [127.520, 39.050], [127.465, 39.115], P.wonsan]],
  // the last stretch alone, down from the pass north of Hoeyang
  'south-korean-capital-division-1950-wonsan': ['The South Korean Capital Division comes by the road from the Iron Triangle to Wonsan, 9–10 October 1950', SK,
    [[127.575, 38.740], [127.540, 38.840], [127.505, 38.940], [127.475, 39.040], [127.440, 39.110], P.wonsan]],
  // the valley of the Bukhan
  'south-korean-6th-division-1950-hwacheon': ['The South Korean 6th Division goes from Chuncheon to Hwacheon, 6–8 October 1950', SK,
    [P.chuncheon, [127.690, 37.940], [127.665, 38.000], [127.680, 38.055], P.hwacheon]],
  // --- the Kumchon Pocket: the marines' last march alone, and nothing of how the battle goes
  '7th-marines-1950-uijeongbu': ['The American 7th Marines go from Seoul to Uijeongbu, 1–3 October 1950', US,
    [P.seoul, P.northeastSeoul, [127.040, 37.670], P.uijeongbu]],
  // --- Pyongyang
  // by the highway to Sohung, then the secondary road north and west through the hills, east of Sariwon
  '7th-cavalry-1950-hukkyo-ri': ['The American 7th Cavalry goes by Namchonjom and Hwangju to Hukkyo-ri, 15–18 October 1950', US,
    [P.hanpoRi, P.namchonjom, [126.330, 38.430], P.sohung, [126.150, 38.590], [126.020, 38.660], [125.880, 38.690], P.hwangju, P.hukkyoRi]],
  // the main highway; the last point is the south bank by the highway bridge
  '5th-cavalry-1950-pyongyang': ['The American 5th Cavalry goes from Hwangju to Pyongyang, 19 October 1950', US,
    [P.hwangju, P.hukkyoRi, [125.800, 38.870], [125.770, 38.950], [125.745, 38.995]], 4],
  '27th-brigade-1950-sariwon': ['The 27th British Commonwealth Brigade goes up the main road to Sariwon, 16–17 October 1950', 'britain',
    [P.namchonjom, [126.330, 38.430], P.sohung, [126.050, 38.480], [125.890, 38.490], P.sariwon], 4],
  // by Singye, Suan and Sangwon; it ends south of the Taedong
  'south-korean-1st-division-1950-pyongyang': ['The South Korean 1st Division goes from Sibyon-ni by Suan to Pyongyang, 13–19 October 1950', SK,
    [P.sibyonNi, [126.600, 38.410], P.singye, [126.430, 38.640], P.suan, [126.230, 38.820], [126.080, 38.850], [125.950, 38.900], P.kojoDong, [125.775, 39.000]]],
  // the coast road by Munchon, Kowon, Yonghung and Chongpyong
  'south-korean-capital-division-1950-hamhung': ['The South Korean Capital Division goes up the coast from Wonsan to Hamhung and Hungnam, to 17 October 1950', SK,
    [P.wonsan, [127.3547, 39.2343], [127.244, 39.440], [127.250, 39.541], [127.320, 39.680], [127.4056, 39.7278], [127.470, 39.830], P.hamhung, P.hungnam]],
  // --- the drop. Flights: over the mouth of the Han, clear of the capes of Hwanghae, north, and east at 13.55
  '187th-airborne-1950-sukchon': ['The American 187th Airborne Regiment flies from Gimpo to the drop zone at Sukchon, 20 October 1950', US,
    [P.gimpo, [126.400, 37.720], [125.900, 37.560], [125.000, 37.600], [124.520, 37.850], [124.480, 38.300], [124.750, 38.900], [125.050, 39.300], [125.250, 39.390], P.dropSukchon]],
  '187th-airborne-1950-sunchon': ['The American 187th Airborne Regiment flies from Gimpo to the drop zone at Sunchon, 20 October 1950', US,
    [P.gimpo, [126.400, 37.700], [125.900, 37.520], [124.970, 37.550], [124.440, 37.820], [124.400, 38.320], [124.680, 38.920], [125.000, 39.240], [125.300, 39.330], [125.620, 39.360], P.dropSunchon]],
  // the two crossings, bank to bank
  'chinese-39th-and-40th-armies-1950-sinuiju': ['The Chinese 39th and 40th Armies cross the Yalu from Dandong to Sinuiju, October 1950', 'china',
    [[124.365, 40.135], P.dandong, [124.392, 40.113], P.sinuiju]],
  'chinese-38th-and-42nd-armies-1950-manpojin': ["The Chinese 38th and 42nd Armies cross the Yalu from Ji'an to Manpojin, October 1950", 'china',
    [P.jian, [126.235, 41.135], P.manpojin]],
  // --- Yongyu
  // the roadblock on the railway is Pittman's 283625, and the railway goes down the valley to Opa-ri
  '187th-airborne-i-company-1950-opa-ri': ['I Company of the American 187th Airborne goes down the railway to Opa-ri and back to Hill 281, 21 October 1950', US,
    [[125.649, 39.388], [125.650, 39.365], [125.648, 39.345], P.opaRi, [125.633, 39.334], P.hill281]],
  // the roadblock on the road is Pittman's 260610
  '187th-airborne-k-company-1950-yongyu': ['K Company of the American 187th Airborne goes down the road to Yongyu and back to Hill 163, 21 October 1950', US,
    [[125.622, 39.375], [125.617, 39.355], P.commandPost, [125.609, 39.325], [125.607, 39.314], P.yongyu, [125.601, 39.308], P.hill163]],
  // from the hills east of the town, by it and the roadblock at Hill 163 up the road to the command post
  '239th-regiment-1950-break-out': ['The North Korean 239th Regiment tries to break out to the north, 22 October 1950', NK,
    [[125.640, 39.300], [125.620, 39.301], P.yongyu, [125.607, 39.314], [125.609, 39.325], P.commandPost], 5],
  // the road by Sunan; the strip of the zone for 21 October follows the same points
  'argylls-1950-yongyu': ['The Argylls come up the Pyongyang road to Yongyu, 21–22 October 1950', 'britain',
    [[125.693, 39.172], [125.684, 39.195], [125.635, 39.235], [125.612, 39.256], [125.606, 39.280], P.yongyu]],
  'australian-battalion-1950-apple-orchard': ['The Australian battalion goes through Yongyu to the apple orchard, 22 October 1950', 'australia',
    [P.yongyu, [125.6065, 39.311], P.appleOrchard], -5],
};
// Columns that moved in the same days draw together and count as one leg of their colour.
const together = {
  'wonsan-taken': [['south-korean-3rd-division-1950-wonsan', 'south-korean-capital-division-1950-wonsan', 'south-korean-6th-division-1950-hwacheon']],
  'pyongyang-taken': [['south-korean-1st-division-1950-pyongyang', 'south-korean-capital-division-1950-hamhung']],
  'sukchon-and-sunchon': [['187th-airborne-1950-sukchon', '187th-airborne-1950-sunchon'],
    ['chinese-39th-and-40th-armies-1950-sinuiju', 'chinese-38th-and-42nd-armies-1950-manpojin']],
  'yongyu-apple-orchard': [['187th-airborne-i-company-1950-opa-ri', '187th-airborne-k-company-1950-yongyu']],
};

// Each marker: its place and its icon. Its label, note and holder are the plan's.
const markers = {
  'wonsan-october': [P.wonsan, 'anchor'], 'wonsan-airfield-october': [P.wonsanAirfield, 'plane'],
  'hwacheon-october': [P.hwacheon, 'flag'], 'wonju-october': [P.wonju, 'skull'],
  kumchon: [P.kumchon, 'shield'], 'kaesong-october': [P.kaesong, 'flag'], paekchon: [P.paekchon, 'shield'],
  'hanpo-ri': [P.hanpoRi, 'map-pin'], 'yesong-bridge': [P.yesongBridge, 'crosshair'], 'uijeongbu-october': [P.uijeongbu, 'flag'],
  sinchon: [P.sinchon, 'skull'], 'goyang-mine': [P.geumjeongMine, 'skull'], namyangju: [P.namyangju, 'skull'],
  'haeju-prison': [P.haeju, 'skull'], 'hamhung-prison': [P.hamhung, 'skull'], 'pyongyang-prison': [P.pyongyang, 'skull'],
  'pyongyang-october': [P.pyongyang, 'landmark'], sariwon: [P.sariwon, 'flag'], hwangju: [P.hwangju, 'flag'],
  'hamhung-october': [P.hamhung, 'flag'], 'hungnam-october': [P.hungnam, 'anchor'],
  sukchon: [P.sukchon, 'flag'], sunchon: [P.sunchon, 'flag'], 'sunchon-tunnel': [P.myongucham, 'skull'],
  'yalu-crossing-october': [P.sinuiju, 'waves'],
  yongyu: [P.yongyu, 'house'], 'opa-ri': [P.opaRi, 'train-front'], 'apple-orchard': [P.appleOrchard, 'trees'],
  'hill-163': [P.hill163, 'mountain'], 'hill-281': [P.hill281, 'mountain'],
};

const list = a => '[' + a.map(x => (Array.isArray(x) ? list(x) : x)).join(', ') + ']';
// The plan's zones, then those of zone-patches.yaml, then each zone swapped for the stage that names the page.
const zonesOf = id => {
  const out = [...planMap[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!out.includes(z)) out.push(z);
  return out.map(z => Object.entries(stages).find(([, s]) => s.zone === z && s.pages.includes(id))?.[0] ?? z);
};
const grouped = (id, ids) => {
  const out = [];
  for (const r of ids) {
    const g = (together[id] ?? []).find(x => x.includes(r));
    if (!g) out.push(r); else if (g[0] === r) out.push(g);
  }
  return out;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "To Pyongyang"\n');
let n = 0, count = 0;
for (const p of planPages) {
  n += 10;
  if (p.phase_of) continue;               // the battle implementor's: its number stays free
  const m = planMap[p.id], dir = path.join(SEC, `${String(n).padStart(3, '0')}-${p.id}`);
  const ids = m.routes.map(r => r.id);
  fs.mkdirSync(dir, { recursive: true });
  const when = p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when;
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${when}\nbbox: ${list(m.bbox)}\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(grouped(p.id, ids))}\nmarkers: ${list(p.markers)}\n`;
  if (p.battles?.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planText[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);

  const images = Object.fromEntries((planText[p.id].images ?? []).filter(i => i.on?.startsWith('marker ')).map(i => [i.on.slice(7), i.name]));
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + p.markers.map(id => {
    const [lnglat, icon] = markers[id], k = m.markers[id];
    let s = `${id}:\n  lnglat: [${lnglat.join(', ')}]\n  icon: ${icon}\n`;
    if (k.holder !== 'contested') s += `  color: ${k.holder}\n`;
    if (images[id]) s += `  image: ${images[id]}\n`;
    s += `  label: ${q(k.name)}\n`;
    if (k.note) s += `  note: ${q(k.note)}\n`;
    if (k.rank) s += `  rank: ${k.rank}\n`;
    return s;
  }).join(''));

  if (ids.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const id of ids) {
    const [name, color, coordinates, offset] = routes[id];
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id, name, style: 'solid', arrows: true, color, ...(offset ? { offset } : {}) },
      geometry: { type: 'LineString', coordinates } }) + '\n');
  }
  count++;
}
console.log('section 040: wrote', count, 'pages');
