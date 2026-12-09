// Writes the page files and markers of section 030, the-crises. Run from the repo root:
//   node content/ww1-road-to-war/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-road-to-war/.plan/030-the-crises/{pages,map}.yaml. The section has no routes: the
// plan gives none. The zones are the map keeper's; each page lists those map.yaml gives it, and the map auditor added
// the zones a screen shows bare that the pages around it colour (plan_check), which map.yaml lacks. The markers stand in each
// page's own markers.yaml, at the coordinates of their plan, in the plan's order; each id is this section's alone.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-road-to-war/pages/030-the-crises';
const PLAN = 'content/ww1-road-to-war/.plan/030-the-crises';
const HEAD = '# Written by content/ww1-road-to-war/.plans/pages030.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, as the plan's markers give them (map.yaml, `what`, "about N E").
const P = {
  istanbul: [28.98, 41.01], buchlov: [17.31, 49.10], sarajevo: [18.41, 43.86], noviPazar: [20.51, 43.14],
  sofia: [23.32, 42.70], belgrade: [20.46, 44.82], cetinje: [18.92, 42.39], vienna: [16.37, 48.21],
  berlin: [13.40, 52.52], stPetersburg: [30.31, 59.94], reichstag: [13.38, 52.52], westminster: [-0.12, 51.50],
  fez: [-5.00, 34.06], agadir: [-9.60, 30.42], mansionHouse: [-0.09, 51.51],
  tripoli: [13.19, 32.89], khoms: [14.26, 32.65], benghazi: [20.07, 32.12], derna: [22.64, 32.77],
  tobruk: [23.96, 32.08], rhodes: [28.22, 36.43], ouchy: [6.63, 46.51],
};

