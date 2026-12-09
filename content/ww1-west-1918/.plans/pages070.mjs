// Writes the page files, routes and markers of section 070, october. Run from the repo root:
//   node content/ww1-west-1918/.plans/pages070.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1918/.plan/070-october/{pages,map}.yaml. Every route is a reconstruction: the
// sources give the places and no line, and the comment over each says what it follows. Each route keeps to the
// allied side of the front of its page's zone (zones.mjs, OCT10A, SELLE, OCT25A2, OCT25C).
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-west-1918/pages/070-october';
const HEAD = '# Written by content/ww1-west-1918/.plans/pages070.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the zone generator's points (zones.mjs, P) where it has the place, else the place's coordinates of today.
const P = {
  berlin: [13.40, 52.52], spa: [5.865, 50.49],
  montfaucon: [5.135, 49.27], cornay: [4.955, 49.30], coteDeChatillon: [5.025, 49.325],
  // the forest is no point: its middle, between Apremont and Grandpré
  argonne: [4.91, 49.27], sommePy: [4.58, 49.25], vouziers: [4.70, 49.40],
  // by Bourlon Wood, where the Canadian route of 060 (canal-du-nord) ends
  // bourlonWood: by the wood, where the Canadian route of 060 (canal-du-nord) ends, so the march continues
  bourlonWood: [3.159, 50.168], cambrai: [3.235, 50.175], naves: [3.315, 50.20], thun: [3.30, 50.217],
  montbrehain: [3.35, 49.965], leCateau: [3.545, 50.105], denain: [3.395, 50.33], valenciennes: [3.52, 50.36],
  // the Selle south of Le Cateau, by Saint-Souplet, where the Americans waded it
  selleSouth: [3.53, 50.06],
  // the canal at Ors, about 5 miles (8 km) due east of the Selle at Le Cateau (070.31)
  sambreOise: [3.645, 50.105],
  // the Sensée canal by Aubigny-au-Bac, north of Cambrai
  sensee: [3.165, 50.265],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-the-note-to-wilson', id: 'the-note-to-wilson',
    title: 'A Note to Wilson', date: '3 – 23 October 1918', when: '1918-10-03',
    bbox: [0.5, 47.2, 14.5, 54.0],
    zones: ['german-1918-10-05'],
    routes: [], routeFiles: {},
    markers: {
      'berlin': { lnglat: P.berlin, icon: 'landmark', color: 'german', label: 'Berlin',
        note: 'Prince Max of Baden made chancellor, 3 October 1918' },
      'spa-1918-10': { lnglat: P.spa, icon: 'flag', color: 'german', label: 'Spa',
        note: 'The supreme command, which demanded the truce, October 1918' },
    },
    sources: [
      'Wikipedia, "Armistice of 11 November 1918".',
      'Wikipedia, "German revolution of 1918–1919".',
      'Wikipedia, "Kiel mutiny".',
      'Wikipedia, "Spa Conference (29 September 1918)".',
      'Papers Relating to the Foreign Relations of the United States, 1918, Supplement 1, The World War, vol. 1, documents 279, 284, 304 and 327.',
    ] },
  { dir: '020-the-argonne-in-october', id: 'the-argonne-in-october',
    title: 'The Argonne in October', date: '4 – 28 October 1918', when: '1918-10-04',
    bbox: [4.3, 49.0, 5.5, 49.55],
    zones: ['german-1918-10-25'],
    routes: ['aef-first-army-1918-10', 'french-fourth-front-1918-10'],
    routeFiles: {
      // from Montfaucon, the line of 26-28 September, north-west by Romagne to the Côte de Châtillon; only the two
      // ends are the sources'
      'aef-first-army-1918-10': route('The American First Army fights from Montfaucon to the Côte de Châtillon, October 1918', 'american',
        [P.montfaucon, [5.10, 49.295], [5.065, 49.315], P.coteDeChatillon]),
      // from the French line round Somme-Py north to the Aisne where the front of the end of October meets it, short of
      // Vouziers; no source gives the French army or the point on the river
      'french-fourth-front-1918-10': route('The French advance from Somme-Py to the Aisne, October 1918', 'french',
        [P.sommePy, [4.60, 49.30], [4.64, 49.35], [4.675, 49.39]]),
    },
    markers: {
      'cornay': { lnglat: P.cornay, icon: 'user', color: 'american', label: 'Cornay', rank: 1,
        image: 'alvin-york',
        note: 'Alvin York takes 132 prisoners, 8 October 1918' },
      'cote-de-chatillon': { lnglat: P.coteDeChatillon, icon: 'mountain', color: 'american', label: 'Côte de Châtillon', rank: 2,
        note: 'Taken by the 42nd Division, 14–17 October 1918' },
      'argonne-forest-1918-10': { lnglat: P.argonne, icon: 'trees', color: 'american', label: 'Argonne Forest',
        note: 'Cleared of the Germans by the end of October 1918' },
    },
    sources: [
      'Wikipedia, "Meuse–Argonne offensive".',
      'Richard S. Faulkner, The Meuse-Argonne Campaign, U.S. Army Center of Military History, 2018',
    ] },
  { dir: '030-cambrai', id: 'cambrai',
    title: 'Cambrai Taken', date: '8 – 10 October 1918', when: '1918-10-08',
    bbox: [2.95, 49.9, 3.7, 50.35], battle: 'cambrai-1918',
    zones: ['german-1918-10-10'],
    routes: ['canadians-cambrai-1918-10', 'fourth-army-le-cateau-1918-10'],
    routeFiles: {
      // from Bourlon Wood east along the Arras road into Cambrai, then north-east to Naves; the places are the
      // sources', the line is not
      'canadians-cambrai-1918-10': route('The Canadians take Cambrai and press on to Naves, 8–11 October 1918', 'canadian',
        [P.bourlonWood, [3.21, 50.177], P.cambrai, [3.27, 50.19], P.naves]),
      // from Montbrehain north-east by Bohain to the Selle short of Le Cateau, which stays German until 17 October
      'fourth-army-le-cateau-1918-10': route('The British Fourth Army closes on Le Cateau, 8–11 October 1918', 'british',
        [P.montbrehain, [3.40, 50.005], [3.45, 50.045], [3.49, 50.08], [3.515, 50.095]]),
    },
    markers: {
      'cambrai-1918-10': { lnglat: P.cambrai, icon: 'castle', color: 'canadian', label: 'Cambrai', rank: 1,
        note: 'Entered by the Canadians, 8–10 October 1918' },
      'naves': { lnglat: P.naves, icon: 'flag', color: 'canadian', label: 'Naves', rank: 2,
        note: 'Freed after Cambrai, October 1918' },
      'thun-saint-martin': { lnglat: P.thun, icon: 'flag', color: 'canadian', label: 'Thun-Saint-Martin', rank: 2,
        note: 'Freed after Cambrai, October 1918' },
    },
    sources: [
      'Wikipedia, "Battle of Cambrai (1918)".',
      'Wikipedia, "Hundred Days Offensive".',
      'Wikipedia, "Battle of the Canal du Nord".',
      'Wikipedia, "Battle of the Selle".',
      'Wikipedia, "Battle of Amiens (1918)".',
      'Wikipedia, "German spring offensive".',
      'Canadian War Museum, "Arras and the Canal du Nord, 1918".',
      'Veterans Affairs Canada, "Canada\'s Hundred Days".',
    ] },
  { dir: '040-the-selle', id: 'the-selle',
    title: 'Across the Selle', date: '17 – 25 October 1918', when: '1918-10-17',
    bbox: [3.15, 49.95, 3.85, 50.45], battle: 'selle-1918',
    zones: ['german-1918-10-25'],
    routes: ['fourth-army-selle-1918-10', 'ii-corps-selle-1918-10', 'canadians-denain-1918-10'],
    routeFiles: {
      // over the Selle at Le Cateau and east towards the canal; how far towards it by the 25th no source gives, so it
      // stops short of the canal, on the front of the end of October
      'fourth-army-selle-1918-10': route('The British Fourth Army crosses the Selle at Le Cateau, 17–25 October 1918', 'british',
        [[3.52, 50.11], P.leCateau, [3.565, 50.105], [3.585, 50.102]]),
      // across the Selle south of Le Cateau towards the Le Cateau-Wassigny railway by Mazinghien; the depth is not given
      'ii-corps-selle-1918-10': route('The American 27th and 30th Divisions wade the Selle south of Le Cateau, 17 October 1918', 'american',
        [[3.51, 50.062], P.selleSouth, [3.555, 50.057], [3.585, 50.052]]),
      // from the Sensée canal east to Denain and on round Valenciennes to the north, ending short of the town, which
      // falls in November
      'canadians-denain-1918-10': route('The Canadians cross the Sensée, take Denain and pass Valenciennes, 18–20 October 1918', 'canadian',
        [P.sensee, [3.24, 50.29], [3.32, 50.315], P.denain, [3.425, 50.355], [3.45, 50.385]]),
    },
    markers: {
      'le-cateau': { lnglat: P.leCateau, icon: 'castle', color: 'british', label: 'Le Cateau', rank: 1,
        note: 'Taken by the Fourth Army, 17 October 1918' },
      'selle-river': { lnglat: P.selleSouth, icon: 'waves', color: 'british', label: 'Selle', rank: 1,
        note: 'Crossed by night on planks, 17 October 1918' },
      'denain': { lnglat: P.denain, icon: 'flag', color: 'canadian', label: 'Denain', rank: 2,
        image: 'denain-liberated-1918',
        note: 'Taken by the Canadians, 19 October 1918' },
      'valenciennes': { lnglat: P.valenciennes, icon: 'castle', color: 'german', label: 'Valenciennes', rank: 2,
        note: 'The Canadians sweep round it, 20 October 1918' },
      'sambre-oise-canal': { lnglat: P.sambreOise, icon: 'waves', color: 'german', label: 'Sambre-Oise Canal', rank: 1,
        note: "Haig's next goal, 5 miles east of the Selle" },
    },
    sources: [
      'Wikipedia, "Battle of the Selle".',
      'Wikipedia, "Battle of Cambrai (1918)".',
      'Wikipedia, "Hundred Days Offensive".',
      'Veterans Affairs Canada, "Canada\'s Hundred Days".',
    ] },
];

