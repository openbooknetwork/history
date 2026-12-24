// Writes the page files, routes and markers of section 020, sarikamish-and-the-straits. Run from the repo root:
//   node content/ww1-ottoman-1914-1918/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Title, dates, frame, zones and sources come from the plan, so a change of the plan needs a rerun and no edit.
// Every route is a reconstruction: the sources give the stations and no track, and the comment over each says what
// the line follows. Towns stand at the coordinates of their Wikipedia articles, villages at OpenStreetMap's.
import fs from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';

const STORY = 'content/ww1-ottoman-1914-1918';
const PLAN = `${STORY}/.plan/020-sarikamish-and-the-straits`;
const SEC = `${STORY}/pages/020-sarikamish-and-the-straits`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const read = name => load(fs.readFileSync(`${PLAN}/${name}.yaml`, 'utf8'));
const planPages = read('pages'), planMap = read('map'), planText = read('text').pages;

const P = {
  sarikamish: [42.573, 40.338], koprukoy: [41.871, 39.976], azap: [42.092, 40.070], id: [41.868, 40.347],
  oltu: [41.996, 40.546], bardiz: [42.348, 40.425], ardahan: [42.702, 41.111],
  kosor: [42.349, 40.650], allahuekber: [42.531, 40.568], beykoy: [42.578, 40.531],   // Kosor is Akşar today
  beersheba: [34.787, 31.252], elAuja: [34.437, 30.874], jifjafa: [33.153, 30.414], elArish: [33.803, 31.132],
  katia: [32.746, 30.954], qantara: [32.313, 30.856], nekhl: [33.750, 29.900], suez: [32.550, 29.967],
  // no gazetteer has Ibni: taken as the wells by Gebel Libni, on the way from El Auja to the gap between the ranges
  ibni: [33.84, 30.70],
  // the post on the canal south of Lake Timsah and north of Serapeum, set on the canal's line in OpenStreetMap
  tussum: [32.322, 30.522],
  seddElBahr: [26.188, 40.042], kephez: [26.393, 40.096], narrows: [26.392, 40.149],
  // the fort on the shore beside Orkanie [26.186, 39.993]: the article's point is the village of today, inland
  kumKale: [26.200, 40.003],
  erenKeuiBay: [26.300, 40.038],
  basra: [47.810, 30.515], shaiba: [47.633, 30.400], nasiriya: [46.258, 31.044], khamisiya: [46.488, 30.780],
  // the old quarter of Barjisiya in OpenStreetMap; Moberly has the wood past the ridge south-west of the camp
  barjisiya: [47.600, 30.360],
  nukhaila: [47.350, 30.572],   // the place of that name in OpenStreetMap, on the water north-west of Shaiba
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });
const marker = (lnglat, icon, color, label, note, extra = {}) => ({ lnglat, icon, color, label, note, ...extra });

