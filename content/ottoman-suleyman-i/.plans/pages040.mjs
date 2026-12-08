// Writes the page files, routes and markers of section 040, baghdad. Run from the repo root:
//   node content/ottoman-suleyman-i/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-suleyman-i/.plan/040-baghdad/{pages,map,text,battles}.yaml. Every route of the
// plan is a `reconstruction`: the sources give the stations and no road, and the comment over each route says what
// its line follows between them.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ottoman-suleyman-i';
const SEC = `${STORY}/pages/040-baghdad`;
const HEAD = '# Written by content/ottoman-suleyman-i/.plans/pages040.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their articles.
const P = {
  algiers: [3.059, 36.776], istanbul: [28.976, 41.012], goldenHorn: [28.975, 41.019], uskudar: [29.015, 41.023],
  topkapi: [28.983, 41.012], aleppo: [37.16, 36.2], fondi: [13.425, 41.357], sperlonga: [13.433, 41.258],
  reggio: [15.647, 38.111], bizerte: [9.874, 37.274], laGoletta: [10.305, 36.818], tunis: [10.166, 36.806],
  carthage: [10.323, 36.853], preveza: [20.75, 38.958], pylos: [21.696, 36.913], konya: [32.483, 37.867],
  adana: [35.321, 37.0], erzurum: [41.27, 39.905], tabriz: [46.292, 38.08], hamadan: [48.515, 34.799],
  baghdad: [44.366, 33.315], basra: [47.81, 30.509], van: [43.343, 38.502], bitlis: [42.108, 38.4],
  diyarbakir: [40.231, 37.914], ujan: [46.83, 37.93], soltaniyeh: [48.797, 36.434], qasrShirin: [45.578, 34.516],
  sehrizor: [44.39, 35.47], dargazin: [49.06, 35.36], ahlat: [42.49, 38.75], maragheh: [46.24, 37.39],
  barcelona: [2.177, 41.383], cagliari: [9.11, 39.215], annaba: [7.767, 36.9], mahon: [4.266, 39.888],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// Shared stretches.
// By sea round Greece, from the Dardanelles to the Ionian off Preveza: the Aegean west of Lemnos, the channel of
// Cavo Doro, the strait between Cape Maleas and Kythira, Cape Matapan, and the coast of Messenia by Navarino.
const aegeanSouth = [[26.8, 40.45], [26.68, 40.375], [26.53, 40.285], [26.44, 40.225], [26.38, 40.19],
  [26.395, 40.155], [26.37, 40.135], [26.3, 40.1], [26.2, 40.03], [26.1, 40.0], [25.6, 39.6],
  [25.0, 38.6], [24.68, 38.08], [24.55, 37.9], [24.15, 37.6], [23.9, 37.0], [23.4, 36.45], [23.3, 36.4], [23.1, 36.05],
  [22.7, 36.1], [22.5, 36.3], [21.9, 36.62], [21.65, 36.7], [21.6, 36.88]];
const marmaraWest = [P.goldenHorn, [28.97, 40.99], [28.83, 40.94], [28.5, 40.9], [27.8, 40.8], [27.0, 40.55]];
// The army road across Anatolia between Istanbul and Konya, by İzmit, Bilecik, Eskişehir, Afyon and Akşehir.
const istanbulKonya = [P.istanbul, P.uskudar, [29.25, 40.92], [29.43, 40.8], [29.92, 40.77], [30.2, 40.5],
  [29.98, 40.14], [30.52, 39.78], [30.54, 38.76], [31.42, 38.36], P.konya];
// From Konya by Ereğli and the Gülek pass to the Cilician plain at Adana, and by the Belen pass to Aleppo.
const konyaAleppo = [P.konya, [34.05, 37.51], [34.6, 37.33], [34.8, 37.25], [34.9, 36.95], P.adana, [35.63, 36.96],
  [36.05, 36.97], [36.3, 36.85], [36.3, 36.6], [36.25, 36.49], [36.5, 36.35], [36.85, 36.25], P.aleppo];
// From Aleppo by the Euphrates at Birecik and by Urfa to Diyarbakır.
const aleppoDiyarbakir = [P.aleppo, [37.5, 36.6], [37.98, 37.03], [38.79, 37.16], [39.5, 37.6], P.diyarbakir];
// From Diyarbakır by Silvan to Bitlis and Ahlat, north of Lake Van by Erciş, and by Çaldıran, Khoy and Marand to
// Tabriz.
const diyarbakirTabriz = [P.diyarbakir, [41.0, 38.14], [41.6, 38.3], P.bitlis, P.ahlat, [43.0, 38.95], [43.36, 39.03],
  [43.93, 39.14], [44.5, 38.9], [44.95, 38.55], [45.77, 38.43], P.tabriz];
// From Tabriz by Ujan, Mianeh and Zanjan to Soltaniyeh.
const tabrizSoltaniyeh = [P.tabriz, P.ujan, [47.71, 37.42], [48.48, 36.67], P.soltaniyeh];

const pages = [
  { dir: '010-the-admiral-from-algiers', id: 'the-admiral-from-algiers',
    title: 'The Admiral from Algiers', date: 'August 1533 – September 1534', when: '1533-08',
    bbox: [1.5, 33.5, 38.5, 43.0],
    zones: ['ottomans-1526', 'hafsids-1520', 'safavids-1520', 'spain-1530', 'france-1520', 'papal-states-1520',
      'venice-1520', 'knights-1530', 'ramazan-1520'],
    routes: ['hayreddin-1533-to-istanbul', 'hayreddin-1533-to-aleppo', 'hayreddin-1534-fleet'],
    routeFiles: {
      // reconstruction: what the two accounts share. East from Algiers off the coast, north of Sicily, through the
      // Strait of Messina, across the Ionian to Preveza, down the coast to Navarino (Pylos), round Cape Matapan
      // and up the Aegean and the Dardanelles to the Golden Horn.
      'hayreddin-1533-to-istanbul': route('Hayreddin Barbarossa sails from Algiers to Istanbul, August–December 1533', 'ottomans',
        [P.algiers, [3.3, 36.95], [5.0, 37.2], [8.0, 37.6], [9.8, 37.6], [11.5, 38.3], [12.4, 38.4], [13.5, 38.4],
          [14.8, 38.28], [15.4, 38.33], [15.6, 38.32], [15.68, 38.3], [15.655, 38.25], [15.615, 38.215], [15.6, 38.18],
          [15.57, 38.05], [15.6, 37.9], [15.9, 37.85], [16.2, 37.85], [17.5, 38.2],
          [20.2, 38.9], [20.72, 38.95], [20.6, 38.93], [20.45, 38.8], [20.3, 38.6], [20.2, 38.2], [20.6, 37.6],
          [21.55, 37.0], P.pylos, ...aegeanSouth.slice().reverse().slice(1), ...marmaraWest.slice().reverse()]),
      // reconstruction: the army road by Konya and the Cilician plain at Adana; the way back is not drawn
      'hayreddin-1533-to-aleppo': route('Hayreddin Barbarossa goes overland from Istanbul to Aleppo, December 1533', 'ottomans',
        [...istanbulKonya, ...konyaAleppo.slice(1)]),
      // reconstruction: out by the Dardanelles and round Greece, through the Strait of Messina from Reggio, north
      // along the coast of Calabria and Campania to Sperlonga, the march inland to Fondi and back to the shore, and
      // across the open sea to Bizerte, La Goletta and Tunis
      'hayreddin-1534-fleet': route("Hayreddin Barbarossa's fleet raids Italy and takes Tunis, summer 1534", 'ottomans',
        [...marmaraWest, ...aegeanSouth, P.pylos, [21.55, 37.0], [20.6, 37.6], [19.0, 37.9], [16.2, 37.85],
          [15.9, 37.85], [15.6, 37.9], [15.6, 38.05], [15.62, 38.1], P.reggio, [15.6, 38.18], [15.615, 38.215],
          [15.655, 38.25], [15.68, 38.3], [15.75, 38.4], [15.7, 38.6], [15.9, 39.0],
          [15.65, 39.6], [15.0, 39.9], [14.6, 40.4], [14.3, 40.45], [14.1, 40.55], [13.75, 40.65], [13.5, 40.95],
          [13.48, 41.2], P.sperlonga, P.fondi, P.sperlonga, [13.3, 41.15], [11.5, 39.2], [10.2, 37.6], [9.9, 37.32],
          P.bizerte, [10.0, 37.33], [10.4, 37.12], [10.4, 36.95], P.laGoletta, P.tunis]),
    },
    markers: {
      'algiers-1533': { lnglat: P.algiers, icon: 'ship', color: 'ottomans', label: 'Algiers',
        note: 'Hayreddin Barbarossa sails for Istanbul, August 1533' },
      'istanbul-1533': { lnglat: P.istanbul, icon: 'crown', color: 'ottomans', label: 'Istanbul',
        note: 'Süleyman receives Hayreddin, 28 December 1533' },
      'aleppo-1533': { lnglat: P.aleppo, icon: 'scroll-text', color: 'ottomans', label: 'Aleppo',
        note: 'Hayreddin made beylerbey of Algiers, winter 1533–1534' },
      'fondi-1534': { lnglat: P.fondi, icon: 'flame', color: 'spain', label: 'Fondi', image: 'giulia-gonzaga-portrait',
        note: "Hayreddin's raid misses Giulia Gonzaga, summer 1534" },
      'la-goletta-1534': { lnglat: P.laGoletta, icon: 'anchor', color: 'hafsids', label: 'La Goletta',
        note: 'Hayreddin lands at the mouth of the lake of Tunis, 1534' },
      'tunis-1534': { lnglat: P.tunis, icon: 'flag', color: 'ottomans', label: 'Tunis', rank: 1,
        note: 'Hayreddin takes the city, August or September 1534' },
    } },
  { dir: '020-the-two-iraqs', id: 'the-two-iraqs',
    title: 'Tabriz and Baghdad', date: 'June 1534 – January 1536', when: '1534-06',
    bbox: [35.5, 29.5, 50.5, 41.5],
    zones: ['ottomans-1526', 'safavids-1520', 'georgia-1520', 'ramazan-1520', 'hafsids-1520'],
    routes: ['ibrahim-1534-to-tabriz', 'suleyman-1534-to-tabriz', 'suleyman-1534-to-baghdad',
      'suleyman-1535-to-tabriz', 'suleyman-1535-home'],
    routeFiles: {
      // reconstruction: Aleppo, Diyarbakır and Tabriz are given; between them the valleys by the shortest way,
      // the Euphrates at Birecik, Urfa, Silvan, Bitlis, the north shore of Lake Van, Khoy and Marand
      'ibrahim-1534-to-tabriz': route('İbrahim Pasha marches from Aleppo by Diyarbakır to Tabriz, May–July 1534', 'ottomans',
        [...aleppoDiyarbakir, ...diyarbakirTabriz.slice(1)]),
      // reconstruction: the army road across Anatolia by İzmit, Bolu, Amasya, Tokat, Sivas and Erzincan to
      // Erzurum, then by Eleşkirt, Doğubayazıt, Khoy and Marand to Tabriz; it leaves the frame to the west
      'suleyman-1534-to-tabriz': route('Süleyman marches from Üsküdar by Erzurum to Tabriz, June–September 1534', 'ottomans',
        [P.uskudar, [29.43, 40.8], [29.92, 40.77], [30.4, 40.75], [31.6, 40.73], [34.03, 41.02], [35.83, 40.65],
          [36.55, 40.31], [37.02, 39.75], [39.49, 39.75], P.erzurum, [41.68, 39.98], [42.67, 39.8], [44.08, 39.55],
          [44.52, 39.29], [44.95, 38.55], [45.77, 38.43], P.tabriz]),
      // reconstruction: every station named; the old high road from Hamadan by Kangavar, Bisotun, Kermanshah and
      // Sarpol-e Zahab to Qasr-e Shirin, then by Khanaqin and Baqubah to Baghdad
      'suleyman-1534-to-baghdad': route('Süleyman marches from Tabriz over the mountains to Baghdad, autumn 1534', 'ottomans',
        [...tabrizSoltaniyeh, [48.7, 35.6], P.hamadan, [47.97, 34.5], [47.44, 34.39], [47.07, 34.31], [46.53, 34.11],
          [45.86, 34.46], P.qasrShirin, [45.38, 34.35], [44.95, 33.95], [44.65, 33.75], P.baghdad]),
      // reconstruction: Şehrizor, a region, stands at its seat near Kirkuk; then by Mahabad and Maragheh to Ujan
      // and Tabriz, out by Mianeh and Zanjan to Dargazin, and back the same way to Tabriz, one line that turns
      'suleyman-1535-to-tabriz': route('Süleyman marches from Baghdad by Şehrizor to Tabriz and Dargazin, spring–August 1535', 'ottomans',
        [P.baghdad, [44.55, 33.85], [44.6, 34.6], P.sehrizor, [45.0, 35.9], [45.5, 36.3], [45.72, 36.76], [46.1, 36.97],
          P.maragheh, P.ujan, P.tabriz, ...tabrizSoltaniyeh.slice(1), [48.9, 35.9], P.dargazin,
          [48.9, 35.9], ...tabrizSoltaniyeh.slice().reverse()], { offset: 5 }),
      // reconstruction: the shortest way between the towns Emecen names, by Ahlat, Bitlis, Diyarbakır and Aleppo,
      // then by the Belen pass, Adana, the Gülek pass and Konya; it leaves the frame to the west after Aleppo
      'suleyman-1535-home': route('Süleyman marches home from Tabriz by Bitlis and Aleppo to Istanbul, September 1535 – January 1536', 'ottomans',
        [...diyarbakirTabriz.slice().reverse(), ...aleppoDiyarbakir.slice().reverse().slice(1),
          ...konyaAleppo.slice().reverse().slice(1), ...istanbulKonya.slice().reverse().slice(1)], { offset: 5 }),
    },
    markers: {
      'erzurum-1534': { lnglat: P.erzurum, icon: 'landmark', color: 'ottomans', label: 'Erzurum',
        note: 'Seat of a new Ottoman province on the border, 1534–1535' },
      'tabriz-1534': { lnglat: P.tabriz, icon: 'flag', color: 'safavids', label: 'Tabriz', rank: 2,
        note: 'İbrahim Pasha enters, summer 1534; Süleyman, 28 September' },
      'hamadan-1534': { lnglat: P.hamadan, icon: 'mountain', color: 'safavids', label: 'Hamadan',
        note: "Süleyman's army comes over the mountains, 29 October 1534" },
      'baghdad-1534': { lnglat: P.baghdad, icon: 'flag', color: 'ottomans', label: 'Baghdad', rank: 2,
        image: 'abu-hanifa-mosque-baghdad', note: 'Süleyman enters without a fight, November or December 1534' },
      'basra-1534': { lnglat: P.basra, icon: 'handshake', label: 'Basra',
        note: 'Rashid, its ruler, submits to Süleyman' },
      'van-1534': { lnglat: P.van, icon: 'castle', color: 'ottomans', label: 'Van',
        note: "Ulama Pasha holds out against Tahmasp's men, winter 1534–35" },
      'bitlis-1535': { lnglat: P.bitlis, icon: 'triangle-alert', label: 'Bitlis',
        note: "Süleyman's rearguard is mauled, 13 October 1535" },
    } },
  { dir: '030-charles-at-tunis', id: 'charles-at-tunis',
    title: 'The Emperor at Tunis', date: 'May – September 1535', when: '1535-05',
    bbox: [0.5, 35.3, 12.5, 42.6], battle: 'tunis-1535',
    zones: ['ottomans-1534', 'hafsids-1534', 'safavids-1534', 'spain-1530', 'france-1520', 'papal-states-1520',
      'venice-1520', 'knights-1530'],
    routes: ['charles-1535-armada', 'hayreddin-1535-escape', 'hayreddin-1535-mahon'],
    routeFiles: {
      // reconstruction: the open sea from Barcelona north of the Balearics to the south of Sardinia, into the
      // Gulf of Cagliari, and across to the Gulf of Tunis east of Cape Farina, to the shore by Carthage
      'charles-1535-armada': route("Charles V's armada sails from Barcelona by Cagliari to Carthage, May–June 1535", 'spain',
        [[2.185, 41.37], [2.6, 41.2], [8.2, 38.7], [9.1, 38.82], [9.2, 39.1], P.cagliari, [9.3, 39.0], [10.5, 37.4],
          [10.45, 37.0], P.carthage]),
      // reconstruction: overland by the shortest way from Tunis by Béja to Annaba, and along the coast by sea,
      // past Cap de Fer, Collo and Béjaïa, to Algiers
      'hayreddin-1535-escape': route('Hayreddin Barbarossa escapes from Tunis to Annaba and sails to Algiers, July 1535', 'ottomans',
        [P.tunis, [9.6, 36.75], [9.18, 36.73], [8.6, 36.75], [8.1, 36.85], P.annaba, [7.9, 36.95], [7.75, 37.1], [7.1, 37.2],
          [6.2, 37.2], [5.1, 36.9], [4.2, 37.0], [3.3, 36.85], P.algiers]),
      // reconstruction: straight across the open sea, to the mouth of the harbour of Mahón
      'hayreddin-1535-mahon': route('Hayreddin Barbarossa sails from Algiers and sacks Mahón, September 1535', 'ottomans',
        [P.algiers, [4.35, 39.85], P.mahon]),
    },
    markers: {
      'cagliari-1535': { lnglat: P.cagliari, icon: 'ship', color: 'spain', label: 'Cagliari',
        note: "Charles V's armada gathers for the last time, June 1535" },
      'la-goletta-1535': { lnglat: P.laGoletta, icon: 'castle', color: 'ottomans', label: 'La Goletta', rank: 1,
        image: 'la-goletta-fort', note: "Charles V's army storms the fortress, 14 July 1535" },
      'tunis-1535': { lnglat: P.tunis, icon: 'flag', color: 'ottomans', label: 'Tunis',
        note: 'Charles V enters the city, 21 July 1535' },
      'bone-1535': { lnglat: P.annaba, icon: 'anchor', label: 'Annaba',
        note: 'Hayreddin Barbarossa reaches his reserve ships, July 1535' },
      'algiers-1535': { lnglat: P.algiers, icon: 'shield', color: 'ottomans', label: 'Algiers',
        note: "Hayreddin's refuge after the loss of Tunis, summer 1535" },
      'mahon-1535': { lnglat: P.mahon, icon: 'flame', color: 'spain', label: 'Mahón',
        note: 'Hayreddin Barbarossa sacks the town, September 1535' },
    } },
  { dir: '040-the-fall-of-ibrahim', id: 'the-fall-of-ibrahim',
    title: 'Istanbul, 1536', date: 'February – March 1536', when: '1536-02',
    bbox: [0.0, 29.0, 49.0, 43.5],
    zones: ['ottomans-1535', 'safavids-1534', 'hafsids-1535', 'spain-1530', 'france-1520', 'papal-states-1520',
      'venice-1520', 'knights-1530', 'georgia-1520', 'ramazan-1520'],
    routes: [], routeFiles: {},
    markers: {
      'istanbul-1536': { lnglat: P.istanbul, icon: 'scroll-text', color: 'ottomans', label: 'Istanbul', rank: 1,
        note: 'İbrahim Pasha and Jean de La Forêt draw up terms, Feb. 1536' },
      'topkapi-palace-1536': { lnglat: P.topkapi, icon: 'landmark', color: 'ottomans', label: 'Topkapı Palace', rank: 2,
        image: 'topkapi-palace-gate', note: 'İbrahim Pasha is strangled, night of 14 to 15 March 1536' },
      'algiers-1536': { lnglat: P.algiers, icon: 'map-pin', color: 'ottomans', label: 'Algiers',
        note: "Western end of Süleyman's lands, under Hayreddin, 1536" },
      'baghdad-1536': { lnglat: P.baghdad, icon: 'map-pin', color: 'ottomans', label: 'Baghdad',
        note: "Eastern end of Süleyman's lands, a province, 1536" },
      'erzurum-1536': { lnglat: P.erzurum, icon: 'landmark', color: 'ottomans', label: 'Erzurum',
        note: 'Seat of the new province on the border with Iran, 1536' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/040-baghdad/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page ' + id + ' in text.yaml');
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30 || m.note.length > 60) throw new Error('too long: ' + id);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Baghdad and Tunis"\n');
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
  const rdir = path.join(dir, 'routes');
  if (Object.keys(p.routeFiles).length) {
    fs.mkdirSync(rdir, { recursive: true });
    for (const f of fs.readdirSync(rdir)) fs.unlinkSync(path.join(rdir, f));
  }
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(rdir, id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 040: wrote', pages.length, 'pages');
