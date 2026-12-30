// Writes the page files, routes and markers of section 040, the-smaller-treaties. Run from the repo root:
//   node content/ww1-peace-1918-1923/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here or in the plan and run it
// again, never by hand. Titles, dates, frames, zones, marker names, notes and ranks are read from the plan,
// content/ww1-peace-1918-1923/.plan/040-the-smaller-treaties/{pages,map,text}.yaml; the places, the icons and the
// course of each route are here. No battle of the section has phase pages, so the numbers leave no gap.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-peace-1918-1923';
const PLAN = `${STORY}/.plan/040-the-smaller-treaties`;
const SEC = `${STORY}/pages/040-the-smaller-treaties`;
const HEAD = `# Written by ${STORY}/.plans/pages040.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = (file, none) => (fs.existsSync(file) ? yaml.load(fs.readFileSync(file, 'utf8')) : none) ?? none;

const pages = load(`${PLAN}/pages.yaml`);
const maps = load(`${PLAN}/map.yaml`);
const texts = load(`${PLAN}/text.yaml`).pages ?? load(`${PLAN}/text.yaml`);
const patches = load(`${STORY}/.plan/zone-patches.yaml`, {});
const stages = load(`${STORY}/.plan/stages.yaml`, {});

// Towns by the coordinates of their Wikipedia articles. A point on a river is a point of its line in .plan/ground/.
const P = {
  tokaj: [21.4125, 48.1214], szolnok: [20.1965, 47.1747], szentes: [20.258, 46.651], csongrad: [20.1403, 46.7111],
  szajol: [20.3031, 47.1781], torokszentmiklos: [20.4167, 47.1833], kisujszallas: [20.7669, 47.2169],
  karcag: [20.9161, 47.3111], debrecen: [21.6244, 47.5317], hajduszoboszlo: [21.3894, 47.4436],
  kaba: [21.2833, 47.35], puspokladany: [21.1167, 47.3167], tiszabo: [20.4869, 47.3081], abony: [20.0097, 47.1894],
  cegled: [19.802, 47.1743], pilis: [19.5435, 47.2844], monor: [19.4489, 47.3475], budapest: [19.0514, 47.4925],
  // on the Tisza at Tiszabő, where the Romanians cross in the night of the marker's note; Kisköre is of the next day
  tisza: [20.4776, 47.3099],
  vienna: [16.3725, 48.2083], prague: [14.4214, 50.0875], brenner: [11.5075, 47.0033], trieste: [13.7703, 45.6503],
  klagenfurt: [14.3, 46.6167], sopron: [16.5831, 47.6849], maribor: [15.6456, 46.5575],
  riga: [24.1064, 56.9489], jelgava: [23.7139, 56.6483], ozolnieki: [23.7879, 56.6908], olaine: [23.9333, 56.7833],
  tornakalns: [24.0833, 56.9333], daugavgriva: [24.0392, 57.0458],
  daugavaAboveRiga: [24.259, 56.873], // on the river by Salaspils
  sofia: [23.33, 42.70], dedeagach: [25.8667, 40.85], strumica: [22.6389, 41.4389], tsaribrod: [22.7833, 43.0167],
  bosilegrad: [22.4667, 42.5],
  daugavpils: [26.5356, 55.875], liksna: [26.4019, 55.9875], viski: [26.7831, 56.0533], tartu: [26.7225, 58.38],
  // Glaudāni in the parish of Dviete, on the west bank across from Līksna (OpenStreetMap)
  glaudani: [26.335, 56.0569],
  daugavaBelowDaugavpils: [26.3522, 56.0653], // on the river at Glaudāni, where the Latvians cross the ice
  marash: [36.9333, 37.5833], aintab: [37.3781, 37.0658], adana: [35.3213, 37.0], islahiye: [36.6345, 37.025],
  // Eloğlu, where Kerr's column rests on 11 February 1920, is the Türkoğlu of today; Bel Pınar, its next halt, has
  // no coordinates in any source read, and the line goes down the valley by Nurdağı
  eloglu: [36.8522, 37.3914], nurdagi: [36.7397, 37.1789],
};

// Each route's legend name and course. The stations are the plan's; the towns between them only carry the road.
const ROUTES = {
  // over the Tisza from Csongrád to Szentes, straight: the two towns face each other
  'hungarian-red-army-1919-szentes': { name: 'The Hungarian Red Army crosses to Szentes, 20 – 21 July 1919',
    line: [P.csongrad, P.szentes] },
  // along the railway to Debrecen, as far as Karcag
  'hungarian-red-army-1919-szolnok': { name: 'The Hungarian Red Army pushes on from Szolnok to Karcag, July 1919',
    line: [P.szolnok, P.szajol, P.torokszentmiklos, P.kisujszallas, P.karcag] },
  // along the same railway from the other end
  'romanian-army-1919-karcag': { name: 'The Romanian army strikes back from Debrecen to Karcag, July 1919',
    line: [P.debrecen, P.hajduszoboszlo, P.kaba, P.puspokladany, P.karcag] },
  // over the river at Tiszabő, down its west bank to Szolnok, and by Cegléd, taken on 2 August, to the capital
  'romanian-army-1919-budapest': { name: 'The Romanian army marches to Budapest, 30 July – 4 August 1919',
    line: [P.tiszabo, [20.42, 47.31], [20.35, 47.29], [20.27, 47.23], P.szolnok, P.abony, P.cegled, P.pilis, P.monor,
      P.budapest] },
  // along the road by Olaine to Torņakalns, on the west bank at Riga
  'west-russian-army-1919-riga': { name: "Bermondt's army attacks from Jelgava to the Daugava, 8 – 10 October 1919",
    line: [P.jelgava, P.ozolnieki, P.olaine, P.tornakalns] },
  // over the ice to Līksna and along the railway on the right bank
  'latvian-army-1920-daugavpils': { name: 'The Latvian army crosses the ice and goes to Daugavpils, 3 January 1920',
    line: [P.glaudani, P.liksna, P.daugavpils] },
  // only the two ends are given: north-east, east of the lake of Stropi
  'polish-army-1920-viski': { name: 'The Polish army goes on from Daugavpils to Višķi, 4 – 5 January 1920',
    line: [P.daugavpils, [26.64, 55.93], [26.73, 56.0], P.viski] },
  'normand-1920-marash': { name: "Colonel Normand's relief column marches to Marash, 5 – 8 February 1920",
    line: [P.islahiye, P.nurdagi, P.eloglu, P.marash] },
  // back over the same villages, drawn beside the way out
  'french-retreat-1920-islahiye': { name: 'The French retreat from Marash to Islahiye, 11 – 14 February 1920',
    line: [P.marash, P.eloglu, P.nurdagi, P.islahiye], offset: 6 },
};

// Columns that march at the same time, and so are one leg.
const TOGETHER = [['hungarian-red-army-1919-szentes', 'hungarian-red-army-1919-szolnok']];

// Each marker's place, icon and family: the state that holds the place once the event of its note is over.
const MARKERS = {
  'tokaj-july-1919': [P.tokaj, 'swords', 'hungary'],
  'szolnok-july-1919': [P.szolnok, 'flag', 'hungary'],
  'szentes-july-1919': [P.szentes, 'flag', 'hungary'],
  'tisza-river-1919': [P.tisza, 'waves', 'romania'],
  'budapest-august-1919': [P.budapest, 'landmark', 'romania'],
  'vienna-september-1919': [P.vienna, 'landmark', 'austria'],
  'prague-september-1919': [P.prague, 'landmark', 'czechoslovakia'],
  'brenner-pass-1919': [P.brenner, 'mountain', 'italy'],
  'trieste-1919': [P.trieste, 'anchor', 'italy'],
  'klagenfurt-1919': [P.klagenfurt, 'vote', 'undecided'],
  'sopron-1919': [P.sopron, 'flag', 'hungary'],
  'maribor-1919': [P.maribor, 'flag', 'yugoslavia'],
  'riga-october-1919': [P.riga, 'shield', 'latvia'],
  'jelgava-october-1919': [P.jelgava, 'flag', 'landeswehr'],
  'daugava-1919': [P.daugavaAboveRiga, 'waves', 'latvia'],
  'daugavgriva-1919': [P.daugavgriva, 'ship', 'latvia'],
  'sofia-1919': [P.sofia, 'landmark', 'bulgaria'],
  'dedeagach-1919': [P.dedeagach, 'anchor', 'allies-occupied'],
  'strumica-1919': [P.strumica, 'flag', 'yugoslavia'],
  'tsaribrod-1919': [P.tsaribrod, 'flag', 'yugoslavia'],
  'bosilegrad-1919': [P.bosilegrad, 'flag', 'yugoslavia'],
  'daugavpils-january-1920': [P.daugavpils, 'castle', 'latvia'],
  'daugava-1920': [P.daugavaBelowDaugavpils, 'snowflake', 'latvia'],
  'riga-january-1920': [P.riga, 'handshake', 'latvia'],
  'tartu-february-1920': [P.tartu, 'scroll-text', 'estonia'],
  'marash-january-1920': [P.marash, 'shield', 'france'],
  'aintab-1920': [P.aintab, 'shield', 'france'],
  'adana-1920': [P.adana, 'flag', 'france'],
  'islahiye-1920': [P.islahiye, 'train-front', 'france'],
};

// The plan's zones, then those the task stage-zones adds, then each stage in its zone's place.
const zonesOf = id => {
  const list = [...maps[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!list.includes(z)) list.push(z);
  return list.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};
const list = a => '[' + a.map(x => (Array.isArray(x) ? list(x) : x)).join(', ') + ']';
const routesOf = ids => {
  const out = [];
  for (const id of ids) {
    const group = TOGETHER.find(g => g.includes(id));
    if (!group) out.push(id);
    else if (group[0] === id) out.push(group);
  }
  return out;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Smaller Treaties"\n');
pages.forEach((p, i) => {
  const map = maps[p.id];
  const text = texts[p.id];
  const dir = path.join(SEC, `${String((i + 1) * 10).padStart(3, '0')}-${p.id}`);
  const routes = map.routes ?? [];
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\n` +
    `when: ${p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when}\nbbox: ${list(map.bbox)}\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(routesOf(routes.map(r => r.id)))}\nmarkers: ${list(p.markers)}\n`;
  if (p.battles?.length) y += `battle: ${p.battles[0].id}\n`;
  // a reviewer may fill the sources in page.yaml: a rerun keeps the lines already there
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);

  const image = id => (text.images ?? []).find(m => m.on === `marker ${id}`)?.name;
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + p.markers.map(id => {
    const [lnglat, icon, color] = MARKERS[id];
    const m = map.markers[id];
    return `${id}:\n  lnglat: ${list(lnglat)}\n  icon: ${icon}\n  color: ${color}\n` +
      (image(id) ? `  image: ${image(id)}\n` : '') + `  label: ${q(m.name)}\n  note: ${q(m.note)}\n` +
      (m.rank ? `  rank: ${m.rank}\n` : '');
  }).join(''));

  if (routes.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const r of routes) {
    const { name, line, offset } = ROUTES[r.id];
    fs.writeFileSync(path.join(dir, 'routes', `${r.id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id: r.id, name, style: 'solid', arrows: true, color: r.family, ...(offset ? { offset } : {}) },
      geometry: { type: 'LineString', coordinates: line } }) + '\n');
  }
});
console.log('section 040: wrote', pages.length, 'pages');
