// Writes the page files, routes and markers of section 040, the-second-marne. Run from the repo root:
//   node content/ww1-west-1918/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1918/.plan/040-the-second-marne/{pages,map}.yaml.
// The phase pages of the Second Marne (021 to 023) are the battle implementor's: this script leaves them alone.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-west-1918/pages/040-the-second-marne';
const HEAD = '# Written by content/ww1-west-1918/.plans/pages040.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates map.yaml gives each marker, and the route stations.
const P = {
  leHamel: [2.581, 49.899], pearTrench: [2.574, 49.893], hamelWood: [2.584, 49.889],
  vaireWood: [2.588, 49.882], villersBretonneux: [2.519, 49.868], corbie: [2.509, 49.909],
  fouilloy: [2.492, 49.894],
  reims: [4.032, 49.258], dormans: [3.638, 49.074], soissons: [3.323, 49.381],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-hamel', id: 'hamel',
    title: 'Hamel: Ninety-Three Minutes', date: '4 July 1918', when: '1918-07-04',
    bbox: [2.49, 49.86, 2.61, 49.92], battle: 'hamel-1918',
    zones: ['german-held-1918-06-12'],
    routes: ['tanks-hamel-1918'],
    routeFiles: {
      // reconstruction: the source gives the start, Fouilloy and Hamelet, and the end, assembly areas half a mile
      // behind the Australian front before Le Hamel; the line between runs by the road east from Fouilloy, south
      // of the Somme, to the village
      'tanks-hamel-1918': route('tanks-hamel-1918',
        'British Mark V tanks move up from Fouilloy to Le Hamel, night of 3–4 July 1918', 'britain',
        [P.fouilloy, [2.505, 49.892], [2.525, 49.891], [2.545, 49.893], [2.562, 49.896], P.leHamel]),
    },
    markers: {
      'le-hamel': { lnglat: P.leHamel, icon: 'house', color: 'australia', label: 'Le Hamel', rank: 3,
        note: 'Taken by the 11th Brigade, 4 July 1918' },
      'vaire-wood': { lnglat: P.vaireWood, icon: 'trees', color: 'australia', label: 'Vaire Wood',
        note: 'Cleared by the 4th Brigade, 4 July 1918' },
      'hamel-wood': { lnglat: P.hamelWood, icon: 'trees', color: 'australia', label: 'Hamel Wood',
        note: 'Cleared by the 4th Brigade, 4 July 1918' },
      'pear-trench': { lnglat: P.pearTrench, icon: 'shield', color: 'australia', label: 'Pear Trench', rank: 2,
        note: 'German strongpoint taken by the 4th Brigade, 4 July 1918' },
      'villers-bretonneux-hamel': { lnglat: P.villersBretonneux, icon: 'flag', color: 'australia',
        label: 'Villers-Bretonneux', note: 'The Australian front south of the Somme, July 1918' },
      'corbie': { lnglat: P.corbie, icon: 'house', color: 'australia', label: 'Corbie',
        note: 'Behind the Australian line, in German view, July 1918' },
    } },
  { dir: '020-the-eve-of-the-marne', id: 'the-eve-of-the-marne',
    title: 'The Attack at Reims', date: 'Eve of 15 July 1918', when: '1918-07-14',
    bbox: [2.95, 48.85, 4.75, 49.55], battle: 'second-marne-1918',
    zones: ['german-held-1918-06-12'],
    routes: [],
    routeFiles: {},
    // pages of different dates show these three under one id, so each has its label and no note
    markers: {
      'reims': { lnglat: P.reims, icon: 'landmark', color: 'france', label: 'Reims', rank: 2 },
      'dormans': { lnglat: P.dormans, icon: 'house', color: 'france', label: 'Dormans' },
      'soissons': { lnglat: P.soissons, icon: 'landmark', color: 'germany', label: 'Soissons' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync('content/ww1-west-1918/.plan/040-the-second-marne/text.yaml', 'utf8');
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Second Marne"\n');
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
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 040: wrote', pages.length, 'pages');
