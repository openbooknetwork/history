// Writes the page files, routes and markers of section 070, the-winter. Run from the repo root:
//   node content/ww1-verdun-and-the-somme/.plans/pages070.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-verdun-and-the-somme/.plan/070-the-winter/{pages,map}.yaml. The places stand at the
// coordinates of their articles; the zones are the map keeper's (.plans/zones.mjs).
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-verdun-and-the-somme';
const SEC = `${STORY}/pages/070-the-winter`;
const HEAD = '# Written by content/ww1-verdun-and-the-somme/.plans/pages070.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

const P = {
  london: [-0.128, 51.507], paris: [2.352, 48.857], chantilly: [2.471, 49.194], berlin: [13.405, 52.52],
  // the right bank north of Verdun; each place on the French side of the zone line of 16–17 December (zones.mjs, R18)
  vacherauville: [5.366, 49.219], louvemont: [5.402, 49.239], poivre: [5.384, 49.224], hardaumont: [5.467, 49.214],
  bezonvaux: [5.470, 49.235], douaumont: [5.4386, 49.2172], verdun: [5.3878, 49.1598],
  // the left bank height, north of the German line of late May (zones.mjs, L31)
  mortHomme: [5.262, 49.236],
  albert: [2.651, 50.003], bapaume: [2.851, 50.104], peronne: [2.934, 49.932],
  arras: [2.778, 50.291], neuvilleVitasse: [2.823, 50.248], saintQuentin: [3.288, 49.847], laon: [3.624, 49.564],
};

// The Hindenburg Line between its three places (070.38). The course between them is a reconstruction from the line
// as it was finished in 1917: south-east from Neuville-Vitasse by Quéant and Havrincourt to Bellicourt and
// Saint-Quentin, then south by La Fère to Laon; the source gives the three places and no course.
const SIEGFRIED = [P.neuvilleVitasse, [2.90, 50.21], [2.97, 50.185], [3.03, 50.175], [3.09, 50.11], [3.15, 50.04],
  [3.23, 49.96], [3.27, 49.90], P.saintQuentin, [3.33, 49.75], [3.37, 49.66], [3.47, 49.60], P.laon];
// the marker of the line being built stands on the route by Havrincourt, where no source places it
const LINE_MARK = [3.09, 50.11];

