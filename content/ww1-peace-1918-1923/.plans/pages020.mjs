// Writes the page files, routes and markers of section 020, paris-and-the-border-wars. Run from the repo root:
//   node content/ww1-peace-1918-1923/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The titles, dates, frames, zones, notes and sources are the plan's, read from
// content/ww1-peace-1918-1923/.plan/020-paris-and-the-border-wars/{pages,map,text}.yaml. This script adds the points,
// the icons, the colours and the lines of the routes.
import fs from 'node:fs';
import path from 'node:path';
import { load as parse } from 'js-yaml';

const STORY = 'content/ww1-peace-1918-1923';
const PLAN = `${STORY}/.plan/020-paris-and-the-border-wars`;
const SEC = `${STORY}/pages/020-paris-and-the-border-wars`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const read = f => fs.existsSync(f) ? parse(fs.readFileSync(f, 'utf8')) ?? {} : {};

const planPages = read(`${PLAN}/pages.yaml`);
const planMap = read(`${PLAN}/map.yaml`);
const planText = fs.readFileSync(`${PLAN}/text.yaml`, 'utf8');
const patches = read(`${STORY}/.plan/zone-patches.yaml`);
const stages = read(`${STORY}/.plan/stages.yaml`);

// The points of the markers, as map.yaml gives them. Narva is the exception: the plan's 28.19 E falls some 600 m
// beyond the zones' coarse line of the river, and the town is on its west, Estonian bank.
// Towns and stations a route passes through are OpenStreetMap's.
const P = {
  paris: [2.35, 48.86], berlin: [13.40, 52.52],
  cieszyn: [18.63, 49.75], bohumin: [18.36, 49.90], karvina: [18.54, 49.85], skoczow: [18.79, 49.80],
  paju: [26.10, 57.82], valga: [26.05, 57.78], narva: [28.175, 59.38], tartu: [26.72, 58.38], riga: [24.11, 56.95],
  budapest: [19.04, 47.50], arad: [21.32, 46.18], oradea: [21.93, 47.06], satuMare: [22.88, 47.79],
  debrecen: [21.63, 47.53], szeged: [20.15, 46.25],
  carei: [22.47, 47.68], bekescsaba: [21.10, 46.68], szolnok: [20.20, 47.17],
  vilna: [25.28, 54.69], lida: [25.30, 53.89], navahrudak: [25.83, 53.60], baranovichi: [26.02, 53.13],
};

const route = (name, color, coordinates) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color }, geometry: { type: 'LineString', coordinates } });

// The story has two Red Armies, so a note says whose it means, where the plan's note does not.
const whose = note => note?.replace('the Red Army', 'the Soviet Red Army');

const m = (at, icon, color, image) => ({ lnglat: P[at], icon, color, image });

