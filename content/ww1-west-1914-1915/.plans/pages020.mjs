// Writes the page files, routes and markers of section 020, the-frontiers. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/020-the-frontiers/{pages,map}.yaml. The stations of each route
// are the plan's. The points between two stations are no source's: they follow the lie of the land, and the comment
// over each route says how.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1914-1915';
const SEC = `${STORY}/pages/020-the-frontiers`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const ZONES = ['germany-frontiers-1914', 'france-1914', 'belgium-frontiers-1914', 'britain-1914', 'neutral-1914'];

// Places: the plan's coordinates for its markers, and OpenStreetMap's village and fort points for the rest.
const P = {
  namur: [4.867, 50.464], cognelee: [4.8887, 50.5246], marchovelette: [4.9372, 50.5062], maizeret: [4.9875, 50.4637],
  suarlee: [4.802, 50.4859], andoy: [4.941, 50.4417], andenne: [5.095, 50.489], gelbressee: [4.9542, 50.5095],
  goyet: [5.01, 50.4466], bioul: [4.7972, 50.3341], ermeton: [4.7197, 50.2977], mariembourg: [4.5233, 50.0941],
  rossignol: [5.487, 49.718], neufchateau: [5.435, 49.841], virton: [5.532, 49.567], longwy: [5.760, 49.520],
  bertrix: [5.253, 49.855], maissin: [5.178, 49.967], paliseul: [5.1349, 49.9035], jamoigne: [5.4205, 49.6958],
  suxy: [5.401, 49.7635], saintVincent: [5.4756, 49.6774], breuvanne: [5.4913, 49.6932], velosnes: [5.4556, 49.5069],
  lesFosses: [5.4786, 49.781], leglise: [5.5382, 49.8001], tintigny: [5.5185, 49.6821], arlon: [5.8168, 49.6835],
  charleroi: [4.444, 50.411], tamines: [4.609, 50.433], dinant: [4.912, 50.260], neffe: [4.9179, 50.2482],
  sombreffe: [4.5992, 50.5225], arsimont: [4.6388, 50.4273], fosses: [4.6979, 50.396], saintGerard: [4.7395, 50.3463],
  jamioulx: [4.4128, 50.3529],
  // the heights of the right bank east of Dinant: a point of them, as no source names the villages the army came from
  dinantHeights: [4.965, 50.263],
  mons: [3.952, 50.454], nimy: [3.955, 50.475], canal: [3.870, 50.453], saintGhislain: [3.819, 50.449],
  frameries: [3.895, 50.407], chievres: [3.8088, 50.5873], stambruges: [3.7192, 50.5087], lens: [3.9005, 50.5571],
  jurbise: [3.9113, 50.5325], jemappes: [3.8894, 50.4484], soignies: [4.0686, 50.5792], obourg: [4.0062, 50.476],
  wasmes: [3.8438, 50.4219],
  // the corps stood immediately north of the line Hensies to Thulin that evening (Kluck), so its arrow stops short
  hensiesNorth: [3.688, 50.441],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// A list inside `routes` holds columns that marched at the same time: they count as one leg.
const pages = [
  { dir: '010-the-guns-at-namur', id: 'the-guns-at-namur', title: 'The Guns at Namur',
    date: '20 – 25 August 1914', when: '1914-08-20', bbox: [4.5, 50.08, 5.12, 50.6], battle: 'namur-1914',
    routes: [['german-38th-division-1914-namur', 'german-22nd-division-1914-namur'], 'belgian-4th-division-1914-from-namur'],
    routeFiles: {
      // over the Meuse at Andenne, where Mokveld has a German pontoon bridge, west behind the north bank to Gelbressée,
      // and between the forts of Marchovelette and Cognelée down to the town
      'german-38th-division-1914-namur': route('The German 38th Division crosses the Meuse and attacks Namur from the north-east, 21–23 August 1914', 'germany',
        [P.andenne, [5.081, 50.505], [5.02, 50.517], P.gelbressee, [4.915, 50.512], [4.885, 50.492], P.namur]),
      // from the middle of the line Thon, Goyet, Faulx straight to the fort
      'german-22nd-division-1914-namur': route('The German 22nd Division moves against Fort Andoy, 21–24 August 1914', 'germany',
        [P.goyet, [4.975, 50.447], P.andoy]),
      // south between the Sambre and the Meuse; the Belgian report names the bivouac by Bioul, Ermeton and Mariembourg
      'belgian-4th-division-1914-from-namur': route('The Belgian 4th Division leaves Namur for France, from 23 August 1914', 'belgium',
        [P.namur, [4.838, 50.42], [4.815, 50.375], P.bioul, P.ermeton, [4.66, 50.235], [4.575, 50.165], P.mariembourg]),
    },
    markers: {
      'namur-siege': { lnglat: P.namur, icon: 'flag', color: 'belgium', label: 'Namur', rank: 1,
        note: 'The Belgian 4th Division leaves, night of 23 August 1914' },
      'fort-cognelee': { lnglat: P.cognelee, icon: 'castle', color: 'belgium', label: 'Fort Cognelée',
        note: 'Lost to the Germans, 23 August 1914' },
      'fort-marchovelette': { lnglat: P.marchovelette, icon: 'castle', color: 'belgium', label: 'Fort Marchovelette',
        note: 'Its last gun cupola is knocked out, 22 August 1914' },
      'fort-maizeret': { lnglat: P.maizeret, icon: 'castle', color: 'belgium', label: 'Fort Maizeret',
        note: 'Wrecked by the siege guns by 23 August 1914' },
      'fort-suarlee': { lnglat: P.suarlee, icon: 'castle', color: 'belgium', label: 'Fort Suarlée',
        note: 'Among the last forts to give up, 25 August 1914' },
      andenne: { lnglat: P.andenne, icon: 'skull', color: 'germany', label: 'Andenne', image: 'andenne-1914',
        note: 'German troops kill townspeople, 20–21 August 1914' },
    } },
  { dir: '020-into-the-ardennes', id: 'into-the-ardennes', title: 'Into the Ardennes',
    date: '21 – 23 August 1914', when: '1914-08-21', bbox: [5.0, 49.4, 5.9, 50.05], battle: 'ardennes-1914',
    routes: [['french-xi-corps-1914-maissin', 'french-5th-colonial-brigade-1914', 'french-3rd-colonial-division-1914', 'french-iv-corps-1914-virton'],
      ['german-12th-division-1914-rossignol', 'german-11th-division-1914-tintigny', 'german-v-corps-1914-virton']],
    routeFiles: {
      // House gives the two ends
      'french-xi-corps-1914-maissin': route('The French XI Corps advances from Paliseul to Maissin, 22 August 1914', 'france',
        [P.paliseul, P.maissin]),
      // the road of De Langle's order
      'french-5th-colonial-brigade-1914': route('The French 5th Colonial Brigade advances by Suxy to Neufchâteau, 22 August 1914', 'france',
        [P.jamoigne, P.suxy, P.neufchateau]),
      // over the Semois by the bridge at Breuvanne
      'french-3rd-colonial-division-1914': route('The French 3rd Colonial Division advances to Rossignol, 22 August 1914', 'france',
        [P.saintVincent, P.breuvanne, P.rossignol]),
      // the headquarters and the fight are House's
      'french-iv-corps-1914-virton': route('The French IV Corps advances to Virton, 21–22 August 1914', 'france',
        [P.velosnes, P.virton]),
      // down through the forest north of the village
      'german-12th-division-1914-rossignol': route('The German 12th Division marches south to Rossignol, 22 August 1914', 'germany',
        [P.lesFosses, P.rossignol]),
      // east of the 12th Division, so the two columns stand apart
      'german-11th-division-1914-tintigny': route('The German 11th Division marches south to Tintigny, 22 August 1914', 'germany',
        [P.leglise, [5.55, 49.74], P.tintigny]),
      // from round Arlon into the next valley
      'german-v-corps-1914-virton': route('The German V Corps marches from Arlon to Virton, 22 August 1914', 'germany',
        [P.arlon, [5.68, 49.615], P.virton]),
    },
    markers: {
      rossignol: { lnglat: P.rossignol, icon: 'skull', color: 'belgium', label: 'Rossignol', rank: 2, image: 'rossignol-cemetery',
        note: 'French 3rd Colonial Division surrounded, 22 August 1914' },
      neufchateau: { lnglat: P.neufchateau, icon: 'shield', color: 'germany', label: 'Neufchâteau',
        note: 'The French 5th Colonial Brigade is beaten, 22 August 1914' },
      virton: { lnglat: P.virton, icon: 'shield', color: 'belgium', label: 'Virton',
        note: 'The French IV Corps is stopped in fog, 22 August 1914' },
      longwy: { lnglat: P.longwy, icon: 'castle', color: 'france', label: 'Longwy',
        note: 'The French V Corps is routed near by, 22 August 1914' },
      bertrix: { lnglat: P.bertrix, icon: 'trees', color: 'belgium', label: 'Bertrix',
        note: 'French XVII and German XVIII Corps meet, 22 August 1914' },
      maissin: { lnglat: P.maissin, icon: 'house', color: 'belgium', label: 'Maissin',
        note: 'The French XI Corps fights for the village, 22 August 1914' },
    } },
  { dir: '030-the-sambre', id: 'the-sambre', title: 'Charleroi and the Sambre',
    date: '21 – 23 August 1914', when: '1914-08-21', bbox: [4.25, 50.15, 5.0, 50.6], battle: 'charleroi-1914',
    routes: ['german-second-army-1914-sambre', ['french-x-corps-1914-sambre', 'french-iii-corps-1914-sambre'], 'german-third-army-1914-dinant'],
    routeFiles: {
      // one line for the left of the army, from Edmonds's line through Sombreffe straight to the crossing
      'german-second-army-1914-sambre': route('The German Second Army comes down to the Sambre at Tamines, 21 August 1914', 'germany',
        [P.sombreffe, P.tamines]),
      // from the heights to the town on the right bank, then over the river to Neffe
      'german-third-army-1914-dinant': route('The German Third Army crosses the Meuse at Dinant, 23 August 1914', 'germany',
        [P.dinantHeights, P.dinant, P.neffe]),
      // Arsimont on the 21st, Saint-Gérard on the evening of the 22nd
      'french-x-corps-1914-sambre': route('The French X Corps falls back from the Sambre to Saint-Gérard, 21–22 August 1914', 'france',
        [P.arsimont, P.fosses, P.saintGerard]),
      // to the left end of Edmonds's line from Gerpinnes to Jamioulx
      'french-iii-corps-1914-sambre': route('The French III Corps falls back from Charleroi to Jamioulx, 22 August 1914', 'france',
        [P.charleroi, P.jamioulx]),
    },
    markers: {
      charleroi: { lnglat: P.charleroi, icon: 'flag', color: 'belgium', label: 'Charleroi',
        note: 'The French III Corps is driven back, 22 August 1914' },
      tamines: { lnglat: P.tamines, icon: 'skull', color: 'germany', label: 'Tamines', rank: 2,
        note: 'German troops shoot townsmen by the Sambre, 22 August 1914' },
      dinant: { lnglat: P.dinant, icon: 'skull', color: 'germany', label: 'Dinant', image: 'dinant-ruins-1914',
        note: 'Germans cross the Meuse and kill civilians, 23 August 1914' },
      'namur-given-up': { lnglat: P.namur, icon: 'castle', color: 'belgium', label: 'Namur',
        note: 'The Belgian division gives up the town, 23 August 1914' },
    } },
  { dir: '040-mons', id: 'mons', title: 'Mons',
    date: '23 August 1914', when: '1914-08-23', bbox: [3.6, 50.32, 4.12, 50.6], battle: 'mons-1914',
    routes: [['german-iv-corps-1914-mons', 'german-iii-corps-1914-mons', 'german-ix-corps-1914-mons'],
      ['british-3rd-division-1914-frameries', 'british-5th-division-1914-wasmes']],
    routeFiles: {
      // the places of Kluck's order, and where the corps stood that evening
      'german-iv-corps-1914-mons': route('The German IV Corps marches by Stambruges towards Hensies, 23 August 1914', 'germany',
        [P.chievres, P.stambruges, P.hensiesNorth]),
      // Kluck's order again; one line for the two divisions, to the crossing of the left one
      'german-iii-corps-1914-mons': route('The German III Corps marches by Jurbise to the canal at Jemappes, 23 August 1914', 'germany',
        [P.lens, P.jurbise, [3.893, 50.49], P.jemappes]),
      // to the canal by Obourg (Edmonds has the crossing just west of it), then round into the town
      'german-ix-corps-1914-mons': route('The German IX Corps crosses the canal near Obourg and enters Mons, 23 August 1914', 'germany',
        [P.soignies, [4.015, 50.515], P.obourg, [3.982, 50.462], P.mons]),
      // the Scots Fusiliers' way in Edmonds
      'british-3rd-division-1914-frameries': route('The British 3rd Division falls back to Frameries, 23 August 1914', 'britain',
        [P.jemappes, P.frameries]),
      // the West Kent's way in Edmonds
      'british-5th-division-1914-wasmes': route('The British 5th Division falls back to Wasmes, night of 23 August 1914', 'britain',
        [P.saintGhislain, P.wasmes]),
    },
    markers: {
      mons: { lnglat: P.mons, icon: 'landmark', color: 'belgium', label: 'Mons',
        note: 'The Germans reach its southern edge, 23 August 1914' },
      nimy: { lnglat: P.nimy, icon: 'bridge', color: 'belgium', label: 'Nimy', rank: 2, image: 'maurice-dease-portrait',
        note: 'Royal Fusiliers hold it to about 2 p.m., 23 August 1914' },
      // the canal is a line: its marker stands by the bridge of Mariette, where the two British divisions met
      'mons-canal': { lnglat: P.canal, icon: 'waves', color: 'belgium', label: 'Mons–Condé Canal',
        note: 'British II Corps fights on this line, 23 August 1914' },
      'saint-ghislain': { lnglat: P.saintGhislain, icon: 'shield', color: 'belgium', label: 'Saint-Ghislain',
        note: 'British 13th Brigade holds it till night, 23 August 1914' },
      frameries: { lnglat: P.frameries, icon: 'flag', color: 'belgium', label: 'Frameries',
        note: 'On the new British line, night of 23 August 1914' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/020-the-frontiers/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page in text.yaml: ' + id);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 2);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Frontiers"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const m of Object.values(p.markers)) if (m.note.length > 60) throw new Error('note too long: ' + m.note);
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(ZONES)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\nbattle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 020: wrote', pages.length, 'pages');
