// Writes the page files and markers of section 020, two-states. Run from the repo root:
//   node content/korea-road-to-war/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-road-to-war/.plan/020-two-states/{pages,map,text}.yaml: titles, dates, boxes, zones,
// the order of the markers, labels, images and sources are read from it. This script adds the place, icon, colour and
// note of each marker. No page of the section has a route: the plan gives none. The folders 060 to 080 are left for
// the three phase pages of the Yeosu and Suncheon rising, which the battle implementor writes.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-road-to-war';
const PLAN = `${STORY}/.plan/020-two-states`;
const SEC = `${STORY}/pages/020-two-states`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const read = f => yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA });
const readIf = f => (fs.existsSync(f) ? read(f) : null) ?? {};

// Places: the points of the zone generator (zones.mjs), and for Sinwol-ri the point of the battle's plan
// (.plan/020-two-states/battles/yeosu-suncheon-rising-1948.yaml), which has it from OpenStreetMap.
const P = {
  seoul: [126.9782, 37.5666], pyongyang: [125.7526, 39.0196], hallasan: [126.5294, 33.3614],
  jejuTown: [126.5313, 33.4998], yeosu: [127.739, 34.738], sinwolri: [127.698, 34.731], suncheon: [127.485, 34.956],
};

const DIRS = {
  'the-rising-on-jeju': '010', 'the-south-votes': '020', 'the-republic-of-korea': '030',
  'the-state-in-the-north': '040', 'the-regiment-at-yeosu': '050', 'the-burned-villages': '090',
};

// One id has one colour, so a place has an id for each family that holds it: Seoul, Jeju town and Hallasan are American
// before August 1948 and South Korean from then on.
const MARKERS = {
  'jeju-town': { lnglat: P.jejuTown, icon: 'house', color: 'usa' },
  hallasan: { lnglat: P.hallasan, icon: 'mountain', color: 'usa' },
  'jeju-town-1949': { lnglat: P.jejuTown, icon: 'house', color: 'south-korea' },
  'hallasan-1949': { lnglat: P.hallasan, icon: 'mountain', color: 'south-korea' },
  'seoul-1948': { lnglat: P.seoul, icon: 'landmark', color: 'usa' },
  'pyongyang-1948': { lnglat: P.pyongyang, icon: 'landmark', color: 'soviet' },
  // the island, by its middle
  'jeju-election-1948': { lnglat: P.hallasan, icon: 'vote', color: 'usa' },
  'seoul-august-1948': { lnglat: P.seoul, icon: 'landmark', color: 'south-korea' },
  'pyongyang-september-1948': { lnglat: P.pyongyang, icon: 'landmark', color: 'north-korea' },
  'seoul-september-1948': { lnglat: P.seoul, icon: 'landmark', color: 'south-korea' },
  yeosu: { lnglat: P.yeosu, icon: 'anchor', color: 'south-korea' },
  'camp-of-the-14th-regiment': { lnglat: P.sinwolri, icon: 'tent', color: 'insurgents' },
  suncheon: { lnglat: P.suncheon, icon: 'shield', color: 'south-korea' },
  'jeju-island': { lnglat: P.hallasan, icon: 'flag', color: 'south-korea' },
};

const pages = read(`${PLAN}/pages.yaml`).filter(p => !p.phase_of);
const maps = read(`${PLAN}/map.yaml`);
const texts = read(`${PLAN}/text.yaml`).pages;
const stages = readIf(`${STORY}/.plan/stages.yaml`);
const patches = readIf(`${STORY}/.plan/zone-patches.yaml`);

// The plan's zones, then the added ones, then each stage in its zone's place.
const zonesOf = id => {
  const zones = [...maps[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!zones.includes(z)) zones.push(z);
  return zones.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};

const imageOf = {};
for (const t of Object.values(texts)) {
  for (const i of t.images ?? []) {
    const m = /^marker (\S+)$/.exec(i.on ?? '');
    if (m) imageOf[m[1]] = i.name;
  }
}

const yamlMarker = (id, plan) => {
  const m = MARKERS[id];
  let out = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) out += `  color: ${m.color}\n`;
  if (imageOf[id]) out += `  image: ${imageOf[id]}\n`;
  out += `  label: ${q(plan.name)}\n`;
  if (plan.note) out += `  note: ${q(plan.note)}\n`;
  if (plan.rank) out += `  rank: ${plan.rank}\n`;
  return out;
};

const isShared = id => pages.filter(p => p.markers.includes(id)).length > 1;
fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Two States"\n');
for (const p of pages) {
  const map = maps[p.id];
  const dir = path.join(SEC, `${DIRS[p.id]}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  const when = p.until ? `{ from: ${q(p.when)}, to: ${q(p.until)} }` : q(p.when);
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: []\nmarkers: [${p.markers.join(', ')}]\n`;
  if (p.battles.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);

  const own = p.markers.filter(id => !isShared(id));
  const markerFile = path.join(dir, 'markers.yaml');
  if (own.length) fs.writeFileSync(markerFile, HEAD + own.map(id => yamlMarker(id, map.markers[id])).join(''));
  else fs.rmSync(markerFile, { force: true });
}

// A marker two pages show is written once, in the story's shared markers. The other sections write there too: this
// script changes its own block alone, and takes it out where no marker of the section stands on two pages.
const OPEN = `# section 020: written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const CLOSE = '# section 020: the end\n';
const sharedFile = `${STORY}/shared/markers.yaml`;
const old = fs.existsSync(sharedFile) ? fs.readFileSync(sharedFile, 'utf8') : '';
const shared = [...new Set(pages.flatMap(p => p.markers))].filter(isShared)
  .map(id => yamlMarker(id, maps[pages.find(p => p.markers.includes(id)).id].markers[id])).join('');
const block = shared && OPEN + shared + CLOSE;
const at = old.indexOf(OPEN);
const end = old.indexOf(CLOSE);
if (at >= 0 || block) fs.writeFileSync(sharedFile, at < 0 ? old + (old && !old.endsWith('\n') ? '\n' : '') + block
  : old.slice(0, at) + block + old.slice(end + CLOSE.length));
console.log('section 020: wrote', pages.length, 'pages');
