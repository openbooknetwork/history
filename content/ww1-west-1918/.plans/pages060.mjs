// Writes the page files, routes and markers of section 060, the-hindenburg-line. Run from the repo root:
//   node content/ww1-west-1918/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1918/.plan/060-the-hindenburg-line/{pages,map}.yaml.
// The two phase pages of the St Quentin Canal (041 and 042, after spa-and-the-line) are the battle implementor's:
// this script leaves them alone. The story has no tally.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-west-1918/pages/060-the-hindenburg-line';
const HEAD = '# Written by content/ww1-west-1918/.plans/pages060.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: each town at its centre as maps give it today. A reconstruction says what it stands on.
const P = {
  montfaucon: [5.135, 49.275],
  // reconstruction (map.yaml): the middle of the forest's eastern part, where the American left attacked
  argonne: [4.97, 49.22],
  sommepy: [4.553, 49.252],
  // reconstruction (map.yaml): on the canal midway between Sains-lès-Marquion and Mœuvres
  canalCrossing: [3.058, 50.175],
  bourlonWood: [3.128, 50.168],
  ypres: [2.885, 50.851],
  passendale: [3.02, 50.9],
  houthulst: [2.94, 50.96],
  spa: [5.865, 50.492],
  // reconstruction (map.yaml): the southern entrance of the tunnel at Bellicourt
  bellicourtTunnel: [3.238, 49.953],
};

const route = (id, name, color, coords) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-meuse-argonne', id: 'meuse-argonne',
    title: 'Between the Meuse and the Argonne', date: '26 September 1918', when: '1918-09-26',
    bbox: [3.9, 48.95, 5.6, 49.6], battle: 'meuse-argonne-1918',
    zones: ['german-held-1918-09-25'],
    routeFiles: {},
    markers: {
      'montfaucon': { lnglat: P.montfaucon, icon: 'mountain', color: 'german-held',
        label: "Montfaucon-d'Argonne", image: 'montfaucon-ruins-1918', rank: 3,
        note: 'The 79th Division takes the height, late September 1918' },
      'argonne-forest': { lnglat: P.argonne, icon: 'trees', color: 'german-held', label: 'the Argonne', rank: 2,
        note: 'The American left attacks along it, 26 September 1918' },
      'somme-py': { lnglat: P.sommepy, icon: 'flag', color: 'german-held', label: 'Sommepy-Tahure', rank: 1,
        note: 'The French Fourth Army attacks here, 26 September 1918' },
    } },
  { dir: '020-canal-du-nord', id: 'canal-du-nord',
    title: 'Across the Canal du Nord', date: '27 September – 1 October 1918', when: '1918-09-27',
    bbox: [2.75, 49.95, 3.45, 50.35], battle: 'canal-du-nord-1918',
    zones: ['german-held-1918-09-27'],
    routeFiles: {
      // reconstruction (map.yaml): from the middle of the dry stretch straight east to the wood; no source traces it
      'canadians-1918-canal-du-nord': route('canadians-1918-canal-du-nord',
        'The Canadian Corps crosses the Canal du Nord to Bourlon Wood, 27 September 1918', 'canada',
        [P.canalCrossing, [3.09, 50.172], P.bourlonWood]),
    },
    markers: {
      'canal-du-nord-crossing': { lnglat: P.canalCrossing, icon: 'waves', color: 'german-held',
        label: 'Canal du Nord', rank: 2,
        note: 'Canadians cross the dry bed in darkness, 27 Sept 1918' },
      'bourlon-wood': { lnglat: P.bourlonWood, icon: 'trees', color: 'german-held', label: 'Bourlon Wood', rank: 1,
        note: 'Taken by the Canadians, 27 September 1918' },
    } },
  { dir: '030-flanders', id: 'flanders',
    title: 'Back over Passchendaele', date: '28 September – 2 October 1918', when: '1918-09-28',
    bbox: [2.4, 50.6, 3.5, 51.15], battle: 'flanders-1918',
    zones: ['german-held-1918-09-27'],
    routeFiles: {},
    markers: {
      'ypres-1918': { lnglat: P.ypres, icon: 'flag', color: 'belgium', label: 'Ypres', rank: 3,
        note: "King Albert's army group attacks, 28 September 1918" },
      'passchendaele-1918': { lnglat: P.passendale, icon: 'mountain', color: 'german-held', label: 'Passendale',
        rank: 2, note: 'The ground of 1917 won back, from 28 September 1918' },
      'houthulst-forest-1918': { lnglat: P.houthulst, icon: 'trees', color: 'german-held',
        label: 'Houthulst Forest', rank: 1, note: 'Taken by the Belgians, from 28 September 1918' },
    } },
  { dir: '040-spa-and-the-line', id: 'spa-and-the-line',
    title: 'Spa, and the last line', date: '28–29 September 1918', when: '1918-09-28',
    bbox: [2.6, 49.4, 6.4, 50.9], battle: 'st-quentin-canal-1918',
    zones: ['german-held-1918-09-27', 'germany-1918'],
    routeFiles: {},
    markers: {
      'spa-1918-09': { lnglat: P.spa, icon: 'landmark', color: 'german-held', label: 'Spa',
        image: 'hindenburg-kaiser-ludendorff-spa', rank: 2,
        note: 'Decision to ask for an armistice, 28–29 September 1918' },
      // the card's page shows the armies coming to the field and nothing of how the battle ends
      'bellicourt-tunnel': { lnglat: P.bellicourtTunnel, icon: 'shield', color: 'german-held',
        label: 'Bellicourt Tunnel', image: 'bellicourt-tunnel-entrance', rank: 1,
        note: 'Canal tunnel in the Hindenburg Line, September 1918' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync('content/ww1-west-1918/.plan/060-the-hindenburg-line/text.yaml', 'utf8');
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
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

for (const m of pages.flatMap(p => Object.values(p.markers))) {
  if (m.label.length > 30) throw new Error('label too long: ' + m.label);
  if (m.note.length > 60) throw new Error('note too long: ' + m.note);
}

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Hindenburg Line"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const routes = Object.keys(p.routeFiles);
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\n`;
  if (routes.length) y += `routes: ${list(routes)}\n`;
  y += `markers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  if (routes.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 060: wrote', pages.length, 'pages');
