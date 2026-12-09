// Writes the page files, routes and markers of section 020, the-frontiers. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/020-the-frontiers/{pages,map,text}.yaml. The zones are the map
// keeper's (.plans/zones.mjs and shared/zones.yaml): this script lists them and draws none.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1914-1915';
const SEC = `${STORY}/pages/020-the-frontiers`;
const HEAD = '# Written by content/ww1-west-1914-1915/.plans/pages020.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their articles (town centres; a fort at the fort itself).
const P = {
  namur: [4.862, 50.460], andenne: [5.094, 50.490],
  marchovelette: [4.938, 50.505], maizeret: [4.998, 50.477], suarlee: [4.770, 50.486],
  arbre: [4.808, 50.373], bioul: [4.796, 50.335], ermeton: [4.725, 50.300], mariembourg: [4.525, 50.095],
  sedan: [4.940, 49.702], bertrix: [5.253, 49.855], neufchateau: [5.435, 49.841],
  longwy: [5.761, 49.519], arlon: [5.816, 49.683], rossignol: [5.488, 49.722], virton: [5.533, 49.568],
  // the forest is an area: the point stands in it between Bertrix and the Semois, on the Fourth Army's way (map.yaml)
  ardennes: [5.180, 49.800],
  charleroi: [4.444, 50.411], tamines: [4.607, 50.432], roselies: [4.537, 50.430], dinant: [4.912, 50.261],
  givet: [4.826, 50.138], philippeville: [4.543, 50.196],
  mons: [3.952, 50.454], nimy: [3.957, 50.474], obourg: [4.010, 50.475], jemappes: [3.889, 50.449],
  conde: [3.588, 50.452],
  // on the canal between Jemappes and Mariette, in the 5th Division's sector (map.yaml, claim 020.31)
  canal: [3.790, 50.457],
};

const route = (id, name, color, coords) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

const ZONES = ['germany-1914', 'occupied-1914-08-20', 'belgium-1914-08-20', 'france-1914-08-20', 'netherlands-1914'];

