// Writes the page files, routes and markers of section 040, the-second-marne. Run from the repo root:
//   node content/ww1-west-1918/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1918/.plan/040-the-second-marne/{pages,map}.yaml. The three phase pages of the
// Second Marne (021-023) are the battle implementor's, drawn from the battle plan: this script leaves them alone.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1918';
const SEC = `${STORY}/pages/040-the-second-marne`;
const HEAD = '# Written by content/ww1-west-1918/.plans/pages040.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the modern map. Le Hamel stands on the battle card's point (shared/battles/hamel-1918).
const P = {
  hamel: [2.578, 49.896], vaireWood: [2.558, 49.886], hamelWood: [2.570, 49.889],
  villeSurAncre: [2.611, 49.963], villersBretonneux: [2.519, 49.868],
  reims: [4.034, 49.258], dormans: [3.638, 49.074], chateauThierry: [3.403, 49.046],
  // no source gives a point for Hagen: south of Ypres, on the British side of the front of July 1918
  // (german-1918-07-04 runs just east of it)
  flanders: [2.82, 50.81],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-hamel', id: 'hamel',
    title: 'Hamel', date: '4 July 1918', when: '1918-07-04',
    bbox: [2.40, 49.83, 2.72, 49.98], battle: 'hamel-1918',
    zones: ['german-1918-07-04'],
    routes: ['australian-1918-07-04-hamel'],
    routeFiles: {
      // reconstruction (map.yaml): the article names Pear Trench, the two woods and the village, the Anzac Portal
      // the high ground beyond Hamel and an advance of about 2 km; the start line and the order west to east are
      // inferred from them
      'australian-1918-07-04-hamel': route('The Australian Corps takes Pear Trench, Vaire and Hamel Woods and Le Hamel, 4 July 1918', 'australian',
        [[2.540, 49.892], [2.552, 49.894], P.vaireWood, P.hamelWood, P.hamel, [2.598, 49.891]]),
    },
    markers: {
      hamel: { lnglat: P.hamel, icon: 'house', color: 'australian', label: 'Le Hamel',
        note: 'Taken by Australians and Americans, 4 July 1918' },
      'vaire-wood': { lnglat: P.vaireWood, icon: 'trees', color: 'australian', label: 'Vaire Wood',
        note: 'German strong point, cleared on 4 July 1918' },
      'hamel-wood': { lnglat: P.hamelWood, icon: 'trees', color: 'australian', label: 'Hamel Wood',
        note: 'German strong point, cleared on 4 July 1918' },
      'ville-sur-ancre': { lnglat: P.villeSurAncre, icon: 'flag', color: 'australian', label: 'Ville-sur-Ancre',
        note: 'A feint takes the German front line, 4 July 1918' },
      'villers-bretonneux': { lnglat: P.villersBretonneux, icon: 'house', color: 'australian', label: 'Villers-Bretonneux',
        note: "Hamel's heights overlook it, July 1918" },
    } },
  // 021-023: the phase pages of second-marne-1918
  { dir: '020-the-eve-of-the-marne', id: 'the-eve-of-the-marne',
    title: 'The Eve of 15 July', date: 'Early July – 14 July 1918', when: '1918-07-05',
    bbox: [1.9, 48.6, 5.4, 51.1], battle: 'second-marne-1918',
    zones: ['german-1918-07-04'],
    routes: [],
    routeFiles: {},
    markers: {
      'reims-1918-07': { lnglat: P.reims, icon: 'landmark', color: 'french', label: 'Reims',
        image: 'reims-cathedral-1918',
        note: 'The Germans mean to strike on both sides, July 1918' },
      dormans: { lnglat: P.dormans, icon: 'flag', color: 'french', label: 'Dormans',
        note: "Where Boehn's Seventh Army is to cross the Marne" },
      'chateau-thierry-1918-07': { lnglat: P.chateauThierry, icon: 'flag', color: 'german', label: 'Château-Thierry',
        note: 'West end of the front of the coming attack, July 1918' },
      flanders: { lnglat: P.flanders, icon: 'crosshair', color: 'british', label: 'Flanders',
        note: 'Where Hagen is to fall on the British, July 1918' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/040-the-second-marne/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page ' + id);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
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
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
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
