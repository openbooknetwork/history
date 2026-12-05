// Writes the page files, routes and markers of section 080, dulkadir-and-diyarbekir. Run from the repo root:
//   node content/ottoman-bayezid-ii-selim-i/.plans/pages080.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-bayezid-ii-selim-i/.plan/080-dulkadir-and-diyarbekir/{pages,map}.yaml. Every
// route is a reconstruction: the sources give the stations and no road, and the comment over each says what the
// line follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ottoman-bayezid-ii-selim-i';
const SEC = `${STORY}/pages/080-dulkadir-and-diyarbekir`;
const PLAN = `${STORY}/.plan/080-dulkadir-and-diyarbekir`;
const HEAD = `# Written by ${STORY}/.plans/pages080.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places: the towns as they stand today (names.yaml gives each place's modern site).
const P = {
  sivas: [37.015, 39.75], kayseri: [35.485, 38.722], incesu: [35.18, 38.62], goksun: [36.497, 38.02],
  elbistan: [37.197, 38.205], maras: [36.937, 37.585],
  // the plain of Göksun, east of the town, and the card of turnadag-1515, which stands for Turnadağ and Ördekli
  goksunPlain: [36.58, 38.02], turnadag: [36.7, 38.1],
  amid: [40.23, 37.91], mardin: [40.735, 37.313], sinjar: [41.88, 36.32], hasankeyf: [41.417, 37.712],
  bitlis: [42.108, 38.401], egil: [40.08, 38.26], cizre: [42.19, 37.33], erzincan: [39.49, 39.75],
  kiziltepe: [40.586, 37.193], ergani: [39.76, 38.27], birecik: [37.94, 37.03],
  cairo: [31.236, 30.044], aleppo: [37.16, 36.2], malatya: [38.36, 38.42], ayntab: [37.38, 37.06],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// Mardin to Sinjar by Nusaybin, along the foot of the Tur Abdin and across the plain
const mardinSinjar = [P.mardin, [41.0, 37.18], [41.22, 37.07], [41.55, 36.7], P.sinjar];
const amidMardin = [P.amid, [40.46, 37.61], P.mardin];

const pages = [
  { dir: '010-the-end-of-dulkadir', id: 'the-end-of-dulkadir',
    title: 'The End of Dulkadir', date: 'June 1515', when: '1515-06-13',
    bbox: [34.4, 37.2, 38.4, 40.2], battle: 'turnadag-1515',
    zones: ['ottomans-1515', 'dulkadir-1481', 'mamluks-1481', 'safavids-1515', 'ramazan-1481'],
    routes: ['sinan-1515-dulkadir', 'selim-1515-incesu'],
    routeFiles: {
      // south from Sivas up the Kızılırmak's watershed by Kangal and Gürün, down the Tohma side to Elbistan, then
      // west over the hills to the plain of Göksun and back north-east to the card at Turnadağ; the stations are
      // Turan's and Hammer's, the roads no source's
      'sinan-1515-dulkadir': route('Hadım Sinan Pasha marches from Sivas by Elbistan to Turnadağ, June 1515', 'ottomans',
        [P.sivas, [37.3, 39.4], [37.39, 39.23], [37.45, 38.95], [37.27, 38.72], [37.25, 38.45], P.elbistan,
          [36.95, 38.08], [36.75, 38.0], P.goksunPlain, P.turnadag]),
      // west from Sivas by Şarkışla and Kayseri to İncesu, then south-east by Develi, Tomarza and Sarız to Göksun;
      // the stations are Köker's, Hammer's and Emecen's, the roads no source's
      'selim-1515-incesu': route('Selim I follows from Sivas by İncesu to Göksun, June 1515', 'ottomans',
        [P.sivas, [36.7, 39.55], [36.41, 39.35], [36.0, 39.0], P.kayseri, P.incesu, [35.5, 38.38], [35.8, 38.45],
          [36.2, 38.4], [36.5, 38.48], P.goksun]),
    },
    markers: {
      'sivas-1515': { lnglat: P.sivas, icon: 'flag', color: 'ottomans', label: 'Sivas',
        note: 'Selim I sends Hadım Sinan Pasha on, 5 June 1515' },
      'kayseri-1515': { lnglat: P.kayseri, icon: 'shield', color: 'ottomans', label: 'Kayseri',
        note: "Ali Bey's sanjak on the Dulkadir border, 1514–1515" },
      'incesu-1515': { lnglat: P.incesu, icon: 'tent', color: 'ottomans', label: 'İncesu',
        note: 'Selim I camps as Hadım Sinan Pasha marches, June 1515' },
      'goksun-1515': { lnglat: P.goksun, icon: 'crown', color: 'dulkadir', label: 'Göksun', rank: 2,
        note: "Alaüddevle's head reaches Selim I; Ali Bey rules, June 1515" },
      'elbistan-1515': { lnglat: P.elbistan, icon: 'tent', color: 'dulkadir', label: 'Elbistan',
        note: "Dulkadir's seat; Hadım Sinan Pasha camps, June 1515" },
      'maras-1515': { lnglat: P.maras, icon: 'castle', color: 'dulkadir', label: 'Kahramanmaraş',
        note: "Dulkadir's seat; Alaüddevle holds the passes, June 1515" },
    } },
  { dir: '020-amid-and-the-kurdish-beys', id: 'amid-and-the-kurdish-beys',
    title: 'Diyarbakır and the Kurdish Beys', date: 'September – October 1515', when: '1515-09',
    bbox: [38.4, 35.8, 43.0, 40.0],
    zones: ['ottomans-1515', 'safavids-1515', 'mamluks-1481', 'dulkadir-1481'],
    routes: ['biyikli-1515-amid', 'biyikli-1515-mardin', 'qara-khan-1515-retreat'],
    routeFiles: {
      // south-east from Erzincan over the mountains by Tunceli, Bingöl and Silvan's hills to Hasankeyf on the
      // Tigris, then up the river by Bismil to Diyarbakır; the three stations are Hammer's, the roads no source's
      'biyikli-1515-amid': route('Bıyıklı Mehmed Pasha marches from Erzincan by Hasankeyf to Diyarbakır, 1515', 'ottomans',
        [P.erzincan, [39.75, 39.45], [40.0, 39.1], [40.45, 38.9], [40.85, 38.55], [41.05, 38.15], P.hasankeyf,
          [41.0, 37.8], [40.66, 37.85], P.amid]),
      // south on the road from Diyarbakır to Mardin; Cuska, where the army halted, is placed by no source
      'biyikli-1515-mardin': route('Bıyıklı Mehmed Pasha follows Qara Khan Ustajlu to Mardin, autumn 1515', 'ottomans',
        amidMardin),
      // the same road south, then by Nusaybin to Sinjar; beside the Ottoman line on the shared stretch
      'qara-khan-1515-retreat': route('Qara Khan Ustajlu falls back from Diyarbakır by Mardin to Sinjar, 1515', 'safavids',
        [...amidMardin, ...mardinSinjar.slice(1)], { offset: 5 }),
    },
    markers: {
      'amid-1515': { lnglat: P.amid, icon: 'key', color: 'ottomans', label: 'Diyarbakır', rank: 2,
        image: 'diyarbakir-walls',
        note: 'Gives Bıyıklı Mehmed Pasha its keys, September 1515' },
      'mardin-1515': { lnglat: P.mardin, icon: 'castle', color: 'safavids', label: 'Mardin', rank: 2,
        note: "Qara Khan Ustajlu's seat; the town gives up, October 1515" },
      'sinjar-1515': { lnglat: P.sinjar, icon: 'flag', color: 'safavids', label: 'Sinjar',
        note: 'Qara Khan Ustajlu falls back here, autumn 1515' },
      'hasankeyf-1515': { lnglat: P.hasankeyf, icon: 'flag', color: 'kurdish-beys', label: 'Hasankeyf',
        note: "Melik Halil's seat; the beys join the Ottomans, 1515" },
      'bitlis-1515': { lnglat: P.bitlis, icon: 'flag', color: 'kurdish-beys', label: 'Bitlis',
        note: 'Home of İdris of Bitlis; its bey comes over, 1515' },
      'egil-1515': { lnglat: P.egil, icon: 'flag', color: 'kurdish-beys', label: 'Eğil',
        note: 'Its bey comes over to Selim I, 1515 or 1516' },
      'cizre-1515': { lnglat: P.cizre, icon: 'flag', color: 'kurdish-beys', label: 'Cizre',
        note: 'Its bey comes over to Selim I, 1515 or 1516' },
    } },
  { dir: '030-kochisar', id: 'kochisar',
    title: 'Koçhisar', date: 'May 1516', when: '1516-05',
    bbox: [37.6, 35.9, 42.4, 38.7], battle: 'kochisar-1516',
    zones: ['ottomans-1516', 'safavids-1516', 'kurdish-beys-1516', 'mamluks-1481', 'dulkadir-1481'],
    routes: ['qara-khan-1516-return', 'qara-khan-1516-kochisar', 'biyikli-1516-kochisar'],
    routeFiles: {
      // the road of 1515 the other way: Sinjar by Nusaybin to Mardin and north to Diyarbakır
      'qara-khan-1516-return': route('Qara Khan Ustajlu comes back from Sinjar by Mardin to besiege Diyarbakır, 1516', 'safavids',
        [...mardinSinjar].reverse().concat([...amidMardin].reverse().slice(1)), { offset: 5 }),
      // south again to Mardin and down to the plain of Koçhisar; running the other way, the offset sets it on the
      // other side of the shared road
      'qara-khan-1516-kochisar': route('Qara Khan Ustajlu falls back by Mardin to the plain of Koçhisar, May 1516', 'safavids',
        [...amidMardin, [40.66, 37.25], P.kiziltepe], { offset: 5 }),
      // Karaköprü is placed by no source: straight from Diyarbakır to the card at Dede Kargın
      'biyikli-1516-kochisar': route('Bıyıklı Mehmed Pasha and Hüsrev Pasha march from Diyarbakır to Koçhisar, May 1516', 'ottomans',
        [P.amid, P.kiziltepe]),
    },
    markers: {
      'amid-1516': { lnglat: P.amid, icon: 'shield', color: 'ottomans', label: 'Diyarbakır',
        note: 'Besieged again by Qara Khan Ustajlu, spring 1516' },
      'mardin-1516': { lnglat: P.mardin, icon: 'castle', color: 'ottomans', label: 'Mardin', rank: 2,
        image: 'mardin-citadel',
        note: 'Town taken again; its citadel holds out, 1516' },
      'sinjar-1516': { lnglat: P.sinjar, icon: 'flag', color: 'ottomans', label: 'Sinjar',
        note: "Qara Khan Ustajlu's base; comes over after Koçhisar, 1516" },
      'ergani-1516': { lnglat: P.ergani, icon: 'flag', color: 'ottomans', label: 'Ergani',
        note: 'Comes over to the Ottomans after Koçhisar, 1516' },
      'birecik-1516': { lnglat: P.birecik, icon: 'flag', color: 'ottomans', label: 'Birecik',
        note: 'Comes over to the Ottomans after Koçhisar, 1516' },
    } },
  { dir: '040-cairo-looks-north', id: 'cairo-looks-north',
    title: 'Cairo Looks North', date: 'Spring and summer 1516', when: '1516-06',
    bbox: [30.6, 29.6, 42.6, 39.6],
    zones: ['ottomans-1516', 'mamluks-1481', 'dulkadir-1481', 'ramazan-1481', 'safavids-1516', 'kurdish-beys-1516',
      'venice-1503', 'sharifate-1481'],
    routes: [],
    routeFiles: {},
    markers: {
      'cairo-1516-06': { lnglat: P.cairo, icon: 'crown', color: 'mamluks', label: 'Cairo',
        image: 'al-ghawri-complex-cairo',
        note: 'Qansuh al-Ghawri gets two heads from Selim I, 1515–1516' },
      'aleppo-1516-06': { lnglat: P.aleppo, icon: 'castle', color: 'mamluks', label: 'Aleppo',
        note: 'The Mamluk north, facing the Ottomans, 1516' },
      'elbistan-1516': { lnglat: P.elbistan, icon: 'tent', color: 'dulkadir', label: 'Elbistan', rank: 2,
        note: 'Hadım Sinan Pasha is refused the Euphrates, spring 1516' },
      'malatya-1516-06': { lnglat: P.malatya, icon: 'castle', color: 'mamluks', label: 'Malatya',
        note: 'Still Mamluk on the new frontier, 1516' },
      'ayntab-1516-06': { lnglat: P.ayntab, icon: 'castle', color: 'mamluks', label: 'Gaziantep',
        note: 'Still Mamluk on the road to Aleppo, 1516' },
      'birecik-1516-06': { lnglat: P.birecik, icon: 'flag', color: 'ottomans', label: 'Birecik',
        note: 'Ottoman on the Euphrates after Koçhisar, 1516' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${PLAN}/text.yaml`, 'utf8');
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
  if ([...m.label].length > 30) throw new Error(`label of ${id} is over 30 characters`);
  if ([...m.note].length > 60) throw new Error(`note of ${id} is over 60 characters`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Dulkadir and Diyarbekir"\n');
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
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 080: wrote', pages.length, 'pages');
