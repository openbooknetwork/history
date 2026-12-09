// Writes the page files, routes and markers of section 060, sarajevo. Run from the repo root:
//   node content/ww1-road-to-war/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-road-to-war/.plan/060-sarajevo/{pages,map,battles,text}.yaml. The zones are the map
// keeper's (zones.mjs); this script lists them as map.yaml gives them and draws none. The one marker that pages of
// different `when` share, vienna-july-1914, stands in shared/markers.yaml with a label and no note, in the block of
// this section, which this script writes again.
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';

const STORY = 'content/ww1-road-to-war';
const PLAN = `${STORY}/.plan/060-sarajevo`;
const SEC = `${STORY}/pages/060-sarajevo`;
const HEAD = '# Written by content/ww1-road-to-war/.plans/pages060.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: each town's article.
const P = {
  belgrade: [20.457, 44.817], sabac: [19.69, 44.756], loznica: [19.225, 44.534], tuzla: [18.676, 44.538],
  sarajevo: [18.413, 43.856], vienna: [16.373, 48.208], berlin: [13.405, 52.52], potsdam: [13.06, 52.40],
  budapest: [19.04, 47.498], badIschl: [13.62, 47.711], stPetersburg: [30.31, 59.94], kronstadt: [29.77, 59.99],
  // reconstruction (map.yaml): no source places the island; it stands in the Drina by Loznica, on the way west
  // from the town into Bosnia
  isakovicIsland: [19.18, 44.55],
  // Sarajevo, along the north bank of the Miljacka (the Appel Quay), west to east
  quayWest: [18.4062, 43.8556], quayMid: [18.4150, 43.8566], appelQuay: [18.4185, 43.8572],
  cumurija: [18.4242, 43.8579], latinBridge: [18.4289, 43.8579], townHall: [18.4340, 43.8591],
};
// The Sava from Belgrade upstream to Šabac (by Ostružnica and Obrenovac), then the railway by Lešnica to Loznica.
const SAVA = [[20.33, 44.74], [20.20, 44.665], [20.06, 44.70], [19.90, 44.74]];
const RAIL = [[19.52, 44.69], [19.31, 44.65]];

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// Shared by pages of different `when`: a label and no note (pages.md, Zones and markers from page to page).
const SHARED = {
  'vienna-july-1914': { lnglat: P.vienna, icon: 'landmark', color: 'austria-hungary', label: 'Vienna' },
};