const pages = [
  { dir: '010-namur', id: 'namur',
    title: 'The Forts of Namur', date: '21 – 25 August 1914', when: '1914-08-21',
    bbox: [4.55, 50.22, 5.20, 50.58], battle: 'namur-1914',
    routes: ['belgian-4th-division-namur-1914'],
    routeFiles: {
      // sourced: the Belgian report (IV, '23rd August: Retreat of the Namur Division', and Plate 6). The column left
      // Namur south between the Sambre and the Meuse, bivouacked between Bioul and Arbre, lost its rearguard at
      // Ermeton-sur-Biert and went on to Mariembourg. It passes Arbre before Bioul, as they lie on the way; the roads
      // between the places are no source's.
      'belgian-4th-division-namur-1914': route('belgian-4th-division-namur-1914',
        'The Belgian 4th Division leaves Namur by Bioul and Ermeton-sur-Biert for Mariembourg, night of 23 August 1914', 'belgian',
        [P.namur, [4.845, 50.430], [4.825, 50.400], P.arbre, P.bioul, [4.760, 50.318], P.ermeton, [4.660, 50.240],
          [4.590, 50.170], P.mariembourg]),
    },
    markers: {
      'namur-citadel': { lnglat: P.namur, icon: 'castle', color: 'belgian', label: 'Namur',
        note: 'Fortress besieged, 21–25 August 1914' },
      andenne: { lnglat: P.andenne, icon: 'cross', color: 'german', label: 'Andenne',
        image: 'andenne-memorial', note: 'German troops kill 211 civilians, August 1914' },
      'fort-marchovelette': { lnglat: P.marchovelette, icon: 'castle', color: 'belgian', label: 'Fort de Marchovelette',
        note: 'Shelled from 21 August; gives up on 23 August 1914' },
      'fort-maizeret': { lnglat: P.maizeret, icon: 'castle', color: 'belgian', label: 'Fort de Maizeret',
        note: 'Shelled from 21 August; ruined by 22–23 August 1914' },
      'fort-suarlee': { lnglat: P.suarlee, icon: 'castle', color: 'belgian', label: 'Fort de Suarlée',
        note: 'One of the last forts; gives up on 25 August 1914' },
      'ermeton-sur-biert': { lnglat: P.ermeton, icon: 'shield-x', color: 'belgian', label: 'Ermeton-sur-Biert',
        note: 'Belgian rearguard cut off, night of 23–24 August 1914' },
    } },
  { dir: '020-the-ardennes', id: 'the-ardennes',
    title: 'Into the Ardennes', date: '21 – 23 August 1914', when: '1914-08-21',
    bbox: [4.75, 49.40, 6.05, 50.05], battle: 'the-ardennes-1914',
    // the two armies went forward on the same days: one leg
    routes: [['french-fourth-army-ardennes-1914', 'french-third-army-ardennes-1914']],
    routeFiles: {
      // reconstruction (map.yaml): Edmonds p. 42 gives the direction Neufchâteau and the line Bertrix–Tintigny; the
      // start at Sedan is inferred. The line crosses the Semois below Bouillon and runs on by Bertrix.
      'french-fourth-army-ardennes-1914': route('french-fourth-army-ardennes-1914',
        'The French Fourth Army goes north from Sedan into the Ardennes towards Neufchâteau, 21–22 August 1914', 'french',
        [P.sedan, [4.990, 49.745], [5.060, 49.790], [5.150, 49.825], P.bertrix, [5.340, 49.850], P.neufchateau]),
      // reconstruction (map.yaml): Edmonds p. 42 gives the direction Arlon; the start by Longwy is inferred, and the
      // line stops short, as a direction, a few kilometres north of Longwy: the V Corps met the Germans at Longwy
      // and the IV Corps near Virton on 22 August (claim 020.18); no source has the army near Arlon itself
      'french-third-army-ardennes-1914': route('french-third-army-ardennes-1914',
        'The French Third Army goes north from Longwy towards Arlon, 21–22 August 1914', 'french',
        [P.longwy, [5.770, 49.545], [5.780, 49.575]]),
    },
    markers: {
      'ardennes-forest': { lnglat: P.ardennes, icon: 'trees', color: 'belgian', label: 'Ardennes',
        note: 'French armies advance into the forest, 21 August 1914' },
      rossignol: { lnglat: P.rossignol, icon: 'shield-x', color: 'belgian', label: 'Rossignol',
        image: 'rossignol-cemetery', note: 'French Colonial Corps broken, 22 August 1914' },
      neufchateau: { lnglat: P.neufchateau, icon: 'shield', color: 'belgian', label: 'Neufchâteau',
        note: 'French colonial brigade thrown back, 22 August 1914' },
      virton: { lnglat: P.virton, icon: 'shield', color: 'belgian', label: 'Virton',
        note: 'French IV Corps thrown back, 22 August 1914' },
      longwy: { lnglat: P.longwy, icon: 'shield', color: 'french', label: 'Longwy',
        note: 'French V Corps thrown back, 22 August 1914' },
      sedan: { lnglat: P.sedan, icon: 'flag', color: 'french', label: 'Sedan',
        note: 'French Fourth Army ordered back to the Meuse, 24 August 1914' },
    } },
  { dir: '030-charleroi', id: 'charleroi',
    title: 'Charleroi and the Sambre', date: '21 – 23 August 1914', when: '1914-08-21',
    bbox: [4.25, 50.05, 5.05, 50.52], battle: 'charleroi-1914',
    routes: [],
    routeFiles: {},
    markers: {
      charleroi: { lnglat: P.charleroi, icon: 'shield', color: 'belgian', label: 'Charleroi',
        note: 'French X and III Corps on the Sambre, 21–22 August 1914' },
      tamines: { lnglat: P.tamines, icon: 'cross', color: 'belgian', label: 'Tamines',
        note: 'Sambre crossing forced; 383 civilians killed, August 1914' },
      roselies: { lnglat: P.roselies, icon: 'shield', color: 'belgian', label: 'Roselies',
        note: 'Sambre crossing forced by the Germans, 21 August 1914' },
      dinant: { lnglat: P.dinant, icon: 'cross', color: 'belgian', label: 'Dinant',
        image: 'dinant-ruins-1914', note: 'German Third Army crosses; 674 civilians killed, 23 Aug 1914' },
      givet: { lnglat: P.givet, icon: 'flag', color: 'french', label: 'Givet',
        note: 'Right end of the French line on the Meuse, 21 August 1914' },
      philippeville: { lnglat: P.philippeville, icon: 'flag', color: 'belgian', label: 'Philippeville',
        note: 'French Fifth Army ordered back past it, night of 23 August' },
    } },
  { dir: '040-mons', id: 'mons',
    title: 'Mons', date: '23 August 1914', when: '1914-08-23',
    bbox: [3.50, 50.33, 4.12, 50.55], battle: 'mons-1914',
    routes: [],
    routeFiles: {},
    markers: {
      mons: { lnglat: P.mons, icon: 'flag', color: 'belgian', label: 'Mons',
        note: 'Taken by the Germans, evening of 23 August 1914' },
      'mons-conde-canal': { lnglat: P.canal, icon: 'waves', color: 'belgian', label: 'Mons–Condé canal',
        note: 'Line of the British II Corps, 23 August 1914' },
      nimy: { lnglat: P.nimy, icon: 'shield', color: 'belgian', label: 'Nimy',
        image: 'nimy-bridge-1914', note: 'Royal Fusiliers leave the bridge, 2 p.m. 23 August 1914' },
      obourg: { lnglat: P.obourg, icon: 'shield', color: 'belgian', label: 'Obourg',
        note: 'German IX Corps attacks from 9 a.m., 23 August 1914' },
      jemappes: { lnglat: P.jemappes, icon: 'shield', color: 'belgian', label: 'Jemappes',
        note: 'German III Corps attacks from 11 a.m., 23 August 1914' },
      conde: { lnglat: P.conde, icon: 'flag', color: 'french', label: 'Condé',
        note: 'Western end of the British line, 23 August 1914' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/020-the-frontiers/text.yaml`, 'utf8');
function planSources(id) {
  const start = plan.indexOf(`\n  ${id}:\n`);
  if (start < 0) throw new Error('no text plan for ' + id);
  const next = plan.slice(start + 1).search(/\n  [a-z0-9-]+:\n/);
  const block = next < 0 ? plan.slice(start) : plan.slice(start, start + 1 + next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].trim().split('\n').map(l => JSON.parse(l.replace(/^\s*- /, '')));
}

for (const p of pages)
  for (const [id, m] of Object.entries(p.markers)) {
    if (m.label.length > 30) throw new Error(`label of ${id} is too long`);
    if (m.note && m.note.length > 60) throw new Error(`note of ${id} is too long: ${m.note.length}`);
  }

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Battles of the Frontiers"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: ${list(p.bbox)}\n`;
  y += `zones: ${list(ZONES)}\n`;
  if (p.routes.length) y += `routes: ${list(p.routes)}\n`;
  y += `markers: ${list(Object.keys(p.markers))}\n`;
  y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  let mk = HEAD;
  for (const [id, m] of Object.entries(p.markers)) {
    mk += `${id}:\n  lnglat: ${list(m.lnglat)}\n  icon: ${m.icon}\n  color: ${m.color}\n`;
    if (m.image) mk += `  image: ${m.image}\n`;
    mk += `  label: ${q(m.label)}\n`;
    if (m.note) mk += `  note: ${q(m.note)}\n`;
    if (m.rank) mk += `  rank: ${m.rank}\n`;
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), mk);
  const rdir = path.join(dir, 'routes');
  if (Object.keys(p.routeFiles).length) {
    fs.mkdirSync(rdir, { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles))
      fs.writeFileSync(path.join(rdir, id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('wrote', pages.length, 'pages to', SEC);
