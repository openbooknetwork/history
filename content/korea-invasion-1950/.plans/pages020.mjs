// Writes the page files, routes and markers of section 020, seoul-and-the-han. Run from the repo root:
//   node content/korea-invasion-1950/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-invasion-1950/.plan/020-seoul-and-the-han/{pages,map,text,battles}.yaml: titles,
// dates, frames, zones, sources and images are read from it, and the stages of the zones from .plan/stages.yaml.
// The numbers 020 and 030 are left for the phase pages of seoul-1950, which the battle implementor writes.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-invasion-1950';
const PLAN = `${STORY}/.plan/020-seoul-and-the-han`;
const SEC = `${STORY}/pages/020-seoul-and-the-han`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

// Places, as the plan's markers give them. Those the plan names as stations alone are marked.
const P = {
  uijeongbu: [127.034, 37.738], miari: [127.021, 37.602], seoul: [126.978, 37.566], siheung: [126.905, 37.450],
  daejeon: [127.427, 36.328], gimpo: [126.791, 37.558], roadBridge: [126.959, 37.5175], railBridge: [126.949, 37.518],
  gwangjin: [127.114, 37.544], hospital: [126.999, 37.580], cheongju: [127.489, 36.642], ulsan: [129.311, 35.539],
  suwon: [127.000, 37.266], hanFront: [126.905, 37.517], tokyo: [139.767, 35.681], busan: [129.040, 35.103],
  yeongdeungpo: [126.907, 37.517],
  // stations with no marker, at the place of today's name
  mapo: [126.945, 37.539], yeouido: [126.925, 37.526], yongsan: [126.965, 37.530], noryangjin: [126.942, 37.514],
  anyang: [126.923, 37.401],
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });

const pages = {
  'seoul-in-danger': { dir: '010',
    routes: {
      // over the Han road bridge and by Suwon, the one station the sources give (020.3); between the towns it follows
      // the main road and railway of today by Anyang, Osan, Pyeongtaek, Cheonan and Jochiwon, which no source gives
      'government-1950-seoul-daejeon': route('The South Korean government goes from Seoul by Suwon to Daejeon, 27 June 1950', 'south-korea',
        [P.seoul, P.roadBridge, P.anyang, P.suwon, [127.07, 37.15], [127.09, 36.99], [127.15, 36.81], [127.297, 36.60], P.daejeon]),
    },
    markers: {
      'uijeongbu-0627': { at: P.uijeongbu, icon: 'flag', color: 'north-korea' },
      'miari-0627': { at: P.miari, icon: 'shield', color: 'south-korea' },
      'seoul-0627': { at: P.seoul, icon: 'landmark', color: 'south-korea' },
      'siheung-0627': { at: P.siheung, icon: 'tent', color: 'south-korea' },
      'daejeon-0627': { at: P.daejeon, icon: 'landmark', color: 'south-korea' },
      'gimpo-0627': { at: P.gimpo, icon: 'plane', color: 'south-korea' },
    } },
  'han-bridges': { dir: '040', markers: {
    'seoul-0628': { at: P.seoul, icon: 'landmark', color: 'south-korea', note: 'Streets jammed with lorries, guns and people, 28 June' },
    'miari-0628': { at: P.miari, icon: 'shield', color: 'south-korea', note: 'Southern troops still hold as the bridges blow, 28 June' },
    'han-road-bridge-0628': { at: P.roadBridge, icon: 'unlink', color: 'south-korea' },
    'han-rail-bridges-0628': { at: P.railBridge, icon: 'unlink', color: 'south-korea' },
    'gwangjin-bridge-0628': { at: P.gwangjin, icon: 'unlink', color: 'south-korea' },
  } },
  // one icon for the killings of both sides; the colour is the side that holds the place
  'killings-behind-the-armies': { dir: '050', markers: {
    'seoul-hospital-0628': { at: P.hospital, icon: 'skull', color: 'north-korea' },
    'cheongwon-1950': { at: P.cheongju, icon: 'skull', color: 'south-korea' },
    'ulsan-1950': { at: P.ulsan, icon: 'skull', color: 'south-korea' },
  } },
  'american-troops-allowed': { dir: '060',
    routes: {
      // the flight is the great circle from Tokyo to Suwon, since no source gives its line, and crosses the sea; the
      // drive goes from Suwon by Anyang to the rise at Yeongdeungpo (020.58)
      'macarthur-1950-tokyo-han': route('General MacArthur flies from Tokyo to Suwon and drives to the Han, 29 June 1950', 'usa',
        [...arc(P.tokyo, P.suwon, 12), P.anyang, P.hanFront]),
    },
    markers: {
      'suwon-0630': { at: P.suwon, icon: 'plane', color: 'south-korea' },
      'han-front-0630': { at: P.hanFront, icon: 'binoculars', color: 'south-korea' },
      'tokyo-0630': { at: P.tokyo, icon: 'radio', color: 'usa' },
      'busan-0630': { at: P.busan, icon: 'anchor', color: 'south-korea' },
    } },
  'line-on-the-han': { dir: '070',
    routes: {
      // from the ferry at Mapo over the island of Yeouido to the dyke at Yeongdeungpo (020.75, 020.76)
      'fourth-division-1950-han-yeongdeungpo': route('The northern 4th Division crosses the Han to Yeongdeungpo, 1–3 July 1950', 'north-korea',
        [P.mapo, P.yeouido, P.yeongdeungpo]),
      // over the railway bridge to Noryangjin and along the road (020.79); that they start at Yongsan, at the north end
      // of the bridge, is inferred
      'northern-tanks-1950-han-yeongdeungpo': route('Northern tanks cross the Han railway bridge to Yeongdeungpo, 3 July 1950', 'north-korea',
        [P.yongsan, [126.953, 37.521], P.railBridge, P.noryangjin, [126.925, 37.513], P.yeongdeungpo]),
      // by Siheung, the way of the Capital Division, to Anyang (020.81)
      'southern-army-1950-yeongdeungpo-anyang': route('The southern divisions fall back from the Han to Anyang, 3 July 1950', 'south-korea',
        [P.yeongdeungpo, [126.897, 37.485], P.siheung, P.anyang]),
    },
    markers: {
      'seoul-0701': { at: P.seoul, icon: 'landmark', color: 'north-korea' },
      'yeongdeungpo-0701': { at: P.yeongdeungpo, icon: 'shield', color: 'south-korea' },
      'han-rail-bridge-0701': { at: P.railBridge, icon: 'train-front', color: 'north-korea' },
      'siheung-0701': { at: P.siheung, icon: 'tent', color: 'south-korea' },
      'suwon-0701': { at: P.suwon, icon: 'flag', color: 'south-korea' },
    } },
};

