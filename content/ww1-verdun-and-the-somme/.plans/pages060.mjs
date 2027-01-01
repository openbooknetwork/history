// Writes the page files, routes and markers of section 060, the-autumn. Run from the repo root:
//   node content/ww1-verdun-and-the-somme/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-verdun-and-the-somme/.plan/060-the-autumn/{pages,map,text}.yaml. The zones are the
// map keeper's (zones.mjs); the places that zones.mjs has are taken from its table, so a marker stands where the
// zone tests put the place.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-verdun-and-the-somme';
const SEC = `${STORY}/pages/060-the-autumn`;
const HEAD = '# Written by content/ww1-verdun-and-the-somme/.plans/pages060.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

const P = {
  // zones.mjs, P
  le_transloy: [2.89, 50.065], eaucourt: [2.79, 50.07], le_sars: [2.776, 50.071], butte: [2.795, 50.086],
  sailly_saillisel: [2.92, 50.04], schwaben: [2.684, 50.066], saint_quentin: [3.29, 49.85], laon: [3.62, 49.56],
  fort_douaumont: [5.438, 49.217], fort_vaux: [5.47, 49.20], thiaumont: [5.41, 49.209], fleury: [5.432, 49.195],
  beaumont_hamel: [2.655, 50.086], beaucourt: [2.69, 50.088], st_pierre_divion: [2.675, 50.074], serre: [2.662, 50.103],
  grandcourt: [2.71, 50.083],
  // Regina Trench ran north of Courcelette (060.9) from near Stuff Redoubt eastwards; no source names a point on it,
  // so the marker stands at its middle, inside the line zones.mjs draws for October (Regina British but its east end)
  regina: [2.74, 50.072],
  // the Haudromont quarries, in the ravine west of Douaumont village; the Damloup battery on the height south-west of
  // Damloup, east of Fort Vaux
  haudromont: [5.414, 49.216], damloup: [5.487, 49.193],
  // Redan Ridge, between Beaumont-Hamel and Serre (060.40): the marker stands at its middle
  redan: [2.66, 50.095],
  // the Hawthorn Ridge crater, west of Beaumont-Hamel
  hawthorn: [2.6475, 50.0835],
  // the ends of the Siegfried Line as the article names them (060.15)
  neuville_vitasse: [2.822, 50.248], cerny: [3.666, 49.438],
  // the Aisne east of Soissons, which the article gives between Laon and Cerny: drawn at Condé-sur-Aisne
  aisne_conde: [3.48, 49.40],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-mud-on-the-somme', id: 'mud-on-the-somme',
    title: 'Mud on the Somme', date: 'October 1916', when: '1916-10-01',
    bbox: [2.45, 49.35, 3.85, 50.35],
    zones: ['german-1916-10', 'france-1916-10'],
    routes: ['siegfried-line-1916'],
    routeFiles: {
      // sourced: the towns are the Hindenburg Line article's (060.15); the line between them is drawn straight. A line
      // under construction, so dashed and with no arrows, and no zone: no German-held land moved behind it until 1917
      'siegfried-line-1916': route('The Hindenburg Line, being built from 27 September 1916', 'german',
        [P.neuville_vitasse, P.saint_quentin, P.laon, P.aisne_conde, P.cerny], { style: 'dashed', arrows: false }),
    },
    markers: {
      'le-transloy': { lnglat: P.le_transloy, icon: 'shield', color: 'german', label: 'Le Transloy', rank: 2,
        note: 'British attacks towards it stall, October 1916' },
      'eaucourt': { lnglat: P.eaucourt, icon: 'flag', color: 'british', label: "Eaucourt-l'Abbaye", rank: 1,
        note: 'London battalions sweep through, 1 October 1916' },
      'le-sars': { lnglat: P.le_sars, icon: 'flag', color: 'british', label: 'Le Sars', rank: 2,
        note: 'Taken by the British on 7 October 1916' },
      'butte-de-warlencourt': { lnglat: P.butte, icon: 'eye', color: 'german', label: 'Butte de Warlencourt', rank: 3,
        image: 'butte-de-warlencourt-1916',
        note: 'German lookout mound, attacked in vain in October 1916' },
      'sailly-saillisel': { lnglat: P.sailly_saillisel, icon: 'flag', color: 'french', label: 'Sailly-Saillisel', rank: 2,
        note: "The French Sixth Army's hardest fight, October 1916" },
      'schwaben-redoubt-october': { lnglat: P.schwaben, icon: 'shield', color: 'british', label: 'Schwaben Redoubt', rank: 2,
        note: 'The British Reserve Army fights for it, October 1916' },
      'regina-trench': { lnglat: P.regina, icon: 'shovel', color: 'british', label: 'Regina Trench', rank: 1,
        note: 'Held by the British but its east end, 21 October 1916' },
    } },
  { dir: '020-douaumont-retaken', id: 'douaumont-retaken',
    title: 'Douaumont Retaken', date: '24 October – 2 November 1916', when: '1916-10-24',
    bbox: [5.34, 49.15, 5.53, 49.25],
    zones: ['german-1916-11-02', 'france-1916-11-02'],
    routes: [], routeFiles: {},
    battle: 'douaumont-vaux-1916',
    markers: {
      'douaumont-october': { lnglat: P.fort_douaumont, icon: 'castle', color: 'french', label: 'Fort Douaumont', rank: 3,
        note: 'Retaken by the French, 24 October 1916' },
      'vaux-november': { lnglat: P.fort_vaux, icon: 'castle', color: 'french', label: 'Fort Vaux', rank: 2,
        note: 'Found empty by the French, 2 November 1916' },
      'thiaumont-october': { lnglat: P.thiaumont, icon: 'castle', color: 'french', label: 'Ouvrage de Thiaumont', rank: 1,
        note: 'Retaken by the French, 24 October 1916' },
      'fleury-october': { lnglat: P.fleury, icon: 'house', color: 'french', label: 'Fleury-devant-Douaumont', rank: 1,
        note: 'The French hold the ruins, 24 October 1916' },
      'haudromont': { lnglat: P.haudromont, icon: 'pickaxe', color: 'french', label: 'Haudromont quarries', rank: 1,
        note: 'Taken on the French left, 24 October 1916' },
      'damloup': { lnglat: P.damloup, icon: 'crosshair', color: 'french', label: 'Damloup battery', rank: 1,
        note: 'Taken on the French right, 24 October 1916' },
    } },
  { dir: '030-the-ancre', id: 'the-ancre',
    title: 'The Ancre', date: '13 – 18 November 1916', when: '1916-11-13',
    bbox: [2.6, 50.04, 2.77, 50.125],
    zones: ['german-1916-11-18', 'france-1916-11-18'],
    // the two corps attacked together on 13 November: one leg
    routes: [['ancre-v-corps-1916', 'ancre-ii-corps-1916']],
    routeFiles: {
      // reconstruction: V Corps from the line by Hawthorn Crater (060.37, 060.46) to Beaumont-Hamel on the 13th and
      // Beaucourt on the 14th (060.38, 060.45); the article gives the places and no path, so the line joins them in order
      'ancre-v-corps-1916': route('British V Corps attacks north of the Ancre, 13–14 November 1916', 'british',
        [P.hawthorn, P.beaumont_hamel, P.beaucourt]),
      // reconstruction: II Corps from the Schwaben Redoubt (060.44) to Saint-Pierre-Divion, taken on 13 November (060.45)
      'ancre-ii-corps-1916': route('British II Corps attacks south of the Ancre, 13 November 1916', 'british',
        [P.schwaben, P.st_pierre_divion]),
    },
    battle: 'ancre-1916',
    markers: {
      'beaumont-hamel': { lnglat: P.beaumont_hamel, icon: 'flag', color: 'british', label: 'Beaumont-Hamel', rank: 2,
        note: 'Taken by the 51st (Highland) Division, 13 November 1916' },
      'beaucourt': { lnglat: P.beaucourt, icon: 'flag', color: 'british', label: "Beaucourt-sur-l'Ancre", rank: 2,
        note: 'Taken by the Royal Naval Division, 14 November 1916' },
      'st-pierre-divion': { lnglat: P.st_pierre_divion, icon: 'flag', color: 'british', label: 'Saint-Pierre-Divion', rank: 2,
        note: 'British take it with 1,380 prisoners, 13 November 1916' },
      'serre-november': { lnglat: P.serre, icon: 'shield', color: 'german', label: 'Serre', rank: 3,
        note: 'British attack fails in waist-deep mud, 13 November 1916' },
      'redan-ridge': { lnglat: P.redan, icon: 'mountain', color: 'british', label: 'Redan Ridge', rank: 1,
        note: 'British 2nd Division gains part of it, 13 November 1916' },
      'grandcourt': { lnglat: P.grandcourt, icon: 'snowflake', color: 'german', label: 'Grandcourt', rank: 1,
        note: 'Allied troops reach its edge in snow, 18 November 1916' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`, one flow list).
const plan = fs.readFileSync(`${STORY}/.plan/060-the-autumn/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page ' + id);
  const m = plan.slice(at).match(/\n    sources: (\[.*\])\n/);
  if (!m) throw new Error('no sources for ' + id);
  return JSON.parse(m[1]);
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  for (const [k, n] of [['label', 30], ['note', 60]]) {
    if (m[k].length > n) throw new Error(`${id}: ${k} longer than ${n}`);
  }
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Autumn"\n');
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
  const routesDir = path.join(dir, 'routes');
  fs.rmSync(routesDir, { recursive: true, force: true });
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(routesDir, { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(routesDir, id + '.geojson'), JSON.stringify({ ...f, properties: { id, ...f.properties } }) + '\n');
  }
}
console.log('section 060: wrote', pages.length, 'pages');
