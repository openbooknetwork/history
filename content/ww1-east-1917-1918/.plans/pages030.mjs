// Writes the page files, routes and markers of section 030, romania-holds. Run from the repo root:
//   node content/ww1-east-1917-1918/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-east-1917-1918/.plan/030-romania-holds/{pages,map,battles,text}.yaml: titles, days,
// frames, zones, labels, notes, ranks, images and sources are read from it, and this script holds only the places and
// the lines. The zones are the map keeper's (zones.mjs). The section has no phase pages, so its pages are 010 to 030.
// The notes of August stand here and not in the plan's words: story/validators/names_check.py reads the month as the
// first name of August von Mackensen, and passes a note only with a word such as "German", "army" or "group" beside
// it. Each keeps the plan's event and day, and names who acts.
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';

const STORY = 'content/ww1-east-1917-1918';
const PLAN = `${STORY}/.plan/030-romania-holds`;
const SEC = `${STORY}/pages/030-romania-holds`;
const HEAD = '# Written by content/ww1-east-1917-1918/.plans/pages030.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Towns and villages: the coordinates of each one's Romanian Wikipedia article (fetched 24 December 2026), rounded to
// 0.001. Rivers, roads and peaks: OpenStreetMap, the same day.
const P = {
  marasti: [26.845, 46.013], campuri: [26.806, 46.01], soveja: [26.65, 46.0],
  focsani: [27.187, 45.697], garoafa: [27.213, 45.784], tisita: [27.209, 45.843], marasesti: [27.23, 45.88],
  tifesti: [27.083, 45.858], panciu: [27.09, 45.91], straoane: [27.046, 45.935],
  grozesti: [26.623, 46.204],        // the village is named Oituz today
  ocna: [26.62, 46.28], onesti: [26.767, 46.25],
  // the Putna between the mouth of the Lepșa and Tulnici, where the German 218th Division stood on 27 July
  putna: [26.602, 45.929],
  siret: [27.302, 45.869],           // the river east of Mărășești, by the bridges to Cosmești
  // the pass road where it meets the old border of zones.mjs, between Poiana Sărată and Hârja
  oituzPass: [26.461, 46.157],
  // the heights: the Austrian official history gives Coșna 788 m and Ungureana 779 m, OpenStreetMap's peaks 789 and
  // 779; Cireșoaia, 772 m there, is the hill of its Romanian article, not the village of that name south of it
  cosna: [26.605, 46.237], ungureana: [26.538, 46.224], ciresoaia: [26.541, 46.268],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-marasti', id: 'marasti',
    routeFiles: {
      // west from Mărăști by Câmpuri, up the Șușița into the basin, then south-west over the saddle to the Putna
      'romanian-second-army-marasti-1917': route(
        'The Romanian Second Army breaks through to Soveja and the Putna, 24–27 July 1917', 'romania',
        [P.marasti, P.campuri, [26.73, 46.003], P.soveja, [26.617, 45.968], P.putna]),
    },
    markers: {
      'marasti-village': { lnglat: P.marasti, icon: 'flag', color: 'romania' },
      soveja: { lnglat: P.soveja, icon: 'flag', color: 'romania' },
      'upper-putna': { lnglat: P.putna, icon: 'waves' },
    } },
  { dir: '020-marasesti', id: 'marasesti',
    routeFiles: {
      // north by the main road and the railway on the west bank of the Siret; it ends south of the town, never taken
      'german-ninth-army-marasesti-1917': route(
        'The German Ninth Army attacks from Focșani towards Mărășești, 6–19 August 1917', 'germany',
        [P.focsani, P.garoafa, P.tisita, [27.222, 45.866]]),
      // a reconstruction (map.yaml): by Țifești and Panciu; it ends a kilometre short of Muncelu [27.034, 45.951],
      // since the history does not say the village was taken
      'alpine-corps-panciu-1917': route(
        'The German Alpine Corps takes Panciu and attacks towards Muncelu, 11–28 August 1917', 'germany',
        [P.focsani, [27.125, 45.79], P.tifesti, P.panciu, P.straoane, [27.041, 45.942]]),
      // a reconstruction (map.yaml): over the river east of the town, no crossing being named
      'romanian-first-army-marasesti-1917': route(
        'The Romanian First Army crosses the Siret to close the line, 6 August 1917', 'romania',
        [[27.325, 45.872], P.siret, [27.265, 45.874], P.marasesti]),
    },
    markers: {
      focsani: { lnglat: P.focsani, icon: 'flag', color: 'central-powers-occupied' },
      panciu: { lnglat: P.panciu, icon: 'flag', color: 'central-powers-occupied',
        note: 'Taken by the German Alpine Corps, 12 August 1917' },
      'marasesti-town': { lnglat: P.marasesti, icon: 'shield', color: 'romania',
        note: 'The German army is stopped at its edge, 19 August 1917' },
      'siret-crossings': { lnglat: P.siret, icon: 'waves',
        note: 'The German army never gets across, August 1917' },
    } },
  { dir: '030-oituz', id: 'oituz',
    routeFiles: {
      // the pass road, today's DN11, by Hârja and Ferestrău to the west end of Grozești
      'benigni-corps-oituz-1917': route(
        'The VIII Corps of the Austro-Hungarian army attacks down the pass road to Grozești, 8–11 August 1917',
        'austria-hungary',
        [P.oituzPass, [26.473, 46.168], [26.483, 46.18], [26.503, 46.189], [26.519, 46.197], [26.543, 46.208],
          [26.575, 46.202], [26.602, 46.208]]),
      // the ridge north of the valley: the Ungureana, stormed on 8 August, then Coșna
      'german-117th-division-cosna-1917': route(
        'The German 117th Division attacks along the ridge to Coșna, 8–11 August 1917', 'germany',
        [P.oituzPass, [26.474, 46.186], [26.503, 46.21], P.ungureana, [26.573, 46.232], P.cosna]),
      // a reconstruction (map.yaml): down the road from Onești, today's DN11, to Grozești
      'romanian-reserves-oituz-1917': route(
        'Reserves of the Romanian army come up from Onești and retake Grozești, 11 August 1917', 'romania',
        [P.onesti, [26.749, 46.24], [26.723, 46.228], [26.701, 46.216], [26.68, 46.213], [26.649, 46.21], P.grozesti]),
    },
    markers: {
      'oituz-pass': { lnglat: P.oituzPass, icon: 'mountain', color: 'austria-hungary',
        note: "Gerok's group attacks down the pass road, 8 August 1917" },
      grozesti: { lnglat: P.grozesti, icon: 'shield', color: 'romania',
        note: 'Honvéd driven out by the Romanian army, 11 August 1917' },
      cosna: { lnglat: P.cosna, icon: 'mountain', color: 'central-powers-occupied',
        note: 'The German army takes it for good, 19 August 1917' },
      ciresoaia: { lnglat: P.ciresoaia, icon: 'mountain', color: 'central-powers-occupied',
        note: "Taken by the Honvéd, Hungary's home army, 11 August 1917" },
      'targu-ocna': { lnglat: P.ocna, icon: 'landmark', color: 'romania',
        note: "In sight of Gerok's group, 11 August 1917" },
      onesti: { lnglat: P.onesti, icon: 'landmark', color: 'romania',
        note: "The goal Gerok's group never reaches, August 1917" },
    } },
];

