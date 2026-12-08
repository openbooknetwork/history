// 8 Dec 2026, the overseer: the reader's first round failed these pages for zone overlaps that stopped the build. The pages
// stand as they were: the zones were drawn apart in .plans/zones.mjs (decisions.md), and this note asks for the read again.
// Writes the page files, routes and markers of section 080, malta-and-szigetvar. Run from the repo root:
//   node content/ottoman-suleyman-i/.plans/pages080.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-suleyman-i/.plan/080-malta-and-szigetvar/{pages,map}.yaml. Every route is a
// reconstruction: the sources give the stations and no course, and the comment over each says what the line follows.
// The phase pages of the siege of Malta, 021 to 023, are the battle implementor's.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ottoman-suleyman-i/pages/080-malta-and-szigetvar';
const HEAD = '# Written by content/ottoman-suleyman-i/.plans/pages080.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their articles.
const P = {
  istanbul: [28.97, 41.01], uskudar: [29.02, 41.025], gallipoli: [26.67, 40.41], edirne: [26.555, 41.677],
  plovdiv: [24.75, 42.15], sofia: [23.32, 42.70], nis: [21.90, 43.32], belgrade: [20.46, 44.82], zemun: [20.41, 44.84],
  petrovaradin: [19.86, 45.25], ilok: [19.38, 45.22], vukovar: [19.0, 45.35], osijek: [18.69, 45.55],
  pecs: [18.23, 46.07], siklos: [18.30, 45.85], szigetvar: [17.80, 46.05], kutahya: [29.98, 39.42], iznik: [29.72, 40.43],
  buda: [19.04, 47.50], baghdad: [44.40, 33.31], rhodes: [28.227, 36.444],
  messina: [15.556, 38.193], tripoli: [13.18, 32.89], djerbaFort: [10.857, 33.889],
  // the knights' harbour: the league's stay at Malta in 1560
  grandHarbour: [14.524, 35.903],
  gozo: [14.36, 36.03], marsaxlokk: [14.543, 35.842], fortStElmo: [14.5186, 35.9025], birgu: [14.522, 35.888],
  chios: [26.137, 38.371], athens: [23.63, 37.94], koroni: [21.96, 36.795], methoni: [21.705, 36.815], pylos: [21.69, 36.913],
};

// Sea lanes used by more than one route.
// Istanbul down the Sea of Marmara and through the Dardanelles to the Aegean, by Gallipoli
const marmara = [P.istanbul, [28.9, 40.98], [28.5, 40.85], [27.5, 40.68], [26.95, 40.5], P.gallipoli,
  [26.64, 40.35], [26.545, 40.28], [26.47, 40.24], [26.44, 40.225], [26.395, 40.19], [26.385, 40.15], [26.32, 40.08], [26.22, 40.03], [26.0, 39.9]];
