// Writes the page files, routes and markers of section 040, jutland. Run from the repo root:
//   node content/ww1-sea-and-colonies-1914-1918/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-sea-and-colonies-1914-1918/.plan/040-jutland/{pages,map}.yaml. Every route is a
// reconstruction: the sources give the stations, and the comment over each says what the line follows. The numbers
// 060 to 080 are left for the phase pages of Jutland, which the battle implementor writes.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-sea-and-colonies-1914-1918';
const SEC = `${STORY}/pages/040-jutland`;
const HEAD = `# Written by ${STORY}/.plans/pages040.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places: by the coordinates of their article where it gives them (Salaita Hill, Latema Nek, Mora, Scapa Flow), and by
// the points of zones.mjs where it has the place.
const P = {
  salaita: [37.788, -3.388], taveta: [37.68, -3.40], latema: [37.618, -3.404], kilimanjaro: [37.355, -3.07],
  // no source gives the camp a place: on the road east of the hill, beyond the Njoro and outside the German strip
  serengeti: [37.94, -3.38],
  mora: [14.15, 11.05], jaunde: [11.52, 3.87], ebolowa: [11.15, 2.90],
  // no source names a place: just inside the Spanish border, south-west of Ebolowa
  spanishGuinea: [10.90, 1.95],
  folkestone: [1.17, 51.08], dieppe: [1.08, 49.92], boulogne: [1.61, 50.73],
  // about 13 miles from Dungeness on a course almost due south, where its captain and the German note put the attack
  // (Foreign Relations 1916, Supplement, document 308); the ship was found further east that night
  sussex: [1.00, 50.70],
  arusha: [36.68, -3.37], lolkissale: [36.42, -3.77], ufiome: [35.78, -4.22], salanga: [35.80, -4.52],
  kondoa: [35.79, -4.90], dodoma: [35.74, -6.17], burungi: [35.86, -5.15], heights: [35.80, -4.96],
  scapa: [-3.18, 58.89], cromarty: [-4.03, 57.69], forth: [-3.20, 56.04], jade: [8.17, 53.62],
  skagerrak: [9.20, 57.90], lowestoft: [1.75, 52.48],
  meeting: [4.25, 57.75],       // Jellicoe's meeting place, 57°45' N 4°15' E (Corbett, p. 324)
};

const route = (name, color, coords) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-salaita-hill', id: 'salaita-hill',
    title: 'Salaita Hill', date: '12 February – 12 March 1916', when: '1916-02-12',
    bbox: [37.25, -3.62, 38.05, -2.98], battle: 'salaita-hill-1916',
    zones: ['britain-1914-cut-41401d', 'germany-1914', 'central-powers-occupied-1914-11'],
    routes: [], routeFiles: {},
    markers: {
      'salaita-hill': { lnglat: P.salaita, icon: 'mountain', color: 'germany', label: 'Salaita Hill',
        note: 'South African attack fails, 12 February 1916' },
      'serengeti-camp': { lnglat: P.serengeti, icon: 'tent', color: 'britain', label: 'Serengeti camp',
        note: 'Two brigades set out at dawn, 12 February 1916' },
      taveta: { lnglat: P.taveta, icon: 'flag', color: 'germany', label: 'Taveta',
        note: 'German reserve marches from here, 12 February 1916' },
      'latema-nek': { lnglat: P.latema, icon: 'swords', color: 'britain', label: 'Latema Nek',
        note: 'British take the pass, 11 to 12 March 1916' },
      kilimanjaro: { lnglat: P.kilimanjaro, icon: 'mountain', color: 'germany', label: 'Kilimanjaro' },
    } },
  { dir: '020-the-end-in-kamerun', id: 'the-end-in-kamerun',
    title: 'The End in Kamerun', date: '18 February 1916', when: '1916-02-18',
    bbox: [8.4, 0.9, 16.4, 12.0], battle: 'mora-1916',
    zones: ['germany-1914-cut-a4e485', 'allies-occupied-1916-01', 'britain-1914-cut-fa0c53', 'france-1914-cut-386f1f',
      'belgium-1914', 'portugal-1914-cut-0d0310', 'neutral-1914-cut-83af0d'],
    routes: ['kamerun-force-1916-spanish-guinea'],
    routeFiles: {
      // south from Jaunde over the Nyong to Ebolowa, south-west by the last fights below it and over the border
      // (Njung, pp. 266 to 267); only the towns are the source's
      'kamerun-force-1916-spanish-guinea': route('The German force of Kamerun marches from Jaunde to Spanish Guinea, January – February 1916', 'germany',
        [P.jaunde, [11.45, 3.50], [11.30, 3.15], P.ebolowa, [11.02, 2.50], P.spanishGuinea]),
    },
    markers: {
      'mora-mountain': { lnglat: P.mora, icon: 'mountain', color: 'germany', label: 'Mora', image: 'mora-mountain-1916',
        note: 'Last Germans of Kamerun surrender, 18 February 1916' },
      'jaunde-1916': { lnglat: P.jaunde, icon: 'landmark', color: 'britain', label: 'Jaunde',
        note: 'British find the town empty, 1 January 1916' },
      'spanish-guinea': { lnglat: P.spanishGuinea, icon: 'flag', color: 'neutral', label: 'Spanish Guinea',
        note: 'Governor and army have crossed by 16 February 1916' },
    } },
  { dir: '030-the-sussex', id: 'the-sussex',
    title: 'The Sussex', date: '24 March – 4 May 1916', when: '1916-03-24',
    bbox: [-0.4, 49.75, 2.9, 51.4],
    zones: ['britain-1914-cut-490afa', 'france-1914-cut-04e104', 'belgium-1914-cut-bece18', 'central-powers-occupied-1916-03'],
    routes: [], routeFiles: {},
    markers: {
      'sussex-torpedoed': { lnglat: P.sussex, icon: 'ship', color: 'germany', label: 'The English Channel',
        note: 'A U-boat torpedoes the Sussex here, 24 March 1916' },
      folkestone: { lnglat: P.folkestone, icon: 'anchor', color: 'britain', label: 'Folkestone',
        note: 'The Sussex sails from here, 24 March 1916' },
      dieppe: { lnglat: P.dieppe, icon: 'anchor', color: 'france', label: 'Dieppe' },
      boulogne: { lnglat: P.boulogne, icon: 'anchor', color: 'france', label: 'Boulogne', image: 'sussex-boulogne-1916',
        note: 'The Sussex is towed in with its bow gone, March 1916' },
    } },
  { dir: '040-kondoa-irangi', id: 'kondoa-irangi',
    title: 'Kondoa Irangi', date: '7 – 10 May 1916', when: '1916-05-07',
    bbox: [34.5, -6.6, 37.9, -2.95], battle: 'kondoa-irangi-1916',
    zones: ['germany-1914-cut-346a6e', 'allies-occupied-1916-05', 'britain-1914-cut-8fcc40'],
    routes: ['van-deventer-1916-kondoa-irangi', 'lettow-vorbeck-1916-kondoa-irangi'],
    routeFiles: {
      // south-west to Lol Kissale, over the Tarangire to Ufiome and south by Salanga (London Gazette 29906,
      // paragraphs 8 to 10); the line between those places is inferred
      'van-deventer-1916-kondoa-irangi': route("Jacob van Deventer's South Africans ride from Arusha to Kondoa Irangi, April 1916", 'britain',
        [P.arusha, P.lolkissale, [36.08, -4.02], P.ufiome, P.salanga, P.kondoa]),
      // north from the railway to the Burungi Mountains, a day's march south of the town, and on to the heights four
      // miles before it (Lettow-Vorbeck, book II, chapter IV); the line between those places is inferred
      'lettow-vorbeck-1916-kondoa-irangi': route("Paul von Lettow-Vorbeck's force marches from Dodoma towards Kondoa Irangi, spring 1916", 'germany',
        [P.dodoma, [35.80, -5.80], [35.88, -5.45], P.burungi, P.heights]),
    },
    markers: {
      'kondoa-irangi': { lnglat: P.kondoa, icon: 'flag', color: 'britain', label: 'Kondoa Irangi',
        note: 'South Africans hold the town, 10 May 1916' },
      dodoma: { lnglat: P.dodoma, icon: 'train-front', color: 'germany', label: 'Dodoma',
        note: 'Germans march north from the railway, spring 1916' },
      arusha: { lnglat: P.arusha, icon: 'flag', color: 'britain', label: 'Arusha',
        note: 'South Africans ride south from here, April 1916' },
    } },
  { dir: '050-the-fleets-sail', id: 'the-fleets-sail',
    title: 'The Fleets Sail', date: '30 – 31 May 1916', when: '1916-05-30',
    bbox: [-4.4, 52.2, 10.8, 59.2], battle: 'jutland-1916',
    zones: ['britain-1914-cut-b71099', 'germany-1914', 'neutral-1914-cut-f3e4dc', 'france-1914-cut-05f0de',
      'belgium-1914-cut-bece18', 'austria-hungary-1914-cut-aae2ec', 'italy-1915-cut-490afa', 'central-powers-occupied-1916-03'],
    // the three British forces were at sea together, before the Germans sailed
    routes: [['jellicoe-1916-jutland', 'jerram-1916-jutland', 'beatty-1916-jutland'], 'high-seas-fleet-1916-jutland'],
    routeFiles: {
      // out by the Pentland Firth and straight to the meeting place
      'jellicoe-1916-jutland': route("John Jellicoe's fleet sails from Scapa Flow towards the Skagerrak, 30–31 May 1916", 'britain',
        [P.scapa, [-3.05, 58.82], [-3.03, 58.72], [-2.90, 58.70], [-2.40, 58.67], P.meeting]),
      // out by the Moray Firth, clear of Kinnaird Head, and straight to the same place
      'jerram-1916-jutland': route("Martyn Jerram's battleships sail from Cromarty to join John Jellicoe, 30–31 May 1916", 'britain',
        [P.cromarty, [-3.95, 57.69], [-3.60, 57.80], [-1.90, 57.85], P.meeting]),
      // down the Firth, through the noon place of the flagship, 56°46' N 3°36' E (Corbett, p. 327), and about 25 miles on
      'beatty-1916-jutland': route("David Beatty's fleet of battlecruisers sails from the Firth of Forth towards Jutland, 30–31 May 1916", 'britain',
        [P.forth, [-2.90, 56.10], [-2.45, 56.17], [3.60, 56.767], [4.36, 56.71]]),
      // out of the Jade west of Heligoland, and north with Horns Reef and the Danish coast out of sight to the east, to
      // about fifty miles east of Beatty (Corbett, p. 328)
      'high-seas-fleet-1916-jutland': route('The High Seas Fleet, with Franz von Hipper ahead, sails from the Jade towards Jutland, 31 May 1916', 'germany',
        [P.jade, [8.05, 53.80], [7.55, 54.10], [6.95, 54.70], [6.45, 55.60], [5.87, 56.68]]),
    },
    markers: {
      'scapa-flow-1916': { lnglat: P.scapa, icon: 'anchor', color: 'britain', label: 'Scapa Flow', image: 'grand-fleet-1916',
        note: 'Jellicoe sails with the main fleet, 30 May 1916' },
      cromarty: { lnglat: P.cromarty, icon: 'anchor', color: 'britain', label: 'Cromarty',
        note: "Jerram's battleships sail, 30 May 1916" },
      'firth-of-forth': { lnglat: P.forth, icon: 'anchor', color: 'britain', label: 'The Firth of Forth',
        note: "Beatty's battlecruisers sail, 30 May 1916" },
      jade: { lnglat: P.jade, icon: 'anchor', color: 'germany', label: 'The Jade',
        note: 'German fleet sails early on 31 May 1916' },
      skagerrak: { lnglat: P.skagerrak, icon: 'waves', label: 'The Skagerrak' },
      'lowestoft-raid': { lnglat: P.lowestoft, icon: 'flame', color: 'britain', label: 'Lowestoft',
        note: 'German battlecruisers shell the town, 25 April 1916' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`, one line of JSON).
const plan = fs.readFileSync(`${STORY}/.plan/040-jutland/text.yaml`, 'utf8').split('\n');
const planSources = id => {
  const at = plan.indexOf(`  ${id}:`);
  const line = plan.slice(at).find(l => l.startsWith('    sources: '));
  if (at < 0 || !line) throw new Error('no sources for ' + id);
  return JSON.parse(line.replace('    sources: ', ''));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Jutland"\n');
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
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 040: wrote', pages.length, 'pages');
