// Writes the page files, routes and markers of section 040, the-war-with-venice. Run from the repo root:
//   node content/ottoman-bayezid-ii-selim-i/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-bayezid-ii-selim-i/.plan/040-the-war-with-venice/{pages,map}.yaml. The comment
// over each route says what its line follows; router.cjs keeps a sea route on water and a land route on land.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { fix } = require('./router.cjs');

const STORY = 'content/ottoman-bayezid-ii-selim-i';
const SEC = `${STORY}/pages/040-the-war-with-venice`;
const HEAD = '# Written by content/ottoman-bayezid-ii-selim-i/.plans/pages040.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of map.yaml's markers where it gives them, else of the town today.
const P = {
  edirne: [26.56, 41.68], gallipoli: [26.67, 40.41], sapientza: [21.71, 36.75], methoni: [21.71, 36.82],
  nafpaktos: [21.83, 38.39], pylos: [21.66, 36.96], koroni: [21.96, 36.80], nafplio: [22.80, 37.57],
  leontari: [22.13, 37.36], kefalonia: [20.53, 38.15], durres: [19.45, 41.31], mytilene: [26.56, 39.11],
  lefkada: [20.71, 38.84], istanbul: [28.98, 41.01], monemvasia: [23.06, 36.69], gradisca: [13.50, 45.89],
  codroipo: [12.97, 45.95], venice: [12.33, 45.44], zadar: [15.23, 44.12], makarska: [17.02, 43.30],
  sarajevo: [18.41, 43.86],
  // the army's march ends on the shore at Nafpaktos, inside the coast of Natural Earth 1:10m
  // anchorages at sea, beside the places the plan names as stations
  sapientzaSea: [21.67, 36.77], methoniSea: [21.715, 36.81], corfuSea: [19.95, 39.6], pylosSea: [21.665, 36.9],
  nafpaktosSea: [21.83, 38.38], nafpaktosLand: [21.83, 38.405], gallipoliSea: [26.665, 40.395],
};

const route = (name, color, mode, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: fix(mode, coords) } });