// west of Lesbos and down the strait between Chios and the Anatolian shore to the town of Chios
const toChios = [[25.7, 39.35], [25.75, 38.95], [26.3, 38.8], [26.25, 38.55], [26.2, 38.42], [26.16, 38.37]];
// round Cape Malea and Cape Matapan
// south of Kythira
const malea = [[23.3, 36.3], [23.15, 36.05], [22.85, 36.05], [22.48, 36.3]];
// the land road from Istanbul by Edirne, Plovdiv, Sofia and Niš to Belgrade, the old road of the campaigns
const roadWest = [P.istanbul, [28.59, 41.02], [28.56, 41.025], [28.25, 41.1], [27.8, 41.16], [27.35, 41.4], [26.82, 41.55], P.edirne,
  [25.95, 41.95], P.plovdiv, [24.33, 42.19], P.sofia, [22.6, 43.15], P.nis, [21.41, 43.86], [21.26, 43.98],
  [20.95, 44.37], P.belgrade];

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-djerba', id: 'djerba',
    title: 'Djerba', date: 'March – September 1560', when: '1560-05',
    bbox: [8.0, 31.5, 23.0, 41.0], battle: 'djerba-1560',
    zones: ['ottomans-1552', 'knights-1551', 'spain-1530', 'papal-states-1520', 'venice-1540', 'hafsids-1535'],
    routes: ['league-1560-djerba', 'ottomans-1560-djerba'],
    routeFiles: {
      // Messina down the east coast of Sicily to the knights' harbour at Malta, and across open sea to the north shore
      // of Djerba, south of the Kerkennah islands; the stations are Lane-Poole's and Prescott's, the course no source's
      'league-1560-djerba': route("The league's fleet sails from Messina by Malta to Djerba, 1560", 'league',
        [P.messina, [15.6, 38.1], [15.4, 37.6], [15.35, 37.0], [15.1, 36.6], [14.6, 36.0], P.grandHarbour,
          [14.58, 35.93], [14.62, 35.84], [14.3, 35.6], [12.5, 34.6], [11.4, 34.1], [11.0, 33.95], [10.88, 33.91]]),
      // Istanbul through the Dardanelles, down the Aegean by the strait between Euboea and Andros and past Sounion,
      // round the Morea to Methoni, across the Ionian Sea south of Sicily to Gozo, round Malta on its east, and on to the anchorage off Djerba;
      // the stations are Bostan's and Önalp's
      'ottomans-1560-djerba': route("Piyale Pasha's fleet sails from Istanbul by Methoni and Gozo to Djerba, 1560", 'ottomans',
        [...marmara, [25.3, 39.0], [25.1, 38.25], [24.67, 38.02], [24.5, 37.85], [24.2, 37.62], [23.6, 36.9], ...malea,
          [21.9, 36.62], [21.62, 36.74], P.methoni, [21.5, 36.6], P.gozo, [14.5, 36.0], [14.62, 35.84], [14.4, 35.7], [12.0, 34.4], [11.0, 33.95],
          [10.9, 33.92]]),
    },
    markers: {
      'djerba-fort': { lnglat: P.djerbaFort, icon: 'castle', color: 'league', label: 'Djerba',
        note: "The league's fort, besieged; it gives up, 30 July 1560" },
      // on this page and the next, so a label and no note
      'tripoli': { shared: true, lnglat: P.tripoli, icon: 'anchor', color: 'ottomans', label: 'Tripoli' },
      'messina': { lnglat: P.messina, icon: 'anchor', color: 'spain', label: 'Messina',
        note: "The league's fleet gathers here, 1559–1560" },
    } },
  { dir: '020-the-siege-of-malta', id: 'the-siege-of-malta',
    title: 'The Siege of Malta', date: 'March – May 1565', when: '1565-05-18',
    bbox: [11.0, 32.0, 30.0, 42.0], battle: 'malta-1565',
    zones: ['ottomans-1560', 'chios-1520', 'knights-1551', 'spain-1530', 'venice-1540', 'naxos-1520', 'papal-states-1520', 'hafsids-1535'],
    routes: ['ottomans-1565-malta'],
    routeFiles: {
      // Istanbul through the Dardanelles by Gallipoli, west of Lesbos to Chios, by the strait between Euboea and
      // Andros and Sounion to Piraeus, round the Morea by Koroni and Methoni to Navarino, and across open sea to
      // Marsaxlokk; the calls are the TDV entry's, the course between them no source's
      'ottomans-1565-malta': route('The Ottoman fleet sails from Istanbul to Malta, March – May 1565', 'ottomans',
        [...marmara, ...toChios, [26.2, 38.33], [26.1, 38.12], [25.8, 38.05], [24.67, 38.02], [24.5, 37.85], [24.15, 37.75],
          [24.05, 37.6], [23.8, 37.65], P.athens, [23.5, 37.6], [23.68, 37.32], [23.3, 36.9], ...malea, P.koroni,
          [21.95, 36.7], [21.85, 36.66], [21.75, 36.7], [21.66, 36.75], P.methoni, [21.66, 36.85], P.pylos,
          [21.6, 36.88], [14.58, 35.83], P.marsaxlokk]),
    },
    markers: {
      // on four pages of the section, so a label and no note
      'istanbul': { shared: true, lnglat: P.istanbul, icon: 'crown', color: 'ottomans', label: 'Istanbul' },
      'marsaxlokk': { lnglat: P.marsaxlokk, icon: 'anchor', color: 'knights', label: 'Marsaxlokk',
        note: 'The army lands, 19–21 May 1565' },
      // on this page and the phase pages, so a label and no note
      'fort-st-elmo': { shared: true, lnglat: P.fortStElmo, icon: 'castle', color: 'knights', label: 'Fort St Elmo', rank: 2 },
      'birgu': { shared: true, lnglat: P.birgu, icon: 'castle', color: 'knights', label: 'Birgu', rank: 1 },
    } },
  { dir: '030-sokollu-and-chios', id: 'sokollu-and-chios',
    title: 'Sokollu and Chios', date: 'June 1565 – April 1566', when: '1566-04',
    bbox: [22.0, 36.0, 30.5, 41.8],
    zones: ['ottomans-1560', 'chios-1520', 'venice-1540', 'naxos-1520'],
    routes: ['ottomans-1566-chios'],
    routeFiles: {
      // the two ends are the sources': through the Dardanelles and down the Aegean west of Lesbos to the town
      'ottomans-1566-chios': route("Piyale Pasha's fleet sails from Istanbul to Chios, April 1566", 'ottomans',
        [...marmara, ...toChios]),
    },
    markers: {
      'chios-town': { lnglat: P.chios, icon: 'flag', color: 'ottomans', image: 'chios-kastro', label: 'Chios',
        note: 'Piyale takes the island without a fight, 14 April 1566' },
    } },
  { dir: '040-the-last-campaign', id: 'the-last-campaign',
    title: 'The Last Campaign', date: 'May – September 1566', when: '1566-05',
    bbox: [16.0, 40.0, 30.0, 48.0], battle: 'szigetvar-1566',
    zones: ['ottomans-1566', 'royal-hungary-1552', 'eastern-hungary-1566', 'habsburgs-1526', 'wallachia-1520', 'moldavia-1538', 'venice-1540'],
    routes: ['ottomans-1566-szigetvar'],
    routeFiles: {
      // Istanbul by Edirne, then by the old road of Plovdiv, Sofia and Niš, which no source gives, to Belgrade; over
      // the Sava to Zemun, up the Danube through Syrmia by Petrovaradin, Ilok and Vukovar to Osijek, over the Drava,
      // and by Pécs and Siklós, in the plan's order, to Szigetvár
      'ottomans-1566-szigetvar': route("Süleyman's army marches from Istanbul to Szigetvár, May – August 1566", 'ottomans',
        [...roadWest, P.zemun, [20.1, 45.0], P.petrovaradin, P.ilok, P.vukovar, P.osijek, [18.69, 45.63],
          [18.5, 45.85], P.pecs, P.siklos, [18.05, 45.95], P.szigetvar]),
    },
    markers: {
      // on this page and the next, so a label and no note
      'belgrade': { shared: true, lnglat: P.belgrade, icon: 'castle', color: 'ottomans', label: 'Belgrade', rank: 1 },
      'zemun-1566': { lnglat: P.zemun, icon: 'tent', color: 'ottomans', label: 'Zemun',
        note: 'John Sigismund received with royal honours, 29 June 1566' },
      'osijek-1566': { lnglat: P.osijek, icon: 'flag', color: 'ottomans', label: 'Osijek',
        note: 'The army crosses the Drava on a great bridge, July 1566' },
      'szigetvar': { shared: true, lnglat: P.szigetvar, icon: 'castle', color: 'royal-hungary', label: 'Szigetvár' },
    } },
  { dir: '050-the-empire-of-1566', id: 'the-empire-of-1566',
    title: 'The Empire of 1566', date: 'September – December 1566', when: '1566-09-08',
    bbox: [-1.5, 28.0, 49.0, 49.5],
    zones: ['ottomans-1566', 'ottomans-1520-core', 'safavids-1548', 'royal-hungary-1552', 'eastern-hungary-1566', 'habsburgs-1526',
      'poland-1520', 'moldavia-1538', 'wallachia-1520', 'crimea-1520', 'georgia-1520', 'knights-1551', 'venice-1540', 'naxos-1520',
      'spain-1530', 'france-1520', 'papal-states-1520', 'hafsids-1535', 'ramazan-1520', 'sharifate-1520'],
    routes: ['selim-1566-belgrade', 'ottomans-1566-home'],
    routeFiles: {
      // Kütahya north by Bozüyük to İznik, round the gulf by İzmit and Gebze to Üsküdar, over the Bosphorus, and by
      // the old road of Edirne, Plovdiv, Sofia and Niš to Belgrade; only the three stations are the sources'
      'selim-1566-belgrade': route('Prince Selim rides from Kütahya by Istanbul to Belgrade, September – October 1566', 'ottomans',
        [P.kutahya, [30.04, 39.91], P.iznik, [29.97, 40.72], [29.94, 40.78], [29.6, 40.83], [29.43, 40.8], P.uskudar, ...roadWest]),
      // back by the road the army came: Pécs, the bridge at Osijek and the Danube through Syrmia; the two ends are
      // Emecen's
      'ottomans-1566-home': route('The army marches back from Szigetvár to Belgrade, October 1566', 'ottomans',
        [P.szigetvar, P.pecs, [18.69, 45.63], P.osijek, P.vukovar, P.ilok, P.petrovaradin, [20.1, 45.0], P.zemun,
          P.belgrade], { offset: 5 }),
    },
    markers: {
      'kutahya-1566': { lnglat: P.kutahya, icon: 'flag', color: 'ottomans', label: 'Kütahya',
        note: 'Prince Selim gets the news, September 1566' },
      'buda': { lnglat: P.buda, icon: 'castle', color: 'ottomans', label: 'Buda' },
      'baghdad': { lnglat: P.baghdad, icon: 'castle', color: 'ottomans', label: 'Baghdad' },
      'rhodes': { lnglat: P.rhodes, icon: 'castle', color: 'ottomans', label: 'Rhodes' },
    } },
];

