// Writes the page files, routes and markers of section 050, the-aisne-and-the-race. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/050-the-aisne-and-the-race/{pages,map,battles,text}.yaml. The
// stations of each route are the plan's; the line between them is drawn straight or along the river or road the
// comment over it names, which no source gives unless map.yaml says so.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1914-1915';
const SEC = `${STORY}/pages/050-the-aisne-and-the-race`;
const HEAD = '# Written by content/ww1-west-1914-1915/.plans/pages050.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their articles, and the zone generator's points (zones.mjs) where it has the place.
const P = {
  // the Aisne
  laon: [3.62, 49.564], vailly: [3.517, 49.408], bourg: [3.656, 49.397], craonne: [3.792, 49.443],
  berry: [3.896, 49.402],
  // the ridge road runs from Malmaison to Craonne; the marker stands at its middle, by Cerny-en-Laonnois
  chemin: [3.64, 49.443],
  // Picardy and the Somme
  ribecourt: [2.92, 49.511], lassigny: [2.843, 49.588], roye: [2.79, 49.70], peronne: [2.933, 49.932],
  bapaume: [2.85, 50.10], albert: [2.65, 50.00], thiepval: [2.686, 50.054],
  // Antwerp
  antwerp: [4.40, 51.22], waelhem: [4.43, 51.08], lier: [4.57, 51.13], ghent: [3.72, 51.05], ostend: [2.92, 51.23],
  // the Nete between Duffel and Lier, where 050.31 puts the line
  nete: [4.525, 51.112],
  // Artois
  arras: [2.765, 50.292], douai: [3.08, 50.37], lens: [2.83, 50.43], vimy: [2.774, 50.379], souchez: [2.743, 50.392],
  lille: [3.06, 50.63], abbeville: [1.835, 50.105], compiegne: [2.83, 49.42],
  // Flanders
  ypres: [2.885, 50.851], hazebrouck: [2.538, 50.724], bailleul: [2.735, 50.739], meteren: [2.695, 50.742],
  armentieres: [2.88, 50.69], bethune: [2.64, 50.53], bassee: [2.807, 50.535], aubers: [2.83, 50.596],
  messines: [2.896, 50.766], diksmuide: [2.866, 51.033], nieuwpoort: [2.745, 51.13],
  // the La Bassée canal at Cuinchy, between Béthune and La Bassée
  canal: [2.75, 50.522],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-the-aisne', id: 'the-aisne',
    title: 'Dug In on the Aisne', date: '13 – 28 September 1914', when: '1914-09-13',
    bbox: [3.1, 49.25, 4.1, 49.65], battle: 'aisne-1914',
    zones: ['occupied-1914-09-14', 'france-1914-09-14', 'belgium-1914-09-14'],
    routes: [['vii-reserve-corps-1914-chemin-des-dames', 'bef-i-corps-1914-chemin-des-dames']],
    routeFiles: {
      // south from Laon down to the ridge, ending at its middle; the corps came from Maubeuge, off the frame
      'vii-reserve-corps-1914-chemin-des-dames': route("Hans von Zwehl's VII Reserve Corps reaches the Chemin des Dames, 13 Sept 1914", 'german',
        [P.laon, [3.63, 49.51], [3.635, 49.47], [3.64, 49.447]]),
      // north from the crossing at Bourg up the spurs to the ridge road near Troyon, where the I Corps fought
      'bef-i-corps-1914-chemin-des-dames': route("Douglas Haig's I Corps crosses at Bourg and climbs to the ridge, 13–14 Sept 1914", 'british',
        [P.bourg, [3.665, 49.415], [3.68, 49.432]]),
    },
    markers: {
      vailly: { lnglat: P.vailly, icon: 'flag', color: 'british', label: 'Vailly-sur-Aisne',
        note: 'The British 3rd Division crosses, 13 Sept 1914' },
      bourg: { lnglat: P.bourg, icon: 'flag', color: 'british', label: 'Bourg-et-Comin',
        note: 'I Corps guns cross by the canal aqueduct, 13 Sept 1914' },
      'chemin-des-dames': { lnglat: P.chemin, icon: 'mountain', color: 'german', label: 'Chemin des Dames', rank: 2,
        image: 'chemin-des-dames-ridge',
        note: 'Germans hold the ridge against the attack of 14 Sept 1914' },
      craonne: { lnglat: P.craonne, icon: 'shield', color: 'german', label: 'Craonne',
        note: 'French XVIII Corps fights for the village, 14 Sept 1914' },
      'berry-au-bac': { lnglat: P.berry, icon: 'flag', color: 'french', label: 'Berry-au-Bac',
        note: 'French Fifth Army crosses the Aisne, 13 Sept 1914' },
    } },
  { dir: '020-falkenhayn-and-the-flank', id: 'falkenhayn-and-the-flank',
    title: 'A New Chief and an Open Flank', date: '14 – 28 September 1914', when: '1914-09-14',
    bbox: [2.2, 49.3, 3.6, 50.25],
    zones: ['occupied-1914-09-14', 'france-1914-09-14', 'belgium-1914-09-14'],
    routes: ['french-second-army-1914-picardy', 'german-flank-corps-1914-albert'],
    routeFiles: {
      // a reconstruction: north along the road Ribécourt–Lassigny–Roye that 050.24 gives as reached on 23 September
      'french-second-army-1914-picardy': route('French Second Army advances by Lassigny to Roye, 22–26 Sept 1914', 'french',
        [P.ribecourt, [2.885, 49.55], P.lassigny, [2.815, 49.645], P.roye]),
      // south-west from Bapaume along the Albert road, stopping on the line by Thiepval of 28 September
      'german-flank-corps-1914-albert': route('German II Bavarian and XIV Reserve Corps push from Bapaume towards Albert, 25–28 Sept 1914', 'german',
        [P.bapaume, [2.77, 50.08], [2.70, 50.058]]),
    },
    markers: {
      ribecourt: { lnglat: P.ribecourt, icon: 'flag', color: 'french', label: 'Ribécourt-Dreslincourt',
        note: 'French Second Army reaches the road, 23 Sept 1914' },
      lassigny: { lnglat: P.lassigny, icon: 'shield', color: 'french', label: 'Lassigny',
        note: 'The French front settles here, 26 Sept 1914' },
      roye: { lnglat: P.roye, icon: 'shield', color: 'french', label: 'Roye',
        note: 'The French hold the line through Roye, 26 Sept 1914' },
      peronne: { lnglat: P.peronne, icon: 'shield', color: 'german', label: 'Péronne',
        note: 'French bridgehead over the Somme lost, Sept 1914' },
      bapaume: { lnglat: P.bapaume, icon: 'flag', color: 'german', label: 'Bapaume',
        note: 'Germans drive out French Territorials, 26 Sept 1914' },
      albert: { lnglat: P.albert, icon: 'shield', color: 'french', label: 'Albert',
        note: 'German push stopped before the town, 28 Sept 1914' },
      thiepval: { lnglat: P.thiepval, icon: 'shield', color: 'german', label: 'Thiepval',
        note: 'North end of the line of 28 Sept 1914' },
    } },
  { dir: '030-antwerp', id: 'antwerp',
    title: 'The Fall of Antwerp', date: '28 September – 10 October 1914', when: '1914-09-28',
    bbox: [2.7, 50.85, 4.8, 51.45], battle: 'antwerp-1914',
    zones: ['occupied-1914-10-06', 'france-1914-10-06', 'belgium-1914-10-06', 'netherlands-1914'],
    routes: ['german-siege-1914-antwerp', 'belgian-field-army-1914-antwerp'],
    routeFiles: {
      // a reconstruction: from the broken forts by Walem north-east to the Nete between Duffel and Lier, then north
      // to the inner line before the city
      'german-siege-1914-antwerp': route("Hans von Beseler's siege army breaks the forts and crosses the Nete, 1–8 Oct 1914", 'german',
        [P.waelhem, [4.49, 51.10], [4.515, 51.118], [4.47, 51.16], [4.43, 51.19]]),
      // a reconstruction: across the Scheldt at the city, then straight west to Ghent
      'belgian-field-army-1914-antwerp': route('Belgian field army crosses the Scheldt and marches for Ghent, 6–9 Oct 1914', 'belgian',
        [P.antwerp, [4.36, 51.215], [4.10, 51.15], P.ghent]),
    },
    markers: {
      'antwerp-inner-line': { lnglat: P.antwerp, icon: 'castle', color: 'belgian', label: 'Antwerp', rank: 2,
        note: 'Naval brigades hold the inner line, 7–8 Oct 1914' },
      'fort-waelhem': { lnglat: P.waelhem, icon: 'castle', color: 'german', label: 'Fort Walem',
        note: 'Outer fort lost, 1–2 Oct 1914' },
      lier: { lnglat: P.lier, icon: 'flag', color: 'british', label: 'Lier', image: 'lier-nete-1914',
        note: 'Royal Marines go into the line, 4 Oct 1914' },
      'nete-river': { lnglat: P.nete, icon: 'waves', color: 'belgian', label: 'Nete',
        note: 'Belgians hold the flooded river, 2–6 Oct 1914' },
      ghent: { lnglat: P.ghent, icon: 'shield', color: 'belgian', label: 'Ghent',
        note: "Allied troops cover the field army's march, Oct 1914" },
      ostend: { lnglat: P.ostend, icon: 'anchor', color: 'belgian', label: 'Ostend',
        note: "The field army's goal on the coast, Oct 1914" },
    } },
  { dir: '040-arras-and-artois', id: 'arras-and-artois',
    title: 'Arras and Artois', date: '1 – 9 October 1914', when: '1914-10-01',
    bbox: [1.5, 49.35, 3.4, 50.95],
    zones: ['occupied-1914-10-06', 'france-1914-10-06', 'belgium-1914-10-06', 'great-britain-1914'],
    routes: ['german-sixth-army-1914-arras', 'german-iv-cavalry-corps-1914-hazebrouck', 'bef-1914-aisne-to-abbeville'],
    routeFiles: {
      // west from Douai along the Scarpe to the edge of Arras
      'german-sixth-army-1914-arras': route('German Sixth Army attacks from Douai towards Arras, 1–6 Oct 1914', 'german',
        [P.douai, [2.96, 50.34], [2.85, 50.31], [2.79, 50.298]]),
      // through Ypres south-west to Hazebrouck, and back east to Bailleul; it came from the east, off the frame
      'german-iv-cavalry-corps-1914-hazebrouck': route('German IV Cavalry Corps rides by Ypres to Hazebrouck and falls back, Oct 1914', 'german',
        [P.ypres, [2.70, 50.79], [2.58, 50.735], P.hazebrouck, [2.64, 50.745], P.bailleul]),
      // by rail: drawn straight from the railway at Compiègne to Abbeville
      'bef-1914-aisne-to-abbeville': route("BEF leaves the Aisne by rail; its II Corps detrains at Abbeville, 1–9 Oct 1914", 'british',
        [P.compiegne, P.abbeville]),
    },
    markers: {
      arras: { lnglat: P.arras, icon: 'shield', color: 'french', label: 'Arras', rank: 2,
        note: 'French Tenth Army holds the town, 1–6 Oct 1914' },
      douai: { lnglat: P.douai, icon: 'flag', color: 'german', label: 'Douai',
        note: 'German corps attack from here, 1 Oct 1914' },
      lens: { lnglat: P.lens, icon: 'shield', color: 'german', label: 'Lens',
        note: 'German cavalry stopped near the town, early Oct 1914' },
      vimy: { lnglat: P.vimy, icon: 'mountain', color: 'german', label: 'Vimy Ridge',
        note: 'On the line the front settles on, 6 Oct 1914' },
      souchez: { lnglat: P.souchez, icon: 'shield', color: 'german', label: 'Souchez',
        note: 'North end of the settled front, 6 Oct 1914' },
      lille: { lnglat: P.lille, icon: 'shield', color: 'french', label: 'Lille',
        note: 'Held by French Territorials, early Oct 1914' },
      abbeville: { lnglat: P.abbeville, icon: 'train-front', color: 'british', label: 'Abbeville', image: 'bef-train-1914',
        note: "The BEF's II Corps detrains, 8–9 Oct 1914" },
    } },
  { dir: '050-into-flanders', id: 'into-flanders',
    title: 'Into Flanders', date: '10 – 19 October 1914', when: '1914-10-10',
    bbox: [2.3, 50.4, 3.8, 51.25], battle: 'la-bassee-armentieres-messines-1914',
    zones: ['occupied-1914-10-19', 'france-1914-10-19', 'belgium-1914-10-19', 'netherlands-1914'],
    // the three British corps came into the line in the same days, 11–17 October: one leg
    routes: ['belgian-army-1914-yser',
      ['bef-iv-corps-1914-ypres', 'bef-iii-corps-1914-armentieres', 'bef-ii-corps-1914-la-bassee']],
    routeFiles: {
      // a reconstruction: straight west from Ghent to the middle of the Yser line at Diksmuide
      'belgian-army-1914-yser': route('Belgian army marches from Ghent to the Yser, 9–15 Oct 1914', 'belgian',
        [P.ghent, [3.40, 51.06], [3.10, 51.045], P.diksmuide]),
      // a reconstruction: straight from Ghent to Ypres, beside the Belgian line at its start
      'bef-iv-corps-1914-ypres': route('British IV Corps goes from Ghent to Ypres, 9–14 Oct 1914', 'british',
        [P.ghent, [3.30, 50.95], P.ypres], { offset: 4 }),
      // from the railway at Hazebrouck east by Meteren and Bailleul to Armentières, the towns of 050.51
      'bef-iii-corps-1914-armentieres': route('British III Corps advances by Meteren and Bailleul to Armentières, 13–17 Oct 1914', 'british',
        [P.hazebrouck, P.meteren, P.bailleul, [2.81, 50.71], P.armentieres]),
      // from Béthune east along the La Bassée canal, then north-east to Aubers
      'bef-ii-corps-1914-la-bassee': route('British II Corps attacks along the La Bassée canal to Aubers, 12–17 Oct 1914', 'british',
        [P.bethune, [2.70, 50.527], P.canal, [2.78, 50.56], P.aubers]),
    },
    markers: {
      'la-bassee': { lnglat: P.bassee, icon: 'shield', color: 'german', label: 'La Bassée',
        note: 'British II Corps stopped short of the town, Oct 1914' },
      armentieres: { lnglat: P.armentieres, icon: 'flag', color: 'british', label: 'Armentières', image: 'armentieres-1914',
        note: 'British III Corps occupies the town, 17 Oct 1914' },
      messines: { lnglat: P.messines, icon: 'mountain', color: 'british', label: 'Mesen',
        note: 'British Cavalry Corps reaches the ridge, 14 Oct 1914' },
      ypres: { lnglat: P.ypres, icon: 'flag', color: 'british', label: 'Ypres', rank: 2,
        note: 'British IV Corps arrives, 14 Oct 1914' },
      diksmuide: { lnglat: P.diksmuide, icon: 'shield', color: 'french', label: 'Diksmuide', image: 'diksmuide-fusiliers-marins-1914',
        note: 'French marines hold the bridgehead, 18 Oct 1914' },
      nieuwpoort: { lnglat: P.nieuwpoort, icon: 'anchor', color: 'belgian', label: 'Nieuwpoort',
        note: 'Belgian line reaches the sea, 18 Oct 1914' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/050-the-aisne-and-the-race/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page in text.yaml: ' + id);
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Aisne and the Race to the Sea"\n');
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
  const routeDir = path.join(dir, 'routes');
  for (const f of fs.readdirSync(routeDir)) if (f.endsWith('.geojson')) fs.unlinkSync(path.join(routeDir, f));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(routeDir, id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 050: wrote', pages.length, 'pages');
