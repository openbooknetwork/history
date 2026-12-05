// Writes the page files, routes and markers of section 030, the-quiet-years. Run from the repo root:
//   node content/ottoman-bayezid-ii-selim-i/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-bayezid-ii-selim-i/.plan/030-the-quiet-years/{pages,map}.yaml. Every route is a
// reconstruction: the sources give the stations and no road or sea lane, and the comment over each says what the line
// follows. Sea lanes keep to open water between the islands; land roads run straight between the stations.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ottoman-bayezid-ii-selim-i';
const SEC = `${STORY}/pages/030-the-quiet-years`;
const HEAD = '# Written by content/ottoman-bayezid-ii-selim-i/.plans/pages030.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their articles.
const P = {
  granada: [-3.599, 37.177], malaga: [-4.421, 36.721], bejaia: [5.084, 36.751], annaba: [7.766, 36.900],
  gallipoli: [26.668, 40.409], istanbul: [28.976, 41.010], salonica: [22.944, 40.640],
  jajce: [17.271, 44.342], ostrovica: [16.111, 44.578], slunj: [15.588, 45.115], kupa: [15.470, 45.610],
  zagreb: [15.982, 45.813], modrus: [15.250, 45.121], krbava: [15.79, 44.52], udbina: [15.767, 44.532],
  brinje: [15.132, 45.003],
  rome: [12.496, 41.903], capua: [14.212, 41.106], aversa: [14.207, 40.973], naples: [14.252, 40.846],
  vlore: [19.489, 40.466], bursa: [29.061, 40.193], mudanya: [28.884, 40.376],
  sinop: [35.151, 42.026], alexandria: [29.918, 31.200],
  lviv: [24.031, 49.842], suceava: [26.256, 47.651], kiliya: [29.265, 45.455], akkerman: [30.350, 46.193],
  // the forest of Cosmin, on the road from Suceava to Chernivtsi, as the battle article names it
  cosmin: [25.95, 48.18],
};

// Shared sea lanes. Out of the Dardanelles into the Aegean, from Gallipoli down the strait to its mouth.
// The channel's middle, read off Natural Earth's coast at 0.01 degrees: past the narrows at Çanakkale (40.15).
const DARDANELLES = [[26.67, 40.38], [26.64, 40.35], [26.62, 40.33], [26.565, 40.30], [26.52, 40.27], [26.49, 40.24],
  [26.44, 40.215], [26.385, 40.19], [26.375, 40.17], [26.39, 40.15], [26.375, 40.13], [26.33, 40.10], [26.28, 40.06],
  [26.20, 40.03], [26.12, 39.99]];
