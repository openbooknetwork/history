// Writes the page files, routes and markers of section 100, cairo. Run from the repo root:
//   node content/ottoman-bayezid-ii-selim-i/.plans/pages100.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-bayezid-ii-selim-i/.plan/100-cairo/{pages,map}.yaml. The phase pages of
// ridaniya-1517 (021-023) are the battle implementor's. The sources give the stations of each route and no road:
// the comment over each says what the line follows between them.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ottoman-bayezid-ii-selim-i';
const SEC = `${STORY}/pages/100-cairo`;
const HEAD = '# Written by content/ottoman-bayezid-ii-selim-i/.plans/pages100.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their articles; the zone generator's points (zones.mjs) where it has the place.
const P = {
  cairo: [31.24, 30.04], damascus: [36.3, 33.51], gaza: [34.46, 31.5], khanYunis: [34.306, 31.346],
  jisrYaqub: [35.628, 33.009], tiberias: [35.53, 32.795], ramla: [34.866, 31.928], rafah: [34.245, 31.287],
  arish: [33.8, 31.13], salihiyya: [31.98, 30.77], bilbeis: [31.567, 30.417], khanqa: [31.368, 30.21],
  birkatAlHajj: [31.355, 30.135], ridaniya: [31.285, 30.07], muqattam: [31.29, 30.03],
  bulaq: [31.23, 30.063], citadel: [31.26, 30.029], babZuwayla: [31.258, 30.043], giza: [31.21, 30.012],
  alexandria: [29.92, 31.2], rosetta: [30.416, 31.404], roda: [31.228, 30.017], suez: [32.55, 29.967],
  jeddah: [39.173, 21.543], mecca: [39.826, 21.423], medina: [39.611, 24.467], aden: [45.019, 12.786],
  istanbul: [28.955, 41.013],
};

// The desert road of northern Sinai, south of the Bardawil lagoon: Qantara, Qatya and Bir al-Abd (no source names
// them; the road the Ottoman army took in January 1517, Muir, claim 100.9, between Salihiyya and Arish).
const SINAI_W_E = [[32.32, 30.85], [32.78, 30.98], [33.0, 31.01], [33.4, 31.04]];
// Damascus to the coastal plain by the bridge of Jisr Ya'qub, the west shore of the lake of Tiberias, Lajjun and
// Wadi Ara: the old road of Turan's stations (Sinan Pasha, December 1516).
const SYRIA_N_S = [P.damascus, [36.0, 33.3], [35.82, 33.12], P.jisrYaqub, [35.56, 32.9], P.tiberias, [35.45, 32.7],
  [35.18, 32.57], [35.0, 32.45], [34.95, 32.3], P.ramla, [34.65, 31.75]];

