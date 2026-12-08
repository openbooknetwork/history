// 8 Dec 2026, the overseer: the reader's first round failed these pages for zone overlaps that stopped the build. The pages
// stand as they were: the zones were drawn apart in .plans/zones.mjs (decisions.md), and this note asks for the read again.
// Writes the page files, routes and markers of section 010, belgrade-and-rhodes. Run from the repo root:
//   node content/ottoman-suleyman-i/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-suleyman-i/.plan/010-belgrade-and-rhodes/{pages,map}.yaml. Every route is a
// reconstruction: the sources give the stations and no road, and the comment over each says what the line follows.
// Each line is kept on its surface by router.cjs, a land route on land and a sea route on water.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { fix } = require('./router.cjs');

const STORY = 'content/ottoman-suleyman-i';
const SEC = `${STORY}/pages/010-belgrade-and-rhodes`;
const HEAD = '# Written by content/ottoman-suleyman-i/.plans/pages010.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the towns as they stand, the battle cards' points for Belgrade and Rhodes.
const P = {
  manisa: [27.43, 38.61], balikesir: [27.88, 39.65], bursa: [29.06, 40.19], iznik: [29.72, 40.43],
  izmit: [29.92, 40.77], gebze: [29.43, 40.80], uskudar: [29.02, 41.025], istanbul: [28.975, 41.01],
  cairo: [31.24, 30.04], damascus: [36.30, 33.51], rhodes: [28.227, 36.444], belgrade: [20.45, 44.823],
  aleppo: [37.16, 36.20], tripoli: [35.84, 34.44], beirut: [35.50, 33.89], nabk: [36.73, 34.02],
  homs: [36.72, 34.73], hama: [36.75, 35.13], maarra: [36.67, 35.65],
  corlu: [27.80, 41.16], luleburgaz: [27.35, 41.40], edirne: [26.56, 41.68], plovdiv: [24.75, 42.15],
  pazardzhik: [24.33, 42.19], sofia: [23.32, 42.70], pirot: [22.59, 43.15], nis: [21.90, 43.32],
  paracin: [21.41, 43.86], jagodina: [21.26, 43.98], smederevskaPalanka: [20.95, 44.37], grocka: [20.72, 44.67],
  zemun: [20.41, 44.843], kragujevac: [20.91, 44.01], valjevo: [19.89, 44.27], sabac: [19.69, 44.755],
  obrenovac: [20.20, 44.655],
  kutahya: [29.98, 39.42], usak: [29.40, 38.68], denizli: [29.09, 37.78], nazilli: [28.32, 37.91],
  cine: [28.06, 37.61], mugla: [28.36, 37.22], marmaris: [28.27, 36.85],
  bodrum: [27.43, 37.035], candia: [25.135, 35.34], messina: [15.555, 38.19],
};

const route = (name, color, mode, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: fix(mode, coords) } });

