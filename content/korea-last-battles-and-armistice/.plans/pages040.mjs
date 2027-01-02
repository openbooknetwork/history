// Writes the page files, markers and the route of section 040, last-summer, but for the phase pages, which the
// battle's own generator writes into the folders 050 to 070. Run from the repo root:
//   node content/korea-last-battles-and-armistice/.plans/pages040.mjs
// Each file it writes opens with a comment naming this script: change a page here and run it again, never by hand.
// The plan is .plan/040-last-summer/{pages,map,text}.yaml: titles, dates, frames, zones, labels, notes, sources and
// images are read from it, and the stages of the zones from .plan/stages.yaml.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-last-battles-and-armistice';
const PLAN = `${STORY}/.plan/040-last-summer`, SEC = `${STORY}/pages/040-last-summer`;
const HEAD = `# Written by ${STORY}/.plans/pages040.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null;
const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

// Places. Outpost Harry, Jackson Heights, Pork Chop, Old Baldy and Panmunjom stand at the coordinates of their articles
// in .wikipedia/; the towns at the points of this story's zones.mjs and of the Korea stories before it.
const P = {
  harry: [127.2931, 38.3184],
  // the article's point, 2.3 miles northwest of Outpost Harry, where Hermes has two and a half (040.20)
  jackson: [127.254, 38.333],
  porkChop: [127.0194, 38.2414], oldBaldy: [127.0036, 38.2286], panmunjom: [126.665, 37.96],
  cheorwon: [127.203, 38.254], gimhwa: [127.46, 38.29], kumsong: [127.5945, 38.4206],
  seoul: [126.978, 37.566], busan: [129.04, 35.10], masan: [128.568, 35.197], nonsan: [127.10, 36.20],
  // Sangmudae: no file says where it lies; by Gwangju is inferred, as map.yaml says
  gwangju: [126.85, 35.16],
  // ten miles northwest of Heartbreak Ridge, on the main line (040.7): inferred; the card of the battle stands here
  hill973: [127.835, 38.382],
  // beside it on the same ridge, four miles northwest of Christmas Hill (040.7): inferred
  hill882: [127.850, 38.377],
  // on the line of 10 June, six miles from Hill 973 (040.9): inferred
  capitol: [127.728, 38.4035],
  // on the river as .plan/ground/bukhan.geojson has it, where it leaves its way south and turns sharply east (040.11)
  bend: [127.7566, 38.3496],
};

const route = (name, color, coords) => ({ type: 'Feature', properties: { name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

// A marker whose holder is `contested` has no colour of a family. A `note` here stands in place of the plan's.
const pages = {
  'the-june-offensive': { dir: '010',
    routes: {
      // from Hill 973 back to the east bank of the Bukhan at the bend (040.7, 040.11). Only the two ends are given: the
      // way between is inferred, and stays north of the river's loop at 127.781 E, so that it crosses no water
      'chinese-1953-june-bukhan': route('The Chinese drive the South Koreans from Hill 973 back to the Bukhan, 10–15 June 1953', 'china',
        [P.hill973, [127.818, 38.370], [127.797, 38.359], [127.777, 38.3545], [127.7595, 38.3515]]),
    },
    markers: {
      'kumsong-june': { at: P.kumsong, icon: 'house', color: 'north-korea' },
      'bukhan-june': { at: P.bend, icon: 'waves', color: 'south-korea' },
      'hill-973': { at: P.hill973, icon: 'mountain' },
      'hill-882': { at: P.hill882, icon: 'mountain' },
      'capitol-hill-june': { at: P.capitol, icon: 'mountain', color: 'south-korea' },
    } },
  'outpost-harry': { dir: '020',
    markers: {
      'outpost-harry': { at: P.harry, icon: 'mountain' },
      'jackson-heights-june': { at: P.jackson, icon: 'mountain', color: 'north-korea' },
      'cheorwon-june': { at: P.cheorwon, icon: 'house', color: 'south-korea' },
      'gimhwa-june': { at: P.gimhwa, icon: 'house', color: 'south-korea' },
    } },
  'rhee-frees-the-prisoners': { dir: '030',
    markers: {
      'busan-camp-june': { at: P.busan, icon: 'unlink', color: 'south-korea' },
      'masan-camp': { at: P.masan, icon: 'unlink', color: 'south-korea' },
      'nonsan-camp': { at: P.nonsan, icon: 'unlink', color: 'south-korea' },
      'sang-mu-dai-camp': { at: P.gwangju, icon: 'unlink', color: 'south-korea' },
      'seoul-june': { at: P.seoul, icon: 'landmark', color: 'south-korea' },
      // the plan's note gives 10 July too, the day the talks begin again, which pork-chop-the-crest tells on its day
      'panmunjom-june': { at: P.panmunjom, icon: 'ban', color: 'demilitarized', note: 'The talks stop here, 20 June 1953' },
    } },
  'pork-chop-in-july': { dir: '040',
    markers: {
      'pork-chop-july': { at: P.porkChop, icon: 'mountain' },
      'old-baldy-july': { at: P.oldBaldy, icon: 'mountain', color: 'north-korea' },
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Last Summer"\n');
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
    const note = d.note || own.note;
    const image = (texts[p.id].images || []).find(i => i.on === `marker ${id}`);
    m += `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n` + (d.color ? `  color: ${d.color}\n` : '') +
      (image ? `  image: ${image.name}\n` : '') + `  label: ${q(own.name)}\n` +
      (note ? `  note: ${q(note)}\n` : '') + (own.rank ? `  rank: ${own.rank}\n` : '');
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, f] of Object.entries(routes)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
console.log('section 040: wrote', Object.keys(pages).length, 'pages');
