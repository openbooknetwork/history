// Writes the page files, routes and markers of section 030, war-and-self-rule. Run from the repo root:
//   node content/singapore/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The titles, dates, zones, notes and tallies come from content/singapore/.plan/030-war-and-self-rule/
// {pages,map,battles}.yaml, and the zone swaps from zone-patches.yaml and stages.yaml: only what the plan does not
// give stands here, which is the coordinates, the icons, the colours and the lines.
// The phase pages of the Slim River (021, 022) and of Singapore (031 to 033) are the battle implementor's: this
// script leaves them alone.
import fs from 'node:fs';
import * as yaml from 'js-yaml';
import { yearOf } from './tally-years.mjs';

const STORY = 'content/singapore';
const PLAN = `${STORY}/.plan/030-war-and-self-rule`;
const SEC = `${STORY}/pages/030-war-and-self-rule`;
const HEAD = '# Written by content/singapore/.plans/pages030.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);
const read = f => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) ?? {} : {};

// Places, by the coordinates of their Wikipedia articles, but for the bridge, which is the
// battle card's, the causeway, at its middle on the road of OpenStreetMap, and Sarawak, the point Wikidata gives it
const P = {
  kotaBharu: [102.25, 6.1333], songkhla: [100.5967, 7.2061], pattani: [101.2508, 6.8664], jitra: [100.4202, 6.2644],
  alorSetar: [100.3694, 6.1183], singapore: [103.8517, 1.2867],
  // the article on the sinking; Kirby gives no point, and this one stands in the open sea east of Kuantan
  forceZ: [104.4783, 3.56],
  penang: [100.26, 5.37], kampar: [101.1533, 4.3128], tapah: [101.26, 4.2], telukIntan: [101.0167, 4.0333],
  trolak: [101.3833, 3.8833], slimBridge: [101.4778, 3.8506], kualaLumpur: [101.6953, 3.1478],
  causeway: [103.769, 1.4527], changi: [104.0017, 1.3833], punggol: [103.9108, 1.4211], cityHall: [103.8517, 1.2906],
  sarawak: [113, 2.5], sabah: [116.8, 5.5], jakarta: [106.83, -6.18],
};

const OSM = kind => [{ text: `${kind}: © OpenStreetMap contributors, ODbL`, url: 'https://www.openstreetmap.org/copyright' }];

const pages = {
  'landings-in-malaya': {
    dir: '010', credit: 'Roads',
    routes: {
      // the road of today from Songkhla by Hat Yai and Sadao over the border: Kirby gives both ends and the trunk road
      'japan-1941-jitra': ['Japanese troops advance from Songkhla to Jitra, 8 – 11 December 1941',
        [P.songkhla, [100.605, 7.18], [100.575, 7.128], [100.545, 7.072], [100.498, 7.02], [100.469, 6.929], [100.47, 6.846],
          [100.455, 6.78], [100.428, 6.648], [100.411, 6.579], [100.43, 6.53], [100.43, 6.452], [100.421, 6.34], P.jitra]],
      // the trunk road south
      'britain-1941-alor-setar': ['The 11th Indian Division withdraws from Jitra to Alor Setar, 12 – 13 December 1941',
        [P.jitra, [100.413, 6.201], [100.384, 6.165], P.alorSetar]],
    },
    markers: {
      'kota-bharu': [P.kotaBharu, 'anchor', 'japan'],
      singora: [P.songkhla, 'anchor', 'japan'],
      'patani-landing': [P.pattani, 'anchor', 'japan'],
      jitra: [P.jitra, 'shield', 'britain'],
      'force-z-sunk': [P.forceZ, 'ship', 'britain'],
      'singapore-raid-1941': [P.singapore, 'bomb', 'britain'],
    } },
  'slim-river': {
    dir: '020', credit: 'Roads and rivers',
    routes: {
      // down the lower Perak River; no source says where the troops got into the boats
      'japan-1942-teluk-intan': ['Japanese troops come down the Perak River in boats to Teluk Intan, 2 January 1942',
        [[100.874, 4.353], [100.9, 4.296], [100.903, 4.231], [100.924, 4.184], [100.969, 4.16], [100.988, 4.129],
          [101.013, 4.091], P.telukIntan]],
      // the trunk road by Tapah and Bidor to Trolak, and on by Kampong Slim to the bridge where the marker stands
      'britain-1942-slim-river': ['The 11th Indian Division withdraws from Kampar to the Slim River, 2 – 4 January 1942',
        [P.kampar, [101.189, 4.259], [101.216, 4.234], P.tapah, [101.281, 4.118], [101.303, 4.031], [101.333, 3.949],
          P.trolak, [101.385, 3.859], [101.404, 3.831], P.slimBridge]],
    },
    markers: {
      penang: [P.penang, 'flag', 'japan'],
      kampar: [P.kampar, 'shield', 'japan'],
      'telok-anson': [P.telukIntan, 'anchor', 'japan'],
      trolak: [P.trolak, 'shield', 'britain'],
      'slim-river-bridge': [P.slimBridge, 'shield', 'britain'],
      'kuala-lumpur': [P.kualaLumpur, 'landmark', 'britain'],
    } },
  'singapore-besieged': {
    dir: '030', credit: 'Roads',
    routes: {
      // the trunk road by Seremban, Tampin, Gemas, Segamat, Yong Peng and Ayer Hitam to Johor Bahru, and the causeway
      'britain-1942-singapore': ['Percival\'s forces retreat from Kuala Lumpur to Singapore, 11 – 31 January 1942',
        [P.kualaLumpur, [101.774, 3.061], [101.797, 3.012], [101.821, 2.938], [101.843, 2.837], [101.94, 2.72],
          [102.057, 2.631], [102.116, 2.584], [102.23, 2.47], [102.357, 2.48], [102.408, 2.54], [102.499, 2.595],
          [102.609, 2.58], [102.798, 2.545], [102.882, 2.495], [102.997, 2.453], [103.044, 2.343], [103.041, 2.119],
          [103.058, 2.01], [103.148, 1.91], [103.283, 1.871], [103.337, 1.794], [103.536, 1.671], [103.605, 1.661],
          [103.646, 1.621], [103.65, 1.584], [103.765, 1.5], P.causeway, [103.77, 1.349], P.singapore]],
    },
    markers: {
      'kuala-lumpur-1942': [P.kualaLumpur, 'flag', 'japan'],
      'causeway-gap': [P.causeway, 'unlink', 'britain'],
      'singapore-town': [P.singapore, 'users', 'britain'],
    } },
  'syonan-to': {
    dir: '040', routes: {},
    markers: {
      'syonan-to': [P.singapore, 'flag', 'japan'],
      'changi-beach': [P.changi, 'skull', 'japan'],
      'punggol-beach': [P.punggol, 'skull', 'japan'],
      'municipal-building': [P.cityHall, 'signature', 'britain'],
    } },
  'self-government': {
    dir: '050', routes: {},
    markers: { 'city-hall': [P.cityHall, 'landmark', 'singapore'] } },
  'malaysia-and-separation': {
    dir: '060', routes: {},
    markers: {
      'state-of-singapore': [P.singapore, 'flag', 'singapore'],
      'kuala-lumpur-1965': [P.kualaLumpur, 'signature', 'malaysia'],
      sarawak: [P.sarawak, 'flag', 'malaysia'],
      sabah: [P.sabah, 'flag', 'malaysia'],
      jakarta: [P.jakarta, 'landmark', 'indonesia'],
    } },
};

