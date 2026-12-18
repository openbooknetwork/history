// Writes the page files, routes and markers of section 050, gorlice-tarnow. Run from the repo root:
//   node content/ww1-east-1914-1916/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-east-1914-1916/.plan/050-gorlice-tarnow/{pages,map,text}.yaml. The three phase pages
// of gorlice-tarnow-1915 are the battle implementor's: the numbers 020 to 040 are left for them. The zones are the
// map keeper's (zones.mjs).
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-east-1914-1916';
const NAME = '050-gorlice-tarnow';
const SEC = `${STORY}/pages/${NAME}`;
const HEAD = `# Written by ${STORY}/.plans/pages050.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places. Berlin, Gorlice, Tarnów and Lemberg take the zone generator's points (zones.mjs, T); Berlin's is also
// the plan's (13.40 E 52.52 N). Grybów, Magierów (Maheriv), Gródek (Horodok) and Borysław (Boryslav) take their
// points from OpenStreetMap (Nominatim, December 2026), since no file of the story gives them.
const P = {
  berlin: [13.40, 52.52], gorlice: [21.16, 49.66], tarnow: [20.99, 50.01], lemberg: [24.03, 49.84],
  grybow: [20.945, 49.625], magierow: [23.699, 50.109], grodek: [23.647, 49.785], boryslaw: [23.414, 49.282],
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates } });

const pages = [
  { dir: '010-gorlice-tarnow', id: 'gorlice-tarnow',
    title: 'Gorlice–Tarnów', date: 'April – 2 May 1915', when: '1915-04-14',
    bbox: [12.8, 48.6, 24.6, 53.0], battle: 'gorlice-tarnow-1915',
    zones: ['germany-1914', 'austria-hungary-mar-1915', 'russia-dec-1914', 'central-powers-occupied-dec-1914',
      'russia-occupied-mar-1915'],
    // no route: no source gives the trains' way east (map.yaml)
    routes: [],
    routeFiles: {},
    markers: {
      // shared with the breakthrough page, of another `when`: a label and no note
      gorlice: { lnglat: P.gorlice, icon: 'map-pin', label: 'Gorlice' },
      tarnow: { lnglat: P.tarnow, icon: 'map-pin', label: 'Tarnów' },
      'berlin-1915': { lnglat: P.berlin, icon: 'landmark', color: 'germany', label: 'Berlin',
        note: 'Franz Conrad von Hötzendorf meets Falkenhayn, 14 April 1915' },
      // reconstruction (map.yaml): the middle station of Muczyn–Grybów–Bochnia, the nearest to Gorlice
      'eleventh-army-arrives': { lnglat: P.grybow, icon: 'train-front', color: 'germany', label: 'Grybów',
        note: "The German Eleventh Army's trains unload, April 1915" },
    } },
  { dir: '050-lemberg-retaken', id: 'lemberg-retaken',
    title: 'Lemberg Retaken', date: '13 – 22 June 1915', when: '1915-06-13',
    bbox: [21.8, 48.9, 25.0, 50.6],
    zones: ['austria-hungary-jun-1915', 'russia-dec-1914', 'central-powers-occupied-dec-1914',
      'russia-occupied-jun-1915'],
    routes: ['mackensen-1915-lemberg'],
    routeFiles: {
      // reconstruction (map.yaml): no source gives the road, so the line joins the three places the sources give
      'mackensen-1915-lemberg': route(
        "August von Mackensen's group advances from Magierów by Gródek to Lemberg, 13 – 22 June 1915", 'germany',
        [P.magierow, [23.66, 49.95], P.grodek, [23.84, 49.81], P.lemberg]),
    },
    markers: {
      magierow: { lnglat: P.magierow, icon: 'flag', color: 'austria-hungary', label: 'Magierów',
        note: "August von Mackensen's group attacks, 13 June 1915" },
      'grodek-1915': { lnglat: P.grodek, icon: 'shield', color: 'russia', label: 'Gródek',
        note: 'The Germans reach the Russian line, 17 June 1915' },
      'lemberg-1915': { lnglat: P.lemberg, icon: 'castle', color: 'austria-hungary', label: 'Lemberg', rank: 1,
        image: 'lemberg-june-1915', note: 'Austro-Hungarian troops enter the city, 22 June 1915' },
      // reconstruction (map.yaml): the field stands on Borysław
      'galician-oil': { lnglat: P.boryslaw, icon: 'droplet', color: 'austria-hungary', label: 'Borysław',
        image: 'galician-oil-derricks', note: 'Oil field back with the Central Powers, June 1915' },
    } },
];

// The sources of each page, from the files its plan reads (text.yaml, each page's `files`), in the forms the
// story's other sections give them.
const RAUCH = 'Manfried Rauchensteiner, The First World War and the End of the Habsburg Monarchy, 1914–1918 (2014)';
const sources = {
  'gorlice-tarnow': [
    `${RAUCH}, ch. 8`,
    'Erich von Falkenhayn, General Headquarters, 1914–1916, and its Critical Decisions (1919), ch. V',
    "Richard Lein, 'Offensive, Gorlice-Tarnow', 1914-1918-online",
    "Wikipedia, 'Gorlice–Tarnów offensive'",
  ],
  'lemberg-retaken': [
    "Wikipedia, 'Gorlice–Tarnów offensive'",
    'Alfred Knox, With the Russian Army, 1914–1917, vol. 1 (1921), ch. VIII',
    "Richard Lein, 'Offensive, Gorlice-Tarnow', 1914-1918-online",
    `${RAUCH}, ch. 12`,
  ],
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30 || (m.note ?? '').length > 60) throw new Error(`${id}: label or note too long`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Gorlice–Tarnów"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // The writer or a reviewer may change the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + sources[p.id].map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 050: wrote', pages.length, 'pages');
