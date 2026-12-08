// Writes the page files, routes and markers of section 070, the-shah-and-the-princes. Run from the repo root:
//   node content/ottoman-suleyman-i/.plans/pages070.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-suleyman-i/.plan/070-the-shah-and-the-princes/{pages,map}.yaml. The sources give
// the stations of each route and no road or sea lane: the comment over each route says what the line follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ottoman-suleyman-i';
const SEC = `${STORY}/pages/070-the-shah-and-the-princes`;
const HEAD = '# Written by content/ottoman-suleyman-i/.plans/pages070.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the zone generator's points (zones.mjs, T) where it has the place, else by the town today.
const P = {
  istanbul: [28.97, 41.01], uskudar: [29.03, 41.02], izmit: [29.94, 40.775], eskisehir: [30.52, 39.78],
  aksehir: [31.42, 38.36], konya: [32.49, 37.87], aksaray: [34.03, 38.37], nigde: [34.68, 37.97],
  kayseri: [35.48, 38.72], sarkisla: [36.41, 39.35], sivas: [37.02, 39.75], zara: [37.75, 39.9],
  erzincan: [39.49, 39.75], askale: [40.69, 39.92], erzurum: [41.27, 39.9], hinis: [41.70, 39.37],
  malazgirt: [42.53, 39.15], adilcevaz: [42.73, 38.80], ercis: [43.36, 39.03], muradiye: [43.76, 39.0],
  caldiran: [43.92, 39.14], khoy: [44.95, 38.55], marand: [45.77, 38.43], tabriz: [46.3, 38.07],
  shabestar: [45.70, 38.18], tasuj: [45.36, 38.31], salmas: [44.77, 38.20], saray: [44.16, 38.42],
  van: [43.38, 38.5], vanFortress: [43.34, 38.50], tatvan: [42.28, 38.50], bitlis: [42.11, 38.4], silvan: [41.0, 38.14],
  diyarbakir: [40.22, 37.91], siverek: [39.32, 37.75], urfa: [38.79, 37.16], birecik: [37.98, 37.03],
  bab: [37.52, 36.37], aleppo: [37.16, 36.20],
  tripoli: [13.18, 32.89], malta: [14.42, 35.89], gozo: [14.24, 36.045],
  suez: [32.55, 29.97], aden: [45.03, 12.8], muscat: [58.59, 23.61], hormuz: [56.458, 27.1], qeshm: [56.27, 26.95],
  basra: [47.81, 30.51], cairo: [31.24, 30.04], bahrain: [50.58, 26.2],
  temesvar: [21.23, 45.75], szolnok: [20.19, 47.175], eger: [20.38, 47.9], buda: [19.04, 47.5], pest: [19.07, 47.5],
  eregli: [34.05, 37.51], amasya: [35.83, 40.65], kars: [43.1, 40.6], gyumri: [43.85, 40.79], yerevan: [44.51, 40.18],
  nakhchivan: [45.41, 39.21], julfa: [45.63, 38.96], karabakh: [46.9, 39.9], baghdad: [44.4, 33.3],
  bayburt: [40.22, 40.26], kelkit: [39.43, 40.13], sebinkarahisar: [38.42, 40.29], tokat: [36.55, 40.31],
  manisa: [27.43, 38.61], salihli: [28.14, 38.48], usak: [29.40, 38.68], afyon: [30.54, 38.76], ilgin: [31.91, 38.28],
  kutahya: [29.98, 39.42], bolu: [31.6, 40.73], tosya: [34.03, 41.02], merzifon: [35.46, 40.87],
  corum: [34.95, 40.55], ankara: [32.86, 39.93], kulu: [33.08, 39.09], kirsehir: [34.16, 39.15], yozgat: [34.81, 39.82],
  zanjan: [48.48, 36.67], qazvin: [50.0, 36.27],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// The sea lane round Arabia, from the head of the Gulf of Suez to Aden, and from Aden by Ras al-Hadd to Muscat.
const RED_SEA = [[32.57, 29.85], [32.58, 29.5], [32.75, 29.1], [33.0, 28.75], [33.25, 28.35], [33.55, 28.0], [33.85, 27.7], [34.3, 27.3], [35.5, 25.2], [37.6, 21.6],
  [40.0, 17.6], [41.9, 14.6], [43.0, 12.95], [43.45, 12.55], [44.3, 12.45], [44.9, 12.72]];
const ARABIA = [[46.5, 13.0], [48.5, 13.7], [50.5, 14.6], [52.5, 15.6], [54.6, 16.6], [56.3, 17.3], [57.3, 18.1],
  [58.3, 19.3], [59.1, 20.2], [59.8, 21.2], [60.05, 22.4], [59.6, 23.05], [59.0, 23.55], [58.65, 23.66]];
// The Gulf, from the strait of Hormuz to the mouth of the Shatt al-Arab, and up the river to Basra.
const GULF = [[56.2, 26.72], [55.9, 26.5], [55.0, 26.25], [54.5, 26.1], [54.0, 26.3], [52.8, 26.75], [51.6, 27.3], [50.6, 28.3],
  [49.8, 29.0], [49.0, 29.6], [48.75, 29.85], [48.55, 29.95], [48.4, 30.15], [48.25, 30.35], [48.1, 30.47], [47.95, 30.52]];

const pages = [
  { dir: '010-the-shahs-brother', id: 'the-shahs-brother',
    title: "The Shah's Brother", date: '1548 – 1549', when: '1548-03',
    bbox: [27.5, 34.8, 49.5, 42.3],
    zones: ['ottomans-1546', 'safavids-1534', 'georgia-1520', 'ramazan-1520', 'venice-1540'],
    routes: ['suleyman-1548-tabriz'],
    routeFiles: {
      // Istanbul across to Üsküdar, then the road by İzmit, Eskişehir and Akşehir to Konya; by Aksaray and Niğde to
      // Kayseri and Sivas; up the Kelkit and Euphrates roads to Erzurum; south by Hınıs and Malazgirt to Adilcevaz;
      // round the north of Lake Van by Erciş and Çaldıran to Khoy and Tabriz; back round the north of Lake Urmia by
      // Salmas to Van; along the south shore of Lake Van to Bitlis and Diyarbakır; by Urfa and Birecik to Aleppo.
      // The stations are Hammer's, the Wikipedia article's and Aliev's; the roads between them are no source's.
      'suleyman-1548-tabriz': route('Süleyman marches with Alqas Mirza on Tabriz and Van, and winters at Aleppo, 1548', 'ottomans',
        [P.istanbul, P.uskudar, [29.43, 40.81], P.izmit, P.eskisehir, P.aksehir, P.konya, P.aksaray, P.nigde, P.kayseri, P.sarkisla,
          P.sivas, P.zara, P.erzincan, P.askale, P.erzurum, P.hinis, P.malazgirt, P.adilcevaz, P.ercis, P.muradiye,
          P.caldiran, [45.03, 38.88], P.khoy, P.marand, P.tabriz, P.shabestar, P.tasuj, P.salmas, [44.45, 38.33],
          P.saray, P.van, [43.24, 38.39], [43.1, 38.27], [42.85, 38.27], [42.55, 38.35], [42.35, 38.44], P.tatvan,
          P.bitlis, [41.6, 38.25], P.silvan, P.diyarbakir, P.siverek, P.urfa, P.birecik, P.bab, P.aleppo]),
    },
    markers: {
      'istanbul-1548': { lnglat: P.istanbul, icon: 'flag', color: 'ottomans', label: 'Istanbul',
        note: 'Süleyman and Alqas Mirza march east, 29 March 1548' },
      sivas: { lnglat: P.sivas, icon: 'user', color: 'ottomans', label: 'Sivas',
        note: 'Prince Mustafa meets his father Süleyman, May 1548' },
      'tabriz-1548': { lnglat: P.tabriz, icon: 'flag', color: 'ottomans', label: 'Tabriz',
        note: 'Entered unopposed, emptied by Shah Tahmasp, July 1548' },
      van: { lnglat: P.vanFortress, icon: 'castle', color: 'ottomans', label: 'Van', image: 'van-fortress',
        note: 'Taken after a siege of nine or ten days, August 1548' },
      aleppo: { lnglat: P.aleppo, icon: 'tent', color: 'ottomans', label: 'Aleppo',
        note: 'Süleyman winters here, 1548 to 1549' },
    } },
  { dir: '020-tripoli', id: 'tripoli',
    title: 'Tripoli', date: 'July – August 1551', when: '1551-08',
    bbox: [9.5, 31.0, 19.5, 38.6],
    zones: ['ottomans-1548', 'knights-1530', 'spain-1530', 'hafsids-1535', 'papal-states-1520', 'venice-1540'],
    routes: ['sinan-1551-tripoli'],
    routeFiles: {
      // from the Grand Harbour of Malta round the north of the island to Mġarr on Gozo, then out west of Malta and
      // south across the sea to Tripoli; the order is Bostan's and Lane-Poole's, the lane no source's
      'sinan-1551-tripoli': route("Sinan Pasha's fleet raids Malta, sacks Gozo and sails for Tripoli, July 1551", 'ottomans',
        [[14.53, 35.91], [14.52, 35.94], [14.47, 35.97], [14.38, 36.0], [14.31, 36.015], [14.295, 36.022], [14.27, 35.995],
          [14.2, 35.96], [13.8, 34.6], [13.4, 33.3], [13.23, 32.93], P.tripoli]),
    },
    markers: {
      'tripoli-1551': { lnglat: P.tripoli, icon: 'castle', color: 'ottomans', label: 'Tripoli', image: 'tripoli-castle-libya',
        note: 'Besieged from 8 August 1551, surrenders after six days' },
      malta: { lnglat: P.malta, icon: 'flame', color: 'knights', label: 'Malta',
        note: "Sinan Pasha's fleet raids the island, July 1551" },
      gozo: { lnglat: P.gozo, icon: 'flame', color: 'knights', label: 'Gozo',
        note: 'Sacked and its people carried off, July 1551' },
    } },
  { dir: '030-hormuz', id: 'hormuz',
    title: 'Piri Reis before Hormuz', date: '1552 – 1553', when: '1552-04',
    bbox: [31.5, 12.0, 60.5, 31.5],
    zones: ['ottomans-1551', 'safavids-1548', 'sharifate-1520', 'venice-1540'],
    routes: ['piri-reis-1552', 'piri-reis-1553-return'],
    routeFiles: {
      // down the Gulf of Suez and the Red Sea to Aden, along the coast of Arabia round Ras al-Hadd to Muscat, through
      // the strait to Hormuz and Qeshm, and up the Gulf and the Shatt al-Arab to Basra; the stations are Floor's and
      // Özbaran's by the Wikipedia article, Aden Seydi Ali's and Katib Çelebi's, the lanes the map's
      'piri-reis-1552': route("Piri Reis's fleet sails round Arabia to Muscat, Hormuz and Basra, 1552", 'ottomans',
        [P.suez, ...RED_SEA, P.aden, ...ARABIA, P.muscat, [59.0, 24.2], [57.6, 24.75], [56.75, 25.6], [56.62, 26.5],
          [56.56, 26.95], [56.55, 27.06], [56.5, 27.115], P.hormuz, [56.41, 27.1], [56.39, 27.06], [56.3, 26.98], P.qeshm, ...GULF, P.basra]),
      // down the Shatt al-Arab and the Gulf to the wreck near Bahrain, round Qatar and out by the strait, and round
      // Arabia by Aden to Suez; no source read names a station after Bahrain
      'piri-reis-1553-return': route("Piri Reis's last three galleys sail from Basra for Egypt, 1553", 'ottomans',
        [P.basra, ...GULF.slice(-6).reverse(), [49.6, 28.6], [50.3, 27.4], [50.75, 26.35], [51.1, 26.5], [52.0, 26.6],
          ...GULF.slice(1, 6).reverse(), [56.62, 26.5], [56.75, 25.6], [57.6, 24.75], [59.0, 24.2],
          ...ARABIA.slice(0, -1).reverse(), P.aden, ...RED_SEA.slice().reverse(), P.suez], { offset: 5 }),
    },
    markers: {
      'suez-1552': { lnglat: P.suez, icon: 'anchor', color: 'ottomans', label: 'Suez',
        note: 'Piri Reis sails with about thirty ships, 1552' },
      'aden-1552': { lnglat: P.aden, icon: 'anchor', color: 'ottomans', label: 'Aden',
        note: "Piri Reis's fleet calls on its way round Arabia, 1552" },
      muscat: { lnglat: P.muscat, icon: 'key', color: 'ottomans', label: 'Muscat',
        note: 'Piri Reis takes it from the Portuguese, 1552' },
      hormuz: { lnglat: P.hormuz, icon: 'castle', color: 'portugal', label: 'Hormuz', image: 'hormuz-portuguese-fort',
        note: 'Town taken, the Portuguese fortress holds, autumn 1552' },
      qeshm: { lnglat: P.qeshm, icon: 'flame', color: 'portugal', label: 'Qeshm',
        note: 'Plundered by Piri Reis as he draws off, autumn 1552' },
      basra: { lnglat: P.basra, icon: 'anchor', color: 'ottomans', label: 'Basra',
        note: 'Piri Reis leaves the fleet here, late 1552' },
      cairo: { lnglat: P.cairo, icon: 'skull', color: 'ottomans', label: 'Cairo',
        note: 'Piri Reis put to death, late 1553' },
    } },
  { dir: '040-temesvar-and-eger', id: 'temesvar-and-eger',
    title: 'Temesvár Falls, Eger Holds', date: 'June – October 1552', when: '1552-06',
    bbox: [17.8, 44.9, 22.9, 48.6],
    zones: ['ottomans-1552', 'royal-hungary-1552', 'habsburgs-1526', 'venice-1540'],
    routes: ['kara-ahmed-1552', 'ali-pasha-1552'],
    routeFiles: {
      // north across the plain from Temesvár, over the Maros and up the Tisza to Szolnok, then north to Eger; the
      // towns are Fodor's and Dávid's, the line between them the map's
      'kara-ahmed-1552': route("Kara Ahmed Pasha's army takes Szolnok and marches on Eger, 1552", 'ottomans',
        [P.temesvar, [20.95, 46.2], [20.45, 46.65], P.szolnok, [20.3, 47.55], P.eger]),
      // from his seat at Buda, across the Danube to Pest and east to Szolnok: the start is inferred from his seat
      'ali-pasha-1552': route("Hadım Ali Pasha's army marches from Buda to join Kara Ahmed Pasha, 1552", 'ottomans',
        [P.buda, P.pest, [19.6, 47.35], P.szolnok], { offset: 4 }),
    },
    markers: {
      temesvar: { lnglat: P.temesvar, icon: 'key', color: 'ottomans', label: 'Timișoara',
        note: 'Surrenders to Kara Ahmed Pasha, end of July 1552' },
      eger: { lnglat: P.eger, icon: 'castle', color: 'royal-hungary', label: 'Eger', image: 'eger-castle',
        note: 'István Dobó holds it about forty days, autumn 1552' },
      'buda-1552': { lnglat: P.buda, icon: 'landmark', color: 'ottomans', label: 'Buda',
        note: 'Seat of Hadım Ali Pasha, beylerbey of Buda, 1552' },
      szolnok: { lnglat: P.szolnok, icon: 'key', color: 'ottomans', label: 'Szolnok',
        note: 'Taken by Kara Ahmed Pasha, summer 1552' },
    } },
  { dir: '050-mustafa-and-amasya', id: 'mustafa-and-amasya',
    title: 'A Death in the Tent, a Peace at Amasya', date: 'October 1553 – June 1555', when: '1553-10',
    bbox: [31.0, 32.5, 49.5, 42.6],
    zones: ['ottomans-1552', 'safavids-1548', 'georgia-1520', 'ramazan-1520', 'venice-1540'],
    routes: ['suleyman-1553-eregli', 'suleyman-1554-nakhchivan'],
    routeFiles: {
      // the road of the march of 1548 as far as Konya, then east to Ereğli: Atçıl gives the two ends alone
      'suleyman-1553-eregli': route('Süleyman marches from Istanbul to the camp at Ereğli, 1553', 'ottomans',
        [P.istanbul, P.uskudar, [29.43, 40.81], P.izmit, P.eskisehir, P.aksehir, P.konya, P.eregli]),
      // Erzurum by Kars and Gyumri to Yerevan, down the Aras to Nakhchivan, east to Karabakh; back up the Aras by
      // Julfa and over to Erzurum by the southern road, and west by Erzincan, Sivas and Tokat to Amasya for the
      // winter. The order of the three places is the plan's, by the lie of the land; the roads are the map's.
      'suleyman-1554-nakhchivan': route("Süleyman's army marches on Nakhchivan and Karabakh and back to Amasya, 1554", 'ottomans',
        [P.erzurum, [42.2, 40.1], P.kars, P.gyumri, P.yerevan, [44.95, 39.75], P.nakhchivan, [46.0, 39.4], P.karabakh,
          [46.2, 39.2], P.julfa, [44.9, 39.3], [44.1, 39.55], [43.05, 39.75], [42.0, 39.95], P.erzurum, P.askale,
          P.erzincan, P.zara, P.sivas, P.tokat, P.amasya]),
    },
    markers: {
      eregli: { lnglat: P.eregli, icon: 'skull', color: 'ottomans', label: 'Ereğli',
        note: "Prince Mustafa strangled in his father's tent, 6 Oct 1553" },
      'amasya-1555': { lnglat: P.amasya, icon: 'scroll', color: 'ottomans', label: 'Amasya',
        note: "Peace granted to Shah Tahmasp's envoy, May to June 1555" },
      erzurum: { lnglat: P.erzurum, icon: 'scroll', color: 'ottomans', label: 'Erzurum',
        note: "Truce granted to Shah Tahmasp's envoy, 26 September 1554" },
      nakhchivan: { lnglat: P.nakhchivan, icon: 'flame', color: 'safavids', label: 'Nakhchivan',
        note: "Laid waste by Süleyman's army, summer 1554" },
      karabagh: { lnglat: P.karabakh, icon: 'tent', color: 'safavids', label: 'Karabakh',
        note: "Farthest point of Süleyman's army, 1554" },
      'baghdad-1555': { lnglat: P.baghdad, icon: 'landmark', color: 'ottomans', label: 'Baghdad',
        note: 'Left Ottoman by the Peace of Amasya, 1555' },
      tabriz: { lnglat: P.tabriz, icon: 'landmark', color: 'safavids', label: 'Tabriz',
        note: 'Left to Shah Tahmasp by the Peace of Amasya, 1555' },
    } },
  { dir: '060-the-princes', id: 'the-princes',
    title: 'The Princes', date: '1558 – 1562', when: '1558-04',
    bbox: [26.5, 34.8, 51.0, 42.4], battle: 'konya-1559',
    zones: ['ottomans-1552', 'safavids-1548', 'georgia-1520', 'ramazan-1520', 'venice-1540'],
    routes: ['selim-1558-konya', 'bayezid-1558-amasya', 'bayezid-1559-konya', 'bayezid-1559-flight'],
    routeFiles: {
      // Manisa by Salihli, Uşak, Afyon and Akşehir to Konya: Turan and Busbecq give the two ends
      'selim-1558-konya': route('Prince Selim moves from Manisa to Konya, September 1558', 'prince-selim',
        [P.manisa, P.salihli, P.usak, P.afyon, P.aksehir, P.ilgin, P.konya]),
      // Kütahya by Eskişehir and the old road of Bolu, Tosya and Merzifon to Amasya: Turan gives the two ends
      'bayezid-1558-amasya': route('Prince Bayezid moves from Kütahya to Amasya, October to December 1558', 'prince-bayezid',
        [P.kutahya, P.eskisehir, P.bolu, [32.6, 40.85], P.tosya, [34.8, 40.98], P.merzifon, P.amasya]),
      // Amasya by Çorum and Ankara to Konya, Turan's stations; the way back after the battle is no source's, and runs
      // east of the way out by Aksaray, Kırşehir and Yozgat so the two stand apart
      'bayezid-1559-konya': route('Prince Bayezid marches by Ankara on Konya and falls back to Amasya, May 1559', 'prince-bayezid',
        [P.amasya, P.corum, P.ankara, P.kulu, P.konya, P.aksaray, P.kirsehir, P.yozgat, P.amasya]),
      // Amasya by Tokat, Şebinkarahisar and Kelkit to Bayburt and Erzurum, by Kars to Yerevan, down the Aras by
      // Nakhchivan and Julfa to Tabriz, and by Zanjan to Qazvin; the stations are the Wikipedia article's, Gülten's
      // and Çiçekler's
      'bayezid-1559-flight': route('Prince Bayezid flees by Erzurum and Tabriz to Shah Tahmasp at Qazvin, 1559', 'prince-bayezid',
        [P.amasya, P.tokat, P.sebinkarahisar, P.kelkit, P.bayburt, P.erzurum, [42.2, 40.1], P.kars, P.gyumri, P.yerevan,
          [44.95, 39.75], P.nakhchivan, P.julfa, P.marand, P.tabriz, [47.4, 37.4], P.zanjan, P.qazvin]),
    },
    markers: {
      'istanbul-1558': { lnglat: P.istanbul, icon: 'user', color: 'ottomans', label: 'Istanbul',
        note: 'Hürrem dies, 15 April 1558' },
      'kutahya-1558': { lnglat: P.kutahya, icon: 'user', color: 'prince-bayezid', label: 'Kütahya',
        note: 'Prince Bayezid is ordered to leave his seat, 1558' },
      'amasya-1559': { lnglat: P.amasya, icon: 'user', color: 'prince-bayezid', label: 'Amasya',
        note: 'Prince Bayezid leaves it for Iran, 7 July 1559' },
      konya: { lnglat: P.konya, icon: 'flag', color: 'prince-selim', label: 'Konya',
        note: 'Prince Selim beats Prince Bayezid here, May 1559' },
      qazvin: { lnglat: P.qazvin, icon: 'skull', color: 'safavids', label: 'Qazvin',
        note: 'Prince Bayezid and his sons strangled, 1561 or 1562' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/070-the-shah-and-the-princes/text.yaml`, 'utf8');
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
  if (m.label.length > 30) throw new Error(`label of ${id} is longer than 30`);
  if (m.note.length > 60) throw new Error(`note of ${id} is ${m.note.length} long`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Shah and the Princes"\n');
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
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 070: wrote', pages.length, 'pages');
