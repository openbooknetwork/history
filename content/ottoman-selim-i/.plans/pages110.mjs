// Writes the page files, routes and markers of section 110, the-last-years. Run from the repo root:
//   node content/ottoman-selim-i/.plans/pages110.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-selim-i/.plan/110-the-last-years/{pages,map}.yaml. The sources give
// the stations of each route and no road: the comment over each route says what the line between them follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ottoman-selim-i';
const SEC = `${STORY}/pages/110-the-last-years`;
const HEAD = '# Written by content/ottoman-selim-i/.plans/pages110.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the zone generator's points (zones.mjs) where it has them, else by the town of today.
const P = {
  cairo: [31.24, 30.04], gaza: [34.46, 31.5], damascus: [36.3, 33.51], homs: [36.72, 34.73], hama: [36.75, 35.13],
  aleppo: [37.16, 36.2], antep: [37.38, 37.07], kayseri: [35.48, 38.72], konya: [32.49, 37.87],
  istanbul: [28.97, 41.01], uskudar: [29.02, 41.02], edirne: [26.56, 41.68], corlu: [27.8, 41.16],
  manisa: [27.43, 38.61], bursa: [29.06, 40.19], tokat: [36.55, 40.31], algiers: [3.06, 36.75],
  rhodes: [28.22, 36.44], mecca: [39.83, 21.42], medina: [39.61, 24.47],
  // the arsenal on the Golden Horn at Galata, by Kasımpaşa of today (110.16)
  arsenal: [28.963, 41.033],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// The Istanbul–Edirne road by Silivri, Çorlu and Lüleburgaz, shared by two pages.
const THRACE = [P.istanbul, [28.75, 41.04], [28.6, 41.11], [28.37, 41.12], [28.2, 41.13], [28.0, 41.15], P.corlu, [27.35, 41.4], [27.1, 41.49], [26.8, 41.6], P.edirne];

const pages = [
  { dir: '010-home-through-syria', id: 'home-through-syria',
    title: 'Home through Syria', date: 'October 1517 – August 1518', when: '1517-10',
    bbox: [25.5, 29.5, 41.5, 42.5],
    zones: ['ottomans-1517', 'dulkadir-1481', 'ramazan-1481', 'kurdish-beys-1516', 'sharifate-1481', 'safavids-1516b', 'knights-1481', 'chios-1481', 'venice-1503'],
    routes: ['selim-1517-syria', 'selim-1518-anatolia', 'selim-1518-edirne'],
    routeFiles: {
      // sourced stations (Emecen): the old post road of Syria, along the Sinai coast to Gaza, inland by Ramla and
      // the Jordan valley to Damascus, north by Homs and Hama to Aleppo, as section 090 drew it
      'selim-1517-syria': route('Selim marches back from Cairo by Gaza and Damascus to Aleppo, September 1517 – February 1518', 'ottomans',
        [P.cairo, [31.56, 30.42], [32.0, 30.8], [32.32, 30.85], [33.0, 31.0], [33.8, 31.08], [34.25, 31.27], P.gaza,
          [34.88, 31.92], [35.3, 32.45], [35.6, 32.7], [35.95, 33.05], P.damascus, [36.55, 33.95], P.homs, P.hama,
          [36.67, 35.64], P.aleppo]),
      // reconstruction: "by the way he came" (Emecen) lays the line over the outward road of 1516 (section 090), by
      // Antep and Kayseri to Konya, which stands for that road, and on by Akşehir, Afyon, Kütahya and İzmit to
      // Üsküdar; no source gives a station between Aleppo and Istanbul
      'selim-1518-anatolia': route('Selim goes home from Aleppo to Istanbul, 6 May – 25 July 1518', 'ottomans',
        [P.aleppo, P.antep, [36.93, 37.58], [36.2, 38.2], P.kayseri, [34.03, 38.37], P.konya, [31.42, 38.36],
          [30.54, 38.76], [29.98, 39.42], [29.95, 40.0], [30.0, 40.74], [29.93, 40.81], [29.43, 40.84], P.uskudar, P.istanbul]),
      // sourced stations: the road through Thrace
      'selim-1518-edirne': route('Selim goes on from Istanbul to Edirne, August 1518', 'ottomans', THRACE),
    },
    markers: {
      'damascus-1518': { lnglat: P.damascus, icon: 'crown', color: 'ottomans', label: 'Damascus',
        note: 'Selim makes Piri Mehmed Pasha grand vizier, 1517–1518' },
      'aleppo-1518': { lnglat: P.aleppo, icon: 'castle', color: 'ottomans', label: 'Aleppo', image: 'aleppo-citadel-1518',
        note: 'Selim gives up a march on Shah Ismail, spring 1518' },
      'istanbul-1518': { lnglat: P.istanbul, icon: 'landmark', color: 'ottomans', label: 'Istanbul',
        note: 'Selim comes home with no ceremony, 25 July 1518' },
      'edirne-1518': { lnglat: P.edirne, icon: 'flag', color: 'ottomans', label: 'Edirne',
        note: "Selim watches the pope's crusade from here, from August 1518" },
    } },
  { dir: '020-the-fleet-and-algiers', id: 'the-fleet-and-algiers',
    title: 'The Fleet, Rhodes and Algiers', date: '1519', when: '1519-04',
    bbox: [1.5, 33.5, 38.5, 42.5],
    zones: ['ottomans-1517', 'algiers-1519', 'hafsids-1519', 'spain-1504', 'france-1492', 'papal-states-1481', 'venice-1503', 'knights-1481', 'chios-1481', 'dulkadir-1481', 'ramazan-1481', 'sharifate-1481', 'safavids-1516b'],
    routes: ['hayreddin-1519-envoy'],
    routeFiles: {
      // sourced ends (Lane-Poole, Turan); the sea lane between is for legibility only: past Cape Bon, south of Sicily
      // and the Peloponnese, between Kythira and Crete, up the Aegean east of the Cyclades and west of Chios and
      // Lesbos, through the Dardanelles and the Sea of Marmara
      'hayreddin-1519-envoy': route("Hacı Hüseyin sails from Algiers to the sultan with Hayreddin Barbarossa's offer, 1519", 'hayreddin',
        [P.algiers, [3.1, 36.85], [5.0, 37.25], [8.0, 37.45], [10.0, 37.6], [11.3, 37.25], [12.3, 36.75], [14.0, 36.3],
          [15.5, 36.2], [20.0, 36.1], [22.5, 36.05], [23.25, 35.95], [24.5, 35.85], [25.8, 36.1], [26.2, 36.6],
          [26.4, 37.15], [26.47, 37.6], [26.47, 37.8], [26.05, 38.0], [25.7, 38.3], [25.6, 39.0], [25.75, 39.55], [26.05, 39.95],
          [26.2, 40.02], [26.3, 40.07], [26.36, 40.1], [26.39, 40.15], [26.4, 40.19], [26.45, 40.22], [26.55, 40.29], [26.62, 40.35], [26.72, 40.42],
          [27.2, 40.6], [28.0, 40.85], [28.75, 40.93], [28.98, 40.98], [28.985, 41.005]]),
    },
    markers: {
      'istanbul-arsenal': { lnglat: P.arsenal, icon: 'anchor', color: 'ottomans', label: 'Galata arsenal', image: 'galata-arsenal',
        note: "The sultan's new fleet is readied here, 1519" },
      'rhodes-1519': { lnglat: P.rhodes, icon: 'castle', color: 'knights', label: 'Rhodes',
        note: "Named as the new fleet's goal, 1519" },
      'tokat-1519': { lnglat: P.tokat, icon: 'flame', color: 'ottomans', label: 'Tokat',
        note: 'Shah Veli, son of Celal, rises near here, spring 1519' },
      'algiers': { lnglat: P.algiers, icon: 'flag', color: 'hayreddin', label: 'Algiers', image: 'hayreddin-barbarossa-portrait',
        note: 'Hayreddin Barbarossa offers it to the sultan, October 1519' },
    } },
  { dir: '030-death-at-corlu', id: 'death-at-corlu',
    title: 'Death at Çorlu', date: 'July – September 1520', when: '1520-09',
    bbox: [19.0, 20.5, 46.0, 46.5],
    zones: ['ottomans-1517', 'dulkadir-1481', 'ramazan-1481', 'kurdish-beys-1516', 'sharifate-1481', 'safavids-1516b', 'knights-1481', 'chios-1481', 'venice-1503', 'spain-1504', 'hafsids-1519', 'papal-states-1481'],
    routes: ['selim-1520-corlu', 'suleyman-1520-manisa'],
    routeFiles: {
      // sourced stations: the first stretch of the Thrace road, from Istanbul by Silivri to Çorlu
      'selim-1520-corlu': route('Selim sets out from Istanbul for Edirne and stops at Çorlu, July 1520', 'ottomans',
        THRACE.slice(0, THRACE.indexOf(P.corlu) + 1)),
      // sourced ends (Emecen, Zinkeisen); the road between is for legibility only: by Balıkesir, Bursa, İznik and
      // İzmit round the gulf to Üsküdar
      'suleyman-1520-manisa': route('Süleyman goes from Manisa to Istanbul, September 1520', 'ottomans',
        [P.manisa, [27.84, 38.92], [27.88, 39.65], [28.5, 40.0], P.bursa, [29.72, 40.43], [30.0, 40.74], [29.93, 40.81], [29.43, 40.84],
          P.uskudar, P.istanbul]),
    },
    markers: {
      'corlu-1520': { lnglat: P.corlu, icon: 'skull', color: 'ottomans', label: 'Çorlu', rank: 1,
        note: 'Selim dies here, night of 21 to 22 September 1520' },
      'manisa-1520': { lnglat: P.manisa, icon: 'flag', color: 'ottomans', label: 'Manisa',
        note: 'Süleyman leaves for the capital, September 1520' },
      'istanbul-1520': { lnglat: P.istanbul, icon: 'crown', color: 'ottomans', label: 'Istanbul', image: 'yavuz-selim-tomb',
        note: 'Süleyman takes the throne, September 1520' },
      'cairo-1520': { lnglat: P.cairo, icon: 'landmark', color: 'ottomans', label: 'Cairo',
        note: 'Egypt under Khayr Bey for the sultan, from 1517' },
      'mecca-1520': { lnglat: P.mecca, icon: 'moon', color: 'sharifate', label: 'Mecca',
        note: "Under the sultan's protection from July 1517" },
      'medina-1520': { lnglat: P.medina, icon: 'moon', color: 'sharifate', label: 'Medina',
        note: "Under the sultan's protection from July 1517" },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/110-the-last-years/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "1517 – 1520: The last years"\n');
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
console.log('section 110: wrote', pages.length, 'pages');
