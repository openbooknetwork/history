// Writes the page files, routes and markers of section 030, versailles. Run from the repo root:
//   node content/ww1-peace-1918-1923/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-peace-1918-1923/.plan/030-versailles/{pages,map,text}.yaml. The stations of a route
// are the plan's; the comment over each route says why the line runs as it does between them.
import fs from 'node:fs';
import path from 'node:path';
import { load as parse } from 'js-yaml';

const STORY = 'content/ww1-peace-1918-1923';
const SEC = `${STORY}/pages/030-versailles`;
const HEAD = `# Written by ${STORY}/.plans/pages030.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// The markers' places are map.yaml's; a town under a battle card takes the card's place.
const P = {
  kavala: [24.41, 40.94], smyrna: [27.128, 38.419], magnesia: [27.43, 38.61], aydin: [27.84, 37.85],
  budapest: [19.04, 47.50], miskolc: [20.78, 48.10], kosice: [21.258, 48.72], presov: [21.24, 49.00],
  bardejov: [21.27, 49.29], levice: [18.60, 48.22],
  jelgava: [23.71, 56.65], kalnciems: [23.61, 56.80], bridges: [24.10, 56.945], jurmala: [23.77, 56.97],
  riga: [24.10, 56.95],
  chortkiv: [25.798, 49.017], buchach: [25.39, 49.065], ternopil: [25.59, 49.55], berezhany: [24.94, 49.45],
  yanchyn: [24.63, 49.62], lwow: [24.03, 49.84], zbruch: [26.2, 49.1],
  cesis: [25.275, 57.313], limbazi: [24.71, 57.51], straupe: [24.95, 57.35], incukalns: [24.69, 57.10],
  jugla: [24.27, 56.99],
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates } });

const pages = [
  { dir: '010-colonies-shared-out', id: 'colonies-shared-out', routes: [], routeFiles: {},
    markers: {
      'german-east-africa-may-1919': { lnglat: [35, -6.5], icon: 'flag', color: 'britain-mandates' },
      'south-west-africa-may-1919': { lnglat: [17, -22], icon: 'flag', color: 'britain-mandates' },
      'cameroon-may-1919': { lnglat: [12.5, 5.5], icon: 'scale', color: 'undecided' },
      'new-guinea-may-1919': { lnglat: [144, -5], icon: 'flag', color: 'britain-mandates' },
      'samoa-may-1919': { lnglat: [-172, -13.8], icon: 'flag', color: 'britain-mandates' },
      'north-pacific-islands-may-1919': { lnglat: [151.8, 7.4], icon: 'flag', color: 'japan' },
      'shandong-may-1919': { lnglat: [120.3, 36.1], icon: 'anchor', color: 'japan' },
    } },
  { dir: '020-landing-at-smyrna', id: 'landing-at-smyrna',
    // the two columns leave Smyrna within days of each other, so they draw together
    routes: ['greek-army-1919-smyrna', ['greek-army-1919-magnesia', 'greek-army-1919-aydin']],
    routeFiles: {
      // the open way: west of Thasos, Lemnos and Agios Efstratios, round the west end of Lesbos and into the gulf of Smyrna
      'greek-army-1919-smyrna': route('The Greek 1st Division sails from Kavala to Smyrna, May 1919', 'greece',
        [[24.41, 40.925], [24.45, 40.70], [24.80, 40.10], [24.80, 39.45], [25.30, 39.10], [25.70, 38.90],
          [26.20, 38.78], [26.60, 38.74], [26.68, 38.62], [26.80, 38.48], [26.95, 38.425], [27.115, 38.425]]),
      // over the pass between the two towns
      'greek-army-1919-magnesia': route('Greek troops go inland from Smyrna to Magnesia, May 1919', 'greece',
        [P.smyrna, [27.24, 38.47], [27.33, 38.54], P.magnesia]),
      // south through the gap in the hills and up the valley of the Meander, as the railway goes
      'greek-army-1919-aydin': route('Greek troops go inland from Smyrna to Aydın, May 1919', 'greece',
        [P.smyrna, [27.18, 38.30], [27.36, 38.16], [27.38, 37.96], [27.60, 37.87], P.aydin]),
    },
    markers: {
      'kavala-may-1919': { lnglat: P.kavala, icon: 'ship', color: 'greece' },
      'smyrna-may-1919': { lnglat: P.smyrna, icon: 'anchor', color: 'greece' },
      'magnesia-may-1919': { lnglat: P.magnesia, icon: 'flag', color: 'greece' },
      'aydin-may-1919': { lnglat: P.aydin, icon: 'flag', color: 'greece' },
    } },
  { dir: '030-hungary-strikes-north', id: 'hungary-strikes-north', routes: ['hungarian-red-army-1919-bardejov'],
    routeFiles: {
      // up the valley of the Hernád to Košice and Prešov, and over the low hills to Bardejov
      'hungarian-red-army-1919-bardejov': route(
        'The Hungarian Red Army goes north from Miskolc by Košice to Bardejov, May – June 1919', 'hungary',
        [P.miskolc, [21.00, 48.27], [21.21, 48.50], P.kosice, P.presov, [21.32, 49.06], [21.31, 49.16], P.bardejov]),
    },
    markers: {
      'budapest-may-1919': { lnglat: P.budapest, icon: 'landmark', color: 'hungary' },
      'miskolc-may-1919': { lnglat: P.miskolc, icon: 'flag', color: 'hungary' },
      'kosice-june-1919': { lnglat: P.kosice, icon: 'flag', color: 'hungary' },
      'presov-june-1919': { lnglat: P.presov, icon: 'flag', color: 'hungary' },
      'bardejov-june-1919': { lnglat: P.bardejov, icon: 'flag', color: 'hungary' },
      'levice-june-1919': { lnglat: P.levice, icon: 'flag', color: 'hungary' },
    } },
  { dir: '040-landeswehr-takes-riga', id: 'landeswehr-takes-riga', routes: ['landeswehr-1919-riga'],
    routeFiles: {
      // from the river south of the lake of Babīte to the bridges
      'landeswehr-1919-riga': route('The Landeswehr goes from Kalnciems on the Lielupe to Riga, 22 May 1919',
        'landeswehr', [P.kalnciems, [23.80, 56.86], [23.98, 56.92], P.bridges]),
    },
    markers: {
      'jelgava-may-1919': { lnglat: P.jelgava, icon: 'shield', color: 'landeswehr' },
      'kalnciems-may-1919': { lnglat: P.kalnciems, icon: 'flag', color: 'landeswehr' },
      'daugava-bridges-may-1919': { lnglat: P.bridges, icon: 'waves', color: 'landeswehr' },
      'jurmala-may-1919': { lnglat: P.jurmala, icon: 'flag', color: 'landeswehr' },
    } },
  { dir: '050-chortkiv-offensive', id: 'chortkiv-offensive',
    // the two Ukrainian columns march in the same days
    routes: [['ukrainian-galician-army-1919-berezhany', 'ukrainian-galician-army-1919-ternopil'],
      'polish-army-1919-zbruch'],
    routeFiles: {
      // north-west from Buchach, straight between the towns but for a bend by Pidhaitsi
      'ukrainian-galician-army-1919-berezhany': route(
        'The Ukrainian Galician Army goes from Chortkiv by Buchach to Berezhany, June 1919', 'ukraine',
        [P.chortkiv, P.buchach, [25.13, 49.27], P.berezhany]),
      // north up the valley of the Seret by Terebovlia
      'ukrainian-galician-army-1919-ternopil': route(
        'The Ukrainian Galician Army goes from Chortkiv to Ternopil, June 1919', 'ukraine',
        [P.chortkiv, [25.70, 49.30], P.ternopil]),
      // straight across the land won: no source gives the road
      'polish-army-1919-zbruch': route('The Polish army goes from Yanchyn to the Zbruch, June – July 1919', 'poland',
        [P.yanchyn, P.zbruch]),
    },
    markers: {
      'chortkiv-june-1919': { lnglat: P.chortkiv, icon: 'flag', color: 'ukraine' },
      'ternopil-june-1919': { lnglat: P.ternopil, icon: 'swords', color: 'ukraine' },
      'berezhany-june-1919': { lnglat: P.berezhany, icon: 'flag', color: 'ukraine' },
      'yanchyn-june-1919': { lnglat: P.yanchyn, icon: 'swords', color: 'poland' },
      'lwow-june-1919': { lnglat: P.lwow, icon: 'shield', color: 'poland' },
      'zbruch-july-1919': { lnglat: P.zbruch, icon: 'waves', color: 'ukraine' },
    } },
  { dir: '060-cesis', id: 'cesis', routes: ['landeswehr-1919-retreat-jugla'],
    routeFiles: {
      // down the valley of the Gauja by Sigulda, the way of the road and the railway to Riga
      'landeswehr-1919-retreat-jugla': route(
        'The Landeswehr and the Iron Division fall back from Cēsis by Inčukalns to the Jugla, 23 – 27 June 1919',
        'landeswehr', [P.cesis, [25.07, 57.23], [24.86, 57.155], P.incukalns, [24.45, 57.03], P.jugla]),
    },
    markers: {
      'cesis-june-1919': { lnglat: P.cesis, icon: 'flag', color: 'latvia' },
      'limbazi-june-1919': { lnglat: P.limbazi, icon: 'shield', color: 'latvia' },
      'straupe-june-1919': { lnglat: P.straupe, icon: 'swords', color: 'landeswehr' },
      'incukalns-june-1919': { lnglat: P.incukalns, icon: 'shovel', color: 'landeswehr' },
      'jugla-june-1919': { lnglat: P.jugla, icon: 'shield', color: 'landeswehr' },
      'riga-july-1919': { lnglat: P.riga, icon: 'flag', color: 'landeswehr' },
    } },
  { dir: '070-scapa-flow', id: 'scapa-flow', routes: [], routeFiles: {},
    markers: { 'scapa-flow-june-1919': { lnglat: [-3.05, 58.90], icon: 'ship', color: 'germany' } } },
  { dir: '080-treaty-of-versailles', id: 'treaty-of-versailles', routes: [], routeFiles: {},
    markers: {
      'alsace-lorraine-june-1919': { lnglat: [7.4, 48.5], icon: 'flag', color: 'france' },
      'saar-june-1919': { lnglat: [6.95, 49.4], icon: 'scale', color: 'undecided' },
      'rhineland-june-1919': { lnglat: [7.0, 50.6], icon: 'shield-off', color: 'germany' },
      'schleswig-june-1919': { lnglat: [9.2, 54.9], icon: 'vote', color: 'undecided' },
      'polish-corridor-june-1919': { lnglat: [18.1, 53.7], icon: 'flag', color: 'poland' },
      'danzig-june-1919': { lnglat: [18.65, 54.35], icon: 'anchor', color: 'undecided' },
      'upper-silesia-june-1919': { lnglat: [18.4, 50.4], icon: 'vote', color: 'undecided' },
    } },
];

const read = f => (fs.existsSync(f) ? parse(fs.readFileSync(f, 'utf8')) ?? {} : {});
const plan = f => read(`${STORY}/.plan/030-versailles/${f}.yaml`);
const planPages = plan('pages'), planMap = plan('map'), planText = plan('text');
const texts = planText.pages ?? planText;
const textOf = id => (Array.isArray(texts) ? texts.find(x => x.id === id) : texts[id]);
const patches = read(`${STORY}/.plan/zone-patches.yaml`), stages = read(`${STORY}/.plan/stages.yaml`);

// The plan's zones, then those the patches add, then each stage in the place of its zone.
const zonesOf = id => {
  const zones = [...planMap[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!zones.includes(z)) zones.push(z);
  return zones.map(z => Object.entries(stages).find(([, s]) => s.zone === z && s.pages.includes(id))?.[0] ?? z);
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m, planned, image) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n`;
  if (image) s += `  image: ${image}\n`;
  return s + `  label: ${q(planned.name)}\n  note: ${q(planned.note)}\n`;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Versailles"\n');
for (const p of pages) {
  const pp = planPages.find(x => x.id === p.id), pm = planMap[p.id];
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\nwhen: ${pp.when}\nbbox: [${pm.bbox.join(', ')}]\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(p.routes)}\nmarkers: ${list(pp.markers)}\n`;
  if (pp.battles.length) y += `battle: ${pp.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + textOf(p.id).sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  const imageOf = id => textOf(p.id).images?.find(i => i.on === `marker ${id}`)?.name;
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + pp.markers.map(id => yamlMarker(id, p.markers[id], pm.markers[id], imageOf(id))).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'),
      JSON.stringify({ ...f, properties: { id, ...f.properties } }) + '\n');
  }
}
console.log('section 030: wrote', pages.length, 'pages');
