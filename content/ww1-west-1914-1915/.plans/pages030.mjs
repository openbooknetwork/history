// Writes the page files, routes and markers of section 030, the-great-retreat. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/030-the-great-retreat/{pages,map}.yaml, whose `passage` and `why`
// give what each route rests on. The stations are the plan's; the points between them, inferred, follow the road.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1914-1915';
const SEC = `${STORY}/pages/030-the-great-retreat`;
const HEAD = `# Written by ${STORY}/.plans/pages030.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

const P = {
  feignies: [3.915, 50.298], laLongueville: [3.855, 50.290], pontSurSambre: [3.846, 50.222], noyelles: [3.836, 50.138],
  maroilles: [3.761, 50.135], landrecies: [3.691, 50.126], elouges: [3.75, 50.405], saintWaast: [3.755, 50.303],
  bavay: [3.793, 50.298], montay: [3.550, 50.116], leCateau: [3.543, 50.104], charleroi: [4.444, 50.411],
  beaumont: [4.238, 50.236], solreLeChateau: [4.09, 50.173], avesnes: [3.93, 50.122], wargnies: [3.656, 50.305],
  solesmes: [3.498, 50.185], amiens: [2.30, 49.894], antwerp: [4.402, 51.220], mechelen: [4.48, 51.028],
  hofstade: [4.497, 50.988], zemst: [4.462, 50.983], weerde: [4.478, 50.973], eppegem: [4.457, 50.960],
  leuven: [4.700, 50.879], namur: [4.867, 50.464], givry: [4.03, 50.378], maubeuge: [3.973, 50.278],
  denain: [3.394, 50.329], cambrai: [3.235, 50.176], etreux: [3.656, 49.998], guise: [3.628, 49.901],
  bellicourt: [3.236, 49.960], vermand: [3.150, 49.876], ham: [3.073, 49.748], origny: [3.497, 49.838],
  saintQuentin: [3.288, 49.848], sains: [3.710, 49.823], audigny: [3.657, 49.867], marle: [3.771, 49.738],
  laon: [3.622, 49.564], laFere: [3.366, 49.663], peronne: [2.935, 49.932], roye: [2.791, 49.700],
  noyon: [3.0, 49.581], attichy: [3.053, 49.407], villersCotterets: [3.090, 49.254], chateauThierry: [3.403, 49.046],
  royeSurMatz: [2.764, 49.617], compiegne: [2.826, 49.418], gilocourt: [2.873, 49.293], crepy: [2.888, 49.236],
  villersBretonneux: [2.517, 49.868], tricot: [2.586, 49.562], verberie: [2.731, 49.310], senlis: [2.586, 49.207],
  nery: [2.781, 49.284], meaux: [2.879, 48.960], fismes: [3.680, 49.308], dormans: [3.638, 49.074],
  paris: [2.352, 48.857], bordeaux: [-0.579, 44.838], clermont: [2.412, 49.379], creil: [2.475, 49.260],
  dammartin: [2.681, 49.054], montmirail: [3.539, 48.872], chantilly: [2.471, 49.194], sezanne: [3.723, 48.721],
};

// A route: its legend name, family, points, and `offset` where it would lie on another line of its page.
const r = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });
// A marker: place, icon, family, label, note.
const m = (lnglat, icon, color, label, note, extra = {}) => ({ lnglat, icon, color, label, note, ...extra });

// `routes` lists the columns that marched at the same time in a list of their own.
const pages = [
  { dir: '010-the-retreat-from-mons', id: 'the-retreat-from-mons', title: 'The Retreat from Mons',
    date: '24 – 25 August 1914', when: '1914-08-24', bbox: [2.1, 49.75, 4.7, 50.6],
    routes: [['bef-i-corps-1914-landrecies', 'bef-ii-corps-1914-le-cateau'], 'french-fifth-army-1914-retreat',
      'german-first-army-1914-solesmes'],
    routeFiles: {
      // east of the Forest of Mormal, by the 2nd Division's road
      'bef-i-corps-1914-landrecies': r('The British I Corps retreats east of the Forest of Mormal to Landrecies', 'britain',
        [P.feignies, P.laLongueville, P.pontSurSambre, P.noyelles, P.maroilles, P.landrecies]),
      // west of the forest, down the straight Roman road from Bavay
      'bef-ii-corps-1914-le-cateau': r('The British II Corps retreats west of the Forest of Mormal to Le Cateau', 'britain',
        [P.elouges, P.saintWaast, P.bavay, P.montay, P.leCateau]),
      // the western end of the army's front, its left about Solre-le-Château
      'french-fifth-army-1914-retreat': r('The French Fifth Army falls back from Charleroi over the frontier', 'france',
        [P.charleroi, P.beaumont, P.solreLeChateau, P.avesnes]),
      'german-first-army-1914-solesmes': r('The German First Army follows the British to Solesmes', 'germany',
        [P.elouges, P.wargnies, P.solesmes]),
    },
    markers: {
      elouges: m(P.elouges, 'swords', 'britain', 'Élouges', 'A British flank guard holds a German corps, 24 August 1914'),
      bavay: m(P.bavay, 'tent', 'britain', 'Bavay', "The British army's line for the night of 24 August 1914"),
      landrecies: m(P.landrecies, 'swords', 'britain', 'Landrecies', 'British Guards fight off an attack, night of 25 August 1914'),
      amiens: m(P.amiens, 'flag', 'france', 'Amiens', 'The new French Sixth Army is to gather near by, August 1914'),
    } },
  { dir: '020-behind-the-german-right', id: 'behind-the-german-right', title: 'Behind the German Right',
    date: '24 – 26 August 1914', when: '1914-08-24', bbox: [3.5, 50.1, 5.2, 51.35], battle: 'maubeuge-1914',
    routes: [['belgian-sortie-1914-centre', 'belgian-sortie-1914-right'], 'german-siege-corps-1914-maubeuge'],
    routeFiles: {
      'belgian-sortie-1914-centre': r('The Belgian army comes out of Antwerp to Hofstade, 25 August 1914', 'belgium',
        [P.antwerp, P.mechelen, P.hofstade]),
      // one line through the three villages for the two divisions between the canal and the Senne
      'belgian-sortie-1914-right': r('Belgian divisions take Zemst, Weerde and Eppegem, 25 August 1914', 'belgium',
        [P.mechelen, P.zemst, P.weerde, P.eppegem]),
      // only the ends are given: up the Sambre valley, past Charleroi on the north, to Givry. It stops outside the
      // forts, which the Germans broke into only in September
      'german-siege-corps-1914-maubeuge': r('German troops and siege guns come from Namur before Maubeuge', 'germany',
        [P.namur, [4.60, 50.455], [4.40, 50.435], [4.17, 50.405], P.givry, [4.01, 50.345]]),
    },
    markers: {
      'maubeuge-forts': m(P.maubeuge, 'castle', 'france', 'Maubeuge', 'A ring of forts, besieged until 7 September 1914', { rank: 0 }),
      'antwerp-watched': m(P.antwerp, 'shield', 'belgium', 'Antwerp', 'Two German corps watch the Belgian army here, August 1914'),
      mechelen: m(P.mechelen, 'swords', 'belgium', 'Mechelen', 'The Belgian sortie goes south past here, 25 August 1914'),
      'louvain-library': m(P.leuven, 'flame', 'germany', 'Leuven', 'German troops begin to sack the town, 25 August 1914'),
    } },
  { dir: '030-le-cateau', id: 'le-cateau', title: 'Le Cateau',
    date: '26 – 27 August 1914', when: '1914-08-26', bbox: [2.95, 49.75, 3.95, 50.4], battle: 'le-cateau-1914',
    routes: [['german-iv-corps-1914-le-cateau', 'german-ii-corps-1914-cambrai'],
      ['bef-i-corps-1914-etreux', 'bef-ii-corps-1914-retreat']],
    routeFiles: {
      'german-iv-corps-1914-le-cateau': r('The German IV Corps attacks the British at Le Cateau, 26 August 1914', 'germany',
        [P.solesmes, P.leCateau]),
      'german-ii-corps-1914-cambrai': r('The German II Corps swings west to Cambrai, 25 – 26 August 1914', 'germany',
        [P.denain, P.cambrai]),
      'bef-i-corps-1914-etreux': r('The British I Corps goes on by Étreux to Guise, 26 – 27 August 1914', 'britain',
        [P.landrecies, P.etreux, P.guise]),
      // south-west across the old Roman road at Bellicourt, by the 3rd Division's road
      'bef-ii-corps-1914-retreat': r('The British II Corps gets away from Le Cateau to Ham, 26 – 27 August 1914', 'britain',
        [P.leCateau, [3.42, 50.045], [3.31, 49.995], P.bellicourt, P.vermand, P.ham]),
    },
    markers: {
      'le-cateau': m(P.leCateau, 'flag', 'britain', 'Le Cateau', 'The right of the British line, 26 August 1914', { rank: 0 }),
      etreux: m(P.etreux, 'swords', 'britain', 'Étreux', 'The Munsters are cut off here, 27 August 1914'),
      cambrai: m(P.cambrai, 'shield', 'france', 'Cambrai', 'French troops hold a German corps, 26 August 1914'),
    } },
  { dir: '040-guise', id: 'guise', title: 'Guise',
    date: '29 – 30 August 1914', when: '1914-08-29', bbox: [2.95, 49.45, 4.15, 50.05], battle: 'guise-1914',
    routes: [['french-fifth-army-1914-st-quentin', 'french-fifth-army-1914-guise'], 'french-fifth-army-1914-laon',
      'german-second-army-1914-guise'],
    routeFiles: {
      // it stops short of the town, which the French did not enter
      'french-fifth-army-1914-st-quentin': r('The French Fifth Army attacks towards Saint-Quentin, 29 August 1914', 'france',
        [P.origny, [3.40, 49.843], [3.335, 49.845]]),
      // it ends on the south bank of the Oise
      'french-fifth-army-1914-guise': r('The French Fifth Army turns on the Germans at Guise, 29 August 1914', 'france',
        [P.sains, P.audigny, [3.631, 49.896]], { offset: 4 }),
      // east of the way up, so that the two lines stand apart
      'french-fifth-army-1914-laon': r('The French Fifth Army falls back to Laon, 30 – 31 August 1914', 'france',
        [P.guise, [3.71, 49.872], [3.775, 49.82], P.marle, P.laon]),
      'german-second-army-1914-guise': r('The German Second Army crosses the Oise at Guise, 28 – 29 August 1914', 'germany',
        [P.etreux, P.guise, P.audigny], { offset: 4 }),
    },
    markers: {
      guise: m(P.guise, 'flag', 'germany', 'Guise', 'Two German corps cross the Oise, 28 – 29 August 1914'),
      'st-quentin': m(P.saintQuentin, 'flag', 'germany', 'Saint-Quentin', 'The first goal of the French attack, 29 August 1914'),
      laon: m(P.laon, 'flag', 'france', 'Laon', 'The French Fifth Army stands round it by 31 August 1914'),
      'la-fere': m(P.laFere, 'castle', 'france', 'La Fère', 'An old fortress, left empty by 1 September 1914'),
    } },
  { dir: '050-kluck-wheels-inward', id: 'kluck-wheels-inward', title: 'Kluck Turns East of Paris',
    date: '31 August – 3 September 1914', when: '1914-08-31', bbox: [2.15, 48.8, 3.8, 50.0],
    routes: [['kluck-left-1914-marne', 'kluck-centre-1914-crepy', 'kluck-right-1914-senlis'], 'bef-1914-to-the-marne',
      'french-fifth-army-1914-marne'],
    routeFiles: {
      'kluck-left-1914-marne': r('The left of the German First Army marches to the Marne at Château-Thierry', 'germany',
        [P.peronne, P.roye, P.noyon, P.attichy, P.villersCotterets, [3.263, 49.17], P.chateauThierry]),
      'kluck-centre-1914-crepy': r('The centre of the German First Army crosses the Oise at Compiègne', 'germany',
        [P.royeSurMatz, P.compiegne, P.gilocourt, P.crepy]),
      'kluck-right-1914-senlis': r('The right of the German First Army marches by Verberie to Senlis', 'germany',
        [P.villersBretonneux, P.tricot, P.verberie, P.senlis]),
      // offset to the west, as the German centre comes down the same road
      'bef-1914-to-the-marne': r('The British army retreats over the Marne at Meaux', 'britain',
        [P.compiegne, P.crepy, [2.90, 49.10], P.meaux], { offset: 5 }),
      'french-fifth-army-1914-marne': r('The French Fifth Army retreats over the Marne at Dormans', 'france',
        [P.laon, P.fismes, P.dormans]),
    },
    markers: {
      compiegne: m(P.compiegne, 'flag', 'germany', 'Compiègne', "Kluck's army turns in over the Oise, from 31 August 1914"),
      nery: m(P.nery, 'swords', 'britain', 'Néry', 'British cavalry are surprised at dawn, 1 September 1914'),
      'crepy-en-valois': m(P.crepy, 'shield', 'britain', 'Crépy-en-Valois', 'A British rear guard fights here, 1 September 1914'),
      senlis: m(P.senlis, 'flame', 'germany', 'Senlis', 'The Germans burn and kill in the town, 2 September 1914'),
      'chateau-thierry': m(P.chateauThierry, 'flag', 'germany', 'Château-Thierry', "Kluck's first troops cross the Marne, early September 1914"),
      'paris-passed': m(P.paris, 'landmark', 'france', 'Paris', "Kluck's army passes it on the east, September 1914"),
    } },
  { dir: '060-paris-prepares', id: 'paris-prepares', title: 'Paris Prepares',
    date: '2 – 4 September 1914', when: '1914-09-02', bbox: [-1.2, 44.6, 4.3, 49.6],
    routes: [['french-government-1914-bordeaux', 'french-sixth-army-1914-paris'], 'german-first-army-1914-montmirail'],
    routeFiles: {
      // no source gives the way: a plain line between the two cities, bent at its end to keep off the Garonne
      'french-government-1914-bordeaux': r('The French government leaves Paris for Bordeaux, 2 September 1914', 'france',
        [P.paris, [-0.47, 44.90], P.bordeaux]),
      'french-sixth-army-1914-paris': r('The French Sixth Army falls back towards Paris, 2 – 3 September 1914', 'france',
        [P.clermont, P.creil, P.dammartin]),
      'german-first-army-1914-montmirail': r('The German First Army goes on over the Marne to Montmirail', 'germany',
        [P.chateauThierry, P.montmirail]),
    },
    markers: {
      paris: m(P.paris, 'shield', 'france', 'Paris', 'Gallieni is to defend the city to the end, September 1914', { rank: 1 }),
      bordeaux: m(P.bordeaux, 'landmark', 'france', 'Bordeaux', 'The government leaves Paris for here, 2 September 1914'),
      chantilly: m(P.chantilly, 'flag', 'germany', 'Chantilly', 'German detachments arrive, 3 September 1914'),
      sezanne: m(P.sezanne, 'flag', 'france', 'Sézanne', 'The French are to attack north from here, 6 September 1914'),
    } },
];

const ZONES = { // the German and the French stage of each page; Belgium, Britain and the neutrals stay the same
  'the-retreat-from-mons': 'retreat', 'behind-the-german-right': 'retreat', 'le-cateau': 'le-cateau', guise: 'guise',
  'kluck-wheels-inward': 'paris', 'paris-prepares': 'paris',
};

// The sources of each page, and the image of each marker, are the plan's (text.yaml).
const plan = fs.readFileSync(`${STORY}/.plan/030-the-great-retreat/text.yaml`, 'utf8');
const block = id => {
  const rest = plan.slice(plan.indexOf(`\n  ${id}:\n`) + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  return next < 0 ? rest : rest.slice(0, next + 2);
};
const planSources = id => {
  const s = block(id).match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!s) throw new Error('no sources for ' + id);
  return s[1].trimEnd().split('\n').map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};
const planImages = id => Object.fromEntries([...block(id).matchAll(/name: ([\w-]+),.*"on": marker ([\w-]+)/g)].map(x => [x[2], x[1]]));

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Great Retreat"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir), images = planImages(p.id), stage = ZONES[p.id];
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: ${list(p.bbox)}\n` +
    `zones: [germany-${stage}-1914, france-${stage}-1914, belgium-antwerp-1914, britain-1914, neutral-1914]\n` +
    `routes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + Object.entries(p.markers).map(([id, k]) => {
    if ([...k.note].length > 60) throw new Error(`${id}: note of ${[...k.note].length}`);
    return `${id}:\n  lnglat: ${list(k.lnglat)}\n  icon: ${k.icon}\n  color: ${k.color}\n` +
      (images[id] ? `  image: ${images[id]}\n` : '') + `  label: ${q(k.label)}\n  note: ${q(k.note)}\n` +
      (k.rank === undefined ? '' : `  rank: ${k.rank}\n`);
  }).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 030: wrote', pages.length, 'pages');
