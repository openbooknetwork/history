// Writes the page files, routes and markers of section 010, the-empire-enters-the-war. Run from the repo root:
//   node content/ww1-ottoman-1914-1918/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-ottoman-1914-1918/.plan/010-the-empire-enters-the-war/{pages,map,text}.yaml. Every
// route is a reconstruction: the sources give the stations, and the comment over each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-ottoman-1914-1918';
const NAME = '010-the-empire-enters-the-war';
const SEC = `${STORY}/pages/${NAME}`;
const HEAD = '# Written by content/ww1-ottoman-1914-1918/.plans/pages010.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their Wikipedia articles, but for these. Novorossiysk and Azap have none there and
// take the zone generator's points (zones.mjs, P). Zivin and Badicivan are Süngütaşı and Esendere of today, by
// Wikidata. The Dardanelles stand at the entrance off Cape Helles, where the ships were let in. Sahil is the plan's
// point and its battle card's. Sanniya is measured along the Shatt al-Arab as Natural Earth draws it, on the Ottoman
// bank: about two and a half miles above the point of the river beside Abadan, [48.271, 30.324] (Moberly), and about
// ten miles below the mouth of the Karun (Corbett). Saihan is four miles west of it, on the edge of the date
// plantations, which run one or two miles deep along the river (Moberly).
const P = {
  messina: [15.554, 38.194], matapan: [22.483, 36.389], donoussa: [25.814, 37.108], dardanelles: [26.17, 40.03],
  constantinople: [28.955, 41.014],
  sevastopol: [33.523, 44.605], odessa: [30.733, 46.484], feodosia: [35.379, 45.034], novorossiysk: [37.8, 44.73],
  sarikamish: [42.573, 40.338], karaurgan: [42.277, 40.244], zivin: [42.243, 40.214], azap: [42.08, 40.07],
  koprukoy: [41.871, 39.976], badicivan: [41.82, 40.012], hasankale: [41.676, 39.98], erzurum: [41.277, 39.909],
  fao: [48.472, 29.976], abadan: [48.283, 30.347], sanniya: [48.232, 30.319], saihan: [48.165, 30.322],
  sahil: [48.165, 30.39], basra: [47.81, 30.515], qurna: [47.431, 31.016],
};

// The Bosporus from the city to the Black Sea, the start of all four raids. Each raid ends in the water before its
// port, and not on the marker in the town.
const BOSPORUS = [[29.003, 41.013], [29, 41.034], [29.02, 41.043], [29.04, 41.058], [29.055, 41.08], [29.066, 41.105],
  [29.079, 41.132], [29.076, 41.144], [29.058, 41.155], [29.077, 41.172], [29.096, 41.191], [29.113, 41.211],
  [29.13, 41.235], [29.16, 41.28]];
// The Shatt al-Arab as Natural Earth draws it, from Fao up to the last bend below Sanniya, and from Basra up to Qurna.
const SHATT_LOW = [[48.457, 29.995], [48.442, 30.034], [48.421, 30.086], [48.395, 30.115], [48.381, 30.146],
  [48.391, 30.165], [48.41, 30.192], [48.396, 30.221], [48.358, 30.252], [48.326, 30.284], [48.296, 30.32],
  [48.271, 30.324]];