// The marker ids of each page, in the plan's order. A marker that one page alone shows is written in its folder; one
// that several pages show, the phase pages of Malta among them, in the story's shared/markers.yaml, as `shared` here.
const order = {
  'djerba': ['djerba-fort', 'tripoli', 'messina'],
  'the-siege-of-malta': ['istanbul', 'marsaxlokk', 'fort-st-elmo', 'birgu', 'tripoli'],
  'sokollu-and-chios': ['istanbul', 'chios-town'],
  'the-last-campaign': ['istanbul', 'belgrade', 'zemun-1566', 'osijek-1566', 'szigetvar'],
  'the-empire-of-1566': ['szigetvar', 'belgrade', 'kutahya-1566', 'istanbul', 'buda', 'baghdad', 'rhodes'],
};

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync('content/ottoman-suleyman-i/.plan/080-malta-and-szigetvar/text.yaml', 'utf8');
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
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

// The markers several pages show go into the story's shared/markers.yaml, in a block of this section's own between
// two comment lines; a rerun replaces the block and keeps the rest of the file, which other sections write.
const SHARED = 'content/ottoman-suleyman-i/shared/markers.yaml';
const shared = {};
for (const p of pages) for (const [id, m] of Object.entries(p.markers)) if (m.shared) { shared[id] = m; delete p.markers[id]; }
{
  const BEGIN = '# Section 080, written by content/ottoman-suleyman-i/.plans/pages080.mjs. Change it there and run it again.\n';
  const END = '# End of section 080.\n';
  const old = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '# Markers that more than one page shows.\n';
  const block = BEGIN + Object.entries(shared).map(([id, m]) => yamlMarker(id, m)).join('') + END;
  const at = old.indexOf(BEGIN), to = old.indexOf(END);
  const next = at < 0 ? old + (old.endsWith('\n') ? '' : '\n') + block : old.slice(0, at) + block + old.slice(to + END.length);
  fs.writeFileSync(SHARED, next);
}

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Malta and Szigetvár"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(order[p.id])}\n`;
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
console.log('section 080: wrote', pages.length, 'pages');
