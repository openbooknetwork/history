// Writes the page files, routes and markers of section 010, the-invasion. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/010-the-invasion/{pages,map}.yaml; the sources of each page and
// the images on its markers are text.yaml's. The comment over each route says what the line follows where the
// sources give no road.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1914-1915';
const SEC = `${STORY}/pages/010-the-invasion`;
const HEAD = '# Written by content/ww1-west-1914-1915/.plans/pages010.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their articles as the plan's map.yaml gives them, or of the towns of today.
const P = {
  aachen: [6.084, 50.776], vise: [5.695, 50.737], liege: [5.571, 50.640], brussels: [4.352, 50.847],
  metz: [6.176, 49.119], maubeuge: [3.973, 50.278], leHavre: [0.108, 49.494], rouen: [1.099, 49.443],
  southampton: [-1.404, 50.897], loncin: [5.501, 50.668], hollogne: [5.468, 50.626], antwerp: [4.402, 51.219],
  namur: [4.867, 50.465], tienen: [4.938, 50.807], tongeren: [5.464, 50.781], sintTruiden: [5.186, 50.816],
  leuven: [4.701, 50.879], huy: [5.240, 50.519], andenne: [5.096, 50.490],
  // the Jeker (Geer) where the road west from Liège meets it, by Oreye; the Gete is reached at Tienen
  jeker: [5.35, 50.725],
  mulhouse: [7.338, 47.750], altkirch: [7.240, 47.624], belfort: [6.863, 47.638], cernay: [7.177, 47.806],
  thann: [7.103, 47.807], dornach: [7.305, 47.758], dannemarie: [7.120, 47.630],
  sarrebourg: [7.054, 48.735], morhange: [6.641, 48.923], nancy: [6.184, 48.692], luneville: [6.496, 48.592],
  charmes: [6.292, 48.373],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-the-armies-deploy', id: 'the-armies-deploy',
    title: 'The Armies Take Their Places', date: '4 – 9 August 1914', when: '1914-08-04',
    bbox: [-1.8, 47.3, 8.4, 51.7],
    zones: ['germany-1914', 'occupied-1914-08-04', 'france-1914', 'belgium-1914', 'netherlands-1914',
      'switzerland-1914', 'great-britain-1914'],
    routes: ['german-cavalry-1914-vise', 'bef-1914-crossing'],
    routeFiles: {
      // from Aachen south-west over the frontier at Gemmenich, keeping south of the Dutch frontier, to Visé on the
      // right bank of the Meuse; the start at Aachen is inferred, and the line stops at the blown bridge
      'german-cavalry-1914-vise': route('german-cavalry-1914-vise',
        'German cavalry cross the Belgian frontier and ride on Visé, 4 August 1914', 'german',
        [P.aachen, [6.00, 50.745], [5.88, 50.735], [5.78, 50.737], P.vise]),
      // out of Southampton Water and the Solent by Spithead, across the Channel to Le Havre, up the north bank of
      // the Seine to Rouen, then straight to Maubeuge, since no source gives the railway
      'bef-1914-crossing': route('bef-1914-crossing',
        'The BEF crosses from Southampton to Le Havre and Rouen and gathers about Maubeuge, 9 – 20 August 1914', 'british',
        [P.southampton, [-1.36, 50.85], [-1.30, 50.80], [-1.16, 50.765], [-1.00, 50.70], [-0.60, 50.30],
          [-0.05, 49.65], [0.06, 49.50], P.leHavre, [0.30, 49.50], [0.54, 49.52], [0.73, 49.53], [0.88, 49.47],
          P.rouen, P.maubeuge]),
    },
    markers: {
      vise: { lnglat: P.vise, icon: 'flag', color: 'belgian', label: 'Visé', rank: 1, image: 'vise-bridge-1914',
        note: 'German cavalry find its bridge blown, 4 August 1914' },
      liege: { lnglat: P.liege, icon: 'castle', color: 'belgian', label: 'Liège', rank: 2 },
      aachen: { lnglat: P.aachen, icon: 'flag', color: 'german', label: 'Aachen', rank: 1,
        note: 'The force for Liège stands ready, 4 August 1914' },
      brussels: { lnglat: P.brussels, icon: 'landmark', color: 'belgian', label: 'Brussels' },
      metz: { lnglat: P.metz, icon: 'castle', color: 'german', label: 'Metz' },
      maubeuge: { lnglat: P.maubeuge, icon: 'castle', color: 'french', label: 'Maubeuge',
        note: 'The BEF gathers about it, by about 20 August 1914' },
      'le-havre': { lnglat: P.leHavre, icon: 'anchor', color: 'french', label: 'Le Havre',
        note: 'The BEF lands here from 14 August 1914' },
    } },
  { dir: '020-liege-to-brussels', id: 'liege-to-brussels',
    title: 'Liège and the Road to Brussels', date: '5 – 20 August 1914', when: '1914-08-05',
    bbox: [3.9, 50.2, 6.3, 51.4], battle: 'liege-1914',
    zones: ['germany-1914', 'occupied-1914-08-20', 'france-1914-08-20', 'belgium-1914-08-20', 'netherlands-1914'],
    routes: ['belgian-3rd-division-1914-liege', 'belgian-army-1914-antwerp', 'german-first-army-1914-brussels',
      'german-second-army-1914-namur'],
    routeFiles: {
      // from the city out between Forts Loncin and Hollogne, north-west to the Jeker by Oreye and west to the Gete
      'belgian-3rd-division-1914-liege': route('belgian-3rd-division-1914-liege',
        'The Belgian 3rd Division leaves Liège by the Jeker for the Gete, 6 August 1914', 'belgian',
        [P.liege, [5.485, 50.648], [5.42, 50.69], P.jeker, [5.15, 50.77], P.tienen]),
      // no source gives the roads: straight from the Gete at Tienen to the fortress
      'belgian-army-1914-antwerp': route('belgian-army-1914-antwerp',
        'The Belgian field army falls back from the Gete into Antwerp, 18 – 20 August 1914', 'belgian',
        [P.tienen, P.antwerp]),
      // over the Meuse at Visé, west by Tongeren, Sint-Truiden, Tienen and Leuven, the old road to Brussels;
      // only Aachen, the Meuse north of Liège and Brussels are the sources'
      'german-first-army-1914-brussels': route('german-first-army-1914-brussels',
        "Kluck's First Army crosses the Meuse north of Liège and enters Brussels, 20 August 1914", 'german',
        [P.aachen, [6.00, 50.745], [5.85, 50.735], P.vise, P.tongeren, P.sintTruiden, P.tienen, P.leuven, P.brussels]),
      // up the Meuse valley by Huy and Andenne to the forts of Namur; the way is inferred
      'german-second-army-1914-namur': route('german-second-army-1914-namur',
        "Bülow's Second Army moves up the Meuse and attacks Namur, 20 August 1914", 'german',
        [P.liege, [5.40, 50.58], P.huy, P.andenne, [4.95, 50.475]]),
    },
    markers: {
      liege: { lnglat: P.liege, icon: 'castle', color: 'belgian', label: 'Liège', rank: 3 },
      'fort-loncin': { lnglat: P.loncin, icon: 'castle', color: 'german', label: 'Fort Loncin', rank: 2,
        image: 'fort-loncin-ruins', note: 'Blows up; Leman is taken from its ruins, 15 August 1914' },
      'fort-hollogne': { lnglat: P.hollogne, icon: 'castle', color: 'german', label: 'Fort Hollogne', rank: 1,
        note: 'Gives up with Fort Flémalle, morning of 16 August 1914' },
      antwerp: { lnglat: P.antwerp, icon: 'castle', color: 'belgian', label: 'Antwerp', rank: 2,
        note: 'The Belgian field army enters it, 20 August 1914' },
      brussels: { lnglat: P.brussels, icon: 'landmark', color: 'belgian', label: 'Brussels', rank: 2 },
      namur: { lnglat: P.namur, icon: 'castle', color: 'belgian', label: 'Namur', rank: 2,
        note: 'The Germans drive in its outposts, 20 August 1914' },
    } },
  { dir: '030-mulhouse', id: 'mulhouse',
    title: 'Mulhouse', date: '7 – 26 August 1914', when: '1914-08-07',
    bbox: [6.6, 47.4, 7.8, 48.1], battle: 'mulhouse-1914',
    zones: ['germany-1914', 'occupied-1914-08-04', 'france-1914', 'belgium-1914', 'switzerland-1914'],
    routes: ['french-vii-corps-1914-mulhouse', 'german-1914-cernay', 'army-of-alsace-1914-mulhouse',
      'army-of-alsace-1914-altkirch'],
    routeFiles: {
      // east from Belfort by Dannemarie to Altkirch, then north-east up the Ill to Mulhouse
      'french-vii-corps-1914-mulhouse': route('french-vii-corps-1914-mulhouse',
        'The French VII Corps goes from Belfort by Altkirch to Mulhouse, 7 – 8 August 1914', 'french',
        [P.belfort, [7.00, 47.63], P.dannemarie, P.altkirch, [7.28, 47.69], P.mulhouse]),
      // from the counter-attack at Cernay south-east along the foot of the Vosges into the city
      'german-1914-cernay': route('german-1914-cernay',
        'The German XIV and XV Corps attack at Cernay and retake Mulhouse, 9 – 10 August 1914', 'german',
        [P.cernay, [7.24, 47.78], P.mulhouse]),
      // north-east from Belfort along the foot of the Vosges by Masevaux to Thann, then down the Thur and by Dornach
      'army-of-alsace-1914-mulhouse': route('army-of-alsace-1914-mulhouse',
        'The Army of Alsace takes Thann and Mulhouse again, 14 – 19 August 1914', 'french',
        [P.belfort, [6.92, 47.70], [6.99, 47.75], P.thann, [7.18, 47.78], [7.25, 47.765], P.dornach, P.mulhouse]),
      // back down the Ill the way the VII Corps came, beside its line
      'army-of-alsace-1914-altkirch': route('army-of-alsace-1914-altkirch',
        'The French give up Mulhouse for a line near Altkirch, 26 August 1914', 'french',
        [P.mulhouse, [7.28, 47.69], P.altkirch], { offset: 5 }),
    },
    markers: {
      mulhouse: { lnglat: P.mulhouse, icon: 'landmark', color: 'german', label: 'Mulhouse', rank: 2,
        note: 'Taken by the French on 8 and 19 August 1914, lost twice' },
      altkirch: { lnglat: P.altkirch, icon: 'flag', color: 'french', label: 'Altkirch', rank: 1,
        note: 'Taken by the VII Corps; the French line of 26 August 1914' },
      belfort: { lnglat: P.belfort, icon: 'castle', color: 'french', label: 'Belfort', rank: 1,
        note: 'Both French offensives set out from it, August 1914' },
      cernay: { lnglat: P.cernay, icon: 'flag', color: 'german', label: 'Cernay', rank: 1,
        note: 'The Germans counter-attack here, 9 August 1914' },
      thann: { lnglat: P.thann, icon: 'flag', color: 'french', label: 'Thann', rank: 2,
        note: 'Taken by the Army of Alsace, evening of 14 August 1914' },
    } },
  { dir: '040-sarrebourg-and-morhange', id: 'sarrebourg-and-morhange',
    title: 'Sarrebourg and Morhange', date: '14 – 25 August 1914', when: '1914-08-14',
    bbox: [5.2, 47.9, 7.4, 49.25], battle: 'sarrebourg-morhange-1914',
    zones: ['germany-1914', 'occupied-1914-08-20', 'france-1914-08-20', 'belgium-1914-08-20', 'switzerland-1914'],
    routes: ['french-first-army-1914-sarrebourg', 'french-second-army-1914-morhange', 'german-1914-charmes'],
    routeFiles: {
      // north-east from Lunéville up the Vezouze and over the frontier by Blâmont to Sarrebourg; the start is inferred
      'french-first-army-1914-sarrebourg': route('french-first-army-1914-sarrebourg',
        "Dubail's First Army advances from Lunéville towards Sarrebourg, 14 – 20 August 1914", 'french',
        [P.luneville, [6.70, 48.60], [6.85, 48.59], [6.97, 48.67], P.sarrebourg]),
      // north-east from Nancy over the Seille to Morhange; the roads are not given
      'french-second-army-1914-morhange': route('french-second-army-1914-morhange',
        "Castelnau's Second Army advances from Nancy towards Morhange, 14 – 20 August 1914", 'french',
        [P.nancy, [6.35, 48.77], [6.50, 48.85], P.morhange]),
      // south-west from Morhange by Lunéville towards the Trouée de Charmes, the arrow stopping short of Charmes, which held
      'german-1914-charmes': route('german-1914-charmes',
        'The German Sixth and Seventh Armies follow towards the Trouée de Charmes, 20 – 25 August 1914', 'german',
        [P.morhange, [6.58, 48.76], P.luneville, [6.42, 48.50], [6.36, 48.44]], { offset: 5 }),
    },
    markers: {
      sarrebourg: { lnglat: P.sarrebourg, icon: 'flag', color: 'german', label: 'Sarrebourg', rank: 2,
        note: 'The French First Army is beaten here, 20 August 1914' },
      morhange: { lnglat: P.morhange, icon: 'flag', color: 'german', label: 'Morhange', rank: 2,
        note: 'The French Second Army is struck here, 20 August 1914' },
      nancy: { lnglat: P.nancy, icon: 'landmark', color: 'french', label: 'Nancy', rank: 2,
        note: 'The German advance is stopped before it, 25 August 1914' },
      luneville: { lnglat: P.luneville, icon: 'flag', color: 'french', label: 'Lunéville', rank: 1,
        note: 'The French First Army stands before it, 20 August 1914' },
      metz: { lnglat: P.metz, icon: 'castle', color: 'german', label: 'Metz', rank: 1 },
      charmes: { lnglat: P.charmes, icon: 'shield', color: 'french', label: 'Charmes', rank: 1,
        note: 'The French armies hold the gap here, 25 August 1914' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/010-the-invasion/text.yaml`, 'utf8');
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
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

// A marker id is defined once in the story. A place that pages of different `when` show (liege, brussels, metz)
// has a label and no note, and goes into the story's shared/markers.yaml with the highest rank the plan gives it on
// any page; each page lists its id alone. Other sections may write that file too, so this script only appends
// an id the file does not hold yet, and leaves the rest of it as it stands.
const rankOf = {}, pagesOf = {};
for (const p of pages) for (const [id, m] of Object.entries(p.markers)) {
  rankOf[id] = Math.max(rankOf[id] || 0, m.rank || 0);
  pagesOf[id] = (pagesOf[id] || 0) + 1;
}
const shared = new Set(Object.keys(pagesOf).filter(id => pagesOf[id] > 1));
const SHARED = `${STORY}/shared/markers.yaml`;
let sharedText = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '# The markers that pages of more than one `when` show: a label and no note.\n';
for (const id of shared) {
  if (new RegExp(`^${id}:`, 'm').test(sharedText)) continue;
  const m = pages.find(p => p.markers[id]).markers[id];
  if (!sharedText.endsWith('\n')) sharedText += '\n';
  sharedText += `# from content/ww1-west-1914-1915/.plans/pages010.mjs\n` + yamlMarker(id, { ...m, note: undefined, rank: rankOf[id] || undefined });
}
fs.writeFileSync(SHARED, sharedText);

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Invasion"\n');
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
    HEAD + Object.entries(p.markers).filter(([id]) => !shared.has(id)).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 010: wrote', pages.length, 'pages');
