// Writes the page files, routes and markers of section 040, roads-cut-behind. Run from the repo root:
//   node content/korea-chosin-and-the-chinese/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-chosin-and-the-chinese/.plan/040-roads-cut-behind/{pages,map,text}.yaml: titles,
// dates, frames, zones, labels, notes, ranks, sources and images are read from it, and the stages of the zones from
// .plan/stages.yaml. A `note` or a `label` given here stands in place of the plan's, to say by itself whom it means.
// The phase pages of kunu-ri-1950, after 050, are the battle implementor's.
//
// Heights and hills are read from the terrain tiles the map shades its relief with.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-chosin-and-the-chinese';
const PLAN = `${STORY}/.plan/040-roads-cut-behind`;
const SEC = `${STORY}/pages/040-roads-cut-behind`;
const HEAD = `# Written by ${STORY}/.plans/pages040.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

const P = {
  // the coordinates of the Wikipedia articles on the two battles
  toktong: [127.161, 40.394], yudam: [127.112, 40.480], hagaru: [127.249, 40.384], eastHill: [127.259, 40.387],
  kotori: [127.300, 40.284], samso: [125.947, 39.588],
  // no source places it: inside the ring of the zone, north of the road (040.2), where its battle card stands
  fox: [127.172, 40.411],
  // no source places it: at the south-west side of the village, inside the ring
  airstrip: [127.240, 40.375],
  // on the water of the south end, by the outline of the lake in OpenStreetMap
  reservoirSouth: [127.250, 40.420],
  // no source gives its coordinates: halfway up the road, some four miles out (040.45, 040.46), on the floor of the
  // valley, the same point as in pages050.mjs
  hellFire: [127.284, 40.338],
  // the summit of 1,234 metres in the terrain tiles, east of the road and under two miles north of Koto-ri (040.44)
  hill1236: [127.303, 40.311],
  // Kunu-ri, Kaechon, the station Yongwon, the pass and the command post as the plan of kunu-ri-1950 places them
  kunuri: [125.890, 39.702], kaechon: [125.970, 39.675], yongwon: [125.863, 39.582], pass: [125.869, 39.589],
  commandPost: [125.897, 39.629],
  // the towns of today: Anju as on the pages of section 020, Tokchon as on those of 030, Sunchon and Tokyo by Wikidata
  anju: [125.655, 39.622], tokchon: [126.310, 39.760], sunchon: [125.933, 39.417], tokyo: [139.692, 35.689],
};

const route = (name, color, coordinates) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color }, geometry: { type: 'LineString', coordinates } });

// the base map has no lake under 100 km2, so a page that shows the reservoir draws it from the ground file of the battle
// east of it, as pages030.mjs does for east-of-the-reservoir
const RESERVOIR = { file: `${STORY}/.plan/030-the-great-attack/battles/east-of-chosin-1950-ground.geojson`,
  id: 'reservoir', name: 'The Chosin Reservoir, frozen' };
// a ring cut to the page's frame, to keep the page light: the box is the bbox grown by its own size on each side, which
// no screen's opening view reaches past (story/validators/view.py), so no cut edge shows
const cut = (ring, [w, s, e, n]) => {
  const dx = e - w, dy = n - s;
  let out = ring.slice(0, -1);
  for (const [axis, edge, sign] of [[0, w - dx, 1], [0, e + dx, -1], [1, s - dy, 1], [1, n + dy, -1]]) {
    const inside = c => sign * (c[axis] - edge) >= 0;
    out = out.flatMap((b, i) => {
      const a = out.at(i - 1);
      if (inside(a) === inside(b)) return inside(b) ? [b] : [];
      const t = (edge - a[axis]) / (b[axis] - a[axis]);
      const at = [0, 1].map(k => (k === axis ? edge : a[k] + t * (b[k] - a[k]))).map(v => +v.toFixed(5));
      return inside(b) ? [at, b] : [at];
    });
  }
  return [...out, out[0]];
};

// a marker both sides stand on, or nobody holds, has no family's colour
const pages = {
  'fox-hill': { dir: '010', water: RESERVOIR,
    routes: {
      // reconstruction, the same line as marines-1950-over-toktong in pages050.mjs: from Hill 1419 south-east across two
      // valleys, the drift to the south-west up the eastern slope of Hill 1520, then east by the north of Hill 1653 to
      // the ridge north of Fox Hill. The US Marine history, chapter XII, names the hills and the turns. 1419 is
      // Wikipedia's point, 1653 the summit of 1,654 m at 127.154, 40.4145 in the terrain tiles, and 1520 the height
      // beside the road west of it; the line between them is inferred
      'davis-battalion-1950-fox-hill': route("Davis's US marine battalion crosses the mountains to Fox Hill, 1–2 December 1950", 'usa',
        [P.yudam, [127.120, 40.455], [127.135, 40.428], [127.141, 40.424], [127.146, 40.418], [127.1435, 40.4135],
          [127.149, 40.4155], [127.156, 40.418], [127.165, 40.416], [127.171, 40.413], P.fox]),
    },
    markers: {
      'toktong-pass-november': { at: P.toktong, icon: 'mountain', color: 'north-korea' },
      'fox-hill': { at: P.fox, icon: 'shield' },
      'yudam-ni-late-november': { at: P.yudam, icon: 'tent', color: 'un-held' },
      'hagaru-ri-toktong': { at: P.hagaru, icon: 'package', color: 'un-held' },
    } },
  'hagaru-ri': { dir: '020', water: RESERVOIR, markers: {
    'hagaru-ri-perimeter': { at: P.hagaru, icon: 'shield', color: 'un-held', note: 'A ring of more than 6 km, held from 28 November 1950' },
    'hagaru-ri-airstrip': { at: P.airstrip, icon: 'plane', color: 'un-held' },
    'east-hill-november': { at: P.eastHill, icon: 'mountain' },
    'chosin-reservoir-south': { at: P.reservoirSouth, icon: 'snowflake' },
  } },
  'samso-ri': { dir: '030',
    routes: {
      // south of Tokchon, then west through the hills south of the Tokchon road (040.27): only the ends are given
      '113th-division-1950-samso-ri': route('The Chinese 113th Division marches from Tokchon to Samso-ri, 27–28 November 1950', 'china',
        [P.tokchon, [126.300, 39.700], [126.290, 39.640], [126.250, 39.605], [126.190, 39.598], [126.130, 39.602],
          [126.070, 39.598], [126.010, 39.583], P.samso]),
      // only the ends are given (040.33)
      '337th-regiment-1950-yongwon': route('A Chinese regiment goes on from Samso-ri to Yongwon, late November 1950', 'china',
        [P.samso, [125.920, 39.579], [125.890, 39.577], P.yongwon]),
      // down the valley from Kaechon to the block (040.29, 040.30), a little aside of Samso-ri and on down the valley: the
      // way round is inferred
      '5th-cavalry-1950-samso-ri': route('The US 5th Cavalry runs into the block and goes round it to Sunchon, 28 November 1950', 'usa',
        [P.kaechon, [125.957, 39.645], [125.945, 39.612], [125.934, 39.598], [125.932, 39.582], [125.940, 39.563],
          [125.938, 39.510], [125.936, 39.460], P.sunchon]),
    },
    markers: {
      'samso-ri': { at: P.samso, icon: 'flag', color: 'north-korea' },
      'yongwon-samso-ri': { at: P.yongwon, icon: 'signpost', note: 'Chinese troops take it after Samso-ri, late November 1950' },
      'kunu-ri-samso-ri': { at: P.kunuri, icon: 'signpost', color: 'un-held' },
      'sunchon-samso-ri': { at: P.sunchon, icon: 'flag', color: 'un-held', note: 'The US 5th Cavalry gathers after dark, 28 November 1950' },
      'tokchon-late-november': { at: P.tokchon, icon: 'flag', color: 'north-korea', note: 'A Chinese division sets out, evening of 27 November 1950' },
      // far outside the frame on purpose: the plan says why
      'tokyo-conference': { at: P.tokyo, icon: 'landmark' },
    } },
  'hell-fire-valley': { dir: '040',
    routes: {
      // the road of today, simplified, along the floor of the valley of the Changjin, as in pages050.mjs the other way
      'drysdale-1950-hagaru-ri': route("Drysdale's British and American column goes from Koto-ri to Hagaru-ri, 29 November 1950", 'britain',
        [P.kotori, [127.300, 40.300], [127.290, 40.309], [127.294, 40.330], P.hellFire, [127.2754, 40.344],
          [127.266, 40.357], [127.250, 40.364], P.hagaru]),
    },
    markers: {
      'koto-ri-november': { at: P.kotori, icon: 'tent', color: 'un-held' },
      'hell-fire-valley': { at: P.hellFire, icon: 'flame' },
      'hill-1236': { at: P.hill1236, icon: 'mountain' },
      'hagaru-ri-drysdale': { at: P.hagaru, icon: 'shield', color: 'un-held' },
    } },
  'road-from-kunu-ri': { dir: '050', markers: {
    'kunu-ri-late-november': { at: P.kunuri, icon: 'shield', color: 'un-held', note: 'The US 2nd Division covers the retreat, 29 November 1950' },
    'sunchon-late-november': { at: P.sunchon, icon: 'flag', color: 'un-held', note: "The end of the US 2nd Division's way out to the south" },
    'sunchon-road-pass': { at: P.pass, icon: 'mountain', color: 'north-korea' },
    'second-division-command-post': { at: P.commandPost, icon: 'tent', color: 'un-held', label: 'US 2nd Division command post' },
    'anju-late-november': { at: P.anju, icon: 'signpost', color: 'un-held' },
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

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Roads Cut Behind"\n');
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
  if (page.water) {
    const { file: ground, id, name } = page.water;
    y += 'map_sources:\n  - text: "Reservoir: © OpenStreetMap contributors, ODbL"\n    url: https://www.openstreetmap.org/copyright\n' +
      'emblem:\n  kind: battle-plan\n  water:\n' + JSON.parse(fs.readFileSync(ground, 'utf8')).features
      .map(f => `    - { area: ${JSON.stringify(cut(f.geometry.coordinates[0], map.bbox))}, id: ${id}, name: ${q(name)} }\n`).join('');
  }
  fs.writeFileSync(file, y);
  let m = HEAD;
  for (const id of p.markers) {
    const d = page.markers[id], own = map.markers[id];
    const image = (texts[p.id].images || []).find(i => i.on === `marker ${id}`);
    const entry = `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n` + (d.color ? `  color: ${d.color}\n` : '') +
      (image ? `  image: ${image.name}\n` : '') + `  label: ${q(d.label || own.name)}\n` + (d.note || own.note ? `  note: ${q(d.note || own.note)}\n` : '') +
      (own.rank ? `  rank: ${own.rank}\n` : '');
    m += entry;
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, f] of Object.entries(routes)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
console.log('section 040: wrote', Object.keys(pages).length, 'pages');
