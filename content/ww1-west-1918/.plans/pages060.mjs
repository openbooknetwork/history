// Writes the page files, routes and markers of section 060, the-hindenburg-line. Run from the repo root:
//   node content/ww1-west-1918/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1918/.plan/060-the-hindenburg-line/{pages,map}.yaml. Every route is a
// reconstruction, as map.yaml says: the sources give the places and no road, and the comment over each says what the
// line follows. The phase pages of the St Quentin Canal (050, 060) are the battle implementor's: this script leaves
// their numbers free and writes nothing there.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1918';
const SEC = `${STORY}/pages/060-the-hindenburg-line`;
const HEAD = '# Written by content/ww1-west-1918/.plans/pages060.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places. Those the zone generator has (zones.mjs, T) take its points, so a marker stands where its zone's edge was
// drawn round it; the rest are the villages' own positions.
const P = {
  // the Meuse and the Argonne
  saintMihiel: [5.54, 48.89], verdun: [5.38, 49.16], montfaucon: [5.135, 49.27], epinonville: [5.074, 49.297],
  charpentry: [5.039, 49.269], sommePy: [4.58, 49.25], argonne: [4.95, 49.24],
  // the start lines of 26 September, just inside the allied side of the zone german-1918-09-16 (zones.mjs, C23_MAR)
  usLine: [5.12, 49.212], frLine: [4.585, 49.19],
  // the Canal du Nord
  moeuvres: [3.064, 50.144], sains: [3.066, 50.19], marquion: [3.088, 50.212], bourlonWood: [3.12, 50.18],
  fontaine: [3.159, 50.168],
  // Flanders
  ypres: [2.885, 50.85], zonnebeke: [2.99, 50.87], passendale: [3.02, 50.90], moorslede: [3.063, 50.892],
  poelkapelle: [2.957, 50.917], houthulst: [2.93, 50.97], staden: [3.015, 50.975], zandvoorde: [2.98, 50.812],
  beselare: [3.03, 50.84], dadizele: [3.098, 50.85], comines: [3.005, 50.77], diksmuide: [2.865, 51.032],
  mesen: [2.895, 50.765],
  // the St Quentin Canal
  bellicourt: [3.24, 49.96], riqueval: [3.247, 49.937], bellenglise: [3.25, 49.915], beaurevoir: [3.31, 50.00],
  knoll: [3.19, 50.005], gillemont: [3.203, 49.99], quennemont: [3.217, 49.975],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-meuse-argonne', id: 'meuse-argonne',
    title: 'Between the Meuse and the Argonne', date: '26 September 1918', when: '1918-09-26',
    bbox: [4.3, 48.8, 5.75, 49.55], battle: 'meuse-argonne-1918',
    zones: ['german-1918-09-28'],
    routes: ['first-army-to-the-argonne-1918', 'first-army-advance-1918-09', 'french-fourth-army-1918-09'],
    routeFiles: [
      // only the two ends are the sources': north from Saint-Mihiel, behind the old west face of the salient, to
      // Verdun, and west behind the front of the winter to the American line
      route('first-army-to-the-argonne-1918', 'The American First Army moves from Saint-Mihiel to the Meuse-Argonne, September 1918', 'american',
        [P.saintMihiel, [5.47, 48.98], [5.42, 49.07], P.verdun, [5.27, 49.18], [5.19, 49.20], P.usLine]),
      // from the start line north to Épinonville, reached and given up, back to Montfaucon, taken on the 27th, and
      // west to Charpentry, taken by the 35th Division; the places are the article's
      route('first-army-advance-1918-09', 'The American First Army attacks and takes Montfaucon and Charpentry, 26–27 September 1918', 'american',
        [P.usLine, [5.10, 49.26], P.epinonville, [5.11, 49.285], P.montfaucon, [5.09, 49.268], P.charpentry]),
      // north from the French line in Champagne to Somme-Py; the start is the zone's edge
      route('french-fourth-army-1918-09', 'The French Fourth Army attacks towards Sommepy-Tahure, 26 September 1918', 'french',
        [P.frLine, [4.582, 49.22], P.sommePy]),
    ],
    markers: {
      montfaucon: { lnglat: P.montfaucon, icon: 'castle', color: 'american', label: "Montfaucon-d'Argonne",
        image: 'montfaucon-ruins-1918', note: 'Taken by the US 79th Division, 27 September 1918' },
      'argonne-forest': { lnglat: P.argonne, icon: 'trees', color: 'german', label: 'Argonne Forest',
        note: 'Western edge of the American attack, 26 Sept 1918' },
      'somme-py': { lnglat: P.sommePy, icon: 'flag', color: 'french', label: 'Sommepy-Tahure',
        note: 'The French break in about 15 km round it, late Sept 1918' },
      charpentry: { lnglat: P.charpentry, icon: 'flag', color: 'american', label: 'Charpentry',
        note: 'Taken by the US 35th Division, 27 September 1918' },
    } },
  { dir: '020-canal-du-nord', id: 'canal-du-nord',
    title: 'Across the Canal du Nord', date: '27 September 1918', when: '1918-09-27',
    bbox: [2.85, 50.02, 3.35, 50.32], battle: 'canal-du-nord-1918',
    zones: ['german-1918-09-28'],
    routes: ['canadian-corps-canal-du-nord-1918'],
    routeFiles: [
      // across the dry stretch from Mœuvres north to Sains-lès-Marquion, then fanning to Marquion, Bourlon Wood and
      // Fontaine-Notre-Dame, the objectives the article names, drawn as one line through them
      route('canadian-corps-canal-du-nord-1918', 'The Canadian Corps crosses the Canal du Nord and takes Bourlon Wood, 27 September 1918', 'canadian',
        [[3.035, 50.15], P.moeuvres, [3.064, 50.17], P.sains, P.marquion, [3.105, 50.20], P.bourlonWood, [3.14, 50.175], P.fontaine]),
    ],
    markers: {
      'sains-les-marquion': { lnglat: P.sains, icon: 'flag', color: 'canadian', label: 'Sains-lès-Marquion',
        note: 'Canadians cross the dry canal south of it, 27 Sept 1918' },
      marquion: { lnglat: P.marquion, icon: 'flag', color: 'canadian', label: 'Marquion',
        note: 'Canadian objective beyond the canal, 27 Sept 1918' },
      'bourlon-wood': { lnglat: P.bourlonWood, icon: 'trees', color: 'canadian', label: 'Bourlon Wood',
        image: 'bourlon-wood-1918', note: 'High ground taken by the Canadians, 27 September 1918' },
    } },
  { dir: '030-flanders', id: 'flanders',
    title: 'Back over Passchendaele', date: '28 September – 2 October 1918', when: '1918-09-28',
    bbox: [2.6, 50.68, 3.35, 51.1], battle: 'flanders-1918',
    zones: ['german-1918-10-02'],
    // the two Belgian columns attack together on 28 September: one leg
    routes: [['belgian-army-flanders-1918', 'belgian-army-houthulst-1918'], 'second-army-flanders-1918'],
    routeFiles: [
      // north of the Ypres-Zonnebeke road to Zonnebeke, up the ridge to Passendale and east to Moorslede
      route('belgian-army-flanders-1918', 'The Belgian army takes Zonnebeke and Passendale and reaches Moorslede, 28 September – 1 October 1918', 'belgian',
        [[2.905, 50.858], [2.95, 50.866], P.zonnebeke, [3.005, 50.885], P.passendale, [3.045, 50.895], P.moorslede]),
      // north-east from the old front by Poelkapelle to Houthulst Forest and on to Staden
      route('belgian-army-houthulst-1918', 'The Belgian army takes Poelkapelle and Houthulst Forest and reaches Staden, 28 September – 1 October 1918', 'belgian',
        [[2.895, 50.868], [2.925, 50.895], P.poelkapelle, [2.94, 50.945], P.houthulst, [2.975, 50.975], P.staden]),
      // south of the road, south-east by Zandvoorde and Beselare to Dadizele, and down to the Lys at Comines
      route('second-army-flanders-1918', 'The British Second Army takes Zandvoorde and Beselare and reaches the Lys at Comines, 28 September – 1 October 1918', 'british',
        [[2.895, 50.84], [2.94, 50.825], P.zandvoorde, [3.005, 50.828], P.beselare, [3.07, 50.85], P.dadizele, [3.06, 50.81], P.comines]),
    ],
    markers: {
      ypres: { lnglat: P.ypres, icon: 'flag', color: 'british', label: 'Ypres',
        note: "King Albert's army group attacks from here, 28 Sept 1918" },
      passchendaele: { lnglat: P.passendale, icon: 'mountain', color: 'belgian', label: 'Passendale',
        note: 'Ground west of it won back, 28 September 1918' },
      'houthulst-forest': { lnglat: P.houthulst, icon: 'trees', color: 'belgian', label: 'Houthulst Forest',
        note: 'Taken by the Belgians, 28 September 1918' },
      moorslede: { lnglat: P.moorslede, icon: 'flag', color: 'belgian', label: 'Moorslede',
        note: 'Belgians stand east of it by 1 October 1918' },
      diksmuide: { lnglat: P.diksmuide, icon: 'flag', color: 'belgian', label: 'Diksmuide',
        note: 'Northern end of the Belgian attack, 28 Sept 1918' },
      messines: { lnglat: P.mesen, icon: 'flag', color: 'british', label: 'Mesen',
        note: 'Retaken by the British, 28–29 September 1918' },
    } },
  { dir: '040-st-quentin-canal', id: 'st-quentin-canal',
    title: 'The Hindenburg Line, and Spa', date: '27–29 September 1918', when: '1918-09-28',
    bbox: [3.05, 49.82, 3.5, 50.08], battle: 'st-quentin-canal-1918',
    zones: ['german-1918-09-28'],
    routes: ['us-27th-division-outposts-1918-09-27'],
    routeFiles: [
      // along the three outposts from north to south, as the farms lie: the attack of 27 September and nothing beyond
      route('us-27th-division-outposts-1918-09-27', 'The US 27th Division attacks the outposts and fails, 27 September 1918', 'american',
        [[3.175, 50.01], P.knoll, P.gillemont, P.quennemont]),
    ],
    markers: {
      bellicourt: { lnglat: P.bellicourt, icon: 'landmark', color: 'german', label: 'Bellicourt', rank: 2,
        image: 'bellicourt-tunnel-1918', note: 'Village over the canal tunnel, in the Hindenburg Line' },
      bellenglise: { lnglat: P.bellenglise, icon: 'flag', color: 'german', label: 'Bellenglise',
        note: 'Village on the canal cutting, held by the Germans' },
      riqueval: { lnglat: P.riqueval, icon: 'bridge', color: 'german', label: 'Riqueval',
        note: 'Bridge over the deep canal cutting, September 1918' },
      beaurevoir: { lnglat: P.beaurevoir, icon: 'flag', color: 'german', label: 'Beaurevoir',
        note: 'The Beaurevoir Line, last line behind the canal' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/060-the-hindenburg-line/text.yaml`, 'utf8');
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Hindenburg Line"\n');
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
  for (const f of p.routeFiles) {
    fs.writeFileSync(path.join(dir, 'routes', f.properties.id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 060: wrote', pages.length, 'pages');
