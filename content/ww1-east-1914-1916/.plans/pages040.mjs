// Writes the page files, routes and markers of section 040, winter-1915. Run from the repo root:
//   node content/ww1-east-1914-1916/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-east-1914-1916/.plan/040-winter-1915/{pages,map}.yaml. No battle of the section
// has phase pages, so the pages run 010 to 040 with no gap.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-east-1914-1916';
const SEC = `${STORY}/pages/040-winter-1915`;
const HEAD = '# Written by content/ww1-east-1914-1916/.plans/pages040.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the coordinates of each place's Wikipedia article (fetched 18 December 2026), the same as the zone
// generator's points (zones.mjs) where it has the place.
const P = {
  lupkow: [22.033, 49.25], uzsok: [22.888, 49.003], przemysl: [22.77, 49.78],
  kolomea: [25.04, 48.53], czernowitz: [25.933, 48.3], stanislau: [24.71, 48.923],
  johannisburg: [21.80, 53.617], lyck: [22.362, 53.821], suwalki: [22.929, 54.099], augustow: [22.979, 53.844],
  // the article of the Augustów Primeval Forest; no source places the surrender (040.18): a reconstruction
  augustowForest: [23.345, 53.89],
  przasnysz: [20.883, 53.017],
  // no source gives the road of the sortie (040.34): a few kilometres east of the fort ring, a reconstruction
  przemyslBreakout: [22.92, 49.79],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-carpathian-winter', id: 'carpathian-winter',
    title: 'Death in the Carpathians', date: '23 January – April 1915', when: '1915-01-23',
    bbox: [21.0, 47.8, 26.6, 50.2], battle: 'carpathians-1915',
    zones: ['germany-dec-1914', 'austria-hungary-dec-1914', 'russia-dec-1914', 'romania-1914', 'russia-occupied-dec-1914',
      'central-powers-occupied-dec-1914'],
    routes: [], routeFiles: {},
    markers: {
      'lupkow-pass': { lnglat: P.lupkow, icon: 'mountain', color: 'austria-hungary', label: 'Łupków Pass',
        note: 'West end of the Second Army\'s attack, 27 February 1915' },
      'uzsok-pass': { lnglat: P.uzsok, icon: 'mountain', color: 'austria-hungary', label: 'Uzsok Pass',
        note: 'East end of the Second Army\'s attack, 27 February 1915' },
      'przemysl-relief': { lnglat: P.przemysl, icon: 'castle', color: 'austria-hungary', label: 'Przemyśl', rank: 1,
        note: 'The besieged fortress the offensive must free, 1915' },
      'kolomea-1915': { lnglat: P.kolomea, icon: 'flag', color: 'austria-hungary', label: 'Kolomea',
        note: 'Taken back by Pflanzer-Baltin, 18 February 1915' },
      'czernowitz-1915': { lnglat: P.czernowitz, icon: 'flag', color: 'austria-hungary', label: 'Czernowitz',
        note: 'Taken back by Pflanzer-Baltin, February 1915' },
      'stanislau-1915': { lnglat: P.stanislau, icon: 'shield', color: 'russia', label: 'Stanislau',
        note: 'Pflanzer-Baltin\'s next goal, February 1915' },
    } },
  { dir: '020-winter-battle-masuria', id: 'winter-battle-masuria',
    title: 'The Winter Battle in Masuria', date: '7 – 22 February 1915', when: '1915-02-07',
    bbox: [21.3, 53.2, 23.8, 54.5], battle: 'masurian-lakes-1915',
    zones: ['germany-dec-1914', 'russia-dec-1914', 'russia-occupied-dec-1914', 'central-powers-occupied-dec-1914'],
    routes: ['german-1915-masuria'],
    routeFiles: {
      // a reconstruction (map.yaml): the three places in the order of their dates, Johannisburg on 7 February
      // (Knox), Lyck on the 14th and Augustów after it (Ludendorff); the bends keep the line on land between the
      // Masurian lakes and follow the land east from Lyck, and no source gives the roads
      'german-1915-masuria': route('The German southern wing drives from Johannisburg by Lyck to Augustów, February 1915',
        'germany', [P.johannisburg, [21.95, 53.63], [22.10, 53.66], [22.25, 53.75], P.lyck, [22.55, 53.83],
          [22.78, 53.84], P.augustow]),
    },
    markers: {
      'johannisburg-1915': { lnglat: P.johannisburg, icon: 'swords', color: 'germany', label: 'Johannisburg',
        note: 'The German Eighth Army breaks in, 7 February 1915' },
      'lyck-1915': { lnglat: P.lyck, icon: 'flag', color: 'germany', label: 'Lyck',
        note: 'Falls to the Germans, 14 February 1915' },
      'suwalki-1915': { lnglat: P.suwalki, icon: 'flag', color: 'germany', label: 'Suwałki',
        note: 'Taken by the Germans, 16 February 1915' },
      'augustow-1915': { lnglat: P.augustow, icon: 'flag', color: 'germany', label: 'Augustów', rank: 1,
        note: 'Reached by the Germans, 16–17 February 1915' },
      'augustow-forest': { lnglat: P.augustowForest, icon: 'trees', color: 'germany', label: 'Augustów forest',
        image: 'augustow-forest-1915',
        note: 'The Russian 20th Corps gives up, 22 February 1915' },
    } },
  { dir: '030-przasnysz', id: 'przasnysz',
    title: 'Przasnysz', date: 'February 1915', when: '1915-02-07',
    bbox: [19.8, 52.2, 22.2, 53.5], battle: 'przasnysz-1915',
    zones: ['germany-dec-1914', 'russia-dec-1914', 'central-powers-occupied-dec-1914', 'russia-occupied-dec-1914'],
    routes: [], routeFiles: {},
    markers: {
      'przasnysz-feb-1915': { lnglat: P.przasnysz, icon: 'flag', color: 'russia', label: 'Przasnysz',
        note: 'Stormed 24 February 1915, retaken by Russians on 27th' },
    } },
  { dir: '040-fall-of-przemysl', id: 'fall-of-przemysl',
    title: 'The Fall of Przemyśl', date: '22 March 1915', when: '1915-03-22',
    bbox: [22.4, 49.6, 23.2, 49.95], battle: 'przemysl-1915',
    zones: ['austria-hungary-mar-1915', 'russia-1914', 'russia-occupied-mar-1915'],
    routes: [], routeFiles: {},
    markers: {
      'przemysl-forts': { lnglat: P.przemysl, icon: 'castle', color: 'russia', label: 'Przemyśl', rank: 1,
        note: 'The fortress gives up, 22 March 1915' },
      'przemysl-breakout': { lnglat: P.przemyslBreakout, icon: 'arrow-right', color: 'austria-hungary',
        label: 'Breakout to the east', note: 'The garrison\'s sortie is driven back, 19 March 1915' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`, one line of JSON).
const plan = fs.readFileSync(`${STORY}/.plan/040-winter-1915/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no plan for ' + id);
  const rest = plan.slice(at + 1);
  const m = rest.match(/\n    sources: (\[.*\])\n/);
  if (!m) throw new Error('no sources for ' + id);
  return JSON.parse(m[1]);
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Winter of 1915"\n');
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
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 040: wrote', pages.length, 'pages');