const pages = {
  sarikamish: {
    dir: '010-sarikamish',
    // the three corps marched at the same time
    routes: [['ottoman-xi-corps-1914-azap', 'ottoman-ix-corps-1914-bardiz', 'ottoman-x-corps-1914-oltu']],
    files: {
      // up the main road from Köprüköy to the line through Azap that the corps reached on 25 December
      'ottoman-xi-corps-1914-azap': route('The Ottoman XI Corps attacks along the main road, December 1914', 'ottoman',
        [P.koprukoy, [41.97, 40.012], P.azap]),
      // east from the villages round Id to Bardız, then south-east over the Bardız pass
      'ottoman-ix-corps-1914-bardiz': route('The Ottoman IX Corps marches by Bardız to Sarikamish, 22–26 December 1914', 'ottoman',
        [P.id, [42.03, 40.365], [42.20, 40.395], P.bardiz, [42.45, 40.385], P.sarikamish]),
      // north to Oltu, north-east to Kosor, then over the ridge to Beyköy and south to the town
      'ottoman-x-corps-1914-oltu': route('The Ottoman X Corps marches by Oltu and over the mountains, 22–27 December 1914', 'ottoman',
        [P.id, [41.93, 40.45], P.oltu, [42.17, 40.605], P.kosor, [42.44, 40.625], P.allahuekber, P.beykoy,
          [42.61, 40.44], P.sarikamish]),
    },
    markers: {
      'sarikamish-winter-1915': marker(P.sarikamish, 'train-front', 'russia', 'Sarikamish',
        'Ottoman attacks fail, 26 to 29 December 1914', { rank: 0 }),
      'koprukoy-winter-1915': marker(P.koprukoy, 'shield', 'ottoman', 'Köprüköy',
        'The Ottoman XI Corps holds the front, December 1914'),
      'oltu-winter-1915': marker(P.oltu, 'flag', 'ottoman', 'Oltu',
        'The Ottoman X Corps takes the town, 23 December 1914'),
      'bardiz-winter-1915': marker(P.bardiz, 'flag', 'ottoman', 'Bardız',
        'The Ottoman IX Corps arrives, 24 December 1914'),
      'allahuekber-mountains-winter-1915': marker(P.allahuekber, 'mountain', 'ottoman', 'Allahuekber Mountains',
        'Two Ottoman divisions cross in snow, 25–26 December 1914'),
      'ardahan-winter-1915': marker(P.ardahan, 'flag', 'russia', 'Ardahan',
        'In Ottoman hands from December 1914 to early January 1915'),
    } },
  'the-raid-on-the-canal': {
    dir: '020-the-raid-on-the-canal',
    // the three columns crossed the desert at the same time
    routes: [['ottoman-canal-1915-right', 'ottoman-canal-1915-left', 'ottoman-canal-1915-centre']],
    files: {
      // along the coast behind the lagoon, by the wells of Bir el Abd and Katia
      'ottoman-canal-1915-right': route('The northern Ottoman column goes by El Arish to Qantara, January 1915', 'ottoman',
        [P.elArish, [33.55, 31.07], [33.30, 31.03], [33.012, 31.005], P.katia, [32.52, 30.89], [32.35, 30.857]]),
      // west over the plateau from Nekhl to the canal at Kubri, north of the town of Suez
      'ottoman-canal-1915-left': route('The southern Ottoman column goes by Nekhl towards Suez, January 1915', 'ottoman',
        [P.nekhl, [33.35, 29.96], [32.95, 30.03], [32.60, 30.055]]),
      // between the hills of Maghara and Yelleg to Jifjafa, and west to the east bank south of Tussum
      'ottoman-canal-1915-centre': route('The Ottoman main body crosses Sinai to the Suez Canal, January – February 1915', 'ottoman',
        [P.beersheba, [34.60, 31.04], P.elAuja, [34.15, 30.77], P.ibni, [33.45, 30.54], P.jifjafa, [32.78, 30.44], [32.36, 30.505]]),
    },
    markers: {
      'beersheba-february-1915': marker(P.beersheba, 'flag', 'ottoman', 'Beersheba',
        'The Ottoman main body starts from here, mid-January 1915'),
      'el-arish-february-1915': marker(P.elArish, 'flag', 'ottoman', 'El Arish',
        'The northern Ottoman column passes, January 1915'),
      'nekhl-february-1915': marker(P.nekhl, 'flag', 'ottoman', 'Nekhl',
        'The southern Ottoman column passes, January 1915'),
      'qantara-february-1915': marker(P.qantara, 'shield', 'britain', 'Qantara',
        'An Ottoman feint against the posts, 26–27 January 1915'),
      'tussum-february-1915': marker(P.tussum, 'shield', 'britain', 'Tussum',
        'Three Ottoman pontoons get across, 3 February 1915', { rank: 0 }),
      'suez-february-1915': marker(P.suez, 'shield', 'britain', 'Suez',
        'An Ottoman feint just north of here, late January 1915'),
    } },
  'the-fleet-at-the-dardanelles': {
    dir: '030-the-fleet-at-the-dardanelles',
    routes: ['allied-fleet-1915-narrows'],
    files: {
      // from the water off Tenedos into the straits between the two outer forts, and up the middle to the water off
      // Eren Keui, where Corbett has the first line of ships; short of Kephez
      'allied-fleet-1915-narrows': route('The Allied fleet sails from Tenedos into the straits, 18 March 1915', 'britain',
        [[26.09, 39.88], [26.11, 39.95], [26.145, 40.01], [26.195, 40.025], [26.25, 40.035], P.erenKeuiBay]),
    },
    markers: {
      'sedd-el-bahr-march-1915': marker(P.seddElBahr, 'castle', 'ottoman', 'Sedd el Bahr',
        'Allied ships silence the outer forts, 25 February 1915'),
      'kum-kale-march-1915': marker(P.kumKale, 'castle', 'ottoman', 'Kum Kale',
        'The first Allied shells fall near here, 19 February 1915'),
      'eren-keui-bay-march-1915': marker(P.erenKeuiBay, 'bomb', 'ottoman', 'Eren Keui Bay',
        'Twenty Ottoman mines lie here unseen, 18 March 1915', { rank: 0 }),
      'kephez-march-1915': marker(P.kephez, 'ban', 'ottoman', 'Kephez',
        'Allied minesweepers fail under fire, 13 March 1915'),
      'narrows-march-1915': marker(P.narrows, 'castle', 'ottoman', 'the Narrows',
        'Allied ships shell the forts here, 18 March 1915'),
    } },
  shaiba: {
    dir: '040-shaiba',
    routes: ['ottoman-shaiba-1915-attack', 'british-shaiba-1915-attack', 'ottoman-shaiba-1915-retreat'],
    files: {
      // round the south of the Hammar lake to Nukhaila, on to the wood, and at the camp from the west
      'ottoman-shaiba-1915-attack': route('The Ottoman force marches from Nasiriya to attack Shaiba, April 1915', 'ottoman',
        [P.nasiriya, [46.30, 30.93], [46.50, 30.80], [46.75, 30.70], [47.00, 30.675], [47.21, 30.627], P.nukhaila,
          [47.47, 30.47], P.barjisiya, [47.605, 30.385], P.shaiba]),
      // south-west by South mound, half-way to the Watch Tower of Zubair, then west to the trenches
      'british-shaiba-1915-attack': route('British and Indian troops march from Shaiba to Barjisiya wood, 14 April 1915', 'britain',
        [P.shaiba, [47.637, 30.373], P.barjisiya]),
      // back to Nukhaila and west by an inland way, clear of the water and the British boats
      'ottoman-shaiba-1915-retreat': route('The beaten Ottoman force flees by Nukhaila to Khamisiya, April 1915', 'ottoman',
        [P.barjisiya, [47.43, 30.45], P.nukhaila, [47.12, 30.57], [46.80, 30.62], P.khamisiya], { offset: 5 }),
    },
    markers: {
      'basra-april-1915': marker(P.basra, 'anchor', 'britain', 'Basra', 'British since November 1914'),
      'shaiba-april-1915': marker(P.shaiba, 'tent', 'britain', 'Shaiba',
        'The camp beats off the Ottoman attack, 12–13 April 1915', { rank: 0 }),
      'barjisiya-wood-april-1915': marker(P.barjisiya, 'trees', 'ottoman', 'Barjisiya wood',
        'The Ottoman trenches are stormed, 14 April 1915'),
      'nukhaila-april-1915': marker(P.nukhaila, 'tent', 'ottoman', 'Nukhaila',
        'The Ottoman force gathers here, spring 1915'),
      'nasiriya-april-1915': marker(P.nasiriya, 'flag', 'ottoman', 'Nasiriya',
        'The Ottoman base on the Euphrates, spring 1915'),
    } },
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n` +
  `  label: ${q(m.label)}\n  note: ${q(m.note)}\n` + (m.rank === undefined ? '' : `  rank: ${m.rank}\n`);

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Sarikamish and the Straits"\n');
for (const plan of planPages) {
  const p = pages[plan.id], map = planMap[plan.id], dir = path.join(SEC, p.dir), file = path.join(dir, 'page.yaml');
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  // A reviewer or the writer may change the sources in page.yaml: a rerun keeps the lines already there.
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  fs.writeFileSync(file, HEAD + `title: ${q(plan.title)}\ndate: ${q(plan.date)}\n` +
    `when: { from: ${plan.when}, to: ${plan.until} }\nbbox: ${list(map.bbox)}\nzones: ${list(map.zones)}\n` +
    `routes: ${list(p.routes)}\nmarkers: ${list(plan.markers)}\nbattle: ${plan.battles[0].id}\n` +
    (kept ? kept[0] : 'sources:\n' + planText[plan.id].sources.map(s => `  - ${q(s)}\n`).join('')));
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + plan.markers.map(id => yamlMarker(id, p.markers[id])).join(''));
  for (const [id, f] of Object.entries(p.files))
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
}
console.log('section 020: wrote', planPages.length, 'pages');
