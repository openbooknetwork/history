// Writes the page files, routes and markers of section 030, the-great-retreat. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/030-the-great-retreat/{pages,map}.yaml; the sources of each
// page are text.yaml's. No battle of the section has phase pages, so the pages take the numbers 010 to 060.
// The places stand by the coordinates of their articles. The comment over each route says what the line follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1914-1915';
const SEC = `${STORY}/pages/030-the-great-retreat`;
const HEAD = '# Written by content/ww1-west-1914-1915/.plans/pages030.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

const P = {
  bavay: [3.7936, 50.2983], laLongueville: [3.8650, 50.2900], maroilles: [3.7614, 50.1361],
  landrecies: [3.6917, 50.1250], leCateau: [3.5428, 50.1036], mormal: [3.7400, 50.2050],
  avesnes: [3.9275, 50.1233], romery: [3.7400, 49.8950], amiens: [2.2958, 49.8942],
  leuven: [4.7016, 50.8786], mechelen: [4.4777, 51.0257], hofstade: [4.4986, 50.9867],
  antwerp: [4.4025, 51.2194], leveau: [3.9050, 50.2990], aachen: [6.0839, 50.7753],
  namur: [4.8667, 50.4669], liege: [5.5797, 50.6326],
  caudry: [3.4125, 50.1253], inchy: [3.4650, 50.1200], stQuentin: [3.2876, 49.8465],
  guise: [3.6278, 49.8997], marle: [3.7714, 49.7397], laFere: [3.3653, 49.6631],
  noyon: [2.9994, 49.5814], compiegne: [2.8261, 49.4179], nery: [2.7764, 49.2803],
  villersCotterets: [3.0903, 49.2533], chateauThierry: [3.4031, 49.0464], laFerte: [3.1269, 48.9497],
  paris: [2.3522, 48.8566], bordeaux: [-0.5792, 44.8378], melun: [2.6556, 48.5394],
  barSurAube: [4.7058, 48.2336],
  // a river: on its lower course above Lizy, near the Marne (map.yaml, a reconstruction)
  ourcq: [3.0400, 49.0500],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-the-retreat-from-the-sambre', id: 'the-retreat-from-the-sambre',
    title: 'The Retreat Begins', date: '24 – 25 August 1914', when: '1914-08-24',
    bbox: [2.0, 49.6, 4.6, 50.6],
    zones: ['occupied-1914-08-26', 'france-1914-08-26', 'belgium-1914-08-26', 'germany-1914-08-26', 'netherlands-1914', 'great-britain-1914'],
    routes: [['bef-ii-corps-1914-08-25', 'bef-i-corps-1914-08-25'], 'fifth-army-1914-08-24'],
    routeFiles: {
      // a reconstruction: from Bavay south-west by the Roman road along the forest's western edge, by Englefontaine,
      // to Le Cateau (Edmonds, chapter V)
      'bef-ii-corps-1914-08-25': route("The BEF's II Corps marches west of the Forest of Mormal to Le Cateau, 25 August 1914", 'british',
        [P.bavay, [3.745, 50.262], [3.700, 50.230], [3.645, 50.190], [3.600, 50.150], P.leCateau]),
      // a reconstruction: from La Longueville south by the roads near the Sambre, east of the forest, to Maroilles
      // and Landrecies (Edmonds, chapters V and VI)
      'bef-i-corps-1914-08-25': route("The BEF's I Corps marches east of the Forest of Mormal to Landrecies, 25 August 1914", 'british',
        [P.laLongueville, [3.850, 50.240], [3.830, 50.185], P.maroilles, P.landrecies]),
      // the corps of the Fifth Army that retired by Avesnes and crossed the Oise at Romery (Edmonds, chapter X,
      // note II); the line between the two places is drawn by La Capelle
      'fifth-army-1914-08-24': route('A corps of the French Fifth Army falls back by Avesnes over the Oise, 24 – 27 August 1914', 'french',
        [P.avesnes, [3.890, 50.040], [3.840, 49.960], P.romery]),
    },
    markers: {
      'forest-of-mormal': { lnglat: P.mormal, icon: 'trees', color: 'british', label: 'Forest of Mormal', image: 'forest-of-mormal-1914',
        note: 'The forest parts the two British corps, 25 Aug 1914' },
      'landrecies': { lnglat: P.landrecies, icon: 'shield', color: 'british', label: 'Landrecies',
        note: 'I Corps beats off a night attack, 25 Aug 1914' },
      'le-cateau-halt': { lnglat: P.leCateau, icon: 'flag', color: 'british', label: 'Le Cateau',
        note: 'French orders the BEF back to here, 24 Aug 1914' },
      'avesnes': { lnglat: P.avesnes, icon: 'flag', color: 'french', label: 'Avesnes',
        note: 'The Fifth Army falls back south-west, 24 Aug 1914' },
      'amiens': { lnglat: P.amiens, icon: 'users', color: 'french', label: 'Amiens',
        note: 'Joffre gathers a new army near here, 25 Aug 1914' },
    } },
  { dir: '020-behind-the-german-right', id: 'behind-the-german-right',
    title: 'Leuven and the Rear of the German Right', date: '25 August – 7 September 1914', when: '1914-08-25',
    bbox: [3.3, 49.9, 6.4, 51.45], battle: 'maubeuge-1914',
    zones: ['occupied-1914-08-26', 'france-1914-08-26', 'belgium-1914-08-26', 'germany-1914-08-26', 'netherlands-1914'],
    routes: ['belgian-sortie-1914-08-25', 'german-corps-east-1914-08'],
    routeFiles: {
      // south from Mechelen to Hofstade, the village the 6th Division took (the Belgian report; Edmonds)
      'belgian-sortie-1914-08-25': route('The Belgian army sorties from Antwerp south of Mechelen, 25 August 1914', 'belgian',
        [P.mechelen, [4.485, 51.005], P.hofstade]),
      // from Namur to Aachen, the two places Edmonds names; the line goes by Liège, down the Meuse and east
      'german-corps-east-1914-08': route('Two German corps go back from Namur to Aachen for the East, end of August 1914', 'german',
        [P.namur, [5.100, 50.520], [5.350, 50.570], P.liege, [5.800, 50.680], P.aachen]),
    },
    markers: {
      'leuven-library': { lnglat: P.leuven, icon: 'flame', color: 'german', label: 'Leuven', image: 'leuven-library-ruins',
        note: 'Town and university library burned, from 25 Aug 1914' },
      'mechelen': { lnglat: P.mechelen, icon: 'flag', color: 'belgian', label: 'Mechelen',
        note: 'The Belgian army sorties south from here, 25 Aug 1914' },
      'hofstade': { lnglat: P.hofstade, icon: 'shield', color: 'belgian', label: 'Hofstade',
        note: 'Taken by the Belgian 6th Division, 25 Aug 1914' },
      'antwerp-1914-08': { lnglat: P.antwerp, icon: 'castle', color: 'belgian', label: 'Antwerp',
        note: 'Two German reserve corps watch the fortress, Aug 1914' },
      'fort-de-leveau': { lnglat: P.leveau, icon: 'castle', color: 'french', label: 'Fort de Leveau',
        note: 'Shelled out on the last day, 7 Sep 1914' },
      'aachen-1914-08': { lnglat: P.aachen, icon: 'train-front', color: 'german', label: 'Aachen',
        note: 'Two corps entrain here for the East, end of Aug 1914' },
    } },
  { dir: '030-le-cateau', id: 'le-cateau',
    title: 'Le Cateau', date: '26 August 1914', when: '1914-08-26',
    bbox: [3.05, 49.75, 3.85, 50.25], battle: 'le-cateau-1914',
    zones: ['occupied-1914-08-26', 'france-1914-08-26'],
    routes: ['bef-ii-corps-1914-08-26'],
    routeFiles: {
      // from Le Cateau south-west by the roads by Busigny and Bohain to St Quentin, the two places of Edmonds
      'bef-ii-corps-1914-08-26': route("The BEF's II Corps falls back from Le Cateau to Saint-Quentin, 26 – 27 August 1914", 'british',
        [P.leCateau, [3.480, 50.040], [3.420, 49.975], [3.350, 49.905], P.stQuentin]),
    },
    markers: {
      'le-cateau': { lnglat: P.leCateau, icon: 'flag', color: 'british', label: 'Le Cateau' },
      'caudry': { lnglat: P.caudry, icon: 'shield', color: 'british', label: 'Caudry',
        note: 'The 3rd Division holds the centre, 26 Aug 1914' },
      'inchy': { lnglat: P.inchy, icon: 'shield', color: 'british', label: 'Inchy',
        note: "The 5th Division's line runs from here east, 26 Aug 1914" },
      'st-quentin-retreat': { lnglat: P.stQuentin, icon: 'flag', color: 'british', label: 'Saint-Quentin',
        note: 'II Corps marches in after the battle, 27 Aug 1914' },
    } },
  { dir: '040-guise', id: 'guise',
    title: 'Guise', date: '29 – 30 August 1914', when: '1914-08-29',
    bbox: [3.05, 49.55, 4.0, 50.05], battle: 'guise-1914',
    zones: ['occupied-1914-08-26', 'france-1914-08-26'],
    routes: [],
    routeFiles: {},
    markers: {
      'guise': { lnglat: P.guise, icon: 'flag', color: 'french', label: 'Guise' },
      'st-quentin': { lnglat: P.stQuentin, icon: 'shield', color: 'french', label: 'Saint-Quentin',
        note: "The French XVIII Corps' attack fails here, 29 Aug 1914" },
      'marle': { lnglat: P.marle, icon: 'scroll-text', color: 'french', label: 'Marle',
        note: 'Joffre gives Lanrezac a written order, 28 Aug 1914' },
      'la-fere': { lnglat: P.laFere, icon: 'flag', color: 'french', label: 'La Fère',
        note: "The Fifth Army's line of retreat, Aug 1914" },
    } },
  { dir: '050-the-inward-wheel', id: 'the-inward-wheel',
    title: 'Kluck Turns East of Paris', date: '31 August – 3 September 1914', when: '1914-08-31',
    bbox: [2.1, 48.7, 3.7, 49.7],
    zones: ['occupied-1914-09-05', 'france-1914-09-05'],
    routes: ['first-army-1914-08-31', 'first-army-iv-corps-1914-09-03'],
    routeFiles: {
      // a reconstruction: the places of Kluck's orders in their order, the Oise crossings by Noyon and Compiègne,
      // Villers-Cotterêts and the IX Corps' crossing of the Marne at Château-Thierry; the army's march, not one road
      'first-army-1914-08-31': route("Kluck's First Army wheels inward over the Oise to the Marne, 31 August – 3 September 1914", 'german',
        [P.noyon, [2.930, 49.500], P.compiegne, [2.960, 49.330], P.villersCotterets, [3.250, 49.150], P.chateauThierry]),
      // a reconstruction: from the Oise crossing at Compiègne south-east by Crépy-en-Valois to La Ferté-sous-Jouarre,
      // where the IV Corps was ordered over the Marne; only the end is Kluck's
      'first-army-iv-corps-1914-09-03': route("The First Army's IV Corps marches on La Ferté-sous-Jouarre, 1 – 3 September 1914", 'german',
        [P.compiegne, [2.880, 49.320], [2.890, 49.235], [2.980, 49.120], [3.060, 49.020], P.laFerte], { offset: 4 }),
    },
    markers: {
      'noyon-1914-08': { lnglat: P.noyon, icon: 'flag', color: 'german', label: 'Noyon',
        note: 'The First Army crosses the Oise, 31 Aug 1914' },
      'compiegne': { lnglat: P.compiegne, icon: 'flag', color: 'german', label: 'Compiègne',
        note: 'The First Army crosses the Oise, 31 Aug 1914' },
      'nery': { lnglat: P.nery, icon: 'shield', color: 'british', label: 'Néry', image: 'nery-l-battery',
        note: 'German cavalry beaten off at dawn, 1 Sep 1914' },
      'villers-cotterets': { lnglat: P.villersCotterets, icon: 'shield', color: 'british', label: 'Villers-Cotterêts',
        note: "The 4th Guards Brigade's rearguard fight, 1 Sep 1914" },
      'chateau-thierry': { lnglat: P.chateauThierry, icon: 'flag', color: 'german', label: 'Château-Thierry',
        note: 'The IX Corps fights its way over the Marne, 2–3 Sep 1914' },
      'la-ferte-sous-jouarre': { lnglat: P.laFerte, icon: 'flag', color: 'german', label: 'La Ferté-sous-Jouarre',
        note: 'The IV Corps ordered over the Marne, 3 Sep 1914' },
      'paris-inward-wheel': { lnglat: P.paris, icon: 'landmark', color: 'french', label: 'Paris',
        note: 'Kluck passes east of the city, 3 Sep 1914' },
    } },
  { dir: '060-paris', id: 'paris',
    title: 'Paris Holds', date: '2 – 4 September 1914', when: '1914-09-02',
    bbox: [-1.2, 44.4, 5.3, 49.5],
    zones: ['occupied-1914-09-05', 'france-1914-09-05', 'belgium-1914-09-05', 'germany-1914-08-26', 'alsace-french-1914', 'switzerland-1914', 'great-britain-1914'],
    routes: ['french-government-1914-09-02'],
    routeFiles: {
      // the two cities, Edmonds' and Kluck's; the line between them is drawn by Orléans, Tours, Poitiers and
      // Angoulême, the road and railway south-west
      'french-government-1914-09-02': route('The French government leaves Paris for Bordeaux, 2 September 1914', 'french',
        [P.paris, [1.909, 47.902], [0.689, 47.394], [0.340, 46.580], [0.156, 45.648], P.bordeaux]),
    },
    markers: {
      'paris-holds': { lnglat: P.paris, icon: 'landmark', color: 'french', label: 'Paris',
        note: 'Gallieni holds the city with the Sixth Army, Sep 1914' },
      'bordeaux': { lnglat: P.bordeaux, icon: 'building-2', color: 'french', label: 'Bordeaux', image: 'bordeaux-government-1914',
        note: 'The French government moves here, 2 Sep 1914' },
      'melun': { lnglat: P.melun, icon: 'handshake', color: 'french', label: 'Melun',
        note: 'Gallieni and Maunoury meet the British, 4 Sep 1914' },
      'bar-sur-aube': { lnglat: P.barSurAube, icon: 'scroll-text', color: 'french', label: 'Bar-sur-Aube',
        note: 'Joffre orders the attack for the 6th, 4 Sep 1914' },
      'ourcq': { lnglat: P.ourcq, icon: 'waves', color: 'french', label: 'Ourcq',
        note: 'The Sixth Army is sent east towards the river, Sep 1914' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/030-the-great-retreat/text.yaml`, 'utf8');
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

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Great Retreat"\n');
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
  const routes = Object.entries(p.routeFiles);
  if (routes.length) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    for (const [id, f] of routes) fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 030: wrote', pages.length, 'pages');
