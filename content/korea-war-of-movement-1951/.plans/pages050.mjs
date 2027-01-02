// Writes the page files, routes and markers of section 050, the-may-offensive-and-the-counterstroke. From the repo root:
//   node content/korea-war-of-movement-1951/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones, notes, ranks, sources and images are read from the section's plan, and the stages
// of the zones from .plan/stages.yaml. The phase pages of hyon-ni-1951 are the battle implementor's: 020 to 040 are
// left free for them.
// The places are those of the plan, which has them from the articles, and else the sites of zones.mjs, today's. The
// roads between stations follow the course of today's roads and not the motorways (OpenStreetMap, by OSRM), thinned to
// about 200 m; where a route follows no road, the comment over it says what it follows.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-war-of-movement-1951';
const SECTION = '050-the-may-offensive-and-the-counterstroke';
const PLAN = `${STORY}/.plan/${SECTION}`, SEC = `${STORY}/pages/${SECTION}`;
const HEAD = `# Written by ${STORY}/.plans/pages050.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

const P = {
  // the points the plan gives, from the articles
  dam: [127.779, 38.117], hyeonri: [128.316, 37.943], sangnam: [128.257, 37.875], jaun: [128.018, 37.867],
  hangye: [127.991, 37.806], pungam: [128.184, 37.714], soksa: [128.495, 37.638], jiam: [127.606, 37.98],
  // the sites of zones.mjs
  seoul: [126.980, 37.570], chuncheon: [127.7298, 37.8811], kapyong: [127.5166, 37.8253], hoengseong: [127.9926, 37.4923],
  inje: [128.1724, 38.0703], omachi: [128.2641, 37.8804], hajinbu: [128.5472, 37.6313], naepyeong: [127.8939, 37.9525],
  gwandae: [128.1242, 38.0452], hill800: [127.900, 37.866], hill1051: [127.9565, 37.8714], hwacheon: [127.7074, 38.1042],
  yongmun: [127.5491, 37.5620], nasan: [127.5354, 37.6497], bangha: [127.5447, 37.7838], ureop: [127.4995, 37.6950],
  jail: [127.2881, 38.1009], cheorwon: [127.2015, 38.2489], gimhwa: [127.4488, 38.2821], pyonggang: [127.2916, 38.4144],
  yeongpyeong: [127.2223, 38.0284], yanggu: [127.9905, 38.1080], dosol: [128.0962, 38.2398], daeam: [128.1347, 38.2111],
  punchbowl: [128.130, 38.285], kaesong: [126.5528, 37.9717],
  // on the water: the Soyang's old bed by Naepyeong-ri, the Bukhan by Bangha-ri, and the two lakes
  soyang: [127.908, 37.954], bukhan: [127.532, 37.781], cheongpyeong: [127.4786, 37.7062], reservoir: [127.850, 38.107],
  // no source gives these three a point. Putchaetful: on Route 24 between Jaun-ri and Hangye, at the foot of the valley
  // that comes down from Hill 1051 (Mossman, ch. XXV). Hills 1122 and 1218: on the range from Yanggu to Daeam-san, in
  // the order of Montross, ch. VII
  putchaetful: [128.0163, 37.8357], hill1122: [128.060, 38.157], hill1218: [128.098, 38.184],
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });
const NK = 'north-korea', SK = 'south-korea';

const pages = {
  'one-road-through-hyeon-ri': { dir: '010',
    routes: {
      // no road is given: the far bank of the Soyang's old bed, north of the front (050.2, 050.5)
      'chinese-armies-1951-to-the-soyang': route('Five Chinese armies move east to the Soyang, 10–16 May 1951', 'china',
        [P.chuncheon, [127.738, 37.910], [127.765, 37.932], [127.800, 37.950], [127.840, 37.947], P.naepyeong, [127.915, 37.985],
          [127.918, 38.010], [127.935, 38.040], [127.960, 38.046], [127.995, 38.030], [128.030, 38.027], [128.055, 38.025],
          [128.090, 38.026], P.gwandae]),
    },
    markers: {
      'hwacheon-dam-may': { at: P.dam, icon: 'bomb' },
      inje: { at: P.inje, icon: 'flag' },
      'hyeon-ri': { at: P.hyeonri, icon: 'shield' },
      'omachi-pass': { at: P.omachi, icon: 'mountain' },
      'sangnam-ri': { at: P.sangnam, icon: 'house' },
      'hajinbu-ri': { at: P.hajinbu, icon: 'house' },
    } },
  'the-soyang-river': { dir: '050',
    routes: {
      // through the gap beside Hill 1051 and down the valley that leads south-east to Route 24 (050.32, 050.34)
      'chinese-181st-division-1951-putchaetful': route('The Chinese 181st Division comes through the gap to Putchaetful, 17–18 May 1951', 'china',
        [P.hill1051, [127.975, 37.868], [127.995, 37.855], P.putchaetful]),
      // the old main road by Yangpyeong to Hoengseong, then the valley road north-east (050.46)
      'us-3rd-division-1951-pungam-ri': route('The US 3rd Division comes from the Seoul area to Pungam-ri, May 1951', 'usa',
        [P.seoul, [127.0308, 37.5695], [127.0425, 37.5725], [127.059, 37.5623], [127.1401, 37.5336], [127.1865, 37.5502],
          [127.2039, 37.56], [127.219, 37.5484], [127.236, 37.5422], [127.2427, 37.5462], [127.2772, 37.5305], [127.2937, 37.5304],
          [127.3229, 37.538], [127.3539, 37.5365], [127.3671, 37.5307], [127.3825, 37.5104], [127.3891, 37.5072], [127.411, 37.5155],
          [127.4317, 37.515], [127.4739, 37.5025], [127.4922, 37.4887], [127.5355, 37.4912], [127.5472, 37.4815], [127.5824, 37.4857],
          [127.5987, 37.5], [127.6203, 37.5054], [127.6327, 37.5167], [127.6552, 37.5156], [127.6777, 37.5358], [127.7171, 37.5524],
          [127.7331, 37.5494], [127.7326, 37.5444], [127.7416, 37.5401], [127.769, 37.5407], [127.7975, 37.5343], [127.8074, 37.5239],
          [127.8361, 37.5282], [127.8708, 37.525], [127.9229, 37.5289], [127.9399, 37.5258], [127.9519, 37.5181], [127.9547, 37.5066],
          [127.9615, 37.4997], [127.9739, 37.4994], [127.9834, 37.4908], P.hoengseong, [128.0129, 37.5017], [128.0313, 37.5161],
          [128.0368, 37.5251], [128.0537, 37.5289], [128.0657, 37.5416], [128.0788, 37.5402], [128.0914, 37.5438], [128.0947, 37.5531],
          [128.1097, 37.559], [128.1207, 37.5701], [128.1304, 37.5658], [128.1375, 37.5766], [128.1542, 37.5844], [128.1528, 37.5957],
          [128.1435, 37.6025], [128.1411, 37.6172], [128.148, 37.6389], [128.1607, 37.6479], [128.1634, 37.6625], [128.1722, 37.6648],
          [128.1709, 37.6715], [128.189, 37.6874], [128.1943, 37.6972], P.pungam]),
    },
    markers: {
      'soyang-river': { at: P.soyang, icon: 'waves' },
      'hill-800': { at: P.hill800, icon: 'mountain' },
      'jaun-ri': { at: P.jaun, icon: 'bomb' },
      hangye: { at: P.hangye, icon: 'shield' },
      'pungam-ri': { at: P.pungam, icon: 'flag' },
      'soksa-ri': { at: P.soksa, icon: 'house' },
    } },
  'yongmun-san': { dir: '060',
    routes: {
      // over the Bukhan into the valley of Bangha-ri, then the road south through the hills to Nasan (050.56 to 050.58)
      'chinese-63rd-army-1951-nasan': route('The Chinese 63rd Army crosses the Bukhan and attacks Nasan, 17–20 May 1951', 'china',
        [[127.515, 37.792], P.bukhan, P.bangha, [127.5414, 37.7742], [127.5434, 37.7703], [127.5583, 37.7678], [127.5576, 37.7637],
          [127.5741, 37.7519], [127.5754, 37.735], [127.5899, 37.7268], [127.5723, 37.7071], [127.5767, 37.6975], [127.5759, 37.6673],
          [127.5585, 37.6676], P.nasan]),
      // from the far shore of the reservoir straight to the hill (050.57)
      'chinese-189th-division-1951-ureop-san': route('The Chinese 189th Division attacks Ureop-san, from 19 May 1951', 'china',
        [[127.478, 37.719], P.cheongpyeong, P.ureop]),
      // only the two ends are given: along the heights north of the mountain (050.59)
      'south-korean-6th-division-1951-nasan': route('The South Korean 6th Division joins its 2nd Regiment, 20 May 1951', SK,
        [P.yongmun, [127.553, 37.590], [127.546, 37.620], P.nasan]),
    },
    markers: {
      'yongmun-san': { at: P.yongmun, icon: 'mountain' },
      'cheongpyeong-reservoir': { at: P.cheongpyeong, icon: 'waves' },
      'bukhan-river-may': { at: P.bukhan, icon: 'waves' },
      nasan: { at: P.nasan, icon: 'shield' },
      'ureop-san': { at: P.ureop, icon: 'mountain' },
    } },
  'the-counterstroke': { dir: '070',
    // the three American columns move in the same days: one leg
    legs: [['us-21st-infantry-1951-jiam-ri', 'us-17th-infantry-1951-hwacheon', 'us-2nd-division-1951-inje'], 'chinese-armies-1951-hwacheon'],
    routes: {
      // the valley road from Kapyong (050.70)
      'us-21st-infantry-1951-jiam-ri': route('The US 21st Infantry goes up from Kapyong to Jiam-ri, 25–26 May 1951', 'usa',
        [P.kapyong, [127.5053, 37.8425], [127.5063, 37.854], [127.5181, 37.8597], [127.521, 37.8723], [127.5264, 37.8762],
          [127.5436, 37.8775], [127.5605, 37.8967], [127.5591, 37.9036], [127.5637, 37.9074], [127.5689, 37.9334], [127.586, 37.9596],
          [127.5792, 37.9677], [127.5963, 37.9764], P.jiam]),
      // Route 17 west of the Bukhan, with the way to the meeting near Jiam-ri and back (050.70, 050.75)
      'us-17th-infantry-1951-hwacheon': route('The US 17th Infantry goes from Chuncheon by Jiam-ri to Hwacheon, 25–27 May 1951', 'usa',
        [P.chuncheon, [127.7239, 37.8854], [127.7291, 37.9011], [127.7231, 37.9092], [127.7211, 37.9221], [127.7048, 37.923],
          [127.6972, 37.9484], [127.6695, 37.9633], [127.6643, 37.9789], [127.651, 37.9782], [127.6458, 37.9844], [127.6312, 37.9762],
          [127.6146, 37.9835], P.jiam, [127.6146, 37.9835], [127.6312, 37.9762], [127.6428, 37.9807], [127.6452, 37.9979],
          [127.6347, 38.0033], [127.6323, 38.0085], [127.64, 38.0235], [127.6413, 38.0368], [127.647, 38.044], [127.6765, 38.0589],
          [127.6825, 38.0691], [127.6863, 38.0919], [127.6969, 38.1009], P.hwacheon]),
      // Route 24 (050.78)
      'us-2nd-division-1951-inje': route('The US 2nd Division goes up Route 24 from Hangye to Inje, 23–27 May 1951', 'usa',
        [P.hangye, [128.0163, 37.8357], [128.0194, 37.8467], [128.013, 37.8574], P.jaun, [128.0234, 37.8721], [128.0228, 37.8837],
          [128.0328, 37.889], [128.0387, 37.9038], [128.058, 37.9159], [128.0646, 37.9436], [128.08, 37.9728], [128.0936, 37.9799],
          [128.1262, 38.0104], [128.1321, 38.0328], [128.1434, 38.0342], [128.1578, 38.0429], [128.1625, 38.0552], [128.1753, 38.0649],
          P.inje]),
      // from the ground round Naepyeong-ri by the roads south of the reservoir to the north-west (050.76)
      'chinese-armies-1951-hwacheon': route('Chinese columns pass south of the reservoir to Hwacheon, 25 May 1951', 'china',
        [P.naepyeong, [127.8876, 37.9671], [127.8919, 37.9718], [127.8883, 37.9792], [127.8805, 37.9941], [127.8775, 38.0082],
          [127.8837, 38.027], [127.8768, 38.0341], [127.858, 38.0353], [127.8464, 38.0291], [127.8168, 38.0289], [127.8202, 38.046],
          [127.8176, 38.0555], [127.7937, 38.0535], [127.7809, 38.0582], [127.765, 38.0760], [127.745, 38.0851], P.hwacheon]),
    },
    markers: {
      'kapyong-may': { at: P.kapyong, icon: 'flag' },
      'chuncheon-may': { at: P.chuncheon, icon: 'landmark' },
      'jiam-ri': { at: P.jiam, icon: 'link' },
      'hwacheon-may': { at: P.hwacheon, icon: 'flag' },
      'hwacheon-reservoir-may': { at: P.reservoir, icon: 'waves' },
      'inje-retaken': { at: P.inje, icon: 'flag' },
    } },
  'the-iron-triangle': { dir: '080',
    // the divisions attack side by side, and the two patrols drive out on the same day: two legs
    legs: [['us-3rd-division-1951-cheorwon', 'us-25th-division-1951-gimhwa', 'us-7th-division-1951-gimhwa'],
      ['tank-patrol-1951-cheorwon-pyonggang', 'tank-patrol-1951-gimhwa-pyonggang']],
    routes: {
      // Route 33 from just north of the crossing of the Hantan to the old town of Cheorwon (050.87, 050.92)
      'us-3rd-division-1951-cheorwon': route('The US 3rd Division goes up to Cheorwon, 3–11 June 1951', 'usa',
        [[127.0612, 38.0298], [127.0637, 38.0377], [127.0685, 38.0426], [127.0685, 38.0548], [127.0796, 38.0804], [127.0824, 38.1068],
          [127.0749, 38.1137], [127.076, 38.1283], [127.097, 38.1496], [127.1011, 38.1579], [127.0912, 38.1807], [127.1221, 38.2031],
          [127.1335, 38.2069], [127.1659, 38.2454], P.cheorwon]),
      // Route 3 (050.87, 050.92)
      'us-25th-division-1951-gimhwa': route('The US 25th Division goes up to Gimhwa, 3–11 June 1951', 'usa',
        [P.yeongpyeong, [127.2158, 38.0253], [127.2111, 38.0176], [127.229, 38.0084], [127.2474, 38.0148], [127.2594, 38.0252],
          [127.2688, 38.0454], [127.2741, 38.0736], [127.2657, 38.0815], [127.2659, 38.0913], [127.2794, 38.0993], [127.2906, 38.1121],
          [127.301, 38.1321], [127.3015, 38.1513], [127.3382, 38.191], [127.3447, 38.2259], [127.3751, 38.2429], [127.4009, 38.2416],
          [127.4215, 38.2507], [127.4292, 38.2622], [127.4517, 38.2729], P.gimhwa]),
      // Route 17, north-west from Hwacheon (050.87)
      'us-7th-division-1951-gimhwa': route('The US 7th Division goes up towards Gimhwa, June 1951', 'usa',
        [P.hwacheon, [127.701, 38.1022], [127.691, 38.1061], [127.6832, 38.1148], [127.6825, 38.1269], [127.672, 38.1389],
          [127.6571, 38.1399], [127.6619, 38.1646], [127.6705, 38.1767], [127.6607, 38.1896], [127.669, 38.1936], [127.6612, 38.2036],
          [127.6639, 38.2111], [127.6433, 38.2241], [127.63, 38.2354], [127.6304, 38.2393], [127.6149, 38.245], [127.6056, 38.2413],
          [127.5814, 38.2493], [127.5812, 38.2568], [127.5889, 38.265], [127.5797, 38.268], [127.5519, 38.2737], [127.4954, 38.2695],
          [127.4868, 38.2759], [127.47, 38.2771], P.gimhwa]),
      // up the two sides of the triangle (050.93). No road is open there today, so each line joins its two towns over the
      // plain, bent a little as the side of the triangle runs
      'tank-patrol-1951-cheorwon-pyonggang': route('US tanks go from Cheorwon to Pyonggang, 13 June 1951', 'usa',
        [P.cheorwon, [127.225, 38.290], [127.255, 38.335], [127.275, 38.375], P.pyonggang]),
      'tank-patrol-1951-gimhwa-pyonggang': route('US tanks go from Gimhwa to Pyonggang, 13 June 1951', 'usa',
        [P.gimhwa, [127.410, 38.305], [127.370, 38.340], [127.330, 38.385], P.pyonggang]),
    },
    markers: {
      'jail-ri': { at: P.jail, icon: 'house' },
      'cheorwon-june': { at: P.cheorwon, icon: 'landmark' },
      'gimhwa-june': { at: P.gimhwa, icon: 'landmark' },
      'pyonggang-june': { at: P.pyonggang, icon: 'flag' },
      'hwacheon-june': { at: P.hwacheon, icon: 'tent' },
    } },
  'dosol-san': { dir: '090',
    routes: {
      // the main range north-east from Yanggu, and no road (050.101, 050.102)
      'korean-marines-1951-daeam-san': route('The Korean Marine regiment attacks along the range to Daeam-san, June 1951', SK,
        [P.yanggu, [128.020, 38.130], P.hill1122, P.hill1218, P.daeam]),
    },
    markers: {
      yanggu: { at: P.yanggu, icon: 'tent' },
      'dosol-san': { at: P.dosol, icon: 'mountain' },
      'daeam-san': { at: P.daeam, icon: 'mountain' },
      punchbowl: { at: P.punchbowl, icon: 'mountain' },
    } },
  'malik-speaks': { dir: '100',
    markers: {
      'kaesong-june': { at: P.kaesong, icon: 'landmark' },
      'cheorwon-held': { at: P.cheorwon, icon: 'shield' },
      'gimhwa-held': { at: P.gimhwa, icon: 'shield' },
      'punchbowl-rim': { at: P.punchbowl, icon: 'mountain' },
      'seoul-june': { at: P.seoul, icon: 'landmark' },
    } },
};

// Notes set here in place of the plan's. Mossman, ch. XXV, has the crossing of 16 May north-west of Gwandae-ri, over
// 20 km from this marker by Naepyeong-ri, where the armies lay along the river (050.2, 050.13).
// The plan's note on Jaun-ri counts in miles, and the texts in kilometres.
const NOTES = { 'soyang-river': 'Chinese armies gather along it by 16 May 1951',
  'jaun-ri': 'The Chinese mine the road just south of it, 18 May 1951' };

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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The May Offensive and the Counterstroke"\n');
for (const p of plan.filter(x => !x.phase_of)) {
  const page = pages[p.id], map = maps[p.id], routes = page.routes || {};
  same(p.markers, Object.keys(page.markers), p.id);
  same((map.routes || []).map(r => r.id), Object.keys(routes), p.id);
  const dir = path.join(SEC, `${page.dir}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\n` +
    `when: ${p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: ${list(page.legs || Object.keys(routes))}\nmarkers: [${p.markers.join(', ')}]\n`;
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
    const note = NOTES[id] ?? own.note, label = own.name[0].toUpperCase() + own.name.slice(1);
    // the colour is the holder's; contested ground has none
    m += `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n` + ([NK, SK].includes(own.holder) ? `  color: ${own.holder}\n` : '') +
      (image ? `  image: ${image.name}\n` : '') + `  label: ${q(label)}\n` + (note ? `  note: ${q(note)}\n` : '') +
      (own.rank ? `  rank: ${own.rank}\n` : '');
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, f] of Object.entries(routes)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
console.log('section 050: wrote', Object.keys(pages).length, 'pages');
