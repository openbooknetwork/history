// Writes the page files, routes and markers of section 050, down-to-the-sea. Run from the repo root:
//   node content/korea-chosin-and-the-chinese/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-chosin-and-the-chinese/.plan/050-down-to-the-sea/{pages,map,text}.yaml: titles,
// dates, frames, zones, labels, notes, ranks, sources and images are read from it, and the stages of the zones from
// .plan/stages.yaml. A `note` given here stands in place of the plan's. No battle of this section has phase pages.
//
// Where a comment says "the road of today", the line is the main road in OpenStreetMap, simplified; that it runs as
// the road of 1950 did is inferred. No source gives a course at sea: each sea route is a reconstruction between ports.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-chosin-and-the-chinese';
const PLAN = `${STORY}/.plan/050-down-to-the-sea`;
const SEC = `${STORY}/pages/050-down-to-the-sea`;
const HEAD = `# Written by ${STORY}/.plans/pages050.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

// Places. WP is the article Battle_of_Chosin_Reservoir, OSM the place in OpenStreetMap
const P = {
  yudam: [127.112, 40.480], hagaru: [127.249, 40.384], kotori: [127.300, 40.284],       // WP, as in pages030.mjs
  hill1419: [127.135, 40.428], toktong: [127.161, 40.394], eastHill: [127.259, 40.387],  // WP
  bridge: [127.296, 40.232], hill1081: [127.326, 40.233], sudong: [127.324, 40.170],     // WP
  // no source gives its coordinates: a height of some 1,530 m in the elevation data, just east of the place where the
  // road turns from south to east, between Hill 1419 and the summit of 1,653 m at 127.154, 40.4145, Hill 1653
  hill1520: [127.1403, 40.4125],
  // the middle of the ring the zone generator draws for the company, below the battle card of Fox Hill
  foxHill: [127.172, 40.409],
  // Montross and Canzona have it about 8,000 yards south of Hagaru: measured down the road of today
  hellfire: [127.284, 40.338],
  // at the foot of the pass: on the road of today above Sudong, in the ground the zone generator draws for it
  chinhung: [127.301, 40.183],
  hamhung: [127.538, 39.917], pyongyang: [125.753, 39.020], chinnampo: [125.4115, 38.737], kyomipo: [125.646, 38.754], // OSM
  // the Taedong Bridge of today, in the middle of the river at Pyongyang: which bridges were the last no claim names
  taedong: [125.758, 39.012],
  wonsan: [127.428, 39.173], songjin: [129.1995, 40.674], busan: [129.075, 35.180], samcheok: [129.168, 37.444],      // OSM
  // the quarters of Hungnam by the port in OSM, and those named Soho, the Sohojin of the sources
  hungnam: [127.618, 39.836], sohojin: [127.652, 39.827],
  yonpo: [127.519, 39.791],                                                              // the village in OSM
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });

const pages = {
  'breakout-from-yudam-ni': { dir: '010',
    routes: {
      // reconstruction: from Hill 1419 south-east across two valleys, the drift to the south-west up the eastern slope
      // of Hill 1520, then east by the north of Hill 1653 to the ridge north of Fox Hill, the hill and the pass. It
      // keeps east of the road, which it meets only at the pass
      'marines-1950-over-toktong': route("Davis's US marines cross the mountains by night to Fox Hill, 1–2 December 1950", 'usa',
        [P.hill1419, [127.141, 40.424], [127.146, 40.418], [127.1435, 40.4135], [127.149, 40.4155], [127.156, 40.418],
          [127.165, 40.416], [127.171, 40.413], P.foxHill, [127.168, 40.401], P.toktong]),
      // the road of today, its hairpins left out, as in pages030.mjs the other way
      'marines-1950-yudam-ni-road': route('The US marines fight down the road from Yudam-ni to Hagaru-ri, 1–4 December 1950', 'usa',
        [P.yudam, [127.110, 40.458], [127.127, 40.454], [127.125, 40.410], [127.142, 40.399], [127.160, 40.403], P.toktong,
          [127.191, 40.403], [127.217, 40.400], [127.217, 40.391], [127.234, 40.383], P.hagaru]),
    },
    markers: {
      'yudam-ni-december': { at: P.yudam, icon: 'tent', color: 'un-held' },
      'hill-1520': { at: P.hill1520, icon: 'mountain', color: 'north-korea' },
      'toktong-pass-december': { at: P.toktong, icon: 'handshake', color: 'north-korea' },
      // with no note, and the rank its second page gives it
      'hagaru-ri-december': { at: P.hagaru, icon: 'tent', color: 'un-held', shared: true, rank: 2 },
    } },
  'pyongyang-given-up': { dir: '020',
    routes: {
      // reconstruction: over the Taedong and down the main road south of today by Chunghwa, then west to Kyomipo, the
      // western end of the line
      'eighth-army-1950-from-pyongyang': route('The US Eighth Army goes back from Pyongyang to a line from Kyomipo, 4–5 December 1950', 'usa',
        [P.pyongyang, P.taedong, [125.775, 39.005], [125.810, 38.971], [125.804, 38.918], [125.787, 38.879], [125.791, 38.858],
          [125.785, 38.789], [125.720, 38.765], P.kyomipo]),
    },
    markers: {
      'pyongyang-december': { at: P.pyongyang, icon: 'flame', color: 'north-korea' },
      'taedong-bridges': { at: P.taedong, icon: 'bomb', color: 'north-korea' },
      chinnampo: { at: P.chinnampo, icon: 'anchor', color: 'un-held' },
    } },
  'hagaru-ri-to-koto-ri': { dir: '030',
    routes: {
      // reconstruction: from the town to the foot of the hill and up its western slope
      'marines-1950-east-hill': route('The US 5th Marines attack East Hill, 6 December 1950', 'usa',
        [P.hagaru, [127.2525, 40.3835], [127.256, 40.385], P.eastHill]),
      // the road of today, as in pages030.mjs the other way
      'marines-1950-hagaru-ri-to-koto-ri': route('The US 1st Marine Division goes down the road to Koto-ri, 6–7 December 1950', 'usa',
        [P.hagaru, [127.250, 40.364], [127.266, 40.357], [127.2754, 40.344], P.hellfire, [127.294, 40.330], [127.290, 40.309],
          [127.300, 40.300], P.kotori]),
    },
    markers: {
      'hagaru-ri-december': { elsewhere: true },
      'east-hill-december': { at: P.eastHill, icon: 'mountain' },   // contested: no side's colour
      'hell-fire-valley-december': { at: P.hellfire, icon: 'flame', color: 'north-korea' },
      'koto-ri-december': { at: P.kotori, icon: 'tent', color: 'un-held', shared: true },
    } },
  'funchilin-pass': { dir: '040',
    routes: {
      // reconstruction: up the road from Chinhung-ni, then up the hill from its south-western nose
      'marines-1950-hill-1081': route('US marines climb Hill 1081 from Chinhung-ni, 8–9 December 1950', 'usa',
        [P.chinhung, [127.293, 40.190], [127.297, 40.198], [127.302, 40.204], [127.311, 40.217], [127.319, 40.227], P.hill1081]),
      // the road of today from Koto-ri over the pass by Chinhung-ni and Sudong to Hamhung, its hairpins left out
      'marines-1950-koto-ri-to-the-plain': route('The US 1st Marine Division crosses Funchilin Pass to Hamhung, 8–11 December 1950', 'usa',
        [P.kotori, [127.298, 40.268], [127.287, 40.259], [127.284, 40.253], [127.290, 40.240], P.bridge, [127.302, 40.226],
          [127.298, 40.213], [127.300, 40.204], [127.293, 40.190], P.chinhung, [127.308, 40.1705], P.sudong, [127.335, 40.161],
          [127.349, 40.145], [127.336, 40.131], [127.336, 40.111], [127.355, 40.100], [127.361, 40.077], [127.381, 40.0575],
          [127.423, 40.039], [127.4515, 40.0195], [127.469, 40.014], [127.471, 39.993], [127.491, 39.964], [127.502, 39.933],
          [127.521, 39.921], P.hamhung]),
    },
    markers: {
      'koto-ri-december': { elsewhere: true },
      'funchilin-bridge': { at: P.bridge, icon: 'wrench', color: 'north-korea' },
      'hill-1081': { at: P.hill1081, icon: 'mountain', color: 'north-korea' },
      'chinhung-ni-december': { at: P.chinhung, icon: 'flag', color: 'un-held' },
    } },
  // south of Hungnam three courses side by side: the ships from Songjin farthest out, those to Samcheok nearest the
  // coast. Mossman, ch. VIII, has the convoy from Songjin anchor at Hungnam on 10 and 11 December and then go on to
  // Busan, with no day of arrival: its line comes down the coast to the roads off Hungnam and turns south there
  'the-line-at-hungnam': { dir: '050',
    routes: {
      'south-korean-3rd-division-1950-from-songjin': route('Ships take the South Korean 3rd Division from Songjin by Hungnam to Busan, December 1950', 'south-korea',
        [[129.215, 40.660], [129.20, 40.42], [128.90, 40.12], [128.45, 39.88], [128.05, 39.78], [127.71, 39.78], [127.95, 39.65],
          [128.85, 39.10], [129.60, 38.25], [130.10, 37.00], [130.05, 36.00], [129.65, 35.25], [129.10, 35.07]]),
      'x-corps-1950-hungnam-to-busan': route('Ships take the US divisions of X Corps from Hungnam to Busan, 15–24 December 1950', 'usa',
        [[127.625, 39.815], [127.85, 39.60], [128.70, 39.00], [129.40, 38.20], [129.85, 37.00], [129.85, 36.00], [129.55, 35.30], [129.08, 35.07]]),
      'south-korean-i-corps-1950-to-samcheok': route('Ships take the South Korean I Corps from Hungnam to Samcheok, 17–20 December 1950', 'south-korea',
        [[127.625, 39.815], [127.80, 39.50], [128.50, 38.85], [129.00, 38.10], [129.25, 37.60], [129.205, 37.455]]),
    },
    markers: {
      'wonsan-december': { at: P.wonsan, icon: 'anchor', color: 'north-korea' },
      songjin: { at: P.songjin, icon: 'anchor', color: 'north-korea', note: 'South Korean troops taken off by 10 December' },
      'hungnam-december': { at: P.hungnam, icon: 'ship', color: 'un-held' },
      'yonpo-airfield': { at: P.yonpo, icon: 'plane', color: 'un-held' },
    } },
  'the-last-ships': { dir: '060',
    routes: {
      'refugees-1950-hungnam-to-geoje': route('The Meredith Victory sails with refugees from Hungnam by Busan to Geoje island, December 1950', 'civilians',
        [[127.625, 39.815], [127.85, 39.60], [128.70, 39.00], [129.40, 38.20], [129.85, 37.00], [129.85, 36.00], [129.55, 35.30],
          [129.08, 35.07], [128.90, 34.95], [128.75, 34.88]]),
    },
    markers: {
      'hungnam-port': { at: P.hungnam, icon: 'bomb', color: 'un-held' },
      sohojin: { at: P.sohojin, icon: 'users', color: 'un-held' },
      'busan-december': { at: P.busan, icon: 'anchor', color: 'south-korea' },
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

let shared = '';
fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Down to the Sea"\n');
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
    if (d.elsewhere) continue;
    const image = plan.flatMap(x => texts[x.id]?.images || []).find(i => i.on === `marker ${id}`);
    const entry = `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n` + (d.color ? `  color: ${d.color}\n` : '') +
      (image ? `  image: ${image.name}\n` : '') + `  label: ${q(own.name)}\n` + (d.note || own.note ? `  note: ${q(d.note || own.note)}\n` : '') +
      (d.rank || own.rank ? `  rank: ${d.rank || own.rank}\n` : '');
    if (d.shared) shared += entry; else m += entry;
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, f] of Object.entries(routes)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
// the markers that two pages show: ids are global, so each is written once, in this script's block of the story's file
const OPEN = `# section 050: written by ${STORY}/.plans/pages050.mjs\n`, CLOSE = '# section 050: the end\n';
const FILE = `${STORY}/shared/markers.yaml`;
const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';
const from = old.indexOf(OPEN), to = old.indexOf(CLOSE);
const block = OPEN + shared + CLOSE;
fs.writeFileSync(FILE, from < 0 ? old + (old && !old.endsWith('\n') ? '\n' : '') + block : old.slice(0, from) + block + old.slice(to + CLOSE.length));
console.log('section 050: wrote', Object.keys(pages).length, 'pages');
