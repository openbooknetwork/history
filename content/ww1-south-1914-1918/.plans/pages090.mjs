// Writes the page files, routes and markers of section 090, dobro-pole. Run from the repo root:
//   node content/ww1-south-1914-1918/.plans/pages090.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-south-1914-1918/.plan/090-dobro-pole/{pages,map,text,battles}.yaml. The phase pages
// of Dobro Pole (dobro-pole-the-assault, dobro-pole-the-breakthrough) are the battle implementor's: the numbers 040
// and 050 are left for them.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-south-1914-1918';
const SEC = `${STORY}/pages/090-dobro-pole`;
const HEAD = '# Written by content/ww1-south-1914-1918/.plans/pages090.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places. Towns as the zone generator (zones.mjs) has them; the battle sites as their Wikipedia articles give them
// ({{coord}} of Battle_of_Skra-di-Legen, Battle_of_Dobro_Pole, Second_Battle_of_the_Piave_River). The heights of
// the Moglena front and of Doiran have no coordinates in any source read: they are placed by the order the sources
// give (the Sokol west of Dobro Pole, Kravica and the Vetrenik east of it; the P Ridge north-west of the lake, the
// Grand Couronné by the lake's west shore, the Blaga Planina north of the lake), near the card's site.
const P = {
  skra: [22.394, 41.089],
  montello: [12.13, 45.81], sanDona: [12.567, 45.633], asiago: [11.51, 45.875],
  dobroPole: [21.885, 41.035], sokol: [21.845, 41.03], kravica: [21.915, 41.045], vetrenik: [21.95, 41.06],
  pipRidge: [22.63, 41.25], grandCouronne: [22.69, 41.195], blagaPlanina: [22.79, 41.27],
  skopje: [21.43, 42.00], prilep: [21.55, 41.35], stip: [22.20, 41.74], salonika: [22.94, 40.64],
  // the French cavalry's march, by the Wikipedia articles of Pletvar, Izvor (Caska), Drenovo and Stari Grad
  // (Caska), Aldinci and Dracevo (Skopje)
  babunaPass: [21.652, 41.369], izvor: [21.697, 41.555], drenovo: [21.70, 41.617], aldinci: [21.429, 41.802],
  dracevo: [21.517, 41.933],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const MACEDONIA = ['greece-1914', 'bulgaria-1914', 'bulgaria-occupied-serbia-1916', 'serbia-monastir-1916',
  'austria-hungary-occupied-1916'];
const FALLS = 'Falls, Military Operations Macedonia vol. 2';
const VILLARI = 'Villari, The Macedonian Campaign';

const pages = [
  { dir: '010-skra-di-legen', id: 'skra-di-legen',
    title: 'The Greeks at Skra-di-Legen', date: '29 – 30 May 1918', when: ['1918-05-29', '1918-05-30'],
    bbox: [21.9, 40.85, 22.9, 41.35], battle: 'skra-1918', zones: MACEDONIA, routes: [], routeFiles: {},
    markers: {
      'skra-di-legen': { lnglat: P.skra, icon: 'mountain', color: 'greece', label: 'Skra-di-Legen',
        note: 'Stormed by Greek divisions at dawn, 30 May 1918' },
    },
    sources: [`${FALLS}, ch. III and V`, `${VILLARI}, ch. XII and XIII`,
      "1914-1918-online, 'Greece': the war of 1917 and 1918", "Wikipedia, 'Battle of Skra-di-Legen'"] },
  { dir: '020-the-piave-1918', id: 'the-piave-1918',
    title: 'The Last Austro-Hungarian Offensive', date: '15 – 23 June 1918', when: ['1918-06-15', '1918-06-23'],
    bbox: [11.3, 45.45, 12.85, 46.05], battle: 'piave-1918',
    zones: ['austria-hungary-1914', 'italy-1917', 'austria-hungary-occupied-venetia'], routes: [], routeFiles: {},
    markers: {
      montello: { lnglat: P.montello, icon: 'mountain', color: 'austria-hungary', label: 'the Montello',
        image: 'piave-crossing-1918', note: 'Taken by two Austro-Hungarian divisions, 15 June 1918' },
      'lower-piave': { lnglat: P.sanDona, icon: 'flag', color: 'austria-hungary', label: 'San Donà',
        note: 'The XXIII Corps crosses the lower Piave, 15 June 1918' },
      'asiago-plateau-1918': { lnglat: P.asiago, icon: 'shield', color: 'italy', label: 'the Asiago plateau',
        note: 'Attack thrown back by the end of the day, 15 June 1918' },
    },
    sources: ['Edmonds, Military Operations Italy, ch. XVI',
      'Rauchensteiner, The First World War and the End of the Habsburg Monarchy, The June Battle in Veneto',
      "1914-1918-online, 'Piave, Battles of': the battle of June 1918",
      "1914-1918-online, 'Warfare 1914-1918 (Italy)': 1918"] },
  { dir: '030-dobro-pole-eve', id: 'dobro-pole-eve',
    title: 'Dobro Pole: the Eve', date: '14 – 15 September 1918', when: ['1918-09-14', '1918-09-15'],
    bbox: [21.65, 40.9, 22.15, 41.2], battle: 'dobro-pole-1918', zones: MACEDONIA, routes: [], routeFiles: {},
    markers: {
      'dobro-pole': { lnglat: P.dobroPole, icon: 'mountain', color: 'bulgaria', label: 'Dobro Pole',
        image: 'dobro-pole-heights', note: 'The French 122nd Division faces it, 14 September 1918' },
      sokol: { lnglat: P.sokol, icon: 'mountain', color: 'bulgaria', label: 'the Sokol',
        note: 'The western end of the front of attack, September 1918' },
      kravica: { lnglat: P.kravica, icon: 'mountain', color: 'bulgaria', label: 'Kravica',
        note: 'The French 17th Colonial Division faces it, 14 September' },
      vetrenik: { lnglat: P.vetrenik, icon: 'mountain', color: 'bulgaria', label: 'the Vetrenik',
        note: 'The Serbian Šumadija Division faces it, 14 September 1918' },
    },
    sources: [`${FALLS}, ch. VII and the opening of ch. VIII`, `${VILLARI}, ch. XIV`,
      "1914-1918-online, 'Bulgaria': 1918", "Wikipedia, 'Battle of Dobro Pole'"] },
  { dir: '060-doiran-1918', id: 'doiran-1918',
    title: 'Doiran, 1918', date: '18 – 19 September 1918', when: ['1918-09-18', '1918-09-19'],
    bbox: [22.5, 41.1, 22.95, 41.4], battle: 'doiran-1918',
    zones: ['greece-1914', 'bulgaria-1914', 'bulgaria-occupied-serbia-1916'], routes: [], routeFiles: {},
    markers: {
      'pip-ridge': { lnglat: P.pipRidge, icon: 'mountain', color: 'bulgaria', label: 'the P Ridge',
        image: 'doiran-hills-1918', note: 'British and Greek attacks fail, 18 – 19 September 1918' },
      'grand-couronne': { lnglat: P.grandCouronne, icon: 'shield', color: 'bulgaria', label: 'the Grand Couronné',
        note: 'Held by the Bulgarian 9th (Pleven) Division, September 1918' },
      'blaga-planina': { lnglat: P.blagaPlanina, icon: 'mountain', color: 'bulgaria', label: 'the Blaga Planina',
        note: 'Attacked by the British XVI Corps, 18 September 1918' },
    },
    sources: [`${FALLS}, ch. IX and X`, `${VILLARI}, ch. XV`, "1914-1918-online, 'Bulgaria': 1918",
      "Wikipedia, 'Battle of Doiran (1918)'"] },
  { dir: '070-bulgaria-leaves-the-war', id: 'bulgaria-leaves-the-war',
    title: 'Bulgaria Leaves the War', date: '29 – 30 September 1918', when: ['1918-09-29', '1918-09-30'],
    bbox: [20.9, 40.5, 23.2, 42.2], zones: [...MACEDONIA, 'albania-1915'],
    routes: ['french-cavalry-1918-skopje'],
    routeFiles: {
      // Falls, vol. 2, ch. XI, gives the march in order: from Prilep to the Babuna Pass, Izvor (25 September),
      // off the Veles road at Starigrad, over the mountains by Drenovo (26 September), the Kadina gorge near
      // Aldinci, Dracevo by the railway (28 September), Skopje (29 September). Places by their Wikipedia
      // coordinates: the pass at Pletvar, on the Prilep-Veles road; Starigrad and Drenovo share one point there
      'french-cavalry-1918-skopje': route('french-cavalry-1918-skopje',
        "Jouinot-Gambetta's French cavalry ride from Prilep to Skopje, 23 – 29 September 1918", 'france',
        [P.prilep, P.babunaPass, P.izvor, P.drenovo, P.aldinci, P.dracevo, P.skopje]),
    },
    markers: {
      uskub: { lnglat: P.skopje, icon: 'flag', color: 'france', label: 'Skopje', image: 'skopje-1918',
        note: 'Taken by French cavalry at dawn, 29 September 1918' },
      prilep: { lnglat: P.prilep, icon: 'flag', color: 'france', label: 'Prilep',
        note: 'French cavalry ride in, 23 September 1918' },
      stip: { lnglat: P.stip, icon: 'flag', color: 'serbia', label: 'Štip',
        note: 'Serbian troops enter the town, 26 September 1918' },
      'salonika-armistice': { lnglat: P.salonika, icon: 'scroll-text', color: 'greece', label: 'Salonika',
        note: 'Bulgaria signs the armistice, night of 29 September 1918' },
    },
    sources: [`${FALLS}, ch. X and XI`, `${VILLARI}, ch. XV`,
      'Gordon-Smith, From Serbia to Jugoslavia, part II, ch. IX',
      "1914-1918-online, 'Warfare 1914-1918 (South East Europe)': 1918"] },
];

const list = a => '[' + a.join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Dobro Pole"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: { from: ${p.when[0]}, to: ${p.when[1]} }\n` +
    `bbox: [${p.bbox.join(', ')}]\nzones: ${list(p.zones)}\nroutes: ${list(p.routes)}\n` +
    `markers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // the sources are the writer's once written: a rerun keeps them
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + p.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  if (Object.keys(p.routeFiles).length) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles)) {
      fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
    }
  }
}
console.log('section 090: wrote', pages.length, 'pages');
