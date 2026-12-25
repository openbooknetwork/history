// Writes the page files, routes and markers of section 070, the-fleets-give-up. Run from the repo root:
//   node content/ww1-sea-and-colonies-1914-1918/.plans/pages070.mjs
// Change a page here and run it again, never by hand. Titles, dates, frames, zones, labels, notes, images and sources
// are read from the plan, .plan/070-the-fleets-give-up/, and each zone's stage from .plan/stages.yaml: this script
// holds the places and the lines alone. Every route is a reconstruction: the sources give the stations and no track,
// and the comment over each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-sea-and-colonies-1914-1918';
const NAME = '070-the-fleets-give-up';
const SEC = `${STORY}/pages/${NAME}`;
const HEAD = `# Written by ${STORY}/.plans/pages070.mjs. Change it there and run it again.\n`;
const load = file => yaml.load(fs.readFileSync(file, 'utf8'), { schema: yaml.JSON_SCHEMA });
const q = s => JSON.stringify(s);

const plan = f => load(`${STORY}/.plan/${NAME}/${f}.yaml`);
const pages = plan('pages'), map = plan('map'), battles = plan('battles');
const text = plan('text').pages ?? plan('text');
const stages = load(`${STORY}/.plan/stages.yaml`);
const stageOf = (zone, page) =>
  Object.keys(stages).find(id => stages[id].zone === zone && stages[id].pages.includes(page)) ?? zone;

// The coordinates of each place's article, where the comment says no other source. Those marked OSM are
// OpenStreetMap's, for places whose article gives none.
const P = {
  dover: [1.309, 51.13], ostend: [2.919, 51.226], bruges: [3.224, 51.209], zeebrugge: [3.206, 51.33],
  gap: [2.92, 51.53],                    // the halt in the Belgian barrage, some 15 miles north-west of the mole
  pola: [13.846, 44.87], wreck: [14.451, 44.202], otranto: [18.917, 40.217],
  numarroe: [36.868, -15.957], regone: [36.789, -15.747] /* OSM */, lioma: [36.803, -15.175],
  brindisi: [17.933, 40.633], durazzo: [19.446, 41.313], cattaro: [18.77, 42.43], gibraltar: [-5.35, 36.14],
  barrage: [1.2, 59.2],                  // the middle of the line between Orkney and Norway
  schillig: [8.06, 53.705],              // the roads, just east of the village of Schillig, 53.702 N 8.023 E
  wilhelmshaven: [8.106, 53.529], kiel: [10.139, 54.323], forth: [-3.053, 56.048],
  rovuma: [35.71, -11.48],               // the river south of Songea, on Natural Earth's line of it
  mbozi: [32.932, -8.985] /* OSM */, fife: [32.73, -9.345] /* OSM, Nakonde, moved 3 km to the Rhodesian side of the drawn border */, kajambi: [32.0, -9.459] /* OSM */,
  ubena: [34.767, -9.333] /* Njombe */, kidugala: [34.536, -9.123] /* OSM */,
  kasama: [31.178, -10.212],
  chambezi: [31.077, -10.922],           // the monument where the road from Kasama meets the river
  abercorn: [31.383, -8.833],
};

