// Writes the page files, routes and markers of section 020, the-thousand. Run from the repo root:
//   node content/expedition-of-the-thousand/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/expedition-of-the-thousand/.plan/020-the-thousand/{pages,map}.yaml. Every route is a
// reconstruction: the sources give the stations and no track or road, and the comment over each says what the
// line follows. The phase pages of Calatafimi are the battle implementor's: the numbers after 040 are left to them.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/expedition-of-the-thousand';
const SEC = `${STORY}/pages/020-the-thousand`;
const HEAD = '# Written by content/expedition-of-the-thousand/.plans/pages020.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, from the plan's markers (map.yaml) and the stations of its routes.
const P = {
  genoa: [8.925, 44.405], quarto: [9.007, 44.389], talamone: [11.134, 42.555], orbetello: [11.214, 42.441],
  santoStefano: [11.117, 42.437], scansano: [11.331, 42.688], pitigliano: [11.669, 42.635],
  grotte: [11.871, 42.675], marsala: [12.43, 37.793], marettimo: [12.12, 37.99], palermo: [13.37, 38.125],
  salemi: [12.803, 37.821], alcamo: [12.964, 37.978], calatafimi: [12.864, 37.914], vita: [12.826, 37.869],
  // Pianto Romano: the top of the hill, where the ossuary stands, as the Battaglia di Calatafimi article gives it
  // (37°53'50" N 12°50'11" E)
  pianto: [12.8364, 37.8972],
  // Rampagallo: no source places the farm beyond "on the way", so the station stands on the road from Marsala to
  // Salemi, about half way (map.yaml)
  rampagallo: [12.62, 37.835],
  // Pietralunga: Monte Pietralunga, east of the Salemi-Calatafimi road about a kilometre north of Vita, as the
  // Battaglia di Calatafimi article gives it (37°52'58" N 12°50'01" E)
  pietralunga: [12.8335, 37.8827],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-quarto-to-talamone', id: 'quarto-to-talamone',
    title: 'From Quarto to Talamone', date: '5–9 May 1860', when: '1860-05-05',
    bbox: [8.4, 41.9, 12.6, 44.8],
    zones: ['piedmont-1860', 'france-nice-savoy-1860', 'austria-venetia-1859', 'papal-1860', 'two-sicilies-1859'],
    routes: ['thousand-1860-quarto-talamone', 'thousand-1860-santo-stefano', 'zambianchi-1860'],
    routeFiles: {
      // off Quarto at dawn, west to pass close off Genoa where Trevelyan puts the missed boats, then out to sea and
      // down the Ligurian and Tuscan coast, through the Piombino channel and on to Talamone; the ends are 020.1 and
      // 020.4, the track at sea no source's
      'thousand-1860-quarto-talamone': route('The Thousand sail from Quarto past Genoa to Talamone, 6–7 May 1860',
        'garibaldi', [P.quarto, [8.99, 44.375], [8.93, 44.385], [8.97, 44.33], [9.3, 44.17], [9.75, 43.93],
          [10.1, 43.55], [10.35, 43.05], [10.47, 42.87], [10.75, 42.66], [11.05, 42.56], P.talamone]),
      // across the gulf from Talamone to the north shore of the Argentario (020.5); no track is given
      'thousand-1860-santo-stefano': route('The two steamers sail across the gulf to Porto Santo Stefano, 9 May 1860',
        'garibaldi', [P.talamone, [11.12, 42.53], [11.105, 42.47], P.santoStefano]),
      // inland by Trevelyan's stations, Scansano and Pitigliano, over the Papal frontier to Grotte di Castro (020.7);
      // the roads between are not given, so the line runs from town to town
      'zambianchi-1860': route("Callimaco Zambianchi's column marches inland toward the Papal States, May 1860",
        'garibaldi', [P.talamone, [11.2, 42.62], P.scansano, [11.5, 42.665], P.pitigliano, [11.78, 42.66], P.grotte]),
    },
    markers: {
      genoa: { lnglat: P.genoa, icon: 'anchor', color: 'piedmont-sardinia', label: 'Genoa',
        note: 'The volunteers leave for Quarto, evening of 5 May 1860' },
      quarto: { lnglat: P.quarto, icon: 'ship', color: 'garibaldi', label: 'Quarto dei Mille', rank: 2,
        note: 'The Thousand board two steamers at dawn, 6 May 1860' },
      talamone: { lnglat: P.talamone, icon: 'anchor', color: 'garibaldi', label: 'Talamone', rank: 2,
        image: 'talamone-fortress-e529bd', note: 'The two steamers lie at anchor here, 7–9 May 1860' },
      orbetello: { lnglat: P.orbetello, icon: 'castle', color: 'piedmont-sardinia', label: 'Orbetello',
        note: 'Its stores give the Thousand arms and cannon, 7–8 May 1860' },
      'porto-santo-stefano': { lnglat: P.santoStefano, icon: 'anchor', color: 'garibaldi',
        label: 'Porto Santo Stefano', note: 'The steamers take coal and sail for Sicily, 9 May 1860' },
    } },
  { dir: '020-marsala', id: 'marsala',
    title: 'The Landing at Marsala', date: '11 May 1860', when: '1860-05-11',
    bbox: [8.0, 36.9, 14.2, 43.2],
    zones: ['piedmont-1860', 'two-sicilies-1859'],
    routes: ['thousand-1860-voyage', 'britain-1860-argus-intrepid'],
    routeFiles: {
      // straight from Porto Santo Stefano to Marettimo, the island the ships steered for, east of it and round
      // between the Egadi to Marsala (020.5, 020.8); the track at sea is not given
      'thousand-1860-voyage': route('The voyage of the Thousand from Porto Santo Stefano to Marsala, 9–11 May 1860',
        'garibaldi', [P.santoStefano, [11.08, 42.43], [11.0, 42.38], P.marettimo, [12.2, 37.92], [12.25, 37.87],
          [12.38, 37.795], P.marsala]),
      // out of the gulf of Palermo, west along the north coast, round Cape San Vito and down past Trapani to
      // Marsala (020.10); the track is not given, so the line keeps to the sea off the north-west coast
      'britain-1860-argus-intrepid': route('HMS Argus and HMS Intrepid sail from Palermo to Marsala, 10–11 May 1860',
        'britain', [P.palermo, [13.42, 38.17], [13.4, 38.26], [13.0, 38.26], [12.72, 38.24], [12.52, 38.1],
          [12.43, 38.0], [12.4, 37.88], [12.39, 37.81], P.marsala], { offset: 5 }),
    },
    markers: {
      marsala: { lnglat: P.marsala, icon: 'ship', color: 'garibaldi', label: 'Marsala', image: 'marsala-harbour-b3ff4c',
        note: 'The Thousand land in the harbour, 11 May 1860' },
    } },
  { dir: '030-salemi', id: 'salemi',
    title: 'Dictator at Salemi', date: '12–14 May 1860', when: '1860-05-12',
    bbox: [12.3, 37.65, 13.1, 38.05],
    zones: ['two-sicilies-1859'],
    routes: ['thousand-1860-salemi', 'landi-1860-calatafimi'],
    routeFiles: {
      // out of Marsala to the east, the night at Rampagallo about half way, into Salemi (020.13); the road is not
      // given, so the line runs from station to station
      'thousand-1860-salemi': route('The Thousand march from Marsala by Rampagallo to Salemi, 12–13 May 1860',
        'garibaldi', [P.marsala, [12.53, 37.815], P.rampagallo, [12.71, 37.83], P.salemi]),
      // Alcamo to Calatafimi on the morning of 13 May (020.19); the road between is not given
      'landi-1860-calatafimi': route("Francesco Landi's Bourbon column marches from Alcamo to Calatafimi, 13 May 1860",
        'two-sicilies', [P.alcamo, [12.92, 37.95], P.calatafimi]),
    },
    markers: {
      salemi: { lnglat: P.salemi, icon: 'landmark', color: 'garibaldi', label: 'Salemi', rank: 2,
        image: 'salemi-hill-town-e611f7', note: 'Garibaldi takes the dictatorship of Sicily, 14 May 1860' },
      'calatafimi-landi': { lnglat: P.calatafimi, icon: 'flag', color: 'two-sicilies', label: 'Calatafimi',
        note: "Francesco Landi's column waits here, 13–15 May 1860" },
    } },
  { dir: '040-calatafimi', id: 'calatafimi',
    title: 'Calatafimi', date: '15 May 1860', when: '1860-05-15',
    bbox: [12.76, 37.84, 12.92, 37.94], battle: 'calatafimi-1860',
    zones: ['two-sicilies-1859'],
    routes: ['thousand-1860-vita', 'landi-1860-retreat'],
    routeFiles: {
      // the high road from Salemi to Vita, on beyond it where the guns were left, and up the hill (020.23); the road
      // is not drawn from a source. The day is disputed, so the route carries no date
      'thousand-1860-vita': route('The Thousand march from Salemi by Vita to the Pietralunga',
        'garibaldi', [P.salemi, [12.812, 37.845], P.vita, [12.834, 37.874], P.pietralunga]),
      // the first stretch of the retreat, out of the frame toward Alcamo on the road to Palermo (020.30)
      'landi-1860-retreat': route("Francesco Landi's column falls back from Calatafimi toward Palermo, night of 15–16 May 1860",
        'two-sicilies', [P.calatafimi, [12.9, 37.94], P.alcamo]),
    },
    markers: {
      vita: { lnglat: P.vita, icon: 'house', color: 'garibaldi', label: 'Vita',
        note: 'The Thousand pass through from Salemi, May 1860' },
      pietralunga: { lnglat: P.pietralunga, icon: 'mountain', color: 'garibaldi', label: 'Pietralunga',
        note: 'The Thousand draw up on its top, morning of 15 May 1860' },
      'pianto-romano': { lnglat: P.pianto, icon: 'mountain', color: 'two-sicilies', label: 'Pianto Romano', rank: 2,
        image: 'pianto-romano-ossuary-38bcdf', note: 'The Thousand take the hill with the bayonet, 15 May 1860' },
      calatafimi: { lnglat: P.calatafimi, icon: 'castle', color: 'two-sicilies', label: 'Calatafimi',
        note: 'Francesco Landi leaves it for Palermo, night of 15 May 1860' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/020-the-thousand/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page ' + id);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Thousand"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 020: wrote', pages.length, 'pages');
