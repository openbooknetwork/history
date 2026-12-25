// Writes the page files, routes and markers of section 060, the-convoys. Run from the repo root:
//   node content/ww1-sea-and-colonies-1914-1918/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is .plan/060-the-convoys/{pages,map}.yaml, and the stages of the zones are .plan/stages.yaml's.
// Every route is a reconstruction: the sources give the stations and no track, and the comment over each says what
// the line follows. Newbolt is Naval Operations, vols. 4 and 5.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-sea-and-colonies-1914-1918';
const SEC = `${STORY}/pages/060-the-convoys`;
const HEAD = `# Written by ${STORY}/.plans/pages060.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places: the coordinates of the Wikipedia article, or of OpenStreetMap where the article has none.
const P = {
  zeebrugge: [3.2076, 51.3312], calais: [1.8564, 50.9481], dover: [1.3089, 51.1295],
  // the light vessel: off the south end of the Goodwin Sands, about three miles west of the card
  southGoodwin: [1.47, 51.16], doverFight: [1.55, 51.13],
  gibraltar: [-5.35, 36.14], hampton: [-76.4, 36.95], devonport: [-4.185, 50.385], heligoland: [8.0667, 54.1667],
  brindisi: [17.9333, 40.6333], cattaro: [18.77, 42.43], valona: [19.4833, 40.4667], durazzo: [19.4458, 41.3133],
  otranto: [18.9256, 40.2194],
  lindi: [39.7144, -9.9969], mtama: [39.368, -10.302], nyangao: [39.3, -10.333], mahiwa: [39.2681, -10.3428],
  // the seminary at Namupa today, for the mission
  namupa: [39.2318, -10.274],
  // on the plateau between Chiwata and Kitangari: no source places it more nearly
  nambindinga: [39.15, -10.63], kitangari: [39.3339, -10.6495], newala: [39.2737, -10.9451],
  ngomano: [38.4936, -11.4283],
  rovuma: [38.931, -11.173], lugenda: [38.379, -12.084],
};

const route = (name, color, coords) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });
const OSM = { text: '"Villages, roads and rivers: © OpenStreetMap contributors, ODbL"', url: 'https://www.openstreetmap.org/copyright' };

const pages = [
  { dir: '010-dover-strait', id: 'dover-strait',
    title: 'Night Fight off Dover', date: '20 – 21 April 1917', from: '1917-04-20', to: '1917-04-21',
    bbox: [0.9, 50.75, 3.45, 51.55], battle: 'dover-strait-1917',
    zones: ['britain-1914-cut-490afa', 'france-1914-cut-96c478', 'belgium-1914-cut-4885fc', 'neutral-1917-cut-27a923',
      'central-powers-occupied-1917-04'],
    // both groups sail the same evening
    routes: [['albrecht-1917-calais', 'gautier-1917-dover']],
    routeFiles: {
      // out to sea and along the coast of Flanders, clear of its banks, to a point off Calais
      'albrecht-1917-calais': route("Commander Albrecht's destroyers sail from Zeebrugge to shell Calais, 20 April 1917", 'germany',
        [[3.19, 51.37], [2.9, 51.36], [2.4, 51.2], [2.0, 51.09], [1.82, 51.0]]),
      // north of the other group's line, to the south-east of Dover; back east to the barrage; west again
      // towards the Downs, past the card and short of the light vessel; round to the east, the course the Swift met it on
      // (Newbolt, vol. 4, p. 376)
      'gautier-1917-dover': route("Commander Gautier's destroyers sail from Zeebrugge to shell Dover, 20 – 21 April 1917", 'germany',
        [[3.19, 51.38], [2.9, 51.45], [2.3, 51.31], [1.8, 51.12], [1.55, 51.065], [1.41, 51.055], [1.4, 51.08],
          [1.55, 51.1], [1.76, 51.155], [1.79, 51.18], [1.74, 51.19], [1.6, 51.165], [1.525, 51.15], [1.503, 51.137],
          [1.512, 51.128], P.doverFight]),
    },
    markers: {
      zeebrugge: { lnglat: P.zeebrugge, icon: 'anchor', color: 'germany', label: 'Zeebrugge',
        note: 'Two destroyer groups leave, evening of 20 April 1917' },
      calais: { lnglat: P.calais, icon: 'flame', color: 'france', label: 'Calais',
        note: 'Shelled at about 11:10 p.m., 20 April 1917' },
      dover: { lnglat: P.dover, icon: 'flame', color: 'britain', label: 'Dover',
        note: 'Shelled at about 11:30 p.m., 20 April 1917' },
      'south-goodwin': { lnglat: P.southGoodwin, icon: 'ship', color: 'britain', label: 'South Goodwin',
        note: 'Light vessel; two British ships on watch, 20 April 1917' },
    } },
  { dir: '020-the-first-convoys', id: 'the-first-convoys',
    title: 'The First Convoys', date: 'May – November 1917', from: '1917-05-10', to: '1917-11-17',
    bbox: [-79.0, 31.0, 13.0, 58.5],
    zones: ['britain-1914-cut-2f8f04', 'usa-1914', 'france-1914-cut-b2c857', 'germany-1914-cut-dcf9a5',
      'belgium-1914-cut-4885fc', 'portugal-1914-cut-0d0310', 'italy-1915-cut-490afa', 'austria-hungary-1914-cut-45470a',
      'russia-1914-cut-283739', 'neutral-1917-cut-2dc017', 'central-powers-occupied-1917-04'],
    routes: ['gibraltar-convoy-1917', 'hampton-roads-convoy-1917'],
    routeFiles: {
      // out past 11 degrees west, where the danger zone off Gibraltar ended, north over the open sea, in south of the
      // Scillies to Plymouth, and up the Channel to the Downs
      'gibraltar-convoy-1917': route('The first trial convoy sails from Gibraltar to Plymouth and the Downs, 10 – 22 May 1917', 'britain',
        [[-5.4, 36.05], [-5.7, 35.95], [-6.5, 35.95], [-9.5, 36.0], [-12.5, 37.6], [-13.5, 41.5], [-12.3, 45.8],
          [-8.5, 48.6], [-5.6, 49.4], [-4.18, 50.28], [-3.4, 50.05], [-1.5, 50.35], [0.2, 50.55], [1.0, 50.82],
          [1.45, 51.07], [1.46, 51.18]]),
      // over the ocean to 20 degrees west, crossed late on 5 June, and on with the Roxburgh to Plymouth
      'hampton-roads-convoy-1917': route('The first Atlantic convoy sails from Hampton Roads to Plymouth, May – June 1917', 'britain',
        [[-76.3, 36.97], [-75.9, 36.93], [-70, 37.6], [-60, 40.2], [-45, 44.3], [-30, 47.8], [-20, 49.4], [-12, 49.9],
          [-7, 49.65], [-5.2, 49.75], [-4.22, 50.28]]),
    },
    markers: {
      gibraltar: { lnglat: P.gibraltar, icon: 'anchor', color: 'britain', label: 'Gibraltar',
        note: 'Sixteen steamers sail together, 10 May 1917' },
      'hampton-roads': { lnglat: P.hampton, icon: 'anchor', color: 'usa', label: 'Hampton Roads',
        note: 'Twelve ships sail for Britain, 24 May 1917' },
      devonport: { lnglat: P.devonport, icon: 'ship', color: 'britain', label: 'Devonport',
        note: 'Its destroyers meet both convoys, May and June 1917' },
      'heligoland-bight': { lnglat: P.heligoland, icon: 'swords', color: 'germany', label: 'Heligoland Bight',
        note: 'A British attack decides nothing, 17 November 1917' },
    } },
  { dir: '030-strait-of-otranto', id: 'strait-of-otranto',
    title: 'The Raid on the Strait of Otranto', date: '15 May 1917', from: '1917-05-15',
    bbox: [16.6, 39.4, 20.6, 42.7], battle: 'otranto-1917',
    zones: ['italy-1915', 'austria-hungary-1914-cut-45470a', 'central-powers-occupied-1917-04'],
    // the two groups of raiders are at sea at the same time
    routes: [['csepel-1917-valona', 'horthy-1917-otranto'], 'acton-1917-brindisi'],
    routeFiles: {
      // down the Albanian side, west of Saseno, to about twenty miles south of the bay of Valona; north again at sea,
      // and east under the guns of Durazzo. It starts off the mouth of the bay of Cattaro.
      'csepel-1917-valona': route('Two destroyers sail from Cattaro to strike the convoy near Valona, 15 May 1917', 'austria-hungary',
        [[18.5, 42.34], [18.6, 41.9], [18.8, 41.4], [19.0, 40.9], [19.06, 40.5], [19.26, 40.2], [19.5, 40.13],
          [19.4, 40.24], [19.2, 40.4], [19.18, 40.65], [19.17, 40.9], [19.14, 41.1], [19.22, 41.23], [19.4, 41.29]]),
      // down the middle, through the drifter line (Fano to Santa Maria di Leuca), a turn and the attack on it, then
      // north: at seven Newbolt has the cruisers about 46 miles south-south-east of Acton, so the way home lies east
      // of the way out until the fight between Brindisi and Durazzo turns it north-west
      'horthy-1917-otranto': route("Captain Horthy's cruisers sail from Cattaro to the drifter line and back, 15 May 1917", 'austria-hungary',
        [[18.46, 42.34], [18.28, 41.9], [18.22, 41.5], [18.32, 41.1], [18.5, 40.7], [18.65, 40.3], [18.66, 39.9],
          [18.74, 39.7], [18.92, 39.68], [19.02, 39.84], [18.97, 40.2], [18.92, 40.5], [18.8, 40.8], [18.62, 41.1],
          [18.45, 41.4], [18.39, 41.75], [18.45, 42.1], [18.48, 42.34]]),
      // north-east until between Brindisi and Cape Rodoni, a turn on the cruisers, after them short of Cattaro, and
      // home from noon
      'acton-1917-brindisi': route("Rear Admiral Acton's ships sail from Brindisi to cut off the cruisers, 15 May 1917", 'italy',
        [[18.0, 40.67], [18.2, 40.87], [18.5, 41.08], [18.52, 41.17], [18.36, 41.4], [18.3, 41.68], [18.17, 41.73],
          [18.02, 41.55], [17.93, 41.2], [17.98, 40.7]]),
    },
    markers: {
      'strait-of-otranto': { lnglat: P.otranto, icon: 'ship', color: 'britain', label: 'Strait of Otranto',
        image: 'otranto-drifters', note: 'The cruisers sink 14 of 47 drifters, 15 May 1917' },
      brindisi: { lnglat: P.brindisi, icon: 'anchor', color: 'italy', label: 'Brindisi',
        note: "Acton's ships put to sea, morning of 15 May 1917" },
      cattaro: { lnglat: P.cattaro, icon: 'anchor', color: 'austria-hungary', label: 'Cattaro',
        note: 'Help comes out for the Novara, 15 May 1917' },
      valona: { lnglat: P.valona, icon: 'flame', color: 'italy', label: 'Valona',
        note: 'Two destroyers strike a convoy to the south, 15 May 1917' },
      durazzo: { lnglat: P.durazzo, icon: 'shield', color: 'austria-hungary', label: 'Durazzo',
        note: 'Its guns shelter the two destroyers, 15 May 1917' },
    } },
  { dir: '040-mahiwa', id: 'mahiwa',
    title: 'Four Days at Mahiwa', date: '15 – 18 October 1917', from: '1917-10-15', to: '1917-10-18',
    bbox: [38.7, -10.8, 40.0, -9.7], battle: 'mahiwa-1917', mapSources: OSM,
    zones: ['germany-1914-cut-0d6b05', 'allies-occupied-1917-10', 'portugal-1914-cut-7fb8fc'],
    // columns of one army, on the move in the same days
    routes: [['nigerian-brigade-1917-mahiwa', 'lindi-force-1917-nyangao']],
    routeFiles: {
      // south from the mission to the hill by the Mahiwa river, then out along the road to Nyangao
      'nigerian-brigade-1917-mahiwa': route('The Nigerian Brigade marches from Namupa Mission to Mahiwa and out to Nyangao, 15 – 18 October 1917', 'britain',
        [P.namupa, [39.236, -10.3], [39.25, -10.328], P.mahiwa, [39.284, -10.345], P.nyangao]),
      // the road of today from Lindi by Mtama, for the road of 1917; it ends short of Mahiwa, in front of Wahle
      'lindi-force-1917-nyangao': route('The columns from Lindi push inland to Nyangao, October 1917', 'britain',
        [P.lindi, [39.697, -10.03], [39.671, -10.012], [39.645, -10.016], [39.63, -10.05], [39.618, -10.1],
          [39.583, -10.148], [39.517, -10.207], [39.456, -10.241], [39.429, -10.25], [39.395, -10.286], P.mtama,
          [39.322, -10.323], [39.303, -10.329], [39.294, -10.337]]),
    },
    markers: {
      lindi: { lnglat: P.lindi, icon: 'anchor', color: 'britain', label: 'Lindi',
        note: 'The British push inland from here, October 1917' },
      nyangao: { lnglat: P.nyangao, icon: 'flag', color: 'britain', label: 'Nyangao',
        note: 'Two columns attack from here, 17 and 18 October 1917' },
      mahiwa: { lnglat: P.mahiwa, icon: 'shield', color: 'germany', label: 'Mahiwa',
        note: 'The Nigerians are surrounded, 15 to 18 October 1917' },
      'namupa-mission': { lnglat: P.namupa, icon: 'church', color: 'britain', label: 'Namupa Mission',
        note: 'The Nigerian Brigade arrives, 14 October 1917' },
    } },
  { dir: '050-ngomano', id: 'ngomano',
    title: 'Across the Rovuma', date: '25 November 1917', from: '1917-11-25',
    bbox: [37.0, -12.8, 40.1, -10.3], battle: 'ngomano-1917', mapSources: OSM,
    zones: ['germany-1914-cut-c3df18', 'allies-occupied-1917-11', 'portugal-1914-cut-7fb8fc'],
    routes: ['lettow-vorbeck-1917-ngomano'],
    routeFiles: {
      // by Kitangari and Nevale (Newala today), which Lettow-Vorbeck names, south to the river; up its north bank and
      // across it just above the mouth of the Lugenda; then up the Lugenda
      'lettow-vorbeck-1917-ngomano': route("Lettow-Vorbeck's force marches from Nambindinga over the Rovuma and up the Lugenda, November 1917", 'germany',
        [P.nambindinga, P.kitangari, P.newala, [39.2, -11.12], [39.07, -11.135], [38.93, -11.145], [38.84, -11.18],
          [38.75, -11.24], [38.62, -11.27], [38.53, -11.34], [38.47, -11.385], [38.455, -11.425], P.ngomano,
          [38.455, -11.49], [38.425, -11.58], [38.415, -11.72], [38.43, -11.85], [38.41, -11.97], P.lugenda,
          [38.281, -12.148]]),
    },
    markers: {
      rovuma: { lnglat: P.rovuma, icon: 'waves', label: 'Rovuma',
        note: 'The border river, crossed on 25 November 1917' },
      ngomano: { lnglat: P.ngomano, icon: 'tent', color: 'portugal', label: 'Ngomano',
        note: 'A Portuguese camp is stormed, 25 November 1917' },
      lugenda: { lnglat: P.lugenda, icon: 'waves', color: 'portugal', label: 'Lugenda',
        note: 'The march goes on up this river, late November 1917' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/060-the-convoys/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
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
  return s + `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Convoys"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  const when = p.to ? `{ from: ${p.from}, to: ${p.to} }` : p.from;
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  if (p.mapSources) y += `map_sources:\n  - text: ${p.mapSources.text}\n    url: ${p.mapSources.url}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 060: wrote', pages.length, 'pages');