const pages = [
  { dir: '010-bosnia-annexed', id: 'bosnia-annexed',
    zones: ['austria-hungary-1867', 'bosnia-occupied-1878', 'ottoman-1881', 'serbia-1878', 'montenegro-1878',
      'bulgaria-1885', 'romania-1878', 'greece-1881', 'italy-1871', 'germany-1871', 'alsace-lorraine-1871',
      'france-1881', 'russia-1878', 'other-states-1871'],
    markers: {
      'constantinople-1908': { lnglat: P.istanbul, icon: 'landmark', color: 'ottoman', label: 'Istanbul',
        note: 'The Porte is told of the annexation, 6 October 1908' },
      'buchlau': { lnglat: P.buchlov, icon: 'castle', color: 'austria-hungary', label: 'Buchlov Castle',
        image: 'buchlov-castle', note: 'Izvolsky and Aehrenthal strike a bargain, September 1908' },
      'sarajevo-1908': { lnglat: P.sarajevo, icon: 'landmark', color: 'austria-hungary', label: 'Sarajevo',
        note: 'Bosnia and Herzegovina annexed, 6 October 1908' },
      'novi-pazar': { lnglat: P.noviPazar, icon: 'flag', color: 'ottoman', label: 'Novi Pazar',
        note: 'Austria-Hungary gives up the Sanjak, 7 October 1908' },
      'sofia-1908': { lnglat: P.sofia, icon: 'landmark', color: 'bulgaria', label: 'Sofia',
        note: 'Bulgaria declares its independence, 5 October 1908' },
    } },
  { dir: '020-russia-gives-way', id: 'russia-gives-way',
    zones: ['austria-hungary-1908', 'ottoman-1881', 'serbia-1878', 'montenegro-1878', 'bulgaria-1885', 'romania-1878',
      'greece-1881', 'italy-1871', 'germany-1871', 'alsace-lorraine-1871', 'france-1881', 'russia-1878',
      'other-states-1871', 'britain-1878', 'belgium-1839', 'netherlands-1839'],
    markers: {
      'belgrade-1909': { lnglat: P.belgrade, icon: 'landmark', color: 'serbia', label: 'Belgrade',
        note: 'Serbia calls for war and prepares to mobilise, October 1908' },
      'cetinje-1909': { lnglat: P.cetinje, icon: 'landmark', color: 'montenegro', label: 'Cetinje',
        note: 'Montenegro protests the annexation, October 1908' },
      'constantinople-1909': { lnglat: P.istanbul, icon: 'landmark', color: 'ottoman', label: 'Istanbul',
        note: 'The Porte takes money for Bosnia, 26 February 1909' },
      'vienna-1909': { lnglat: P.vienna, icon: 'landmark', color: 'austria-hungary', label: 'Vienna',
        note: 'Serbia accepts the annexation, 31 March 1909' },
      'berlin-1909': { lnglat: P.berlin, icon: 'landmark', color: 'germany', label: 'Berlin',
        note: 'Bülow asks Russia for a plain yes or no, 21 March 1909' },
      'st-petersburg-1909': { lnglat: P.stPetersburg, icon: 'landmark', color: 'russia', label: 'St Petersburg',
        note: 'Russia gives way to the German demand, 23 March 1909' },
    } },
  { dir: '030-navy-scare', id: 'navy-scare',
    zones: ['britain-1878', 'germany-1871', 'alsace-lorraine-1871', 'france-1881', 'belgium-1839', 'netherlands-1839',
      'luxembourg-1867', 'other-states-1871', 'austria-hungary-1908', 'russia-1878', 'italy-1871'],
    markers: {
      'reichstag-1908': { lnglat: P.reichstag, icon: 'landmark', color: 'germany', label: 'Berlin',
        note: 'The Reichstag passes a new naval law, March 1908' },
      'london-1909': { lnglat: P.westminster, icon: 'landmark', color: 'britain', label: 'London',
        note: "Asquith's compromise on eight dreadnoughts, February 1909" },
    } },
  { dir: '040-the-panther-at-agadir', id: 'the-panther-at-agadir',
    zones: ['germany-1871', 'alsace-lorraine-1871', 'france-1881', 'morocco-1905', 'britain-1878',
      'austria-hungary-1908', 'italy-1871', 'ottoman-1881', 'other-states-1871', 'belgium-1839', 'netherlands-1839',
      'luxembourg-1867', 'serbia-1878', 'montenegro-1878', 'greece-1881', 'bulgaria-1885', 'romania-1878',
      'russia-1878', 'egypt-1882'],
    markers: {
      // the city is Moroccan; the colour is of the French column that holds it from this page on
      'fez-1911': { lnglat: P.fez, icon: 'flag', color: 'france', label: 'Fez',
        note: 'A French column sent in late April 1911 occupies it' },
      'belgrade-1911': { lnglat: P.belgrade, icon: 'users', color: 'serbia', label: 'Belgrade',
        image: 'apis-portrait', note: 'Serbian officers found the Black Hand, 9 May 1911' },
      'agadir': { lnglat: P.agadir, icon: 'ship', color: 'morocco', label: 'Agadir',
        image: 'gunboat-panther', note: 'The German gunboat Panther anchors, 1 July 1911' },
      'berlin-1911': { lnglat: P.berlin, icon: 'landmark', color: 'germany', label: 'Berlin',
        note: 'Kiderlen asks for the whole French Congo, 15 July 1911' },
      'london-1911': { lnglat: P.mansionHouse, icon: 'landmark', color: 'britain', label: 'London',
        note: 'Lloyd George warns Germany, Mansion House, 21 July 1911' },
    } },
  { dir: '050-italy-in-libya', id: 'italy-in-libya',
    zones: ['italy-1911', 'ottoman-1911', 'egypt-1882', 'france-1881', 'austria-hungary-1908', 'germany-1871',
      'alsace-lorraine-1871', 'other-states-1871', 'britain-1878', 'greece-1881', 'serbia-1878', 'montenegro-1878',
      'bulgaria-1885', 'romania-1878', 'russia-1878', 'belgium-1839', 'netherlands-1839'],
    markers: {
      'tripoli': { lnglat: P.tripoli, icon: 'anchor', color: 'italy', label: 'Tripoli', image: 'tripoli-1911',
        note: 'Italian ships shell it and sailors land, 3 October 1911' },
      'homs': { lnglat: P.khoms, icon: 'anchor', color: 'italy', label: 'Khoms',
        note: 'Taken by Italy, October 1911' },
      'benghazi': { lnglat: P.benghazi, icon: 'anchor', color: 'italy', label: 'Benghazi',
        note: 'Taken by Italy, October 1911' },
      'derna': { lnglat: P.derna, icon: 'anchor', color: 'italy', label: 'Derna',
        note: 'Taken by Italy, October 1911' },
      'tobruk': { lnglat: P.tobruk, icon: 'anchor', color: 'italy', label: 'Tobruk',
        note: 'Taken by Italy, October 1911' },
      'rhodes': { lnglat: P.rhodes, icon: 'flag', color: 'italy', label: 'Rhodes', image: 'rhodes-1912',
        note: 'The Ottoman garrison surrenders to Italy, 16 May 1912' },
      // Switzerland lies in the zone of the other states
      'ouchy': { lnglat: P.ouchy, icon: 'handshake', color: 'other-states', label: 'Ouchy',
        note: 'Italy and the Ottoman Empire make peace, 18 October 1912' },
    } },
];

