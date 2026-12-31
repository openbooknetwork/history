// Writes the page files, routes and markers of section 070, from-sevres-to-lausanne. Run from the repo root:
//   node content/ww1-peace-1918-1923/.plans/pages070.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones, labels, ranks and notes, but for three, come from the plan,
// .plan/070-from-sevres-to-lausanne.
// Every route is a reconstruction: the sources give the stations and no road, and the comment over each says what
// the line between them follows.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-peace-1918-1923';
const PLAN = `${STORY}/.plan/070-from-sevres-to-lausanne`;
const SEC = `${STORY}/pages/070-from-sevres-to-lausanne`;
const HEAD = `# Written by ${STORY}/.plans/pages070.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8')) ?? {} : {};

// Places, by the coordinates of their Wikipedia articles, and by OpenStreetMap where the comment says so.
const P = {
  eskisehir: [30.5183, 39.7714], polatli: [32.1472, 39.5842], ankara: [32.8547, 39.9289],
  // OpenStreetMap: the river Sakarya between the mouth of the Gök and Beylik; the Gök (Ilıcaözü, Katrancı and Demirözü
  // on its course), about halfway along the 55 km of the line; the station of Beylikköprü; the peak Dua Tepe
  sakarya: [31.993, 39.493], gok: [32.338, 39.243], beylik: [31.958, 39.600], duaHill: [32.0635, 39.6072],
  // the height west of Haymana in the bounds of Çaldağ (OpenStreetMap), 67 km from Ankara. The peak Çal Dağı by the
  // river at 32.04, 39.37 is another: it is over 90 km from Ankara, and Sayen gives about 65 and has it by Haymana
  mountCal: [32.461, 39.403],
  // the monument on the hill (OpenStreetMap), 13 km south-west of the town; the villages of the name lie elsewhere
  kocatepe: [30.4682, 38.6547],
  afyon: [30.5386, 38.7578], dumlupinar: [29.9667, 38.85], calkoy: [30.0647, 38.9305], usak: [29.4042, 38.6778],
  smyrna: [27.1322, 38.4244], bandirma: [27.971, 40.3539],
  // Konak Square, by the government building
  konak: [27.1278, 38.4181],
  // Basmane, the district of the quarter, by its station
  armenianQuarter: [27.1436, 38.4225],
  // no source gives its edges: between Basmane and the north of the quay
  greekQuarter: [27.145, 38.431],
  // the shore about the middle of the quay
  quay: [27.1365, 38.4305],
  chanak: [26.4056, 40.1519], erenkoy: [26.3319, 40.0133], izmit: [29.92, 40.76], constantinople: [28.955, 41.0136],
  mudanya: [28.8833, 40.3764], easternThrace: [27.3667, 41.1536],
  // OpenStreetMap: the river south of Adrianople
  maritsa: [26.323, 41.211],
  ruhr: [7.25, 51.5], dortmund: [7.4653, 51.5139], dusseldorf: [6.7767, 51.2256], duisburg: [6.7625, 51.4347],
  essen: [7.0131, 51.4508], bochum: [7.2158, 51.4819],
  lausanne: [6.6333, 46.52], mosul: [43.1292, 36.3417],
};

const route = (name, color, coordinates) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color }, geometry: { type: 'LineString', coordinates } });

const pages = [
  { dir: '010-the-sakarya', id: 'the-sakarya',
    // the two columns march in the same days
    routes: [['greek-army-1921-gok', 'greek-7th-division-1921-beylik']],
    routeFiles: {
      // south-east over the upper Sakarya, east through the desert south of it, and north over the Gök
      'greek-army-1921-gok': route('The Greek army marches round by the south to the Gök and Mount Çal, August–September 1921', 'greece',
        [P.eskisehir, [30.85, 39.62], [31.15, 39.46], [31.33, 39.32], [31.55, 39.12], [31.85, 39.03], [32.15, 39.07],
          [32.30, 39.15], P.gok, [32.39, 39.32], P.mountCal]),
      // along the railway from Eskişehir down the Porsuk, over the river at Beylik
      'greek-7th-division-1921-beylik': route('The Greek 7th Division crosses the Sakarya at Beylik, August 1921', 'greece',
        [P.eskisehir, [30.727, 39.806], [30.931, 39.777], [31.154, 39.71], [31.321, 39.712], [31.474, 39.697],
          [31.582, 39.749], [31.688, 39.697], [31.877, 39.665], P.beylik, P.duaHill]),
    },
    markers: {
      'eskisehir-1921': { at: P.eskisehir, icon: 'train-front', color: 'greece' },
      'sakarya-river': { at: P.sakarya, icon: 'waves' },
      'gok-river': { at: P.gok, icon: 'waves' },
      'mount-cal': { at: P.mountCal, icon: 'mountain', color: 'greece' },
      polatli: { at: P.polatli, icon: 'flag', color: 'turkey' },
      'ankara-1921': { at: P.ankara, icon: 'landmark', color: 'turkey' },
    } },
  { dir: '020-dumlupinar', id: 'dumlupinar',
    // the Greek groups go back in the same days
    routes: ['turkish-army-1922-dumlupinar',
      ['greek-trikoupis-1922', 'greek-frangou-1922', 'greek-iii-corps-1922-bandirma']],
    routeFiles: {
      // from the hill to the town, and west between the lines of the two Greek groups
      'turkish-army-1922-dumlupinar': route('The Turkish army breaks through at Afyonkarahisar, 26–30 August 1922', 'turkey',
        [P.kocatepe, P.afyon, [30.33, 38.87], [30.18, 38.91], P.calkoy]),
      // north of the railway to Çalköy, then south-west to Uşak
      'greek-trikoupis-1922': route('The group of General Trikoupis goes back to Çalköy and Uşak, August–September 1922', 'greece',
        [P.afyon, [30.46, 38.89], [30.28, 38.97], P.calkoy, [29.85, 38.92], [29.62, 38.80], P.usak]),
      // the railway from Afyonkarahisar by Dumlupınar, Uşak, Alaşehir and Magnesia
      'greek-frangou-1922': route('The group of General Frangou goes back along the railway to Smyrna, 1922', 'greece',
        [P.afyon, [30.446, 38.827], [30.309, 38.814], [30.187, 38.862], [30.065, 38.855], P.dumlupinar, [29.814, 38.773],
          [29.682, 38.673], P.usak, [29.315, 38.488], [29.193, 38.402], [28.951, 38.389], [28.708, 38.357],
          [28.519, 38.355], [28.318, 38.457], [28.135, 38.482], [27.886, 38.522], [27.67, 38.52], [27.465, 38.617],
          [27.341, 38.65], [27.215, 38.638], [27.09, 38.59], [27.13, 38.49], [27.18, 38.46], [27.17, 38.435], P.smyrna]),
      // no source gives the road: by Bursa, since some of the corps left from Mudanya, and south of the lakes
      'greek-iii-corps-1922-bandirma': route('The Greek III Corps goes back to Bandırma, September 1922', 'greece',
        [P.eskisehir, [30.0367, 39.9078], [29.5097, 40.0806], [29.0622, 40.1972], [28.70, 40.10], [28.4117, 40.0353],
          [28.18, 40.16], P.bandirma]),
    },
    markers: {
      // three notes name the army where the plan's do not: the names check takes a bare "August" for August Kork
      kocatepe: { at: P.kocatepe, icon: 'mountain', color: 'turkey',
        note: 'Turkish army headquarters for the attack of 26 August 1922' },
      'afyonkarahisar-1922': { at: P.afyon, icon: 'flag', color: 'turkey',
        note: 'Given up by the Greek army on 27 August 1922' },
      'dumlupinar-town': { at: P.dumlupinar, icon: 'shield', color: 'greece',
        note: 'Fallback line of the Greek army, given up 30 August 1922' },
      'eskisehir-1922': { at: P.eskisehir, icon: 'flag', color: 'greece' },
      'usak-1922': { at: P.usak, icon: 'user', color: 'turkey' },
      'smyrna-1922': { at: P.smyrna, icon: 'anchor', color: 'greece' },
    } },
  { dir: '030-smyrna-burns', id: 'smyrna-burns', routes: [],
    markers: {
      'smyrna-september-1922': { at: P.konak, icon: 'landmark', color: 'turkey' },
      'armenian-quarter': { at: P.armenianQuarter, icon: 'flame', color: 'turkey' },
      'greek-quarter': { at: P.greekQuarter, icon: 'flame', color: 'turkey' },
      'smyrna-quay': { at: P.quay, icon: 'anchor', color: 'turkey' },
    } },
  { dir: '040-chanak', id: 'chanak', routes: ['turkish-cavalry-1922-chanak'],
    routeFiles: {
      // the coast road by Menemen, Bergama, Edremit, Ayvacık and Ezine; it stops short of the town, at the British wire
      'turkish-cavalry-1922-chanak': route('Turkish cavalry rides from Smyrna to Erenköy and Chanak, September 1922', 'turkey',
        [P.smyrna, [27.17, 38.435], [27.18, 38.46], [27.13, 38.49], [27.0667, 38.60], [27.05, 38.82], [27.1833, 39.1167], [27.02, 39.35],
          [27.05, 39.595], [26.80, 39.63], [26.4047, 39.6011], [26.3434, 39.7857], P.erenkoy, [26.39, 40.07], [26.42, 40.12]]),
    },
    markers: {
      'chanak-town': { at: P.chanak, icon: 'shield', color: 'britain' },
      erenkoy: { at: P.erenkoy, icon: 'flag', color: 'allies-occupied' },
      'izmit-1922': { at: P.izmit, icon: 'shield', color: 'allies-occupied' },
      'constantinople-1922': { at: P.constantinople, icon: 'landmark', color: 'allies-occupied' },
      mudanya: { at: P.mudanya, icon: 'scroll', color: 'turkey' },
      'eastern-thrace-1922': { at: P.easternThrace, icon: 'flag', color: 'greece' },
      'maritsa-river-1922': { at: P.maritsa, icon: 'waves' },
    } },
  { dir: '050-the-ruhr', id: 'the-ruhr', routes: ['french-army-1923-dortmund'],
    routeFiles: {
      // by Essen and Bochum, the towns of the occupied land between the two ends (070.77)
      'french-army-1923-dortmund': route('French and Belgian troops march through the Ruhr to Dortmund, January 1923', 'france',
        [P.duisburg, P.essen, P.bochum, P.dortmund]),
    },
    markers: {
      'ruhr-1923': { at: P.ruhr, icon: 'factory', color: 'allies-occupied' },
      'dortmund-1923': { at: P.dortmund, icon: 'flag', color: 'allies-occupied' },
      'dusseldorf-1923': { at: P.dusseldorf, icon: 'flag', color: 'allies-occupied' },
      'duisburg-1923': { at: P.duisburg, icon: 'flag', color: 'allies-occupied' },
    } },
  { dir: '060-lausanne', id: 'lausanne', lakes: false, routes: [],
    markers: {
      'lausanne-town': { at: P.lausanne, icon: 'scroll', color: 'other-states' },
      'ankara-1923': { at: P.ankara, icon: 'landmark', color: 'turkey' },
      'constantinople-1923': { at: P.constantinople, icon: 'landmark', color: 'turkey' },
      'smyrna-1923': { at: P.smyrna, icon: 'flag', color: 'turkey' },
      'eastern-thrace-1923': { at: P.easternThrace, icon: 'flag', color: 'turkey' },
      'mosul-1923': { at: P.mosul, icon: 'flag', color: 'britain-mandates' },
    } },
];

const plan = load(`${PLAN}/pages.yaml`);
const mapPlan = load(`${PLAN}/map.yaml`);
const textPlan = load(`${PLAN}/text.yaml`);
const battles = load(`${PLAN}/battles.yaml`);
const patches = load(`${STORY}/.plan/zone-patches.yaml`);
const stages = load(`${STORY}/.plan/stages.yaml`);
const textOf = id => textPlan[id] ?? textPlan.pages[id];
const day = d => d instanceof Date ? d.toISOString().slice(0, 10) : d;

// The plan's zones, then those the rule adds to the page, then each stage in its zone's place.
const zonesOf = id => {
  const zones = [...mapPlan[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!zones.includes(z)) zones.push(z);
  return zones.map(z => Object.entries(stages).find(([, s]) => s.zone === z && s.pages.includes(id))?.[0] ?? z);
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m, planned, image) => {
  if (planned.name.length > 30 || planned.note.length > 60) throw new Error(`${id}: label or note too long`);
  let s = `${id}:\n  lnglat: [${m.at.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (image) s += `  image: ${image}\n`;
  s += `  label: ${q(planned.name)}\n  note: ${q(planned.note)}\n`;
  if (planned.rank) s += `  rank: ${planned.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "From Sèvres to Lausanne"\n');
for (const p of pages) {
  const pp = plan.find(x => x.id === p.id);
  const mp = mapPlan[p.id];
  const tp = textOf(p.id);
  const ids = Object.keys(p.markers);
  if (ids.join() !== pp.markers.join()) throw new Error(`${p.id}: markers differ from the plan`);
  if (p.routes.flat().join() !== mp.routes.map(r => r.id).join()) throw new Error(`${p.id}: routes differ from the plan`);
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const when = pp.until ? `{ from: ${day(pp.when)}, to: ${day(pp.until)} }` : day(pp.when);
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\nwhen: ${when}\nbbox: [${mp.bbox.join(', ')}]\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(p.routes)}\nmarkers: ${list(ids)}\n`;
  if (p.lakes === false) y += 'lakes: false\n';
  const battle = battles.find(b => b.page === p.id);
  if (battle) y += `battle: ${battle.id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + tp.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  const image = id => tp.images?.find(i => i.on === `marker ${id}`)?.name;
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m, { ...mp.markers[id], ...(m.note && { note: m.note }) }, image(id))).join(''));
  for (const [id, f] of Object.entries(p.routeFiles ?? {})) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
console.log('section 070: wrote', pages.length, 'pages');
