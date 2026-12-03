// Writes the page files, routes and markers of section 070, the-shogunate. Run from the repo root:
//   node content/genpei-war/.plans/pages070.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/genpei-war/.plan/070-the-shogunate/{pages,map}.yaml. The sources give the stations of
// each route and no road: the comment over each route says what the line between them follows.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/genpei-war/pages/070-the-shogunate';
const PLAN = 'content/genpei-war/.plan/070-the-shogunate';
const HEAD = '# Written by content/genpei-war/.plans/pages070.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places. Kyoto, Nara, Kamakura and Hiraizumi as the zone generator has them (zones.mjs, `at`); the rest by the
// site or the town of today that names.yaml gives.
const P = {
  kyoto: [135.76, 35.01], nara: [135.83, 34.68], kamakura: [139.55, 35.32], hiraizumi: [141.12, 38.99],
  // the Manpuku-ji at Koshigoe, Fujisawa
  koshigoe: [139.49, 35.309],
  // Daimotsu in Amagasaki, the old harbour at the mouth of the Kanzaki
  daimotsu: [135.405, 34.705],
  // the Sumiyoshi shrine, then on the shore
  sumiyoshi: [135.493, 34.612],
  // the Kinpusen-ji on Mount Yoshino
  yoshino: [135.858, 34.367],
  // the Takadachi hill above the Kitakami at Hiraizumi
  koromogawa: [141.128, 38.998],
  // the barrier site at Hatajuku, Shirakawa
  shirakawa: [140.29, 37.05],
  // the Fujiwara earthworks at Kunimi, where the battle card stands (shared/battles/oshu-1189)
  atsukashi: [140.56, 37.87],
  // the castle site at Tagajō
  taga: [140.988, 38.306],
  // Nienosaku in Hinai, Ōdate
  nienosaku: [140.55, 40.27],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-brothers-apart', id: 'brothers-apart',
    title: 'Brothers Apart', date: '1185 – 1186', when: '1185-06',
    bbox: [134.6, 33.8, 140.4, 36.4],
    zones: ['kamakura-1185', 'fujiwara-mutsu-dewa'],
    routes: ['yoshitsune-1185-koshigoe', 'yoshitsune-1185-flight'],
    routeFiles: {
      // the Heike gives the two ends; the line follows the Tōkaidō: Ōtsu, the Suzuka pass, Kuwana, round the head of
      // Ise Bay by land to Atsuta, Okazaki, north of Lake Hamana, along the Suruga shore, over Hakone to Odawara and
      // along the Sagami shore to Koshigoe
      'yoshitsune-1185-koshigoe': route('Minamoto no Yoshitsune rides from Kyoto to Koshigoe, June 1185', 'minamoto',
        [P.kyoto, [135.86, 35.0], [135.96, 35.02], [136.17, 34.97], [136.33, 34.88], [136.45, 34.86], [136.62, 34.97],
          [136.68, 35.06], [136.72, 35.15], [136.82, 35.17], [136.9, 35.14], [136.96, 35.08], [137.17, 34.95],
          [137.38, 34.83], [137.6, 34.87], [137.73, 34.73], [137.92, 34.75], [138.01, 34.77], [138.25, 34.87],
          [138.38, 34.98], [138.51, 35.05], [138.55, 35.1], [138.61, 35.14], [138.68, 35.16], [138.86, 35.11], [138.94, 35.12], [139.0, 35.17],
          [139.08, 35.22], [139.15, 35.26], [139.31, 35.31], [139.35, 35.33], [139.46, 35.335], P.koshigoe]),
      // the Heike's stations in their order: down the Yodo valley by Yamazaki to Daimotsu, by sea along the shore
      // to Sumiyoshi, where the storm cast him up, and inland by Tondabayashi to Yoshino. The stretch at sea is
      // drawn straight between the two shores, over the land that has since filled the bay.
      'yoshitsune-1185-flight': route('Minamoto no Yoshitsune flees from Kyoto by Daimotsu Bay to Yoshino, late 1185',
        'minamoto',
        [P.kyoto, [135.7, 34.92], [135.6, 34.83], [135.48, 34.74], P.daimotsu, P.sumiyoshi, [135.6, 34.5],
          [135.75, 34.42], P.yoshino]),
    },
    markers: {
      'kamakura-1185': { lnglat: P.kamakura, icon: 'scroll', color: 'minamoto', label: 'Kamakura',
        note: 'Minamoto no Yoritomo wins governors and stewards, 1185–86' },
      'koshigoe': { lnglat: P.koshigoe, icon: 'flag', color: 'minamoto', label: 'Koshigoe', rank: 1,
        image: 'manpuku-ji-koshigoe',
        note: 'Minamoto no Yoshitsune is kept out of Kamakura, June 1185' },
      'heian-kyo-1185': { lnglat: P.kyoto, icon: 'shield', color: 'minamoto', label: 'Kyoto',
        note: "Tosabō Shōshun's night attack fails, November 1185" },
      'daimotsu': { lnglat: P.daimotsu, icon: 'ship', color: 'minamoto', label: 'Daimotsu Bay',
        image: 'yoshitsune-storm-daimotsu',
        note: "Minamoto no Yoshitsune's ships sink in a storm, late 1185" },
      'yoshino': { lnglat: P.yoshino, icon: 'mountain', color: 'minamoto', label: 'Yoshino',
        note: 'Shizuka Gozen is caught; Yoshitsune hides, 1185 – 1186' },
    } },
  { dir: '020-the-flight-north', id: 'the-flight-north',
    title: 'The Flight North', date: '1187 – 1189', when: '1187',
    bbox: [134.8, 33.9, 142.4, 40.6],
    zones: ['kamakura-1185', 'fujiwara-mutsu-dewa'],
    routes: ['yoshitsune-1187-north'],
    routeFiles: {
      // the Heike's Yoshino, Nara and the capital; then Brinkley's and Murdoch's Sea of Japan coast, drawn as the
      // Hokurikudō: the west shore of Lake Biwa, Tsuruga, Fukui, Kanazawa, Toyama, Itoigawa, Naoetsu, Kashiwazaki
      // and Niigata, kept a little inland of the coast; then, inferred, north by Murakami and Nezugaseki into Dewa to
      // Tsuruoka, up the Mogami to Shinjō and east over the hills to Hiraizumi
      'yoshitsune-1187-north': route('Minamoto no Yoshitsune flees from Yoshino by the Hokurikudō to Hiraizumi, 1187',
        'minamoto',
        [P.yoshino, [135.8, 34.5], P.nara, [135.8, 34.85], P.kyoto, [135.86, 35.02], [135.9, 35.1], [135.97, 35.27],
          [136.02, 35.42], [136.06, 35.65], [136.15, 35.75], [136.22, 36.06], [136.31, 36.3], [136.45, 36.4],
          [136.65, 36.56], [136.83, 36.67], [137.21, 36.7], [137.3, 36.72], [137.41, 36.8], [137.45, 36.86], [137.56, 36.94],
          [137.7, 36.97], [137.86, 37.02], [138.05, 37.08], [138.25, 37.13], [138.56, 37.35], [138.79, 37.62],
          [138.95, 37.77], [139.08, 37.87], [139.33, 37.95], [139.48, 38.22], [139.55, 38.45], [139.6, 38.56],
          [139.67, 38.63], [139.83, 38.72], [140.05, 38.75], [140.3, 38.76], [140.65, 38.88], [140.95, 38.96],
          P.hiraizumi]),
    },
    markers: {
      'hiraizumi-1187': { lnglat: P.hiraizumi, icon: 'landmark', color: 'northern-fujiwara', label: 'Hiraizumi',
        image: 'chuson-ji-konjikido',
        note: 'Minamoto no Yoshitsune reaches Hidehira, spring 1187' },
      'koromogawa-no-tachi': { lnglat: P.koromogawa, icon: 'flame', color: 'northern-fujiwara', label: 'Koromogawa',
        rank: 1, image: 'takadachi-gikeido',
        note: "Fujiwara no Yasuhira's men kill Yoshitsune, 1188 or 1189" },
      'kamakura-1188': { lnglat: P.kamakura, icon: 'flag', color: 'minamoto', label: 'Kamakura',
        note: "Minamoto no Yoritomo presses for Yoshitsune's death, 1188" },
    } },
  { dir: '030-the-conquest-of-the-north', id: 'the-conquest-of-the-north',
    title: 'The Conquest of the North', date: 'Autumn 1189', when: '1189-09',
    bbox: [137.8, 34.9, 142.4, 41.0], battle: 'oshu-1189',
    zones: ['kamakura-1185', 'fujiwara-mutsu-dewa'],
    routes: ['yoritomo-1189-oshu', 'yasuhira-1189-flight'],
    routeFiles: {
      // the article's stations of Yoritomo's own column, and Murdoch's Shimotsuke: north from Kamakura across
      // Musashi, by Koga and Utsunomiya in Shimotsuke and Nasu to the barrier, then the inland road by Kōriyama and
      // Fukushima to Mount Atsukashi, Shiroishi and Iwanuma to Taga, and by Furukawa and Ichinoseki to Hiraizumi
      'yoritomo-1189-oshu': route('Minamoto no Yoritomo marches from Kamakura to Hiraizumi, September 1189', 'minamoto',
        [P.kamakura, [139.55, 35.45], [139.48, 35.67], [139.55, 35.9], [139.71, 36.18], [139.8, 36.31], [139.88, 36.56],
          [139.96, 36.68], [140.12, 36.92], P.shirakawa, [140.37, 37.28], [140.38, 37.4], [140.43, 37.58],
          [140.47, 37.76], P.atsukashi, [140.62, 38.0], [140.87, 38.1], [140.87, 38.26], P.taga, [140.96, 38.57],
          [141.13, 38.93], P.hiraizumi]),
      // the article gives the two ends; the line is inferred, north up the Kitakami valley by Morioka and west over
      // the hills by Kazuno to Hinai
      'yasuhira-1189-flight': route('Fujiwara no Yasuhira flees from Hiraizumi to Nienosaku, October 1189',
        'northern-fujiwara',
        [P.hiraizumi, [141.11, 39.29], [141.15, 39.7], [141.0, 40.0], [140.79, 40.22], P.nienosaku]),
    },
    markers: {
      'kamakura-1189': { lnglat: P.kamakura, icon: 'flag', color: 'minamoto', label: 'Kamakura',
        note: 'Minamoto no Yoritomo marches north, 1 September 1189' },
      'shirakawa-barrier': { lnglat: P.shirakawa, icon: 'door-open', color: 'minamoto', label: 'Shirakawa Barrier',
        note: "Minamoto no Yoritomo's column passes, 11 September 1189" },
      'atsukashiyama': { lnglat: P.atsukashi, icon: 'mountain', color: 'minamoto', label: 'Mount Atsukashi',
        image: 'atsukashiyama-earthworks',
        note: 'The Fujiwara line breaks, 19 – 21 September 1189' },
      'taga-castle': { lnglat: P.taga, icon: 'castle', color: 'minamoto', label: 'Taga Castle',
        image: 'taga-castle-site',
        note: "Minamoto no Yoritomo's columns meet, 23 September 1189" },
      'hiraizumi-1189': { lnglat: P.hiraizumi, icon: 'flame', color: 'minamoto', label: 'Hiraizumi',
        note: 'Minamoto no Yoritomo enters the burnt city, 3 October 1189' },
      'nienosaku': { lnglat: P.nienosaku, icon: 'skull', color: 'northern-fujiwara', label: 'Nienosaku',
        note: 'Fujiwara no Yasuhira is killed by his own man, October 1189' },
    } },
  { dir: '040-the-shogun', id: 'the-shogun',
    title: 'The Shogun', date: '1192', when: '1192',
    bbox: [129.5, 31.0, 142.4, 41.6],
    zones: ['kamakura-1189'],
    routes: [],
    routeFiles: {},
    markers: {
      'kamakura-1192': { lnglat: P.kamakura, icon: 'crown', color: 'minamoto', label: 'Kamakura',
        image: 'yoritomo-jingo-ji-portrait',
        note: 'Envoys bring Minamoto no Yoritomo the title of shogun, 1192' },
      'heian-kyo-1192': { lnglat: P.kyoto, icon: 'landmark', color: 'minamoto', label: 'Kyoto',
        note: 'Go-Shirakawa dies, spring 1192' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(path.join(PLAN, 'text.yaml'), 'utf8');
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
  if ([...m.label].length > 30) throw new Error(`label of ${id} is longer than 30`);
  if ([...m.note].length > 60) throw new Error(`note of ${id} is ${[...m.note].length} long, over 60`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Shogunate"\n');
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
console.log('section 070: wrote', pages.length, 'pages');
