// Writes the page files, routes and markers of section 060, the-last-borders. Run from the repo root:
//   node content/ww1-peace-1918-1923/.plans/pages060.mjs
// Change a page here and run it again, never by hand. Titles, dates, frames, zones, labels, notes, images and sources
// are read from the plan, .plan/060-the-last-borders/, the zones added by rule from .plan/zone-patches.yaml, and each
// zone's stage from .plan/stages.yaml: this script holds the places and the lines alone.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-peace-1918-1923';
const NAME = '060-the-last-borders';
const SEC = `${STORY}/pages/${NAME}`;
const HEAD = `# Written by ${STORY}/.plans/pages060.mjs. Change it there and run it again.\n`;
const load = file => yaml.load(fs.readFileSync(file, 'utf8'), { schema: yaml.JSON_SCHEMA });
const loadIf = file => (fs.existsSync(file) ? load(file) : null) ?? {};
const q = s => JSON.stringify(s);

const plan = f => load(`${STORY}/.plan/${NAME}/${f}.yaml`);
const pages = plan('pages'), map = plan('map'), battles = plan('battles'), text = plan('text').pages;
const patches = loadIf(`${STORY}/.plan/zone-patches.yaml`);
const stages = loadIf(`${STORY}/.plan/stages.yaml`);
const stageOf = (zone, page) =>
  Object.keys(stages).find(id => stages[id].zone === zone && stages[id].pages.includes(page)) ?? zone;
const zonesOf = page =>
  [...new Set([...map[page].zones, ...(patches[page]?.zones ?? [])])].map(zone => stageOf(zone, page));

// The coordinates of each place's Wikipedia article, where no comment says another source.
const P = {
  grodno: [23.833, 53.667], suwalki: [22.929, 54.099], sejny: [23.367, 54.117], kapciamiestis: [23.658, 54.0],
  druskininkai: [23.967, 54.017], radun: [24.996, 54.048], lida: [25.296, 53.896], pinsk: [26.103, 52.115],
  niemen: [24.362, 53.442],              // on Natural Earth's line of the river, some 40 km upstream of Grodno
  kars: [43.096, 40.608], sarikamish: [42.573, 40.338], alexandropol: [43.848, 40.789], yerevan: [44.513, 40.178],
  igdir: [44.044, 39.921], ardahan: [42.702, 41.111],
  vilna: [25.28, 54.687], voranava: [25.317, 54.15], bieniakonie: [25.354, 54.248], jasiunai: [25.311, 54.439],
  kaunas: [23.886, 54.897], giedraiciai: [25.258, 55.078],
  klagenfurt: [14.3, 46.617],
  carinthia: [14.55, 46.54],             // the middle of the southern zone, south-east of Klagenfurt
  rapallo: [9.235, 44.36] /* 1 km inland: the article's point is off the drawn coast */, fiume: [14.441, 45.327], istria: [13.904, 45.261], gorizia: [13.617, 45.933],
  zara: [15.24, 44.12],                  // 1 km inland of the article's point, inside the drawn enclave
  dalmatia: [16.5, 43.62],               // the middle of the coast, just inland of Split
  riga: [24.106, 56.949], minsk: [27.559, 53.901],
  belarus: [25.6, 53.45],                // the middle of the Polish half, between Grodno and Minsk
  volhynia: [24.9, 50.9],                // the west of the land, by Lutsk
  galicia: [25.2, 49.45],                // east of Lwów, by Berezhany
  inonu: [30.144, 39.813], metristepe: [30.177, 39.928], bozuyuk: [30.037, 39.908], bursa: [29.062, 40.197],
  inegol: [29.51, 40.081], pazaryeri: [29.9, 40.0], usak: [29.404, 38.678], afyonkarahisar: [30.539, 38.758],
  annaberg: [18.168, 50.456], krappitz: [17.967, 50.467], kattowitz: [19.022, 50.263],
  oder: [18.192, 50.318],                // on Natural Earth's line of the river, south of Krappitz
};

const ROUTES = {
  // Balkelis has the force take Kapčiamiestis and Druskininkai, and Wikipedia has it come by Sejny and reach Radun
  // before Lida. The start in the region of Suwałki is taken at the town
  'polish-north-1920-lida': ['The Polish northern force goes round by Druskininkai to Lida, 22 – 28 September 1920',
    [P.suwalki, P.sejny, P.kapciamiestis, P.druskininkai, [24.45, 54.06], P.radun, P.lida]],
  // the sources give the three towns and no road: from town to town
  'turkish-east-1920-alexandropol': ['The army of the Ankara government goes by Sarikamish and Kars to Alexandropol, '
    + 'September – November 1920', [P.sarikamish, P.kars, P.alexandropol]],
  // Balkelis has the railway from Lida by Voronovo: it runs on by Bieniakonie and Jašiūnai
  'zeligowski-1920-vilna': ["Żeligowski's troops march on Vilna, 8 – 9 October 1920",
    [P.lida, P.voranava, P.bieniakonie, P.jasiunai, P.vilna]],
  // by İnegöl and Pazarcık (Pazaryeri), the line Sofuoğlu and Bilgin give for the advance of January and the way back
  'greek-north-1921-inonu': ['The northern Greek force goes from Bursa by Bozüyük to Metristepe, March 1921',
    [P.bursa, P.inegol, P.pazaryeri, P.bozuyuk, P.metristepe]],
  // the source gives the start and the town taken: from town to town
  'greek-south-1921-afyonkarahisar': ['The southern Greek force goes from Uşak to Afyonkarahisar, March 1921',
    [P.usak, P.afyonkarahisar]],
  // over the Oder at Krappitz and east to the hill
  'german-1921-annaberg': ['German troops cross the Oder at Krappitz and storm the Annaberg, 21 May 1921',
    [P.krappitz, [18.03, 50.475], [18.1, 50.47], P.annaberg]],
};
// Routes that set out on one day, which the engine draws at once and gives no numbers.
const TOGETHER = { 'the-second-inonu': true };