const pages = [
  { dir: '010-the-fleet-sails-west', id: 'the-fleet-sails-west',
    title: 'The Fleet Sails West', date: 'Summer 1499', when: '1499-06',
    bbox: [19.4, 35.9, 27.3, 42.2],
    zones: ['ottomans-1484', 'venice-1489', 'chios-1481', 'knights-1481', 'ragusa-1481', 'naples-1481', 'wallachia-1481', 'hungary-1481', 'moldavia-1484'],
    routes: [['bayezid-1499-lepanto', 'davud-1499-sapienza'], 'grimani-1499-modon'],
    routeFiles: {
      // reconstruction: Fisher's stations Edirne, Plovdiv, Samokov, Skopje and Bitola (Monastir), joined town to
      // town; beyond Bitola by Kozani, Larissa and Lamia through Thessaly to the north shore of the gulf at
      // Nafpaktos, a way no source gives
      'bayezid-1499-lepanto': route('Bayezid II marches from Edirne on Nafpaktos, summer 1499', 'ottomans', 'land',
        [P.edirne, [25.6, 41.95], [24.75, 42.15], [24.1, 42.25], [23.56, 42.34], [22.7, 42.25], [21.43, 42.0],
          [21.4, 41.5], [21.34, 41.03], [21.79, 40.3], [22.19, 39.89], [22.42, 39.64], [22.38, 39.3], [22.43, 38.9],
          [22.43, 38.67], [22.38, 38.53], [22.2, 38.5], [22.0, 38.42], P.nafpaktosLand]),
      // reconstruction: down the Dardanelles from Gallipoli to Lemnos and Chios (Wikipedia alone), past the south
      // cape of Euboea, off the mouth of the Gulf of Argolis by Nafplio (Fisher), between Cape Malea and Kythira,
      // round Cape Matapan and across the Messenian gulf to Sapientza; at sea, clear of the coasts
      'davud-1499-sapienza': route("Davud Pasha's fleet sails from Gallipoli to Sapientza, June – July 1499", 'ottomans', 'sea',
        [P.gallipoliSea, [26.5, 40.24], [26.3, 40.08], [26.1, 39.98], [25.6, 39.85], [25.3, 39.82], [25.6, 39.3],
          [26.0, 38.75], [26.2, 38.4], [25.6, 38.2], [24.7, 37.95], [23.9, 37.6], [23.2, 37.3], [23.25, 36.75],
          [23.1, 36.38], [22.6, 36.3], [22.45, 36.3], [22.1, 36.6], [21.85, 36.7], [21.72, 36.715], [21.665, 36.74], P.sapientzaSea]),
      // sourced stations, Corfu then Modon (Zinkeisen); the course down the west coast of Greece is drawn at sea
      'grimani-1499-modon': route("Antonio Grimani's fleet sails from Corfu to Methoni, summer 1499", 'venice', 'sea',
        [P.corfuSea, [20.1, 39.4], [20.35, 39.0], [20.45, 38.7], [20.25, 38.25], [20.5, 37.85], [20.85, 37.45],
          [21.3, 37.1], [21.55, 36.9], [21.67, 36.8], P.methoniSea]),
    },
    markers: {
      'edirne-1499': { lnglat: P.edirne, icon: 'flag', color: 'ottomans', label: 'Edirne',
        note: 'Bayezid II marches out for Nafpaktos, summer 1499' },
      'gallipoli-1499': { lnglat: P.gallipoli, icon: 'anchor', color: 'ottomans', label: 'Gallipoli',
        note: "Davud Pasha's fleet leaves the Straits, June 1499" },
      'sapienza-1499': { lnglat: P.sapientza, icon: 'anchor', color: 'ottomans', label: 'Sapientza',
        note: 'Contrary winds hold the Ottoman fleet, July 1499' },
      'modon-1499': { lnglat: P.methoni, icon: 'anchor', color: 'venice', label: 'Methoni',
        note: "Antonio Grimani's fleet lies at anchor, July 1499", rank: 2 },
      'lepanto-1499': { lnglat: P.nafpaktos, icon: 'castle', color: 'venice', label: 'Nafpaktos',
        note: 'Goal of the Ottoman army and fleet, summer 1499' },
    } },
  { dir: '020-zonchio', id: 'zonchio',
    title: 'Zonchio and Lepanto', date: 'August 1499', when: '1499-08-12',
    bbox: [20.5, 36.55, 22.4, 38.55], battle: 'zonchio-1499',
    zones: ['ottomans-1484', 'venice-1489'],
    routes: ['davud-1499-navarino', ['grimani-1499-navarino', 'loredan-1499-navarino'], 'grimani-1499-tornese', 'davud-1499-lepanto'],
    routeFiles: {
      // sourced: from the anchorage west of Sapientza north to Navarino, close under the shore (Fisher, Miller, Iorga)
      'davud-1499-navarino': route("Davud Pasha's fleet creeps from Sapientza to Pylos, 8 – 10 August 1499", 'ottomans', 'sea',
        [P.sapientzaSea, [21.655, 36.8], [21.655, 36.84], P.pylosSea]),
      // reconstruction: from Modon after the Ottomans (Fisher), drawn to seaward of their route
      'grimani-1499-navarino': route("Antonio Grimani's fleet follows from Methoni to Pylos, August 1499", 'venice', 'sea',
        [P.methoniSea, [21.66, 36.79], [21.6, 36.85], [21.57, 36.93], [21.57, 36.99]]),
      // reconstruction: Andrea Loredan comes newly from Corfu (Iorga); his course down the coast is inferred and
      // enters the frame from the north
      'loredan-1499-navarino': route("Andrea Loredan's ships sail from Corfu to Pylos, August 1499", 'venice', 'sea',
        [P.corfuSea, [20.1, 39.4], [20.35, 39.0], [20.45, 38.7], [20.25, 38.25], [20.5, 37.85], [20.85, 37.45],
          [21.3, 37.15], [21.55, 37.02]]),
      // reconstruction: Fisher's stations, Zante and then Castle Tornese; the course at sea between them is inferred
      'grimani-1499-tornese': route('The Venetian fleet sails by Zakynthos to Chlemoutsi, August 1499', 'venice', 'sea',
        [[21.56, 37.0], [21.3, 37.35], [21.0, 37.65], [20.93, 37.77], [21.0, 37.84], [21.06, 37.88]]),
      // sourced: Fisher's and Iorga's stations, Castle Tornese, Chiarenza (Kyllini) and Cape de Pappas (Araxos),
      // into the gulf to Nafpaktos; close under the shore, as all accounts keep it
      'davud-1499-lepanto': route("Davud Pasha's fleet fights its way to Nafpaktos, 12 – 29 August 1499", 'ottomans', 'sea',
        [P.pylosSea, [21.62, 36.97], [21.6, 37.05], [21.62, 37.25], [21.58, 37.45], [21.38, 37.62], [21.25, 37.72],
          [21.09, 37.87], [21.16, 37.95], [21.28, 38.08], [21.36, 38.21], [21.55, 38.3], [21.7, 38.3], [21.78, 38.315],
          P.nafpaktosSea]),
    },
    markers: {
      'sapienza-zonchio': { lnglat: P.sapientza, icon: 'anchor', color: 'ottomans', label: 'Sapientza',
        note: 'The Ottoman fleet sails for Navarino, 8 – 10 August 1499', rank: 1 },
      'modon-zonchio': { lnglat: P.methoni, icon: 'anchor', color: 'venice', label: 'Methoni',
        note: "Antonio Grimani's fleet follows the Ottomans, August 1499", rank: 2 },
      'navarino-1499': { lnglat: P.pylos, icon: 'flame', color: 'venice', label: 'Pylos',
        note: 'Three great ships burn off Navarino, August 1499' },
      'lepanto-siege-1499': { lnglat: P.nafpaktos, icon: 'castle', color: 'venice', label: 'Nafpaktos',
        note: 'Lepanto surrenders to the Ottoman army, end of August 1499' },
    } },
  { dir: '030-raid-into-friuli', id: 'raid-into-friuli',
    title: 'Raiders in Friuli', date: 'Autumn 1499', when: '1499-09',
    bbox: [11.3, 42.8, 18.9, 46.7],
    zones: ['ottomans-1499', 'venice-1499', 'hungary-1481', 'ragusa-1481', 'papal-states-1481', 'naples-1481'],
    routes: ['iskender-1499-friuli'],
    routeFiles: {
      // reconstruction: from Sarajevo (Fisher) through the Bosnian and Croatian hinterland by Travnik, Jajce, Bihać
      // and Ogulin, inland of Venice's Dalmatian towns, and by Postojna and the Vipava valley to the Isonzo at
      // Gradisca (Hammer's camp) and the Tagliamento at Codroipo; no source gives the way
      'iskender-1499-friuli': route("İskender Pasha's raiders ride from Sarajevo across the Isonzo to the Tagliamento, September – October 1499", 'ottomans', 'land',
        [P.sarajevo, [17.67, 44.23], [17.27, 44.34], [16.5, 44.6], [15.87, 44.81], [15.4, 45.05], [15.23, 45.27],
          [14.8, 45.42], [14.5, 45.62], [14.21, 45.78], [13.96, 45.85], [13.65, 45.93], [13.53, 45.9], P.gradisca,
          [13.25, 45.93], P.codroipo]),
    },
    markers: {
      'gradisca-1499': { lnglat: P.gradisca, icon: 'castle', color: 'venice', label: "Gradisca d'Isonzo",
        image: 'gradisca-fortress', note: 'Andrea Zancani stays behind the walls, September 1499', rank: 2 },
      'tagliamento-1499': { lnglat: P.codroipo, icon: 'waves', color: 'ottomans', label: 'Tagliamento',
        note: 'Ottoman riders cross towards Vicenza, autumn 1499' },
      'venice-1499': { lnglat: P.venice, icon: 'landmark', color: 'venice', label: 'Venice',
        note: 'Venice fears for the city as the raiders near, autumn 1499' },
      'zara-1499': { lnglat: P.zadar, icon: 'shield', color: 'venice', label: 'Zadar',
        note: "Ottoman raiders strike Venice's Dalmatia, 1499" },
      'makarska-1499': { lnglat: P.makarska, icon: 'flag', color: 'ottomans', label: 'Makarska',
        note: 'Taken by the Ottomans with the coast to the Neretva, 1499' },
    } },
  { dir: '040-the-two-eyes', id: 'the-two-eyes',
    title: 'The Two Eyes of Venice', date: 'Summer 1500', when: '1500-07',
    bbox: [21.0, 36.4, 23.3, 37.9], battle: 'modon-1500',
    zones: ['ottomans-1499', 'venice-1499'],
    routes: ['bayezid-1500-modon'],
    routeFiles: {
      // reconstruction: from Leontari to Modon (Hammer, Zinkeisen); the road through Messenia is not given, so the
      // line runs down the valley by Meligalas and Androusa to the coast
      'bayezid-1500-modon': route('Bayezid II marches from Leontari on Methoni, summer 1500', 'ottomans', 'land',
        [P.leontari, [22.0, 37.25], [21.95, 37.15], [21.9, 37.03], [21.8, 36.92], P.methoni]),
    },
    markers: {
      'leontari-1500': { lnglat: P.leontari, icon: 'tent', color: 'ottomans', label: 'Leontari',
        note: "Bayezid II's camp before the siege of Modon, summer 1500" },
      'modon-1500': { lnglat: P.methoni, icon: 'castle', color: 'venice', label: 'Methoni',
        note: 'Stormed by the Ottomans, 9 or 10 August 1500', rank: 1 },
      'navarino-1500': { lnglat: P.pylos, icon: 'castle', color: 'venice', label: 'Pylos',
        note: 'Navarino gives up once Modon has fallen, August 1500', rank: 2 },
      'coron-1500': { lnglat: P.koroni, icon: 'castle', color: 'venice', label: 'Koroni',
        image: 'koroni-castle', note: 'Its townsmen make Coron surrender, 15 August 1500' },
      'nauplia-1500': { lnglat: P.nafplio, icon: 'shield', color: 'venice', label: 'Nafplio',
        note: 'Nauplia holds out and the sultan gives up its siege, 1500' },
    } },
  { dir: '050-venice-finds-allies', id: 'venice-finds-allies',
    title: 'Venice Finds Allies', date: '1500 – 1501', when: '1500-10',
    bbox: [19.0, 36.4, 27.3, 41.9],
    zones: ['ottomans-1500', 'venice-1500', 'chios-1481', 'knights-1481', 'ragusa-1481', 'naples-1481'],
    routes: [],
    routeFiles: {},
    markers: {
      'saint-george-1500': { lnglat: P.kefalonia, icon: 'castle', color: 'venice', label: 'Kefalonia',
        image: 'saint-george-castle-kefalonia', note: 'Spain and Venice take Saint George, 24 December 1500' },
      'navarino-1501': { lnglat: P.pylos, icon: 'castle', color: 'ottomans', label: 'Pylos',
        note: 'Won back by Venice, retaken by Kemal Reis, May 1501' },
      'durazzo-1501': { lnglat: P.durres, icon: 'castle', color: 'ottomans', label: 'Durrës',
        note: 'Durazzo taken by the Ottomans, summer 1501' },
      'mytilene-1501': { lnglat: P.mytilene, icon: 'shield', color: 'ottomans', label: 'Mytilene',
        note: 'French and Venetians besiege it in vain, October 1501' },
    } },
  { dir: '060-the-peace-of-1503', id: 'the-peace-of-1503',
    title: 'The Peace of 1503', date: '1502 – 1503', when: '1502-08',
    bbox: [19.0, 36.2, 29.5, 41.9],
    zones: ['ottomans-1503', 'venice-1503', 'chios-1481', 'knights-1481', 'ragusa-1481', 'naples-1481', 'mamluks-1481'],
    routes: [],
    routeFiles: {},
    markers: {
      'santa-maura-1502': { lnglat: P.lefkada, icon: 'castle', color: 'venice', label: 'Lefkada',
        image: 'lefkada-fortress', note: 'Benedetto Pesaro takes Santa Maura, 30 August 1502' },
      'istanbul-1502': { lnglat: P.istanbul, icon: 'scroll', color: 'ottomans', label: 'Istanbul',
        note: 'Venice and the sultan sign a treaty, 14 December 1502' },
      'cephalonia-1503': { lnglat: P.kefalonia, icon: 'flag', color: 'venice', label: 'Kefalonia',
        note: 'Venice keeps the island at the peace of 1503' },
      'nauplia-1503': { lnglat: P.nafplio, icon: 'flag', color: 'venice', label: 'Nafplio',
        note: 'Left to Venice in the Morea by the peace of 1503', rank: 2 },
      'monemvasia-1503': { lnglat: P.monemvasia, icon: 'flag', color: 'venice', label: 'Monemvasia',
        note: "Venice's other town in the Morea after the peace of 1503", rank: 1 },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/040-the-war-with-venice/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no plan for ' + id);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z0-9-]*:\n/);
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The War with Venice"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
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
  const rdir = path.join(dir, 'routes');
  fs.rmSync(rdir, { recursive: true, force: true });
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(rdir);
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(rdir, id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 040: wrote', pages.length, 'pages');