const read = f => yamlLoad(fs.readFileSync(path.join(PLAN, f), 'utf8'));
const planPages = Object.fromEntries(read('pages.yaml').map(p => [p.id, p]));
const map = read('map.yaml');
const text = read('text.yaml');
const battles = Object.fromEntries(read('battles.yaml').map(b => [b.page, b.id]));

const list = a => '[' + a.join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30) throw new Error(`${id}: label over 30 characters`);
  if (m.note.length > 60) throw new Error(`${id}: note over 60 characters (${m.note.length})`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Front in Romania"\n');
for (const p of pages) {
  const plan = planPages[p.id], m = map[p.id];
  const order = Object.keys(p.markers), routes = Object.keys(p.routeFiles);
  if (order.join() !== plan.markers.join()) throw new Error(`${p.id}: markers differ from pages.yaml`);
  if (routes.join() !== m.routes.map(r => r.id).join()) throw new Error(`${p.id}: routes differ from map.yaml`);
  const images = Object.fromEntries((text.pages[p.id].images ?? [])
    .filter(i => i.on?.startsWith('marker ')).map(i => [i.on.slice(7), i.name]));
  const dir = path.join(SEC, p.dir), rdir = path.join(dir, 'routes');
  fs.mkdirSync(rdir, { recursive: true });
  const when = plan.when instanceof Date ? plan.when.toISOString().slice(0, 10) : plan.when;
  let y = HEAD + `title: ${q(plan.title)}\ndate: ${q(plan.date)}\nwhen: ${when}\n` +
    `bbox: [${m.bbox.join(', ')}]\nzones: ${list(m.zones)}\nroutes: ${list(routes)}\nmarkers: ${list(order)}\n` +
    `battle: ${battles[p.id]}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text.pages[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + Object.entries(p.markers).map(([id, v]) => yamlMarker(id,
    { ...v, label: m.markers[id].name, note: v.note ?? m.markers[id].note, rank: m.markers[id].rank, image: images[id] })).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(rdir, id + '.geojson'),
      JSON.stringify({ ...f, properties: { id, ...f.properties } }) + '\n');
  }
}
console.log('section 030: wrote', pages.length, 'pages');