// place, icon, and the family map.yaml gives the marker
const MARKERS = {
  grodno: [P.grodno, 'castle', 'poland'], 'suwalki-september-1920': [P.suwalki, 'flag', 'lithuania'],
  druskininkai: [P.druskininkai, 'flag', 'poland'], 'lida-september-1920': [P.lida, 'flag', 'poland'],
  pinsk: [P.pinsk, 'flag', 'poland'], 'niemen-river': [P.niemen, 'waves', 'soviet'],
  'kars-town': [P.kars, 'castle', 'turkey'], sarikamis: [P.sarikamish, 'flag', 'turkey'],
  alexandropol: [P.alexandropol, 'scroll', 'turkey'], yerevan: [P.yerevan, 'landmark', 'soviet'],
  igdir: [P.igdir, 'flag', 'turkey'], ardahan: [P.ardahan, 'flag', 'turkey'],
  'vilna-october-1920': [P.vilna, 'flag', 'central-lithuania'], suwalki: [P.suwalki, 'scroll', 'poland'],
  kaunas: [P.kaunas, 'scroll', 'lithuania'], giedraiciai: [P.giedraiciai, 'shield', 'lithuania'],
  'klagenfurt-1920': [P.klagenfurt, 'landmark', 'austria'], 'southern-carinthia': [P.carinthia, 'vote', 'austria'],
  rapallo: [P.rapallo, 'scroll', 'italy'], fiume: [P.fiume, 'anchor', 'undecided'],
  istria: [P.istria, 'flag', 'italy'], gorizia: [P.gorizia, 'flag', 'italy'], zara: [P.zara, 'flag', 'italy'],
  dalmatia: [P.dalmatia, 'flag', 'yugoslavia'],
  'riga-march-1921': [P.riga, 'scroll', 'latvia'], 'minsk-march-1921': [P.minsk, 'landmark', 'soviet'],
  'western-belarus': [P.belarus, 'flag', 'poland'], volhynia: [P.volhynia, 'flag', 'poland'],
  'eastern-galicia': [P.galicia, 'flag', 'poland'],
  'inonu-town': [P.inonu, 'shield', 'turkey'], metristepe: [P.metristepe, 'mountain', 'turkey'],
  bozuyuk: [P.bozuyuk, 'flame', 'greece'], bursa: [P.bursa, 'flag', 'greece'], usak: [P.usak, 'flag', 'greece'],
  'afyonkarahisar-march-1921': [P.afyonkarahisar, 'castle', 'turkey'],
  'annaberg-hill': [P.annaberg, 'mountain', 'germany'], 'oder-river': [P.oder, 'waves', 'germany'],
  krappitz: [P.krappitz, 'flag', 'germany'], kattowitz: [P.kattowitz, 'factory', 'poland'],
};

const imageOf = (page, marker) => (text[page].images ?? []).find(i => i.on === `marker ${marker}`)?.name;

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Last Borders"\n');
pages.forEach((page, i) => {
  const m = map[page.id], drawn = m.routes ?? [];
  const dir = path.join(SEC, `${String((i + 1) * 10).padStart(3, '0')}-${page.id}`);
  fs.mkdirSync(dir, { recursive: true });
  const routes = drawn.map(r => r.id).join(', ');
  const when = page.until ? `{ from: ${page.when}, to: ${page.until} }` : page.when;
  let y = HEAD + `title: ${q(page.title)}\ndate: ${q(page.date)}\nwhen: ${when}\nbbox: [${m.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(page.id).join(', ')}]\n` +
    `routes: [${TOGETHER[page.id] ? `[${routes}]` : routes}]\nmarkers: [${page.markers.join(', ')}]\n`;
  const battle = battles.find(b => b.page === page.id);
  if (battle) y += `battle: ${battle.id}\n`;
  // The writer or a reviewer may change the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text[page.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);

  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + page.markers.map(id => {
    const [lnglat, icon, color] = MARKERS[id], p = m.markers[id], image = imageOf(page.id, id);
    return `${id}:\n  lnglat: [${lnglat.join(', ')}]\n  icon: ${icon}\n  color: ${color}\n` +
      (image ? `  image: ${image}\n` : '') + `  label: ${q(p.name)}\n  note: ${q(p.note)}\n` +
      (p.rank ? `  rank: ${p.rank}\n` : '');
  }).join(''));

  if (drawn.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const r of drawn) {
    const [name, coordinates] = ROUTES[r.id];
    fs.writeFileSync(path.join(dir, 'routes', `${r.id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id: r.id, name, style: 'solid', arrows: true, color: r.family },
      geometry: { type: 'LineString', coordinates } }) + '\n');
  }
});
console.log('section 060: wrote', pages.length, 'pages');