const planned = read(`${PLAN}/pages.yaml`), maps = read(`${PLAN}/map.yaml`), texts = read(`${PLAN}/text.yaml`).pages;
const battles = Object.fromEntries(read(`${PLAN}/battles.yaml`).map(b => [b.page, b.id]));
const patches = read(`${STORY}/.plan/zone-patches.yaml`), stages = Object.entries(read(`${STORY}/.plan/stages.yaml`));

// The zones of a page: the plan's, then those a patch adds, then each stage in its zone's place
const zonesOf = id => [...new Set([...maps[id].zones, ...(patches[id]?.zones ?? [])])]
  .map(zone => stages.find(([, s]) => s.zone === zone && s.pages.includes(id))?.[0] ?? zone);
const list = a => `[${a.join(', ')}]`;

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "War and Self-Rule"\n');
// a page's figures by id, as the plan gives them: a number, or a range [low, high]
const tallyOf = figures => `{ ${Object.entries(figures).map(([id, n]) => `${id}: ${Array.isArray(n) ? `[${n.join(', ')}]` : n}`).join(', ')} }`;
for (const [id, page] of Object.entries(pages)) {
  const plan = planned.find(p => p.id === id), map = maps[id], dir = `${SEC}/${page.dir}-${id}`;
  const file = `${dir}/page.yaml`;
  fs.mkdirSync(dir, { recursive: true });
  // the writer may change the sources in page.yaml: a rerun keeps the lines already there
  const kept = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(/^sources:\n(?: .*\n)+/m)?.[0];
  fs.writeFileSync(file, HEAD
    + `title: ${q(plan.title)}\ndate: ${q(plan.date)}\nwhen: { from: ${plan.when}, to: ${plan.until} }\n`
    + `bbox: ${list(map.bbox)}\nzones: ${list(zonesOf(id))}\nroutes: ${list(map.routes.map(r => r.id))}\n`
    + `markers: ${list(plan.markers)}\n` + (battles[id] ? `battle: ${battles[id]}\n` : '') + `tally: ${tallyOf(map.tally)}\n${yearOf(id)}\n`
    + (kept || 'sources:\n' + texts[id].sources.map(s => `  - ${q(s)}\n`).join(''))
    + (page.credit ? 'map_sources:\n' + OSM(page.credit).map(s => `  - text: ${q(s.text)}\n    url: ${s.url}\n`).join('') : ''));

  const images = Object.fromEntries((texts[id].images ?? []).filter(i => i.on?.startsWith('marker '))
    .map(i => [i.on.slice('marker '.length), i.name]));
  fs.writeFileSync(`${dir}/markers.yaml`, HEAD + plan.markers.map(m => {
    const [lnglat, icon, color] = page.markers[m], { name, note, rank } = map.markers[m];
    return `${m}:\n  lnglat: ${list(lnglat)}\n  icon: ${icon}\n  color: ${color}\n`
      + (images[m] ? `  image: ${images[m]}\n` : '') + `  label: ${q(name)}\n  note: ${q(note)}\n`
      + (rank ? `  rank: ${rank}\n` : '');
  }).join(''));

  for (const { id: route, family } of map.routes) {
    const [name, coordinates] = page.routes[route];
    fs.mkdirSync(`${dir}/routes`, { recursive: true });
    fs.writeFileSync(`${dir}/routes/${route}.geojson`, JSON.stringify({ type: 'Feature',
      properties: { id: route, name, style: 'solid', arrows: true, color: family },
      geometry: { type: 'LineString', coordinates } }) + '\n');
  }
}
console.log('section 030: wrote', Object.keys(pages).length, 'pages');