// n + 1 points of the great circle from a to b
function arc(a, b, n) {
  const r = Math.PI / 180, v = ([x, y]) => [Math.cos(y * r) * Math.cos(x * r), Math.cos(y * r) * Math.sin(x * r), Math.sin(y * r)];
  const A = v(a), B = v(b), w = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]);
  return Array.from({ length: n + 1 }, (_, i) => {
    if (i === 0) return a;
    if (i === n) return b;
    const s = Math.sin((1 - i / n) * w) / Math.sin(w), t = Math.sin(i / n * w) / Math.sin(w);
    const [x, y, z] = [0, 1, 2].map(k => s * A[k] + t * B[k]);
    return [+(Math.atan2(y, x) / r).toFixed(3), +(Math.atan2(z, Math.hypot(x, y)) / r).toFixed(3)];
  });
}

// the plan's zones, then those the patches add, then each zone's stage in its place
const zonesOf = id => {
  const list = [...maps[id].zones];
  const patch = patches[id];
  for (const z of (Array.isArray(patch) ? patch : patch?.zones) || []) {
    const zone = typeof z === 'string' ? z : z.id;
    if (!list.includes(zone)) list.push(zone);
  }
  return list.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) || z);
};
const same = (a, b, what) => { if (a.join() !== b.join()) throw new Error(`${what}: the plan has ${a}, the script ${b}`); };

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Seoul and the Han"\n');
for (const p of plan.filter(x => !x.phase_of)) {
  const page = pages[p.id], map = maps[p.id], routes = page.routes || {};
  same(p.markers, Object.keys(page.markers), p.id);
  same((map.routes || []).map(r => r.id), Object.keys(routes), p.id);
  const dir = path.join(SEC, `${page.dir}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\n` +
    `when: ${p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: [${Object.keys(routes).join(', ')}]\nmarkers: [${p.markers.join(', ')}]\n`;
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
    m += `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n  color: ${d.color}\n` +
      (image ? `  image: ${image.name}\n` : '') + `  label: ${q(own.name)}\n  note: ${q(d.note || own.note)}\n` +
      (own.rank ? `  rank: ${own.rank}\n` : '');
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, f] of Object.entries(routes)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
console.log('section 020: wrote', Object.keys(pages).length, 'pages');
