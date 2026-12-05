// Writes the page files, routes and markers of section 010, the-two-brothers. Run from the repo root:
//   node content/ottoman-bayezid-ii-selim-i/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-bayezid-ii-selim-i/.plan/010-the-two-brothers/{pages,map}.yaml. Every route is a
// reconstruction: the sources give the stations and no road, and the comment over each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ottoman-bayezid-ii-selim-i/pages/010-the-two-brothers';
const HEAD = '# Written by content/ottoman-bayezid-ii-selim-i/.plans/pages010.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the coordinates of map.yaml's markers, and for the stations that have no marker the town's own.
const P = {
  gebze: [29.43, 40.80], istanbul: [28.97, 41.01], uskudar: [29.02, 41.025], amasya: [35.83, 40.65],
  konya: [32.49, 37.87], inegol: [29.51, 40.08], bursa: [29.06, 40.19], yenisehir: [29.65, 40.26],
  izmit: [29.92, 40.765], iznik: [29.72, 40.43], eskisehir: [30.52, 39.78], tarsus: [34.89, 36.92],
  adana: [35.32, 37.00], aleppo: [37.16, 36.20], damascus: [36.29, 33.51], jerusalem: [35.23, 31.78],
  cairo: [31.24, 30.04], otranto: [18.49, 40.15], vlore: [19.49, 40.47], edirne: [26.56, 41.68],
  herceg: [18.54, 42.45], eregli: [34.05, 37.51], ankara: [32.85, 39.93], anamur: [32.83, 36.08],
  rhodes: [28.22, 36.44], silifke: [33.93, 36.38],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const SOURCES = {
  fisher: n => `S. N. Fisher, The Foreign Relations of Turkey, 1481-1512, University of Illinois Press 1948, ${n}.`,
  turan: "Ş. Turan, 'Bayezid II', TDV İslâm Ansiklopedisi, 1992.",
  hammer: n => `J. von Hammer-Purgstall, Geschichte des osmanischen Reiches, vol. 2, Pest 1828, ${n}.`,
  iorga: n => `N. Iorga, Geschichte des osmanischen Reiches, vol. 2, Gotha 1909, ${n}.`,
  rossi: "E. Rossi, 'The Hospitallers at Rhodes, 1421-1523', in K. M. Setton (ed.), A History of the Crusades, vol. 3, University of Wisconsin Press 1975.",
  thuasne: "L. Thuasne, Djem-Sultan, fils de Mohammed II, frère de Bayezid II (1459-1495), Paris 1892, ch. 1.",
  sakiroglu: "M. H. Şakiroğlu, 'Cem Sultan', TDV İslâm Ansiklopedisi, 1993.",
  zinkeisen: 'J. W. Zinkeisen, Geschichte des osmanischen Reiches in Europa, vol. 2, Gotha 1854.',
  reindl: "H. Reindl-Kiel, 'Gedik Ahmed Paşa', TDV İslâm Ansiklopedisi, 1996.",
  sumer: "F. Sümer, 'Karamanoğulları', TDV İslâm Ansiklopedisi, 2001.",
  sava: "Wikipedia, 'Duchy of Saint Sava'.",
};

const pages = [
  { dir: '010-the-death-of-the-conqueror', title: 'The Death of the Conqueror', date: 'May 1481', when: '1481-05-03',
    bbox: [26.8, 36.6, 37.2, 42.3],
    zones: ['ottomans-1481', 'karaman-1481', 'ramazan-1481', 'dulkadir-1481', 'mamluks-1481', 'knights-1481', 'chios-1481',
      'cyprus-1481', 'venice-1481', 'crimea-1481', 'wallachia-1481', 'moldavia-1481', 'georgia-1481', 'aq-qoyunlu-1481'],
    routes: ['bayezid-1481-accession'],
    routeFiles: {
      // the plan's straight line from Amasya to Üsküdar, which keeps between the Black Sea and the Gulf of İzmit,
      // and over the Bosporus into the city
      'bayezid-1481-accession': route('bayezid-1481-accession', 'Bayezid rides from Amasya to Istanbul, May 1481', 'ottomans',
        [P.amasya, P.uskudar, P.istanbul]),
    },
    markers: {
      'gebze-1481': { lnglat: P.gebze, icon: 'tent', color: 'ottomans', label: 'Gebze', rank: 2,
        note: 'Mehmed II dies in his camp, 3 May 1481' },
      'istanbul-1481': { lnglat: P.istanbul, icon: 'crown', color: 'ottomans', label: 'Istanbul',
        note: 'The Janissaries riot; Bayezid II enthroned, May 1481' },
      'amasya-1481': { lnglat: P.amasya, icon: 'castle', color: 'ottomans', label: 'Amasya',
        note: 'Bayezid rides from here for the throne, May 1481' },
      'konya-1481': { lnglat: P.konya, icon: 'castle', color: 'ottomans', label: 'Konya',
        note: "Cem's seat as governor of Karaman, 1481" },
    },
    sources: [SOURCES.fisher('ch. 2'), SOURCES.turan, SOURCES.hammer('books 18-19'), SOURCES.iorga('book 2, ch. 1'), SOURCES.rossi] },

  { dir: '020-yenisehir', title: "Cem's Sultanate at Bursa", date: 'May – September 1481', when: '1481-05-28',
    bbox: [27.8, 29.6, 38.4, 41.4], battle: 'yenisehir-1481',
    zones: ['ottomans-1481', 'karaman-1481', 'ramazan-1481', 'dulkadir-1481', 'mamluks-1481', 'knights-1481', 'cyprus-1481',
      'chios-1481', 'venice-1481', 'sharifate-1481', 'aq-qoyunlu-1481', 'georgia-1481', 'wallachia-1481', 'moldavia-1481',
      'crimea-1481', 'hungary-1481'],
    routes: ['cem-1481-bursa', 'bayezid-1481-yenisehir', 'cem-1481-flight'],
    routeFiles: {
      // the plan's straight line north from Konya to İnegöl, then under Uludağ to Bursa
      'cem-1481-bursa': route('cem-1481-bursa', 'Cem marches from Konya by İnegöl to Bursa, May 1481', 'cem',
        [P.konya, P.inegol, P.bursa]),
      // the towns in order; from Üsküdar the line keeps on the north shore of the Gulf of İzmit, and goes round its head
      'bayezid-1481-yenisehir': route('bayezid-1481-yenisehir', 'Bayezid II marches from Üsküdar by İzmit and İznik to Yenişehir, June 1481', 'ottomans',
        [P.uskudar, [29.3, 40.94], [29.6, 40.86], P.izmit, [30.0, 40.765], [29.98, 40.7], [29.85, 40.58], P.iznik, P.yenisehir]),
      // the towns in order. Between Adana and Aleppo a straight line would cross the Gulf of İskenderun, so the line
      // goes round its head by Payas and over the Belen pass, the road of the time; from Jerusalem to Cairo it keeps
      // inland of the coast and north of the lakes of the isthmus
      'cem-1481-flight': route('cem-1481-flight', 'Cem flees from Yenişehir by Konya and Aleppo to Cairo, June – September 1481', 'cem',
        [P.yenisehir, P.eskisehir, P.konya, P.tarsus, P.adana, [35.6, 37.0], [35.95, 37.03], [36.25, 36.92], [36.26, 36.75],
          [36.22, 36.49], [36.6, 36.3], P.aleppo, P.damascus, P.jerusalem, [34.4, 31.35], [33.5, 31.0], [32.6, 30.75],
          [32.2, 30.55], P.cairo]),
    },
    markers: {
      'konya-cem-1481': { lnglat: P.konya, icon: 'flag', color: 'cem', label: 'Konya',
        note: 'Cem marches on Bursa, May 1481, and flees back, June' },
      'inegol-1481': { lnglat: P.inegol, icon: 'flag', color: 'cem', label: 'İnegöl',
        note: 'Taken by Cem, late May 1481' },
      'bursa-1481': { lnglat: P.bursa, icon: 'crown', color: 'cem', label: 'Bursa', rank: 2, image: 'bursa-ulu-cami',
        note: 'Cem is proclaimed sultan, 28 May 1481' },
      yenisehir: { lnglat: P.yenisehir, icon: 'flag', color: 'ottomans', label: 'Yenişehir',
        note: 'Bayezid II beats Cem by its river, June 1481' },
      'aleppo-1481': { lnglat: P.aleppo, icon: 'landmark', color: 'mamluks', label: 'Aleppo',
        note: 'Cem is received on his flight, summer 1481' },
      'cairo-1481': { lnglat: P.cairo, icon: 'crown', color: 'mamluks', label: 'Cairo',
        note: 'Cem reaches Qaitbay, end of September 1481' },
    },
    sources: [SOURCES.fisher('ch. 3'), SOURCES.hammer('book 19'), SOURCES.thuasne, SOURCES.sakiroglu, SOURCES.zinkeisen, SOURCES.rossi, SOURCES.turan] },

  { dir: '030-otranto', title: 'Otranto Given Up', date: 'September 1481 – November 1482', when: '1481-09-10',
    bbox: [15.5, 38.4, 30.2, 43.6],
    zones: ['ottomans-1481', 'naples-1481', 'papal-states-1481', 'venice-1481', 'ragusa-1481', 'herzegovina-1481',
      'hungary-1481', 'wallachia-1481', 'moldavia-1481', 'spain-1481', 'chios-1481', 'knights-1481', 'crimea-1481',
      'mamluks-1481'],
    routes: ['gedik-1481-recall'],
    routeFiles: {
      // the plan has a straight line, which would cross the Aegean and the Sea of Marmara: the line follows the old
      // Via Egnatia from Vlorë by Ohrid, Bitola and Thessaloniki into Thrace, the Thracian road inland of the Marmara shore to the Bosporus, and
      // then Bayezid's own stations by İzmit and İznik to Yenişehir. Only the ends are the sources'
      'gedik-1481-recall': route('gedik-1481-recall', 'Gedik Ahmed Pasha marches from Vlorë to join Bayezid II, June 1481', 'ottomans',
        [P.vlore, [19.75, 40.75], [20.08, 41.11], [20.8, 41.12], [21.33, 41.03], [22.05, 40.8], [22.94, 40.64],
          [23.85, 40.82], [24.4, 40.98], [25.4, 41.12], [26.38, 40.93], [26.63, 40.86], [26.9, 40.89], [27.5, 41.03],
          [27.9, 41.12], [28.3, 41.13], [28.6, 41.11], [28.85, 41.06], P.istanbul, P.uskudar, [29.3, 40.94], [29.6, 40.86], P.izmit, [30.0, 40.765], [29.98, 40.7], [29.85, 40.58], P.iznik, P.yenisehir]),
    },
    markers: {
      otranto: { lnglat: P.otranto, icon: 'castle', color: 'ottomans', label: 'Otranto', rank: 2, image: 'otranto-castle',
        note: 'The garrison gives the town up, 10 September 1481' },
      'vlore-1481': { lnglat: P.vlore, icon: 'flag', color: 'ottomans', label: 'Vlorë',
        note: 'Gedik Ahmed gathers troops for Italy, spring 1481' },
      'edirne-1482': { lnglat: P.edirne, icon: 'landmark', color: 'ottomans', label: 'Edirne',
        note: 'Gedik Ahmed Pasha is strangled, 18 November 1482' },
    },
    sources: [SOURCES.reindl, SOURCES.fisher('ch. 3 and 4'), SOURCES.hammer('book 19'), SOURCES.iorga('book 2, ch. 4'), SOURCES.turan] },

  { dir: '040-herceg-novi', title: "The End of the Herzeg's Duchy", date: 'Autumn 1481 – January 1482', when: '1481-10',
    bbox: [16.6, 41.4, 20.6, 44.2],
    zones: ['herzegovina-1481', 'ottomans-1482', 'venice-1481', 'ragusa-1481', 'hungary-1481', 'naples-1481'],
    routes: [],
    routeFiles: {},
    markers: {
      'herceg-novi': { lnglat: P.herceg, icon: 'castle', color: 'herzegovina', label: 'Herceg Novi', image: 'herceg-novi-fortress',
        note: "Duke Vlatko's last stronghold falls, early 1482" },
    },
    sources: [SOURCES.iorga('book 2, ch. 4'), SOURCES.fisher('ch. 4'), SOURCES.sava] },

  { dir: '050-cem-to-rhodes', title: 'Cem Goes to Rhodes', date: 'May 1482 – 1483', when: '1482-05',
    bbox: [27.0, 34.6, 37.0, 41.0],
    zones: ['ottomans-1482', 'karaman-1481', 'ramazan-1481', 'dulkadir-1481', 'mamluks-1481', 'knights-1481', 'cyprus-1481',
      'chios-1481', 'venice-1481', 'aq-qoyunlu-1481', 'wallachia-1481', 'moldavia-1481', 'crimea-1481'],
    routes: ['cem-1482-konya-ankara', 'cem-1482-to-the-sea', 'cem-1482-rhodes'],
    routeFiles: {
      // the towns in order: through the Cilician Gates to Ereğli, west to Konya, north to Ankara
      'cem-1482-konya-ankara': route('cem-1482-konya-ankara', 'Cem and Kasım Bey march from Adana by Konya to Ankara, May – June 1482', 'cem',
        [P.adana, [34.75, 37.3], P.eregli, P.konya, P.ankara]),
      // back to Ereğli, then the plan's straight line over the Taurus to Anamur
      'cem-1482-to-the-sea': route('cem-1482-to-the-sea', 'Cem flees from Ankara by Ereğli to Anamur, June – July 1482', 'cem',
        [P.ankara, P.eregli, P.anamur]),
      // at sea, off the south coast of Anatolia, south of Cape Gelidonya, into the harbour of Rhodes
      'cem-1482-rhodes': route('cem-1482-rhodes', 'Cem sails in a galley of the Knights from Anamur to Rhodes, July 1482', 'cem',
        [[32.82, 36.02], [32.4, 35.95], [31.5, 36.0], [30.4, 36.05], [29.6, 36.05], [28.9, 36.2], [28.5, 36.38],
          [28.3, 36.47], [28.23, 36.45]]),
    },
    markers: {
      'adana-1482': { lnglat: P.adana, icon: 'handshake', color: 'cem', label: 'Adana',
        note: 'Cem meets Kasım Bey of Karaman, spring 1482' },
      'konya-1482': { lnglat: P.konya, icon: 'castle', color: 'ottomans', label: 'Konya',
        note: 'The city holds out against Cem and Kasım Bey, 1482' },
      'ankara-1482': { lnglat: P.ankara, icon: 'swords', color: 'ottomans', label: 'Ankara',
        note: "Cem's army is scattered, June 1482" },
      'anamur-1482': { lnglat: P.anamur, icon: 'ship', color: 'cem', label: 'Anamur',
        note: 'Cem boards a galley of the Knights, July 1482' },
      'rhodes-1482': { lnglat: P.rhodes, icon: 'castle', color: 'knights', label: 'Rhodes', rank: 2, image: 'cem-at-rhodes-caoursin',
        note: 'Cem lands among the Knights, 29 July 1482' },
      'silifke-1483': { lnglat: P.silifke, icon: 'house', color: 'karaman', label: 'Silifke',
        note: 'Kasım Bey lives here under Bayezid II, to 1483' },
    },
    sources: [SOURCES.fisher('ch. 3 and 4'), SOURCES.thuasne, SOURCES.rossi, SOURCES.sakiroglu, SOURCES.sumer, SOURCES.turan] },
];

const list = a => `[${a.join(', ')}]`;
fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + `title: ${q('1481 – 1483: The two brothers')}\n`);
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${q(p.when)}\nbbox: ${list(p.bbox)}\n`;
  y += `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  y += 'sources:\n' + p.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(path.join(dir, 'page.yaml'), y);
  let m = HEAD;
  for (const [id, k] of Object.entries(p.markers)) {
    if (k.label.length > 30 || k.note.length > 60) throw new Error(`${id}: label or note too long`);
    m += `${id}:\n  lnglat: ${list(k.lnglat)}\n  icon: ${k.icon}\n  color: ${k.color}\n`;
    if (k.image) m += `  image: ${k.image}\n`;
    m += `  label: ${q(k.label)}\n  note: ${q(k.note)}\n`;
    if (k.rank) m += `  rank: ${k.rank}\n`;
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  const rdir = path.join(dir, 'routes');
  fs.rmSync(rdir, { recursive: true, force: true });
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(rdir);
  for (const [id, f] of Object.entries(p.routeFiles)) fs.writeFileSync(path.join(rdir, `${id}.geojson`), JSON.stringify(f) + '\n');
}
