// Writes the page files, routes and markers of section 010, the-rise-of-the-taira. Run from the repo root:
//   node content/genpei-war/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/genpei-war/.plan/010-the-rise-of-the-taira/{pages,map}.yaml. Every route is a
// reconstruction: the sources give the stations and no road, and the comment over each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/genpei-war/pages/010-the-rise-of-the-taira';
const HEAD = '# Written by content/genpei-war/.plans/pages010.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, as the plan's markers give them.
const P = {
  kyoto: [135.768, 35.011], enryakuji: [135.841, 35.070], miidera: [135.853, 35.013], kofukuji: [135.831, 34.683],
  // the plan gives the Shirakawa quarter east of the Kamo River and no site in it: the marker stands in the quarter
  shirakawa: [135.784, 35.014],
  // the plan gives the province of Sanuki alone: the marker stands at its centre, near Sakaide
  sanuki: [133.87, 34.29],
  sanjo: [135.7625, 35.0085], rokuhara: [135.773, 34.996], kurama: [135.771, 35.118], hiraizumi: [141.118, 38.987],
  izu: [138.95, 34.88], seta: [135.905, 34.975], aohaka: [136.565, 35.395],
  // the plan gives the province of Owari alone, where Yoshitomo was killed: the marker stands in southern Owari
  owari: [136.93, 34.99],
  fukuhara: [135.17, 34.68], ondo: [132.535, 34.215], itsukushima: [132.320, 34.296],
  // the plan gives the valley in the hills east of the capital and no site in it: the marker stands in the valley
  shishigatani: [135.800, 35.022],
  toba: [135.745, 34.948],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-heian-japan-and-hogen', id: 'heian-japan-and-hogen',
    title: 'The Court and Its Soldiers', date: '1150s – July 1156', when: '1156-07',
    bbox: [133.4, 33.9, 136.4, 35.5],
    zones: [], routes: [], routeFiles: {},
    markers: {
      'heian-kyo': { lnglat: P.kyoto, icon: 'landmark', color: 'court', label: 'Kyoto', rank: 2,
        note: 'Heian-kyō, seat of the court since 794' },
      'enryaku-ji': { lnglat: P.enryakuji, icon: 'mountain', color: 'monks', label: 'Enryaku-ji',
        image: 'enryaku-ji-hiei', note: 'Temple of Mount Hiei, home of armed monks, 1150s' },
      'mii-dera': { lnglat: P.miidera, icon: 'church', color: 'monks', label: 'Mii-dera',
        note: 'Temple below Mount Hiei with armed monks, 1150s' },
      'kofuku-ji': { lnglat: P.kofukuji, icon: 'church', color: 'monks', label: 'Kōfuku-ji',
        note: 'The great temple of Nara and its armed monks, 1150s' },
      'shirakawa-palace': { lnglat: P.shirakawa, icon: 'flame', color: 'court', label: 'Shirakawa palace', rank: 3,
        note: "Sutoku's palace, burnt by night, 29 July 1156" },
      'sanuki': { lnglat: P.sanuki, icon: 'map-pin', color: 'court', label: 'Sanuki',
        note: 'The retired emperor Sutoku is exiled here, 1156' },
    } },
  { dir: '020-heiji-rebellion', id: 'heiji-rebellion',
    title: 'The Heiji Rebellion', date: 'January 1160', when: '1160-01',
    bbox: [135.0, 34.0, 142.0, 39.6], battle: 'heiji-1160',
    zones: ['fujiwara-mutsu-dewa'],
    routes: ['yoshitomo-1160-flight', 'yoshitsune-1174-north'],
    routeFiles: {
      // Murdoch's stations: from the capital east to Seta, round the east shore of Lake Biwa by the Tōsandō to
      // Aohaka in Mino, and south across the Owari plain to the unplaced spot where he was killed
      'yoshitomo-1160-flight': route('Minamoto no Yoshitomo flees from Kyoto by Seta and Mino into Owari, early 1160',
        'minamoto', [P.kyoto, [135.84, 34.985], P.seta, [135.96, 35.02], [136.0, 35.06], [136.10, 35.13],
          [136.20, 35.20], [136.27, 35.25], [136.40, 35.35], [136.47, 35.36], P.aohaka, [136.65, 35.33],
          [136.75, 35.20], [136.90, 35.10], P.owari]),
      // only the two ends are given: the line follows the old Tōsandō from the capital through Ōmi, Mino, Shinano,
      // Kōzuke and Shimotsuke, past the Shirakawa barrier into Mutsu and north to Hiraizumi, so it keeps to land
      'yoshitsune-1174-north': route('Minamoto no Yoshitsune goes north from the Kurama temple to Hiraizumi, about 1174',
        'minamoto', [P.kurama, [135.80, 35.06], [135.86, 35.0], [135.96, 35.03], [136.10, 35.15], [136.27, 35.27],
          [136.47, 35.37], [137.0, 35.45], [137.5, 35.50], [137.95, 36.1], [138.25, 36.4], [139.0, 36.32],
          [139.45, 36.36], [139.88, 36.56], [140.21, 37.13], [140.38, 37.40], [140.47, 37.76], [140.62, 38.0],
          [140.85, 38.35], [141.0, 38.70], P.hiraizumi], { offset: 4 }),
    },
    markers: {
      'sanjo-palace': { lnglat: P.sanjo, icon: 'flame', color: 'minamoto', label: 'Sanjō palace', rank: 2,
        note: 'Seized and burnt by night, 19 January 1160' },
      'rokuhara': { lnglat: P.rokuhara, icon: 'castle', color: 'taira', label: 'Rokuhara', rank: 1,
        note: 'Emperor Nijō flees to the Taira here, January 1160' },
      'owari': { lnglat: P.owari, icon: 'skull', color: 'taira', label: 'Owari',
        note: 'Minamoto no Yoshitomo is killed in his bath, early 1160' },
      'izu': { lnglat: P.izu, icon: 'map-pin', color: 'court', label: 'Izu',
        note: 'Minamoto no Yoritomo is exiled here, 1160' },
      'kurama-temple': { lnglat: P.kurama, icon: 'church', color: 'monks', label: 'Kurama temple',
        image: 'kurama-dera', note: 'The baby Minamoto no Yoshitsune is placed here, 1160' },
      'hiraizumi': { lnglat: P.hiraizumi, icon: 'landmark', color: 'northern-fujiwara', label: 'Hiraizumi',
        note: 'Fujiwara no Hidehira takes in Yoshitsune, about 1174' },
    } },
  { dir: '030-kiyomori-rules', id: 'kiyomori-rules',
    title: 'The Greatness of the Taira', date: '1167 – 1179', when: '1167',
    bbox: [130.0, 33.0, 136.5, 35.6],
    zones: ['taira-1179'],
    routes: ['taira-inland-sea', 'kiyomori-1179-capital'],
    routeFiles: {
      // Murdoch's sea road from Fukuhara west to Aki: out of the harbour, through the Akashi strait and along the
      // San'yō coast of the Inland Sea, north of Shōdoshima, past Bingo, through the Ondo channel and on to the
      // shrine island
      'taira-inland-sea': route("Taira no Kiyomori's sea road for ships from Fukuhara through the Ondo channel to Itsukushima, 1160s–1170s",
        'taira', [P.fukuhara, [135.15, 34.643], [135.02, 34.612], [134.95, 34.615], [134.75, 34.66], [134.50, 34.64],
          [134.30, 34.62], [134.10, 34.56], [133.95, 34.40], [133.85, 34.38], [133.75, 34.34], [133.60, 34.34],
          [133.45, 34.31], [133.30, 34.27], [133.15, 34.22], [133.05, 34.20], [132.95, 34.19], [132.85, 34.20],
          [132.80, 34.18], [132.72, 34.15], [132.60, 34.17], [132.555, 34.19], [132.54, 34.205], P.ondo,
          [132.52, 34.23], [132.45, 34.25], [132.38, 34.275], [132.345, 34.29], P.itsukushima]),
      // only the two ends are given: east along the coast road by Settsu, then up the Yodo valley to the Toba palace
      // south of the capital
      'kiyomori-1179-capital': route('Taira no Kiyomori comes up from Fukuhara with troops to the Toba palace, late 1179',
        'taira', [P.fukuhara, [135.30, 34.72], [135.45, 34.75], [135.55, 34.80], [135.65, 34.87], P.toba]),
    },
    markers: {
      'fukuhara': { lnglat: P.fukuhara, icon: 'anchor', color: 'taira', label: 'Fukuhara',
        note: "Kiyomori's seat and harbour on the Inland Sea, 1170s" },
      'ondo-channel': { lnglat: P.ondo, icon: 'ship', color: 'taira', label: 'Ondo channel',
        note: 'The strait cut on the sea road west for Kiyomori' },
      'itsukushima': { lnglat: P.itsukushima, icon: 'landmark', color: 'taira', label: 'Itsukushima',
        image: 'itsukushima-torii', note: "Kiyomori's shrine, rebuilt larger with his money, 1168" },
      'shishigatani': { lnglat: P.shishigatani, icon: 'users', color: 'court', label: 'Shishigatani', rank: 1,
        note: 'The plot against Kiyomori is hatched and betrayed, 1177' },
      'toba-palace': { lnglat: P.toba, icon: 'lock', color: 'taira', label: 'Toba palace', rank: 2,
        note: 'Kiyomori shuts up Go-Shirakawa here, late 1179' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync('content/genpei-war/.plan/010-the-rise-of-the-taira/text.yaml', 'utf8');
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
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Rise of the Taira"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${q(p.when)}\nbbox: [${p.bbox.join(', ')}]\n` +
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
console.log('section 010: wrote', pages.length, 'pages');