const pages = [
  { dir: '010-the-plot', id: 'the-plot',
    routes: ['assassins-may-1914'],
    routeFiles: {
      // the stations of map.yaml: by the Sava to Šabac and the railway to Loznica; straight from the island to
      // Tuzla and on to Sarajevo, as no source gives the paths between them
      'assassins-may-1914': route('Princip and Grabež take the weapons from Belgrade to Sarajevo, May – June 1914', 'serbia',
        [P.belgrade, ...SAVA, P.sabac, ...RAIL, P.loznica, P.isakovicIsland, P.tuzla, P.sarajevo]),
    },
    markers: {
      'belgrade-may-1914': { lnglat: P.belgrade, icon: 'landmark', color: 'serbia', label: 'Belgrade',
        image: 'dragutin-dimitrijevic-apis', note: 'Black Hand men arm and train the three, May 1914' },
      'sabac': { lnglat: P.sabac, icon: 'map-pin', color: 'serbia', label: 'Šabac',
        note: 'Major Popović passes the three on, end of May 1914' },
      'loznica': { lnglat: P.loznica, icon: 'map-pin', color: 'serbia', label: 'Loznica',
        note: 'The three reach the Drina frontier, 29 May 1914' },
      'isakovic-island': { lnglat: P.isakovicIsland, icon: 'waves', color: 'serbia', label: "Isaković's Island",
        note: 'Princip and Grabež cross into Bosnia, 1 June 1914' },
      'tuzla': { lnglat: P.tuzla, icon: 'house', color: 'austria-hungary', label: 'Tuzla',
        note: 'The weapons are left with Miško Jovanović, 3 June 1914' },
      'sarajevo-june-1914': { lnglat: P.sarajevo, icon: 'landmark', color: 'austria-hungary', label: 'Sarajevo',
        image: 'princip-cabrinovic-grabez', note: 'Ilić hides the weapons fetched from Tuzla, June 1914' },
    } },
  { dir: '020-sarajevo-28-june', id: 'sarajevo-28-june',
    routes: ['motorcade-to-town-hall', 'motorcade-from-town-hall'],
    routeFiles: {
      // reconstruction: from the west end of the frame along the quay, past the Ćumurija Bridge, to the Town Hall
      'motorcade-to-town-hall': route('The archduke’s cars drive along the Appel Quay to the Town Hall, 28 June 1914', 'austria-hungary',
        [P.quayWest, P.quayMid, P.appelQuay, P.cumurija, P.latinBridge, P.townHall]),
      // back west along the quay to the corner at the Latin Bridge, where the car stopped; nothing after the shots
      'motorcade-from-town-hall': route('The cars drive back along the quay to the Latin Bridge, 28 June 1914', 'austria-hungary',
        [P.townHall, [P.latinBridge[0], P.latinBridge[1] + 0.0002], [P.latinBridge[0], P.latinBridge[1] + 0.0006]]),
    },
    markers: {
      'appel-quay': { lnglat: P.appelQuay, icon: 'users', color: 'austria-hungary', label: 'Appel Quay',
        note: 'Ilić posts the assassins along the route, 28 June 1914' },
      'cumurija-bridge': { lnglat: P.cumurija, icon: 'flame', color: 'austria-hungary', label: 'Ćumurija Bridge',
        note: "Čabrinović's bomb misses the archduke's car, 28 June 1914" },
      'town-hall': { lnglat: P.townHall, icon: 'landmark', color: 'austria-hungary', label: 'Town Hall',
        image: 'franz-ferdinand-sophie-town-hall', note: "The archduke breaks into the mayor's speech, 28 June 1914" },
      'latin-bridge': { lnglat: P.latinBridge, icon: 'target', color: 'austria-hungary', label: 'Latin Bridge',
        image: 'latin-bridge-corner', note: 'Princip fires twice at the stopped car, 28 June 1914' },
    } },
  { dir: '030-the-blank-cheque', id: 'the-blank-cheque',
    routes: ['hoyos-july-1914'],
    routeFiles: {
      // straight, as no source gives Hoyos's way
      'hoyos-july-1914': route('Hoyos takes the letter from Vienna to Berlin, 4–5 July 1914', 'austria-hungary',
        [P.vienna, P.berlin]),
    },
    markers: {
      'vienna-july-1914': 'shared',
      'berlin-july-1914': { lnglat: P.berlin, icon: 'landmark', color: 'germany', label: 'Berlin',
        note: 'Bethmann Hollweg repeats the promise, 6 July 1914' },
      'potsdam': { lnglat: P.potsdam, icon: 'crown', color: 'germany', label: 'Potsdam',
        image: 'new-palace-potsdam-1914', note: 'Wilhelm II promises full support after lunch, 5 July 1914' },
    } },
  { dir: '040-vienna-decides', id: 'vienna-decides',
    routes: [], routeFiles: {},
    markers: {
      'vienna-council-july-1914': { lnglat: P.vienna, icon: 'landmark', color: 'austria-hungary', label: 'Vienna',
        note: 'Ministers want an ultimatum made to be refused, 7 July 1914' },
      'budapest': { lnglat: P.budapest, icon: 'landmark', color: 'austria-hungary', label: 'Budapest',
        image: 'istvan-tisza', note: 'Tisza goes back after the council and holds out, July 1914' },
      'bad-ischl': { lnglat: P.badIschl, icon: 'crown', color: 'austria-hungary', label: 'Bad Ischl',
        image: 'kaiservilla-bad-ischl', note: 'Franz Joseph at his summer rest, from 7 July 1914' },
    } },
  { dir: '050-the-ultimatum', id: 'the-ultimatum',
    routes: [], routeFiles: {},
    markers: {
      'st-petersburg-july-1914': { lnglat: P.stPetersburg, icon: 'landmark', color: 'russia', label: 'St Petersburg',
        image: 'poincare-in-russia-1914', note: 'Poincaré visits Nicholas II, 20–23 July 1914' },
      'kronstadt-july-1914': { lnglat: P.kronstadt, icon: 'anchor', color: 'russia', label: 'Kronstadt',
        note: 'Poincaré lands, 20 July, and sails, 23 July 1914' },
      'belgrade-july-1914': { lnglat: P.belgrade, icon: 'scroll-text', color: 'serbia', label: 'Belgrade',
        image: 'giesl-von-gieslingen', note: 'Giesl hands in the ultimatum, 6 p.m., 23 July 1914' },
      'vienna-july-1914': 'shared',
    } },
];

