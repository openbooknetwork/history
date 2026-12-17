// Writes the page files, routes and markers of section 090, autumn-1915. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages090.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/090-autumn-1915/{pages,map}.yaml. The phase pages of Loos are
// the battle implementor's: 040 and 050 are left free for them. Edmonds is Military Operations 1915, vol. II.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1914-1915';
const SEC = `${STORY}/pages/090-autumn-1915`;
const HEAD = `# Written by ${STORY}/.plans/pages090.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Towns and villages by the coordinates of their Wikipedia articles, farms and hills by OpenStreetMap's, but where a
// comment says otherwise.
const P = {
  noyon: [2.9997, 49.5817], chantilly: [2.4652, 49.1932],
  souain: [4.5442, 49.1844], navarin: [4.5421, 49.2185], tahure: [4.6476, 49.2159], perthes: [4.6231, 49.1802],
  massiges: [4.7558, 49.1944],
  souchez: [2.7436, 50.3914], loos: [2.7942, 50.4583], hulluch: [2.8175, 50.4867], noeux: [2.6656, 50.4803],
  beuvry: [2.6803, 50.5206], labuissiere: [2.5684, 50.4901], hill70: [2.819, 50.4605], grenay: [2.7397, 50.4483],
  // Edmonds' Point 140, the highest of Vimy Ridge: the Canadian memorial stands on it today
  point140: [2.7736, 50.3794],
  // Edmonds' gazetteer: 1 mile north-east by east of Bruay (2.5486, 50.4819)
  placeABruay: [2.5675, 50.4899],
  // Edmonds' gazetteer: three quarters of a mile south of Houchin (2.6231, 50.4833)
  fourAChaux: [2.6231, 50.4725],
};

const route = (name, color, coordinates) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates } });

const SUMMER = ['germany-summer-1915', 'france-summer-1915', 'belgium-ridges-1915', 'britain-1914', 'neutral-1914'];
const AUTUMN = ['germany-autumn-1915', 'france-autumn-1915', 'belgium-ridges-1915', 'britain-1914', 'neutral-1914'];

const pages = [
  { dir: '010-why-joffre-attacks-again', id: 'why-joffre-attacks-again',
    title: 'Why Joffre Attacks Again', date: 'July – September 1915', when: '1915-07',
    bbox: [1.6, 48.8, 5.4, 50.9], zones: SUMMER, routes: [], routeFiles: {},
    markers: {
      'noyon-salient-1915': { lnglat: P.noyon, icon: 'flag', color: 'germany', label: 'Noyon salient', rank: 1,
        note: 'Three German armies hold this bulge, summer 1915' },
      // near the middle of the front Edmonds gives, Arras to the La Bassée canal, on the French side of the line
      'artois-attack': { lnglat: [2.765, 50.35], icon: 'swords', color: 'france', label: 'Artois',
        note: 'French and British attack planned for September 1915' },
      // near the middle of the front Edmonds gives, Prosnes to Ville-sur-Tourbe, on the French side of the line
      'champagne-attack': { lnglat: [4.5, 49.188], icon: 'swords', color: 'france', label: 'Champagne',
        note: 'The main French attack planned for September 1915' },
    } },
  { dir: '020-second-champagne', id: 'second-champagne',
    title: 'Champagne: the Second Position', date: 'From 25 September 1915', when: '1915-09-25',
    // closer than the plan's frame: in it the card's label covered Souain's
    bbox: [4.5, 49.14, 4.8, 49.26], battle: 'second-champagne-1915', zones: SUMMER,
    routes: ['french-1915-navarin', 'french-1915-tahure'],
    routeFiles: {
      // reconstruction: up the road from Souain to Somme-Py, ending some 300 m short of the farm, where the second
      // position held
      'french-1915-navarin': route('The French attack from Souain towards the Navarin farm, 25 September 1915', 'france',
        [P.souain, [4.5432, 49.2], [4.5423, 49.2155]]),
      // reconstruction: straight from Perthes, on the line of 1914, into the village; no source gives the road
      'french-1915-tahure': route('The French attack from Perthes and take Tahure, 6 October 1915', 'france',
        [P.perthes, P.tahure]),
    },
    markers: {
      'souain-1915': { lnglat: P.souain, icon: 'flag', color: 'france', label: 'Souain',
        note: 'The French attack from here, 25 September 1915' },
      'navarin-farm': { lnglat: P.navarin, icon: 'shield', color: 'germany', label: 'Navarin farm',
        note: 'The German second position holds, September 1915' },
      tahure: { lnglat: P.tahure, icon: 'flag', color: 'germany', label: 'Tahure',
        note: 'The French take the village, 6 October 1915' },
      'main-de-massiges': { lnglat: P.massiges, icon: 'mountain', color: 'germany', label: 'Main de Massiges',
        note: 'A hill in the German line since autumn 1914' },
    } },
  { dir: '030-third-artois', id: 'third-artois',
    title: 'Vimy Ridge Again', date: 'From 25 September 1915', when: '1915-09-25',
    bbox: [2.72, 50.356, 2.805, 50.404], battle: 'third-artois-1915', zones: SUMMER,
    routes: ['french-1915-souchez', 'french-1915-vimy'],
    routeFiles: {
      // reconstruction: from the line of 24 September before Souchez, as germany-summer-1915 draws it, through the
      // village and about half a mile on, to just short of the Bois de Givenchy (Edmonds, p. 347)
      'french-1915-souchez': route('The French take Souchez and go on almost to the Bois de Givenchy, 26 September 1915', 'france',
        [[2.7275, 50.394], P.souchez, [2.7525, 50.3928]]),
      // reconstruction: from the line of 24 September to the south of the Bois de la Folie, which Edmonds puts 2,000
      // yards from it (p. 365 n. 1) and his gazetteer 1 mile west of Vimy, then along the ridge to Point 140; the way
      // between the two is inferred
      'french-1915-vimy': route('The French go through the Bois de la Folie to Point 140, 28 September 1915', 'france',
        [[2.7585, 50.369], [2.772, 50.3682], [2.784, 50.369], [2.783, 50.3745], P.point140]),
    },
    markers: {
      // Souchez first: its name then hangs below its icon and leaves the arrow above it free
      'souchez-1915': { lnglat: P.souchez, icon: 'flag', color: 'germany', label: 'Souchez',
        note: 'Taken 26 September' },
      vimy: { lnglat: P.point140, icon: 'mountain', color: 'germany', label: 'Vimy Ridge',
        note: 'Reached 28 September' },
      'bois-de-la-folie': { lnglat: [2.784, 50.369], icon: 'trees', color: 'germany', label: 'Bois de la Folie',
        note: 'Its south taken, 28 September 1915' },
    } },
  // the lead page of Loos: it stops before the attack, and its two phase pages follow
  { dir: '035-loos', id: 'loos',
    title: 'The British at Loos', date: '25 September 1915', when: '1915-09-25',
    bbox: [2.555, 50.435, 2.85, 50.545], battle: 'loos-1915', zones: SUMMER,
    // the two British divisions march in the same night, so they are one leg
    routes: [['british-21st-division-1915', 'british-24th-division-1915']],
    routeFiles: {
      // Edmonds, p. 277 and n. 1: the stations are his, the line between them is straight
      'british-21st-division-1915': route('The British 21st Division marches by Labuissière to Nœux-les-Mines, night of 24 September 1915', 'britain',
        [P.placeABruay, P.labuissiere, P.fourAChaux, P.noeux]),
      // Edmonds, p. 277: the north-west corner of Béthune (2.6402, 50.5292), its western and southern suburbs, Beuvry
      'british-24th-division-1915': route('The British 24th Division marches round Béthune to Beuvry, night of 24 September 1915', 'britain',
        [[2.629, 50.535], [2.627, 50.5285], [2.634, 50.5215], [2.648, 50.5195], P.beuvry]),
    },
    markers: {
      loos: { lnglat: P.loos, icon: 'flag', color: 'germany', label: 'Loos',
        note: 'In German hands' },
      hulluch: { lnglat: P.hulluch, icon: 'flag', color: 'germany', label: 'Hulluch',
        note: 'In German hands, September 1915' },
      'hill-70-september-1915': { lnglat: P.hill70, icon: 'mountain', color: 'germany', label: 'Hill 70',
        note: 'A bare knoll behind the German front, September 1915' },
      grenay: { lnglat: P.grenay, icon: 'house', color: 'france', label: 'Grenay',
        note: 'South end of the British front, September 1915' },
      'noeux-les-mines': { lnglat: P.noeux, icon: 'tent', color: 'britain', label: 'Nœux-les-Mines',
        note: '21st Division due by dawn, 25 September' },
      beuvry: { lnglat: P.beuvry, icon: 'tent', color: 'britain', label: 'Beuvry',
        note: '24th Division due by dawn, 25 September' },
    } },
  { dir: '060-haig-and-chantilly', id: 'haig-and-chantilly',
    title: 'Haig and Chantilly', date: 'December 1915', when: '1915-12',
    bbox: [1.5, 48.4, 5.6, 51.2], zones: AUTUMN, routes: [], routeFiles: {},
    markers: {
      'chantilly-1915': { lnglat: P.chantilly, icon: 'landmark', color: 'france', label: 'Chantilly', rank: 1,
        image: 'joffre-and-haig-chantilly', note: 'The allies meet here, 6 to 8 December 1915' },
      // where the front of germany-autumn-1915 crosses the river
      'somme-plan': { lnglat: [2.797, 49.95], icon: 'scroll', color: 'france', label: 'Somme',
        note: 'The French and the British are to attack here in 1916' },
      // by Souchez, which the French took
      'artois-line': { lnglat: P.souchez, icon: 'flag', color: 'france', label: 'Artois',
        note: 'The front has moved about 3 km in 1915' },
      // between the Navarin farm and Tahure, on the French side of the line
      'champagne-line': { lnglat: [4.59, 49.212], icon: 'flag', color: 'france', label: 'Champagne',
        note: 'The front has moved about 5 km in 1915' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/090-autumn-1915/text.yaml`, 'utf8');
const planSources = id => {
  const rest = plan.slice(plan.indexOf(`\n  ${id}:\n`) + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z0-9-]*:\n/);
  const m = (next < 0 ? rest : rest.slice(0, next + 2)).match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n` +
  (m.image ? `  image: ${m.image}\n` : '') + `  label: ${q(m.label)}\n  note: ${q(m.note)}\n` +
  (m.rank ? `  rank: ${m.rank}\n` : '');

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Autumn 1915"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // The writer or a reviewer may change the sources in page.yaml: a rerun keeps the lines already there.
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
console.log('section 090: wrote', pages.length, 'pages');
