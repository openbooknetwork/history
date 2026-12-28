// Writes the page files, routes and markers of section 010, temasek-to-johor. Run from the repo root:
//   node content/singapore/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/singapore/.plan/010-temasek-to-johor/{pages,map,text}.yaml. Every route is a
// reconstruction: the sources give the ends and the stops and no course, and the comment over each says what the line
// follows. Frame, tally, sources and zones are read from the plan, the zones with zone-patches.yaml and stages.yaml.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const PLAN = 'content/singapore/.plan';
const SECTION = '010-temasek-to-johor';
const SEC = `content/singapore/pages/${SECTION}`;
const HEAD = '# Written by content/singapore/.plans/pages010.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);
const load = f => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) ?? {} : {};

// Places: Fort Canning Hill and Malacca by their articles, the others as the zone generator (zones.mjs, `at`) has them.
const P = {
  banzu: [103.847, 1.2944],                 // Fort Canning Hill
  port: [103.852, 1.288],                   // the mouth of the Singapore River, below the hill
  longyamen: [103.803, 1.262],              // the water between Labrador Point and Sentosa
  settlement1613: [103.862, 1.297],         // the south shore, between the Singapore River and the Kallang River
  siamCoast: [100.58, 13.65],               // in the zone siam-1330, by its coast
  ayutthaya: [100.57, 14.35], patani: [101.25, 6.87], trowulan: [112.38, -7.56], palembang: [104.75, -2.98],
  muar: [102.57, 2.05], malacca: [102.255, 2.2], bintan: [104.5, 1.0], batuSawar: [103.93, 1.75], aceh: [95.32, 5.55],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-temasek', id: 'temasek',
    routeFiles: {
      // from the head of the Gulf of Siam down the east side of the peninsula, outside Tioman, and between Johor and
      // Bintan to the south shore of the island
      'xian-1330-temasek': route('The junks of Siam sail to attack Temasek, before 1349', 'siam',
        [[100.6, 13.4], [100.7, 12.4], [101.3, 10.4], [102.4, 8.2], [103.8, 6.0], [104.5, 4.2], [104.75, 2.7],
          [104.62, 1.8], [104.42, 1.3], [104.15, 1.265], [103.95, 1.26], [103.868, 1.272]]),
    },
    markers: {
      temasek: { lnglat: P.port, icon: 'anchor', color: 'malay-rulers', label: 'Temasek', rank: 3,
        note: 'A port of the 14th century, claimed by two powers' },
      banzu: { lnglat: P.banzu, icon: 'house', color: 'malay-rulers', label: 'Banzu', rank: 2,
        note: 'Houses on terraces round a hill, under a chieftain' },
      longyamen: { lnglat: P.longyamen, icon: 'ship', color: 'malay-rulers', label: 'Longyamen', rank: 1,
        note: 'Boats come out to attack junks on their way home' },
      xian: { lnglat: P.siamCoast, icon: 'flag', color: 'siam', label: 'Siam',
        note: 'Its men besiege Temasek for a month, before 1349' },
      majapahit: { lnglat: P.trowulan, icon: 'crown', color: 'majapahit', label: 'Majapahit',
        note: 'A court poem of 1365 claims Temasek as a vassal' },
      palembang: { lnglat: P.palembang, icon: 'landmark', label: 'Palembang',
        note: 'In legend, the home of the founder of Singapura' },
    } },
  { dir: '020-the-last-king', id: 'the-last-king',
    routeFiles: {
      // from the coast of east Java nearest the seat, north-west over the Java Sea, between Belitung and Borneo, and
      // round the north of Bintan
      'majapahit-1396-singapura': route('By one account, a fleet of Majapahit sails to Singapura, late 14th century – about 1400', 'majapahit',
        [[112.5, -6.75], [111.2, -6.1], [109.6, -4.6], [109.0, -2.6], [107.5, -0.5], [105.5, 0.9], [104.85, 1.27],
          [104.42, 1.27], [104.15, 1.24], [103.95, 1.24], [103.868, 1.272]]),
      // from Patani down the east coast, outside Tioman; it stops off the island, since the ruler fled before it came
      'patani-1396-singapura': route('By another account, a fleet of Siam sails from Patani for Singapura, late 14th century – about 1400', 'siam',
        [[101.28, 6.98], [101.9, 6.8], [102.7, 6.55], [103.9, 5.3], [104.55, 4.0], [104.75, 2.7], [104.62, 1.8],
          [104.4, 1.31], [104.12, 1.305]]),
      // down the Musi River to the sea, north off the coast of Sumatra and through the Durian Strait
      'parameswara-1390s-singapura': route('Parameswara sails from Palembang to Singapura, late 14th century', 'malay-rulers',
        [[104.77, -2.985], [104.87, -2.9], [104.94, -2.7], [104.93, -2.45], [104.96, -2.2], [104.95, -1.8],
          [104.72, -1.2], [104.12, -0.6], [104.02, 0.1], [103.62, 0.55], [103.6, 1.0], [103.68, 1.18], [103.8, 1.235],
          [103.848, 1.27]]),
      // over the island to Seletar on its north shore, west through the Johor Strait and by sea up the coast to Muar
      // and Malacca; the stops give the order, and the way by water between them is inferred
      'last-king-1396-malacca': route('The last king of Singapura flees by Seletar and Muar to Malacca, late 14th century – about 1400',
        'malay-rulers',
        [[103.85, 1.295], [103.868, 1.41], [103.82, 1.462], [103.74, 1.441], [103.69, 1.434], [103.655, 1.388],
          [103.62, 1.33], [103.59, 1.25], [103.5, 1.22], [103.36, 1.3], [103.0, 1.6], [102.6, 1.9], [102.54, 2.03],
          [102.45, 2.05], [102.25, 2.17]]),
    },
    markers: {
      singapura: { lnglat: P.port, icon: 'crown', color: 'malay-rulers', label: 'Singapura', rank: 3,
        note: 'Attacked about 1396 by one reckoning; its king flees north' },
      'majapahit-1396': { lnglat: P.trowulan, icon: 'crown', color: 'majapahit', label: 'Majapahit',
        note: 'By one account, its fleet takes Singapura' },
      ayutthaya: { lnglat: P.ayutthaya, icon: 'crown', color: 'siam', label: 'Ayutthaya',
        note: 'Ayutthaya, a Thai kingdom, is the overlord of Patani' },
      patani: { lnglat: P.patani, icon: 'flag', color: 'siam', label: 'Patani',
        note: 'By one account, the attack on Singapura comes from here' },
      'palembang-1396': { lnglat: P.palembang, icon: 'ship', label: 'Palembang',
        note: 'Parameswara had come from here with his junks' },
      muar: { lnglat: P.muar, icon: 'tent', color: 'malay-rulers', label: 'Muar', rank: 1,
        note: 'First refuge of the last king of Singapura' },
      malacca: { lnglat: P.malacca, icon: 'landmark', color: 'malay-rulers', label: 'Malacca', rank: 2,
        note: 'The last king of Singapura founds it, about 1400' },
    } },
  { dir: '030-malacca-and-johor', id: 'malacca-and-johor',
    routeFiles: {
      // along the coast to Muar, up the Muar River and over the peninsula to the coast of Pahang, then by sea down the
      // east coast, outside Tioman, to the east shore of Bintan; the crossing by land is inferred from the stops
      'mahmud-shah-1511-bintan': route('Sultan Mahmud Shah flees from Malacca by Muar and Pahang to Bintan, after 1511',
        'malay-rulers',
        [P.malacca, [102.42, 2.17], P.muar, [102.72, 2.2], [102.78, 2.55], [102.95, 3.0], [103.4, 3.48], [103.6, 3.45],
          [104.0, 3.15], [104.6, 2.85], [104.8, 2.2], [104.82, 1.4], [104.7, 1.13]]),
      // down the Strait of Malacca, between Karimun and the end of the peninsula, past Singapore well off its shore and
      // without a stop, and up the Johor River
      'aceh-1613-batu-sawar': route('The fleet of Aceh sails up the Johor River to Batu Sawar, June 1613', 'aceh',
        [[95.33, 5.68], [96.0, 5.6], [97.6, 5.45], [98.7, 4.6], [99.7, 3.75], [100.7, 2.8], [101.55, 2.32], [102.2, 1.92],
          [103.0, 1.4], [103.38, 1.2], [103.6, 1.15], [103.8, 1.18], [103.93, 1.23], [104.05, 1.32], [104.045, 1.43],
          [104.03, 1.5], [104.0, 1.59], [103.97, 1.64], P.batuSawar]),
    },
    markers: {
      singapore: { lnglat: P.settlement1613, icon: 'flame', color: 'malay-rulers', label: 'Singapore', rank: 2,
        note: 'The settlement and its port are destroyed about 1613' },
      'malacca-1511': { lnglat: P.malacca, icon: 'castle', color: 'portugal', label: 'Malacca',
        note: 'Taken by the Portuguese in 1511' },
      bintan: { lnglat: P.bintan, icon: 'crown', color: 'malay-rulers', label: 'Bintan',
        note: 'Court of Sultan Mahmud Shah, who fled Malacca in 1511' },
      'batu-sawar': { lnglat: P.batuSawar, icon: 'landmark', color: 'malay-rulers', label: 'Batu Sawar', rank: 1,
        note: 'Capital of Johor from 1587, burnt in 1613' },
      aceh: { lnglat: P.aceh, icon: 'ship', color: 'aceh', label: 'Aceh',
        note: 'Its fleet attacks Johor in June 1613' },
    } },
];

