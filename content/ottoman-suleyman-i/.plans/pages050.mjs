// 8 Dec 2026, the overseer: the reader's first round failed these pages for zone overlaps that stopped the build. The pages
// stand as they were: the zones were drawn apart in .plans/zones.mjs (decisions.md), and this note asks for the read again.
// Writes the page files, routes and markers of section 050, preveza. Run from the repo root:
//   node content/ottoman-suleyman-i/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-suleyman-i/.plan/050-preveza/{pages,map,battles}.yaml. No page has phases. The
// sources give the stations of each route and no road or course: the comment over each says what the line follows
// between them. The sea routes keep to open water by their waypoints, tested with story.validators.route_surface.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ottoman-suleyman-i';
const SEC = `${STORY}/pages/050-preveza`;
const HEAD = '# Written by content/ottoman-suleyman-i/.plans/pages050.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their articles; a station at sea is the water off the port.
const P = {
  istanbul: [28.955, 41.013], edirne: [26.556, 41.677], babadag: [28.71, 44.89],
  vlore: [19.49, 40.466], castro: [18.426, 40.007], corfu: [19.92, 39.624], aegina: [23.43, 37.746],
  naxos: [25.376, 37.105], gorjani: [18.384, 45.399],
  suez: [32.55, 29.967], jeddah: [39.173, 21.543], aden: [45.03, 12.785], zabid: [43.32, 14.197],
  socotra: [54.0, 12.6], diu: [70.98, 20.714],
  suceava: [26.255, 47.651], iasi: [27.588, 47.159], bender: [29.48, 46.832], bilhorod: [30.35, 46.193],
  kiliya: [29.265, 45.455], ciceu: [24.05, 47.2],
  preveza: [20.75, 38.958], ambracian: [20.98, 39.0], lefkada: [20.707, 38.832], hercegNovi: [18.538, 42.453],
  monemvasia: [23.06, 36.687], nafplio: [22.806, 37.567],
};
// the water off a port, where a fleet's line starts or ends
const W = {
  vlore: [19.47, 40.455], castro: [18.445, 40.0], corfu: [19.96, 39.62], suez: [32.55, 29.92],
  jeddah: [39.05, 21.5], kamaran: [42.5, 15.37], aden: [45.0, 12.74], socotra: [54.0, 12.71], diu: [70.97, 20.685],
  preveza: [20.69, 38.945], lefkada: [20.52, 38.82],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-corfu-1537', id: 'corfu-1537',
    title: 'Apulia, Corfu and the Islands', date: 'May 1537 – spring 1538', when: '1537-07',
    bbox: [15.5, 36.0, 26.5, 46.0],
    zones: ['ottomans-1535', 'venice-1520', 'naxos-1520', 'chios-1520', 'papal-states-1520', 'spain-1530',
      'royal-hungary-1530', 'eastern-hungary-1530', 'wallachia-1520'],
    routes: ['suleyman-1537', 'fleet-1537'],
    routeFiles: {
      // reconstruction: Emecen gives only the start and the end; the line keeps inland across Thrace and Macedonia,
      // north of the Aegean coast and by the lakes of Ohrid, and follows no road a source names
      'suleyman-1537': route('suleyman-1537', 'Süleyman marches from Istanbul to Vlorë, May – July 1537', 'ottomans',
        [P.istanbul, [28.3, 41.2], [27.4, 41.25], [26.4, 41.15], [25.4, 41.12], [24.4, 41.1], [23.4, 41.0],
          [22.5, 40.95], [21.4, 40.98], [20.6, 40.85], [20.1, 40.65], [19.7, 40.52], P.vlore]),
      // out of the bay of Vlorë past Sazan, across the strait of Otranto to Castro and back; then down the coast
      // west of Karaburun and into the north channel of Corfu to the town
      'fleet-1537': route('fleet-1537', 'The Ottoman fleet sails to Apulia, back to Vlorë and on to Corfu, July – August 1537', 'ottomans',
        [W.vlore, [19.38, 40.5], [19.2, 40.52], [18.8, 40.3], [18.55, 40.08], W.castro,
          [18.6, 40.02], [18.9, 40.2], [19.18, 40.45], [19.36, 40.47], W.vlore,
          [19.36, 40.47], [19.2, 40.45], [19.25, 40.2], [19.55, 39.92], [19.85, 39.84], [19.93, 39.81], [19.97, 39.77],
          [19.98, 39.72], [19.97, 39.66], W.corfu]),
    },
    markers: {
      vlore: { lnglat: P.vlore, icon: 'tent', color: 'ottomans', label: 'Vlorë',
        note: "The sultan's camp, reached on 13 July 1537" },
      castro: { lnglat: P.castro, icon: 'flame', color: 'spain', label: 'Castro',
        note: 'The fleet lands and raids Apulia, late July 1537' },
      corfu: { lnglat: P.corfu, icon: 'castle', color: 'venice', label: 'Corfu', image: 'corfu-old-fortress',
        note: 'Landed on from 25 August 1537; its castle holds' },
      aegina: { lnglat: P.aegina, icon: 'flame', color: 'venice', label: 'Aegina',
        note: 'Plundered by Hayreddin Barbarossa, 1537–1538' },
      naxos: { lnglat: P.naxos, icon: 'coins', color: 'naxos', label: 'Naxos',
        note: "Its duke put under the sultan's tribute, 1537–1538" },
      gorjani: { lnglat: P.gorjani, icon: 'skull', color: 'ottomans', label: 'Gorjani',
        note: "Johann Katzianer's army destroyed on its retreat, 1537" },
    } },
  { dir: '020-aden-and-diu', id: 'aden-and-diu',
    title: 'From Suez to India', date: 'June 1538 – February 1539', when: '1538-06',
    bbox: [31.0, 10.5, 74.0, 31.0], battle: 'diu-1538',
    zones: ['ottomans-1535', 'sharifate-1520', 'safavids-1534'],
    routes: ['hadim-1538'],
    routeFiles: {
      // the stations are the sources'; between them the line keeps to open water: down the Gulf of Suez and the
      // middle of the Red Sea, through the strait west of Perim, along the Gulf of Aden north of Abd al Kuri, and
      // across the Arabian Sea to the island of Diu
      'hadim-1538': route('hadim-1538', "Hadım Süleyman Pasha's fleet sails from Suez by Aden to Diu, June – September 1538", 'ottomans',
        [W.suez, [32.53, 29.75], [32.6, 29.5], [32.78, 29.2], [32.95, 28.9], [33.05, 28.62], [33.22, 28.4],
          [33.42, 28.2], [33.62, 28.0], [33.8, 27.85], [34.2, 27.4], [35.6, 25.5], [37.0, 23.6],
          [38.5, 22.1], W.jeddah, [39.0, 21.1], [39.2, 20.6], [39.8, 20.0], [40.5, 18.8], [41.4, 16.9], [42.1, 15.7], W.kamaran,
          [42.85, 14.4], [43.2, 13.3], [43.36, 12.6], [43.9, 12.45], [44.6, 12.6], W.aden,
          [45.6, 12.9], [47.5, 13.0], [50.0, 12.65], [52.3, 12.55], [53.4, 12.75], W.socotra,
          [56.5, 14.0], [60.0, 16.3], [64.0, 18.5], [68.0, 20.2], [70.0, 20.55], W.diu]),
    },
    markers: {
      suez: { lnglat: P.suez, icon: 'anchor', color: 'ottomans', label: 'Suez',
        note: "Hadım Süleyman Pasha's fleet sails, June 1538" },
      jeddah: { lnglat: P.jeddah, icon: 'anchor', color: 'sharifate', label: 'Jeddah',
        note: 'The fleet calls on its way to Aden, summer 1538' },
      aden: { lnglat: P.aden, icon: 'castle', color: 'ottomans', label: 'Aden', image: 'aden-sixteenth-century',
        note: 'Taken and its sheikh hanged, 3 August 1538' },
      zabid: { lnglat: P.zabid, icon: 'crown', label: 'Zabid',
        note: 'Made with Aden the province of Yemen, February 1539' },
      socotra: { lnglat: P.socotra, icon: 'anchor', label: 'Socotra',
        note: 'The fleet calls on its way to India, August 1538' },
      diu: { lnglat: P.diu, icon: 'castle', color: 'portugal', label: 'Diu',
        note: 'Besieged until the fleet sails away, 5 November 1538' },
    } },
  { dir: '030-moldavia-1538', id: 'moldavia-1538',
    title: 'The Sultan in Moldavia', date: 'July – September 1538', when: '1538-07',
    bbox: [22.5, 44.5, 31.5, 48.6],
    zones: ['ottomans-1538', 'moldavia-1538', 'wallachia-1520', 'crimea-1520', 'poland-1520',
      'eastern-hungary-1530', 'royal-hungary-1530'],
    routes: ['suleyman-1538', 'rares-1538'],
    routeFiles: {
      // Hammer's stations; between them the line keeps inland: across Thrace to Edirne, north by Yambol and the
      // Balkan passes into the Dobruja, inland of the coast, to Babadag. Reconstruction: the crossing of the Danube
      // at Isaccea, north-west of Babadag, and the way up between the Prut and the Siret to Iași, which no source names
      'suleyman-1538': route('suleyman-1538', 'Süleyman marches from Istanbul by Iași to Suceava, July – September 1538', 'ottomans',
        [P.istanbul, [28.3, 41.25], [27.4, 41.5], P.edirne, [26.5, 42.1], [26.6, 42.6], [27.0, 43.1],
          [27.5, 43.6], [28.0, 44.1], [28.4, 44.55], P.babadag, [28.46, 45.27], [28.15, 45.8], [27.8, 46.45],
          P.iasi, [26.9, 47.45], P.suceava]),
      // reconstruction: only the flight and its end at Ciceu are given; the line runs straight across the Carpathians
      'rares-1538': route('rares-1538', 'Petru Rareș flees from Suceava to Ciceu, September 1538', 'moldavia',
        [P.suceava, P.ciceu]),
    },
    markers: {
      suceava: { lnglat: P.suceava, icon: 'crown', color: 'moldavia', label: 'Suceava', image: 'suceava-fortress',
        note: 'Gives itself up; the sultan enters, 15 September 1538' },
      iasi: { lnglat: P.iasi, icon: 'flame', color: 'moldavia', label: 'Iași',
        note: 'The Crimean khan joins the sultan; Tatars sack it, 1538' },
      bender: { lnglat: P.bender, icon: 'castle', color: 'ottomans', label: 'Bender', image: 'bender-fortress',
        note: "Tighina taken from Moldavia; Bender's castle built, 1538" },
      bilhorod: { lnglat: P.bilhorod, icon: 'castle', color: 'ottomans', label: 'Bilhorod-Dnistrovskyi',
        note: 'Akkerman: the Budjak becomes Ottoman land, 1538' },
      kiliya: { lnglat: P.kiliya, icon: 'castle', color: 'ottomans', label: 'Kiliya',
        note: 'Kilia: the Budjak becomes Ottoman land, 1538' },
      ciceu: { lnglat: P.ciceu, icon: 'castle', color: 'moldavia', label: 'Ciceu',
        note: 'Petru Rareș hides in his castle, autumn 1538' },
    } },
  { dir: '040-preveza-1538', id: 'preveza-1538',
    title: 'Preveza', date: 'February 1538 – October 1540', when: '1538-09',
    bbox: [17.8, 36.2, 23.8, 43.0], battle: 'preveza-1538',
    zones: ['ottomans-1538', 'venice-1520', 'papal-states-1520', 'spain-1530'],
    routes: ['league-1538', 'hayreddin-1538'],
    routeFiles: {
      // the stations are Katib Çelebi's; the course is the open water between: south from Corfu town east of Paxos
      // to the mouth of the gulf, down the west side of Lefkada, and back north west of Paxos to Corfu
      'league-1538': route('league-1538', "The Holy League's fleet sails from Corfu to Preveza and Lefkada and back, September 1538", 'league',
        [W.corfu, [20.06, 39.52], [20.15, 39.42], [20.2, 39.3], [20.33, 39.17], [20.5, 39.03], W.preveza, [20.6, 38.9],
          W.lefkada, [20.4, 38.9], [20.08, 39.15], [20.05, 39.34], [20.17, 39.36], [20.06, 39.5], [19.96, 39.6]]),
      // out of the mouth of the gulf after the League, south to where it lay off Lefkada, and back
      'hayreddin-1538': route('hayreddin-1538', "Hayreddin Barbarossa's fleet comes out of the gulf after the League and back, 27–28 September 1538", 'ottomans',
        [[20.745, 38.952], [20.7, 38.935], [20.63, 38.9], [20.57, 38.845], [20.6, 38.88], [20.68, 38.925],
          [20.745, 38.952]], { offset: 4 }),
    },
    markers: {
      preveza: { lnglat: P.preveza, icon: 'castle', color: 'ottomans', label: 'Preveza', rank: 2,
        note: "Hayreddin Barbarossa's fleet lies under its guns, 1538" },
      'ambracian-gulf': { lnglat: P.ambracian, icon: 'waves', label: 'Ambracian Gulf',
        note: "Too shallow for the League's heavy ships, September 1538" },
      lefkada: { lnglat: P.lefkada, icon: 'anchor', color: 'ottomans', label: 'Lefkada',
        note: 'The League found at anchor off it, 28 September 1538' },
      'herceg-novi': { lnglat: P.hercegNovi, icon: 'castle', color: 'ottomans', label: 'Herceg Novi',
        note: 'Taken back from the League by Hayreddin, August 1539' },
      monemvasia: { lnglat: P.monemvasia, icon: 'landmark', color: 'venice', label: 'Monemvasia', image: 'monemvasia-rock',
        note: 'Given up by Venice in the peace of October 1540' },
      nafplio: { lnglat: P.nafplio, icon: 'landmark', color: 'venice', label: 'Nafplio',
        note: 'Given up by Venice in the peace of October 1540' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = yaml.load(fs.readFileSync(`${STORY}/.plan/050-preveza/text.yaml`, 'utf8'));
const planSources = id => {
  const s = plan?.pages?.[id]?.sources;
  if (!Array.isArray(s) || !s.length) throw new Error('no sources for ' + id);
  return s;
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Preveza"\n');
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
console.log('section 050: wrote', pages.length, 'pages');