const pages = [
  { dir: '010-new-commanders', id: 'new-commanders',
    title: 'New Men in Command', date: 'December 1916', when: '1916-12',
    bbox: [-1.0, 47.8, 14.5, 53.6],
    zones: ['german-1916-11-18', 'france-1916-11-18', 'britain', 'free-belgium'],
    routes: [], routeFiles: {},
    markers: {
      // a reconstruction: the claims name no place; the British government sat in London
      'london-december': { lnglat: P.london, icon: 'landmark', color: 'british', label: 'London',
        note: 'Lloyd George forms a coalition government, December 1916' },
      'paris-december': { lnglat: P.paris, icon: 'landmark', color: 'french', label: 'Paris',
        note: 'The Allies send their refusal of the peace note, 29 Dec 1916' },
      'chantilly-december': { lnglat: P.chantilly, icon: 'flag', color: 'french', label: 'Chantilly',
        note: "Nivelle takes Joffre's command, December 1916" },
      'berlin-december': { lnglat: P.berlin, icon: 'landmark', color: 'german', label: 'Berlin',
        note: 'The German peace note, dated 12 December 1916' },
    } },
  { dir: '020-verdun-december', id: 'verdun-december',
    title: 'Verdun, 15 December', date: '15–17 December 1916', when: '1916-12-15',
    bbox: [5.30, 49.17, 5.53, 49.29], battle: 'verdun-december-1916',
    zones: ['german-1916-12-18', 'france-1916-12-18'],
    routes: [], routeFiles: {},
    markers: {
      'vacherauville': { lnglat: P.vacherauville, icon: 'flag', color: 'french', label: 'Vacherauville',
        note: 'Retaken by the French, 15 December 1916' },
      'louvemont': { lnglat: P.louvemont, icon: 'flag', color: 'french', label: 'Louvemont-Côte-du-Poivre',
        note: 'Village retaken by the French, 15 December 1916' },
      'cote-du-poivre': { lnglat: P.poivre, icon: 'mountain', color: 'french', label: 'Côte du Poivre', rank: 1,
        note: 'West end of the new French line, 16–17 December 1916' },
      'hardaumont': { lnglat: P.hardaumont, icon: 'flag', color: 'french', label: 'Hardaumont',
        note: 'Retaken by the French, 15 December 1916' },
      'bezonvaux': { lnglat: P.bezonvaux, icon: 'flag', color: 'french', label: 'Bezonvaux', rank: 1,
        note: 'East end of the new French line, 16–17 December 1916' },
      'douaumont-december': { lnglat: P.douaumont, icon: 'castle', color: 'french', label: 'Fort Douaumont',
        note: 'Its repaired 155 mm turret fires for the French, 15 Dec' },
    } },
  { dir: '030-the-two-battlefields', id: 'the-two-battlefields',
    title: 'What the Year Left', date: 'End of 1916', when: '1916-12-18',
    bbox: [2.2, 48.9, 5.8, 50.4],
    zones: ['german-1916-12-18', 'france-1916-12-18'],
    routes: [], routeFiles: {},
    markers: {
      'verdun-year-end': { lnglat: P.verdun, icon: 'shield', color: 'french', label: 'Verdun',
        note: 'Held; right bank lines near those of February, end of 1916' },
      'douaumont-year-end': { lnglat: P.douaumont, icon: 'castle', color: 'french', label: 'Fort Douaumont', rank: 1,
        note: "French again at the year's end, 1916" },
      'le-mort-homme-year-end': { lnglat: P.mortHomme, icon: 'mountain', color: 'german', label: 'Le Mort-Homme',
        note: "Still German at the end of 1916, with Côte 304" },
      // reconstructions: no claim of 070 names Albert, Bapaume or Péronne (040.10, 040.11, 040.2)
      'albert-year-end': { lnglat: P.albert, icon: 'map-pin', color: 'british', label: 'Albert',
        note: 'Behind the British line of 1 July 1916' },
      'bapaume-year-end': { lnglat: P.bapaume, icon: 'map-pin', color: 'german', label: 'Bapaume',
        note: "The British objective, still German at the end of 1916" },
      'peronne-year-end': { lnglat: P.peronne, icon: 'map-pin', color: 'german', label: 'Péronne',
        note: "Still German at the year's end, 1916" },
    } },
  { dir: '040-the-turnip-winter', id: 'the-turnip-winter',
    title: 'The Turnip Winter', date: 'January 1917', when: '1917-01-09',
    bbox: [1.5, 48.8, 14.0, 53.5],
    zones: ['german-1916-12-18', 'france-1916-12-18', 'britain', 'free-belgium'],
    routes: ['siegfried-line-january'],
    routeFiles: {
      'siegfried-line-january': { type: 'Feature',
        properties: { name: 'The Hindenburg Line, being built, winter 1916–1917', style: 'dashed', arrows: false,
          color: 'german' },
        geometry: { type: 'LineString', coordinates: SIEGFRIED } },
    },
    markers: {
      'berlin-january': { lnglat: P.berlin, icon: 'wheat-off', color: 'german', label: 'Berlin',
        note: "Turnip winter; Holtzendorff's memorandum, 22 December 1916" },
      'hindenburg-line-building': { lnglat: LINE_MARK, icon: 'construction', color: 'german', label: 'Hindenburg Line',
        image: 'hindenburg-line-wire',
        note: 'Being built behind the Somme front, winter 1916–1917' },
      'arras-january': { lnglat: P.arras, icon: 'map-pin', color: 'french', label: 'Arras',
        note: 'The new line begins near it at Neuville-Vitasse, 1916–1917' },
      'saint-quentin-january': { lnglat: P.saintQuentin, icon: 'map-pin', color: 'german', label: 'Saint-Quentin',
        note: 'The new line runs through the town, winter 1916–1917' },
      'laon-january': { lnglat: P.laon, icon: 'map-pin', color: 'german', label: 'Laon',
        note: 'The new line runs on to Laon, winter 1916–1917' },
    } },
];

// The plan's marker ids are frozen: each page writes them as planned, in their order.
const plan = yaml.load(fs.readFileSync(`${STORY}/.plan/070-the-winter/pages.yaml`, 'utf8'));
const text = yaml.load(fs.readFileSync(`${STORY}/.plan/070-the-winter/text.yaml`, 'utf8'));
for (const p of pages) {
  const want = plan.find(x => x.id === p.id).markers.join(',');
  if (Object.keys(p.markers).join(',') !== want) throw new Error(`${p.id}: markers differ from the plan`);
  for (const [id, m] of Object.entries(p.markers)) {
    if (m.label.length > 30 || m.note.length > 60) throw new Error(`${id}: label or note too long`);
  }
}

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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Winter"\n');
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
  y += kept ? kept[0] : 'sources:\n' + text.pages[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 070: wrote', pages.length, 'pages');