const ROUTES = {
  // out of Dover, wide of the coast to the gap in the barrage, then south-east to the mole
  'dover-patrol-1918-zeebrugge': ['Ships of the Dover Patrol sail from Dover to Zeebrugge, 22–23 April 1918',
    [[1.35, 51.125], [1.6, 51.27], [2.1, 51.47], [2.55, 51.54], P.gap, [3.08, 51.44], [3.19, 51.36]]],
  // parts from the first line at the gap and ends a little east of the harbour entrance
  'blockships-1918-ostend': ['Two blockships make for Ostend, night of 22 to 23 April 1918',
    [P.gap, [2.91, 51.4], [2.945, 51.262]]],
  // Newbolt has the admiral steer south through the Dalmatian islands: round the south of Istria, in between Unije and
  // Lošinj, down the west side of Lošinj, and out by the west of Premuda to the place of the wreck
  'szent-istvan-1918-premuda': ['The battleships Szent István and Tegetthoff sail from Pola to Premuda, 9–10 June 1918',
    [[13.8, 44.87], [13.86, 44.72], [14.18, 44.73], [14.305, 44.69], [14.335, 44.6], [14.39, 44.52], [14.5, 44.43],
      [14.545, 44.35], P.wreck]],
  // north round the west of Regone, up to the attack south of Lioma, south-east of it on the 31st, then north
  'lettow-vorbeck-1918-lioma': ["Lettow-Vorbeck's force marches from Numarroe past Regone to Lioma and north, August 1918",
    [P.numarroe, [36.79, -15.85], [36.71, -15.75], [36.73, -15.6], [36.77, -15.4], [36.8, -15.24], [36.86, -15.235],
      [36.91, -15.15], [36.89, -15.03], [36.86, -14.88]]],
  // across the Adriatic, then a firing run from north-west to south-east about 12 km off the port
  'paladini-1918-durazzo': ['The Italian cruisers cross from Brindisi to Durazzo, 2 October 1918',
    [[17.98, 40.66], [18.55, 40.98], [19.16, 41.34], [19.32, 41.26]]],
  // a little north of the Italian line, and down on the port from the north
  'kelly-1918-durazzo': ['The British light cruisers cross from Brindisi to Durazzo, 2 October 1918',
    [[17.98, 40.67], [18.4, 41.05], [19.0, 41.48], [19.22, 41.46], [19.32, 41.36]]],
  // down the middle of the Adriatic, by the mouth of the bay of Cattaro, through the strait, south of Sicily and
  // along the coast of Africa to Gibraltar
  'german-submarines-1918-adriatic': ['German submarines leave Pola and Cattaro for home by Gibraltar, from 28 October 1918',
    [[13.8, 44.87], [13.8, 44.5], [15.0, 43.4], [16.6, 42.55], [18.42, 42.33], [18.85, 41.3], [18.9, 40.2],
      [18.6, 38.8], [16.6, 36.6], [14.5, 36.35], [12.6, 37.1], [11.2, 37.55], [9.0, 37.8], [5.0, 37.5], [0.5, 36.9],
      [-2.0, 36.3], [-5.25, 36.03], [-5.37, 36.11]]],
  // out of the Jade, up the Elbe to Brunsbüttel, and by the canal past Breiholz, Rendsburg and Sehestedt to Holtenau
  'third-squadron-1918-kiel': ['The 3rd Squadron is sent from Schillig Roads to Kiel, end of October 1918',
    [P.schillig, [8.1, 53.85], [8.35, 53.98], [8.7, 53.93], [8.95, 53.85], [9.139, 53.896], [9.3, 54.1],
      [9.537, 54.214], [9.667, 54.3], [9.817, 54.367], [10.142, 54.374], [10.17, 54.34]]],
  // from the Bight past the south of Heligoland, across the North Sea, and by May Island into the firth
  'german-fleet-1918-firth-of-forth': ['The German fleet steams to the Firth of Forth to be interned, 21 November 1918',
    [[7.75, 54.08], [5.6, 54.75], [1.0, 55.75], [-2.4, 56.14], [-2.75, 56.1], [-3.03, 56.05]]],
  // west of Songea and north to Ubena, round the north of Lake Nyassa by Kidugala and Mbozi, by Fife and Kajambi to
  // Kasama and the Chambezi; back to Kasama a little east of the way down, and north to Abercorn
  'lettow-vorbeck-1918-abercorn': ["Lettow-Vorbeck's force marches from the Rovuma by Kasama to Abercorn, 28 September – 25 November 1918",
    [P.rovuma, [35.6, -11.05], [35.45, -10.65], [35.3, -10.1], [35.0, -9.65], P.ubena, P.kidugala, [34.0, -8.88],
      [33.4, -8.88], P.mbozi, P.fife, [32.4, -9.43], P.kajambi, [31.6, -9.8], P.kasama, [31.08, -10.55], P.chambezi,
      [31.17, -10.55], P.kasama, [31.2, -9.5], P.abercorn]],
};
// Routes of one night, which the engine draws at once and gives no numbers.
const TOGETHER = { zeebrugge: true };

