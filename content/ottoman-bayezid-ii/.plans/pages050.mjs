// Writes the page files, routes and markers of section 050, shah-ismail. Run from the repo root:
//   node content/ottoman-bayezid-ii/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-bayezid-ii/.plan/050-shah-ismail/{pages,map,text}.yaml. Every route is
// a reconstruction: the sources give the stations and no road, and the comment over each says what the line
// follows. Sea routes keep to water by their waypoints, tested with story.validators.route_surface.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// the paths below are from the repo root, wherever the script is started from
process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'));
const require = createRequire(import.meta.url);
const yaml = require('js-yaml');

const STORY = 'content/ottoman-bayezid-ii';
const SEC = `${STORY}/pages/050-shah-ismail`;
const HEAD = '# Written by content/ottoman-bayezid-ii/.plans/pages050.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, [lon, lat], by their modern towns
const P = {
  ardabil: [48.293, 38.249], tabriz: [46.292, 38.080], sharur: [45.050, 39.550], hamadan: [48.515, 34.799],
  erzincan: [39.490, 39.750],
  istanbul: [28.964, 41.010], methoni: [21.705, 36.818], koroni: [21.958, 36.797], nafpaktos: [21.829, 38.392],
  isfahan: [51.668, 32.654], antalyaPort: [30.700, 36.880],
  kayseri: [35.485, 38.722], elbistan: [37.197, 38.205], kahramanmaras: [36.937, 37.585], turnadag: [36.700, 38.100],  // as the card of turnadag-1515 in pages080.mjs, east of Göksun, inside Dulkadir
  diyarbakir: [40.218, 37.913], baghdad: [44.361, 33.312], sivas: [37.016, 39.750],
  diu: [70.985, 20.715], chaul: [72.930, 18.550], jeddah: [39.172, 21.485], suez: [32.549, 29.967],
  cairo: [31.236, 30.044], edirne: [26.556, 41.677],
  gallipoli: [26.670, 40.410], corlu: [27.800, 41.160], luleburgaz: [27.355, 41.403], babaeski: [27.093, 41.433],
  antalya: [30.705, 36.900], elmali: [29.917, 36.737], burdur: [30.290, 37.720], altintas: [30.110, 39.062],
  kutahya: [29.983, 39.420], alasehir: [28.517, 38.350], kizilkaya: [30.450, 37.290], beysehir: [31.725, 37.678],
  // the battle card's lnglat, shared/battles/cubukova-1511/battle.yaml
  cubukova: [36.6, 39.45],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });
const r3 = cs => cs.map(([x, y]) => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]);

