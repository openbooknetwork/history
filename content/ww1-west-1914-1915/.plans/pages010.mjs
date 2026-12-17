// Writes the page files, routes and markers of section 010, the-invasion. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/010-the-invasion/{pages,map}.yaml. Every route is a
// reconstruction: the sources give the stations and no road, and the comment over each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1914-1915';
const SEC = `${STORY}/pages/010-the-invasion`;
const HEAD = `# Written by ${STORY}/.plans/pages010.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places. The markers stand where the plan's map.yaml puts them. The stations that are no marker have the coordinates
// of their Wikipedia article, English or French, and Herstal, Lixhe and Halen those of OpenStreetMap or the plan.
const P = {
  vise: [5.696, 50.737], liege: [5.574, 50.645], metz: [6.176, 49.12], epinal: [6.45, 48.174], verdun: [5.385, 49.16],
  maubeuge: [3.973, 50.278], leHavre: [0.108, 49.494], barchon: [5.683, 50.67], fleron: [5.688, 50.615],
  loncin: [5.493, 50.674], hollogne: [5.47, 50.648], flemalle: [5.466, 50.611], mulhouse: [7.34, 47.749],
  altkirch: [7.24, 47.623], belfort: [6.863, 47.64], sarrebourg: [7.053, 48.735], morhange: [6.637, 48.922],
  nancy: [6.184, 48.692], haelen: [5.111, 50.948], tienen: [4.938, 50.807], aarschot: [4.837, 50.985],
  leuven: [4.701, 50.879], antwerp: [4.402, 51.22], brussels: [4.352, 50.847], namur: [4.867, 50.467],
  aachen: [6.084, 50.776], herve: [5.80, 50.633], lixhe: [5.68, 50.755], southampton: [-1.404, 50.903],
  esneux: [5.567, 50.533], hermee: [5.618, 50.708], herstal: [5.63, 50.665], retinne: [5.697, 50.63],
  queueDuBois: [5.67, 50.633], chartreuse: [5.599, 50.632], citadel: [5.578, 50.652], waremme: [5.256, 50.697],
  dannemarie: [7.12, 47.631], dornach: [7.309, 47.747], cirey: [6.95, 48.58], strasbourg: [7.746, 48.583],
  hardt: [7.454, 47.786], rixheim: [7.405, 47.749], hasselt: [5.338, 50.93], sintTruiden: [5.183, 50.80],
  diest: [5.05, 50.983], huy: [5.233, 50.517], thann: [7.105, 47.807], luneville: [6.502, 48.589],
  rozelieures: [6.435, 48.451],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// The markers of two pages of different dates: they stand in shared/markers.yaml, with a label and no note.
const SHARED = {
  'liege': { lnglat: P.liege, icon: 'castle', color: 'belgium', label: 'Liège', rank: 1 },
};

const pages = [
  { dir: '010-the-armies-deploy', id: 'the-armies-deploy',
    title: 'The Armies Take Their Places', date: '4 – 9 August 1914', when: '1914-08-04',
    bbox: [-1.6, 47.9, 8.0, 51.5],
    zones: ['germany-1914', 'france-1914', 'belgium-1914', 'britain-1914', 'neutral-1914'],
    routes: ['german-cavalry-1914-vise', 'bef-1914-crossing'],
    routeFiles: {
      // from Aachen south of the Dutch corner at Vaals to Herve, and north-west to Visé and the ford downstream
      'german-cavalry-1914-vise': route('German cavalry ride from Aachen to the Meuse at Visé, 4 August 1914', 'germany',
        [P.aachen, [5.99, 50.71], P.herve, P.vise, P.lixhe]),
      // down Southampton Water, out by Spithead east of the Isle of Wight, and straight over the Channel
      'bef-1914-crossing': route('The British Expeditionary Force sails from Southampton to Le Havre, from 9 August 1914', 'britain',
        [P.southampton, [-1.385, 50.875], [-1.32, 50.825], [-1.22, 50.785], [-1.08, 50.735], [-0.95, 50.64], [0.02, 49.51], P.leHavre]),
    },
    markers: {
      'vise': { lnglat: P.vise, icon: 'flag', color: 'belgium', label: 'Visé', rank: 2,
        note: 'German cavalry find the bridge destroyed, 4 August 1914' },
      'liege': null,    // in SHARED
      'metz': { lnglat: P.metz, icon: 'castle', color: 'germany', label: 'Metz',
        note: "The German armies' wheel is to turn on this fortress" },
      'epinal': { lnglat: P.epinal, icon: 'tent', color: 'france', label: 'Épinal',
        note: "Dubail's French First Army gathers here, August 1914" },
      'verdun-august-1914': { lnglat: P.verdun, icon: 'tent', color: 'france', label: 'Verdun',
        note: "Ruffey's French Third Army gathers here, August 1914" },
      'maubeuge': { lnglat: P.maubeuge, icon: 'tent', color: 'france', label: 'Maubeuge',
        note: 'The British army is to gather near here, August 1914' },
      'le-havre': { lnglat: P.leHavre, icon: 'anchor', color: 'france', label: 'Le Havre',
        note: 'A port where the British army is to land, August 1914' },
    } },
  { dir: '020-liege', id: 'liege',
    title: 'The Forts of Liège', date: '5 – 16 August 1914', when: '1914-08-05',
    bbox: [5.36, 50.52, 5.86, 50.77], battle: 'liege-1914',
    zones: ['germany-liege-1914', 'belgium-liege-1914', 'neutral-1914'],
    // the two columns thrown back on the 6th went at one time; the centre comes after them, in the citadel on the 7th
    routes: [['german-1914-liege-south', 'german-1914-liege-north'], 'german-1914-liege-centre', 'belgian-1914-third-division'],
    routeFiles: {
      // between the Ourthe and the Meuse into the woods east of Fort Boncelles, where the brigades were turned back
      'german-1914-liege-south': route('Two German brigades go from Esneux to the woods by Fort Boncelles, 5–6 August 1914', 'germany',
        [P.esneux, [5.556, 50.558], [5.55, 50.577]]),
      // west of the Meuse, through the gap between the forts Liers and Pontisse
      'german-1914-liege-north': route('A German brigade goes from Lixhe by Hermée to Herstal, 5–6 August 1914', 'germany',
        [P.lixhe, P.hermee, [5.612, 50.692], P.herstal]),
      // between the forts Évegnée and Fléron, and over the Meuse in the city to the citadel
      'german-1914-liege-centre': route('A German brigade breaks through from Herve to the citadel of Liège, 5–7 August 1914', 'germany',
        [P.herve, [5.735, 50.634], P.retinne, P.queueDuBois, P.chartreuse, [5.585, 50.64], P.citadel]),
      // out between the forts Loncin and Hollogne; the report gives the Geer and no village, and the line meets the
      // river outside the frame, by Waremme
      'belgian-1914-third-division': route('The Belgian 3rd Division leaves Liège for the west, 6 August 1914', 'belgium',
        [P.liege, [5.53, 50.653], [5.48, 50.661], [5.38, 50.678], P.waremme]),
    },
    markers: {
      'liege': null,    // in SHARED
      'fort-barchon': { lnglat: P.barchon, icon: 'shield', color: 'belgium', label: 'Fort Barchon',
        note: 'The first fort to fall, by 9 August 1914' },
      'fort-fleron': { lnglat: P.fleron, icon: 'shield', color: 'belgium', label: 'Fort Fléron',
        note: 'Gives up on the afternoon of 14 August 1914' },
      'fort-loncin': { lnglat: P.loncin, icon: 'flame', color: 'belgium', label: 'Fort Loncin', rank: 1,
        image: 'fort-loncin-ruins-1914', note: 'Its magazine blows up, 15 August 1914' },
      'fort-hollogne': { lnglat: P.hollogne, icon: 'shield', color: 'belgium', label: 'Fort Hollogne',
        note: 'One of the last two forts to give up, 16 August 1914' },
      'fort-flemalle': { lnglat: P.flemalle, icon: 'shield', color: 'belgium', label: 'Fort Flémalle',
        note: 'One of the last two forts to give up, 16 August 1914' },
    } },
  { dir: '030-mulhouse', id: 'mulhouse',
    title: 'Mulhouse, Twice Taken', date: '7 – 26 August 1914', when: '1914-08-07',
    bbox: [6.78, 47.52, 7.62, 47.9], battle: 'mulhouse-1914',
    zones: ['germany-liege-1914', 'france-1914', 'belgium-liege-1914', 'neutral-1914'],
    // in the order of their days
    routes: ['french-1914-mulhouse', 'german-1914-mulhouse', 'french-1914-army-of-alsace'],
    routeFiles: {
      // south of the second advance's line as far as Altkirch, so the two stand apart
      'french-1914-mulhouse': route('The French VII Corps goes from Belfort to Mulhouse, 7–8 August 1914', 'france',
        [P.belfort, [7.00, 47.595], [7.13, 47.595], P.altkirch, [7.30, 47.69], P.mulhouse]),
      // up the west bank of the Rhine to the Hardt forest, and into the town from the east
      'german-1914-mulhouse': route('German troops come from Strasbourg and retake Mulhouse, 9–10 August 1914', 'germany',
        [P.strasbourg, [7.62, 48.30], [7.52, 48.02], P.hardt, P.rixheim, P.mulhouse]),
      'french-1914-army-of-alsace': route('The French Army of Alsace goes from Belfort to Mulhouse, 14–19 August 1914', 'france',
        [P.belfort, P.dannemarie, [7.21, 47.70], P.dornach, P.mulhouse]),
    },
    markers: {
      'mulhouse': { lnglat: P.mulhouse, icon: 'flag', color: 'germany', label: 'Mulhouse', rank: 2,
        note: 'The French take it on 8 August 1914, and again that month' },
      'altkirch': { lnglat: P.altkirch, icon: 'flag', color: 'germany', label: 'Altkirch', rank: 1,
        note: 'The French take it on the way to Mulhouse, 7 August 1914' },
      'belfort': { lnglat: P.belfort, icon: 'castle', color: 'france', label: 'Belfort',
        note: 'Both French advances on Mulhouse start here, August 1914' },
      'thann': { lnglat: P.thann, icon: 'flag', color: 'germany', label: 'Thann',
        note: "Pau's men take it on the evening of 14 August 1914" },
    } },
  { dir: '040-brussels-falls', id: 'brussels-falls',
    title: 'Back to Antwerp', date: '12 – 20 August 1914', when: '1914-08-12',
    bbox: [4.1, 50.38, 5.75, 51.3],
    zones: ['germany-brussels-1914', 'belgium-brussels-1914', 'france-1914', 'neutral-1914'],
    // the three German marches of 17 to 20 August went at one time
    routes: ['german-cavalry-1914-haelen', 'belgian-1914-to-antwerp',
      ['german-1914-first-army-brussels', 'german-1914-reserve-corps-antwerp', 'german-1914-second-army-namur']],
    routeFiles: {
      'german-cavalry-1914-haelen': route('German cavalry ride from Hasselt to Halen, 12 August 1914', 'germany',
        [P.hasselt, [5.22, 50.945], P.haelen]),
      // through the middle of the front Neerijse, Leuven, Rotselaar, then by Mechelen to the city
      'belgian-1914-to-antwerp': route('The Belgian army falls back from the Gete to Antwerp, 18–20 August 1914', 'belgium',
        [P.tienen, P.leuven, [4.48, 51.028], P.antwerp], { offset: 4 }),
      // by Tongeren, south of the Dutch corner at Maastricht, to the towns Kluck and the Belgian report name
      'german-1914-first-army-brussels': route("Kluck's German First Army marches from Visé to Brussels, 17–20 August 1914", 'germany',
        [P.vise, [5.464, 50.775], P.sintTruiden, P.tienen, P.leuven, P.brussels]),
      // north-west past the Dutch corner to Hasselt, down the Demer, and short of the southern forts
      'german-1914-reserve-corps-antwerp': route('The German III Reserve Corps marches to watch Antwerp, 17–20 August 1914', 'germany',
        [P.vise, [5.56, 50.79], [5.50, 50.865], P.hasselt, P.diest, P.aarschot, [4.70, 51.012]]),
      // north of the Meuse to the outposts north-east of the ring
      'german-1914-second-army-namur': route("Bülow's German Second Army comes from Huy before Namur, 20 August 1914", 'germany',
        [P.huy, [5.12, 50.545], [4.985, 50.54]]),
    },
    markers: {
      'haelen': { lnglat: P.haelen, icon: 'shield', color: 'belgium', label: 'Halen',
        note: 'Belgian cavalry hold off the Germans here, 12 August 1914' },
      'tienen': { lnglat: P.tienen, icon: 'flag', color: 'germany', label: 'Tienen',
        note: 'Germans enter as Belgians leave the Gete, 18 August 1914' },
      'aarschot': { lnglat: P.aarschot, icon: 'skull', color: 'germany', label: 'Aarschot',
        note: 'German troops begin to kill civilians, 19 August 1914' },
      'louvain': { lnglat: P.leuven, icon: 'flag', color: 'germany', label: 'Leuven', rank: 1,
        note: 'The Germans enter, 19 August 1914' },
      'antwerp': { lnglat: P.antwerp, icon: 'castle', color: 'belgium', label: 'Antwerp',
        note: 'The Belgian army is inside the fortress, 20 August 1914' },
      'brussels': { lnglat: P.brussels, icon: 'flag', color: 'germany', label: 'Brussels', rank: 2,
        image: 'germans-enter-brussels-1914', note: "Kluck's German First Army enters, 20 August 1914" },
      'namur': { lnglat: P.namur, icon: 'castle', color: 'belgium', label: 'Namur',
        note: 'The Germans drive in its outposts, 20 August 1914' },
    } },
  { dir: '050-sarrebourg-and-morhange', id: 'sarrebourg-and-morhange',
    title: 'The French Attack in Lorraine', date: '14 – 26 August 1914', when: '1914-08-14',
    bbox: [5.95, 48.35, 7.5, 49.08], battle: 'sarrebourg-morhange-1914',
    // the state of 20 August, the day of the two battles
    zones: ['germany-brussels-1914', 'belgium-brussels-1914', 'france-1914', 'neutral-1914'],
    // the two French armies set out together on 14 August, and the Germans follow them back after the 20th
    routes: [['french-1914-first-army', 'french-1914-second-army'], 'german-1914-lorraine'],
    routeFiles: {
      // north-east from Épinal to Cirey, then north to Sarrebourg
      'french-1914-first-army': route('The French First Army advances from Épinal to Sarrebourg, August 1914', 'france',
        [P.epinal, [6.73, 48.42], P.cirey, P.sarrebourg]),
      // the straight way, over the Seille about halfway
      'french-1914-second-army': route('The French Second Army advances from Nancy to Morhange, August 1914', 'france',
        [P.nancy, [6.41, 48.807], P.morhange]),
      // straight from the battlefield to Rozelieures, stopping before the French line there
      'german-1914-lorraine': route('The Germans follow from Morhange towards the gap of Charmes, 20–26 August 1914', 'germany',
        [P.morhange, [6.53, 48.67], [6.449, 48.485]]),
    },
    markers: {
      'sarrebourg': { lnglat: P.sarrebourg, icon: 'flag', color: 'germany', label: 'Sarrebourg',
        note: 'The French leave it, 20 August 1914' },
      'morhange': { lnglat: P.morhange, icon: 'flag', color: 'germany', label: 'Morhange',
        note: 'The French Second Army is beaten here, 20 August 1914' },
      'nancy': { lnglat: P.nancy, icon: 'shield', color: 'france', label: 'Nancy',
        note: 'The French stand again east of the city, August 1914' },
      'luneville': { lnglat: P.luneville, icon: 'flag', color: 'germany', label: 'Lunéville',
        note: 'The Germans enter on 23 August 1914' },
      'rozelieures': { lnglat: P.rozelieures, icon: 'shield', color: 'france', label: 'Rozelieures',
        note: 'The Germans take it and leave it, 25 August 1914' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/010-the-invasion/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (at < 0 || !m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

// shared/markers.yaml belongs to every section: only this section's entries are written, and the others stay.
const sharedFile = `${STORY}/shared/markers.yaml`;
let shared = fs.existsSync(sharedFile) ? fs.readFileSync(sharedFile, 'utf8') : '# Markers that pages of different dates show: a label and no note.\n';
for (const [id, m] of Object.entries(SHARED)) {
  const old = new RegExp(`^${id}:\\n(?:[ ]+.*\\n)*`, 'm');
  shared = old.test(shared) ? shared.replace(old, () => yamlMarker(id, m)) : shared.replace(/\n*$/, '\n') + yamlMarker(id, m);
}
fs.writeFileSync(sharedFile, shared);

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
    HEAD + Object.entries(p.markers).filter(([, m]) => m).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 010: wrote', pages.length, 'pages');
