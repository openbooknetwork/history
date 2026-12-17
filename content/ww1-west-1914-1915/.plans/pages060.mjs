// Writes the page files, routes and markers of section 060, flanders. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/060-flanders/{pages,map,text}.yaml. The three phase pages of
// First Ypres, folders 030 to 050, are the battle implementor's. The comment over each route says what it follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1914-1915';
const SEC = `${STORY}/pages/060-flanders`;
const HEAD = '# Written by content/ww1-west-1914-1915/.plans/pages060.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: those of the zone generator (zones.mjs, T) where it has the place, else the place's Wikipedia article.
const P = {
  keiem: [2.8834, 51.0825], tervate: [2.8407, 51.0811], mannekensvere: [2.8181, 51.126], ramskapelle: [2.762, 51.109],
  diksmuide: [2.8647, 51.0333], ypres: [2.8846, 50.8522], armentieres: [2.8822, 50.6867], laBassee: [2.8047, 50.5316],
  broodseinde: [3.0022, 50.8756], wijtschate: [2.8826, 50.7857], givenchy: [2.7575, 50.5289],
  torhout: [3.1011, 51.0656], izegem: [3.215, 50.9172], roeselare: [3.1233, 50.9467], moorslede: [3.0628, 50.8906],
  hazebrouck: [2.5392, 50.725], poperinge: [2.7256, 50.8547], vlamertinge: [2.8208, 50.8542],
  sluices: [2.7564, 51.1347],      // the Ganzepoot, the locks east of Nieuwpoort
  railwayBank: [2.794, 51.073],    // the bank at Pervijze, as the plan gives it
  meninRoad: [2.985, 50.836],      // on the road just west of Geluveld
};

const route = (name, color, coords) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

const YSER_ZONES = ['germany-yser-1914', 'france-yser-1914', 'belgium-yser-1914', 'britain-1914', 'neutral-1914'];

