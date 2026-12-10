// Writes the page files and markers of section 060, the-autumn. Run from the repo root:
//   node content/ww1-verdun-and-the-somme/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-verdun-and-the-somme/.plan/060-the-autumn/{pages,map,text}.yaml. The section has no
// routes, and neither battle has phase pages, so the page numbers leave no gap.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-verdun-and-the-somme';
const SEC = `${STORY}/pages/060-the-autumn`;
const HEAD = '# Written by content/ww1-verdun-and-the-somme/.plans/pages060.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places. The forts take the coordinates of their articles (Fort_Douaumont.wiki, Fort_Vaux.wiki); the rest stand at
// the village or the site the plan names.
const P = {
  leTransloy: [2.887, 50.056], leSars: [2.785, 50.068], bapaume: [2.851, 50.104],
  // the mound beside the Albert–Bapaume road, north-east of Le Sars
  butte: [2.7955, 50.0785],
  // the site north of Thiepval
  schwaben: [2.6815, 50.0625],
  // reconstruction: one point at the trench's middle, north of Courcelette (map.yaml)
  regina: [2.742, 50.071],
  // reconstruction: a point on the line's course from Arras to Saint-Quentin (map.yaml), at Bullecourt, which
  // Hindenburg_Line.wiki shows on the line ("The Hindenburg Line at Bullecourt")
  hindenburg: [2.927, 50.192],
  fortDouaumont: [5.4383, 49.2169], fortVaux: [5.47, 49.2],
  douaumontVillage: [5.424, 49.2215], thiaumont: [5.4065, 49.2075], verdun: [5.385, 49.16],
  beaumontHamel: [2.6575, 50.0847], beaucourt: [2.6858, 50.0817], serre: [2.662, 50.107],
  stPierreDivion: [2.674, 50.069], grandcourt: [2.7136, 50.0767],
  // a label on the river between Beaucourt and St Pierre Divion
  ancre: [2.679, 50.075],
};

const pages = [
  { dir: '010-mud-on-the-somme', id: 'mud-on-the-somme',
    title: 'Mud on the Somme', date: 'October 1916', when: '1916-10-01',
    bbox: [2.4, 49.75, 3.5, 50.35],
    zones: ['france-1916-10', 'germany-1916-10'],
    markers: {
      'le-transloy': { lnglat: P.leTransloy, icon: 'map-pin', color: 'germany', label: 'Le Transloy',
        note: 'Attacked by the Fourth Army on 7, 12 and 18 October 1916' },
      'le-sars': { lnglat: P.leSars, icon: 'flag', color: 'britain', label: 'Le Sars',
        note: 'Taken by the British, 7 October 1916' },
      'butte-de-warlencourt': { lnglat: P.butte, icon: 'mountain', color: 'germany', label: 'Butte de Warlencourt',
        image: 'butte-de-warlencourt-1916', note: 'German observers see all round from it, October 1916' },
      'schwaben-redoubt': { lnglat: P.schwaben, icon: 'shield', color: 'britain', label: 'Schwaben Redoubt',
        note: 'Fought for in the rain through October 1916' },
      'regina-trench': { lnglat: P.regina, icon: 'shovel', color: 'britain', label: 'Regina Trench',
        note: 'All but its east end British by 21 October 1916' },
      'bapaume-in-october': { lnglat: P.bapaume, icon: 'map-pin', color: 'germany', label: 'Bapaume',
        note: 'The town Joffre still wants taken, October 1916' },
      'hindenburg-line': { lnglat: P.hindenburg, icon: 'brick-wall', color: 'germany', label: 'Hindenburg Line',
        note: 'A new German line, begun in the autumn of 1916' },
    } },
  { dir: '020-douaumont-retaken', id: 'douaumont-retaken',
    title: 'Douaumont Retaken', date: '20 October – 2 November 1916', when: '1916-10-20',
    bbox: [5.3, 49.13, 5.52, 49.26],
    zones: ['france-1916-11', 'germany-1916-11'],
    battle: 'douaumont-vaux-1916',
    markers: {
      'fort-douaumont-retaken': { lnglat: P.fortDouaumont, icon: 'castle', color: 'france', label: 'Fort Douaumont',
        rank: 2, note: 'Retaken by the French, 24 October 1916' },
      'fort-vaux-left': { lnglat: P.fortVaux, icon: 'castle', color: 'france', label: 'Fort Vaux',
        note: 'Left by the Germans, entered by the French, 2 November 1916' },
      'douaumont': { lnglat: P.douaumontVillage, icon: 'map-pin', color: 'france', label: 'Douaumont village',
        note: 'Retaken by the French, 24 October 1916' },
      'thiaumont': { lnglat: P.thiaumont, icon: 'shield', color: 'france', label: 'Thiaumont',
        note: 'The Ouvrage and the farm retaken, 24 October 1916' },
      'verdun-in-october': { lnglat: P.verdun, icon: 'landmark', color: 'france', label: 'Verdun',
        note: 'The French front covers the town again, November 1916' },
    } },
  { dir: '030-the-ancre', id: 'the-ancre',
    title: 'The Ancre', date: '13 – 18 November 1916', when: '1916-11-13',
    bbox: [2.58, 50.03, 2.78, 50.13],
    zones: ['france-1916-11', 'germany-1916-11'],
    battle: 'ancre-1916',
    markers: {
      'beaumont-hamel-taken': { lnglat: P.beaumontHamel, icon: 'flag', color: 'britain', label: 'Beaumont-Hamel',
        rank: 2, note: 'Taken on 13 November 1916, after holding out on 1 July' },
      'beaucourt-sur-l-ancre': { lnglat: P.beaucourt, icon: 'flag', color: 'britain', label: "Beaucourt-sur-l'Ancre",
        note: 'Taken by the Royal Naval Division, 14 November 1916' },
      'serre-in-november': { lnglat: P.serre, icon: 'map-pin', color: 'germany', label: 'Serre',
        note: 'The attack fails in deep mud, 13 November 1916' },
      'st-pierre-divion': { lnglat: P.stPierreDivion, icon: 'flag', color: 'britain', label: 'St Pierre Divion',
        note: 'Taken by the 39th Division, morning of 13 November 1916' },
      'grandcourt': { lnglat: P.grandcourt, icon: 'map-pin', color: 'germany', label: 'Grandcourt',
        note: 'Its edge reached in the snow, 18 November 1916' },
      'ancre': { lnglat: P.ancre, icon: 'waves', label: 'Ancre',
        note: 'The British Fifth Army attacks astride it, November 1916' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const text = yaml.load(fs.readFileSync(`${STORY}/.plan/060-the-autumn/text.yaml`, 'utf8'));
const planSources = id => {
  const s = text.pages?.[id]?.sources;
  if (!s?.length) throw new Error('no sources for ' + id);
  return s;
};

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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Autumn"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: []\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
}
console.log('section 060: wrote', pages.length, 'pages');