// place, icon, and the family of the state that holds the place
const MARKERS = {
  'zeebrugge-1918': [P.zeebrugge, 'anchor', 'germany'], 'bruges-1918': [P.bruges, 'anchor', 'germany'],
  'ostend-1918': [P.ostend, 'anchor', 'germany'], 'dover-1918': [P.dover, 'anchor', 'britain'],
  'pola-1918': [P.pola, 'anchor', 'austria-hungary'], premuda: [P.wreck, 'ship', 'austria-hungary'],
  'otranto-barrage-1918': [P.otranto, 'shield', null],
  lioma: [P.lioma, 'shield', 'britain'], regone: [P.regone, 'warehouse', 'britain'],
  numarroe: [P.numarroe, 'flag', 'germany'],
  'durazzo-1918': [P.durazzo, 'anchor', 'austria-hungary'], 'brindisi-1918': [P.brindisi, 'anchor', 'italy'],
  'north-sea-mine-barrage': [P.barrage, 'bomb', null], 'flanders-bases-1918': [P.zeebrugge, 'anchor', 'belgium'],
  'pola-u-boats-1918': [P.pola, 'anchor', 'austria-hungary'],
  'cattaro-u-boats-1918': [P.cattaro, 'anchor', 'austria-hungary'], 'gibraltar-1918': [P.gibraltar, 'anchor', 'britain'],
  'schillig-roads': [P.schillig, 'ship', 'germany'], 'wilhelmshaven-1918': [P.wilhelmshaven, 'anchor', 'germany'],
  'kiel-1918': [P.kiel, 'flag', 'germany'], 'firth-of-forth-1918': [P.forth, 'ship', 'britain'],
  'rovuma-crossing-1918': [P.rovuma, 'waves', 'allies-occupied'], fife: [P.fife, 'shield', 'britain'],
  kasama: [P.kasama, 'warehouse', 'britain'], 'chambezi-ferry': [P.chambezi, 'waves', 'britain'],
  'abercorn-1918': [P.abercorn, 'flag', 'britain'],
};

const imageOf = (page, marker) => (text[page].images ?? []).find(i => i.on === `marker ${marker}`)?.name;

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Fleets Give Up"\n');
pages.forEach((page, i) => {
  const m = map[page.id];
  const dir = path.join(SEC, `${String((i + 1) * 10).padStart(3, '0')}-${page.id}`);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  const routes = m.routes.map(r => r.id).join(', ');
  const when = page.until ? `{ from: ${page.when}, to: ${page.until} }` : page.when;
  let y = HEAD + `title: ${q(page.title)}\ndate: ${q(page.date)}\nwhen: ${when}\nbbox: [${m.bbox.join(', ')}]\n` +
    `zones: [${m.zones.map(z => stageOf(z, page.id)).join(', ')}]\n` +
    `routes: [${TOGETHER[page.id] ? `[${routes}]` : routes}]\nmarkers: [${page.markers.join(', ')}]\n`;
  const battle = battles.find(b => b.page === page.id);
  if (battle) y += `battle: ${battle.id}\n`;
  // The writer or a reviewer may change the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text[page.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);

  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + page.markers.map(id => {
    const [lnglat, icon, color] = MARKERS[id], p = m.markers[id], image = imageOf(page.id, id);
    return `${id}:\n  lnglat: [${lnglat.join(', ')}]\n  icon: ${icon}\n` + (color ? `  color: ${color}\n` : '') +
      (image ? `  image: ${image}\n` : '') + `  label: ${q(p.name)}\n  note: ${q(p.note)}\n` +
      (p.rank ? `  rank: ${p.rank}\n` : '');
  }).join(''));

  for (const r of m.routes) {
    const [name, coordinates] = ROUTES[r.id];
    fs.writeFileSync(path.join(dir, 'routes', `${r.id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id: r.id, name, style: 'solid', arrows: true, color: r.family },
      geometry: { type: 'LineString', coordinates } }) + '\n');
  }
});
console.log('section 070: wrote', pages.length, 'pages');