// Vlorë's harbour: the town stands back from the shore on Natural Earth's coast.
const VLORE_PORT = [19.465, 40.45];
// From the Sea of Marmara by the north of Marmara island to the head of the Dardanelles at Gallipoli.
const MARMARA_WEST = [[28.90, 40.95], [28.40, 40.80], [27.70, 40.80], [27.15, 40.58], [26.80, 40.45]];

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-granada-and-the-exiles', id: 'granada-and-the-exiles',
    title: 'Granada and the Exiles', date: '1492', when: '1492-01',
    routeFiles: {
      // From Annaba, a base of his, north-west to the Balearic Islands, back east by the channel between Sicily and
      // Cape Bon to Malta and south of it, across the Ionian Sea, south of Kythera, up the Aegean by open water and
      // into the Dardanelles to Gallipoli. The stations are Bostan's, the start and the sea lane inferred; the French
      // coast, which he names without a town, is left off the line.
      'kemal-reis-1492': route('kemal-reis-1492', 'Kemal Reis sails from North Africa to the Balearic Islands and Malta and home to Gallipoli, 1492', 'ottomans',
        [P.annaba, [7.80, 36.93], [7.85, 37.05], [7.70, 37.25], [5.00, 38.40], [2.90, 39.25], [5.50, 38.30], [9.50, 37.75], [11.30, 37.45],
          [12.30, 36.95], [14.00, 35.75], [14.70, 35.78], [17.50, 36.00], [21.50, 36.10], [22.70, 36.05], [23.30, 36.05],
          [23.55, 36.40],
          [24.00, 37.20], [24.15, 37.55], [24.45, 37.82], [24.65, 38.08], [25.20, 38.70], [25.55, 39.40],
          [26.00, 39.90], ...DARDANELLES.slice().reverse(), P.gallipoli]),
    },
    markers: {
      granada: { lnglat: P.granada, icon: 'crown', color: 'spain', label: 'Granada', image: 'granada-surrender-1492',
        note: 'Ferdinand and Isabella enter, 2 January 1492' },
      malaga: { lnglat: P.malaga, icon: 'flame', color: 'spain', label: 'Málaga',
        note: 'Sacked by Kemal Reis, between 1487 and 1495' },
      bejaia: { lnglat: P.bejaia, icon: 'anchor', color: 'hafsids', label: 'Béjaïa',
        note: "A base of Kemal Reis's raids, from 1487" },
      'gallipoli-1492': { lnglat: P.gallipoli, icon: 'anchor', color: 'ottomans', label: 'Gallipoli',
        note: 'Kemal Reis comes back with booty, 1492' },
      'istanbul-1492': { lnglat: P.istanbul, icon: 'users', color: 'ottomans', label: 'Istanbul',
        note: 'Jews from Spain settle, from 1492' },
      salonica: { lnglat: P.salonica, icon: 'users', color: 'ottomans', label: 'Thessaloniki',
        note: 'Jews from Spain settle, from 1492' },
    } },
  { dir: '020-the-field-of-blood', id: 'the-field-of-blood',
    title: 'The Field of Blood', date: 'August – 9 September 1493', when: '1493-08',
    routeFiles: {
      // Hammer's order after Sadeddin: past Jajce west to the Una at Ostrovica, north to Slunj and the Kupa, east to
      // the country round Zagreb (Kužić), back south-west to the rally before Modruš (Kužić), and south-east to Krbava
      // Field; the line between the stations is inferred, and the plunder of Carniola and Styria is not drawn.
      'yakub-pasha-1493': route('yakub-pasha-1493', "Hadım Yakub Pasha's raiders ride from Jajce across the Una and the Kupa to Krbava Field, 1493", 'ottomans',
        [P.jajce, [16.70, 44.45], P.ostrovica, [15.85, 44.85], P.slunj, P.kupa, P.zagreb, [15.60, 45.40], P.modrus,
          [15.50, 44.85], P.krbava]),
      // Kužić puts the ban's camp below Sokolac at Brinje; the road south-east to the field is inferred.
      'derencin-1493': route('derencin-1493', "Emerik Derenčin's army marches from Brinje to Krbava Field, September 1493", 'croatia',
        [P.brinje, [15.38, 44.78], [15.70, 44.56]]),
    },
    markers: {
      jajce: { lnglat: P.jajce, icon: 'castle', color: 'hungary', label: 'Jajce', image: 'jajce-fortress',
        note: 'Holds against Hadım Yakub Pasha, 1493' },
      una: { lnglat: P.ostrovica, icon: 'waves', color: 'ottomans', label: 'Una',
        note: 'The raiders cross at Ostrovica, 1493' },
      zagreb: { lnglat: P.zagreb, icon: 'flame', color: 'hungary', label: 'Zagreb',
        note: 'Its country plundered by the raiders, 1493' },
      modrus: { lnglat: P.modrus, icon: 'flag', color: 'ottomans', label: 'Modruš',
        note: 'The raiders gather again before the battle, 1493' },
      udbina: { lnglat: P.udbina, icon: 'castle', color: 'hungary', label: 'Udbina',
        note: 'The battle is fought nearby, 9 September 1493' },
    } },
  { dir: '030-cem-at-naples', id: 'cem-at-naples',
    title: "Cem's Last Journey", date: 'January – February 1495', when: '1495-01',
    routeFiles: {
      // Thuasne's stations: from Rome south-east by the valley of the Sacco and the Liri, past Cassino, to Capua,
      // then by litter through Aversa to Naples; the road is inferred.
      'charles-viii-1495': route('charles-viii-1495', 'Charles VIII marches from Rome to Naples with Cem, January – February 1495', 'france',
        [P.rome, [12.90, 41.75], [13.35, 41.62], [13.83, 41.49], P.capua, P.aversa, P.naples]),
      // Fisher's stations: by sea from Naples through the Strait of Messina and across the Gulf of Taranto to Vlorë,
      // down the Ionian coast west of Corfu and the islands, round the Morea, up the Aegean and through the
      // Dardanelles to Gallipoli, across the Sea of Marmara to Mudanya, its port, and by land to Bursa; the lanes are inferred.
      'cem-body-1499': route('cem-body-1499', "Cem's body is carried home by sea by Vlorë and Gallipoli to Bursa, 1499", 'cem',
        [P.naples, [14.20, 40.70], [14.50, 40.30], [15.55, 39.40], [15.80, 38.70], [15.62, 38.33], [15.66, 38.30], [15.645, 38.255],
          [15.61, 38.22], [15.60, 38.17], [15.58, 38.11], [15.55, 37.95], [15.90, 37.75], [17.40, 38.60], [18.70, 39.70],
          [19.20, 40.30], [19.22, 40.45], [19.40, 40.46], VLORE_PORT, [19.40, 40.46], [19.22, 40.45], [19.15, 40.30],
          [19.25, 39.70], [19.90, 38.80], [20.30, 37.50], [21.50, 36.60], [22.70, 36.05], [23.30, 36.05],
          [23.55, 36.40], [24.00, 37.20], [24.15, 37.55], [24.45, 37.82], [24.65, 38.08], [25.20, 38.70],
          [25.55, 39.40], [26.00, 39.90], ...DARDANELLES.slice().reverse(), P.gallipoli,
          [26.80, 40.45], [27.15, 40.58], [27.70, 40.80], [28.30, 40.62], [28.80, 40.42], P.mudanya, P.bursa]),
    },
    markers: {
      'rome-1495': { lnglat: P.rome, icon: 'crown', color: 'papacy', label: 'Rome',
        note: 'Alexander VI gives Cem up to Charles VIII, January 1495' },
      capua: { lnglat: P.capua, icon: 'flag', color: 'naples', label: 'Capua',
        note: 'Cem falls ill on the march, February 1495' },
      'naples-1495': { lnglat: P.naples, icon: 'cross', color: 'naples', label: 'Naples',
        note: 'Cem dies, 25 February 1495' },
      'bursa-1499': { lnglat: P.bursa, icon: 'landmark', color: 'ottomans', label: 'Bursa', image: 'cem-tomb-bursa',
        note: 'Cem buried at the Muradiye, 1499' },
    } },
  { dir: '040-the-new-fleet', id: 'the-new-fleet',
    title: 'A Fleet with Guns', date: '1495 – 1498', when: '1495-03',
    routeFiles: {
      // Bostan has the voyage to Alexandria; the start at Istanbul, where the fleet lay, is inferred, and the lane
      // runs by the Sea of Marmara and the Dardanelles, down the Aegean east of Andros and Naxos, past Amorgos and
      // between Crete and Kasos, and across the open sea to Alexandria.
      'kemal-reis-1498': route('kemal-reis-1498', 'Kemal Reis carries the revenues for Mecca and Medina by sea to Alexandria, 1498', 'ottomans',
        [P.istanbul, ...MARMARA_WEST, P.gallipoli, ...DARDANELLES, [25.60, 39.50], [25.40, 38.90], [25.35, 38.30],
          [25.55, 37.75], [25.70, 37.30], [26.15, 37.05], [26.10, 36.45], [26.55, 35.40], [29.85, 31.30],
          P.alexandria]),
    },
    markers: {
      'istanbul-1496': { lnglat: P.istanbul, icon: 'ship', color: 'ottomans', label: 'Istanbul',
        note: 'The fleet rebuilt, over 250 ships by 1496' },
      'sinop-1495': { lnglat: P.sinop, icon: 'hammer', color: 'ottomans', label: 'Sinop',
        note: 'A new göke built, 1495' },
      'alexandria-1498': { lnglat: P.alexandria, icon: 'anchor', color: 'mamluks', label: 'Alexandria',
        note: 'Kemal Reis brings the revenues for Mecca, 1498' },
    } },
  { dir: '050-poland-and-moldavia', id: 'poland-and-moldavia',
    title: 'Poland in Moldavia', date: '1497 – 1498', when: '1497-06',
    routeFiles: {
      // Iorga's stations: out from Lviv by the Dniester and the Prut to Suceava, back north by the forest of Cosmin
      // on the road to Chernivtsi, and home to Lviv; the march out keeps west of the retreat so the two stand apart.
      'john-albert-1497': route('john-albert-1497', 'John I Albert marches on Suceava and falls back to Lviv, June – November 1497', 'poland',
        [P.lviv, [24.65, 49.10], [25.25, 48.40], [25.90, 47.90], P.suceava, P.cosmin, [25.95, 48.40], [25.45, 48.85],
          [24.85, 49.40], P.lviv]),
      // Iorga has the sanjak beys before Lviv; from Bilhorod-Dnistrovskyi north-west across the Dniester, inferred.
      'danube-begs-1498': route('danube-begs-1498', 'The sanjak beys of Kiliya and Bilhorod-Dnistrovskyi ride to Lviv, May 1498', 'ottomans',
        [P.akkerman, [29.00, 47.00], [27.00, 48.30], [25.20, 49.30], P.lviv]),
    },
    markers: {
      'suceava-1497': { lnglat: P.suceava, icon: 'castle', color: 'moldavia', label: 'Suceava', image: 'suceava-fortress',
        note: 'The Poles fail before its castle, autumn 1497' },
      'cosmin-forest': { lnglat: P.cosmin, icon: 'trees', color: 'moldavia', label: 'Cosmin Forest',
        note: 'The Polish army destroyed, October 1497' },
      lwow: { lnglat: P.lviv, icon: 'castle', color: 'poland', label: 'Lviv',
        note: 'Ottoman raiders before its walls, May 1498' },
      'kiliya-1498': { lnglat: P.kiliya, icon: 'flag', color: 'ottomans', label: 'Kiliya',
        note: 'Its sanjak bey rides into Poland, 1498' },
      'akkerman-1498': { lnglat: P.akkerman, icon: 'flag', color: 'ottomans', label: 'Bilhorod-Dnistrovskyi',
        note: 'Its sanjak bey rides into Poland, 1498' },
    } },
];

