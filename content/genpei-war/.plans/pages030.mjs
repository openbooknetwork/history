// Writes the page files, routes and markers of section 030, yoshinaka. Run from the repo root:
//   node content/genpei-war/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/genpei-war/.plan/030-yoshinaka/{pages,map}.yaml. The comment over each route says what
// the line follows; the basis of each stays in map.yaml. No battle of the section has phase pages, so the page
// numbers run on without gaps.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/genpei-war/pages/030-yoshinaka';
const HEAD = '# Written by content/genpei-war/.plans/pages030.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the zone generator's points (zones.mjs, at) where it has the place, the battle cards' lnglat, and the
// place of today that names.yaml gives for the rest.
const P = {
  kyoto: [135.76, 35.01], rokuhara: [135.773, 34.995], otsu: [135.87, 35.0], seta: [135.91, 34.97],
  sunomata: [136.684, 35.348], yahagi: [137.14, 34.95],
  // Echigo: the plain near today's Niigata (map.yaml); the Echigo provincial seat (Kofu) at today's Jōetsu
  echigo: [139.04, 37.91], echigoKofu: [138.25, 37.17],
  // Shinano: the Kiso valley, Yoshinaka's home (map.yaml); Yokotagawara in today's Nagano, south of the city
  kiso: [137.69, 35.84], yokotagawara: [138.16, 36.59],
  kamakura: [139.55, 35.32], hiuchi: [136.18, 35.82], fukui: [136.22, 36.06],
  shinohara: [136.35, 36.33], tonamiyama: [136.86, 36.69], hannyu: [136.89, 36.71],
  fukuhara: [135.17, 34.68], dazaifu: [130.52, 33.51], yashima: [134.13, 34.36],
  muroyama: [134.53, 34.77], mizushima: [133.74, 34.53],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// Shared stretches of road.
// The Tōkaidō and Tōsandō east from the capital by Seta, the south-east shore of Lake Biwa and Sekigahara into Mino
const ROAD_EAST = [P.kyoto, P.otsu, P.seta, [135.99, 35.03], [136.10, 35.12], [136.25, 35.27], [136.47, 35.36],
  [136.53, 35.37], [136.61, 35.36]];
// The Hokurikudō from the capital up the west shore of Lake Biwa, over to Tsuruga and on to Hiuchi
const HOKURIKUDO = [P.kyoto, [135.85, 35.06], [135.89, 35.13], [135.93, 35.23], [136.00, 35.38], [136.06, 35.48],
  [136.06, 35.65], [136.13, 35.72], [136.19, 35.77], P.hiuchi];
// The Hokurikudō on from Hiuchi by Fukui and Daishōji to Shinohara, and on by Komatsu and Kanazawa to the hills
const HIUCHI_SHINOHARA = [P.hiuchi, P.fukui, [136.27, 36.15], [136.32, 36.28], P.shinohara];
const SHINOHARA_TONAMI = [P.shinohara, [136.45, 36.40], [136.55, 36.48], [136.65, 36.56], [136.73, 36.66], P.tonamiyama];
// The San'yōdō west from the capital by Yamazaki, the coast of Settsu, Akashi and Himeji
const SANYODO = [P.kyoto, [135.69, 34.89], [135.50, 34.80], [135.34, 34.74], [135.18, 34.70], [134.99, 34.66],
  [134.84, 34.77], [134.69, 34.83]];

// The Inland Sea west from Fukuhara: the Akashi strait, south of Shōdoshima, the Bisan and Hiuchi seas, the Suō
// sea, the Kanmon strait, and round to Hakata Bay, whose shore is the nearest water to Dazaifu
const SEA_WEST = [[135.15, 34.63], [135.05, 34.615], [134.95, 34.622], [134.75, 34.59], [134.50, 34.53],
  [134.38, 34.41], [134.10, 34.405], [133.85, 34.42], [133.60, 34.385], [133.32, 34.28], [133.22, 34.18],
  [133.20, 34.108], [133.00, 34.108], [132.975, 34.135], [132.88, 34.18], [132.76, 34.13], [132.70, 34.00],
  [132.56, 33.88], [132.40, 33.76], [132.00, 33.745], [131.60, 33.86], [131.20, 33.91], [131.03, 33.975],
  [130.975, 33.968], [130.95, 33.945], [130.935, 33.925], [130.93, 33.912], [130.90, 33.907], [130.88, 33.915],
  [130.86, 33.93], [130.83, 33.955], [130.70, 33.97], [130.50, 33.90], [130.40, 33.83], [130.31, 33.74],
  [130.26, 33.665], [130.32, 33.625], [130.36, 33.605]];
// Back from Hakata Bay by the Kanmon strait and a little south of the way out, by the Kurushima strait, to Yashima
const SEA_EAST = [[130.355, 33.61], [130.30, 33.635], [130.25, 33.66], [130.29, 33.75], [130.38, 33.85],
  [130.50, 33.93], [130.70, 33.99], [130.83, 33.955], [130.86, 33.93], [130.88, 33.915], [130.90, 33.907],
  [130.93, 33.912], [130.935, 33.925], [130.95, 33.945], [130.975, 33.968], [131.03, 33.975], [131.25, 33.90],
  [131.65, 33.82], [132.00, 33.73], [132.40, 33.73], [132.52, 33.82], [132.74, 33.98], [132.78, 34.13],
  [132.90, 34.17], [132.97, 34.13], [133.00, 34.105], [133.20, 34.105], [133.35, 34.24], [133.65, 34.32],
  [133.90, 34.39], [134.05, 34.385]];

const pages = [
  { dir: '010-kiyomori-dies', id: 'kiyomori-dies',
    title: 'The Death of Kiyomori', date: '1181 – 1182', when: '1181-03',
    bbox: [134.8, 34.3, 140.4, 38.3], battle: 'sunomata-1181',
    zones: ['taira-1181', 'kamakura-1180', 'yoshinaka-1180'],
    routes: ['taira-1181-sunomata', 'minamoto-1181-yahagi', 'taira-1182-yokotagawara'],
    routeFiles: {
      // the capital to the camp on the west bank of the Sunomata, by Seta, the shore of Lake Biwa and Sekigahara
      'taira-1181-sunomata': route("The Taira army of Kiyomori's sons marches from Kyoto to the Sunomata River, 1181", 'taira',
        [...ROAD_EAST, P.sunomata]),
      // from the river south-east across the Owari plain to the Yahagi in Mikawa
      'minamoto-1181-yahagi': route('Minamoto no Yukiie flees from the Sunomata River to the Yahagi River, 1181', 'minamoto',
        [P.sunomata, [136.80, 35.25], [136.95, 35.12], [137.05, 35.02], P.yahagi]),
      // from the Echigo plain south up the valley of the Shinano (Chikuma) River to Yokotagawara
      'taira-1182-yokotagawara': route('The Jō army of Echigo marches into Shinano to Yokotagawara, 1181 or 1182', 'taira',
        [P.echigo, [138.95, 37.70], [138.85, 37.45], [138.80, 37.31], [138.75, 37.13], [138.65, 37.01],
          [138.40, 36.88], [138.37, 36.74], [138.25, 36.66], P.yokotagawara]),
    },
    markers: {
      'heian-kyo-1181': { lnglat: P.kyoto, icon: 'landmark', color: 'taira', label: 'Kyoto',
        note: 'Kiyomori dies, March 1181; then the famine strikes' },
      'yokotagawara': { lnglat: P.yokotagawara, icon: 'flag', color: 'yoshinaka', label: 'Yokotagawara',
        note: 'Yoshinaka destroys the Jō army, 1181 or 1182' },
      'echigo-1181': { lnglat: P.echigo, icon: 'flag', color: 'yoshinaka', label: 'Echigo',
        note: "Yoshinaka overruns the Jō's province, 1181 or 1182" },
      'shinano-1181': { lnglat: P.kiso, icon: 'mountain', color: 'yoshinaka', label: 'Shinano',
        note: "Yoshinaka's home province and his base, 1181" },
    } },
  { dir: '020-the-army-of-the-north', id: 'the-army-of-the-north',
    title: 'The Army Sent North', date: 'Spring 1183', when: '1183-04',
    bbox: [134.8, 34.6, 140.4, 38.0],
    zones: ['taira-1181', 'kamakura-1180', 'yoshinaka-1183'],
    routes: ['minamoto-1183-shinano', 'taira-1183-north'],
    routeFiles: {
      // from Kamakura up the Sagami valley into Kai, by Kōfu and Suwa into Shinano and down to the Kiso valley
      'minamoto-1183-shinano': route('Minamoto no Yoritomo sends an army from Kamakura into Shinano, early 1183', 'minamoto',
        [P.kamakura, [139.38, 35.45], [139.20, 35.58], [138.95, 35.61], [138.57, 35.66], [138.45, 35.71],
          [138.32, 35.86], [138.11, 36.04], [137.95, 36.11], [137.80, 35.98], P.kiso]),
      // the Hokurikudō up the west shore of Lake Biwa and over into Echizen to Hiuchi
      'taira-1183-north': route('Taira no Koremori leads the Taira army from Kyoto up the Hokurikudō to Hiuchi, spring 1183', 'taira',
        HOKURIKUDO),
    },
    markers: {
      'heian-kyo-spring-1183': { lnglat: P.kyoto, icon: 'landmark', color: 'taira', label: 'Kyoto',
        note: 'The Taira army leaves for the north, spring 1183' },
      'hiuchi': { lnglat: P.hiuchi, icon: 'castle', color: 'taira', label: 'Hiuchi', image: 'hiuchi-castle-site',
        note: "Yoshinaka's fortress, taken by the Taira, spring 1183" },
      'shinano-1183': { lnglat: P.kiso, icon: 'handshake', color: 'yoshinaka', label: 'Shinano',
        note: 'Yoshinaka and Minamoto no Yoritomo make peace, 1183' },
      'kamakura-hostage-1183': { lnglat: P.kamakura, icon: 'user', color: 'minamoto', label: 'Kamakura',
        note: "Yoshinaka's son is sent here as a hostage, 1183" },
    } },
  { dir: '030-kurikara', id: 'kurikara',
    title: 'Kurikara and Shinohara', date: '1183', when: '1183-06',
    bbox: [135.6, 34.9, 137.7, 37.1], battle: 'kurikara-1183',
    zones: ['taira-1181', 'yoshinaka-1183'],
    routes: ['taira-1183-tonamiyama', 'yoshinaka-1183-hannyu', 'yoshinaka-1183-shinohara', 'taira-1183-seta'],
    routeFiles: {
      // the Hokurikudō on from Hiuchi by Fukui to Shinohara in Kaga, and by Komatsu and Kanazawa to the hills
      'taira-1183-tonamiyama': route("Taira no Koremori's army marches from Hiuchi by Shinohara to Tonamiyama, 1183", 'taira',
        [...HIUCHI_SHINOHARA, ...SHINOHARA_TONAMI.slice(1)]),
      // the coast road of the Hokurikudō from the Echigo seat at Kofu through Etchū, across the Oyabe to Hannyu
      'yoshinaka-1183-hannyu': route('Yoshinaka marches from Echigo along the coast road to Hannyu, 1183', 'yoshinaka',
        [P.echigoKofu, [138.05, 37.10], [137.86, 37.03], [137.70, 36.95], [137.56, 36.93], [137.45, 36.86],
          [137.40, 36.80], [137.33, 36.75], [137.21, 36.69], [137.02, 36.73], P.hannyu]),
      // back down the road the Taira came, from the hills by Kanazawa to Shinohara, beside their line
      'yoshinaka-1183-shinohara': route('Yoshinaka follows the Taira from Tonamiyama to Shinohara, 1183', 'yoshinaka',
        [...SHINOHARA_TONAMI].reverse(), { offset: 5 }),
      // the Hokurikudō back by Echizen and the west shore of Lake Biwa, the way the army came, to Seta
      'taira-1183-seta': route('The Taira flee from Shinohara along the road back to Seta, 1183', 'taira',
        [...[...HIUCHI_SHINOHARA].reverse(), ...[...HOKURIKUDO].reverse().slice(1, -1), P.otsu, P.seta],
        { offset: 5 }),
    },
    markers: {
      'tonamiyama': { lnglat: P.tonamiyama, icon: 'tent', color: 'taira', label: 'Tonamiyama',
        note: "Taira no Koremori's camp, broken by a night attack, 1183" },
      'shinohara': { lnglat: P.shinohara, icon: 'flag', color: 'yoshinaka', label: 'Shinohara', rank: 1,
        image: 'saito-sanemori-print',
        note: 'Yoshinaka beats the Taira again; Saitō Sanemori dies, 1183' },
    } },
  { dir: '040-the-taira-leave-the-capital', id: 'the-taira-leave-the-capital',
    title: 'The Taira Leave the Capital', date: 'August – December 1183', when: '1183-08',
    bbox: [129.8, 32.9, 136.4, 36.0], battle: 'mizushima-1183',
    zones: ['taira-1183', 'yoshinaka-1183'],
    routes: ['taira-1183-west', 'yoshinaka-1183-mizushima', 'minamoto-1183-muroyama'],
    routeFiles: {
      // by land from Kyoto down to Fukuhara, then by sea west through the Inland Sea and the Kanmon strait to
      // Hakata and inland to Dazaifu; back by the strait and the south of the Inland Sea to Yashima
      'taira-1183-west': route('Taira no Munemori leads the Taira out of Kyoto; they sail by Fukuhara to Dazaifu and on to Yashima, 1183', 'taira',
        [P.kyoto, [135.69, 34.89], [135.50, 34.80], [135.34, 34.74], P.fukuhara, ...SEA_WEST, P.dazaifu,
          ...SEA_EAST, P.yashima]),
      // the San'yōdō west along the coast by Himeji and Okayama to the shore at Mizushima
      'yoshinaka-1183-mizushima': route("Yoshinaka's army marches west along the San'yōdō to Mizushima, 1183", 'yoshinaka',
        [...SANYODO, [134.47, 34.80], [134.18, 34.75], [133.92, 34.66], [133.77, 34.59], P.mizushima]),
      // the San'yōdō west into Harima, beside the line of Yoshinaka's army, to Muroyama
      'minamoto-1183-muroyama': route('Minamoto no Yukiie marches west into Harima to Muroyama, late 1183', 'minamoto',
        [...SANYODO, P.muroyama], { offset: 5 }),
    },
    markers: {
      'heian-kyo-1183': { lnglat: P.kyoto, icon: 'crown', color: 'yoshinaka', label: 'Kyoto',
        image: 'emperor-go-toba-portrait',
        note: 'Yoshinaka enters; Go-Toba made emperor, 8 September 1183' },
      'rokuhara-1183': { lnglat: P.rokuhara, icon: 'flame', color: 'taira', label: 'Rokuhara',
        note: 'Taira no Munemori burns the mansions, 14 August 1183' },
      'fukuhara-1183': { lnglat: P.fukuhara, icon: 'flame', color: 'taira', label: 'Fukuhara',
        note: 'The Taira burn the palace and take ship, August 1183' },
      'dazaifu-1183': { lnglat: P.dazaifu, icon: 'landmark', color: 'taira', label: 'Dazaifu',
        note: "The Taira set up Antoku's court, then are driven out, 1183" },
      'yashima-1183': { lnglat: P.yashima, icon: 'castle', color: 'taira', label: 'Yashima',
        note: 'The Taira build a fortress and a palace for Antoku, 1183' },
      'muroyama': { lnglat: P.muroyama, icon: 'flag', color: 'taira', label: 'Muroyama',
        note: "Antoku's army beats Minamoto no Yukiie, late 1183" },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync('content/genpei-war/.plan/030-yoshinaka/text.yaml', 'utf8');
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
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Yoshinaka"\n');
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
console.log('section 030: wrote', pages.length, 'pages');
