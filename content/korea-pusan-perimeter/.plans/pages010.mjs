// Writes the page files, routes and markers of section 010, the-line-on-the-nakdong. Run from the repo root:
//   node content/korea-pusan-perimeter/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-pusan-perimeter/.plan/010-the-line-on-the-nakdong/{pages,map,text}.yaml. The stations
// of each route are the plan's. Between them a line follows the course of today's road, simplified, unless the
// comment over it says otherwise: the sources name the places and seldom the road.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/korea-pusan-perimeter';
const PLAN = `${STORY}/.plan`;
const SEC = `${STORY}/pages/010-the-line-on-the-nakdong`;
const HEAD = `# Written by ${STORY}/.plans/pages010.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places: the map keeper's points (zones.mjs, P) where it has the place, so a marker stands on its side of the front.
const P = {
  gyeongsan: [128.74, 35.82], daegu: [128.597, 35.876], masan: [128.568, 35.197], changwon: [128.65, 35.24],
  jinju: [128.09, 35.19], notch: [128.276, 35.23], jungamRi: [128.3396, 35.267], muchonRi: [128.267, 35.181],
  jindongRi: [128.491, 35.1145], seobuk: [128.4196, 35.1693], hill255: [128.5, 35.135], yeongsan: [128.523, 35.447],
  bend: [128.41, 35.45], waegwan: [128.4005, 35.992], hill268: [128.425, 35.955], hill409: [128.4, 35.675],
  yongpo: [128.4, 35.76], pohang: [129.367, 36.035], gigye: [129.21, 36.072], angang: [129.228, 35.991],
  gyeongju: [129.225, 35.856], airfield: [129.4206, 35.988], guryongpo: [129.555, 35.99], heunghae: [129.343, 36.108],
  yeongdeok: [129.3655, 36.415],
  // OpenStreetMap: the towns, the peak of Bihak mountain and the bridge on the road from Goryeong
  goseong: [128.3202, 34.9776], sacheon: [128.1029, 35.0874], goryeong: [128.2574, 35.7321], andong: [128.7296, 36.5684],
  bihak: [129.227, 36.1527], goryeongBridge: [128.3876, 35.7532],
  busan: [129.04, 35.11],          // the city by its harbour
  bongamRi: [128.375, 35.13],      // the site the Wikipedia article on Bloody Gulch gives
  dundeok: [128.3685, 35.2035],    // as in pages020.mjs: beside Ogok, one and a quarter miles west of Battle Mountain's crest
  // set by distances in Appleman
  changcheon: [128.162, 35.075],   // three and a half miles east of Sacheon, on the coast road
  samuniDong: [128.413, 35.765],   // a mile and a half beyond the bridge
  jinjuPass: [128.2, 35.171],      // the foot of the pass, four miles west of Muchon-ri on the road to Jinju
  beach: [129.375, 36.215],        // the shore between ten and sixteen miles north of Pohang, inside the pocket drawn there
};

// The road west from Jindong-ri by Bongam-ri and the pass above it to Muchon-ri, and on to the pass before Jinju.
const INLAND = [P.jindongRi, [128.4674, 35.1155], [128.436, 35.104], [128.403, 35.115], P.bongamRi, [128.356, 35.136],
  [128.32, 35.151], [128.281, 35.167], P.muchonRi, [128.235, 35.188], [128.216, 35.171], P.jinjuPass];
// The road from Busan by Gimhae to Changwon.
const WEST = [P.busan, [129.02, 35.165], [128.975, 35.205], [128.885, 35.229], [128.825, 35.279], [128.763, 35.296],
  [128.716, 35.3], [128.68, 35.272]];

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// The markers that several pages show, in shared/markers.yaml: a label and no note, since the pages' days differ.
const shared = {
  daegu: { lnglat: P.daegu, icon: 'landmark', color: 'south-korea', label: 'Daegu' },
  masan: { lnglat: P.masan, icon: 'shield', color: 'south-korea', label: 'Masan', rank: 2 },
  jinju: { lnglat: P.jinju, icon: 'landmark', color: 'north-korea', label: 'Jinju' },
  'jindong-ri': { lnglat: P.jindongRi, icon: 'shield', color: 'south-korea', label: 'Jindong-ri' },
};

const pages = [
  { dir: '010-troops-land-at-busan', id: 'troops-land-at-busan',
    title: 'Fresh Troops at Busan', date: '31 July – 3 August 1950', when: '1950-07-31', bbox: [128.15, 34.95, 129.4, 36.0],
    routes: [['us-9th-infantry-1950-gyeongsan', 'us-5th-regimental-1950-masan'], 'us-marines-1950-changwon'],
    routeFiles: {
      // up the Nakdong and the valley of Miryang, the way of the main road and railway to Daegu
      'us-9th-infantry-1950-gyeongsan': route('The American 9th Infantry goes from Busan to Gyeongsan, 31 July 1950', 'usa',
        [P.busan, [129.026, 35.171], [128.985, 35.282], [128.934, 35.339], [128.857, 35.38], [128.798, 35.412], [128.755, 35.49],
          [128.765, 35.58], [128.745, 35.665], [128.725, 35.72], [128.73, 35.78], P.gyeongsan]),
      'us-5th-regimental-1950-masan': route('The American 5th Regimental Combat Team goes from Busan to Masan, by 2 August 1950', 'usa',
        [...WEST, [128.633, 35.235], [128.595, 35.228], [128.575, 35.215], P.masan]),
      'us-marines-1950-changwon': route('The Marine brigade goes from Busan to Changwon, 3 August 1950', 'usa',
        [...WEST, P.changwon], { offset: 5 }),
    },
    markers: {
      'busan-landing': { lnglat: P.busan, icon: 'anchor', color: 'south-korea', label: 'Busan',
        image: 'marines-land-busan-1950', note: 'Fresh American troops land from 31 July 1950' },
      gyeongsan: { lnglat: P.gyeongsan, icon: 'tent', color: 'south-korea', label: 'Gyeongsan',
        note: 'Reserve post of the 9th Infantry, from 31 July 1950' },
      changwon: { lnglat: P.changwon, icon: 'tent', color: 'south-korea', label: 'Changwon', rank: 1,
        note: 'The Marines are in place, afternoon of 3 August 1950' },
    } },
  { dir: '020-the-notch-and-jindong-ri', id: 'the-notch-and-jindong-ri',
    title: 'Two Roads to Masan', date: '2 – 3 August 1950', when: '1950-08-02', bbox: [128.0, 34.98, 128.7, 35.38],
    battle: 'chindong-ni-1950',
    routes: [['us-27th-infantry-1950-jinju-pass', 'us-29th-infantry-1950-the-notch'], 'northern-6th-1950-the-notch',
      'northern-14th-regiment-1950-jindong-ri'],
    routeFiles: {
      'us-27th-infantry-1950-jinju-pass': route('A battalion of the American 27th Infantry probes from Jindong-ri towards Jinju, 2 August 1950', 'usa',
        INLAND),
      'us-29th-infantry-1950-the-notch': route('A battalion of the American 29th Infantry goes from Jungam-ri to the Notch, 2 August 1950', 'usa',
        [P.jungamRi, [128.318, 35.268], [128.295, 35.256], [128.281, 35.243], P.notch]),
      // a reconstruction: Appleman gives Jinju, the northern road and the Notch, and that the road ran by Muchon-ri
      'northern-6th-1950-the-notch': route('The northern 6th Division follows from Jinju to the Notch, 31 July – 2 August 1950', 'north-korea',
        [P.jinju, [128.13, 35.178], [128.17, 35.173], P.jinjuPass, [128.216, 35.171], [128.235, 35.188], P.muchonRi, [128.278, 35.195], [128.28, 35.213], P.notch],
        { offset: 5 }),
      // a reconstruction: the base on the mountain and the attack on the village are Appleman's, the way down between them inferred
      'northern-14th-regiment-1950-jindong-ri': route('Northern troops come down from Seobuk mountain against Jindong-ri, 3 August 1950', 'north-korea',
        [P.seobuk, [128.447, 35.15], [128.472, 35.132], P.jindongRi]),
    },
    markers: {
      'the-notch': { lnglat: P.notch, icon: 'mountain', color: 'south-korea', label: 'the Notch',
        note: 'An American column is stopped here, 2 August 1950' },
    } },
  { dir: '030-behind-the-nakdong', id: 'behind-the-nakdong',
    title: 'Behind the Nakdong', date: '5 August 1950', when: '1950-08-05', bbox: [127.95, 34.9, 129.7, 36.5],
    battle: 'first-nakdong-bulge-1950', routes: [], routeFiles: {},
    markers: {
      busan: { lnglat: P.busan, icon: 'anchor', color: 'south-korea', label: 'Busan' },
      'waegwan-bridge': { lnglat: P.waegwan, icon: 'bomb', color: 'south-korea', label: 'Waegwan',
        image: 'waegwan-bridge-blown-1950', note: 'Bridge blown with refugees on it, 3 August 1950' },
      yeongsan: { lnglat: P.yeongsan, icon: 'tent', color: 'south-korea', label: 'Yeongsan',
        note: 'One battalion waits in reserve near here, 5 August 1950' },
      'nakdong-bulge': { lnglat: P.bend, icon: 'waves', color: 'south-korea', label: 'the Nakdong bulge',
        note: 'Three companies hold the river hills, 5 August 1950' },
    } },
  // 040 to 060 are left to the phase pages of the first battle of the bulge.
  { dir: '070-task-force-kean', id: 'task-force-kean',
    title: 'Task Force Kean', date: '7 – 14 August 1950', when: '1950-08-14', bbox: [127.95, 34.82, 128.72, 35.38],
    battle: 'task-force-kean-1950',
    routes: ['northern-6th-1950-hill-255', ['us-35th-infantry-1950-jinju-pass', 'us-5th-marines-1950-sacheon',
      'us-5th-regimental-1950-bongam-ri'], 'northern-13th-regiment-1950-bongam-ri'],
    routeFiles: {
      // a reconstruction: Appleman has Hill 255 and Seobuk mountain in northern hands, the way between them is inferred
      'northern-6th-1950-hill-255': route('Northern troops move round Jindong-ri to Hill 255, night of 6 August 1950', 'north-korea',
        [P.seobuk, [128.45, 35.16], [128.48, 35.15], P.hill255]),
      'us-35th-infantry-1950-jinju-pass': route('The American 35th Infantry advances from the Notch to the pass before Jinju, 7 – 11 August 1950', 'usa',
        [P.notch, [128.28, 35.213], [128.278, 35.195], P.muchonRi, [128.235, 35.188], [128.216, 35.171], P.jinjuPass], { offset: 5 }),
      'us-5th-marines-1950-sacheon': route('The 5th Marines advance from Jindong-ri by Goseong to Changcheon, 9 – 12 August 1950', 'usa',
        [P.jindongRi, [128.4674, 35.1155], [128.436, 35.102], [128.39, 35.098], [128.371, 35.0565], [128.356, 35.045], [128.345, 35.01],
          P.goseong, [128.309, 35.023], [128.225, 35.073], [128.199, 35.077], P.changcheon]),
      'us-5th-regimental-1950-bongam-ri': route('The American 5th Regimental Combat Team advances by Bongam-ri to the pass before Jinju, 10 – 11 August 1950', 'usa',
        INLAND),
      // a reconstruction: the trail down the valley is Appleman's, the start at Dundeok inferred. The line follows the
      // stream Jinjeoncheon (OpenStreetMap) down the valley, and goes straight from Dundeok to the head of the stream
      'northern-13th-regiment-1950-bongam-ri': route('Northern armour comes down from Dundeok to Bongam-ri, 12 August 1950', 'north-korea',
        [P.dundeok, [128.3827, 35.1845], [128.379, 35.1818], [128.3795, 35.1791], [128.3776, 35.1743], [128.3726, 35.1698],
          [128.3702, 35.1643], [128.3714, 35.1574], [128.369, 35.1545], [128.3684, 35.1476], [128.3727, 35.1394], P.bongamRi]),
    },
    markers: {
      'bongam-ri': { lnglat: P.bongamRi, icon: 'skull', color: 'north-korea', label: 'Bongam-ri',
        note: 'Two artillery battalions overrun, 12 August 1950' },
      goseong: { lnglat: P.goseong, icon: 'flag', color: 'north-korea', label: 'Goseong',
        image: 'burnt-vehicles-goseong-1950', note: 'The Marines enter, 11 August 1950' },
      sacheon: { lnglat: P.sacheon, icon: 'landmark', color: 'north-korea', label: 'Sacheon',
        note: 'The Marines are about 6 km away, noon, 12 August 1950' },
    } },
  { dir: '080-crossings-below-waegwan', id: 'crossings-below-waegwan',
    title: 'Wading the Nakdong', date: '9 – 14 August 1950', when: '1950-08-14', bbox: [128.2, 35.6, 128.75, 36.08],
    battle: 'daegu-river-crossings-1950',
    routes: ['northern-3rd-1950-hill-268', 'us-7th-cavalry-1950-hill-268', 'northern-10th-1950-yongpo'],
    routeFiles: {
      // from the west bank over the river, two miles below the bridge at Waegwan
      'northern-3rd-1950-hill-268': route('A regiment of the northern 3rd Division wades the Nakdong to Hill 268, 9 August 1950', 'north-korea',
        [[128.378, 35.961], [128.3925, 35.962], [128.408, 35.96], P.hill268]),
      'us-7th-cavalry-1950-hill-268': route('A battalion of the American 7th Cavalry goes from Daegu to Hill 268, 9 August 1950', 'usa',
        [P.daegu, [128.531, 35.879], [128.5, 35.897], [128.456, 35.945], P.hill268]),
      'northern-10th-1950-yongpo': route('The northern 10th Division attacks from Goryeong over the Nakdong at Yongpo, 14 August 1950', 'north-korea',
        [P.goryeong, [128.278, 35.735], [128.34, 35.745], P.goryeongBridge, P.yongpo, P.samuniDong]),
    },
    markers: {
      waegwan: { lnglat: P.waegwan, icon: 'landmark', color: 'south-korea', label: 'Waegwan' },
      'hill-268': { lnglat: P.hill268, icon: 'mountain', color: 'south-korea', label: 'Hill 268',
        note: 'Taken by the 7th Cavalry, 10 August 1950' },
      yongpo: { lnglat: P.yongpo, icon: 'shield', color: 'south-korea', label: 'Yongpo',
        note: 'Northern bridgehead gone by dusk, 14 August 1950' },
      'hill-409': { lnglat: P.hill409, icon: 'mountain', color: 'north-korea', label: 'Hill 409',
        note: 'Northern foothold from the night of 11 August 1950' },
    } },
  { dir: '090-pohang-and-gigye', id: 'pohang-and-gigye',
    title: 'Pohang and Gigye', date: '10 – 20 August 1950', when: '1950-08-14', bbox: [128.65, 35.72, 129.7, 36.62],
    battle: 'pohang-1950',
    routes: [['northern-12th-1950-pohang', 'northern-5th-1950-heunghae'], 'us-9th-infantry-1950-yeonil',
      ['southern-capital-1950-gigye', 'southern-3rd-1950-guryongpo'], 'northern-12th-1950-bihak-mountain'],
    routeFiles: {
      // no road and no place is given between Andong and Gigye: the line there is only the direction
      'northern-12th-1950-pohang': route('The northern 12th Division crosses the mountains from Andong by Gigye to Pohang, August 1950', 'north-korea',
        [P.andong, [128.88, 36.41], [129.05, 36.24], P.gigye, [129.256, 36.049], [129.336, 36.049], P.pohang]),
      // inland of the pocket of the southern 3rd Division, through the hills
      'northern-5th-1950-heunghae': route('The northern 5th Division goes round from Yeongdeok to Heunghae, by 10 August 1950', 'north-korea',
        [P.yeongdeok, [129.345, 36.36], [129.305, 36.28], [129.285, 36.2], [129.3, 36.14], P.heunghae]),
      // the main road by Yeongcheon and Gyeongju; it turns east a mile short of Angang, down the valley of the Hyeongsan
      'us-9th-infantry-1950-yeonil': route('American infantry and tanks go from Gyeongsan by Gyeongju to Yeonil airfield, 10 – 11 August 1950', 'usa',
        [P.gyeongsan, [128.81, 35.906], [128.903, 35.943], [128.973, 35.94], [129.013, 35.924], [129.051, 35.891], [129.097, 35.864],
          [129.159, 35.862], P.gyeongju, [129.235, 35.93], [129.25, 35.985], [129.29, 35.992], [129.345, 36.0], P.airfield]),
      'southern-capital-1950-gigye': route('The southern Capital Division attacks from Angang to Gigye, 15 – 20 August 1950', 'south-korea',
        [P.angang, [129.227, 36.026], [129.235, 36.052], P.gigye]),
      // over open water round the cape east of Pohang
      'southern-3rd-1950-guryongpo': route('Landing ships take the southern 3rd Division to Guryongpo, 16 – 17 August 1950', 'south-korea',
        [P.beach, [129.42, 36.2], [129.52, 36.15], [129.6, 36.11], [129.625, 36.06], [129.605, 36.01], P.guryongpo]),
      'northern-12th-1950-bihak-mountain': route('The northern 12th Division draws back by Gigye to Bihak mountain, 17 – 19 August 1950', 'north-korea',
        [P.pohang, [129.336, 36.049], [129.256, 36.049], P.gigye, [129.207, 36.11], P.bihak], { offset: 5 }),
    },
    markers: {
      pohang: { lnglat: P.pohang, icon: 'anchor', color: 'north-korea', label: 'Pohang',
        note: 'Northern troops come in from the hills, August 1950' },
      gigye: { lnglat: P.gigye, icon: 'flag', color: 'north-korea', label: 'Gigye',
        note: 'The southern army is back in the town, 18 August 1950' },
      angang: { lnglat: P.angang, icon: 'tent', color: 'south-korea', label: 'Angang',
        note: 'The southern counterattack starts, 15 August 1950' },
      gyeongju: { lnglat: P.gyeongju, icon: 'landmark', color: 'south-korea', label: 'Gyeongju' },
      'yeonil-airfield': { lnglat: P.airfield, icon: 'plane', color: 'south-korea', label: 'Yeonil airfield',
        image: 'yeonil-airfield-1950', note: 'The American aircraft leave, 13 August 1950' },
      'evacuation-beach': { lnglat: P.beach, icon: 'ship', color: 'south-korea', label: 'the beach north of Pohang',
        image: 'cruiser-helena-korea-1950', note: 'Southern troops are taken off by sea, 16 August 1950' },
    } },
];

// The marker ids of each page and their order are pages.yaml's.
const read = f => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');
const planned = read(`${PLAN}/010-the-line-on-the-nakdong/pages.yaml`);
const planMarkers = id => {
  const m = planned.split(/^- id: /m).find(b => b.startsWith(id + '\n'))?.match(/^ {2}markers: \[(.*)\]$/m);
  if (!m) throw new Error('no markers for ' + id);
  return m[1].split(',').map(s => s.trim());
};

// The zones in three steps: map.yaml's, then zone-patches.yaml's, then the stage in the place of each zone that has one.
const mapPlan = read(`${PLAN}/010-the-line-on-the-nakdong/map.yaml`);
const patches = read(`${PLAN}/zone-patches.yaml`);
const stages = read(`${PLAN}/stages.yaml`).split('\n').map(l => l.match(/^([a-z0-9-]+): (\{.*\})$/)).filter(Boolean)
  .map(m => ({ id: m[1], ...JSON.parse(m[2]) }));
const block = (text, id) => (text.match(new RegExp(`^${id}:.*\\n?((?: .*\\n|\\n)*)`, 'm')) ?? [''])[0];
const zoneList = text => {
  const flow = text.match(/["']?zones["']?: *\[([^\]]*)\]/);
  const seq = text.match(/^ +zones: *\n((?: +- .*\n)+)/m);
  const items = flow ? flow[1].split(',') : seq ? seq[1].split('\n').map(l => l.replace(/^ +- /, '')) : [];
  return items.map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
};
const zonesOf = id => {
  const own = zoneList(block(mapPlan, id));
  if (!own.length) throw new Error('no zones for ' + id);
  const all = [...new Set([...own, ...zoneList(block(patches, id))])];
  return all.map(z => stages.find(s => s.zone === z && s.pages.includes(id))?.id ?? z);
};

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const text = read(`${PLAN}/010-the-line-on-the-nakdong/text.yaml`);
const planSources = id => {
  const rest = text.slice(text.indexOf(`\n  ${id}:\n`) + 1);
  const next = rest.slice(1).search(/\n {2}[a-z][a-z-]*:\n/);
  const m = (next < 0 ? rest : rest.slice(0, next + 2)).match(/\n {4}sources:\n((?: {6}- .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.map(x => (Array.isArray(x) ? list(x) : x)).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Line on the Nakdong"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(p.routes)}\nmarkers: ${list(planMarkers(p.id))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = read(file).match(/^sources:\n(?: {2}- .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  const routes = Object.entries(p.routeFiles);
  if (routes.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of routes) fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
}
// This section's block of the shared markers. What stands outside its two lines is another section's and stays.
const FROM = `# --- 010 the-line-on-the-nakdong: written by ${STORY}/.plans/pages010.mjs ---\n`;
const TO = '# --- 010: the end ---\n';
const sharedFile = `${STORY}/shared/markers.yaml`;
const before = read(sharedFile) || '# Markers that stand on several pages, by id. lnglat is [longitude, latitude].\n';
const ours = FROM + Object.entries(shared).map(([id, m]) => yamlMarker(id, m)).join('') + TO;
const [from, to] = [before.indexOf(FROM), before.indexOf(TO)];
fs.writeFileSync(sharedFile, from < 0 ? before + ours : before.slice(0, from) + ours + before.slice(to + TO.length));
console.log('section 010: wrote', pages.length, 'pages');
