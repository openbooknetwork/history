// Writes the page files and markers of section 020, two-camps. Run from the repo root:
//   node content/ww1-road-to-war/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-road-to-war/.plan/020-two-camps/{pages,map}.yaml. The section has no routes: the
// marches it tells (Marchand's, Kitchener's, the Baltic fleet's) run outside the map's box (rules.md, The map).
// Every marker stands on its town; no place is a reconstruction.
//
// The capitals' markers (st-petersburg-1907, paris-1907, berlin-1907, vienna-1907, london-1907) are shown by pages of
// different `when`, so each has a label and no note (agents/pages.md). Ids are global in a story, so they are written
// once, in this section's block of content/ww1-road-to-war/shared/markers.yaml, as each section keeps its own there;
// the rest of that file is other sections' and stays as it is.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-road-to-war/pages/020-two-camps';
const HEAD = '# Written by content/ww1-road-to-war/.plans/pages020.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

const P = {
  kronstadt: [29.77, 59.99], stPetersburg: [30.32, 59.94], paris: [2.35, 48.86], berlin: [13.40, 52.52],
  vienna: [16.37, 48.21], london: [-0.12, 51.51], heligoland: [7.89, 54.18], tangier: [-5.81, 35.78],
  algeciras: [-5.45, 36.13], portsmouth: [-1.09, 50.80], toulon: [5.93, 43.12],
};

const capital = (lnglat, color, label) => ({ lnglat, icon: 'landmark', color, label });
const CAPITALS = {
  // rank 1: it leads over nothing but kronstadt-1891, which outranks it on france-and-russia (map.yaml)
  'st-petersburg-1907': { ...capital(P.stPetersburg, 'russia', 'St Petersburg'), rank: 1 },
  'paris-1907': capital(P.paris, 'france', 'Paris'),
  'berlin-1907': capital(P.berlin, 'germany', 'Berlin'),
  'vienna-1907': capital(P.vienna, 'austria-hungary', 'Vienna'),
  'london-1907': capital(P.london, 'britain', 'London'),
};