const pagePlan = load(`${PLAN}/${SECTION}/pages.yaml`);
const mapPlan = load(`${PLAN}/${SECTION}/map.yaml`);
const textPlan = load(`${PLAN}/${SECTION}/text.yaml`).pages;
const patches = load(`${PLAN}/zone-patches.yaml`), stages = load(`${PLAN}/stages.yaml`);

// The page's zones: the plan's, then those the patches add, then each stage in its zone's place.
const zonesOf = id => {
  const zones = [...mapPlan[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!zones.includes(z)) zones.push(z);
  return zones.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};
// The image the text plan gives a marker, a placeholder until the story's images are placed.
const imageOf = (id, marker) => textPlan[id].images?.find(i => i.on === `marker ${marker}`)?.name;

const list = a => '[' + a.join(', ') + ']';
const yamlMarker = (id, m, image) => {
  let s = `${id}:\n  lnglat: ${list(m.lnglat)}\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (image) s += `  image: ${image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "From Temasek to Johor"\n');
// a page's figures by id, as the plan gives them: a number, or a range [low, high]
const tallyOf = figures => `{ ${Object.entries(figures).map(([id, n]) => `${id}: ${Array.isArray(n) ? `[${n.join(', ')}]` : n}`).join(', ')} }`;
for (const p of pages) {
  const pp = pagePlan.find(x => x.id === p.id), mp = mapPlan[p.id], ids = Object.keys(p.markers);
  if (ids.join() !== pp.markers.join()) throw new Error(`${p.id}: markers differ from the plan`);
  const routes = mp.routes.map(r => r.id);
  if (Object.keys(p.routeFiles).join() !== routes.join()) throw new Error(`${p.id}: routes differ from the plan`);
  for (const [id, m] of Object.entries(p.markers)) {
    if (m.label.length > 30 || m.note.length > 60) throw new Error(`${id}: label or note too long`);
  }
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\nwhen: { from: ${pp.when}, to: ${pp.until} }\n` +
    `bbox: ${list(mp.bbox)}\nzones: ${list(zonesOf(p.id))}\nroutes: ${list(routes)}\nmarkers: ${list(ids)}\n` +
    `tally: ${tallyOf(mp.tally)}\n`;
  // The writer or a reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + textPlan[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m, imageOf(p.id, id))).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 010: wrote', pages.length, 'pages');
