// Writes the page files, routes and markers of section 010, the-plans. Run from the repo root:
//   node content/ww1-verdun-and-the-somme/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-verdun-and-the-somme/.plan/010-the-plans/{pages,map,text}.yaml. The zones are the
// map keeper's; this script lists them and draws none.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-verdun-and-the-somme';
const SEC = `${STORY}/pages/010-the-plans`;
const HEAD = '# Written by content/ww1-verdun-and-the-somme/.plans/pages010.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by their towns' coordinates.
const P = {
  chantilly: [2.471, 49.194], saintOmer: [2.252, 50.750],
  // reconstruction: on the Somme below Maricourt, the sector boundary of 1916 (040.6), where the armies met (010.4)
  sommeJunction: [2.795, 49.955],
  // reconstruction: OHL at Mézières from the autumn of 1914 into 1916 (010.11)
  mezieres: [4.720, 49.762], verdun: [5.384, 49.160], belfort: [6.863, 47.638],
  douaumont: [5.438, 49.217], aubreville: [5.105, 49.155], saintMihiel: [5.543, 48.888], barLeDuc: [5.160, 48.772],
  // reconstruction: behind the German front north of Verdun, between Brabant and Ornes (010.32, 020.5)
  areasAtoC: [5.405, 49.315],
  // reconstruction: on the Woëvre plain behind the German front east of the Meuse Heights (010.32)
  woevre: [5.660, 49.205],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-chantilly', id: 'chantilly',
    title: 'The Plans at Chantilly', date: 'December 1915', when: '1915-12-08',
    bbox: [-1.5, 47.3, 8.6, 52.2],
    zones: ['german-1915', 'france-1915', 'britain', 'free-belgium'],
    routes: [], routeFiles: {},
    markers: {
      chantilly: { lnglat: P.chantilly, icon: 'landmark', color: 'french', image: 'joffre-and-haig-chantilly',
        label: 'Chantilly', note: 'The Allies agree to attack together in 1916, December 1915' },
      'saint-omer': { lnglat: P.saintOmer, icon: 'landmark', color: 'british', image: 'haig-1915',
        label: 'Saint-Omer', note: 'Haig takes command of the British army, 19 December 1915' },
      'the-somme-junction': { lnglat: P.sommeJunction, icon: 'flag', color: 'british',
        label: 'Somme', note: 'The Somme chosen where the two armies meet, February 1916' },
    } },
  { dir: '020-falkenhayns-plan', id: 'falkenhayns-plan',
    title: "Falkenhayn's Plan", date: 'Late December 1915', when: '1915-12-24',
    bbox: [-1.5, 47.3, 9.0, 52.2],
    zones: ['german-1915', 'france-1915', 'britain', 'free-belgium'],
    routes: [], routeFiles: {},
    markers: {
      mezieres: { lnglat: P.mezieres, icon: 'landmark', color: 'german', image: 'falkenhayn-portrait',
        label: 'Mézières', note: "Falkenhayn's headquarters, OHL, December 1915", rank: 1 },
      'verdun-target': { lnglat: P.verdun, icon: 'crosshair', color: 'french',
        label: 'Verdun', note: "Falkenhayn's chosen target, December 1915", rank: 2 },
      belfort: { lnglat: P.belfort, icon: 'crosshair', color: 'french',
        label: 'Belfort', note: 'The other target Falkenhayn names, December 1915' },
    } },
  { dir: '030-the-verdun-salient', id: 'the-verdun-salient',
    title: 'The Verdun Salient', date: 'January 1916', when: '1916-01',
    bbox: [4.9, 48.65, 5.9, 49.45],
    zones: ['german-1915', 'france-1915'],
    routes: ['bar-le-duc-road-1916'],
    routeFiles: {
      // reconstruction: the sources give the road's two ends alone (010.27); the line follows the road from
      // Bar-le-Duc by Chaumont-sur-Aire, Souilly and Lemmes to Verdun that the Voie Sacrée article is about
      'bar-le-duc-road-1916': route('The one road left from Bar-le-Duc to Verdun, January 1916', 'french',
        [P.barLeDuc, [5.178, 48.800], [5.205, 48.835], [5.230, 48.890], [5.245, 48.930], [5.270, 48.970],
          [5.285, 49.030], [5.318, 49.072], [5.355, 49.130], P.verdun]),
    },
    markers: {
      'verdun-salient': { lnglat: P.verdun, icon: 'shield', color: 'french',
        label: 'Verdun', note: 'A salient with the Germans on three sides, January 1916', rank: 2 },
      'douaumont-fort': { lnglat: P.douaumont, icon: 'castle', color: 'french', image: 'fort-douaumont-before-1916',
        label: 'Fort Douaumont', note: 'Stripped of most of its guns, readied for demolition, 1915', rank: 1 },
      aubreville: { lnglat: P.aubreville, icon: 'train-track', color: 'french',
        label: 'Aubréville', note: 'The railway to Paris cut here, July 1915' },
      'saint-mihiel': { lnglat: P.saintMihiel, icon: 'train-track', color: 'german',
        label: 'Saint-Mihiel', note: 'Lost in 1914, cutting the railway from the south' },
      'bar-le-duc': { lnglat: P.barLeDuc, icon: 'milestone', color: 'french',
        label: 'Bar-le-Duc', note: 'Start of the one road left to Verdun, January 1916' },
    } },
  { dir: '040-the-guns-of-the-fifth-army', id: 'the-guns-of-the-fifth-army',
    title: 'The Guns of the 5th Army', date: 'February 1916', when: '1916-02-12',
    bbox: [5.0, 48.95, 5.85, 49.4],
    zones: ['german-1915', 'france-1915'],
    routes: [], routeFiles: {},
    markers: {
      'fifth-army-front': { lnglat: P.areasAtoC, icon: 'flag', color: 'german',
        label: 'Areas A to C', note: 'Three German corps north of Verdun, February 1916', rank: 2 },
      'verdun-february': { lnglat: P.verdun, icon: 'shield', color: 'french',
        label: 'Verdun', note: 'German attack set for 12 February 1916', rank: 1 },
      woevre: { lnglat: P.woevre, icon: 'flag', color: 'german',
        label: 'Woëvre', note: "Area D of the German 5th Army, February 1916" },
    } },
];

// The sources of each page, as text.yaml of the plan gives them.
const plan = fs.readFileSync(`${STORY}/.plan/010-the-plans/text.yaml`, 'utf8');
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
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Plans"\n');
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
  if (Object.keys(p.routeFiles).length) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles)) {
      fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
    }
  }
}
console.log('section 010: wrote', pages.length, 'pages');
