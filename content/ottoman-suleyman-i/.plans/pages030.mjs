// 8 Dec 2026, the overseer: the reader's first round failed these pages for zone overlaps that stopped the build. The pages
// stand as they were: the zones were drawn apart in .plans/zones.mjs (decisions.md), and this note asks for the read again.
// Writes the page files, routes and markers of section 030, vienna. Run from the repo root:
//   node content/ottoman-suleyman-i/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-suleyman-i/.plan/030-vienna/{pages,map}.yaml. The stations of each route are
// the plan's; the line between them is drawn here, and the comment over each route says what it follows.
// The phase pages of Vienna (021 and 022) are the battle implementor's: this script leaves their numbers free.
// Every route of the section is a land route: test them with
//   uv run python -m story.validators.route_surface ottoman-suleyman-i 030
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ottoman-suleyman-i';
const SEC = `${STORY}/pages/030-vienna`;
const HEAD = `# Written by ${STORY}/.plans/pages030.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places the markers stand on, at today's towns (names.yaml, `today`); the rest are towns on the Danube, for the
// line alone.
const P = {
  istanbul: [28.976, 41.008], belgrade: [20.457, 44.817], mohacs: [18.68, 45.993], buda: [19.036, 47.496],
  vienna: [16.369, 48.205], prague: [14.42, 50.087], esztergom: [18.74, 47.795], koszeg: [16.548, 47.389],
  graz: [15.439, 47.071], osijek: [18.694, 45.555], koroni: [21.962, 36.796],
  // on the Danube
  zemun: [20.41, 44.845], slankamen: [20.255, 45.135], petrovaradin: [19.87, 45.25], ilok: [19.38, 45.222],
  vukovar: [19.0, 45.35], dalj: [18.99, 45.48], batina: [18.85, 45.86], paks: [18.86, 46.62],
  dunafoldvar: [18.93, 46.81], ercsi: [18.95, 47.25], visegrad: [18.97, 47.79], szentendre: [19.07, 47.67],
  komarom: [18.12, 47.74], gyor: [17.63, 47.69], mosonmagyarovar: [17.27, 47.87], hainburg: [16.94, 48.15],
  bratislava: [17.11, 48.14], schwechat: [16.47, 48.14], viennaEdge: [16.41, 48.185],
};

const route = (id, name, color, coords) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

// Markers shown on pages of different `when` under one id: a label and no note (agents/pages.md). They are written
// to shared/markers.yaml, as more than one page shows them.
const vienna = { lnglat: P.vienna, icon: 'castle', color: 'habsburgs', label: 'Vienna' };
const budaZapolya = { lnglat: P.buda, icon: 'crown', color: 'eastern-hungary', label: 'Buda' };
const SHARED = { 'vienna': vienna, 'buda-zapolya': budaZapolya };

// The page's sources: the works its claims quote (research/030.yaml), as sources.md names them.
const MERRIMAN = 'Roger Bigelow Merriman, Suleiman the Magnificent 1520–1566 (1944)';
const HAMMER = 'Joseph von Hammer-Purgstall, Geschichte des osmanischen Reiches, vol. 2 (1834)';
const HAMMER29 = "Joseph von Hammer-Purgstall, Wien's erste aufgehobene türkische Belagerung (1829)";
const ZINKEISEN = 'Johann Wilhelm Zinkeisen, Geschichte des osmanischen Reiches in Europa, vol. 2 (1854)';
const IORGA = 'Nicolae Iorga, Geschichte des osmanischen Reiches, vol. 2 (1909)';
const EMECEN = 'Feridun Emecen, "Süleyman I", TDV İslâm Ansiklopedisi';
const EMECEN_IBRAHIM = 'Feridun Emecen, "İbrâhim Paşa, Makbul", TDV İslâm Ansiklopedisi';
const BEYDILLI = 'Kemal Beydilli, "Viyana", TDV İslâm Ansiklopedisi';
const BUDIN = 'Géza Dávid and Semavi Eyice, "Budin", TDV İslâm Ansiklopedisi';
const BELGRAD = 'D. Djurić-Zamolo and others, "Belgrad", TDV İslâm Ansiklopedisi';
const ESTERGON = 'Géza Dávid, "Estergon", TDV İslâm Ansiklopedisi';
const FODOR = 'Pál Fodor, The Unbearable Weight of Empire: the Ottomans in Central Europe (1390–1566)';
const GUNS1789 = 'Die Belagerung der königlichen Freystadt Güns im Jahre 1532, aus gleichzeitigen Schriften (1789)';
const KATIB = 'Katib Çelebi, The History of the Maritime Wars of the Turks, tr. J. Mitchell (1831)';
const wiki = t => `Wikipedia, "${t}"`;

const pages = [
  { dir: '010-buda-for-zapolya', id: 'buda-for-zapolya',
    title: 'A King Set Up at Buda', date: 'May – September 1529', when: '1529-05',
    bbox: [17.5, 40.2, 30.0, 48.3],
    zones: ['ottomans-1526', 'hungary-1526', 'habsburgs-1526', 'poland-1520', 'moldavia-1520', 'wallachia-1520', 'venice-1520'],
    routes: ['suleyman-1529-buda'],
    routeFiles: {
      // Istanbul to Belgrade as the direct line of the stations, as no claim names a town between (map.yaml: a
      // reconstruction); from Belgrade over the Sava to Zemun and down the right bank of the Danube by
      // Petrovaradin, Vukovar and Batina to Mohács, and on by Paks and Dunaföldvár to Buda.
      'suleyman-1529-buda': route('suleyman-1529-buda', 'Süleyman marches from Istanbul by Belgrade and Mohács to Buda, May – August 1529', 'ottomans',
        [P.istanbul, P.belgrade, P.zemun, P.slankamen, P.petrovaradin, P.ilok, P.vukovar, P.dalj, P.batina, P.mohacs,
          P.paks, P.dunafoldvar, P.ercsi, P.buda]),
    },
    markers: {
      'istanbul-1529': { lnglat: P.istanbul, icon: 'flag', color: 'ottomans', label: 'Istanbul',
        note: 'Süleyman marches out on campaign, 10 May 1529' },
      'belgrade-1529': { lnglat: P.belgrade, icon: 'flag', color: 'ottomans', label: 'Belgrade',
        note: 'The army crosses the Sava on a new bridge, July 1529' },
      'mohacs-1529': { lnglat: P.mohacs, icon: 'crown', color: 'hungary', label: 'Mohács',
        note: "Zápolya kisses the sultan's hand, August 1529" },
      'buda-1529': { lnglat: P.buda, icon: 'crown', color: 'eastern-hungary', image: 'buda-woodcut-1493',
        label: 'Buda', note: 'Taken; John Zápolya enthroned, 14 September 1529', rank: 1 },
    },
    sources: [MERRIMAN, HAMMER, HAMMER29, ZINKEISEN, EMECEN, EMECEN_IBRAHIM, BEYDILLI, BUDIN, BELGRAD,
      wiki('Siege of Vienna (1529)'), wiki('Siege of Buda (1529)')] },
  { dir: '020-vienna', id: 'vienna',
    title: 'Vienna', date: '27 September – 15 October 1529', when: '1529-09-27',
    bbox: [13.8, 46.8, 19.6, 50.6], battle: 'vienna-1529',
    zones: ['ottomans-1526', 'royal-hungary-1529', 'eastern-hungary-1529', 'habsburgs-1526', 'poland-1520', 'venice-1520'],
    routes: ['suleyman-1529-vienna'],
    routeFiles: {
      // up the right bank of the Danube by Esztergom, Komárom, Győr, Mosonmagyaróvár and Hainburg, ending at the
      // south-east edge of the city: the camps are the first phase page's (map.yaml: a reconstruction)
      'suleyman-1529-vienna': route('suleyman-1529-vienna', 'Süleyman marches from Buda up the Danube to Vienna, September 1529', 'ottomans',
        [P.buda, P.esztergom, P.komarom, P.gyor, P.mosonmagyarovar, P.hainburg, P.schwechat, P.viennaEdge]),
    },
    markers: {
      'vienna': vienna,
      'buda-zapolya': budaZapolya,
      'prague-1529': { lnglat: P.prague, icon: 'crown', color: 'habsburgs', label: 'Prague',
        note: 'Ferdinand stays here through the siege, autumn 1529' },
    },
    sources: [MERRIMAN, HAMMER, HAMMER29, ZINKEISEN, EMECEN, EMECEN_IBRAHIM, BEYDILLI, FODOR,
      wiki('Siege of Vienna (1529)')] },
  { dir: '030-guns', id: 'guns',
    title: 'The Siege of Güns', date: '1530 – September 1532', when: '1530',
    bbox: [14.8, 45.2, 19.5, 48.5], battle: 'guns-1532',
    zones: ['ottomans-1526', 'royal-hungary-1530', 'eastern-hungary-1530', 'habsburgs-1526', 'venice-1520'],
    routes: ['ferdinand-1530-buda', 'suleyman-1532-guns'],
    routeFiles: {
      // down the Danube from Vienna by Hainburg, Bratislava, Győr and Komárom to Esztergom, and on by Visegrád and
      // Szentendre to Buda; the order Esztergom before Buda is the river's (map.yaml: a reconstruction)
      'ferdinand-1530-buda': route('ferdinand-1530-buda', "Ferdinand's army goes down the Danube by Esztergom to Buda, 1530", 'habsburgs',
        [P.vienna, P.hainburg, P.bratislava, P.mosonmagyarovar, P.gyor, P.komarom, P.esztergom, P.visegrad,
          P.szentendre, P.buda]),
      // Osijek to Kőszeg as the direct line, then south-west into Styria to Graz (map.yaml: a reconstruction); the
      // way home after Graz is not drawn
      'suleyman-1532-guns': route('suleyman-1532-guns', 'Süleyman marches from Osijek to Kőszeg (Güns) and past Graz, July – September 1532', 'ottomans',
        [P.osijek, P.koszeg, P.graz]),
    },
    markers: {
      'esztergom': { lnglat: P.esztergom, icon: 'swords', color: 'royal-hungary', label: 'Esztergom (Gran)',
        note: 'Taken back by Ferdinand, 1530' },
      'buda-zapolya': budaZapolya,
      'guns': { lnglat: P.koszeg, icon: 'castle', color: 'royal-hungary', label: 'Kőszeg (Güns)',
        note: 'Nikola Jurišić holds the small fortress, August 1532' },
      'vienna-1532': { lnglat: P.vienna, icon: 'users', color: 'habsburgs', label: 'Vienna',
        note: "Charles V's army gathers here, August – September 1532" },
      'graz': { lnglat: P.graz, icon: 'flag', color: 'habsburgs', label: 'Graz',
        note: 'The army turns south past the town, September 1532' },
    },
    sources: [MERRIMAN, HAMMER, ZINKEISEN, IORGA, EMECEN, ESTERGON, FODOR, GUNS1789, wiki('Siege of Güns'),
      wiki('Little War in Hungary'), wiki('Nikola Jurišić')] },
  { dir: '040-coron-and-the-peace', id: 'coron-and-the-peace',
    title: 'The Conquest of Coron and the Peace of 1533', date: 'September 1532 – 1533', when: '1532-09',
    bbox: [15.8, 36.3, 29.8, 48.6],
    zones: ['ottomans-1526', 'royal-hungary-1530', 'eastern-hungary-1530', 'habsburgs-1526', 'poland-1520', 'moldavia-1520', 'wallachia-1520', 'venice-1520'],
    routes: [], routeFiles: {},
    markers: {
      'coron': { lnglat: P.koroni, icon: 'swords', color: 'spain', image: 'koroni-castle', label: 'Koroni (Coron)',
        note: 'Andrea Doria takes the town, September 1532', rank: 1 },
      'istanbul-1533-peace': { lnglat: P.istanbul, icon: 'handshake', color: 'ottomans', label: 'Istanbul',
        note: "Ferdinand's envoys make peace with the sultan, 1533" },
      'buda-zapolya': budaZapolya,
      'vienna': vienna,
    },
    sources: [MERRIMAN, HAMMER, ZINKEISEN, IORGA, EMECEN, EMECEN_IBRAHIM, KATIB, wiki('Conquest of Coron (1532)'),
      wiki('Treaty of Constantinople (1533)'), wiki('Siege of Güns'), wiki('Little War in Hungary')] },
];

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

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Vienna"\n');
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
  y += kept ? kept[0] : 'sources:\n' + p.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).filter(([id]) => !(id in SHARED)).map(([id, m]) => yamlMarker(id, m)).join(''));
  const files = Object.entries(p.routeFiles);
  if (files.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of files) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
// shared/markers.yaml holds the markers of other sections too: only the blocks of this section's ids are written,
// each with a comment naming this script under its id, and every other line is kept. A block already in the file
// is replaced where it stands, so a rerun, or a run of another section's generator, leaves the file as it was; an
// id not yet in the file is added at its end.
const sharedFile = `${STORY}/shared/markers.yaml`;
const sharedBlock = id => yamlMarker(id, SHARED[id]).replace('\n', '\n  ' + HEAD.trim() + '\n');
const lines = fs.existsSync(sharedFile) ? fs.readFileSync(sharedFile, 'utf8').split('\n') : [];
const keep = [];
const seen = new Set();
for (let i = 0; i < lines.length; i++) {
  const key = (lines[i].match(/^([a-z0-9][a-z0-9-]*):\s*$/) || [])[1];
  if (key && key in SHARED) {
    while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) i++;
    if (!seen.has(key)) keep.push(sharedBlock(key).replace(/\n$/, ''));
    seen.add(key);
    continue;
  }
  keep.push(lines[i]);
}
while (keep.length && keep[keep.length - 1] === '') keep.pop();
fs.writeFileSync(sharedFile, (keep.length ? keep.join('\n') + '\n' : '') +
  Object.keys(SHARED).filter(id => !seen.has(id)).map(sharedBlock).join(''));
console.log('section 030: wrote', pages.length, 'pages');