const pages = [
  { dir: '010-the-shah-in-tabriz', id: 'the-shah-in-tabriz',
    title: 'A Shah in Tabriz', date: '1503', when: '1503',
    bbox: [37.5, 33.0, 50.5, 42.5],
    zones: ['ottomans-1503', 'safavids-1503', 'aq-qoyunlu-1503', 'georgia-1481', 'dulkadir-1481', 'mamluks-1481', 'sharifate-1481'],
    routes: ['ismail-1500-1503'],
    routeFiles: {
      // Sharur south-east down the Aras valley and the road by Marand to Tabriz (050.3, 050.4); Tabriz to Hamadan
      // drawn nearly straight, by Zanjan's side of the plateau, as no source gives the way (050.6)
      'ismail-1500-1503': route('ismail-1500-1503', 'Ismail marches from Sharur to Tabriz, and on to Hamadan, 1501–1503', 'safavids',
        [P.sharur, [45.40, 39.20], [45.77, 38.43], P.tabriz, [47.30, 37.10], [48.05, 35.90], P.hamadan]),
    },
    markers: {
      ardabil: { lnglat: P.ardabil, icon: 'landmark', color: 'safavids', label: 'Ardabil',
        note: 'Seat of the Safavid order; Ismail is born here, 1487' },
      'tabriz-1503': { lnglat: P.tabriz, icon: 'crown', color: 'safavids', label: 'Tabriz',
        note: 'Ismail is proclaimed shah and makes it his capital, 1501' },
      sharur: { lnglat: P.sharur, icon: 'swords', color: 'safavids', label: 'Sharur',
        note: 'Ismail beats Alvand of the Aq Qoyunlu, 1501' },
      hamadan: { lnglat: P.hamadan, icon: 'swords', color: 'safavids', label: 'Hamadan',
        note: 'Ismail beats Sultan Murad near the city, 1503' },
      'erzincan-1503': { lnglat: P.erzincan, icon: 'users', color: 'safavids', label: 'Erzincan', image: 'kizilbash-taj',
        note: 'The Kizilbash tribes gather round Ismail, summer 1500' },
    } },
  { dir: '020-the-sultans-answer', id: 'the-sultans-answer',
    title: "The Sultan's Answer", date: '1504 – 1505', when: '1504-12',
    bbox: [20.5, 31.5, 53.0, 43.0],
    zones: ['ottomans-1503', 'venice-1503', 'knights-1481', 'chios-1481', 'mamluks-1481', 'dulkadir-1481', 'ramazan-1481',
      'safavids-1503', 'aq-qoyunlu-1503', 'georgia-1481', 'sharifate-1481'],
    routes: ['kizilbash-deported-1503'],
    routeFiles: {
      // From the coast of Teke at Antalya by sea, west along the south coast of Anatolia, between Rhodes and Crete's
      // north side, and round to Methoni and Koroni (050.10); no source gives the way, nor whether it went by sea
      'kizilbash-deported-1503': route('kizilbash-deported-1503', 'The Kizilbash of Teke and Hamid are sent to Methoni and Koroni', 'kizilbash',
        ([[30.70, 36.86], [30.65, 36.60], [30.55, 36.20], [30.30, 36.05], [29.60, 36.00], [28.60, 36.05],
          [28.30, 35.80], [27.75, 35.80], [27.45, 36.02], [26.50, 35.90], [24.50, 35.85], [23.60, 35.95], [23.15, 35.98],
          [22.60, 36.25], [22.10, 36.55], [21.88, 36.67], [21.74, 36.69], [21.64, 36.73], [21.68, 36.80], [21.70, 36.812],
          [21.66, 36.76], [21.74, 36.685], [21.88, 36.675], [21.97, 36.73], [21.962, 36.79]])),
    },
    markers: {
      'istanbul-1505': { lnglat: P.istanbul, icon: 'landmark', color: 'ottomans', label: 'Istanbul', image: 'bayezid-ii-mosque',
        note: "Bayezid's mosque is built, 1500–1505" },
      'modon-1503': { lnglat: P.methoni, icon: 'house', color: 'ottomans', label: 'Methoni', image: 'methoni-castle-1503', rank: 2,
        note: 'Kizilbash of Teke and Hamid are settled in the town' },
      'coron-1503': { lnglat: P.koroni, icon: 'house', color: 'ottomans', label: 'Koroni', rank: 1,
        note: 'Kizilbash of Teke and Hamid are settled in the town' },
      'lepanto-1503': { lnglat: P.nafpaktos, icon: 'house', color: 'ottomans', label: 'Nafpaktos',
        note: "The shah's followers are sent to refill the town" },
      isfahan: { lnglat: P.isfahan, icon: 'scroll', color: 'safavids', label: 'Isfahan',
        note: "Bayezid's envoys greet Ismail, winter 1504–1505" },
    } },
  { dir: '030-dulkadir-and-baghdad', id: 'dulkadir-and-baghdad',
    title: 'Raid on Dulkadir, Fall of Baghdad', date: '1507 – 1508', when: '1507',
    bbox: [34.0, 32.0, 46.5, 41.0],
    zones: ['ottomans-1503', 'dulkadir-1481', 'ramazan-1481', 'mamluks-1481', 'safavids-1503', 'aq-qoyunlu-1503', 'georgia-1481',
      'venice-1503', 'sharifate-1481'],
    routes: ['ismail-1507'],
    routeFiles: {
      // Erzincan west up the Kelkit and Sivas road, south-west to Kayseri (Gündüz, the merchant), east over the
      // Taurus to Elbistan and south to Kahramanmaraş (050.17, 050.18); the roads are inferred, the way home not drawn
      'ismail-1507': route('ismail-1507', 'Ismail marches from Erzincan by Kayseri to Elbistan and Kahramanmaraş, 1507', 'safavids',
        [P.erzincan, [38.60, 39.70], [37.60, 39.60], P.sivas, [36.20, 39.20], P.kayseri, [36.20, 38.50], [36.75, 38.30],
          P.elbistan, [37.05, 37.90], P.kahramanmaras]),
    },
    markers: {
      'elbistan-1507': { lnglat: P.elbistan, icon: 'flame', color: 'dulkadir', label: 'Elbistan', image: 'elbistan-plain',
        note: "Ismail burns Alaüddevle's seat, 1507" },
      'kahramanmaras-1507': { lnglat: P.kahramanmaras, icon: 'flame', color: 'dulkadir', label: 'Kahramanmaraş',
        note: 'Ismail lays waste the town, 1507' },
      'turnadag-1507': { lnglat: P.turnadag, icon: 'mountain', color: 'dulkadir', label: 'Turnadağ',
        note: 'Alaüddevle shelters on the mountain, 1507' },
      'diyarbakir-1507': { lnglat: P.diyarbakir, icon: 'flag', color: 'safavids', label: 'Diyarbakır',
        note: 'Muhammad Khan Ustajlu holds the city for Ismail, 1507' },
      baghdad: { lnglat: P.baghdad, icon: 'key', color: 'safavids', label: 'Baghdad',
        note: 'Ismail takes the city without a fight, 1508' },
    } },
  { dir: '040-the-indian-ocean', id: 'the-indian-ocean',
    title: 'The Portuguese in the Indian Ocean', date: '1509 – 1511', when: '1509-02',
    bbox: [25.0, 14.5, 74.5, 43.0],
    zones: ['ottomans-1503', 'mamluks-1481', 'sharifate-1481', 'safavids-1508', 'dulkadir-1481', 'ramazan-1481', 'venice-1503',
      'knights-1481', 'chios-1481', 'georgia-1481', 'wallachia-1481'],
    routes: ['husayn-fleet-1507'],
    routeFiles: {
      // Jeddah down the Red Sea, out by Bab al-Mandab and past Aden, across the Arabian Sea to Chaul, and up the
      // coast to Diu (050.23, 050.24); the course at sea is inferred
      'husayn-fleet-1507': route('husayn-fleet-1507', "Husayn al-Kurdi's fleet sails from Jeddah to Chaul and Diu, 1507–1509", 'mamluks',
        ([[39.10, 21.48], [38.90, 21.20], [39.10, 20.20], [39.90, 18.50], [41.00, 16.20], [42.10, 14.80], [42.50, 14.00], [42.62, 13.60], [42.95, 13.30], [43.32, 12.55], [43.70, 12.35], [45.20, 12.40],
          [50.00, 13.50], [58.00, 15.50], [66.00, 17.50], [72.80, 18.55], [72.20, 19.60], [71.20, 20.40], [71.00, 20.68]])),
    },
    markers: {
      diu: { lnglat: P.diu, icon: 'ship', label: 'Diu', image: 'portuguese-carracks-india',
        note: 'The Portuguese destroy the Mamluk fleet, 3 February 1509' },
      chaul: { lnglat: P.chaul, icon: 'ship', label: 'Chaul',
        note: 'Mamluk fleet beats the Portuguese; Lorenzo de Almeida dies' },
      'jeddah-husayn': { lnglat: P.jeddah, icon: 'castle', color: 'mamluks', label: 'Jeddah',
        note: 'Husayn al-Kurdi fortifies the port against the Portuguese' },
      'suez-1510': { lnglat: P.suez, icon: 'anchor', color: 'mamluks', label: 'Suez',
        note: 'A new Mamluk fleet is built with Ottoman timber, 1510' },
      'cairo-1510': { lnglat: P.cairo, icon: 'crown', color: 'mamluks', label: 'Cairo',
        note: 'Qansuh al-Ghawri asks the sultan for help, 1510' },
      'edirne-1510': { lnglat: P.edirne, icon: 'scroll', color: 'ottomans', label: 'Edirne',
        note: "Qansuh al-Ghawri's envoy asks Bayezid for guns, 1510" },
    } },
  { dir: '050-the-earthquake', id: 'the-earthquake',
    title: 'The Little Day of Judgement', date: 'September 1509', when: '1509-09-10',
    bbox: [25.8, 39.6, 30.2, 42.4],
    zones: ['ottomans-1503', 'chios-1481', 'wallachia-1481'],
    routes: ['bayezid-1509'],
    routeFiles: {
      // Istanbul west along the main road of Thrace by Çorlu, Lüleburgaz and Babaeski to Edirne (050.32); the road
      // is inferred
      'bayezid-1509': route('bayezid-1509', 'Bayezid leaves Istanbul for Edirne, September 1509', 'ottomans',
        [P.istanbul, [28.70, 41.12], [28.45, 41.15], [28.15, 41.15], P.corlu, P.luleburgaz, P.babaeski, [26.85, 41.57], P.edirne]),
    },
    markers: {
      'istanbul-1509': { lnglat: P.istanbul, icon: 'activity', color: 'ottomans', label: 'Istanbul', image: 'theodosian-walls-istanbul',
        note: 'Walls, 109 mosques and 1,070 houses fall, September 1509' },
      'edirne-1509': { lnglat: P.edirne, icon: 'house', color: 'ottomans', label: 'Edirne',
        note: 'Bayezid takes refuge here; the earth shakes again, 1509' },
      'gallipoli-1509': { lnglat: P.gallipoli, icon: 'castle', color: 'ottomans', label: 'Gallipoli',
        note: 'The quake breaks the fortress, September 1509' },
    } },
  { dir: '060-sahkulu', id: 'sahkulu',
    title: 'The Rising of Şahkulu', date: 'March – July 1511', when: '1511-03',
    bbox: [27.5, 35.8, 38.0, 40.6], battle: 'cubukova-1511',
    zones: ['ottomans-1503', 'dulkadir-1481', 'ramazan-1481', 'mamluks-1481', 'knights-1481', 'safavids-1508',
      'venice-1503', 'wallachia-1481', 'moldavia-1484', 'crimea-1481'],
    routes: ['sahkulu-1511', 'ali-pasha-1511'],
    routeFiles: {
      // Emecen's stations in his order (050.36-050.41): Antalya, Elmalı, Burdur, Altıntaş, Kütahya, the Alaşehir
      // plain, back to Antalya, Kızılkaya, the break-out to Beyşehir, and east by Kayseri (Hammer, Söylemez) to the
      // fight near Sivas; the roads between are inferred
      'sahkulu-1511': route('sahkulu-1511', "Şahkulu's Kizilbash march from Antalya to Kütahya and Alaşehir, back to Kızılkaya, and east to Çubukova, March – July 1511", 'kizilbash',
        [P.antalya, [30.30, 36.85], P.elmali, [30.05, 37.25], P.burdur, [30.20, 38.40], P.altintas, P.kutahya,
          [29.20, 38.90], P.alasehir, [29.20, 37.70], [30.00, 37.20], [30.60, 36.95], P.antalya, [30.60, 37.10],
          P.kizilkaya, [31.10, 37.55], P.beysehir, [32.60, 38.00], [33.80, 38.40], P.kayseri, [36.00, 39.10], P.cubukova]),
      // Altıntaş south to Kızılkaya, then after Şahkulu by Beyşehir and Kayseri to Çubukova (050.39, 050.41); drawn
      // beside Şahkulu's line, the way inferred along his
      'ali-pasha-1511': route('ali-pasha-1511', 'Hadım Ali Pasha marches from Altıntaş to Kızılkaya and rides after Şahkulu to Çubukova, June – July 1511', 'ottomans',
        [P.altintas, [30.35, 38.30], [30.40, 37.60], P.kizilkaya, [31.10, 37.55], P.beysehir, [32.60, 38.00], [33.80, 38.40],
          P.kayseri, [36.00, 39.10], P.cubukova], { offset: 5 }),
    },
    markers: {
      antalya: { lnglat: P.antalya, icon: 'flame', color: 'ottomans', label: 'Antalya',
        note: "Şahkulu's men sack the market, March 1511" },
      elmali: { lnglat: P.elmali, icon: 'flame', color: 'ottomans', label: 'Elmalı', image: 'elmali-teke',
        note: 'Şahkulu burns the town and its mosques, spring 1511' },
      burdur: { lnglat: P.burdur, icon: 'swords', color: 'ottomans', label: 'Burdur',
        note: "Şahkulu routs the town's defenders, April 1511" },
      kutahya: { lnglat: P.kutahya, icon: 'swords', color: 'ottomans', label: 'Kütahya',
        note: 'Karagöz Ahmed Pasha is beaten and impaled, April 1511' },
      kizilkaya: { lnglat: P.kizilkaya, icon: 'tent', color: 'kizilbash', label: 'Kızılkaya',
        note: "Şahkulu's base; Hadım Ali Pasha shuts him in, June 1511" },
      'sivas-1511': { lnglat: P.sivas, icon: 'castle', color: 'ottomans', label: 'Sivas',
        note: 'Hadım Ali Pasha catches Şahkulu near the city, July 1511' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const text = yaml.load(fs.readFileSync(`${STORY}/.plan/050-shah-ismail/text.yaml`, 'utf8'));
const planSources = id => {
  const s = text.pages?.[id]?.sources;
  if (!s) throw new Error('no sources for ' + id);
  return s;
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Shah Ismail"\n');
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
    f.geometry.coordinates = r3(f.geometry.coordinates);
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 050: wrote', pages.length, 'pages');
