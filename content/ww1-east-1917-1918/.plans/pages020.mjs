// Writes the page files, routes and markers of section 020, the-kerensky-offensive. Run from the repo root:
//   node content/ww1-east-1917-1918/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-east-1917-1918/.plan/020-the-kerensky-offensive/{pages,map,battles,text}.yaml: titles,
// dates, frames, zones, labels, notes, ranks and sources come from it. The zones are the map keeper's (zones.mjs).
// The marker stanislau stands on two pages, and the engine refuses an id defined twice: it goes into
// shared/markers.yaml with a label and no note, in the block of this section, which this script writes again.
// OUK is Österreich-Ungarns letzter Krieg, vol. 6.
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';

const STORY = 'content/ww1-east-1917-1918';
const PLAN = `${STORY}/.plan/020-the-kerensky-offensive`;
const SEC = `${STORY}/pages/020-the-kerensky-offensive`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// The coordinates of each place's Wikipedia article (fetched 24 December 2026), rounded to 0.001: the English one,
// or the Ukrainian where the English has none, and the Polish for Smorgon.
const P = {
  tarnopol: [25.6, 49.567], lemberg: [24.032, 49.843], zloczow: [24.903, 49.807], brzezany: [24.936, 49.446],
  stanislau: [24.711, 48.923], zborov: [25.15, 49.667], koniuchy: [25.058, 49.561], halicz: [24.729, 49.125],
  kalush: [24.36, 49.044], czernowitz: [25.933, 48.3], husiatyn: [26.194, 49.071], krevo: [26.286, 54.31],
  smorgon: [26.4, 54.483], dvinsk: [26.536, 55.875], vilna: [25.28, 54.687],
  // stations between, all named in the passages
  jamnica: [24.706, 48.983], pawelcze: [24.636, 48.982], majdan: [24.561, 49.008], krylos: [24.689, 49.088],
  harbuzow: [25.199, 49.797], olejow: [25.261, 49.756], jezierna: [25.34, 49.626],
  podhajce: [25.133, 49.269], buczacz: [25.4, 49.083], czortkow: [25.791, 49.008], kopyczynce: [25.913, 49.108],
  ottynia: [24.85, 48.733], kolomea: [25.04, 48.531], zablotow: [25.283, 48.469], sniatyn: [25.567, 48.45],
  // points of the rivers in .plan/ground: the lower Lomnica between Kalush and Halicz, the Zbrucz by Husiatyn
  lomnica: [24.563, 49.093], zbrucz: [26.214, 49.07],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// A marker's colour is the family that holds the place once the page's event is over.
const AH = 'austria-hungary', RO = 'russia-occupied', CP = 'central-powers-occupied';
const SHARED = { stanislau: { lnglat: P.stanislau, icon: 'flag', color: RO, label: 'Stanislau' } };
const pages = [
  { dir: '010-the-guns-open', id: 'the-guns-open', routes: [], routeFiles: {},
    markers: {
      'tarnopol-july': { lnglat: P.tarnopol, icon: 'megaphone', color: RO },
      'lemberg-goal': { lnglat: P.lemberg, icon: 'target', color: AH },
      zloczow: { lnglat: P.zloczow, icon: 'flag', color: AH },
      brzezany: { lnglat: P.brzezany, icon: 'shield', color: AH },
      stanislau: 'shared',
    } },
  { dir: '020-zborov', id: 'zborov', routes: [], routeFiles: {},
    markers: {
      zborov: { lnglat: P.zborov, icon: 'flag', color: RO },
      koniuchy: { lnglat: P.koniuchy, icon: 'flag', color: RO },
      'brzezany-attack': { lnglat: P.brzezany, icon: 'shield', color: AH },
    } },
  { dir: '030-kalush', id: 'kalush',
    // two columns of one army at the same time
    routes: [['eighth-army-1917-halicz', 'eighth-army-1917-kalush']],
    routeFiles: {
      // a reconstruction (map.yaml): by the break at Jamnica (OUK, p. 266) and the heights south of Halicz, west of
      // the Bystrzyca; no source gives the road
      'eighth-army-1917-halicz': route('The Russian Eighth Army takes Halicz, 10 July 1917', 'russia',
        [P.stanislau, P.jamnica, [24.69, 49.04], P.krylos, P.halicz]),
      // the road from Stanislau to Kalush, along which OUK (p. 267-270) has the fighting: over the Pawelcze hollow to
      // Majdan, over the Lomnica and into the town from the south-east by Podmichale (p. 274)
      'eighth-army-1917-kalush': route('The Russian Eighth Army takes Kalush, 11 July 1917', 'russia',
        [P.stanislau, P.pawelcze, P.majdan, [24.45, 49.024], P.kalush]),
    },
    markers: {
      stanislau: 'shared',
      halicz: { lnglat: P.halicz, icon: 'castle', color: RO },
      kalush: { lnglat: P.kalush, icon: 'flag', color: AH },
      lomnica: { lnglat: P.lomnica, icon: 'waves' },
    } },
  { dir: '040-tarnopol', id: 'tarnopol',
    // two German columns at the same time, then the Austro-Hungarian army in the south
    routes: [['zloczow-group-1917-tarnopol', 'south-army-1917-husiatyn'], 'third-army-1917-czernowitz'],
    routeFiles: {
      // a reconstruction (map.yaml): over the upper Seret at Harbuzów, south-east by Olejów (OUK, p. 295-296), past
      // Jezierna and along the road to Tarnopol (p. 298)
      'zloczow-group-1917-tarnopol': route('The Germans break through to Tarnopol, 19 – 25 July 1917', 'germany',
        [P.zloczow, [25.05, 49.82], P.harbuzow, P.olejow, [25.31, 49.69], P.jezierna, [25.47, 49.592], P.tarnopol]),
      // a reconstruction (map.yaml): by the towns of OUK, p. 305-313, the last of them Kopyczyńce; straight between them
      'south-army-1917-husiatyn': route('The German South Army reaches the Zbrucz, July 1917', 'germany',
        [P.brzezany, P.podhajce, P.buczacz, P.czortkow, P.kopyczynce, P.husiatyn]),
      // a reconstruction (map.yaml): over the Lomnica to Stanislau, by Ottynia to Kolomea, and down the
      // Prut by Zabłotów and Sniatyn (OUK, p. 309-324)
      'third-army-1917-czernowitz': route(
        'The Austro-Hungarian Third Army advances to Czernowitz, 23 July – 3 August 1917', 'austria-hungary',
        [P.kalush, [24.45, 49.024], P.majdan, P.pawelcze, P.stanislau, P.ottynia, P.kolomea, P.zablotow, P.sniatyn,
          P.czernowitz]),
    },
    markers: {
      'zborov-break': { lnglat: P.zborov, icon: 'zap', color: AH },
      'tarnopol-lost': { lnglat: P.tarnopol, icon: 'flag', color: AH },
      'stanislau-lost': { lnglat: P.stanislau, icon: 'flag', color: AH },
      // These two notes name the army, where the plan's do not: the names check takes the month "August" alone for
      // August von Mackensen. Once it knows a month, the plan's notes can stand again.
      zbrucz: { lnglat: P.zbrucz, icon: 'waves', note: 'The old border, where the German pursuit ends in August 1917' },
      'czernowitz-lost': { lnglat: P.czernowitz, icon: 'landmark', color: AH,
        note: 'Taken by the Austro-Hungarian army, 3 August 1917' },
    } },
  { dir: '050-smorgon-and-dvinsk', id: 'smorgon-and-dvinsk', routes: [], routeFiles: {},
    markers: {
      smorgon: { lnglat: P.smorgon, icon: 'shield', color: 'russia' },
      krevo: { lnglat: P.krevo, icon: 'castle', color: CP },
      'dvinsk-attack': { lnglat: P.dvinsk, icon: 'flag', color: 'russia' },
      'vilna-goal': { lnglat: P.vilna, icon: 'target', color: CP },
    } },
];

const read = f => yamlLoad(fs.readFileSync(path.join(PLAN, f), 'utf8'));
const planPages = Object.fromEntries(read('pages.yaml').map(p => [p.id, p]));
const map = read('map.yaml');
const text = read('text.yaml');
const battles = Object.fromEntries(read('battles.yaml').map(b => [b.page, b.id]));

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Kerensky Offensive"\n');
for (const p of pages) {
  const plan = planPages[p.id], m = map[p.id];
  const order = Object.keys(p.markers);
  if (order.join() !== plan.markers.join()) throw new Error(`${p.id}: markers differ from pages.yaml`);
  const planned = (m.routes ?? []).map(r => r.id);
  if (p.routes.flat().join() !== planned.join()) throw new Error(`${p.id}: routes differ from map.yaml`);
  const own = Object.entries(p.markers).filter(([, v]) => v !== 'shared');
  for (const [id, v] of own) {
    const { name, note, rank } = m.markers[id];
    const image = (text.pages[p.id].images ?? []).find(i => i.on === `marker ${id}`)?.name;
    Object.assign(v, { label: name, note: v.note ?? note, rank, image });
  }
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const when = plan.when instanceof Date ? plan.when.toISOString().slice(0, 10) : plan.when;
  let y = HEAD + `title: ${q(plan.title)}\ndate: ${q(plan.date)}\nwhen: ${when}\n` +
    `bbox: [${m.bbox.join(', ')}]\nzones: ${list(m.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(order)}\n`;
  if (battles[p.id]) y += `battle: ${battles[p.id]}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text.pages[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + own.map(([id, v]) => yamlMarker(id, v)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'),
      JSON.stringify({ ...f, properties: { id, ...f.properties } }) + '\n');
  }
}

// The section's block of shared/markers.yaml, between its two comment lines: the other sections' blocks stay.
const SHARED_FILE = `${STORY}/shared/markers.yaml`;
const open = `# --- section 020: written by ${STORY}/.plans/pages020.mjs, change it there ---\n`;
const close = '# --- end of section 020 ---\n';
const block = open + Object.entries(SHARED).map(([id, v]) => yamlMarker(id, v)).join('') + close;
const shared = fs.existsSync(SHARED_FILE) ? fs.readFileSync(SHARED_FILE, 'utf8') : '';
const a = shared.indexOf(open), b = shared.indexOf(close);
fs.writeFileSync(SHARED_FILE,
  a >= 0 && b > a ? shared.slice(0, a) + block + shared.slice(b + close.length) : shared + block);
console.log('section 020: wrote', pages.length, 'pages');