const pages = [
  { dir: '010-the-yser', id: 'the-yser',
    title: 'The Yser', date: '16–31 October 1914', when: '1914-10-16',
    bbox: [2.66, 51.0, 2.96, 51.17], battle: 'yser-1914',
    zones: YSER_ZONES,
    // two divisions of one corps, side by side in the same days
    routes: [['german-1914-yser-tervate', 'german-1914-yser-ramskapelle']],
    routeFiles: {
      // reconstruction: from Keiem over the river into its bend, by Tervate on the west bank, and west over the
      // plain to the railway bank before Pervijze; the stations are sourced, no road is
      'german-1914-yser-tervate': route('The German 6th Reserve Division crosses the Yser at Tervate, 18–30 October 1914', 'germany',
        [P.keiem, [2.8555, 51.0862], [2.8500, 51.0850], P.tervate, [2.820, 51.0790], [2.799, 51.0750]]),
      // reconstruction: from Mannekensvere up the east bank, over the river north of Schoorbakke, and straight to
      // Ramskapelle; no source names the crossing
      'german-1914-yser-ramskapelle': route('The German 5th Reserve Division crosses the Yser to Ramskapelle, 18–30 October 1914', 'germany',
        [P.mannekensvere, [2.8275, 51.1165], [2.8275, 51.1100], [2.8200, 51.1075], [2.790, 51.1080], P.ramskapelle]),
    },
    markers: {
      'nieuwpoort-sluices': { lnglat: P.sluices, icon: 'waves', color: 'belgium', label: 'Nieuwpoort', rank: 2,
        image: 'yser-nieuwpoort-sluices', note: 'Sluices opened to the sea at high tide, late October 1914' },
      'tervate': { lnglat: P.tervate, icon: 'flag', color: 'germany', label: 'Tervate',
        note: 'Germans cross the Yser, night of 21–22 October 1914' },
      'yser-railway-embankment': { lnglat: P.railwayBank, icon: 'shield', color: 'belgium', label: 'Railway bank',
        note: 'The Belgian line from 26 October 1914' },
      'ramskapelle': { lnglat: P.ramskapelle, icon: 'flag', color: 'belgium', label: 'Ramskapelle',
        note: 'Taken by the Germans, 30 October 1914, then retaken' },
      'diksmuide-bridgehead': { lnglat: P.diksmuide, icon: 'shield', color: 'france', label: 'Diksmuide', rank: 1,
        image: 'yser-diksmuide-ruins', note: 'French marines and Belgians hold it, October 1914' },
    } },
  { dir: '020-first-ypres', id: 'first-ypres',
    title: 'First Ypres', date: '19 October – 22 November 1914', when: '1914-10-19',
    bbox: [2.45, 50.48, 3.3, 51.1], battle: 'first-ypres-1914',
    zones: YSER_ZONES,
    // two corps of the Fourth Army come on together, then Haig's corps
    routes: [['german-1914-to-diksmuide', 'german-1914-to-roeselare'], 'british-1914-to-ypres'],
    routeFiles: {
      // the two ends are sourced: west from Torhout, stopping before the bridgehead of Diksmuide
      'german-1914-to-diksmuide': route('The German XXII Reserve Corps advances from Torhout to Diksmuide, 18–19 October 1914', 'germany',
        [P.torhout, [3.00, 51.054], [2.93, 51.043], [2.882, 51.0355]]),
      // reconstruction: one line for two parts of the corps, stopping where it stood on the evening of 19 October
      'german-1914-to-roeselare': route('The German XXVI Reserve Corps advances by Roeselare to Moorslede, 18–19 October 1914', 'germany',
        [P.izegem, P.roeselare, P.moorslede]),
      // reconstruction: one line for two divisions, straight from Hazebrouck to Poperinge and on by the road through
      // Vlamertinge to Ypres
      'british-1914-to-ypres': route("Sir Douglas Haig's I Corps marches by Poperinge to Ypres, 20 October 1914", 'britain',
        [P.hazebrouck, P.poperinge, P.vlamertinge, P.ypres]),
    },
    markers: {
      'ypres-1914': { lnglat: P.ypres, icon: 'landmark', color: 'britain', label: 'Ypres', rank: 2,
        image: 'ypres-cloth-hall-1914', note: "Sir Douglas Haig's I Corps arrives, 20 October 1914" },
      'menin-road': { lnglat: P.meninRoad, icon: 'map-pin', color: 'britain', label: 'Menin Road',
        note: 'The road from Ypres east to Menen, October 1914' },
      'armentieres': { lnglat: P.armentieres, icon: 'shield', color: 'britain', label: 'Armentières',
        note: 'British III Corps holds here, October 1914' },
      'la-bassee': { lnglat: P.laBassee, icon: 'flag', color: 'germany', label: 'La Bassée',
        note: 'British II Corps holds west of it, October 1914' },
    } },
  // 030 to 050: the phase pages of First Ypres
  { dir: '060-flanders-dies-down', id: 'flanders-dies-down',
    title: 'The Fighting Dies Down', date: '12–22 November 1914', when: '1914-11-12',
    bbox: [2.5, 50.48, 3.3, 51.2],
    zones: ['germany-winter-1914', 'france-winter-1914', 'belgium-winter-1914', 'britain-1914', 'neutral-1914'],
    routes: [], routeFiles: {},
    markers: {
      // the French held the town on the 22nd (060.90)
      'ypres-salient': { lnglat: P.ypres, icon: 'shield', color: 'france', label: 'Ypres salient', rank: 2,
        image: 'ypres-cloth-hall-burning', note: 'Ypres in Allied hands, 22 November 1914' },
      'broodseinde': { lnglat: P.broodseinde, icon: 'flag', color: 'germany', label: 'Broodseinde',
        note: 'French driven back here, 12 November 1914' },
      'wijtschate-line-end': { lnglat: P.wijtschate, icon: 'flag', color: 'germany', label: 'Wijtschate',
        note: 'British line ends opposite it, 22 November 1914' },
      'givenchy-line-end': { lnglat: P.givenchy, icon: 'shield', color: 'britain', label: 'Givenchy',
        note: 'British line starts here, 22 November 1914' },
      'diksmuide-lost': { lnglat: P.diksmuide, icon: 'flag', color: 'germany', label: 'Diksmuide',
        note: 'Falls to the Germans, 10 November 1914' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/060-flanders/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  const m = at < 0 ? null : plan.slice(at).match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Flanders"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: ${list(p.bbox)}\n` +
    `zones: ${list(p.zones)}\n`;
  if (p.routes.length) y += `routes: ${list(p.routes)}\n`;
  y += `markers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 060: wrote', pages.length, 'pages');