const SHATT_HIGH = [[47.83, 30.542], [47.801, 30.56], [47.762, 30.576], [47.75, 30.607], [47.747, 30.691],
  [47.737, 30.732], [47.713, 30.752], [47.65, 30.768], [47.62, 30.785], [47.537, 30.872], [47.478, 30.952],
  [47.462, 30.992]];

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-goeben-and-breslau', id: 'goeben-and-breslau',
    title: 'Goeben and Breslau', date: '10 – 16 August 1914', when: '1914-08-10',
    bbox: [14.0, 35.5, 30.5, 42.0],
    zones: ['ottoman-1914', 'greece-1914', 'italy-1914', 'britain-1914', 'egypt-1914', 'russia-1914', 'other-states-1914'],
    routes: ['souchon-1914-08-constantinople'],
    routeFiles: {
      // south through the strait and along Calabria towards the Adriatic, the turn south of Cape Rizzuto (Corbett),
      // past Cape Matapan and through the channel north of Kythera, south and east of the Cyclades to Donoussa, then
      // north between Chios and Skyros to the straits; only the stations and the two channels are Corbett's
      'souchon-1914-08-constantinople': route('Goeben and Breslau sail from Messina to Constantinople, August 1914', 'germany',
        [P.messina, [15.6, 38.15], [15.56, 37.98], [15.6, 37.82], [16.1, 37.72], [16.7, 38.0], [17.2, 38.35],
          [17.7, 38.2], [19.5, 37.4], [21.0, 36.7], [21.9, 36.36], [22.48, 36.32], [22.75, 36.38], [22.97, 36.43],
          [23.15, 36.38], [23.4, 36.42], [24.6, 36.48], [25.2, 36.55], [25.6, 36.58], [26.2, 36.7], [26.18, 36.95],
          P.donoussa, [25.75, 37.115], [25.72, 37.25], [25.7, 37.45], [25.55, 37.8], [25.35, 38.4], [25.4, 38.9], [25.55, 39.3],
          [25.75, 39.7], [25.88, 39.93], P.dardanelles, [26.28, 40.07], [26.35, 40.11], [26.385, 40.15], [26.36, 40.19],
          [26.45, 40.23], [26.6, 40.33], [26.72, 40.42], [27.1, 40.55], [27.6, 40.75], [28.4, 40.88], [28.9, 40.97],
          P.constantinople]),
    },
    markers: {
      messina: { lnglat: P.messina, icon: 'anchor', color: 'italy', label: 'Messina',
        note: 'The ships coal here and leave on 6 August 1914' },
      'cape-matapan': { lnglat: P.matapan, icon: 'waves', color: 'greece', label: 'Cape Matapan',
        note: 'Gloucester turns back, 7 August 1914' },
      donoussa: { lnglat: P.donoussa, icon: 'anchor', color: 'greece', label: 'Donoussa',
        note: 'Coal from a collier, until dawn on 10 August 1914' },
      dardanelles: { lnglat: P.dardanelles, icon: 'ship', color: 'ottoman', label: 'Dardanelles', rank: 2,
        note: 'The ships are let in, evening of 10 August 1914' },
      'constantinople-august-1914': { lnglat: P.constantinople, icon: 'landmark', color: 'ottoman', label: 'Constantinople',
        rank: 2, note: 'The ships join the Ottoman navy, 16 August 1914' },
    } },
  { dir: '020-the-black-sea-raid', id: 'the-black-sea-raid',
    title: 'The Black Sea Raid', date: '29 October – 5 November 1914', when: '1914-10-29',
    bbox: [27.0, 40.3, 40.0, 47.0],
    zones: ['ottoman-1914', 'russia-1914', 'greece-1914', 'italy-1914', 'britain-1914', 'other-states-1914'],
    // the ships were at sea together: one leg
    routes: [['raid-1914-10-odessa', 'raid-1914-10-sevastopol', 'raid-1914-10-feodosia', 'raid-1914-10-novorossiysk']],
    routeFiles: {
      // no source gives the course: the direct sea way, clear of the Danube delta
      'raid-1914-10-odessa': route('Ottoman destroyers sail to Odessa, 27–29 October 1914', 'ottoman',
        [...BOSPORUS, [29.5, 42.3], [30.3, 44.0], [30.95, 45.6], [30.93, 46.3], [30.83, 46.48], [30.767, 46.506]]),
      // about 100 miles east along the coast first (Corbett), then the direct sea way
      'raid-1914-10-sevastopol': route('Goeben sails to Sevastopol, 27–29 October 1914', 'ottoman',
        [...BOSPORUS, [29.6, 41.42], [30.4, 41.5], [31.05, 41.58], [31.4, 41.8], [33.2, 44.4], [33.32, 44.6], [33.45, 44.63], [33.505, 44.626]]),
      // no source gives the course: the direct sea way, round the south of the Crimea
      'raid-1914-10-feodosia': route('Hamidiye sails to Feodosia, 27–29 October 1914', 'ottoman',
        [...BOSPORUS, [29.7, 41.7], [33.6, 43.9], [34.6, 44.4], [35.2, 44.65], [35.5, 44.98], [35.45, 45.035], [35.403, 45.038]]),
      // the direct sea way: Corbett takes Breslau by Feodosia first and Wikipedia does not, so the line makes no stop
      'raid-1914-10-novorossiysk': route('Breslau sails to Novorossiysk, 27–29 October 1914', 'ottoman',
        [...BOSPORUS, [29.8, 41.6], [34.0, 43.2], [37.3, 44.4], [37.85, 44.57], [37.875, 44.64], [37.84, 44.68], [37.797, 44.716]]),
    },
    markers: {
      'constantinople-october-1914': { lnglat: P.constantinople, icon: 'landmark', color: 'ottoman', label: 'Constantinople',
        note: 'The fleet sails for the Black Sea, 27 October 1914' },
      sevastopol: { lnglat: P.sevastopol, icon: 'anchor', color: 'russia', label: 'Sevastopol',
        note: 'Goeben shells the port, 29 October 1914' },
      odessa: { lnglat: P.odessa, icon: 'ship', color: 'russia', label: 'Odessa',
        note: 'Destroyers sink a gunboat, 29 October 1914' },
      feodosia: { lnglat: P.feodosia, icon: 'house', color: 'russia', label: 'Feodosia',
        note: 'Hamidiye shells the town, 29 October 1914' },
      novorossiysk: { lnglat: P.novorossiysk, icon: 'flame', color: 'russia', label: 'Novorossiysk',
        image: 'novorossiysk-raid-1914', note: 'Breslau burns the oil tanks, 29 October 1914' },
    } },
  { dir: '030-the-bergmann-offensive', id: 'the-bergmann-offensive',
    title: 'The Bergmann Offensive', date: '2 – 21 November 1914', when: '1914-11-02',
    bbox: [41.1, 39.6, 42.8, 40.6], battle: 'bergmann-1914',
    // the stage of the Ottoman zone that shared/zones.yaml makes for this page: the base zone is cut by every land held
    zones: ['ottoman-nov-1914', 'russia-1914', 'russia-occupied-1914-11'],
    routes: ['bergmann-1914-11-advance', 'turkestan-corps-1914-11', 'third-army-1914-11-counterattack'],
    routeFiles: {
      // the road to Erzurum by Karaurgan, then north of the Aras; Korsun's three columns drawn as one
      'bergmann-1914-11-advance': route("Georgy Bergmann's Russian corps marches from Sarikamish past Köprüköy, November 1914", 'russia',
        [P.sarikamish, [42.47, 40.3], [42.36, 40.27], P.karaurgan, P.zivin, [42.17, 40.13], P.azap, [41.97, 40.02],
          P.koprukoy, P.badicivan]),
      // the same road as far as Zivin, set beside the first line
      'turkestan-corps-1914-11': route('The II Turkestan Corps comes up by Sarikamish and Karaurgan to Zivin, November 1914', 'russia',
        [P.sarikamish, [42.47, 40.3], [42.36, 40.27], P.karaurgan, P.zivin], { offset: 5 }),
      // the main thrust of a wide front, up the valley; the wing that reached Zivin is not drawn
      'third-army-1914-11-counterattack': route('The Ottoman Third Army counterattacks by Köprüköy to Azap, 11–18 November 1914', 'ottoman',
        [P.hasankale, P.koprukoy, [41.97, 40.02], P.azap], { offset: 5 }),
    },
    markers: {
      sarikamish: { lnglat: P.sarikamish, icon: 'train-front', color: 'russia', label: 'Sarikamish',
        note: 'The Russian railhead, and the start of the attack' },
      koprukoy: { lnglat: P.koprukoy, icon: 'flag', color: 'ottoman', label: 'Köprüköy', rank: 2, image: 'koprukoy-bridge',
        note: 'Lost on 6 to 7 November 1914, won back from the 11th' },
      azap: { lnglat: P.azap, icon: 'shield', color: 'ottoman', label: 'Azap',
        note: 'The second fight, 14 to 18 November 1914' },
      hasankale: { lnglat: P.hasankale, icon: 'tent', color: 'ottoman', label: 'Hasankale',
        note: 'The Ottoman flight is stopped near here, 7 November 1914' },
      erzurum: { lnglat: P.erzurum, icon: 'castle', color: 'ottoman', label: 'Erzurum',
        note: 'The fortress the Russians march towards' },
    } },
  { dir: '040-fao-and-basra', id: 'fao-and-basra',
    title: 'Fao and Basra', date: '6 November – 9 December 1914', when: '1914-11-06',
    bbox: [47.1, 29.7, 48.9, 31.2], battle: 'basra-1914',
    // the stage of the Ottoman zone made for this page, as on the page before
    zones: ['ottoman-basra-1914', 'persia-1914', 'britain-iraq-1914', 'other-states-1914'],
    routes: ['force-d-1914-11-basra', 'force-d-1914-12-qurna'],
    routeFiles: {
      // up the Shatt al-Arab past Abadan to the camp at Sanniya, then by land south of the date plantations by Saihan
      // and Sahil (Moberly), and along the Ottoman bank to Basra
      'force-d-1914-11-basra': route('Indian Expeditionary Force D goes up the Shatt al-Arab from Fao to Basra, November 1914', 'britain',
        [P.fao, ...SHATT_LOW, P.sanniya, P.saihan, P.sahil, [48.09, 30.42], [47.95, 30.43], [47.86, 30.47], P.basra]),
      // the way is the river
      'force-d-1914-12-qurna': route('Indian Expeditionary Force D goes up the river from Basra to Qurna, December 1914', 'britain',
        [P.basra, ...SHATT_HIGH, P.qurna]),
    },
    markers: {
      fao: { lnglat: P.fao, icon: 'anchor', color: 'ottoman', label: 'Fao',
        note: 'The first troops land, 6 November 1914' },
      abadan: { lnglat: P.abadan, icon: 'factory', color: 'persia', label: 'Abadan', rank: 2,
        note: 'The oil works the force is sent to guard' },
      saihan: { lnglat: P.saihan, icon: 'swords', color: 'ottoman', label: 'Saihan',
        note: 'Delamain beats an Ottoman force, 15 November 1914' },
      sahil: { lnglat: P.sahil, icon: 'shield', color: 'ottoman', label: 'Sahil',
        note: 'The main Ottoman position falls, 17 November 1914' },
      basra: { lnglat: P.basra, icon: 'landmark', color: 'ottoman', label: 'Basra', rank: 2,
        note: 'British troops enter, 22 November 1914' },
      qurna: { lnglat: P.qurna, icon: 'flag', color: 'ottoman', label: 'Qurna',
        note: 'The Ottoman garrison surrenders, 9 December 1914' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`), where a long one runs over two lines.
const text = fs.readFileSync(`${STORY}/.plan/${NAME}/text.yaml`, 'utf8');
const planSources = id => {
  const at = text.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no text plan for ' + id);
  const rest = text.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?: {6}.*(?:\n|$))+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split(/^ {6}- /m).filter(s => s.trim()).map(s => JSON.parse(s.trim().replace(/\s*\n\s+/g, ' ')));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Empire Enters the War"\n');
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
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 010: wrote', pages.length, 'pages');