// The Nile at Cairo, drawn as water on the two city pages (cairo-streets, end-of-tumanbay), since the base map draws
// no river at that scale. Reconstruction: south of Roda and north of Gezira the line is Natural Earth's (story/tools/
// ground.py, boxes 31.0,29.3,31.4,30.25 and 30.9,30.1,31.4,30.5), from 29.3 in the south to the head of the Delta and
// along its two branches to 30.34 and 30.5, so that it runs off the frame on every screen; between them it splits round Roda and round the island off Bulaq (Gezira),
// drawn by hand from today's islands, since no Overpass server answered for them. The river ran further east in 1517
// and the island off Bulaq was younger and smaller (Selim's camp, Muir, claim 100.29): the channels are today's, and
// widths are chosen to read on a phone.
const NILE_ROW = () => ({ id: 'nile', name: 'The Nile' });
const J1 = [31.2265, 30.0365], J2 = [31.226, 30.08], RODA_S = [31.225, 29.996], DELTA = [31.14527, 30.17532];
const NILE = [
  // south of the frame: Natural Earth from 29.3, so the river runs off every screen
  { path: [[31.21572, 29.3], [31.21201, 29.34821], [31.21347, 29.35973], [31.21689, 29.36534], [31.22226, 29.37112],
    [31.22682, 29.37971], [31.22779, 29.39387], [31.22535, 29.40534], [31.21575, 29.41743], [31.21347, 29.42857],
    [31.21534, 29.43708], [31.22014, 29.4429], [31.22698, 29.44831], [31.23463, 29.45592], [31.24415, 29.47317],
    [31.26181, 29.53168], [31.26783, 29.53795], [31.27467, 29.54169], [31.28028, 29.54719], [31.28297, 29.55895],
    [31.27125, 29.58771], [31.26865, 29.59992], [31.27044, 29.62519], [31.27727, 29.64456], [31.2885, 29.65872],
    [31.30364, 29.66881], [31.28036, 29.69656], [31.27198, 29.71259], [31.26865, 29.73343], [31.27247, 29.75418],
    [31.29013, 29.78437], [31.2968, 29.80536], [31.29648, 29.84333], [31.28867, 29.88496], [31.27597, 29.92268], [31.26181, 29.9488], [31.23634, 29.97443],
    [31.22535, 29.98937], RODA_S], width: 550 },
  // west of Roda, the main stream, and east of it, the narrow arm by the old city
  { path: [RODA_S, [31.2195, 30.008], [31.218, 30.019], [31.221, 30.029], J1], width: 450 },
  { path: [RODA_S, [31.2315, 30.01], [31.2335, 30.022], [31.231, 30.032], J1], width: 150 },
  // east of the island off Bulaq, the main stream by Bulaq, and west of it, towards Giza's bank
  { path: [J1, [31.2305, 30.043], [31.2325, 30.052], [31.2335, 30.062], [31.231, 30.072], J2], width: 400 },
  { path: [J1, [31.2235, 30.04], [31.2165, 30.048], [31.2135, 30.058], [31.2145, 30.068], [31.219, 30.077], J2], width: 300 },
  // north of Gezira to the head of the Delta (Natural Earth's Nile and Rosetta Branch), then the two branches past
  // the frame
  { path: [J2, [31.232, 30.095], [31.2374, 30.11461], [31.23691, 30.12385], [31.23406, 30.13337], [31.22845, 30.14106],
    [31.21852, 30.1461], [31.17945, 30.15009], [31.16627, 30.15587], DELTA], width: 500 },
  { path: [DELTA, [31.11793, 30.18899], [31.09327, 30.20665], [31.08115, 30.2117], [31.06756, 30.2215], [31.05958, 30.22374],
    [31.05079, 30.22175], [31.03688, 30.21227], [31.02923, 30.20942], [31.00872, 30.20966], [30.99098, 30.2152],
    [30.97861, 30.22565], [30.97389, 30.2405], [30.97275, 30.26289], [30.96974, 30.2733], [30.96339, 30.2777],
    [30.95045, 30.28498], [30.92677, 30.29169], [30.91993, 30.30569], [30.91798, 30.31578], [30.91822, 30.32697],
    [30.91676, 30.33605], [30.90927, 30.33979], [30.9, 30.34184]], width: 400, name: 'The Rosetta branch of the Nile' },
  { path: [DELTA, [31.13421, 30.19241], [31.11525, 30.21536], [31.11109, 30.22683], [31.11085, 30.25499], [31.10792, 30.27082],
    [31.1006, 30.2777], [31.10402, 30.32229], [31.10361, 30.33234], [31.09278, 30.34394], [31.06682, 30.36054],
    [31.05576, 30.37458], [31.08693, 30.37014], [31.10654, 30.38239], [31.10361, 30.40123], [31.10345, 30.41271],
    [31.11907, 30.41096], [31.12501, 30.40265], [31.13494, 30.42841], [31.13575, 30.44623], [31.15455, 30.46125],
    [31.17945, 30.46955], [31.17897, 30.48806], [31.1998, 30.49742], [31.20332, 30.5]], width: 400,
    name: 'The Damietta branch of the Nile' },
].map(w => ({ ...NILE_ROW(), ...w }));

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-tumanbay-and-gaza', id: 'tumanbay-and-gaza',
    title: 'Tumanbay and the fight near Gaza', date: 'October – December 1516', when: '1516-12-21',
    bbox: [30.6, 29.4, 37.0, 34.2], battle: 'gaza-1516',
    zones: ['ottomans-1516c', 'mamluks-1516b', 'venice-1503', 'sharifate-1481', 'ramazan-1481', 'dulkadir-1481', 'knights-1481'],
    routes: ['ghazali-1516-gaza', 'sinan-1516-gaza'],
    routeFiles: {
      // sourced: Turan's stations, Damascus, Jisr Ya'qub, the lake of Tiberias, Ramla, Gaza, and the meeting at Khan
      // Yunis south-west of Gaza
      'sinan-1516-gaza': route("Hadım Sinan Pasha's vanguard marches from Damascus by Gaza to Khan Yunis, December 1516", 'ottomans',
        [...SYRIA_N_S, P.gaza, [34.4, 31.43], P.khanYunis]),
      // reconstruction: the sources give Cairo and Khan Yunis only; the stations between are those of the desert road
      // the Ottoman army takes the other way in January (Muir, claim 100.9)
      'ghazali-1516-gaza': route("Janbirdi al-Ghazali's Mamluks march from Cairo across Sinai to Khan Yunis, end of October – December 1516", 'mamluks',
        [P.cairo, P.khanqa, P.bilbeis, P.salihiyya, ...SINAI_W_E, P.arish, [34.0, 31.2], P.rafah, P.khanYunis]),
    },
    markers: {
      'cairo-1516-10': { lnglat: P.cairo, icon: 'crown', color: 'mamluks', label: 'Cairo', rank: 2,
        note: 'Tumanbay made sultan, 10 October 1516' },
      'damascus-1516-12': { lnglat: P.damascus, icon: 'tent', color: 'ottomans', label: 'Damascus',
        note: "Selim I's camp; Hadım Sinan Pasha leads the vanguard, 1516" },
      'gaza-1516-12': { lnglat: P.gaza, icon: 'flame', color: 'ottomans', label: 'Gaza',
        note: 'Its people rise on a false report and are massacred, 1516' },
      'khan-yunis-1516': { lnglat: P.khanYunis, icon: 'landmark', color: 'ottomans', label: 'Khan Yunis',
        note: 'The caravanserai where the fight is fought, 21 Dec. 1516' },
    } },
  { dir: '020-ridaniya', id: 'ridaniya',
    title: 'Across Sinai to Ridaniya', date: 'January 1517', when: '1517-01',
    bbox: [30.9, 29.7, 34.8, 31.8], battle: 'ridaniya-1517',
    zones: ['ottomans-1516c', 'mamluks-1516b'],
    routes: ['tumanbay-1517-ridaniya', 'selim-1517-sinai'],
    routeFiles: {
      // sourced: Muir's and Emecen's stations, Gaza, Arish, Salihiyya, Bilbeis, Khanqa, Birkat al-Hajj; between Gaza and
      // Arish the coast road by Rafah, between Arish and Salihiyya the desert road south of the Bardawil lagoon
      'selim-1517-sinai': route('Selim I marches from Gaza across Sinai to Birkat al-Hajj, January 1517', 'ottomans',
        [P.gaza, [34.4, 31.43], P.khanYunis, P.rafah, [34.0, 31.2], P.arish, ...[...SINAI_W_E].reverse(), P.salihiyya,
          P.bilbeis, P.khanqa, P.birkatAlHajj]),
      // sourced: from the city out to the camp and the ditch at Ridaniya (Ibn Iyas)
      'tumanbay-1517-ridaniya': route("Tumanbay's Mamluks march out of Cairo to the line at Ridaniya, January 1517", 'mamluks',
        [P.cairo, [31.262, 30.055], P.ridaniya]),
    },
    markers: {
      'gaza-1517-01': { lnglat: P.gaza, icon: 'flag', color: 'ottomans', label: 'Gaza',
        note: 'Selim I joins his vanguard, 2 January 1517' },
      'arish-1517': { lnglat: P.arish, icon: 'droplet', color: 'mamluks', label: 'Arish',
        note: 'The army comes out of the desert short of water, 11 Jan 1517' },
      'salihiyya-1517': { lnglat: P.salihiyya, icon: 'tent', color: 'mamluks', label: 'Salihiyya',
        note: 'The Ottoman army reaches it, 16 January 1517' },
      'birkat-al-hajj-1517': { lnglat: P.birkatAlHajj, icon: 'tent', color: 'mamluks', label: 'Birkat al-Hajj', rank: 1,
        note: "Selim I's last camp and muster, 20 January 1517" },
      'muqattam-1517': { lnglat: P.muqattam, icon: 'mountain', color: 'mamluks', label: 'Muqattam hills', rank: 1,
        image: 'muqattam-hills',
        note: "Tumanbay's ditch begins under them, January 1517" },
      'cairo-1517-01': { lnglat: P.cairo, icon: 'shield', color: 'mamluks', label: 'Cairo', rank: 2,
        note: 'Tumanbay digs his line outside the city, January 1517' },
    } },
  { dir: '030-cairo-streets', id: 'cairo-streets',
    title: 'Three days in the streets of Cairo', date: 'January – February 1517', when: '1517-01-26',
    bbox: [31.15, 29.97, 31.32, 30.10], water: NILE,
    zones: ['ottomans-1517'],
    routes: ['tumanbay-1517-cairo-flight'],
    routeFiles: {
      // sourced: Tumanbay crosses the Nile by boat to Giza (Muir, Kanat); the line leaves the streets by the south-west
      // and crosses the river by Roda
      'tumanbay-1517-cairo-flight': route('Tumanbay escapes from Cairo over the Nile to Giza, end of January 1517', 'mamluks',
        [P.babZuwayla, [31.245, 30.035], [31.232, 30.025], [31.222, 30.018], P.giza]),
    },
    markers: {
      'bulaq-1517': { lnglat: P.bulaq, icon: 'tent', color: 'ottomans', label: 'Bulaq',
        note: "Selim I's camp; the Citadel's keys brought, January 1517" },
      'citadel-of-cairo-1517-01': { lnglat: P.citadel, icon: 'castle', color: 'ottomans', label: 'Citadel of Cairo',
        image: 'citadel-of-cairo',
        note: 'Selim I comes up before it in the street fighting, Jan. 1517' },
      'bab-zuwayla-1517-02': { lnglat: P.babZuwayla, icon: 'landmark', color: 'ottomans', label: 'Zuwayla gate',
        note: 'Selim I rides through in state, February 1517' },
      'giza-1517-01': { lnglat: P.giza, icon: 'sailboat', color: 'ottomans', label: 'Giza',
        note: 'Tumanbay escapes over the Nile, end of January 1517' },
    } },
  { dir: '040-end-of-tumanbay', id: 'end-of-tumanbay',
    title: 'The end of Tumanbay', date: 'February – April 1517', when: '1517-02',
    bbox: [31.0, 29.85, 31.4, 30.15], water: NILE,
    zones: ['ottomans-1517'],
    routes: ['selim-1517-giza'],
    routeFiles: {
      // reconstruction: Emecen gives the crossing towards Giza and not its place; the route starts from the camp at
      // Bulaq, where the page before puts Selim, crosses the Nile and runs south to Giza
      'selim-1517-giza': route('Selim I crosses the Nile from Bulaq towards Giza, March 1517', 'ottomans',
        [P.bulaq, [31.218, 30.05], [31.212, 30.03], P.giza]),
    },
    markers: {
      'giza-1517-03': { lnglat: P.giza, icon: 'swords', color: 'ottomans', label: 'Giza',
        image: 'giza-pyramids-early-view',
        note: 'Tumanbay beaten near the Pyramids, end of March 1517' },
      'citadel-of-cairo-1517-03': { lnglat: P.citadel, icon: 'skull', color: 'ottomans', label: 'Citadel of Cairo',
        note: 'The Mamluk emirs held here are put to death, 1517' },
      'bab-zuwayla-1517-04': { lnglat: P.babZuwayla, icon: 'landmark', color: 'ottomans', label: 'Zuwayla gate', rank: 2,
        image: 'bab-zuwayla',
        note: 'Tumanbay hanged here, 13 April 1517' },
    } },
  { dir: '050-holy-cities-and-red-sea', id: 'holy-cities-and-red-sea',
    title: 'The holy cities and the Red Sea', date: 'May – July 1517', when: '1517-05',
    bbox: [28.5, 11.8, 46.0, 31.8],
    zones: ['ottomans-1517', 'sharifate-1481', 'venice-1503', 'knights-1481', 'ramazan-1481', 'dulkadir-1481', 'safavids-1516b'],
    routes: ['selim-1517-alexandria'],
    routeFiles: {
      // sourced: Emecen's stations, Cairo, Alexandria, Rosetta, Roda; out by the west of the Delta and Damanhur, back
      // by Rosetta and up the Rosetta branch of the Nile
      'selim-1517-alexandria': route('Selim I rides from Cairo to Alexandria and back by Rosetta to Roda, May – June 1517', 'ottomans',
        [P.cairo, [31.0, 30.35], [30.7, 30.7], [30.47, 31.04], [30.2, 31.15], P.alexandria, [30.1, 31.12], [30.33, 31.2],
          P.rosetta, [30.55, 31.0], [30.85, 30.6], [31.1, 30.2], P.roda]),
    },
    markers: {
      'alexandria-1517': { lnglat: P.alexandria, icon: 'anchor', color: 'ottomans', label: 'Alexandria',
        note: 'Selim I sees his fleet, 28 May 1517' },
      'cairo-1517-07': { lnglat: P.cairo, icon: 'key', color: 'ottomans', label: 'Cairo',
        note: 'Abu Numayy brings the keys of the Kaaba, July 1517' },
      'suez-1517': { lnglat: P.suez, icon: 'anchor', color: 'ottomans', label: 'Suez',
        note: "The Red Sea fleet's yard, now the sultan's, 1517" },
      'jeddah-1517': { lnglat: P.jeddah, icon: 'shield', color: 'sharifate', label: 'Jeddah',
        image: 'jeddah-portuguese-view',
        note: 'Selman Reis holds it against a Portuguese fleet, 1517' },
      'mecca-1517': { lnglat: P.mecca, icon: 'moon-star', color: 'sharifate', label: 'Mecca',
        note: "Its sharif accepts Selim I's protection, July 1517" },
      'medina-1517': { lnglat: P.medina, icon: 'moon-star', color: 'sharifate', label: 'Medina',
        note: "Under Selim I's protection with Mecca, July 1517" },
      'aden-1517': { lnglat: P.aden, icon: 'ship', label: 'Aden',
        note: 'Threatened by Portuguese fleets at the Red Sea mouth, 1517' },
    } },
  { dir: '060-leaving-egypt', id: 'leaving-egypt',
    title: "The caliph, Khayr Bey and Piri Reis's map", date: '1517', when: '1517-09',
    bbox: [27.5, 29.5, 37.5, 41.8],
    zones: ['ottomans-1517', 'venice-1503', 'knights-1481', 'ramazan-1481', 'dulkadir-1481', 'safavids-1516b', 'sharifate-1481'],
    routes: ['caliph-1517-istanbul', 'selim-1517-return'],
    routeFiles: {
      // reconstruction: Emecen sends the caliph by sea with the fleet, and the fleet lay at Alexandria (claim 100.45);
      // down the Delta to Alexandria, then the sea lane west of Rhodes, through the Aegean between the islands, the
      // Dardanelles and the Sea of Marmara, none of which a source gives
      'caliph-1517-istanbul': route('The caliph al-Mutawakkil is carried from Cairo to Alexandria and with the fleet to Istanbul, 1517', 'caliphate',
        [P.cairo, [31.0, 30.35], [30.7, 30.7], [30.47, 31.04], [30.2, 31.15], P.alexandria, [29.9, 31.35], [28.6, 33.5],
          [27.5, 35.85], [26.95, 36.5], [26.5, 37.3], [26.47, 37.65], [26.3, 38.15], [26.2, 38.3], [26.25, 38.55], [25.75, 38.95],
          [25.8, 39.6], [26.05, 40.0], [26.25, 40.06], [26.38, 40.125], [26.39, 40.15], [26.392, 40.172], [26.397, 40.186], [26.42, 40.205], [26.48, 40.23],
          [26.55, 40.3], [26.75, 40.45], [27.4, 40.65], [28.4, 40.9], [28.85, 40.95], [28.95, 40.998], P.istanbul]),
      // sourced: Emecen's stations, Cairo, Gaza, Damascus; the desert road across Sinai, then north by the coastal
      // plain and the bridge of Jisr Ya'qub, as Sinan Pasha's march of December 1516 the other way
      'selim-1517-return': route('Selim I marches from Cairo by Gaza to Damascus, September – October 1517', 'ottomans',
        [P.cairo, P.khanqa, P.bilbeis, P.salihiyya, ...SINAI_W_E, P.arish, [34.0, 31.2], P.rafah, P.khanYunis, [34.4, 31.43],
          P.gaza, ...[...SYRIA_N_S].reverse()]),
    },
    markers: {
      'cairo-1517-09': { lnglat: P.cairo, icon: 'scroll', color: 'ottomans', label: 'Cairo',
        image: 'khayr-bey-complex',
        note: 'Khayr Bey made governor; Selim I leaves, September 1517' },
      'alexandria-1517-06': { lnglat: P.alexandria, icon: 'ship', color: 'ottomans', label: 'Alexandria',
        note: 'The fleet sails for Istanbul with the spoil, 1517' },
      'istanbul-1517': { lnglat: P.istanbul, icon: 'landmark', color: 'ottomans', label: 'Istanbul',
        note: 'The caliph al-Mutawakkil is brought here, 1517' },
      'damascus-1517-10': { lnglat: P.damascus, icon: 'flag', color: 'ottomans', label: 'Damascus',
        note: 'Selim I arrives from Gaza, 7 October 1517' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/100-cairo/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page ' + id);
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Cairo"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  if (p.water) y += 'emblem:\n  kind: battle-plan\n  water:\n' + p.water.map(w =>
    `    - {path: ${list(w.path)}, width: ${w.width}, id: ${w.id}, name: ${w.name}}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 100: wrote', pages.length, 'pages');
