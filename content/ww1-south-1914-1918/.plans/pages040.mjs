// Writes the page files, routes and markers of section 040, the-great-retreat. Run from the repo root:
//   node content/ww1-south-1914-1918/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-south-1914-1918/.plan/040-the-great-retreat/{pages,map}.yaml. The sources give the
// stations of each route and no road: the comment over each says what the line follows between them.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-south-1914-1918';
const SEC = `${STORY}/pages/040-the-great-retreat`;
const PLAN = `${STORY}/.plan/040-the-great-retreat`;
const HEAD = '# Written by content/ww1-south-1914-1918/.plans/pages040.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places. The zone generator's points (zones.mjs) where it has the place; Kosturino and Mojkovac by the coordinates
// of their battle's article; the rest by the place's own article.
const P = {
  pristina: [21.17, 42.67], mitrovica: [20.87, 42.89], pec: [20.29, 42.66], cakor: [19.99, 42.64],
  andrijevica: [19.79, 42.73], kolasin: [19.52, 42.82], podgorica: [19.26, 42.44], scutari: [19.51, 42.07],
  luma: [20.42, 42.08], dibra: [20.52, 41.52], elbasan: [20.08, 41.11], durazzo: [19.45, 41.32],
  spas: [20.13, 42.19], puka: [19.90, 42.04], medua: [19.594, 41.813], valona: [19.49, 40.47],
  corfu: [19.92, 39.62], kosturino: [22.6094, 41.3572], salonika: [22.94, 40.64],
  mojkovac: [19.58, 42.96], lovcen: [18.84, 42.40], cetinje: [18.92, 42.39],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-fourth-isonzo', id: 'fourth-isonzo', battle: 'fourth-isonzo-1915',
    zones: ['italy-1914', 'austria-hungary-1914'], routes: [], routeFiles: {}, markers: {} },
  { dir: '020-kosovo', id: 'kosovo', battle: 'kosovo-1915',
    zones: ['serbia-1914', 'montenegro-1914', 'albania-1915', 'austria-hungary-1914', 'bulgaria-1914', 'greece-1914'],
    routes: [], routeFiles: {},
    markers: {
      'pristina-1915': { lnglat: P.pristina, icon: 'flag', color: 'bulgaria', label: 'Pristina',
        note: 'Reached by German and Bulgarian troops, 23 November 1915' },
      'mitrovica-1915': { lnglat: P.mitrovica, icon: 'flag', color: 'austria-hungary', label: 'Mitrovica',
        note: 'Austro-Hungarian 59th Division arrives, 23 November 1915' },
    } },
  { dir: '030-the-great-retreat', id: 'the-great-retreat',
    zones: ['austria-hungary-occupied-serbia-1915', 'bulgaria-occupied-serbia-1915', 'montenegro-1914', 'albania-1915',
      'italy-valona-1914', 'greece-1914', 'austria-hungary-1914', 'bulgaria-1914'],
    // the three columns went at the same time, one leg; the sea lift after them
    routes: [['serbian-retreat-montenegro-1915', 'serbian-retreat-durazzo-1915', 'serbian-retreat-king-1915'],
      'serbian-sealift-corfu-1916'],
    routeFiles: {
      // Peć west over the Čakor Pass to Andrijevica, then down by the Tara and the Morača valleys, the one road out
      // of the Lim country, to Podgorica, and round the east shore of the lake of Scutari: only the first three
      // stations and Scutari are Gordon-Smith's and Rauchensteiner's
      'serbian-retreat-montenegro-1915': route('The Serbian northern column goes by Peć and Montenegro to Scutari, 1915',
        'serbia', [P.pec, [20.15, 42.66], P.cakor, P.andrijevica, [19.66, 42.77], P.kolasin, [19.45, 42.68],
          [19.38, 42.56], P.podgorica, [19.33, 42.36], [19.43, 42.22], P.scutari]),
      // Luma up the Black Drin to Dibra, then south-west across the mountains to Elbasan and down the Shkumbin
      // country to the coast at Durazzo
      'serbian-retreat-durazzo-1915': route('A Serbian column goes by Luma, Dibra and Elbasan to Durazzo, 1915',
        'serbia', [P.luma, [20.45, 41.85], P.dibra, [20.30, 41.30], P.elbasan, [19.80, 41.22], [19.60, 41.30], P.durazzo]),
      // Luma down the Drin to Spas, then west over the hills to Puka and down to Scutari
      'serbian-retreat-king-1915': route('King Peter and the government go by Luma, Spas and Puka to Scutari, 1915',
        'serbia', [P.luma, [20.30, 42.15], P.spas, [20.00, 42.10], P.puka, [19.70, 42.02], P.scutari], { offset: 4 }),
      // the sea lane is the reconstruction of the plan: off the coast from Durazzo into the bay of Valona, then south
      // by the open sea round the north of Corfu and down its strait to the town
      'serbian-sealift-corfu-1916': route('Allied ships carry the Serbian army from Durazzo and Valona to Corfu, 1915–16',
        'serbia', [P.durazzo, [19.38, 41.20], [19.25, 40.85], [19.20, 40.65], [19.32, 40.52], [19.40, 40.46], [19.465, 40.455],
          [19.39, 40.475], [19.30, 40.52], [19.18, 40.45], [19.25, 40.10], [19.60, 39.92], [19.90, 39.86], [19.965, 39.78],
          [19.96, 39.70], [19.935, 39.63]]),
    },
    markers: {
      'pec-1915': { lnglat: P.pec, icon: 'footprints', color: 'serbia', label: 'Peć',
        note: 'Northern column turns into Montenegro, late 1915' },
      'scutari-1915': { lnglat: P.scutari, icon: 'tent', color: 'albania', label: 'Scutari',
        note: 'Two Serbian columns gather here, winter 1915' },
      'san-giovanni-di-medua-1915': { lnglat: P.medua, icon: 'anchor', color: 'albania', label: 'San Giovanni di Medua',
        note: 'Port of the Allied sea lift, winter 1915-16' },
      'durazzo-1915': { lnglat: P.durazzo, icon: 'anchor', color: 'albania', label: 'Durazzo',
        image: 'king-peter-retreat-1915', note: 'King Peter arrives to sail away, 17 February 1916' },
      'valona-1915': { lnglat: P.valona, icon: 'anchor', color: 'italy-occupied', label: 'Valona',
        note: 'First Serbian troops ship out, 16 December 1915' },
      'corfu-1916': { lnglat: P.corfu, icon: 'ship', color: 'greece', label: 'Corfu',
        image: 'serbian-army-corfu-1916', note: 'Serbian army landed to recover, from January 1916' },
    } },
  { dir: '040-kosturino', id: 'kosturino', battle: 'kosturino-1915',
    zones: ['bulgaria-occupied-serbia-1915', 'bulgaria-1914', 'greece-1914', 'albania-1915'],
    routes: ['allied-withdrawal-vardar-1915'],
    routeFiles: {
      // the reconstruction of the plan: from the ridge west down to the Vardar by Valandovo, along the river past
      // Ghevgheli into Greece, and down its valley to Salonika
      'allied-withdrawal-vardar-1915': route('The British and French fall back down the Vardar to Salonika, December 1915',
        'britain', [P.kosturino, [22.56, 41.32], [22.50, 41.20], [22.51, 41.14], [22.57, 41.00], [22.58, 40.88],
          [22.65, 40.76], [22.78, 40.68], [22.88, 40.66], P.salonika]),
    },
    markers: {
      'kosturino-1915': { lnglat: P.kosturino, icon: 'mountain', color: 'britain', label: 'Kosturino',
        note: 'British 10th Division attacked, 6 to 7 December 1915' },
      'salonika-1915-12': { lnglat: P.salonika, icon: 'shield', color: 'greece', label: 'Salonika',
        note: 'Allies fall back here, December 1915' },
    } },
  { dir: '050-mojkovac', id: 'mojkovac', battle: 'mojkovac-1916',
    zones: ['montenegro-1914', 'austria-hungary-occupied-serbia-1915', 'bulgaria-occupied-serbia-1915',
      'austria-hungary-1914', 'albania-1915', 'bulgaria-1914', 'greece-1914', 'italy-1914'],
    routes: [], routeFiles: {},
    markers: {
      'mojkovac-1916': { lnglat: P.mojkovac, icon: 'shield', color: 'montenegro', label: 'Mojkovac',
        note: 'Montenegrins hold, 6 to 7 January 1916' },
      'lovcen-1916': { lnglat: P.lovcen, icon: 'mountain', color: 'austria-hungary', label: 'Mount Lovćen',
        image: 'lovcen-1916', note: 'Taken by the 47th Infantry Division, January 1916' },
      'cetinje-1916': { lnglat: P.cetinje, icon: 'castle', color: 'austria-hungary', label: 'Cetinje',
        note: 'Montenegrin capital taken, 13 January 1916' },
    } },
];

// Title, date, when and bbox are the plan's (pages.yaml, map.yaml), the sources text.yaml's.
const planPages = Object.fromEntries(yaml.load(fs.readFileSync(`${PLAN}/pages.yaml`, 'utf8')).map(p => [p.id, p]));
const planMap = yaml.load(fs.readFileSync(`${PLAN}/map.yaml`, 'utf8'));
const planText = yaml.load(fs.readFileSync(`${PLAN}/text.yaml`, 'utf8'));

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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Great Retreat"\n');
for (const p of pages) {
  const pp = planPages[p.id];
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  const when = pp.until ? `{ from: ${pp.when}, to: ${pp.until} }` : pp.when;
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\nwhen: ${when}\nbbox: [${planMap[p.id].bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planText.pages[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 040: wrote', pages.length, 'pages');
