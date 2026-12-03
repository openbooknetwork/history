// Writes the page files, routes and markers of section 020, the-call-to-arms. Run from the repo root:
//   node content/genpei-war/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/genpei-war/.plan/020-the-call-to-arms/{pages,map}.yaml. Every route but Yoritomo's
// march by the Ashigara pass is a reconstruction: the sources give the stations and no road, and the comment over
// each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/genpei-war/pages/020-the-call-to-arms';
const HEAD = '# Written by content/genpei-war/.plans/pages020.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places. The battle cards stand at Uji [135.8075, 34.8925], Ishibashiyama [139.1395, 35.2365] and the Fuji River
// [138.625, 35.135].
const P = {
  kyoto: [135.755, 35.005], miidera: [135.853, 35.013], byodoin: [135.808, 34.889], uji: [135.806, 34.893],
  // Kōmyōzan: the sources place it only on the road to Nara; drawn near Kizu, where that road meets the Kizu River
  komyozan: [135.82, 34.765],
  fukuhara: [135.165, 34.685],
  hiru: [138.93, 35.04], yamaki: [138.955, 35.06], ishibashiyama: [139.1395, 35.2365], manazuru: [139.16, 35.145],
  // Awa: the sources name the province alone; the marker stands on Awa's shore of the bay, by Kyonan
  awa: [139.84, 35.10],
  kamakura: [139.556, 35.326],
  kai: [138.57, 35.665], kiso: [137.69, 35.84], fujiW: [138.605, 35.14], fujiE: [138.65, 35.15],
  ashigara: [139.00, 35.32],
  narasaka: [135.825, 34.705], todaiji: [135.84, 34.689], kofukuji: [135.831, 34.683],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// The shore road of Settsu between the capital and Fukuhara, by Yamazaki, the Yodo and Nishinomiya
const SETTSU = [P.kyoto, [135.70, 34.93], [135.66, 34.88], [135.56, 34.81], [135.43, 34.75], [135.34, 34.745],
  [135.25, 34.72], P.fukuhara];

const pages = [
  { dir: '010-the-princes-call', id: 'the-princes-call',
    title: "The Prince's Call", date: 'Spring – summer 1180', when: '1180-05',
    bbox: [134.95, 34.55, 136.05, 35.15], battle: 'uji-1180',
    zones: ['taira-1179'],
    routes: ['mochihito-1180-flight', 'court-1180-to-fukuhara'],
    routeFiles: {
      // south from Mii-dera over the hills east of Kyoto by Yamashina and Daigo to the bridge of Uji, and on down the
      // road to Nara to Kōmyōzan, where it stops; the stations are Murdoch's and the Heike's, the road no source's
      'mochihito-1180-flight': route('mochihito-1180-flight',
        'Prince Mochihito flees from Mii-dera by Uji toward Nara, May – June 1180', 'minamoto',
        [P.miidera, [135.83, 34.99], [135.815, 34.95], [135.81, 34.92], P.uji, [135.80, 34.85], [135.80, 34.80],
          P.komyozan]),
      // only the two ends are given: the shore road of Settsu west from the capital
      'court-1180-to-fukuhara': route('court-1180-to-fukuhara',
        'Kiyomori moves the court from Kyoto to Fukuhara, summer 1180', 'court', SETTSU),
    },
    markers: {
      'heian-kyo-1180': { lnglat: P.kyoto, icon: 'landmark', color: 'taira', label: 'Kyoto',
        note: 'The plot is found out and the prince flees, May 1180' },
      'miidera-1180': { lnglat: P.miidera, icon: 'shield', color: 'monks', label: 'Mii-dera',
        note: 'Mochihito and Yorimasa take refuge here, May 1180' },
      'byodo-in-1180': { lnglat: P.byodoin, icon: 'landmark', color: 'taira', label: 'Byōdō-in',
        image: 'byodo-in-phoenix-hall',
        note: 'Yorimasa takes his own life here, May – June 1180' },
      'fukuhara-1180': { lnglat: P.fukuhara, icon: 'crown', color: 'taira', label: 'Fukuhara',
        note: 'Kiyomori moves the court here, summer 1180' },
    } },
  { dir: '020-ishibashiyama', id: 'ishibashiyama',
    title: 'Rising in Izu', date: 'September – autumn 1180', when: '1180-09',
    bbox: [138.75, 34.75, 140.45, 35.95], battle: 'ishibashiyama-1180',
    zones: ['taira-1179', 'kamakura-1180'],
    routes: ['yoritomo-1180-round-the-bay'],
    routeFiles: {
      // north from Hiru-ga-kojima by Mishima and over the Hakone hills to the coast at Yugawara and up to
      // Ishibashiyama; back down the coast to Cape Manazuru (the hiding in the hills is not drawn); by sea across
      // Sagami Bay, south of the Miura peninsula, to Awa; then up the east shore of the bay through Kazusa and
      // Shimōsa, west across the Sumida and down through Musashi to Kamakura. The stations are Murdoch's and
      // Brinkley's, the roads and the course at sea no source's.
      'yoritomo-1180-round-the-bay': route('yoritomo-1180-round-the-bay',
        'Minamoto no Yoritomo rises in Izu and marches round the bay to Kamakura, September – autumn 1180',
        'minamoto',
        [P.hiru, [138.94, 35.10], [138.97, 35.15], [139.04, 35.19], [139.09, 35.165], [139.12, 35.20],
          P.ishibashiyama, [139.135, 35.20], [139.14, 35.165], P.manazuru,
          [139.25, 35.10], [139.45, 35.06], [139.62, 35.07], [139.76, 35.095], P.awa,
          [139.87, 35.20], [139.90, 35.30], [139.95, 35.38], [140.10, 35.50], [140.16, 35.60], [139.99, 35.71],
          [139.92, 35.735], [139.80, 35.725], [139.72, 35.63], [139.68, 35.53], [139.60, 35.45], [139.56, 35.38],
          P.kamakura]),
    },
    markers: {
      'hiru-ga-kojima': { lnglat: P.hiru, icon: 'house', color: 'minamoto', label: 'Hiru-ga-kojima',
        image: 'hiru-ga-kojima-site',
        note: "Yoritomo's place of exile; the summons reaches him, 1180" },
      'yamaki-manor': { lnglat: P.yamaki, icon: 'flame', color: 'minamoto', label: 'Yamaki', rank: 1,
        note: "Hōjō Tokimasa burns the Taira deputy's manor, September 1180" },
      'cape-manazuru': { lnglat: P.manazuru, icon: 'ship', color: 'minamoto', label: 'Cape Manazuru',
        note: 'Yoritomo escapes by sea to Awa, September 1180' },
      'awa-boso-1180': { lnglat: P.awa, icon: 'flag', color: 'minamoto', label: 'Awa',
        note: 'Yoritomo lands and gathers the east, September 1180' },
      'kamakura-1180': { lnglat: P.kamakura, icon: 'castle', color: 'minamoto', label: 'Kamakura',
        note: 'Yoritomo makes his headquarters here, autumn 1180' },
    } },
  { dir: '030-the-fuji-river', id: 'the-fuji-river',
    title: 'The Fuji River', date: 'November 1180', when: '1180-11',
    bbox: [135.6, 34.6, 140.2, 36.9], battle: 'fujigawa-1180',
    zones: ['taira-1179', 'kamakura-1180', 'yoshinaka-1180'],
    routes: ['koremori-1180-east', 'takeda-1180-suruga', 'yoritomo-1180-ashigara', 'yoshinaka-1180-kozuke'],
    routeFiles: {
      // only the two ends are given: the Tōkaidō of the time east from the capital by Ōtsu, Ōmi and the Fuwa
      // barrier into Mino, through Owari by Atsuta, Mikawa, round the north of Lake Hamana, Tōtōmi and Suruga, to
      // the right bank of the Fuji
      'koremori-1180-east': route('koremori-1180-east',
        'Taira no Koremori marches east from Kyoto to the Fuji River, autumn 1180', 'taira',
        [P.kyoto, [135.87, 35.00], [135.96, 35.02], [136.26, 35.27], [136.47, 35.36], [136.62, 35.36],
          [136.91, 35.13], [137.16, 34.95], [137.39, 34.77], [137.48, 34.86], [137.62, 34.88], [137.73, 34.73],
          [138.01, 34.77], [138.20, 34.88], [138.38, 34.98], [138.52, 35.08], P.fujiW]),
      // down from the Kōfu basin along the valley of the Fuji by Minobu into Suruga, to the left bank; the
      // stations are Murdoch's, the road no source's
      'takeda-1180-suruga': route('takeda-1180-suruga',
        'The Takeda of Kai overrun Suruga and come to the Fuji River, autumn 1180', 'minamoto',
        [P.kai, [138.50, 35.55], [138.45, 35.40], [138.53, 35.27], [138.61, 35.22], [138.655, 35.18], P.fujiE]),
      // the coast road west from Kamakura by the Sagami River, over the Ashigara pass and down by Numazu to the left
      // bank; Murdoch gives the pass
      'yoritomo-1180-ashigara': route('yoritomo-1180-ashigara',
        'Minamoto no Yoritomo marches from Kamakura over the Ashigara pass to the Fuji River, November 1180',
        'minamoto',
        [P.kamakura, [139.49, 35.34], [139.36, 35.34], [139.18, 35.33], P.ashigara, [138.94, 35.29],
          [138.87, 35.17], [138.75, 35.16], P.fujiE], { offset: 4 }),
      // no source names where Yoshinaka met the governor: from Kiso up the valley to Shiojiri and Matsumoto, across
      // Shinano by Ueda and Saku to the Usui pass on the border of Kōzuke
      'yoshinaka-1180-kozuke': route('yoshinaka-1180-kozuke',
        'Minamoto no Yoshinaka rises in Shinano and pushes into Kōzuke, autumn 1180', 'yoshinaka',
        [P.kiso, [137.80, 35.98], [137.95, 36.11], [137.97, 36.24], [138.25, 36.40], [138.45, 36.28],
          [138.63, 36.35]]),
    },
    markers: {
      'kai-1180': { lnglat: P.kai, icon: 'flag', color: 'minamoto', label: 'Kai',
        note: 'The Takeda of Kai join the Minamoto, autumn 1180' },
      'kiso-1180': { lnglat: P.kiso, icon: 'flag', color: 'yoshinaka', label: 'Kiso',
        note: 'Yoshinaka rises against the Taira, 1180' },
    } },
  { dir: '040-nara-burns', id: 'nara-burns',
    title: 'Nara Burns', date: 'December 1180 – January 1181', when: '1180-12',
    bbox: [135.05, 34.5, 136.0, 35.1],
    zones: ['taira-1179', 'kamakura-1180', 'yoshinaka-1180'],
    routes: ['court-1180-to-kyoto', 'shigehira-1181-nara'],
    routeFiles: {
      // only the two ends are given: the shore road of Settsu east to the capital, the way the court went out
      'court-1180-to-kyoto': route('court-1180-to-kyoto',
        'The court goes back from Fukuhara to Kyoto, December 1180', 'court', [...SETTSU].reverse()),
      // south from the capital by Fushimi and Uji down the Nara road to the monks' lines at Narasaka and into Nara;
      // the Heike gives Narasaka, the road to it no source
      'shigehira-1181-nara': route('shigehira-1181-nara',
        'Taira no Shigehira marches on Nara and burns its temples, winter 1180–81', 'taira',
        [P.kyoto, [135.77, 34.93], [135.79, 34.88], [135.80, 34.80], [135.815, 34.74], P.narasaka, P.todaiji]),
    },
    markers: {
      'kyoto-return-1180': { lnglat: P.kyoto, icon: 'crown', color: 'taira', label: 'Kyoto',
        note: 'The court comes back from Fukuhara, December 1180' },
      'narasaka-1181': { lnglat: P.narasaka, icon: 'shield', color: 'taira', label: 'Narasaka',
        note: "The monks' lines fall to Shigehira, winter 1180–81" },
      'todai-ji-1181': { lnglat: P.todaiji, icon: 'flame', color: 'monks', label: 'Tōdai-ji', rank: 1,
        image: 'todai-ji-daibutsuden',
        note: 'The Great Buddha Hall burns, winter 1180–81' },
      'kofuku-ji-1181': { lnglat: P.kofukuji, icon: 'flame', color: 'monks', label: 'Kōfuku-ji',
        image: 'kofuku-ji-pagoda',
        note: 'The temple burns with Tōdai-ji, winter 1180–81' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync('content/genpei-war/.plan/020-the-call-to-arms/text.yaml', 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no text plan for ' + id);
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Call to Arms"\n');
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
console.log('section 020: wrote', pages.length, 'pages');