const pages = [
  { dir: '010-france-and-russia', id: 'france-and-russia',
    title: 'France and Russia', date: 'July 1891 – January 1894', when: '1891-07',
    bbox: [-8, 40, 34, 61],
    zones: ['france-1881', 'alsace-lorraine-1871', 'germany-1871', 'russia-1878', 'austria-hungary-1867',
      'bosnia-occupied-1878', 'italy-1871', 'britain-1878', 'ottoman-1881', 'serbia-1878', 'montenegro-1878',
      'romania-1878', 'bulgaria-1885', 'greece-1881', 'belgium-1839', 'netherlands-1839', 'luxembourg-1867',
      'other-states-1871'],
    markers: {
      // Fay vol. I p. 111; Franco-Russian_Alliance.wiki, The agreements (020.1)
      'kronstadt-1891': { lnglat: P.kronstadt, icon: 'anchor', color: 'russia', label: 'Kronstadt', rank: 2,
        image: 'kronstadt-french-squadron-1891',
        note: "A French squadron visits at Alexander III's call, July 1891" },
      // Kronenbitter, Alliance System 1914, 3: the Russian return visit to Toulon in 1893 (020.55)
      'toulon-1893': { lnglat: P.toulon, icon: 'anchor', color: 'russia', label: 'Toulon', rank: 2,
        note: 'A Russian squadron returns the visit, 1893' },
      'st-petersburg-1907': {},
      'paris-1907': {}, 'berlin-1907': {}, 'vienna-1907': {},
    } },
  { dir: '020-tirpitz-fleet', id: 'tirpitz-fleet',
    title: "Tirpitz's Fleet", date: '1898 – 1900', when: '1898-03',
    bbox: [-8, 48.5, 16, 58.5],
    zones: ['germany-1871', 'alsace-lorraine-1871', 'britain-1878', 'france-1881', 'netherlands-1839', 'belgium-1839',
      'luxembourg-1867', 'other-states-1871', 'russia-1878', 'austria-hungary-1867', 'bosnia-occupied-1878',
      'italy-1871'],
    markers: {
      // Tirpitz's battleship war "between Heligoland and the Thames" (020.10)
      'heligoland': { lnglat: P.heligoland, icon: 'anchor', color: 'germany', label: 'Heligoland',
        note: "Tirpitz's battle fleet is to fight off it, 1898–1900" },
      'berlin-1907': {}, 'london-1907': {},
    } },
  { dir: '030-fashoda', id: 'fashoda',
    title: 'Fashoda', date: 'July – November 1898', when: '1898-07',
    bbox: [-11, 29, 34, 58],
    zones: ['france-1881', 'britain-1878', 'egypt-1882', 'alsace-lorraine-1871', 'germany-1871', 'belgium-1839',
      'netherlands-1839', 'luxembourg-1867', 'other-states-1871', 'italy-1871', 'austria-hungary-1867',
      'bosnia-occupied-1878', 'serbia-1878', 'montenegro-1878', 'romania-1878', 'bulgaria-1885', 'greece-1881',
      'ottoman-1881', 'russia-1878'],
    markers: { 'paris-1907': {}, 'london-1907': {} } },
  { dir: '040-britain-and-japan', id: 'britain-and-japan',
    title: 'Britain Looks for Friends', date: 'January 1902 – September 1905', when: '1902-01',
    bbox: [-11, 29, 40, 62],
    zones: ['britain-1878', 'france-1881', 'alsace-lorraine-1871', 'germany-1871', 'russia-1878', 'austria-hungary-1867',
      'bosnia-occupied-1878', 'italy-1871', 'ottoman-1881', 'serbia-1878', 'montenegro-1878', 'romania-1878',
      'bulgaria-1885', 'greece-1881', 'belgium-1839', 'netherlands-1839', 'luxembourg-1867', 'other-states-1871',
      'egypt-1882'],
    markers: { 'london-1907': {}, 'paris-1907': {}, 'st-petersburg-1907': {} } },
  { dir: '050-tangier-and-algeciras', id: 'tangier-and-algeciras',
    title: 'Tangier and Algeciras', date: 'March 1905 – April 1906', when: '1905-03',
    bbox: [-11, 33, 16, 55],
    zones: ['morocco-1905', 'france-1881', 'alsace-lorraine-1871', 'germany-1871', 'britain-1878', 'other-states-1871',
      'italy-1871', 'belgium-1839', 'netherlands-1839', 'luxembourg-1867', 'austria-hungary-1867', 'russia-1878',
      'bosnia-occupied-1878', 'serbia-1878', 'greece-1881', 'ottoman-1881'],
    markers: {
      // Fay vol. I p. 168; First_Moroccan_Crisis.wiki, Kaiser's visit (020.28)
      'tangier': { lnglat: P.tangier, icon: 'flag', color: 'morocco', label: 'Tangier', rank: 2,
        image: 'wilhelm-ii-tangier-1905',
        note: 'Wilhelm II lands and backs the Sultan, 31 March 1905' },
      // Fay vol. I p. 169; First_Moroccan_Crisis.wiki, Algeciras Conference (020.31)
      'algeciras': { lnglat: P.algeciras, icon: 'handshake', color: 'other-states', label: 'Algeciras', rank: 1,
        note: 'The powers meet on Morocco, January to April 1906' },
      'paris-1907': {}, 'london-1907': {}, 'berlin-1907': {},
    } },
  { dir: '060-two-camps', id: 'two-camps',
    title: 'Two Camps', date: 'February 1906 – August 1907', when: '1906-02',
    bbox: [-11, 29, 40, 62],
    zones: ['britain-1878', 'france-1881', 'alsace-lorraine-1871', 'germany-1871', 'russia-1878', 'austria-hungary-1867',
      'bosnia-occupied-1878', 'italy-1871', 'ottoman-1881', 'serbia-1878', 'montenegro-1878', 'romania-1878',
      'bulgaria-1885', 'greece-1881', 'belgium-1839', 'netherlands-1839', 'luxembourg-1867', 'other-states-1871'],
    markers: {
      // Naval Historical Center, HMS Dreadnought: built at Portsmouth Dockyard (020.36)
      'portsmouth': { lnglat: P.portsmouth, icon: 'ship', color: 'britain', label: 'Portsmouth',
        image: 'hms-dreadnought-1906',
        note: 'HMS Dreadnought is launched, 10 February 1906' },
      'london-1907': {}, 'paris-1907': {}, 'st-petersburg-1907': {}, 'berlin-1907': {}, 'vienna-1907': {},
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync('content/ww1-road-to-war/.plan/020-two-camps/text.yaml', 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page ' + id + ' in text.yaml');
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.join(', ') + ']';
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Two Camps"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const own = [];
  for (const [id, m] of Object.entries(p.markers)) if (!CAPITALS[id]) own.push([id, m]);
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${q(p.when)}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: []\nmarkers: ${list(Object.keys(p.markers))}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  const mf = path.join(dir, 'markers.yaml');
  if (own.length) fs.writeFileSync(mf, HEAD + own.map(([id, m]) => yamlMarker(id, m)).join(''));
  else fs.rmSync(mf, { force: true });
}
// this section's block of the shared markers
const SHARED = 'content/ww1-road-to-war/shared/markers.yaml';
const OPEN = '# --- section 020, written by content/ww1-road-to-war/.plans/pages020.mjs: change it there ---\n';
const CLOSE = '# --- end of section 020 ---\n';
const block = OPEN + Object.entries(CAPITALS).map(([id, m]) => yamlMarker(id, m)).join('') + CLOSE;
const shared = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
const a = shared.indexOf(OPEN), b = shared.indexOf(CLOSE);
fs.writeFileSync(SHARED, a >= 0 && b > a ? shared.slice(0, a) + block + shared.slice(b + CLOSE.length) : shared + block);
console.log('section 020: wrote', pages.length, 'pages');
