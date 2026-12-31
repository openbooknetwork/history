// Writes the page files, routes and markers of section 060, behind-the-nakdong. Run from the repo root:
//   node content/korea-invasion-1950/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-invasion-1950/.plan/060-behind-the-nakdong/{pages,map,text}.yaml: titles, dates,
// frames, zones, labels, notes, sources and images are read from it, and the stages of the zones from
// .plan/stages.yaml. The points between two stations follow the numbered roads of today that join them (OpenStreetMap,
// 31 December 2026), thinned to about 700 m, unless the comment over a route says otherwise.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-invasion-1950';
const PLAN = `${STORY}/.plan/060-behind-the-nakdong`;
const SEC = `${STORY}/pages/060-behind-the-nakdong`;
const HEAD = `# Written by ${STORY}/.plans/pages060.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

// Places, as the zone generator (zones.mjs, T) and the battle cards have them
const P = {
  suncheon: [127.49, 34.95], hadong: [127.751, 35.067], hoengcheon: [127.809, 35.107], jinju: [128.108, 35.19],
  // a mile and a half east of Hadong, where the battle card stands
  hadongPass: [127.778, 35.07],
  // the village Noryang-ri of Hadong county, by OpenStreetMap
  noryang: [127.8776, 34.9517],
  daejeon: [127.427, 36.328], geumsan: [127.488, 36.108], anui: [127.81, 35.635], geochang: [127.91, 35.687],
  // the village of the name on the road to Hapcheon, by OpenStreetMap: about 15 miles by road from Geochang
  sanjeri: [128.094, 35.6645],
  hapcheon: [128.165, 35.566], sangju: [128.159, 36.411], gimcheon: [128.12, 36.12], uiryeong: [128.268, 35.308],
  // the bridges, on the river's line; the town of Waegwan stands on the east bank
  waegwan: [128.392, 35.987], waegwanTown: [128.423, 35.975],
  goryeong: [128.264, 35.726], goryeongBridge: [128.388, 35.76], daegu: [128.60, 35.87], masan: [128.57, 35.21],
  busan: [129.04, 35.103], yeongdeok: [129.365, 36.415],
  // the hills four miles south of Jinju, and a point ten miles on by the Masan road
  hillsSouth: [128.09, 35.135], jinjuPass: [128.237, 35.192],
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });

// The markers that two pages of the section show: ids are global, so each is written once, in shared/markers.yaml, in
// a block of this script's own. The rest of that file is left as it is. They have a label and no note, since the
// pages that show them have different days.
const SHARED = {
  jinju: { at: P.jinju, icon: 'flag', color: 'south-korea' },
  hadong: { at: P.hadong, icon: 'flag', color: 'north-korea' },
  masan: { at: P.masan, icon: 'flag', color: 'south-korea' },
  busan: { at: P.busan, icon: 'anchor', color: 'south-korea' },
};

const pages = {
  hadong: { dir: '010',
    routes: {
      // by Gwangyang and over the Seomjin below Hadong, the main road between the towns; no source gives the road, and its
      // points are set by hand, since the fetched roads had a gap here
      'northern-sixth-1950-hadong': route('The northern 6th Division moves from Suncheon by Hadong to the pass, 25–27 July 1950', 'north-korea',
        [P.suncheon, [127.585, 34.972], [127.64, 34.975], [127.69, 34.99], [127.735, 35.02], [127.74, 35.055], P.hadong, P.hadongPass]),
      // south through Konyang and north to the main road at Wonjon, round the impassable ford (Appleman, chapter 13);
      // the points as far as Wonjon are set by hand between the places
      'twenty-ninth-infantry-1950-hadong': route('An American battalion of the 29th Infantry moves from Jinju to the Hadong pass, 26–27 July 1950', 'usa',
        [P.jinju, [128.09, 35.13], [128.055, 35.09], [128.02, 35.073], [127.981, 35.068], [127.94, 35.085], [127.922, 35.108],
          [127.892, 35.117], [127.85, 35.111], P.hoengcheon, [127.79, 35.088], P.hadongPass]),
      // to Noryang on the strait opposite Namhae, where the fishing boat took the men on board: Appleman's "Noryangjin"
      // (chapter 13). His "five miles south of Hadong" does not fit the village, which lies some 17 km south-east of the
      // town; the line keeps to the place he names. No source gives the path: its points are thinned from a walking route
      // of today over the OpenStreetMap paths, all on land
      'hadong-survivors-1950-coast': route('American survivors go from the Hadong pass south to the coast, 27 July 1950', 'usa',
        [P.hadongPass, [127.784, 35.059], [127.788, 35.041], [127.787, 35.029], [127.804, 35.029], [127.818, 35.023],
          [127.818, 35.012], [127.83, 35.005], [127.835, 34.994], [127.84, 34.983], [127.841, 34.969], [127.842, 34.962],
          [127.853, 34.956], [127.86, 34.949], [127.871, 34.948], P.noryang]),
    },
    markers: {
      hadong: SHARED.hadong,
      'hadong-pass': { at: P.hadongPass, icon: 'mountain', color: 'north-korea' },
      jinju: SHARED.jinju,
    } },
  geochang: { dir: '020',
    routes: {
      // from Geumsan by Muju, Jangye and the pass west of Anui, the main road between the two; no source gives it
      'northern-fourth-1950-geochang': route('The northern 4th Division moves from Daejeon by Geumsan and Anui to Geochang, 23–29 July 1950', 'north-korea',
        [P.daejeon, [127.483, 36.265], [127.477, 36.244], [127.491, 36.215], [127.472, 36.181], [127.476, 36.151], P.geumsan,
          [127.506, 36.082], [127.555, 36.063], [127.597, 36.0], [127.646, 35.982], [127.66, 35.966], [127.656, 35.942],
          [127.679, 35.924], [127.684, 35.881], [127.6, 35.772], [127.603, 35.731], [127.654, 35.727], [127.689, 35.693],
          [127.684, 35.661], [127.746, 35.62], [127.769, 35.617], P.anui, [127.845, 35.69], P.geochang]),
      'thirty-fourth-infantry-1950-sanje-ri': route('The American 34th Infantry falls back from Geochang to Sanje-ri, 29 July 1950', 'usa',
        [P.geochang, [127.942, 35.671], [127.962, 35.635], [128.056, 35.632], P.sanjeri]),
    },
    markers: {
      geochang: { at: P.geochang, icon: 'flag', color: 'north-korea' },
      daejeon: { at: P.daejeon, icon: 'flag', color: 'north-korea' },
      hapcheon: { at: P.hapcheon, icon: 'shield', color: 'south-korea' },
      sangju: { at: P.sangju, icon: 'tent', color: 'south-korea' },
    } },
  jinju: { dir: '030',
    routes: {
      // the main road by the pass, Hoengcheon and Wonjon, over the Nam west of the town
      'northern-sixth-1950-jinju': route('The northern 6th Division moves from Hadong to Jinju, 29–31 July 1950', 'north-korea',
        [P.hadong, P.hadongPass, [127.79, 35.088], P.hoengcheon, [127.85, 35.111], [127.892, 35.117], [127.922, 35.108],
          [127.967, 35.118], [127.99, 35.14], [128.02, 35.137], [128.045, 35.156], [128.052, 35.178], [128.08, 35.196], P.jinju]),
      // north of the Nam and of its bends the whole way: set by hand against the river of .plan/ground/nam.geojson, since the
      // fetched roads run far round
      'nineteenth-infantry-1950-uiryeong': route('The 2nd Battalion, American 19th Infantry, falls back to Uiryeong, 31 July 1950', 'usa',
        [P.jinju, [128.115, 35.235], [128.15, 35.262], [128.19, 35.28], [128.235, 35.29], P.uiryeong]),
      // to the Masan road and ten miles along it
      'nineteenth-infantry-1950-jinju-pass': route('The 1st Battalion, American 19th Infantry, falls back to the Jinju pass, 31 July 1950', 'usa',
        [P.hillsSouth, [128.105, 35.15], [128.171, 35.161], [128.218, 35.169], P.jinjuPass]),
    },
    together: [['nineteenth-infantry-1950-uiryeong', 'nineteenth-infantry-1950-jinju-pass']],
    markers: {
      ...SHARED,
    } },
  'behind-the-nakdong': { dir: '040',
    routes: {
      // by road to Waegwan; from there by rail, along the main line by Daegu, Cheongdo and Miryang to Samnangjin and the
      // branch over the river to Masan: Appleman gives the railway and no station, and this is the line that joins them.
      // The points of the railway are set by hand, not taken from a map
      'twenty-fifth-division-1950-masan': route('The American 25th Division moves from Sangju by Gimcheon and Waegwan to Masan, 2–3 August 1950', 'usa',
        [P.sangju, [128.15, 36.365], [128.135, 36.333], [128.09, 36.287], [128.098, 36.258], [128.137, 36.213], [128.16, 36.18],
          P.gimcheon, [128.17, 36.11], [128.237, 36.093], [128.274, 36.065], [128.359, 36.041], P.waegwan, P.waegwanTown,
          [128.50, 35.92], [128.60, 35.878], [128.73, 35.82], [128.735, 35.65], [128.76, 35.49], [128.84, 35.40],
          [128.73, 35.305], [128.62, 35.255], P.masan]),
      'twenty-fourth-division-1950-goryeong': route('The 21st Infantry, American 24th Division, falls back by Hapcheon and Goryeong over the Nakdong, 2–3 August 1950', 'usa',
        [P.sanjeri, [128.118, 35.657], [128.126, 35.634], [128.145, 35.639], [128.164, 35.617], [128.175, 35.587], P.hapcheon,
          [128.195, 35.609], [128.208, 35.649], [128.239, 35.67], P.goryeong, [128.30, 35.735], [128.345, 35.745], P.goryeongBridge]),
    },
    together: [['twenty-fifth-division-1950-masan', 'twenty-fourth-division-1950-goryeong']],
    markers: {
      waegwan: { at: P.waegwan, icon: 'unlink', color: 'south-korea' },
      'goryeong-bridge': { at: P.goryeongBridge, icon: 'unlink', color: 'south-korea' },
      daegu: { at: P.daegu, icon: 'landmark', color: 'south-korea' },
      busan: SHARED.busan, masan: SHARED.masan,
      yeongdeok: { at: P.yeongdeok, icon: 'shield', color: 'south-korea' },
    } },
};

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
// routes travelled at the same time stand in a list of their own and count as one leg
const listed = (ids, together = []) => ids.flatMap(id => {
  const group = together.find(g => g.includes(id));
  return !group ? [id] : group[0] === id ? [`[${group.join(', ')}]`] : [];
}).join(', ');

const entry = (id, d, own) => {
  const image = plan.flatMap(x => (x.markers.includes(id) && texts[x.id].images) || []).find(i => i.on === `marker ${id}`);
  return `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n  color: ${d.color}\n` +
    (image ? `  image: ${image.name}\n` : '') + `  label: ${q(own.name)}\n` +
    (own.note ? `  note: ${q(own.note)}\n` : '') + (own.rank ? `  rank: ${own.rank}\n` : '');
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Behind the Nakdong"\n');
for (const p of plan) {
  const page = pages[p.id], map = maps[p.id], ids = Object.keys(page.routes);
  same(p.markers, Object.keys(page.markers), p.id);
  same(map.routes.map(r => r.id), ids, p.id);
  const dir = path.join(SEC, `${page.dir}-${p.id}`);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\n` +
    `when: ${p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: [${listed(ids, page.together)}]\nmarkers: [${p.markers.join(', ')}]\n`;
  if (p.battles?.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  y += 'map_sources:\n  - text: "Roads: © OpenStreetMap contributors, ODbL"\n    url: https://www.openstreetmap.org/copyright\n';
  fs.writeFileSync(file, y);
  const m = HEAD + p.markers.filter(id => !SHARED[id]).map(id => entry(id, page.markers[id], map.markers[id])).join('');
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, f] of Object.entries(page.routes)) {
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
const OPEN = `# section 060: written by ${STORY}/.plans/pages060.mjs\n`, CLOSE = '# section 060: the end\n';
const FILE = `${STORY}/shared/markers.yaml`;
const block = OPEN + Object.keys(SHARED).map(id =>
  entry(id, SHARED[id], maps[plan.find(x => x.markers.includes(id)).id].markers[id])).join('') + CLOSE;
const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';
const from = old.indexOf(OPEN), to = old.indexOf(CLOSE);
fs.writeFileSync(FILE, from < 0 ? old + (old && !old.endsWith('\n') ? '\n' : '') + block
  : old.slice(0, from) + block + old.slice(to + CLOSE.length));
console.log('section 060: wrote', plan.length, 'pages');