// The plan: bbox, zones and route ids from map.yaml, marker ids and battles from pages.yaml, sources from text.yaml.
const PLAN = `${STORY}/.plan/030-the-quiet-years`;
const read = f => yaml.load(fs.readFileSync(`${PLAN}/${f}`, 'utf8'));
const map = read('map.yaml'), planPages = read('pages.yaml'), text = read('text.yaml');
const textPages = text.pages || text;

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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Quiet Years"\n');
for (const p of pages) {
  const plan = planPages.find(x => x.id === p.id), m = map[p.id];
  if (!plan || !m) throw new Error('no plan for ' + p.id);
  const routes = m.routes.map(r => r.id), markers = plan.markers;
  for (const id of markers) if (!p.markers[id]) throw new Error(`${p.id}: no marker ${id}`);
  for (const id of routes) if (!p.routeFiles[id]) throw new Error(`${p.id}: no route ${id}`);
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${m.bbox.join(', ')}]\n` +
    `zones: ${list(m.zones)}\nroutes: ${list(routes)}\nmarkers: ${list(markers)}\n`;
  if (plan.battles && plan.battles.length) y += `battle: ${plan.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  const sources = (textPages[p.id] || {}).sources;
  if (!kept && !sources) throw new Error('no sources for ' + p.id);
  y += kept ? kept[0] : 'sources:\n' + sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + markers.map(id => yamlMarker(id, p.markers[id])).join(''));
  for (const id of routes) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(p.routeFiles[id]) + '\n');
  }
}
console.log('section 030: wrote', pages.length, 'pages');