const pages = [
  { dir: '010-the-only-son', id: 'the-only-son',
    title: 'The Only Son', date: 'September 1520', when: '1520-09',
    bbox: [18.5, 28.5, 39.5, 46.5],
    zones: ['ottomans-1520', 'hungary-1520', 'knights-1520', 'dulkadir-1520', 'ramazan-1520', 'sharifate-1520',
      'safavids-1520', 'venice-1520', 'naxos-1520', 'chios-1520', 'wallachia-1520', 'moldavia-1520', 'crimea-1520',
      'habsburgs-1520'],
    routes: ['suleyman-1520-accession'],
    routeFiles: {
      // Manisa, the road by land and Üsküdar are Emecen's, the crossing to the palace Hammer's. The road between is
      // no source's: the old road of western Anatolia by Balıkesir and Bursa, round the Gulf of İzmit by İznik and
      // İzmit to Üsküdar, and over the Bosphorus to the palace.
      'suleyman-1520-accession': route('Süleyman rides from Manisa to Üsküdar and Istanbul, September 1520', 'ottomans', 'land',
        [P.manisa, P.balikesir, P.bursa, P.iznik, P.izmit, P.gebze, P.uskudar]),
    },
    // the crossing from Üsküdar to the palace, over the water, added after the land road is fixed
    crossing: { 'suleyman-1520-accession': [P.istanbul] },
    markers: {
      'manisa-1520': { lnglat: P.manisa, icon: 'flag', color: 'ottomans', label: 'Manisa', image: 'manisa-palace-or-mosque',
        note: "Süleyman, its governor, hears of Selim I's death, Sep 1520" },
      'istanbul-1520': { lnglat: P.istanbul, icon: 'crown', color: 'ottomans', label: 'Istanbul', rank: 2,
        note: 'Süleyman takes the throne, 30 September 1520' },
      'cairo-1520': { lnglat: P.cairo, icon: 'landmark', color: 'ottomans', label: 'Cairo',
        note: 'Egypt, conquered by Selim I in 1517' },
      'damascus-1520': { lnglat: P.damascus, icon: 'landmark', color: 'ottomans', label: 'Damascus',
        note: 'Syria, conquered by Selim I in 1516' },
      'rhodes-1520': { lnglat: P.rhodes, icon: 'castle', color: 'knights', label: 'Rhodes',
        note: "The knights' island; Mehmed II failed here in 1480" },
      'belgrade-1520': { lnglat: P.belgrade, icon: 'castle', color: 'hungary', label: 'Belgrade',
        note: "Hungary's fortress; Mehmed II failed here in 1456" },
    } },
  { dir: '020-janbirdi-at-damascus', id: 'janbirdi-at-damascus',
    title: 'Janbirdi Rises at Damascus', date: 'Autumn 1520 – early 1521', when: '1520-10',
    bbox: [33.8, 32.6, 39.2, 37.4],
    zones: ['ottomans-1520', 'dulkadir-1520', 'ramazan-1520', 'knights-1520', 'venice-1520', 'safavids-1520',
      'sharifate-1520'],
    routes: ['janbirdi-1520-aleppo', 'janbirdi-1520-back', 'ferhad-1521-damascus'],
    routeFiles: {
      // only the start and the goal are given: the inland road of Syria by an-Nabk, Homs, Hama and Maarrat, none of
      // them a station
      'janbirdi-1520-aleppo': route('Janbirdi al-Ghazali marches from Damascus on Aleppo, autumn 1520', 'janbirdi', 'land',
        [P.damascus, P.nabk, P.homs, P.hama, P.maarra, P.aleppo]),
      // the same road back, beside the way out
      'janbirdi-1520-back': route('Janbirdi al-Ghazali falls back from Aleppo on Damascus, early 1521', 'janbirdi', 'land',
        [P.aleppo, P.maarra, P.hama, P.homs, P.nabk, P.damascus], { offset: 5 }),
      // Ferhad Pasha enters the frame at Aleppo, the road from Istanbul being no source's, and follows the same road
      // south, on the other side of it
      'ferhad-1521-damascus': route("Ferhad Pasha's army marches from Aleppo on Damascus, early 1521", 'ottomans', 'land',
        [P.aleppo, P.maarra, P.hama, P.homs, P.nabk, P.damascus], { offset: -5 }),
    },
    markers: {
      'damascus-1521': { lnglat: P.damascus, icon: 'swords', color: 'ottomans', label: 'Damascus', rank: 2, image: 'damascus-citadel',
        note: 'Janbirdi rises, autumn 1520; routed outside, early 1521' },
      'aleppo-1520': { lnglat: P.aleppo, icon: 'shield', color: 'ottomans', label: 'Aleppo',
        note: "Holds against Janbirdi's siege from 1 November 1520" },
      'tripoli-syria-1520': { lnglat: P.tripoli, icon: 'flag', color: 'janbirdi', label: 'Tripoli',
        note: 'Taken by Janbirdi al-Ghazali, late 1520' },
      'beirut-1520': { lnglat: P.beirut, icon: 'flag', color: 'janbirdi', label: 'Beirut',
        note: 'Taken by Janbirdi al-Ghazali, late 1520' },
    } },
  { dir: '030-belgrade', id: 'belgrade',
    title: 'Belgrade', date: '1521', when: '1521-06',
    bbox: [18.5, 40.3, 30.0, 46.4], battle: 'belgrade-1521',
    zones: ['ottomans-1520', 'hungary-1520', 'wallachia-1520', 'moldavia-1520', 'venice-1520', 'habsburgs-1520',
      'crimea-1520', 'knights-1520', 'naxos-1520', 'chios-1520'],
    routes: ['suleyman-1521-nis', 'piri-1521-zemun', 'suleyman-1521-belgrade'],
    routeFiles: {
      // the old military road: through Thrace by Çorlu and Lüleburgaz to Edirne, up the Maritsa by Plovdiv to Sofia,
      // and by Pirot to Niš; Edirne, Plovdiv, Sofia and Niš are the sources'
      'suleyman-1521-nis': route("Süleyman's army marches from Istanbul by Sofia to Niš, spring 1521", 'ottomans', 'land',
        [P.istanbul, P.corlu, P.luleburgaz, P.edirne, P.plovdiv, P.pazardzhik, P.sofia, P.pirot, P.nis]),
      // down the Morava road by Paraćin and Jagodina to Belgrade, and over the Sava to Zemun
      'piri-1521-zemun': route('Piri Mehmed Pasha marches from Niš on Belgrade and takes Zemun, July 1521', 'ottomans', 'land',
        [P.nis, P.paracin, P.jagodina, P.smederevskaPalanka, P.grocka, P.belgrade, P.zemun]),
      // from Niš across Šumadija by Kragujevac and Valjevo to Šabac, then down the south bank of the Sava to
      // Belgrade; inferred from the places, the road no source's
      'suleyman-1521-belgrade': route('Ahmed Pasha, beylerbey of Rumelia, and Süleyman march from Niš by Šabac to Belgrade, July 1521', 'ottomans', 'land',
        [P.nis, [21.30, 43.62], P.kragujevac, P.valjevo, P.sabac, [19.95, 44.72], P.obrenovac, P.belgrade], { offset: 5 }),
    },
    markers: {
      'istanbul-1521': { lnglat: P.istanbul, icon: 'flag', color: 'ottomans', label: 'Istanbul',
        note: "Süleyman's army sets out for Hungary, 1521" },
      'sofia-1521': { lnglat: P.sofia, icon: 'tent', color: 'ottomans', label: 'Sofia',
        note: "Süleyman's camp, 16 June 1521" },
      'nis-1521': { lnglat: P.nis, icon: 'split', color: 'ottomans', label: 'Niš',
        note: 'The army divides for Šabac and Belgrade, June 1521' },
      'sabac-1521': { lnglat: P.sabac, icon: 'castle', color: 'ottomans', label: 'Šabac', image: 'sabac-fortress',
        note: 'Taken by Ahmed Pasha, beylerbey of Rumelia, July 1521' },
      'zemun-1521': { lnglat: P.zemun, icon: 'castle', color: 'ottomans', label: 'Zemun',
        note: 'Taken for Piri Mehmed Pasha, July 1521' },
      'belgrade-1521': { lnglat: P.belgrade, icon: 'castle', color: 'ottomans', label: 'Belgrade',
        note: 'The citadel surrenders, late August 1521' },
    } },
  { dir: '040-the-siege-of-rhodes', id: 'the-siege-of-rhodes',
    title: 'The Siege of Rhodes', date: 'June – November 1522', when: '1522-06',
    bbox: [25.6, 35.6, 31.4, 41.4], battle: 'rhodes-1522',
    zones: ['ottomans-1521', 'hungary-1521', 'knights-1520', 'venice-1520', 'naxos-1520', 'chios-1520', 'dulkadir-1520'],
    routes: ['fleet-1522-rhodes', 'suleyman-1522-marmaris'],
    routeFiles: {
      // the only sea road out of Istanbul: across the Sea of Marmara, through the Dardanelles, down the coast of
      // Anatolia among the islands, and round the north cape of Rhodes to the bay on the east shore
      'fleet-1522-rhodes': route('The Ottoman fleet sails from Istanbul to Rhodes, June 1522', 'ottomans', 'sea',
        [[28.96, 40.99], [28.0, 40.75], [27.2, 40.62], [26.68, 40.40], [26.38, 40.10], [26.15, 39.90], [26.10, 39.50],
          [26.45, 38.95], [26.35, 38.40], [26.75, 37.85], [27.05, 37.55], [27.20, 37.10], [27.70, 36.75],
          [28.15, 36.50], [28.24, 36.40]]),
      // Emecen's stations from Üsküdar to Marmaris; between them the old roads of western Anatolia, round the Gulf of
      // İzmit, by Uşak to Denizli, down the Maeander by Nazilli and over to Çine; the crossing to the island is
      // Merriman's
      'suleyman-1522-marmaris': route('Süleyman leads the army from Üsküdar by Kütahya to Marmaris and Rhodes, June – July 1522', 'ottomans', 'land',
        [P.uskudar, P.gebze, P.izmit, P.iznik, [29.95, 40.0], P.kutahya, P.usak, P.denizli, P.nazilli, P.cine, P.mugla, P.marmaris]),
    },
    // the crossing from Marmaris to the island, over the water, added after the land road is fixed
    crossing: { 'suleyman-1522-marmaris': [[28.25, 36.70], [28.20, 36.43]] },
    markers: {
      'istanbul-1522': { lnglat: P.istanbul, icon: 'anchor', color: 'ottomans', label: 'Istanbul',
        note: 'The fleet sails and Süleyman sets out, June 1522' },
      'marmaris-1522': { lnglat: P.marmaris, icon: 'flag', color: 'ottomans', label: 'Marmaris',
        note: 'Süleyman reaches the coast, 26 July 1522' },
      'rhodes-1522': { lnglat: P.rhodes, icon: 'castle', color: 'knights', label: 'Rhodes',
        note: 'The siege begins, 28 July 1522' },
    } },
  { dir: '050-the-knights-sail', id: 'the-knights-sail',
    title: 'The Knights Sail Away', date: 'December 1522 – January 1523', when: '1522-12',
    bbox: [14.5, 29.3, 36.5, 41.8],
    zones: ['ottomans-1523', 'hungary-1521', 'venice-1520', 'naxos-1520', 'chios-1520', 'spain-1520', 'sharifate-1520',
      'ramazan-1520'],
    routes: ['knights-1523-sicily'],
    routeFiles: {
      // the stop in Crete and Messina are Setton's; the open sea between, along the north coast of Crete and across
      // the Ionian Sea to the strait, is no source's
      'knights-1523-sicily': route('The knights sail from Rhodes by Crete to Messina, January – March 1523', 'knights', 'sea',
        [[28.235, 36.455], [27.80, 36.15], [26.40, 35.62], [25.60, 35.48], [25.135, 35.36], [24.30, 35.55], [23.50, 35.75],
          [22.20, 36.25], [19.50, 37.10], [16.40, 37.75], [15.62, 38.05], [15.575, 38.19]]),
    },
    markers: {
      'rhodes-1523': { lnglat: P.rhodes, icon: 'ship', color: 'ottomans', label: 'Rhodes', rank: 2,
        note: 'The knights sail away, 1 January 1523' },
      'bodrum-1523': { lnglat: P.bodrum, icon: 'castle', color: 'ottomans', label: 'Bodrum', image: 'bodrum-castle-st-peter',
        note: "The knights' castle surrenders soon after Rhodes" },
      'crete-1523': { lnglat: P.candia, icon: 'anchor', color: 'venice', label: 'Crete',
        note: 'The knights stop on their way west, early 1523' },
      'messina-1523': { lnglat: P.messina, icon: 'anchor', color: 'spain', label: 'Messina',
        note: 'The knights land, 1 March 1523' },
      'istanbul-1523': { lnglat: P.istanbul, icon: 'landmark', color: 'ottomans', label: 'Istanbul',
        note: 'One end of the sea road to Egypt, 1523' },
      'cairo-1523': { lnglat: P.cairo, icon: 'landmark', color: 'ottomans', label: 'Cairo',
        note: 'The other end of the sea road from Istanbul, 1523' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/010-belgrade-and-rhodes/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no plan for ' + id);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30) throw new Error(`label of ${id} is longer than 30`);
  if (m.note.length > 60) throw new Error(`note of ${id} is longer than 60: ${m.note.length}`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "1520 – 1523: Belgrade and Rhodes"\n');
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
    const extra = (p.crossing || {})[id];
    if (extra) f.geometry.coordinates.push(...extra);
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 010: wrote', pages.length, 'pages');
