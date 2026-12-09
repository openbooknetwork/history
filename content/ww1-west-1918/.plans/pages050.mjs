// Writes the page files, routes and markers of section 050, amiens. Run from the repo root:
//   node content/ww1-west-1918/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1918/.plan/050-amiens/{pages,map}.yaml. The zones are the map keeper's
// (.plans/zones.mjs); this script draws none. The two phase pages of Amiens, 011 and 012, are the battle
// implementor's, in the gap after 010-foch-plan.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-west-1918/pages/050-amiens';
const HEAD = '# Written by content/ww1-west-1918/.plans/pages050.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by their coordinates; the battle cards' lnglat where a card stands on the place.
const P = {
  amiens: [2.302, 49.894], moreuil: [2.483, 49.774], montdidier: [2.570, 49.648],
  spa: [5.866, 50.492], albert: [2.651, 50.002], bapaume: [2.850, 50.103], arras: [2.781, 50.291],
  puisieux: [2.695, 50.116], loupartWood: [2.773, 50.093], grevillers: [2.800, 50.105],
  feuillaucourt: [2.915, 49.958], montSaintQuentin: [2.937, 49.946], peronne: [2.933, 49.931],
  drocourt: [2.926, 50.389], queant: [3.005, 50.181], monchy: [2.892, 50.270], dury: [3.003, 50.247],
  saintMihiel: [5.543, 48.887], verdun: [5.384, 49.160], metz: [6.176, 49.120], vigneulles: [5.705, 48.982],
  xivray: [5.749, 48.869], mouilly: [5.543, 49.069],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-foch-plan', id: 'foch-plan',
    title: "Foch's Plan", date: '23 July – 7 August 1918', when: '1918-07-23',
    bbox: [1.95, 49.5, 3.2, 50.1], battle: 'amiens-1918',
    zones: ['german-1918-08-06'], routes: [], routeFiles: {},
    // the card shows the armies coming to the field; the phase pages tell the battle
    markers: {
      amiens: { lnglat: P.amiens, icon: 'train-front', color: 'british', label: 'Amiens',
        note: "Railway hub Foch's plan frees from shellfire, July 1918" },
      // a reconstruction: the French front of 7 August before the town, from the French taking it by 09:30 on 8 August
      moreuil: { lnglat: P.moreuil, icon: 'flag', color: 'german', label: 'Moreuil',
        note: "French First Army's front before the town, August 1918" },
      'montdidier-1918-08': { lnglat: P.montdidier, icon: 'flag', color: 'german', label: 'Montdidier',
        note: 'Gives its name to the French attack, August 1918' },
    } },
  { dir: '020-albert-and-bapaume', id: 'albert-and-bapaume',
    title: 'Albert and Bapaume', date: '14–29 August 1918', when: '1918-08-14',
    bbox: [2.2, 49.6, 6.1, 50.75], battle: 'albert-1918',
    zones: ['german-1918-08-29'],
    routes: ['nz-division-1918-08-bapaume'],
    routeFiles: {
      // sourced: Stewart's stations, Puisieux on the first morning, Loupart Wood and Grévillers next, Bapaume on
      // 29 August; the line runs straight between them
      'nz-division-1918-08-bapaume': route('The New Zealand Division from Puisieux to Bapaume, 21–29 August 1918', 'new-zealand',
        [P.puisieux, [2.735, 50.104], P.loupartWood, P.grevillers, [2.825, 50.104], P.bapaume]),
    },
    markers: {
      'spa-1918-08': { lnglat: P.spa, icon: 'landmark', color: 'german', label: 'Spa', image: 'spa-1918-headquarters',
        note: 'Hindenburg and Ludendorff before the Kaiser, 14 August 1918' },
      // the card of albert-1918 stands on the town; the marker waits under it
      'albert-1918-08': { lnglat: P.albert, icon: 'flag', color: 'british', label: 'Albert',
        note: 'Taken by the British Third Army, 22 August 1918' },
      'bapaume-1918-08': { lnglat: P.bapaume, icon: 'flag', color: 'new-zealand', label: 'Bapaume',
        image: 'bapaume-ruins-1918', note: 'New Zealanders enter the town, 29 August 1918' },
      'arras-1918-08': { lnglat: P.arras, icon: 'flag', color: 'british', label: 'Arras',
        note: 'British First Army attacks east of it, 26 August 1918' },
    } },
  { dir: '030-mont-saint-quentin', id: 'mont-saint-quentin',
    title: 'Mont Saint-Quentin', date: '31 August – 3 September 1918', when: '1918-08-31',
    bbox: [2.6, 49.8, 3.25, 50.08], battle: 'mont-saint-quentin-1918',
    zones: ['german-1918-09-03'],
    routes: ['australian-2nd-division-1918-08-mont-saint-quentin'],
    routeFiles: {
      // a reconstruction: the AWM gives the attack from the north-west with a foothold at Feuillaucourt, and the
      // article the break into Péronne on 1 September; the line between them is inferred
      'australian-2nd-division-1918-08-mont-saint-quentin': route('The Australian 2nd Division storms Mont Saint-Quentin and breaks into Péronne, 31 August – 1 September 1918', 'australian',
        [P.feuillaucourt, [2.926, 49.952], P.montSaintQuentin, [2.936, 49.938], P.peronne]),
    },
    markers: {
      // the card stands on the hill; the marker waits under it
      'mont-saint-quentin': { lnglat: P.montSaintQuentin, icon: 'mountain', color: 'australian', label: 'Mont Saint-Quentin',
        note: 'Stormed by the Australians, 31 August 1918' },
      peronne: { lnglat: P.peronne, icon: 'castle', color: 'australian', label: 'Péronne',
        note: 'Australians break into the town, 1 September 1918' },
    } },
  { dir: '040-the-drocourt-queant-line', id: 'the-drocourt-queant-line',
    title: 'The Drocourt-Quéant Line', date: 'From 2 September 1918', when: '1918-09-02',
    bbox: [2.3, 49.25, 4.15, 50.55], battle: 'drocourt-queant-1918',
    zones: ['german-1918-09-08'],
    routes: ['canadian-corps-1918-08-arras-cambrai-road'],
    routeFiles: {
      // a reconstruction: the attack astride the Arras-Cambrai road, Monchy-le-Preux on 26 August and the Canadian
      // 4th Division between Dury and the road on 2 September; the line follows the road between them
      'canadian-corps-1918-08-arras-cambrai-road': route('The Canadian Corps along the Arras-Cambrai road to Dury, 26 August – 2 September 1918', 'canadian',
        [P.arras, [2.83, 50.281], [2.865, 50.272], P.monchy, [2.94, 50.256], [2.975, 50.248], P.dury]),
    },
    markers: {
      drocourt: { lnglat: P.drocourt, icon: 'shield', color: 'german', label: 'Drocourt',
        note: 'Northern end of the Drocourt-Quéant line, 1918' },
      queant: { lnglat: P.queant, icon: 'shield', color: 'german', label: 'Quéant',
        note: 'Southern end of the Drocourt-Quéant line, 1918' },
      'monchy-le-preux-1918-08': { lnglat: P.monchy, icon: 'flag', color: 'canadian', label: 'Monchy-le-Preux',
        note: 'Taken by the Canadians, 26 August 1918' },
      // a reconstruction: Craig puts the Canadian 4th Division between Dury and the road; the card stands here
      'dury-1918-09': { lnglat: P.dury, icon: 'flag', color: 'canadian', label: 'Dury',
        note: 'Canadians break the line by the village, 2 September 1918' },
    } },
  { dir: '050-saint-mihiel', id: 'saint-mihiel',
    title: 'Saint-Mihiel', date: '12–13 September 1918', when: '1918-09-12',
    bbox: [5.15, 48.75, 6.35, 49.25], battle: 'saint-mihiel-1918',
    zones: ['german-1918-09-16'],
    // the two divisions drive at once, from the south and the west face, and draw together
    routes: [['aef-1st-division-1918-09-vigneulles', 'aef-26th-division-1918-09-vigneulles']],
    routeFiles: {
      // a reconstruction: Carter puts the 1st Division at the western end of the IV Corps front, by
      // Xivray-et-Marvoisin, and the ABMC its meeting with the 26th at Vigneulles; the line north is inferred
      'aef-1st-division-1918-09-vigneulles': route('The American 1st Division from Xivray to Vigneulles, 12–13 September 1918', 'american',
        [P.xivray, [5.755, 48.91], [5.74, 48.945], P.vigneulles]),
      // a reconstruction: Carter gives the V Corps front on the western face from Mouilly and the 26th Division's
      // drive towards Vigneulles; its start near Mouilly and its line are inferred
      'aef-26th-division-1918-09-vigneulles': route('The American 26th Division from Mouilly to Vigneulles, 12–13 September 1918', 'american',
        [P.mouilly, [5.59, 49.05], [5.65, 49.015], P.vigneulles]),
    },
    markers: {
      'saint-mihiel': { lnglat: P.saintMihiel, icon: 'flag', color: 'german', label: 'Saint-Mihiel',
        note: "Town at the salient's tip on the Meuse, September 1918" },
      verdun: { lnglat: P.verdun, icon: 'castle', color: 'french', label: 'Verdun',
        note: 'Fortress the salient cut off from Nancy, 1918' },
      metz: { lnglat: P.metz, icon: 'castle', color: 'german', label: 'Metz',
        note: 'Fortress city Pershing hoped to take, September 1918' },
      vigneulles: { lnglat: P.vigneulles, icon: 'flag', color: 'american', label: 'Vigneulles',
        note: 'American 1st and 26th Divisions meet, 13 September 1918' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync('content/ww1-west-1918/.plan/050-amiens/text.yaml', 'utf8');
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
const flat = a => a.flatMap(x => Array.isArray(x) ? flat(x) : [x]);
const yamlMarker = (id, m) => {
  if (m.label.length > 30) throw new Error(`label of ${id} over 30`);
  if (m.note.length > 60) throw new Error(`note of ${id} over 60: ${m.note.length}`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Amiens"\n');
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
  const ids = flat(p.routes);
  if (ids.length) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    for (const id of ids) {
      if (!p.routeFiles[id]) throw new Error('no route file for ' + id);
      fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(p.routeFiles[id]) + '\n');
    }
  }
}
console.log('section 050: wrote', pages.length, 'pages');
