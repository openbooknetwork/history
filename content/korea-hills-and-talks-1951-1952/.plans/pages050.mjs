// Writes the page files, routes and markers of section 050, war-for-outposts. Run from the repo root:
//   node content/korea-hills-and-talks-1951-1952/.plans/pages050.mjs
// Each file it writes in YAML opens with a comment naming this script: change a page here and run it again, never by
// hand. The titles, dates, boxes, zones, battles, labels, notes, ranks and sources are read from the plan,
// .plan/050-war-for-outposts/. This script holds the places, the line of the route, the icons and the colours.
//
// What the places rest on. Panmunjom, Old Baldy, Pork Chop Hill and Outpost Kelly stand at the coordinates of their
// articles in .wikipedia/. The rest stand where the zones of this story have them (zones.mjs, AT), which held each hill
// against the relief; Bunker Hill, Capitol Hill and Finger Ridge stand on their battle cards, within 200 m of that.
// A hill that changes hands on the day of its page, and a place of nobody's, has no colour of a side.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-hills-and-talks-1951-1952';
const PLAN = `${STORY}/.plan/050-war-for-outposts`;
const SEC = `${STORY}/pages/050-war-for-outposts`;
const HEAD = `# Written by ${STORY}/.plans/pages050.mjs. Change it there and run it again.\n`;
const TITLE = 'The War for the Outposts';
const q = s => JSON.stringify(s);
const load = f => yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA });
const maybe = f => fs.existsSync(f) ? load(f) ?? {} : {};

const P = {
  oldBaldy: [127.0036, 38.2286], porkChop: [127.0194, 38.2414], cheorwon: [127.205, 38.252],
  kumsong: [127.60, 38.43], capitol: [127.736, 38.402], finger: [127.7, 38.402],
  panmunjom: [126.665, 37.96], kaesong: [126.5528, 37.9717],
  bunker: [126.738, 37.967], siberia: [126.748, 37.968], stromboli: [126.772, 37.9915],
  kelly: [126.944, 38.14], hill105: [126.952, 38.14],
  // the western bend of the river, on its valley floor in the relief, a mile east of Outpost Kelly (050.59)
  imjinBend: [126.965, 38.1375],
  whiteHorse: [127.146, 38.299],
  // the peak of Hill 281 southwest of White Horse Hill, as Villahermosa has it in 2009 ("just southwest of White Horse Mountain");
  // Hermes writes southeast, where the relief has no hill of that height
  arrowhead: [127.1309, 38.2879],
};

const SIDE = { 'un-side': 'un-side', 'communist-side': 'communist-side', contested: null, none: null };

// The folder's number leaves a gap after bunker-hill for its three phase pages, 040 to 060.
const pages = {
  'old-baldy-in-the-rains': { dir: '010', markers: {
    'old-baldy-july-1952': [P.oldBaldy, 'mountain'], 'pork-chop-hill-july-1952': [P.porkChop, 'mountain'],
    'cheorwon-july-1952': [P.cheorwon, 'house'] } },
  'capitol-hill-the-outposts': { dir: '020', markers: {
    'capitol-hill-august-1952': [P.capitol, 'mountain'], 'kumsong-august-1952': [P.kumsong, 'house'] } },
  'bunker-hill': { dir: '030', markers: {
    'bunker-hill-august-1952': [P.bunker, 'target'], 'siberia-august-1952': [P.siberia, 'mountain'],
    'stromboli-august-1952': [P.stromboli, 'shield'], 'panmunjom-august-1952': [P.panmunjom, 'tent'] } },
  'capitol-hill-lost-and-won': { dir: '070', markers: {
    'capitol-hill-september-1952': [P.capitol, 'mountain'], 'kumsong-september-1952': [P.kumsong, 'house'] } },
  'finger-ridge': { dir: '080', markers: {
    'finger-ridge-september-1952': [P.finger, 'mountain'], 'capitol-hill-beside-finger-ridge': [P.capitol, 'mountain'] } },
  'outpost-kelly': { dir: '090',
    routes: ['third-battalion-65th-1952-outpost-kelly'],
    lines: {
      // K Company's side of the attack, from the east: that it came past Hill 105 is inferred from I Company, sent
      // behind that hill to take over its zone (050.67, 050.68)
      'third-battalion-65th-1952-outpost-kelly': ['The US 65th Regiment attacks from the east, 24 September 1952', 'usa',
        [P.hill105, [126.948, 38.1397], P.kelly]],
    },
    markers: {
      'outpost-kelly-september-1952': [P.kelly, 'shield'], 'hill-105-september-1952': [P.hill105, 'mountain'],
      'imjin-bend-september-1952': [P.imjinBend, 'waves'] } },
  'old-baldy-september': { dir: '100', markers: {
    'old-baldy-september-1952': [P.oldBaldy, 'mountain'], 'pork-chop-hill-september-1952': [P.porkChop, 'mountain'],
    'cheorwon-september-1952': [P.cheorwon, 'house'] } },
  'the-talks-stop': { dir: '110', markers: {
    'panmunjom-october-1952': [P.panmunjom, 'tent'], 'kaesong-october-1952': [P.kaesong, 'landmark'],
    'white-horse-hill-october-1952': [P.whiteHorse, 'swords'], 'arrowhead-october-1952': [P.arrowhead, 'shield'],
    'cheorwon-october-1952': [P.cheorwon, 'house'], 'kumsong-october-1952': [P.kumsong, 'house'] } },
};

