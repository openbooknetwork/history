// Writes the page files, routes and markers of section 070, chaldiran. Run from the repo root:
//   node content/ottoman-bayezid-ii-selim-i/.plans/pages070.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-bayezid-ii-selim-i/.plan/070-chaldiran/{pages,map}.yaml. The stations of each
// route are the plan's; the line between them is drawn here, and the comment over each route says what it follows.
// The phase pages of Chaldiran (041 to 043) are the battle implementor's: this script leaves their numbers free.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ottoman-bayezid-ii-selim-i';
const SEC = `${STORY}/pages/070-chaldiran`;
const HEAD = `# Written by ${STORY}/.plans/pages070.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places, as the plan's markers give them; the rest are towns on the roads, today's, for the line alone.
const P = {
  istanbul: [28.98, 41.01], tokat: [36.55, 40.31], tabriz: [46.29, 38.08], diyarbakir: [40.24, 37.91],
  edirne: [26.56, 41.68], izmit: [29.92, 40.77], konya: [32.48, 37.87], kayseri: [35.49, 38.72],
  sivas: [37.02, 39.75], erzincan: [39.49, 39.75], eleskirt: [42.67, 39.80], khoy: [44.95, 38.55],
  chaldiran: [44.33, 39.07], karabakh: [47.00, 39.80], kars: [43.10, 40.60], bayburt: [40.23, 40.26],
  kigi: [40.35, 39.31], amasya: [35.83, 40.65], kemah: [39.03, 39.60], ardabil: [48.30, 38.25],
  // on the roads
  luleburgaz: [27.36, 41.40], corlu: [27.80, 41.16], uskudar: [29.02, 41.03], gebze: [29.43, 40.80],
  sapanca: [30.27, 40.69], geyve: [30.29, 40.51], bilecik: [29.98, 40.14], eskisehir: [30.52, 39.78],
  afyon: [30.54, 38.76], aksehir: [31.41, 38.36], ilgin: [31.91, 38.28], aksaray: [34.03, 38.37],
  nevsehir: [34.71, 38.62], sarkisla: [36.41, 39.35], zara: [37.75, 39.90], susehri: [38.09, 40.16],
  refahiye: [38.77, 39.90], tercan: [40.39, 39.78], askale: [40.69, 39.92], erzurum: [41.27, 39.90],
  pasinler: [41.67, 39.98], horasan: [42.17, 40.04], taslicay: [43.38, 39.63], diyadin: [43.67, 39.54],
  marand: [45.77, 38.43], jolfa: [45.63, 38.94], nakhchivan: [45.41, 39.21], sharur: [44.98, 39.55],
  igdir: [44.04, 39.92], kagizman: [43.13, 40.15], sarikamis: [42.59, 40.33], kelkit: [39.44, 40.13],
  siran: [39.12, 40.19], sebinkarahisar: [38.42, 40.29], koyulhisar: [37.83, 40.30], resadiye: [37.33, 40.39],
  turhal: [36.08, 40.39],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// erzincan-1514 and khoy-1514 are shared/markers.yaml's (written below), each shown on one page of this section; the
// next page that marks the same place has an id of its own (decisions.md, cloud ruling of 5 December 2026).
const erzincan1514 = { lnglat: P.erzincan, icon: 'tent', color: 'safavids', label: 'Erzincan',
  note: 'Selim camps and calls the shah to battle, July 1514' };
const khoy1514 = { lnglat: P.khoy, icon: 'tent', color: 'safavids', label: 'Khoy',
  note: "Shah Ismail's army gathers near Khoy, August 1514" };

const SHARED = { 'erzincan-1514': erzincan1514, 'khoy-1514': khoy1514 };
const DROPPED = new Set(['erzincan-1514-07', 'khoy-1514-08']);

const pages = [
  { dir: '010-against-the-shah', id: 'against-the-shah',
    title: 'Against the Shah', date: '1513 – March 1514', when: '1513-12',
    bbox: [28.4, 36.4, 48.6, 42.4],
    zones: ['ottomans-1503', 'safavids-1508', 'dulkadir-1481', 'mamluks-1481', 'georgia-1481', 'ramazan-1481', 'venice-1503'],
    routes: [], routeFiles: {},
    markers: {
      'istanbul-1514': { lnglat: P.istanbul, icon: 'scroll', color: 'ottomans', label: 'Istanbul',
        note: 'The mufti rules war on the shah a duty, 1513–1514' },
      'tokat-1512': { lnglat: P.tokat, icon: 'flag', color: 'ottomans', label: 'Tokat',
        note: 'Nur Ali Halife has the sermon read for the shah, 1512' },
      'tabriz-1513': { lnglat: P.tabriz, icon: 'crown', color: 'safavids', label: 'Tabriz',
        note: "Shah Ismail's capital, 1513" },
      // Amid, chief town of the province of Diyarbekir (map.yaml: a reconstruction)
      'diyarbekir-1514': { lnglat: P.diyarbakir, icon: 'castle', color: 'safavids', label: 'Diyarbakır',
        note: "Seat of the shah's governor Muhammad Khan Ustajlu, 1514" },
    } },
  { dir: '020-the-march-east', id: 'the-march-east',
    title: 'The March across Anatolia', date: '20 March – July 1514', when: '1514-03-20',
    bbox: [26.2, 36.8, 40.6, 42.2],
    zones: ['ottomans-1503', 'safavids-1508', 'dulkadir-1481', 'mamluks-1481', 'georgia-1481', 'ramazan-1481', 'venice-1503'],
    routes: ['selim-1514-east'],
    routeFiles: {
      // Edirne by the Thracian road to Istanbul, north round the lakes of Büyükçekmece and Küçükçekmece, over the Bosporus to Üsküdar and along the north shore of the gulf
      // to İzmit; up the Sakarya by Bilecik to Eskişehir, south by Afyon and Akşehir to Konya; by Aksaray to
      // Kayseri, up the Kızılırmak by Şarkışla to Sivas, and up the Kelkit and over to the Euphrates at Erzincan.
      // The stations are Emecen's, Varlık's and Hammer's; the roads none of theirs.
      'selim-1514-east': route('selim-1514-east', 'Selim I marches from Edirne to Erzincan, March – July 1514', 'ottomans',
        [P.edirne, P.luleburgaz, P.corlu, [28.50, 41.15], [28.68, 41.13], [28.82, 41.08], P.istanbul, P.uskudar, P.gebze, P.izmit, P.sapanca, P.geyve, P.bilecik,
          P.eskisehir, P.afyon, P.aksehir, P.ilgin, P.konya, P.aksaray, P.nevsehir, P.kayseri, P.sarkisla, P.sivas,
          P.zara, P.susehri, P.refahiye, P.erzincan]),
    },
    markers: {
      'edirne-1514': { lnglat: P.edirne, icon: 'flag', color: 'ottomans', label: 'Edirne',
        note: 'Selim sets out against the shah, 20 March 1514' },
      'izmit-1514': { lnglat: P.izmit, icon: 'mail', color: 'ottomans', label: 'İzmit',
        note: 'Selim declares war on the shah by letter, spring 1514' },
      'konya-1514': { lnglat: P.konya, icon: 'flag', color: 'ottomans', label: 'Konya',
        note: 'The army passes on its way east, spring 1514' },
      'kayseri-1514': { lnglat: P.kayseri, icon: 'flag', color: 'ottomans', label: 'Kayseri',
        note: 'A reserve is left between Kayseri and Sivas, July 1514' },
      'sivas-1514': { lnglat: P.sivas, icon: 'users', color: 'ottomans', label: 'Sivas',
        note: 'The army is counted, 2 July 1514' },
      'erzincan-1514': erzincan1514,
    } },
  { dir: '030-the-janissaries-protest', id: 'the-janissaries-protest',
    title: 'The Burnt Country', date: 'July – August 1514', when: '1514-07-24',
    bbox: [38.4, 37.8, 46.2, 41.4],
    zones: ['ottomans-1503', 'safavids-1508', 'dulkadir-1481', 'georgia-1481', 'mamluks-1481'],
    routes: ['selim-1514-chaldiran'],
    routeFiles: {
      // up the Euphrates by Tercan and Aşkale to Erzurum, down the Aras by Pasinler and Horasan, over to Eleşkirt,
      // east by Taşlıçay and Diyadin and down to the plain of Chaldiran (map.yaml: a reconstruction from the three
      // places)
      'selim-1514-chaldiran': route('selim-1514-chaldiran', 'Selim I marches from Erzincan by Eleşkirt to Chaldiran, July – August 1514', 'ottomans',
        [P.erzincan, P.tercan, P.askale, P.erzurum, P.pasinler, P.horasan, P.eleskirt, P.taslicay, P.diyadin,
          [44.00, 39.40], P.chaldiran]),
    },
    markers: {
      // Hammer places Hemdem Pasha's death at Erzincan (map.yaml); an id of this page's own, since erzincan-1514's
      // note tells 020's event
      'erzincan-1514-hemdem': { lnglat: P.erzincan, icon: 'skull', color: 'ottomans', label: 'Erzincan',
        note: 'Selim has Hemdem Pasha put to death, 24 July 1514' },
      'eleskirt': { lnglat: P.eleskirt, icon: 'megaphone', color: 'safavids', label: 'Eleşkirt',
        note: "The Janissaries protest at Selim's tent, 14 August 1514" },
      'khoy-1514': khoy1514,
      // the plain round today's Chaldoran, north-west of Khoy (map.yaml: a reconstruction)
      'chaldiran-plain': { lnglat: P.chaldiran, icon: 'map-pin', color: 'safavids', label: 'Chaldiran',
        note: 'The army presses on to the plain, August 1514' },
    } },
  { dir: '040-chaldiran', id: 'chaldiran',
    title: 'Chaldiran', date: '23 August 1514', when: '1514-08-23',
    bbox: [42.6, 38.2, 46.4, 40.2], battle: 'chaldiran-1514',
    zones: ['ottomans-1503', 'safavids-1508', 'georgia-1481'],
    routes: ['selim-1514-to-the-field', 'ismail-1514-to-the-field'],
    routeFiles: {
      // the last stretch of the march: Eleşkirt by Taşlıçay and Diyadin to the plain (a reconstruction)
      'selim-1514-to-the-field': route('selim-1514-to-the-field', 'Selim I comes from Eleşkirt to the plain of Chaldiran, August 1514', 'ottomans',
        [P.eleskirt, P.taslicay, P.diyadin, [44.00, 39.40], P.chaldiran]),
      // north-west from Khoy up to the plain (a reconstruction); nothing before Khoy is drawn
      'ismail-1514-to-the-field': route('ismail-1514-to-the-field', 'Shah Ismail comes from Khoy to the plain of Chaldiran, August 1514', 'safavids',
        [P.khoy, [44.80, 38.70], [44.55, 38.88], P.chaldiran]),
    },
    markers: {
      // the plain, as chaldiran-plain; the card stands on the same point
      'chaldiran': { lnglat: P.chaldiran, icon: 'map-pin', color: 'safavids', label: 'Chaldiran',
        image: 'chaldiran-plain-today',
        note: 'The two armies meet on the plain, 23 August 1514' },
      // an id of this page's own, since khoy-1514's note tells 030's event
      'khoy-1514-shah': { lnglat: P.khoy, icon: 'tent', color: 'safavids', label: 'Khoy',
        note: 'Shah Ismail comes up from Khoy to the plain, August 1514' },
    } },
  { dir: '050-a-week-in-tabriz', id: 'a-week-in-tabriz',
    title: 'A Week in Tabriz', date: 'September – November 1514', when: '1514-09-05',
    bbox: [34.6, 37.4, 48.6, 41.8],
    zones: ['ottomans-1503', 'safavids-1508', 'dulkadir-1481', 'mamluks-1481', 'georgia-1481', 'ramazan-1481'],
    routes: ['selim-1514-tabriz', 'selim-1514-return'],
    routeFiles: {
      // from the plain down by Khoy and Marand to Tabriz
      'selim-1514-tabriz': route('selim-1514-tabriz', 'Selim I marches from Chaldiran to Tabriz, early September 1514', 'ottomans',
        [P.chaldiran, [44.55, 38.88], P.khoy, [45.30, 38.50], P.marand, [46.00, 38.25], P.tabriz]),
      // back by Marand, north to the Aras at Jolfa and up it by Nakhchivan, Sharur and Iğdır to Kağızman and
      // Kars; by Sarıkamış and Horasan to Erzurum, over the Kop to Bayburt, and west by Kelkit, Şebinkarahisar and
      // the Kelkit valley to Tokat and Amasya (map.yaml: a reconstruction; no leg towards Karabakh is drawn)
      'selim-1514-return': route('selim-1514-return', 'Selim I goes back from Tabriz by Kars and Bayburt to Amasya, September – November 1514', 'ottomans',
        [P.tabriz, [46.00, 38.25], P.marand, P.jolfa, P.nakhchivan, P.sharur, P.igdir, P.kagizman, P.kars,
          P.sarikamis, P.horasan, P.pasinler, P.erzurum, [40.60, 40.05], P.bayburt, P.kelkit, P.siran,
          P.sebinkarahisar, P.koyulhisar, P.resadiye, P.tokat, P.turhal, P.amasya], { offset: 5 }),
    },
    markers: {
      'tabriz-1514': { lnglat: P.tabriz, icon: 'crown', color: 'safavids', label: 'Tabriz',
        image: 'tabriz-blue-mosque',
        note: "Selim enters the shah's capital, September 1514" },
      // in the Karabakh lowland between the Kura and the Aras (map.yaml: a reconstruction)
      'karabakh': { lnglat: P.karabakh, icon: 'snowflake', color: 'safavids', label: 'Karabakh',
        note: 'Selim means to winter here, autumn 1514' },
      'kars': { lnglat: P.kars, icon: 'flag', color: 'safavids', label: 'Kars',
        note: 'The army turns home by Kars, autumn 1514' },
      // Bayburt and Kiğı give themselves up to Selim, so the markers take his colour
      'bayburt-1514': { lnglat: P.bayburt, icon: 'key', color: 'ottomans', label: 'Bayburt',
        note: 'The fortress gives itself up, autumn 1514' },
      'kigi-1514': { lnglat: P.kigi, icon: 'key', color: 'ottomans', label: 'Kiğı',
        note: 'The fortress gives itself up, autumn 1514' },
      'amasya-1514': { lnglat: P.amasya, icon: 'tent', color: 'ottomans', label: 'Amasya',
        note: "Selim's winter quarters, from mid-November 1514" },
    } },
  { dir: '060-kemah', id: 'kemah',
    title: 'Kemah', date: 'Winter 1514 – May 1515', when: '1515-02-22',
    bbox: [34.6, 37.0, 49.0, 41.6],
    zones: ['ottomans-1515', 'safavids-1515', 'dulkadir-1481', 'mamluks-1481', 'georgia-1481', 'ramazan-1481'],
    routes: ['biyikli-1515-kemah', 'selim-1515-kemah'],
    routeFiles: {
      // down the Euphrates (Karasu) from Erzincan to Kemah
      'biyikli-1515-kemah': route('biyikli-1515-kemah', 'Bıyıklı Mehmed Pasha marches from Erzincan on Kemah, winter 1515', 'ottomans',
        [P.erzincan, [39.30, 39.70], [39.15, 39.64], P.kemah]),
      // Amasya by Turhal to Tokat, up the Kelkit valley by Reşadiye, Koyulhisar and Suşehri, and over by Refahiye
      // down to Kemah; Emecen gives the two ends
      'selim-1515-kemah': route('selim-1515-kemah', 'Selim I marches from Amasya on Kemah, April – May 1515', 'ottomans',
        [P.amasya, P.turhal, P.tokat, P.resadiye, P.koyulhisar, P.susehri, P.refahiye, [38.95, 39.75], P.kemah]),
    },
    markers: {
      'amasya-1515': { lnglat: P.amasya, icon: 'flame', color: 'ottomans', label: 'Amasya',
        note: 'The Janissaries riot in winter quarters, 22 February 1515' },
      'erzincan-1515': { lnglat: P.erzincan, icon: 'flag', color: 'ottomans', label: 'Erzincan',
        note: 'Bıyıklı Mehmed Pasha sets out for Kemah, winter 1515' },
      'kemah': { lnglat: P.kemah, icon: 'castle', color: 'ottomans', label: 'Kemah', rank: 1,
        image: 'kemah-castle',
        note: 'The Safavid fortress is stormed, 19 May 1515' },
      'ardabil-1515': { lnglat: P.ardabil, icon: 'flag', color: 'safavids', label: 'Ardabil',
        note: 'Shah Ismail draws back, spring 1515' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/070-chaldiran/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no plan text for ' + id);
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Chaldiran"\n');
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
    HEAD + Object.entries(p.markers).filter(([id]) => !(id in SHARED)).map(([id, m]) => yamlMarker(id, m)).join(''));
  const files = Object.entries(p.routeFiles);
  if (files.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of files) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
// shared/markers.yaml holds the markers of other sections too: only the blocks of this section's ids are written,
// each opened by a comment naming this script, and every other line is kept.
const sharedFile = `${STORY}/shared/markers.yaml`;
const lines = fs.existsSync(sharedFile) ? fs.readFileSync(sharedFile, 'utf8').split('\n') : [];
const keep = [];
for (let i = 0; i < lines.length; i++) {
  const key = (lines[i].match(/^([a-z0-9][a-z0-9-]*):\s*$/) || [])[1];
  if (key && (key in SHARED || DROPPED.has(key))) {
    if (keep.length && keep[keep.length - 1] === HEAD.trim()) keep.pop();
    while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) i++;
    continue;
  }
  keep.push(lines[i]);
}
while (keep.length && keep[keep.length - 1] === '') keep.pop();
const body = (keep.length ? keep.join('\n') + '\n' : '') +
  // The comment goes inside each block, under its id: a comment above an id belongs, to pages090.mjs's merge, to
  // the entry before it, and is lost when that entry is written again.
  Object.entries(SHARED).map(([id, m]) => yamlMarker(id, m).replace('\n', '\n  ' + HEAD.trim() + '\n')).join('');
fs.writeFileSync(sharedFile, body);
console.log('section 070: wrote', pages.length, 'pages');
