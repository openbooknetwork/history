// Writes the page files and markers of section 040, camps-and-outposts. Run from the repo root:
//   node content/korea-hills-and-talks-1951-1952/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is .plan/040-camps-and-outposts/{pages,map,text,battles}.yaml. Titles, dates, frames, zones, sources,
// labels, notes and ranks are read from it; the places, the icons and the colours are set here. It takes the zones of
// .plan/zone-patches.yaml and the stages of .plan/stages.yaml where they are written. The section has no routes.
//
// geoje-1952 stands on four pages, so it is written in shared/markers.yaml, between the two lines SHARED_FROM and
// SHARED_TO: the rest of that file belongs to the other sections and stays as it is.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const yaml = createRequire(path.resolve('package.json'))('js-yaml');

const STORY = 'content/korea-hills-and-talks-1951-1952';
const PLAN = `${STORY}/.plan/040-camps-and-outposts`;
const SEC = `${STORY}/pages/040-camps-and-outposts`;
const HEAD = `# Written by ${STORY}/.plans/pages040.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) ?? {} : {};

const P = {
  // the point of the Wikipedia article on Geoje island
  geoje: [128.6183, 34.8581],
  // the camp at Gohyeon: the point of the Wikipedia article on the camp, where OpenStreetMap has its remains. No source
  // gives the site of a compound inside the camp, so Compounds 62 and 76 both stand here
  camp: [128.6243, 34.8758],
  // the Wikipedia articles on Panmunjom, Old Baldy and Pork Chop Hill
  panmunjom: [126.665, 37.96], oldBaldy: [127.0036, 38.2286], porkChop: [127.0194, 38.2414],
  // OpenStreetMap: the old town, by the party building of 1946, as in korea-road-to-war/.plans/pages030.mjs
  cheorwon: [127.2019, 38.2552],
  // a reconstruction: eight miles west and a little north of Cheorwon (040.38), at the point map.yaml gives
  eerie: [127.045, 38.27],
};

const UN = 'un-side', COMMUNIST = 'communist-side';
// A place that changes hands on its page, or is neutral, has no family's colour.
const pages = {
  'compound-62': { nnn: '010', markers: { 'compound-62-february': [P.camp, 'fence', UN] } },
  'who-wants-to-go-home': { nnn: '020', markers: { 'panmunjom-april': [P.panmunjom, 'tent'] } },
  'general-dodd': { nnn: '030', markers: {
    'compound-76-may': [P.camp, 'fence', UN], 'panmunjom-may': [P.panmunjom, 'tent'] } },
  'old-baldy-outposts': { nnn: '040', markers: {
    'cheorwon-june': [P.cheorwon, 'house', UN], 'old-baldy-june': [P.oldBaldy, 'mountain'],
    'pork-chop-june': [P.porkChop, 'mountain'], 'outpost-eerie': [P.eerie, 'mountain', COMMUNIST] } },
  'compound-76-cleared': { nnn: '050', markers: {
    'compound-76-june': [P.camp, 'fence', UN], 'panmunjom-june': [P.panmunjom, 'tent'] } },
};
const shared = { 'geoje-1952': [P.geoje, 'map-pin', UN] };

const plan = load(`${PLAN}/pages.yaml`).filter(p => !p.phase_of);
const maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const battles = Object.fromEntries(load(`${PLAN}/battles.yaml`).map(b => [b.page, b.id]));
const patches = load(`${STORY}/.plan/zone-patches.yaml`), stages = load(`${STORY}/.plan/stages.yaml`);
const zonesOf = id => {
  const ids = [...maps[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!ids.includes(z)) ids.push(z);
  return ids.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};
const marker = (id, [lnglat, icon, color]) => {
  const m = Object.values(maps).map(page => page.markers?.[id]).find(Boolean);
  if (!m) throw new Error('no marker ' + id + ' in map.yaml');
  return `${id}:\n  lnglat: [${lnglat.join(', ')}]\n  icon: ${icon}\n` + (color ? `  color: ${color}\n` : '') +
    `  label: ${q(m.name)}\n` + (m.note ? `  note: ${q(m.note)}\n` : '') + (m.rank ? `  rank: ${m.rank}\n` : '');
};
const list = a => '[' + a.join(', ') + ']';

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "Camps and Outposts"\n');
for (const p of plan) {
  const d = pages[p.id], dir = `${SEC}/${d.nnn}-${p.id}`, file = `${dir}/page.yaml`;
  fs.mkdirSync(dir, { recursive: true });
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  const when = p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when;
  fs.writeFileSync(file, HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${when}\nbbox: ${list(maps[p.id].bbox)}\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: []\nmarkers: ${list(p.markers)}\n` +
    (battles[p.id] ? `battle: ${battles[p.id]}\n` : '') +
    (kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('')));
  fs.writeFileSync(`${dir}/markers.yaml`, HEAD + p.markers.filter(m => d.markers[m]).map(m => marker(m, d.markers[m])).join(''));
}

const SHARED_FROM = '# section 040: written by .plans/pages040.mjs, never by hand\n', SHARED_TO = '# section 040: the end\n';
const sharedFile = `${STORY}/shared/markers.yaml`;
const block = SHARED_FROM + Object.entries(shared).map(([id, m]) => marker(id, m)).join('') + SHARED_TO;
const old = fs.existsSync(sharedFile) ? fs.readFileSync(sharedFile, 'utf8') : '';
const from = old.indexOf(SHARED_FROM), to = old.indexOf(SHARED_TO);
fs.writeFileSync(sharedFile, from < 0 ? (old && !old.endsWith('\n') ? old + '\n' : old) + block : old.slice(0, from) + block + old.slice(to + SHARED_TO.length));
console.log('section 040: wrote', plan.length, 'pages');