const planPages = load(`${PLAN}/pages.yaml`), map = load(`${PLAN}/map.yaml`);
const texts = load(`${PLAN}/text.yaml`), battles = load(`${PLAN}/battles.yaml`);
const battleOf = Object.fromEntries(battles.map(b => [b.page, b.id]));
const patches = maybe(`${STORY}/.plan/zone-patches.yaml`), stages = maybe(`${STORY}/.plan/stages.yaml`);

// The plan's zones, then those of zone-patches.yaml, then each zone's stage for this page in its place.
const zonesOf = id => {
  const list = [...map[id].zones];
  for (const z of (patches.pages ?? patches)[id]?.zones ?? []) if (!list.includes(z)) list.push(z);
  return list.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};
const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), `${HEAD}title: ${q(TITLE)}\n`);
for (const p of planPages) {
  if (p.phase_of) continue;
  const d = pages[p.id], m = map[p.id], t = (texts.pages ?? texts)[p.id], routes = d.routes ?? [];
  const planned = (m.routes ?? []).map(r => r.id);
  if (routes.flat().sort().join() !== planned.sort().join()) throw new Error(`${p.id}: routes are not the plan's`);
  const dir = path.join(SEC, `${d.dir}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  const when = p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when;
  let y = `${HEAD}title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${when}\nbbox: [${m.bbox.join(', ')}]\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(routes)}\nmarkers: ${list(p.markers)}\n`;
  if (battleOf[p.id]) y += `battle: ${battleOf[p.id]}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + t.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  const images = Object.fromEntries((t.images ?? []).filter(i => i.on?.startsWith('marker ')).map(i => [i.on.slice(7), i.name]));
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + p.markers.map(id => {
    const [lnglat, icon] = d.markers[id], w = m.markers[id];
    if (!(w.holder in SIDE)) throw new Error(`${id}: no colour for the holder ${w.holder}`);
    const color = SIDE[w.holder];
    return `${id}:\n  lnglat: [${lnglat.join(', ')}]\n  icon: ${icon}\n` + (color ? `  color: ${color}\n` : '') +
      (images[id] ? `  image: ${images[id]}\n` : '') + `  label: ${q(w.name)}\n` +
      (w.note ? `  note: ${q(w.note)}\n` : '') + (w.rank ? `  rank: ${w.rank}\n` : '');
  }).join(''));
  for (const [id, [name, color, coordinates]] of Object.entries(d.lines ?? {})) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id, name, style: 'solid', arrows: true, color }, geometry: { type: 'LineString', coordinates } }) + '\n');
  }
}
console.log('section 050: wrote', Object.keys(pages).length, 'pages');
