// Writes the page files, routes and markers of section 030, the-lys-and-the-aisne. Run from the repo root:
//   node content/ww1-west-1918/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1918/.plan/030-the-lys-and-the-aisne/{pages,map}.yaml. The two phase pages of
// the Lys, 011 and 012, are the battle implementor's: the numbers after 010-georgette are left free for them.
// Every route is a reconstruction: the sources give the stations and no road, and the comment over each says what
// the line follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1918';
const SEC = `${STORY}/pages/030-the-lys-and-the-aisne`;
const HEAD = '# Written by content/ww1-west-1918/.plans/pages030.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates map.yaml gives each marker, and the stations of the routes.
const P = {
  armentieres: [2.881, 50.688], festubert: [2.736, 50.544], estaires: [2.723, 50.646], hazebrouck: [2.539, 50.724],
  calais: [1.858, 50.951], dunkirk: [2.377, 51.034],
  cerny: [3.672, 49.436], soissons: [3.324, 49.381], reims: [4.032, 49.258], fismes: [3.684, 49.308],
  cantigny: [2.493, 49.663], chateauThierry: [3.403, 49.046], belleauWood: [3.290, 49.075], hill142: [3.255, 49.083],
  laFerte: [3.127, 48.950], montreuil: [3.193, 49.019], lucy: [3.278, 49.057],
  // just inside the south-west edge of Belleau Wood, where the line of 6 June from Lucy meets it
  woodEdge: [3.287, 49.064],
  matz: [2.775, 49.505], compiegne: [2.826, 49.418],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-georgette', id: 'georgette',
    title: 'Georgette: the Lys', date: '9 April 1918', when: '1918-04-09',
    bbox: [1.6, 50.35, 3.25, 51.15], battle: 'lys-1918',
    zones: ['german-1918-04-05'], routes: [], routeFiles: {},
    markers: {
      armentieres: { lnglat: P.armentieres, icon: 'bomb', color: 'british', label: 'Armentières', rank: 2,
        note: 'North end of the front shelled from 7 April 1918' },
      festubert: { lnglat: P.festubert, icon: 'bomb', color: 'british', label: 'Festubert', rank: 1,
        note: 'South end of the front shelled from 7 April 1918' },
      estaires: { lnglat: P.estaires, icon: 'waves', color: 'british', label: 'Estaires', rank: 1,
        note: 'On the Lys behind the Portuguese line, April 1918' },
      hazebrouck: { lnglat: P.hazebrouck, icon: 'train-front', color: 'british', label: 'Hazebrouck',
        image: 'hazebrouck-1918',
        note: 'British supply centre behind the front, April 1918' },
      calais: { lnglat: P.calais, icon: 'anchor', color: 'french', label: 'Calais',
        note: 'Channel port of British supply, a German goal, 1918' },
      dunkirk: { lnglat: P.dunkirk, icon: 'anchor', color: 'french', label: 'Dunkirk',
        note: 'Channel port of British supply, a German goal, 1918' },
    } },
  { dir: '020-blucher-yorck', id: 'blucher-yorck',
    title: 'Blücher-Yorck: the Aisne', date: '27 May – 6 June 1918', when: '1918-05-27',
    bbox: [2.2, 48.75, 4.3, 49.7], battle: 'aisne-1918',
    zones: ['german-1918-06-06'],
    routes: ['german-1918-05-27-aisne'],
    routeFiles: {
      // south across the middle of the 40 km gap between Soissons and Reims: from the ridge by Cerny-en-Laonnois
      // down to the Aisne between Pont-Arcy and Bourg-et-Comin, and on to the Vesle at Fismes; the sources name the
      // ridge and the two rivers and no crossing point. The advance of 27 May alone, as rules.md says.
      'german-1918-05-27-aisne': route('german-1918-05-27-aisne',
        'The German storm divisions break the Chemin des Dames and reach the Aisne and the Vesle, 27 May 1918', 'german',
        [P.cerny, [3.665, 49.415], [3.655, 49.392], [3.665, 49.360], [3.676, 49.332], P.fismes]),
    },
    markers: {
      'chemin-des-dames': { lnglat: P.cerny, icon: 'mountain', color: 'german', label: 'Chemin des Dames', rank: 1,
        image: 'chemin-des-dames-ridge',
        note: 'The ridge broken on the morning of 27 May 1918' },
      soissons: { lnglat: P.soissons, icon: 'landmark', color: 'german', label: 'Soissons',
        note: 'West end of the 40 km break, 27 May 1918' },
      reims: { lnglat: P.reims, icon: 'landmark', color: 'french', label: 'Reims',
        note: 'East end of the 40 km break; stays French, 1918' },
      vesle: { lnglat: P.fismes, icon: 'waves', color: 'german', label: 'Vesle',
        note: 'The Germans reach the river by nightfall, 27 May 1918' },
    } },
  { dir: '030-the-americans-in-the-line', id: 'the-americans-in-the-line',
    title: 'Cantigny and Belleau Wood', date: '28 May – 26 June 1918', when: '1918-05-28',
    bbox: [2.3, 48.95, 3.55, 49.75], battle: 'belleau-wood-1918',
    zones: ['german-1918-06-06'],
    routes: ['american-2nd-division-1918-06', 'marines-1918-06-06'],
    routeFiles: {
      // up the Paris-Metz highway from La Ferté-sous-Jouarre north-east to Montreuil-aux-Lions, the point of the
      // highway nearest Lucy, where no source says the division left it; north-east to Lucy-le-Bocage and north-west
      // to Hill 142, the line held by the night of 2 June
      'american-2nd-division-1918-06': route('american-2nd-division-1918-06',
        'The American 2nd Division comes up the Paris-Metz highway to Lucy-le-Bocage and Hill 142, by 2 June 1918', 'american',
        [P.laFerte, [3.160, 48.985], P.montreuil, [3.235, 49.040], P.lucy, [3.268, 49.071], P.hill142]),
      // from the line by Lucy north-east to the south-west edge of the wood; the source gives no start point
      'marines-1918-06-06': route('marines-1918-06-06',
        'The Marines attack from Lucy-le-Bocage into Belleau Wood, 6 June 1918', 'american',
        [P.lucy, [3.283, 49.060], P.woodEdge]),
    },
    markers: {
      cantigny: { lnglat: P.cantigny, icon: 'flag', color: 'american', label: 'Cantigny',
        note: 'Taken by the American 1st Division, 28 May 1918' },
      'chateau-thierry': { lnglat: P.chateauThierry, icon: 'landmark', color: 'american', label: 'Château-Thierry',
        image: 'chateau-thierry-bridge',
        note: 'American machine guns cover the Marne bridge, 31 May 1918' },
      'belleau-wood': { lnglat: P.belleauWood, icon: 'trees', color: 'american', label: 'Belleau Wood', rank: 2,
        note: "The Marines' foothold of 6 June, cleared 26 June 1918" },
      'hill-142': { lnglat: P.hill142, icon: 'mountain', color: 'american', label: 'Hill 142', rank: 1,
        note: 'Taken by the Marines on the morning of 6 June 1918' },
    } },
  { dir: '040-gneisenau', id: 'gneisenau',
    title: 'Gneisenau: the Matz, and the balance of June', date: '9 June – end of June 1918', when: '1918-06-09',
    bbox: [2.3, 49.2, 3.5, 49.8], battle: 'matz-1918',
    zones: ['german-1918-06-12'], routes: [], routeFiles: {},
    markers: {
      matz: { lnglat: P.matz, icon: 'waves', color: 'german', label: 'Matz',
        note: 'The Germans advance along the river from 9 June 1918' },
      compiegne: { lnglat: P.compiegne, icon: 'shield', color: 'french', label: 'Compiègne', rank: 1,
        note: 'Charles Mangin strikes back with tanks, 11 June 1918' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/030-the-lys-and-the-aisne/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page ' + id + ' in text.yaml');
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
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Lys and the Aisne"\n');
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
console.log('section 030: wrote', pages.length, 'pages');
