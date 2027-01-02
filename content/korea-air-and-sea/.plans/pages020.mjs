// Writes the page files, the route and the markers of section 020, bombs-on-both-koreas. Run from the repo root:
//   node content/korea-air-and-sea/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones, labels, notes and ranks are the plan's, read from
// content/korea-air-and-sea/.plan/020-bombs-on-both-koreas/{pages,map,text}.yaml. The zone list takes the plan's
// zones, then those of zone-patches.yaml, then the stages of stages.yaml in the place of their zones.
// Here stand only the places, the icons and the line of the route, with what each rests on.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-air-and-sea', NAME = '020-bombs-on-both-koreas';
const SEC = path.join(STORY, 'pages', NAME), PLAN = path.join(STORY, '.plan');
const HEAD = '# Written by content/korea-air-and-sea/.plans/pages020.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);
const read = (f, none) => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) ?? none : none;

const TITLE = 'Bombs on Both Koreas';
const DIRS = {
  'bombs-on-yongsan': '010', 'the-refinery-at-wonsan': '020', 'bombers-at-waegwan': '030', 'napalm-on-wolmi-do': '040',
};

// Places. "article" is the Wikipedia article of the place.
const PLACES = {
  // Yongsan Station, whose yard was the target; the point of yongsan-yard in korea-invasion-1950
  'yongsan-seoul': { lnglat: [126.9646, 37.5298], icon: 'bomb' },
  // the article's point for the city: the plan names no point for the airfield
  'pyongyang-july': { lnglat: [125.7475, 39.0167], icon: 'plane' },
  // the town, as zones.mjs has it: the refinery lay on the shore on its south side, and no source gives a point
  'wonsan-refinery': { lnglat: [127.443, 39.153], icon: 'flame' },
  // the article
  'waegwan-august': { lnglat: [128.4028, 35.9828], icon: 'bomb' },
  // the article
  'hungnam-august': { lnglat: [127.6, 39.8333], icon: 'factory' },
  // the port, as zones.mjs has it; the article on Rason gives the middle of the whole city, north-east of the port
  'najin-august-1950': { lnglat: [130.3113, 42.2497], icon: 'anchor' },
  // the article on the massacre
  'no-gun-ri': { lnglat: [127.8803, 36.2153], icon: 'skull' },
  // the article
  'wolmi-do': { lnglat: [126.6023, 37.4723], icon: 'flame' },
  // the railway bridges over the Han, the point of han-rail-bridges-0628 in korea-invasion-1950
  'seoul-railway-bridge': { lnglat: [126.949, 37.518], icon: 'train-front' },
  // the town, a kilometre off the Chinese end of the bridge that the article on the Yalu River Broken Bridge puts at
  // 40.1149 N 124.3915 E, in the river: an estimate by that point. The airstrip was "near" Antung by the sources
  'antung-airstrip': { lnglat: [124.385, 40.125], icon: 'plane' },
  // 38°45' north, 123°35' east, by the American State Department (020.57)
  'yellow-sea-september': { lnglat: [123.5833, 38.75], icon: 'plane' },
};

// A reconstruction. It starts at sea about 60 miles north-east of Pohang (Field, the morning of 18 July), runs north
// over the Sea of Japan, and turns west to Wonsan as the aircraft flew. No source gives the place of the launch, so
// the turn is inferred. The last stretch keeps south of the Hodo peninsula and comes in over the harbour.
const ROUTES = {
  'valley-forge-1950-wonsan': {
    name: 'Valley Forge sails north and sends her aircraft against Wonsan, 18 July 1950', color: 'usa',
    line: [[130.16, 36.72], [130.18, 37.30], [130.00, 37.95], [129.60, 38.50], [129.05, 38.88], [128.40, 39.10], [127.85, 39.20], [127.56, 39.19], [127.443, 39.153]],
  },
};

const pages = read(path.join(PLAN, NAME, 'pages.yaml'));
const maps = read(path.join(PLAN, NAME, 'map.yaml'));
const texts = read(path.join(PLAN, NAME, 'text.yaml')).pages;
const patches = read(path.join(PLAN, 'zone-patches.yaml'), {});
const stages = Object.entries(read(path.join(PLAN, 'stages.yaml'), {}));

const zonesOf = id => {
  const list = [...maps[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!list.includes(z)) list.push(z);
  return list.map(z => stages.find(([, s]) => s.zone === z && s.pages.includes(id))?.[0] ?? z);
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), `${HEAD}title: ${q(TITLE)}\n`);
for (const p of pages) {
  const map = maps[p.id], text = texts[p.id];
  const dir = path.join(SEC, `${DIRS[p.id]}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  const routes = (map.routes ?? []).map(r => r.id);
  const file = path.join(dir, 'page.yaml');
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  fs.writeFileSync(file, HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\n`
    + `bbox: [${map.bbox.join(', ')}]\nzones: [${zonesOf(p.id).join(', ')}]\nroutes: [${routes.join(', ')}]\n`
    + `markers: [${p.markers.join(', ')}]\n`
    + (kept ? kept[0] : 'sources:\n' + text.sources.map(s => `  - ${q(s)}\n`).join('')));
  const image = id => text.images.find(i => i.on === `marker ${id}`)?.name;
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + p.markers.map(id => {
    const m = map.markers[id], at = PLACES[id];
    return `${id}:\n  lnglat: [${at.lnglat.join(', ')}]\n  icon: ${at.icon}\n`
      + (m.holder === 'none' ? '' : `  color: ${m.holder}\n`)
      + (image(id) ? `  image: ${image(id)}\n` : '')
      + `  label: ${q(m.name)}\n  note: ${q(m.note)}\n` + (m.rank ? `  rank: ${m.rank}\n` : '');
  }).join(''));
  for (const id of routes) {
    const { name, color, line } = ROUTES[id];
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id, name, style: 'solid', arrows: true, color },
      geometry: { type: 'LineString', coordinates: line } }) + '\n');
  }
}
console.log('section 020: wrote', pages.length, 'pages');