const pages = {
  'the-peace-conference-opens': {
    markers: {
      'paris-1919': m('paris', 'landmark', 'france'),
      'berlin-1919': m('berlin', 'flame', 'germany', 'spartacist-rising-berlin-1919'),
    } },
  'the-coal-of-cieszyn': {
    // two groups that marched in the same days
    order: [['czechoslovaks-1919-bohumin', 'czechoslovaks-1919-cieszyn']],
    routes: {
      // the railway from Ostrava to Bohumín, on by Dětmarovice to Petrovice (Piotrowice in Kołakowski, taken without
      // a fight), and south to Fryštát, the old town of Karviná
      'czechoslovaks-1919-bohumin': route('Czechoslovak troops take Bohumín and Fryštát, 23–24 January 1919',
        'czechoslovakia', [[18.283, 49.829], [18.267, 49.851], [18.311, 49.885], P.bohumin, [18.414, 49.912],
          [18.466, 49.900], [18.509, 49.898], [18.550, 49.894], [18.543, 49.855]]),
      // reconstruction: from Frýdek and Dobrá along the railway to Cieszyn, then east towards Skoczów; the line stops
      // before the town, which was never taken
      'czechoslovaks-1919-cieszyn': route('Czechoslovak troops enter Cieszyn and attack towards Skoczów, January 1919',
        'czechoslovakia', [[18.354, 49.678], [18.414, 49.671], [18.473, 49.670], [18.539, 49.679], [18.597, 49.694],
          [18.616, 49.712], P.cieszyn, [18.690, 49.770], [18.750, 49.790]]),
    },
    markers: {
      'cieszyn-january-1919': m('cieszyn', 'flag', 'czechoslovakia'),
      bohumin: m('bohumin', 'train-front', 'czechoslovakia'),
      karvina: m('karvina', 'pickaxe', 'czechoslovakia'),
      skoczow: m('skoczow', 'shield', 'poland'),
    } },
  'the-railway-at-valga': {
    order: ['estonians-1919-valga'],
    routes: {
      // the railway by its stations: Nõo, Elva, Palupera, Puka, Mägiste, Keeni and Sangaste
      'estonians-1919-valga': route('Estonians and Finns attack from Tartu to Valga, to 1 February 1919', 'estonia',
        [P.tartu, [26.706, 58.374], [26.629, 58.315], [26.537, 58.281], [26.423, 58.225], [26.325, 58.127],
          [26.240, 58.055], [26.231, 58.010], [26.239, 57.947], [26.189, 57.864], P.paju, P.valga]),
    },
    markers: {
      paju: m('paju', 'house', 'estonia'),
      valga: m('valga', 'train-front', 'estonia'),
      narva: m('narva', 'castle', 'estonia'),
      tartu: m('tartu', 'flag', 'estonia'),
      'riga-january-1919': m('riga', 'flag', 'soviet'),
    } },
  'the-vyx-note': {
    markers: {
      'budapest-march-1919': m('budapest', 'landmark', 'hungary', 'soviet-republic-budapest-1919'),
      arad: m('arad', 'map-pin', 'hungary'),
      oradea: m('oradea', 'map-pin', 'hungary'),
      'satu-mare': m('satuMare', 'map-pin', 'hungary'),
      'debrecen-march-1919': m('debrecen', 'map-pin', 'hungary'),
      'szeged-march-1919': m('szeged', 'map-pin', 'hungary'),
    } },
  'the-romanians-reach-the-tisza': {
    // two columns that advanced in the same days
    order: [['romanians-1919-debrecen', 'romanians-1919-szolnok']],
    routes: {
      // reconstruction: the towns in the order they fell, joined by the railway through Valea lui Mihai and
      // Vámospércs, then by Balmazújváros over the plain to Tiszafüred
      'romanians-1919-debrecen': route('Romanians advance by Debrecen to Tiszafüred, 20 April – 1 May 1919', 'romania',
        [P.carei, [22.135, 47.517], [21.899, 47.527], P.debrecen, [21.344, 47.612], [20.750, 47.613]]),
      // reconstruction: down the valley of the Crișul Repede by Aleșd to Oradea, which is sourced, then the towns of
      // the railway to Szolnok: Biharkeresztes, Berettyóújfalu, Püspökladány, Karcag, Kisújszállás, Törökszentmiklós
      'romanians-1919-szolnok': route('Romanians advance by Oradea to Szolnok, April – 1 May 1919', 'romania',
        [[22.813, 46.954], [22.397, 47.060], [22.181, 47.024], P.oradea, [21.718, 47.125], [21.536, 47.225],
          [21.112, 47.320], [20.924, 47.315], [20.755, 47.216], [20.409, 47.179], P.szolnok]),
    },
    markers: {
      carei: m('carei', 'flag', 'romania'),
      'oradea-april-1919': m('oradea', 'flag', 'romania'),
      debrecen: m('debrecen', 'flag', 'romania'),
      bekescsaba: m('bekescsaba', 'flag', 'romania'),
      'szolnok-april-1919': m('szolnok', 'shield', 'romania'),
    } },
  'pilsudski-takes-vilna': {
    order: ['belina-1919-vilna'],
    routes: {
      // reconstruction: from the village of Myto, north past the west of Lida, still in Soviet hands on 16 April, and
      // on to the city; no source read gives the road between
      'belina-1919-vilna': route('Polish cavalry under Belina-Prażmowski rides to Vilna, 16–19 April 1919', 'poland',
        [[25.115, 53.833], [25.060, 53.950], [25.010, 54.100], [25.020, 54.300], [25.120, 54.500], P.vilna]),
    },
    markers: {
      'vilna-april-1919': m('vilna', 'landmark', 'poland'),
      lida: m('lida', 'train-front', 'poland'),
      navahrudak: m('navahrudak', 'flag', 'poland'),
      baranovichi: m('baranovichi', 'flag', 'poland'),
    } },
};

const sources = id => parse(planText).pages?.[id]?.sources ?? parse(planText)[id]?.sources;

// The plan's zones, then those zone-patches.yaml adds, then each stage in the place of its zone.
const zonesOf = id => {
  const zones = [...planMap[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!zones.includes(z)) zones.push(z);
  return zones.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, drawn, plan) => `${id}:\n  lnglat: ${list(drawn.lnglat)}\n  icon: ${drawn.icon}\n` +
  `  color: ${drawn.color}\n` + (drawn.image ? `  image: ${drawn.image}\n` : '') + `  label: ${q(plan.name)}\n` +
  (plan.note ? `  note: ${q(whose(plan.note))}\n` : '') + (plan.rank ? `  rank: ${plan.rank}\n` : '');

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Paris and the Border Wars"\n');
planPages.forEach((p, i) => {
  const drawn = pages[p.id];
  const dir = path.join(SEC, `${String((i + 1) * 10).padStart(3, '0')}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  const when = p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when;
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${when}\nbbox: ${list(planMap[p.id].bbox)}\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(drawn.order ?? [])}\nmarkers: ${list(p.markers)}\n`;
  if (p.battles.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + sources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + p.markers.map(id => yamlMarker(id, drawn.markers[id], planMap[p.id].markers[id])).join(''));
  for (const [id, f] of Object.entries(drawn.routes ?? {})) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
});
console.log('section 020: wrote', planPages.length, 'pages');
