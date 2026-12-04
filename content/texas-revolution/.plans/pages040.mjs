// Writes the page files, routes and markers of section 040, independence-and-goliad. Run from the repo root:
//   node content/texas-revolution/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/texas-revolution/.plan/040-independence-and-goliad/{pages,map}.yaml. Every route is a
// reconstruction: the sources give the stations and no road, and the comment over each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/texas-revolution';
const SEC = `${STORY}/pages/040-independence-and-goliad`;
const HEAD = '# Written by content/texas-revolution/.plans/pages040.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places. The towns are those of the zone generator (zones.mjs) where it has them, set on the site itself here.
const P = {
  washington: [-96.155, 30.326],     // Washington-on-the-Brazos State Historic Site
  goliad: [-97.382, 28.647],         // Presidio La Bahía, south of the San Antonio River at Goliad
  refugio: [-97.275, 28.306],        // Mission Refugio, as map.yaml gives it; the battle card stands on it
  victoria: [-97.003, 28.805],
  sanPatricio: [-97.772, 27.958],    // the town, as 020's marker san-patricio puts it
  coletoCard: [-97.229, 28.688],     // the card of coleto-1836, on the field
  // the plan's reconstruction: where the Goliad-Victoria road meets the timber of the creek, east of the field
  coletoCreek: [-97.20, 28.694],
  // the plan's reconstruction: the west shore of Lavaca Bay by the mouth of the Lavaca
  dimmitt: [-96.625, 28.662],
  guadalupe: [-97.035, 28.745],      // the Guadalupe below Victoria, where Ward's line stops short of the town
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-a-government-on-the-run', id: 'a-government-on-the-run',
    title: 'A Government on the Run', date: '6 – 17 March 1836', when: '1836-03-06',
    bbox: [-99.0, 28.4, -94.6, 31.3],
    zones: ['mexico-1821', 'republic-of-texas-1836'],
    routes: [], routeFiles: {},
    markers: {
      'washington-1836': { lnglat: P.washington, icon: 'landmark', color: 'texas', label: 'Washington-on-the-Brazos',
        image: 'texas-constitution-1836',
        note: 'The convention elects David G. Burnet, 17 March 1836' },
    } },
  { dir: '020-refugio', id: 'refugio',
    title: 'Refugio', date: '10 – 16 March 1836', when: '1836-03-10',
    bbox: [-97.8, 27.85, -96.75, 28.95], battle: 'refugio-1836',
    zones: ['mexico-1821', 'republic-of-texas-1836'],
    routes: ['texian-1836-refugio', 'urrea-1836-refugio', 'ward-1836-breakout'],
    routeFiles: {
      // south from the presidio by the road to the mission; only the two ends are the sources'
      'texian-1836-refugio': route('texian-1836-refugio',
        'Amon B. King, then William Ward, march from Goliad to Refugio, March 1836', 'texas',
        [P.goliad, [-97.365, 28.56], [-97.33, 28.45], [-97.30, 28.37], P.refugio]),
      // north-east from San Patricio by the road to the mission, two days' march; only the ends are Urrea's
      'urrea-1836-refugio': route('urrea-1836-refugio',
        "José de Urrea's column marches from San Patricio to Refugio, 12–14 March 1836", 'mexico',
        [P.sanPatricio, [-97.62, 28.11], [-97.45, 28.21], P.refugio]),
      // straight from the mission toward Victoria across the San Antonio, stopping at the Guadalupe short of the town
      'ward-1836-breakout': route('ward-1836-breakout',
        "William Ward's men break out of Refugio toward Victoria, 14–19 March 1836", 'texas',
        [P.refugio, [-97.20, 28.45], [-97.11, 28.61], P.guadalupe]),
    },
    markers: {
      'goliad-1836': { lnglat: P.goliad, icon: 'castle', color: 'texas', label: 'Goliad',
        note: 'James W. Fannin holds the presidio, March 1836' },
      'refugio-mission': { lnglat: P.refugio, icon: 'church', color: 'texas', label: 'Mission Refugio',
        image: 'refugio-mission',
        note: 'William Ward holds the mission church, 14 March 1836' },
      'victoria-1836': { lnglat: P.victoria, icon: 'flag', color: 'texas', label: 'Victoria',
        note: 'Sam Houston orders James W. Fannin back to it, 11 March 1836' },
    } },
  { dir: '030-coleto-and-goliad', id: 'coleto-and-goliad',
    title: 'Coleto and Goliad', date: '19 – 27 March 1836', when: '1836-03-19',
    bbox: [-97.6, 28.35, -96.45, 29.05], battle: 'coleto-1836',
    zones: ['mexico-1821', 'republic-of-texas-1836'],
    routes: ['fannin-1836-retreat', 'ward-1836-capture'],
    routeFiles: {
      // across the San Antonio and north-east on the road to Victoria, ending at the card, short of the creek
      'fannin-1836-retreat': route('fannin-1836-retreat',
        "James W. Fannin's men leave Goliad for Victoria, 19 March 1836", 'texas',
        [P.goliad, [-97.372, 28.664], [-97.33, 28.674], [-97.28, 28.682], P.coletoCard]),
      // from the Guadalupe where the breakout ended, past Victoria on its east, and south-east to near the landing
      'ward-1836-capture': route('ward-1836-capture',
        "William Ward's men pass Victoria and are taken near Lavaca Bay, 21–22 March 1836", 'texas',
        [P.guadalupe, [-97.00, 28.76], [-96.96, 28.80], [-96.85, 28.75], [-96.73, 28.70], [-96.655, 28.675]]),
    },
    markers: {
      'goliad-massacre': { lnglat: P.goliad, icon: 'castle', color: 'mexico', label: 'Goliad',
        image: 'presidio-la-bahia-1836',
        note: 'The prisoners are shot, Palm Sunday, 27 March 1836' },
      'coleto-creek': { lnglat: P.coletoCreek, icon: 'trees', label: 'Coleto Creek', rank: 0,
        note: 'The timber James W. Fannin never reached, 19 March 1836' },
      'dimmitts-landing': { lnglat: P.dimmitt, icon: 'anchor', color: 'mexico', label: "Dimmitt's Landing",
        note: "William Ward's men surrender near here, 21 or 22 March 1836" },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/040-independence-and-goliad/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page in text.yaml: ' + id);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30) throw new Error(`label over 30: ${id}`);
  if (m.note.length > 60) throw new Error(`note over 60: ${id} (${m.note.length})`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank !== undefined) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Independence and Goliad"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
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
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 040: wrote', pages.length, 'pages');
