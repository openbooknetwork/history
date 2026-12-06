// Writes the page files, routes and markers of section 060, the throne. Run from the repo root:
//   node content/ottoman-selim-i/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-selim-i/.plan/060-the-throne/{pages,map}.yaml. The sources give the stations of
// each march and, save for the sultan's road from Edirne toward Istanbul and Ahmed's retreat, no road: each line
// joins its stations by the way the comment over it says, as map.yaml's `why` gives it. The page
// selim-clears-the-field was drawn before the split (.plan/run/before-split/pages060.mjs) and keeps its lines here.
// Each label is the place's name as names.yaml writes it, with the form of the time in brackets where it differs.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ottoman-selim-i';
const SEC = `${STORY}/pages/060-the-throne`;
const HEAD = `# Written by ${STORY}/.plans/pages060.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places: the towns as they stand today.
const P = {
  amasya: [35.833, 40.653], manisa: [27.43, 38.614], trabzon: [39.72, 41.0], feodosia: [35.38, 45.03],
  akkerman: [30.35, 46.19], kiliya: [29.265, 45.45], edirne: [26.556, 41.677], staraZagora: [25.634, 42.425],
  corlu: [27.80, 41.159], pomorie: [27.64, 42.56], uskudar: [29.015, 41.023], istanbul: [28.975, 41.012],
  didymoteicho: [26.495, 41.35], ankara: [32.86, 39.93], bursa: [29.06, 40.19],
  tabriz: [46.29, 38.08], cairo: [31.235, 30.044], kutahya: [29.98, 39.42], antalya: [30.70, 36.89],
  // no site of the fight of 2 July 1511 is known: the accounts put it between Kayseri and Sivas (map.yaml,
  // cubukova-1511), and the marker stands on the road from Şarkışla to Sivas, on Ottoman ground
  cubukova: [36.62, 39.48],
  // the town of Yenişehir, just north of where the card of 1513 stands in the plain
  yenisehir: [29.65, 40.265],
  gebze: [29.43, 40.80], afyon: [30.54, 38.76], darende: [37.50, 38.55],
};

// Ways no source names, the waypoints of the reconstructions below.
const W = {
  // across the Crimea and the steppe: Stary Krym, Dzhankoy, Perekop, the Dnieper below Berislav, the Southern Bug
  // above Mykolaiv, where its estuary ends, and the head of the Dniester's estuary, which a road by land rounds to
  // reach Akkerman on its western shore
  crimea: [[35.09, 45.05], [34.4, 45.7], [33.7, 46.16], [33.4, 46.75], [32.4, 47.05], [31.95, 47.2], [31.6, 46.95],
    [30.85, 46.65], [30.3, 46.45], [30.32, 46.3]],
  // from Akkerman by Tatarbunary to Kiliya, inland of the coastal lakes
  budjak: [[30.0, 46.05], [29.62, 45.84], [29.4, 45.6]],
  // from Kiliya over the Danube at Isaccea, down the Dobruja by Babadag, Medgidia and Dobrich to Provadiya
  dobruja: [[28.46, 45.27], [28.71, 44.90], [28.27, 44.25], [27.83, 43.57], [27.44, 43.18]],
  // from Provadiya over the Balkan range by Aytos, then up the Tundzha by Yambol and Nova Zagora to Stara Zagora
  toZagora: [[27.25, 42.70], [26.51, 42.48], [26.01, 42.49]],
  // from Stara Zagora back to Edirne by Nova Zagora, Yambol and down the Tundzha by Elhovo
  tundzha: [[26.01, 42.49], [26.51, 42.48], [26.57, 42.17]],
  // the ride from Çorlu to Pomorie by Lüleburgaz, Kırklareli and Aytos, round the head of the Gulf of Burgas
  toAhyolu: [[27.35, 41.40], [27.22, 41.73], [27.25, 42.70]],
  // from Provadiya by Aytos and Kırklareli, then by Lüleburgaz and behind Silivri and the lagoons, along the coast
  // road of Thrace
  thraceCoast: [[27.25, 42.70], [27.22, 41.73], [27.35, 41.40], [28.25, 41.13], [28.7, 41.10]],
  // the road from Edirne to Çorlu by Babaeski and Lüleburgaz
  thraceRoad: [[27.09, 41.43], [27.35, 41.40]],
  // round the head of the Gulf of İzmit by İzmit, then up to Eskişehir
  izmit: [[29.75, 40.79], [29.95, 40.765], [30.1, 40.6], [30.15, 40.2]],
  eskisehir: [30.52, 39.78],
  // from Eskişehir by Bozüyük and İnegöl to Bursa
  inegol: [[29.98, 40.03], [29.51, 40.08]],
  // from Amasya north of Ankara by Çorum, Çankırı, Beypazarı, Nallıhan and Bilecik
  northOfAnkara: [[34.95, 40.55], [33.62, 40.6], [32.6, 40.25], [31.92, 40.17], [31.35, 40.19], [29.98, 40.14]],
  // the Black Sea south of the Crimean coast, so the course from Pomorie keeps to water as it comes in to Feodosia
  crimeanSea: [[34.5, 44.45], [35.5, 44.85]],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const ottomans = 'ottomans';
const pages = [
  { dir: '010-the-state-selim-takes', id: 'the-state-selim-takes',
    title: 'An Old Sultan and Three Sons', date: 'Spring 1511', when: '1511-04',
    bbox: [25.0, 29.0, 47.5, 46.5],
    zones: ['ottomans-1503', 'mamluks-1481', 'safavids-1508', 'dulkadir-1481', 'ramazan-1481', 'crimea-1481',
      'georgia-1481', 'venice-1503', 'knights-1481', 'chios-1481'],
    routes: ['selim-1510-caffa', 'korkut-1511-manisa', 'ahmed-1511-ankara'],
    routeFiles: {
      // the two ends are given; the crossing is drawn straight across the sea
      'selim-1510-caffa': route('Selim sails from Trabzon to Feodosia (Caffa), September – October 1510', 'selim',
        [P.trabzon, P.feodosia]),
      // the two ends are given; the road between them over the hills of Teke is drawn straight. The design has no
      // family for Korkut, so his route takes the sultan's
      'korkut-1511-manisa': route('Korkut leaves Antalya for Manisa without leave, March 1511', ottomans,
        [P.antalya, P.manisa]),
      // the two ends are Emecen's; the road between them is drawn straight
      'ahmed-1511-ankara': route('Prince Ahmed moves west from Amasya to Ankara, 1511', 'ahmed',
        [P.amasya, P.ankara]),
    },
    markers: {
      'edirne-1511': { lnglat: P.edirne, icon: 'crown', color: ottomans, label: 'Edirne',
        note: 'Bayezid II, old and ill, holds court here, spring 1511' },
      'tabriz-1511': { lnglat: P.tabriz, icon: 'crown', color: 'safavids', label: 'Tabriz',
        note: 'Shah Ismail rules Iran from his capital here, 1511' },
      'kutahya-1511': { lnglat: P.kutahya, icon: 'swords', color: ottomans, label: 'Kütahya',
        note: "Şahkulu's Kizilbash take the town, spring 1511" },
      'cairo-1511': { lnglat: P.cairo, icon: 'crown', color: 'mamluks', label: 'Cairo',
        note: 'Qansuh al-Ghawri rules Egypt and Syria from here, 1511' },
      'amasya-1511': { lnglat: P.amasya, icon: 'landmark', color: ottomans, label: 'Amasya',
        note: "Prince Ahmed's seat; the viziers back him as heir, 1511" },
      'manisa-1511': { lnglat: P.manisa, icon: 'landmark', color: ottomans, label: 'Manisa',
        note: 'Korkut takes Saruhan without leave, March 1511' },
      'caffa-1511': { lnglat: P.feodosia, icon: 'castle', color: ottomans, label: 'Feodosia (Caffa)',
        image: 'caffa-walls', note: 'Selim joins his son Süleyman here, October 1510' },
    } },
  { dir: '020-the-father-gives-way', id: 'the-father-gives-way',
    title: 'Çorlu and the Throne', date: 'June 1511 – spring 1512', when: '1511-06',
    bbox: [25.5, 38.2, 38.0, 46.8],
    zones: ['ottomans-1503', 'crimea-1481', 'dulkadir-1481', 'venice-1503', 'chios-1481'],
    routes: ['selim-1511-kiliya', 'selim-1511-edirne', 'bayezid-1511-istanbul', 'selim-1511-flight',
      'selim-1512-istanbul'],
    routeFiles: {
      // the stations are given; the road between them by land, across the Crimea by Perekop and along the steppe
      'selim-1511-kiliya': route('Selim rides from Feodosia by Bilhorod-Dnistrovskyi (Akkerman) to Kiliya, June 1511',
        'selim', [P.feodosia, ...W.crimea, P.akkerman, ...W.budjak, P.kiliya]),
      // the stations are given in order. From Kiliya the road crosses the Danube at Isaccea, runs down the Dobruja
      // and over the Balkan range by Aytos, up the Tundzha to Stara Zagora, back down it to Edirne, and on to Çorlu
      'selim-1511-edirne': route('Selim marches from Kiliya by Stara Zagora and Edirne to Çorlu, summer 1511', 'selim',
        [P.kiliya, ...W.dobruja, ...W.toZagora, P.staraZagora, ...W.tundzha, P.edirne, ...W.thraceRoad, P.corlu]),
      // the sultan's road from Edirne toward Istanbul, by Babaeski and Lüleburgaz to Çorlu; it runs beside Selim's
      'bayezid-1511-istanbul': route("Bayezid II's army leaves Edirne for Istanbul, summer 1511", ottomans,
        [P.edirne, ...W.thraceRoad, P.corlu], { offset: 5 }),
      // the ride from Çorlu to Pomorie keeps to land round the head of the Gulf of Burgas, and the sea passage to
      // Feodosia keeps south of the Crimea
      'selim-1511-flight': route('Selim flees from Çorlu to Pomorie (Ahyolu) and sails for Feodosia, August 1511',
        'selim', [P.corlu, ...W.toAhyolu, P.pomorie, ...W.crimeanSea, P.feodosia]),
      // the stations are given; to Kiliya the way of 1511, then down the Dobruja and by the coast road of Thrace
      'selim-1512-istanbul': route('Selim rides from Feodosia by Kiliya to Istanbul, early 1512', 'selim',
        [P.feodosia, ...W.crimea, P.akkerman, ...W.budjak, P.kiliya, ...W.dobruja, ...W.thraceCoast, P.istanbul]),
    },
    markers: {
      'caffa-1512': { lnglat: P.feodosia, icon: 'castle', color: ottomans, label: 'Feodosia (Caffa)',
        note: 'Selim sets out in deep winter to lead the army, early 1512' },
      'cubukova-1511': { lnglat: P.cubukova, icon: 'swords', color: ottomans, label: 'Çubukova',
        note: 'Hadım Ali Pasha falls fighting Şahkulu, 2 July 1511' },
      'edirne-selim-1511': { lnglat: P.edirne, icon: 'landmark', color: ottomans, label: 'Edirne',
        note: 'Selim enters as his father leaves for Istanbul, summer 1511' },
      'corlu-1511': { lnglat: P.corlu, icon: 'swords', color: ottomans, label: 'Çorlu',
        note: "Bayezid II's army routs Selim's men nearby, August 1511" },
      'uskudar-1511': { lnglat: P.uskudar, icon: 'tent', color: ottomans, label: 'Üsküdar', rank: 1,
        image: 'janissaries-16th-century', note: 'Prince Ahmed waits in vain to cross, September 1511' },
      'istanbul-1512': { lnglat: P.istanbul, icon: 'crown', color: ottomans, label: 'Istanbul', rank: 2,
        note: 'Bayezid II gives up the throne to Selim, April 1512' },
      'dimetoka-1512': { lnglat: P.didymoteicho, icon: 'castle', color: ottomans, label: 'Didymoteicho (Dimetoka)',
        image: 'didymoteicho-castle', note: 'Bayezid II leaves to retire here and dies on the way, 1512' },
    } },
  { dir: '050-selim-clears-the-field', id: 'selim-clears-the-field',
    title: 'Selim Clears the Field', date: 'July 1512 – April 1513', when: '1512-07',
    bbox: [26.5, 37.8, 38.5, 42.0],
    zones: ['ottomans-1503', 'mamluks-1481', 'ramazan-1481', 'dulkadir-1481', 'safavids-1508', 'georgia-1481',
      'chios-1481', 'knights-1481', 'venice-1503'],
    routes: ['selim-1512-ankara', 'ahmed-1512-retreat', 'selim-1513-manisa', 'ahmed-1513-yenisehir'],
    battle: 'yenisehir-1513',
    routeFiles: {
      // the stations are given; by Gebze and İzmit to Eskişehir and Ankara, and back by Eskişehir and İnegöl to Bursa
      'selim-1512-ankara': route('Selim I marches from Üsküdar by Ankara to Bursa, July – November 1512', 'selim',
        [P.uskudar, P.gebze, ...W.izmit, W.eskisehir, P.ankara, W.eskisehir, ...W.inegol, P.bursa]),
      // the stations are Emecen's, joined straight
      'ahmed-1512-retreat': route('Prince Ahmed falls back from Afyon by Ankara and Amasya to Darende, 1512', 'ahmed',
        [P.afyon, P.ankara, P.amasya, P.darende]),
      // the two ends are given; the road between them is drawn straight
      'selim-1513-manisa': route('Selim I rides from Bursa on Manisa, early 1513', 'selim',
        [P.bursa, P.manisa]),
      // the two ends are given; the road runs north of Ankara by Çorum, Çankırı, Beypazarı and Bilecik
      'ahmed-1513-yenisehir': route('Prince Ahmed marches from Amasya on Bursa, spring 1513', 'ahmed',
        [P.amasya, ...W.northOfAnkara, P.yenisehir]),
    },
    markers: {
      'istanbul-crossing-1512': { lnglat: P.istanbul, icon: 'crown', color: ottomans, label: 'Istanbul',
        note: 'Selim I leaves Süleyman to hold the city, July 1512' },
      'ankara-1512': { lnglat: P.ankara, icon: 'map-pin', color: ottomans, label: 'Ankara',
        note: 'Selim I marches by but cannot catch Prince Ahmed, 1512' },
      'amasya-1513': { lnglat: P.amasya, icon: 'landmark', color: ottomans, label: 'Amasya',
        note: 'Prince Ahmed retakes his old seat and marches west, 1513' },
      'bursa-1512': { lnglat: P.bursa, icon: 'landmark', color: ottomans, label: 'Bursa',
        image: 'bursa-old-town', note: 'Selim I winters here and has five nephews killed, 1512' },
      'manisa-1513': { lnglat: P.manisa, icon: 'landmark', color: ottomans, label: 'Manisa',
        note: 'Korkut flees as Selim I rides on his seat, 1513' },
      'yenisehir-town-1513': { lnglat: P.yenisehir, icon: 'map-pin', color: ottomans, label: 'Yenişehir',
        note: 'Prince Ahmed is beaten in the plain nearby, April 1513' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/060-the-throne/text.yaml`, 'utf8');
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

for (const p of pages) for (const m of Object.values(p.markers)) {
  if (m.label.length > 30) throw new Error('label too long: ' + m.label);
  if (m.note.length > 60) throw new Error('note too long: ' + m.note);
}

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Throne"\n');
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
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'),
      JSON.stringify({ ...f, properties: { id, ...f.properties } }) + '\n');
  }
}
console.log('section 060: wrote', pages.length, 'pages');