const flat = r => r.flat();
const yamlList = a => '[' + a.map(x => Array.isArray(x) ? yamlList(x) : x).join(', ') + ']';

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "October"\n');

for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD;
  y += `title: ${q(p.title)}\n`;
  y += `date: ${q(p.date)}\n`;
  y += `when: ${p.when}\n`;
  y += `bbox: ${q(p.bbox).replace(/,/g, ', ')}\n`;
  y += `zones: ${yamlList(p.zones)}\n`;
  y += `routes: ${yamlList(p.routes)}\n`;
  y += `markers: ${yamlList(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  y += 'sources:\n' + p.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(path.join(dir, 'page.yaml'), y);

  let m = HEAD;
  for (const [id, mk] of Object.entries(p.markers)) {
    m += `${id}:\n  lnglat: ${q(mk.lnglat).replace(/,/g, ', ')}\n  icon: ${mk.icon}\n  color: ${mk.color}\n`;
    if (mk.image) m += `  image: ${mk.image}\n`;
    m += `  label: ${q(mk.label)}\n`;
    if (mk.note) m += `  note: ${q(mk.note)}\n`;
    if (mk.rank) m += `  rank: ${mk.rank}\n`;
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);

  const rdir = path.join(dir, 'routes');
  fs.rmSync(rdir, { recursive: true, force: true });
  const ids = flat(p.routes);
  if (ids.length) fs.mkdirSync(rdir);
  for (const id of ids) {
    const f = p.routeFiles[id];
    if (!f) throw new Error(`no route file for ${id}`);
    fs.writeFileSync(path.join(rdir, `${id}.geojson`), JSON.stringify({ ...f, properties: { id, ...f.properties } }) + '\n');
  }
}
console.log('wrote', pages.length, 'pages of', SEC);