// Title, date, when and marker order are the plan's (pages.yaml); bbox is map.yaml's; sources are text.yaml's.
const readBlock = (file, id, indent) => {
  const text = fs.readFileSync(file, 'utf8');
  const pad = ' '.repeat(indent);
  const at = text.indexOf(`\n${pad}${id}:\n`);
  if (at < 0) throw new Error(`no ${id} in ${file}`);
  const rest = text.slice(at + 1);
  const next = rest.slice(1).search(new RegExp(`\\n${pad}[a-z][a-z0-9-]*:\\n`));
  return next < 0 ? rest : rest.slice(0, next + 1);
};
const pagesPlan = fs.readFileSync(path.join(PLAN, 'pages.yaml'), 'utf8');
const planPage = id => {
  const at = pagesPlan.indexOf(`- id: ${id}\n`);
  if (at < 0) throw new Error('no page ' + id);
  const block = pagesPlan.slice(at).split(/\n- id: /)[0];
  const field = k => { const m = block.match(new RegExp(`\\n  ${k}: (.*)`)); return m && m[1]; };
  const markers = field('markers').replace(/[[\]]/g, '').split(',').map(s => s.trim()).filter(Boolean);
  return { title: JSON.parse(field('title')), date: JSON.parse(field('date')), when: field('when'), markers };
};
const mapPlan = '\n' + fs.readFileSync(path.join(PLAN, 'map.yaml'), 'utf8');
const planBbox = id => {
  const at = mapPlan.indexOf(`\n${id}:\n`);
  const m = mapPlan.slice(at).match(/\n  bbox: \[([^\]]*)\]/);
  return m[1].split(',').map(s => Number(s.trim()));
};
const planSources = id => {
  const block = readBlock(path.join(PLAN, 'text.yaml'), id, 2);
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Crises"\n');
for (const p of pages) {
  const plan = planPage(p.id);
  const ids = Object.keys(p.markers);
  if (ids.join() !== plan.markers.join()) throw new Error(`${p.id}: markers ${ids} differ from the plan ${plan.markers}`);
  for (const [id, m] of Object.entries(p.markers)) {
    if (m.label.length > 30) throw new Error(`${id}: label over 30`);
    if (m.note && m.note.length > 60) throw new Error(`${id}: note over 60`);
  }
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(plan.title)}\ndate: ${q(plan.date)}\nwhen: ${plan.when}\nbbox: [${planBbox(p.id).join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: []\nmarkers: ${list(ids)}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
}
console.log('section 030: wrote', pages.length, 'pages');
