// Writes the page files, routes and markers of section 040, the-marne. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/040-the-marne/{pages,map}.yaml. The phase pages of the Marne go
// between the two pages, in 020 to 060, and are the battle implementor's. Every route is a reconstruction: one line
// stands for a whole army, the sources give its stations and no road, and the comment over each says what it follows.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-west-1914-1915';
const SEC = `${STORY}/pages/040-the-marne`;
const HEAD = '# Written by content/ww1-west-1914-1915/.plans/pages040.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Towns by their Wikipedia articles; Coulommiers as zones.mjs has it, since the article's point lies outside the town.
const P = {
  paris: [2.3522, 48.8567], meaux: [2.8883, 48.9603], verdun: [5.3876, 49.162], luxembourg: [6.13, 49.6114],
  soissons: [3.3236, 49.3817], reims: [4.0347, 49.2628], chateauThierry: [3.40, 49.04], pargny: [3.555, 48.9536],
  montmirail: [3.5371, 48.8702], laFerte: [3.1303, 48.9497], rebais: [3.2328, 48.8475],
  coulommiers: [3.0844, 48.8121], mauperthuis: [3.0394, 48.7686], pezarches: [2.9931, 48.7375],
  rozay: [2.9667, 48.6833], dammartin: [2.6817, 49.0538], montge: [2.7481, 49.0283],
  // on the rivers, by the OpenStreetMap courses in .plan/040-the-marne/battles/the-marne-1914-ground.geojson
  ourcqAtMay: [3.049, 49.076], aisneAtVic: [3.117, 49.403], grandMorin: [3.228, 48.800],
  // Mount Amance, by the village on its slope
  amance: [6.2805, 48.755],
  // the Dammartin to Meaux road by Cuisy, short of Saint-Soupplets and of the first fight
  cuisyRoad: [2.7727, 49.0203],
};

const route = (name, color, coords) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-the-eve-of-the-marne', id: 'the-eve-of-the-marne',
    // Bülow and Kluck marched on the same days, so their two routes are one leg
    routes: [['bulow-1914-to-montmirail', 'kluck-1914-to-grand-morin'], 'maunoury-1914-to-the-ourcq',
      'bef-1914-to-rozay'],
    routeFiles: {
      // the right flank of the army: the Marne by Château-Thierry on the 3rd, Pargny-la-Dhuis on the 4th and
      // Montmirail on the 5th (Kluck, pp. 100-103; Edmonds, p. 289)
      'bulow-1914-to-montmirail': route("Bülow's Second Army marches from the Marne to Montmirail, 3 – 5 September 1914",
        'germany', [P.chateauThierry, [3.48, 49.00], P.pargny, P.montmirail]),
      // the IV Corps, in the middle: over the Marne at La Ferté, towards Rebais on the 4th, and to the Grand Morin
      // on the straight line to Choisy on the 5th (Kluck, pp. 100-104)
      'kluck-1914-to-grand-morin': route("Kluck's First Army marches from the Marne to the Grand Morin, 4 – 5 September 1914",
        'germany', [P.laFerte, [3.18, 48.90], P.rebais, P.grandMorin]),
      // Lamaze's columns set out south of Dammartin by Montgé (Perris, ch. VI, i); the line stops west of Saint-Soupplets
      'maunoury-1914-to-the-ourcq': route("Maunoury's French Sixth Army moves towards the Ourcq, 5 September 1914",
        'france', [P.dammartin, P.montge, P.cuisyRoad]),
      // from the 1st Division's place on the Grand Morin to the halt of the I Corps (Edmonds, pp. 277 and 281); the
      // road by Mauperthuis and Pézarches is inferred
      'bef-1914-to-rozay': route('The BEF marches from Coulommiers to Rozay-en-Brie, 4 – 5 September 1914',
        'britain', [P.coulommiers, P.mauperthuis, P.pezarches, P.rozay]),
    },
    // a marker's colour is that of the side whose zone it stands in
    markers: {
      'paris-marne': { lnglat: P.paris, icon: 'landmark', color: 'france', label: 'Paris',
        note: 'Gallieni sends the French Sixth Army out, 4 September 1914' },
      'the-ourcq': { lnglat: P.ourcqAtMay, icon: 'waves', color: 'germany', label: 'the Ourcq', rank: 1,
        note: 'The French Sixth Army is to cross it on 6 September 1914' },
      'meaux': { lnglat: P.meaux, icon: 'flag', color: 'france', label: 'Meaux',
        note: "Kluck's flank guard halts north of it, 5 September 1914" },
      'verdun-marne': { lnglat: P.verdun, icon: 'castle', color: 'france', label: 'Verdun',
        note: "Fortress at the right end of Sarrail's army, September 1914" },
      'grand-couronne': { lnglat: P.amance, icon: 'mountain', color: 'france', label: 'the Grand Couronné',
        image: 'marne-grand-couronne', note: 'Castelnau holds the heights before Nancy, September 1914' },
      'luxembourg-ohl': { lnglat: P.luxembourg, icon: 'star', color: 'germany', label: 'Luxembourg',
        image: 'marne-moltke', note: "Moltke's headquarters in September 1914, far from his armies" },
    } },
  { dir: '070-what-the-marne-settled', id: 'what-the-marne-settled',
    routes: [], routeFiles: {},
    markers: {
      'the-aisne': { lnglat: P.aisneAtVic, icon: 'shovel', color: 'france', label: 'the Aisne',
        note: 'Germans dig in on the heights to the north, September 1914' },
      'reims': { lnglat: P.reims, icon: 'church', color: 'france', label: 'Reims', image: 'marne-reims',
        note: 'Given up by the Germans, 12 September 1914' },
      'soissons': { lnglat: P.soissons, icon: 'flag', color: 'france', label: 'Soissons',
        note: 'The French find the bridges down, 12 September 1914' },
      'verdun-september': { lnglat: P.verdun, icon: 'castle', color: 'france', label: 'Verdun',
        note: 'Still French, with the new German front north of it' },
    } },
];

// The title, dates, battle, frame, zones and sources of each page are the plan's.
const plan = name => yaml.load(fs.readFileSync(`${STORY}/.plan/040-the-marne/${name}.yaml`, 'utf8'));
const planPages = plan('pages'), planMap = plan('map'), planText = plan('text').pages;

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Marne"\n');
for (const p of pages) {
  const pl = planPages.find(x => x.id === p.id), map = planMap[p.id];
  const when = pl.when instanceof Date ? pl.when.toISOString().slice(0, 10) : pl.when;
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(pl.title)}\ndate: ${q(pl.date)}\nwhen: ${when}\nbbox: ${list(map.bbox)}\n` +
    `zones: ${list(map.zones)}\n`;
  if (p.routes.length) y += `routes: ${list(p.routes)}\n`;
  y += `markers: ${list(Object.keys(p.markers))}\n`;
  for (const b of pl.battles) y += `battle: ${b.id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planText[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 040: wrote', pages.length, 'pages');