const read = f => yamlLoad(fs.readFileSync(`${PLAN}/${f}`, 'utf8'));
const planPages = Object.fromEntries(read('pages.yaml').map(p => [p.id, p]));
const map = read('map.yaml');
const text = read('text.yaml');

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30) throw new Error(`${id}: label over 30 characters`);
  if (m.note && m.note.length > 60) throw new Error(`${id}: note over 60 characters (${m.note.length})`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Sarajevo"\n');
for (const p of pages) {
  const plan = planPages[p.id], m = map[p.id];
  const order = Object.keys(p.markers);
  if (order.join() !== plan.markers.join()) throw new Error(`${p.id}: markers differ from pages.yaml`);
  const planned = (m.routes ?? []).map(r => r.id);
  if (planned.join() !== p.routes.join()) throw new Error(`${p.id}: routes differ from map.yaml`);
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(plan.title)}\ndate: ${q(plan.date)}\nwhen: ${plan.when instanceof Date ? plan.when.toISOString().slice(0, 10) : plan.when}\n` +
    `bbox: [${m.bbox.join(', ')}]\nzones: ${list(m.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(order)}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text.pages?.[p.id]?.sources?.map(s => `  - ${q(s)}\n`).join('')
    ?? (() => { throw new Error('no sources for ' + p.id); })();
  fs.writeFileSync(file, y);
  const own = Object.entries(p.markers).filter(([, v]) => v !== 'shared');
  const mfile = path.join(dir, 'markers.yaml');
  if (own.length) fs.writeFileSync(mfile, HEAD + own.map(([id, v]) => yamlMarker(id, v)).join(''));
  const rdir = path.join(dir, 'routes');
  if (Object.keys(p.routeFiles).length) {
    fs.mkdirSync(rdir, { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles)) {
      fs.writeFileSync(path.join(rdir, id + '.geojson'), JSON.stringify({ ...f, properties: { id, ...f.properties } }) + '\n');
    }
  }
}

// The section's block of shared/markers.yaml, between its two comment lines.
const SHARED_FILE = `${STORY}/shared/markers.yaml`;
const open = '# --- section 060: written by content/ww1-road-to-war/.plans/pages060.mjs, change it there ---\n';
const close = '# --- end of section 060 ---\n';
const block = open + Object.entries(SHARED).map(([id, v]) => yamlMarker(id, v)).join('') + close;
let shared = fs.existsSync(SHARED_FILE) ? fs.readFileSync(SHARED_FILE, 'utf8') : '';
const a = shared.indexOf(open), b = shared.indexOf(close);
shared = a >= 0 && b > a ? shared.slice(0, a) + block + shared.slice(b + close.length) : shared + block;
fs.writeFileSync(SHARED_FILE, shared);
console.log('section 060: wrote', pages.length, 'pages');
