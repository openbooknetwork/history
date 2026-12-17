// Writes the page files, routes and markers of section 040, the-balkan-wars. Run from the repo root:
//   node content/ww1-road-to-war/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-road-to-war/.plan/040-the-balkan-wars/{pages,map,battles,text}.yaml. The zones are
// the map keeper's (zones.mjs); this script lists them as map.yaml gives them and draws none. Two markers that pages
// of different `when` share, sofia-1912 and constantinople-1912, stand in shared/markers.yaml with a label and no note,
// in the block of this section, which this script writes again.
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';

const STORY = 'content/ww1-road-to-war';
const PLAN = `${STORY}/.plan/040-the-balkan-wars`;
const SEC = `${STORY}/pages/040-the-balkan-wars`;
const HEAD = '# Written by content/ww1-road-to-war/.plans/pages040.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the zone generator's points (zones.mjs) where it has the town, else the town's article.
const P = {
  sofia: [23.32, 42.70], belgrade: [20.46, 44.82], athens: [23.73, 37.98], cetinje: [18.92, 42.39],
  constantinople: [28.97, 41.01], skopje: [21.43, 42.00], kirkKilisse: [27.23, 41.74], kumanovo: [21.71, 42.13],
  luleBurgas: [27.35, 41.40], adrianople: [26.56, 41.68], salonika: [22.94, 40.64], catalca: [28.46, 41.14],
  valona: [19.49, 40.47], janina: [20.85, 39.67], scutari: [19.51, 42.07], enos: [26.08, 40.72], midia: [28.07, 41.62],
  kilkis: [22.87, 40.99], dojran: [22.71, 41.18], silistra: [27.26, 44.10], bucharest: [26.10, 44.43],
  kavala: [24.40, 40.94], dedeagatch: [25.87, 40.85], doxato: [24.24, 41.10], vienna: [16.37, 48.21],
  debar: [20.52, 41.52], djakova: [20.43, 42.38],
  vranje: [21.90, 42.55], presevo: [21.65, 42.31], pristina: [21.17, 42.67], stip: [22.20, 41.74],
  // a river and no town: its middle course between Kočani (22.41, 41.92) and Štip (22.20, 41.74), where 040.33 puts
  // the line; the card of the battle stands at 22.25, 41.80
  bregalnica: [22.30, 41.84],
  // on the road east of Edirne to Constantinople, for the routes' paths: Babaeski, Çorlu and the road north of Silivri
  babaeski: [27.09, 41.43], corlu: [27.80, 41.16], silivriRoad: [28.15, 41.15],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// Shared by pages of different `when`: a label and no note (pages.md, Zones and markers from page to page).
const SHARED = {
  'sofia-1912': { lnglat: P.sofia, icon: 'landmark', color: 'bulgaria', label: 'Sofia' },
  'constantinople-1912': { lnglat: P.constantinople, icon: 'landmark', color: 'ottoman', label: 'Istanbul' },
};

const pages = [
  { dir: '010-the-balkan-league', id: 'the-balkan-league',
    routes: [], routeFiles: {},
    markers: {
      'sofia-1912': 'shared',
      'belgrade-1912': { lnglat: P.belgrade, icon: 'landmark', color: 'serbia', label: 'Belgrade',
        note: 'Nicholas Hartwig steers the Serbo-Bulgarian talks, 1911–12' },
      'athens': { lnglat: P.athens, icon: 'landmark', color: 'greece', label: 'Athens',
        note: 'Greece allies with Bulgaria, May 1912' },
      'cetinje-1912': { lnglat: P.cetinje, icon: 'flag', color: 'montenegro', label: 'Cetinje',
        image: 'nicholas-montenegro-1912', note: 'Montenegro declares war, 8 October 1912' },
      'constantinople-1912': 'shared',
      'skopje': { lnglat: P.skopje, icon: 'map-pin', color: 'ottoman', label: 'Skopje',
        note: 'In the disputed zone left to Nicholas II, March 1912' },
    } },
  // one battle a page (decisions.md, 17 December 2026): Kumanovo and what the Serbs did in Macedonia, then Lule Burgas
  // and what the Bulgarians did in Thrace
  { dir: '020-kumanovo', id: 'kumanovo',
    battle: 'kumanovo-1912',
    routes: ['serbian-first-army-1912'],
    routeFiles: {
      // the towns of 040.59 and 040.11, joined straight, as the plan says
      'serbian-first-army-1912': route('The Serbian First Army marches from Vranje by Kumanovo to Skopje, 20–26 October 1912', 'serbia',
        [P.vranje, P.presevo, P.kumanovo, P.skopje]),
    },
    markers: {
      'pristina-1912': { lnglat: P.pristina, icon: 'flag', color: 'serbia', label: 'Pristina',
        note: 'Serbian Third Army enters, 22 October 1912' },
      'kumanovo': { lnglat: P.kumanovo, icon: 'swords', color: 'serbia', label: 'Kumanovo', rank: 1,
        note: 'Serbs break the Vardar Army, 23–24 October 1912' },
      'skopje-1912': { lnglat: P.skopje, icon: 'flag', color: 'serbia', label: 'Skopje',
        note: 'Serbian First Army enters, 26 October 1912' },
      'stip-1912': { lnglat: P.stip, icon: 'map-pin', color: 'ottoman', label: 'Štip',
        note: 'Ottomans flee this way, 24 October 1912' },
    } },
  { dir: '025-lule-burgas', id: 'lule-burgas',
    battle: 'lule-burgas-1912',
    routes: ['ottoman-eastern-army-1912'],
    routeFiles: {
      // the stations of 040.9 and 040.13; the path between them follows the road from Lüleburgaz by Çorlu to Çatalca
      'ottoman-eastern-army-1912': route('The Ottoman Eastern Army falls back from Kırklareli by Lüleburgaz to the Çatalca lines, October – November 1912', 'ottoman',
        [P.kirkKilisse, [27.30, 41.58], P.luleBurgas, [27.58, 41.28], P.corlu, P.silivriRoad, P.catalca]),
    },
    markers: {
      'kirk-kilisse': { lnglat: P.kirkKilisse, icon: 'flag', color: 'bulgaria', label: 'Kırklareli',
        note: 'Bulgarian Third Army takes the abandoned town, Oct 1912' },
      'lule-burgas': { lnglat: P.luleBurgas, icon: 'swords', color: 'bulgaria', label: 'Lüleburgaz', rank: 1,
        note: 'Bulgarians win, 28 October – 2 November 1912' },
      'adrianople-1912': { lnglat: P.adrianople, icon: 'shield', color: 'ottoman', label: 'Edirne',
        image: 'adrianople-siege-1912', note: 'Besieged by the Bulgarian Second Army, autumn 1912' },
      'constantinople-1912': 'shared',
    } },
  { dir: '030-salonika-and-chataldzha', id: 'salonika-and-chataldzha',
    routes: [], routeFiles: {},
    markers: {
      'salonika-1912': { lnglat: P.salonika, icon: 'flag', color: 'greece', label: 'Thessaloniki',
        image: 'salonika-1912-greek-entry', note: 'Surrenders to the Greek army, 8–9 November 1912' },
      'chataldzha': { lnglat: P.catalca, icon: 'shield', color: 'ottoman', label: 'Çatalca',
        note: 'Bulgarian attack on the lines thrown back, 17 November 1912' },
      'constantinople-1912': 'shared',
      'valona': { lnglat: P.valona, icon: 'flag', color: 'albania', label: 'Vlorë',
        image: 'valona-1912-proclamation', note: 'Albania proclaimed independent, 28 November 1912' },
    } },
  { dir: '040-adrianople-janina-scutari', id: 'adrianople-janina-scutari',
    routes: [], routeFiles: {},
    markers: {
      'constantinople-1913': { lnglat: P.constantinople, icon: 'landmark', color: 'ottoman', label: 'Istanbul',
        image: 'enver-bey-1913', note: 'Young Turk coup overthrows Kâmil Pasha, 23 January 1913' },
      'janina': { lnglat: P.janina, icon: 'flag', color: 'greece', label: 'Ioannina',
        note: 'Falls to the Greeks after Bizani, 6 March 1913' },
      'adrianople-1913': { lnglat: P.adrianople, icon: 'flag', color: 'bulgaria', label: 'Edirne',
        image: 'adrianople-1913-fall', note: 'Taken by storm by Bulgarians and Serbs, 26 March 1913' },
      'scutari': { lnglat: P.scutari, icon: 'flag', color: 'albania', label: 'Shkodër',
        note: 'Surrenders to Montenegro, April 1913; left to Albania' },
      'enos': { lnglat: P.enos, icon: 'map-pin', color: 'ottoman', label: 'Enez',
        note: 'Aegean end of the Enos–Midia line, 30 May 1913' },
      'midia': { lnglat: P.midia, icon: 'map-pin', color: 'ottoman', label: 'Kıyıköy',
        note: 'Black Sea end of the Enos–Midia line, 30 May 1913' },
    } },
  { dir: '050-the-second-balkan-war', id: 'the-second-balkan-war',
    battle: 'bregalnica-1913',
    routes: ['greek-army-1913', 'ottoman-army-1913'],
    routeFiles: {
      // the two places of 040.35, joined straight north up the Kilkis plain to Dojran
      'greek-army-1913': route('The Greek army takes Kilkis and marches on past Dojran, July 1913', 'greece',
        [P.kilkis, P.dojran]),
      // the stations of 040.37, by the road from Çatalca by Çorlu, Lüleburgaz and Babaeski to Edirne
      'ottoman-army-1913': route('The Ottoman army marches out of the Çatalca lines by Lüleburgaz to Edirne, July 1913', 'ottoman',
        [P.catalca, P.silivriRoad, P.corlu, [27.58, 41.28], P.luleBurgas, P.babaeski, P.adrianople]),
    },
    markers: {
      'bregalnica': { lnglat: P.bregalnica, icon: 'swords', color: 'serbia', label: 'Bregalnica',
        note: 'Serbs throw back the Bulgarian Fourth Army, July 1913' },
      'kilkis': { lnglat: P.kilkis, icon: 'flag', color: 'greece', label: 'Kilkis',
        image: 'kilkis-1913', note: 'Greeks take the town after three days, 4 July 1913' },
      'sofia-1912': 'shared',
      'silistra-1913': { lnglat: P.silistra, icon: 'flag', color: 'romania', label: 'Silistra',
        note: 'Romania seizes the fortress, night of 10 July 1913' },
      'adrianople-retaken': { lnglat: P.adrianople, icon: 'flag', color: 'ottoman', label: 'Edirne',
        note: 'Ottomans retake the town the Bulgarians left, July 1913' },
    } },
  { dir: '060-the-treaty-of-bucharest', id: 'the-treaty-of-bucharest',
    routes: [], routeFiles: {},
    markers: {
      'bucharest-1913': { lnglat: P.bucharest, icon: 'scroll-text', color: 'romania', label: 'Bucharest',
        note: 'Treaty of Bucharest signed, 10 August 1913' },
      'adrianople-returned': { lnglat: P.adrianople, icon: 'scroll-text', color: 'ottoman', label: 'Edirne',
        note: 'Left to the Ottomans by Bulgaria, September 1913' },
      'kavala': { lnglat: P.kavala, icon: 'anchor', color: 'greece', label: 'Kavala',
        note: 'Kept by Greece at Bucharest, August 1913' },
      'silistra': { lnglat: P.silistra, icon: 'flag', color: 'romania', label: 'Silistra',
        note: 'Goes to Romania with southern Dobruja, August 1913' },
      'dedeagatch': { lnglat: P.dedeagatch, icon: 'anchor', color: 'bulgaria', label: 'Alexandroupoli',
        note: "Bulgaria's one port on the Aegean, August 1913" },
      'kilkis-burned': { lnglat: P.kilkis, icon: 'flame', color: 'greece', label: 'Kilkis',
        note: 'Burned by the Greek army, July 1913' },
      'doxato': { lnglat: P.doxato, icon: 'flame', color: 'greece', label: 'Doxato',
        image: 'carnegie-report-refugees', note: 'Burned, and a massacre, in a Bulgarian attack, 1913' },
    } },
  { dir: '070-vienna-s-ultimatum', id: 'vienna-s-ultimatum',
    routes: [], routeFiles: {},
    markers: {
      'vienna-1913': { lnglat: P.vienna, icon: 'landmark', color: 'austria-hungary', label: 'Vienna',
        image: 'berchtold-portrait', note: "Leopold Berchtold's note sent to Belgrade, 18 October 1913" },
      'belgrade-1913': { lnglat: P.belgrade, icon: 'landmark', color: 'serbia', label: 'Belgrade',
        image: 'pasic-1913', note: 'Serbia yields and orders its troops out, October 1913' },
      'dibra': { lnglat: P.debar, icon: 'flag', color: 'serbia', label: 'Debar',
        note: 'Serbs cross the border beyond it into Albania, autumn 1913' },
      'djakova': { lnglat: P.djakova, icon: 'map-pin', color: 'montenegro', label: 'Gjakova',
        note: "Left to the Serb states on Albania's border, 1913" },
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Balkan Wars"\n');
for (const p of pages) {
  const plan = planPages[p.id], m = map[p.id];
  const order = Object.keys(p.markers);
  if (order.join() !== plan.markers.join()) throw new Error(`${p.id}: markers differ from pages.yaml`);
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
const open = '# --- section 040: written by content/ww1-road-to-war/.plans/pages040.mjs, change it there ---\n';
const close = '# --- end of section 040 ---\n';
const block = open + Object.entries(SHARED).map(([id, v]) => yamlMarker(id, v)).join('') + close;
let shared = fs.existsSync(SHARED_FILE) ? fs.readFileSync(SHARED_FILE, 'utf8') : '';
const a = shared.indexOf(open), b = shared.indexOf(close);
shared = a >= 0 && b > a ? shared.slice(0, a) + block + shared.slice(b + close.length) : shared + block;
fs.writeFileSync(SHARED_FILE, shared);
console.log('section 040: wrote', pages.length, 'pages');
