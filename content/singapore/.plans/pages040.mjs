// Writes the page files and markers of section 040, building-a-state. Run from the repo root:
//   node content/singapore/.plans/pages040.mjs
// Each file it writes opens with a comment naming this script: change a page here or in its plan and run it again,
// never by hand. Titles, dates, frames, zones, tallies, labels and notes are read from the section's plan, so that
// the two cannot drift apart; only the places, icons and colours stand here. The section has no routes.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';
import { yearOf } from './tally-years.mjs';

const STORY = 'content/singapore';
const PLAN = `${STORY}/.plan/040-building-a-state`;
const SEC = `${STORY}/pages/040-building-a-state`;
const HEAD = '# Written by content/singapore/.plans/pages040.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);
const read = file => fs.existsSync(file) ? yaml.load(fs.readFileSync(file, 'utf8')) : null;

// Coordinates are those of each place's Wikipedia article or its Wikidata entry, but where a comment says otherwise.
// A colour is the family of the state that holds the place.
const M = {
  'registration-kallang': [[103.8656, 1.3108], 'clipboard-list', 'singapore'],
  'registration-katong': [[103.9033, 1.3047], 'clipboard-list', 'singapore'],
  'registration-serangoon': [[103.8675, 1.3636], 'clipboard-list', 'singapore'],
  'registration-bukit-panjang': [[103.7625, 1.3808], 'clipboard-list', 'singapore'],
  // the middle of the shipyard that took over the dockyard, as OpenStreetMap draws it: the article gives no point
  'sembawang-dockyard-1967': [[103.8252, 1.4643], 'anchor', 'britain'],
  'changi-airbase-1967': [[103.9832, 1.3763], 'plane', 'britain'],
  'seletar-airbase-1967': [[103.8658, 1.419], 'plane', 'britain'],
  // reconstruction: the middle of the island, as the election and the campaign have no single place
  'singapore-1968': [[103.82, 1.352], 'vote', 'singapore'],
  'singapore-island': [[103.82, 1.352], 'users', 'singapore'],
  // reconstruction: the district of that name, at the point of anson-1981 in section 050
  'anson': [[103.844, 1.273], 'vote', 'singapore'],
  'jurong-estate': [[103.7194, 1.349], 'factory', 'singapore'],
  // the middle of the port, as OpenStreetMap draws it: the article gives no point
  'jurong-port': [[103.7193, 1.3059], 'ship', 'singapore'],
  // reconstruction: no source read gives the site; the works of today, NatSteel, as OpenStreetMap draws them
  'national-iron-and-steel-mills': [[103.7014, 1.3084], 'hammer', 'singapore'],
  'pulau-bukom': [[103.7656, 1.2339], 'fuel', 'singapore'],
  'bukit-ho-swee': [[103.8289, 1.2881], 'flame', 'singapore'],
  'queenstown': [[103.7861, 1.2942], 'building-2', 'singapore'],
  'toa-payoh': [[103.8563, 1.3343], 'building-2', 'singapore'],
  'upper-peirce-reservoir': [[103.8019, 1.3675], 'droplets', 'singapore'],
  // the plan puts it at the dammed mouth: the north end of the reservoir, as OpenStreetMap draws it
  'kranji-reservoir': [[103.7397, 1.4385], 'droplets', 'singapore'],
  'pandan-reservoir': [[103.7417, 1.3139], 'droplets', 'singapore'],
  'singapore-river-mouth': [[103.8531, 1.2875], 'waves', 'singapore'],
  // the middle of the basin, as OpenStreetMap draws it: the article gives no point
  'kallang-basin': [[103.8699, 1.3006], 'house', 'singapore'],
  'gunung-pulai': [[103.55, 1.6], 'mountain', 'malaysia'],
  // reconstruction: a point on the river as OpenStreetMap draws it, below Kota Tinggi and above the wide mouth
  'johor-river-1962': [[103.9279, 1.6911], 'droplets', 'malaysia'],
};

const pages = read(`${PLAN}/pages.yaml`);
const maps = read(`${PLAN}/map.yaml`);
const text = read(`${PLAN}/text.yaml`).pages;
const patches = read(`${STORY}/.plan/zone-patches.yaml`) ?? {};
const stages = Object.entries(read(`${STORY}/.plan/stages.yaml`) ?? {});

const zonesOf = id => {
  const zones = [...maps[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!zones.includes(z)) zones.push(z);
  return zones.map(z => stages.find(([, s]) => s.zone === z && s.pages.includes(id))?.[0] ?? z);
};

fs.mkdirSync(SEC, { recursive: true });
// a page's figures by id, as the plan gives them: a number, or a range [low, high]
const tallyOf = figures => `{ ${Object.entries(figures).map(([id, n]) => `${id}: ${Array.isArray(n) ? `[${n.join(', ')}]` : n}`).join(', ')} }`;
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Building a State"\n');
pages.forEach((p, i) => {
  const dir = path.join(SEC, `${String((i + 1) * 10).padStart(3, '0')}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  const map = maps[p.id];
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: { from: ${q(p.when)}, to: ${q(p.until)} }\n` +
    `bbox: [${map.bbox.join(', ')}]\nzones: [${zonesOf(p.id).join(', ')}]\nroutes: []\n` +
    `markers: [${p.markers.join(', ')}]\ntally: ${tallyOf(map.tally)}\n${yearOf(p.id)}\n`;
  // The section's writer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const sources = read(file)?.sources ?? text[p.id].sources;
  y += 'sources:\n' + sources.map(s => `  - ${typeof s === 'string' ? q(s.trim()) : JSON.stringify(s)}\n`).join('');
  fs.writeFileSync(file, y);

  const images = Object.fromEntries((text[p.id].images ?? [])
    .filter(m => m.on?.startsWith('marker ')).map(m => [m.on.slice(7), m.name]));
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + p.markers.map(id => {
    const [lnglat, icon, color] = M[id];
    const m = map.markers[id];
    return `${id}:\n  lnglat: [${lnglat.join(', ')}]\n  icon: ${icon}\n  color: ${color}\n` +
      (images[id] ? `  image: ${images[id]}\n` : '') + `  label: ${q(m.name)}\n  note: ${q(m.note)}\n` +
      (m.rank ? `  rank: ${m.rank}\n` : '');
  }).join(''));
});
console.log('section 040: wrote', pages.length, 'pages');
