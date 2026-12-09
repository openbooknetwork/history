// Writes the page files, routes and markers of section 090, autumn-1915. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages090.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/090-autumn-1915/{pages,map}.yaml. The phase pages of Loos
// (031, 032) are the battle implementor's, and this script leaves them alone.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-west-1914-1915/pages/090-autumn-1915';
const SCRIPT = 'content/ww1-west-1914-1915/.plans/pages090.mjs';
const HEAD = `# Written by ${SCRIPT}. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places, by the coordinates of their articles (French Wikipedia; Point 140 by the Vimy memorial on Hill 145).
const P = {
  chantilly: [2.4652, 49.1932], loos: [2.7942, 50.4583], prosnes: [4.2931, 49.1928],
  villeSurTourbe: [4.7844, 49.1875], souain: [4.5442, 49.1844], sommePy: [4.5581, 49.2525],
  tahure: [4.6476, 49.2159], massiges: [4.7508, 49.1878], souchez: [2.7436, 50.3914],
  point140: [2.7737, 50.3797], hulluch: [2.8175, 50.4867], lillers: [2.4831, 50.5644],
  noeux: [2.6656, 50.4803], saintOmer: [2.2617, 50.7461],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const WIDE = [1.6, 48.7, 5.4, 51.0];
const WIDE_ZONES = ['occupied-1915-05', 'france-1915-05', 'belgium-1915-05', 'germany-1914-08-26', 'netherlands-1914',
  'great-britain-1914', 'yser-inundation'];
const EDMONDS = 'J. E. Edmonds, Military Operations, France and Belgium, 1915, vol. II, Macmillan 1928';
const FALKENHAYN = 'E. von Falkenhayn, General Headquarters 1914-1916 and its Critical Decisions, Hutchinson 1919';

const pages = [
  { dir: '010-the-plan-for-the-autumn', title: 'The Plan for the Autumn', date: 'July – September 1915', when: '1915-07',
    bbox: WIDE, zones: WIDE_ZONES, routes: [],
    markers: {
      'chantilly-conference': { lnglat: P.chantilly, icon: 'handshake', color: 'french', label: 'Chantilly',
        image: 'chantilly-conference-1915-07', note: 'Joffre meets the allies, 7 July and 14 September 1915' },
      'loos-ground-1915': { lnglat: P.loos, icon: 'crosshair', color: 'german', label: 'Loos',
        note: 'The British agree to attack here, 22 August 1915' },
      'prosnes': { lnglat: P.prosnes, icon: 'flag', color: 'french', label: 'Prosnes',
        note: 'West end of the planned Champagne front, summer 1915' },
      'ville-sur-tourbe': { lnglat: P.villeSurTourbe, icon: 'flag', color: 'french', label: 'Ville-sur-Tourbe',
        note: 'East end of the planned Champagne front, summer 1915' },
    },
    sources: [EDMONDS, FALKENHAYN, 'Sebastian Lukasik, Champagne Offensives, 1914-1918-online',
      'Jonathan Krause, Western Front, 1914-1918-online', 'Wikipedia, Chantilly Conferences'] },
  { dir: '020-champagne-1915', title: 'Champagne', date: '25 September – October 1915', when: '1915-09-25',
    bbox: [4.15, 49.05, 4.95, 49.38], zones: ['occupied-1915-05', 'france-1915-05'], routes: [],
    battle: 'second-champagne-1915',
    markers: {
      'souain': { lnglat: P.souain, icon: 'crosshair', color: 'french', label: 'Souain',
        note: 'French break the German front position, 25 September 1915' },
      'somme-py': { lnglat: P.sommePy, icon: 'flag', color: 'german', label: 'Somme-Py',
        note: 'The French attack on and east of its road, 25 September 1915' },
      'tahure': { lnglat: P.tahure, icon: 'flag', color: 'french', label: 'Tahure',
        note: 'French take the village, 6 October 1915' },
      'massiges': { lnglat: P.massiges, icon: 'shield', color: 'german', label: 'Massiges',
        note: "East end of the German Third Army's front, 1915" },
    },
    sources: ['Sebastian Lukasik, Champagne Offensives, 1914-1918-online', EDMONDS, FALKENHAYN,
      'Wikipedia, Second Battle of Champagne'] },
  // The page holds two battles of the plan, third-artois-1915 and loos-1915; a page shows one card, and the plan's
  // check wants loos-1915, the battle with the phase pages that follow.
  { dir: '030-artois-and-loos', title: 'Artois: Vimy Ridge and Loos', date: '25 September – 13 October 1915',
    when: '1915-09-25', bbox: [2.35, 50.3, 2.98, 50.62], zones: ['occupied-1915-05', 'france-1915-05'],
    battle: 'loos-1915',
    routes: ['xi-corps-reserve-1915-09-25'],
    routeFiles: {
      // the two stations are Edmonds' (090.31); between them the line follows the Béthune road by Chocques and the
      // Lens road from Béthune south-east, a reconstruction of the night march of 24/25 September
      'xi-corps-reserve-1915-09-25': route('The XI Corps brings the 21st and 24th Divisions up from Lillers to Nœux-les-Mines, night of 24/25 September 1915', 'british',
        [P.lillers, [2.53, 50.548], [2.575, 50.540], [2.615, 50.522], [2.640, 50.500], P.noeux]),
    },
    markers: {
      'point-140': { lnglat: P.point140, icon: 'mountain', color: 'french', label: 'Point 140',
        note: 'French reach the top of Vimy Ridge, 28 September 1915' },
      'souchez-1915-09': { lnglat: P.souchez, icon: 'flag', color: 'french', label: 'Souchez',
        image: 'souchez-1915-ruins', note: 'French take the village, 26 September 1915' },
      'loos': { lnglat: P.loos, icon: 'crosshair', color: 'german', label: 'Loos',
        note: 'Centre of the British attack, 25 September 1915' },
      'hulluch': { lnglat: P.hulluch, icon: 'crosshair', color: 'german', label: 'Hulluch',
        note: 'Objective of the British I Corps, 25 September 1915' },
      'lillers': { lnglat: P.lillers, icon: 'users', color: 'british', label: 'Lillers',
        note: "Sir John French's reserve lies here, September 1915" },
    },
    sources: [EDMONDS, 'Wikipedia, Third Battle of Artois', 'Wikipedia, Battle of Loos',
      'Nicholas Lloyd, French, John Denton Pinkstone, Earl of Ypres, 1914-1918-online'] },
  { dir: '040-the-end-of-1915', title: 'The End of 1915', date: 'December 1915', when: '1915-12',
    bbox: WIDE, zones: WIDE_ZONES, routes: [],
    markers: {
      'second-chantilly-conference': { lnglat: P.chantilly, icon: 'handshake', color: 'french', label: 'Chantilly',
        image: 'chantilly-conference-1915-12', note: 'Allies agree to attack together in 1916, December 1915' },
      // reconstruction: GHQ at Saint-Omer from 13 October 1914 (050.49), still there on 24 September 1915 (Edmonds,
      // ch. XV); no source read moves it before December 1915
      'saint-omer-1915-12': { lnglat: P.saintOmer, icon: 'landmark', color: 'british', label: 'Saint-Omer',
        note: 'Sir John French gives up his command, December 1915' },
      'loos-pocket-1915': { lnglat: P.loos, icon: 'shield', color: 'british', label: 'Loos',
        note: 'The British keep only a small pocket here, October 1915' },
      'tahure-line-1915': { lnglat: P.tahure, icon: 'flag', color: 'french', label: 'Tahure',
        note: 'The French line moved about 4 km here, autumn 1915' },
      'souchez-line-1915': { lnglat: P.souchez, icon: 'flag', color: 'french', label: 'Souchez',
        note: 'The French line moved 2–3 km here, autumn 1915' },
    },
    sources: [EDMONDS, 'Nicholas Lloyd, French, John Denton Pinkstone, Earl of Ypres, 1914-1918-online',
      'Gary Sheffield, Haig, Douglas, 1914-1918-online', FALKENHAYN, 'Wikipedia, Chantilly Conferences'] },
];

const list = a => `[${a.join(', ')}]`;

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), `${HEAD}title: "Autumn 1915"\n`);

for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD;
  y += `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: ${list(p.bbox)}\n`;
  y += `zones: ${list(p.zones)}\n`;
  if (p.routes.length) y += `routes: ${list(p.routes)}\n`;
  y += `markers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  y += `sources:\n${p.sources.map(s => `  - ${q(s)}\n`).join('')}`;
  fs.writeFileSync(path.join(dir, 'page.yaml'), y);

  let m = HEAD;
  for (const [id, mk] of Object.entries(p.markers)) {
    m += `${id}:\n  lnglat: ${list(mk.lnglat)}\n  icon: ${mk.icon}\n  color: ${mk.color}\n`;
    if (mk.image) m += `  image: ${mk.image}\n`;
    m += `  label: ${q(mk.label)}\n  note: ${q(mk.note)}\n`;
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);

  const rdir = path.join(dir, 'routes');
  if (p.routeFiles) {
    fs.rmSync(rdir, { recursive: true, force: true });
    fs.mkdirSync(rdir, { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles)) fs.writeFileSync(path.join(rdir, `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
