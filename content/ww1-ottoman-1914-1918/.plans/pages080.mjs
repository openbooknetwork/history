// Writes the page files, routes and markers of section 080, jerusalem. Run from the repo root:
//   node content/ww1-ottoman-1914-1918/.plans/pages080.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones and battles are read from content/ww1-ottoman-1914-1918/.plan/080-jerusalem, so
// a change of the plan needs a rerun alone. Every route is a reconstruction: the sources give the stations and
// seldom the road, and the comment over each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-ottoman-1914-1918';
const PLAN = `${STORY}/.plan/080-jerusalem`;
const SEC = `${STORY}/pages/080-jerusalem`;
const SHARED = `${STORY}/shared/markers.yaml`;
const HEAD = `# Written by ${STORY}/.plans/pages080.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places by the coordinates of their Wikipedia articles, but for those with a comment.
const P = {
  gaza: [34.460, 31.508], beersheba: [34.787, 31.252], telEsSaba: [34.841, 31.245],
  khuweilfe: [34.866, 31.383], // Tel Halif
  hareira: [34.607, 31.382], // Tel Haror
  sheria: [34.682, 31.391], // Tel Sera, by its Hebrew article
  huj: [34.623, 31.511], beitHanun: [34.537, 31.539], barbara: [34.579, 31.624], julis: [34.654, 31.682],
  beitDaras: [34.683, 31.723], qatra: [34.778, 31.822], mughar: [34.782, 31.839], zernuqa: [34.788, 31.880],
  yazur: [34.805, 32.026], jaffa: [34.753, 32.052], ramle: [34.863, 31.928], ludd: [34.888, 31.952],
  junction: [34.874, 31.806], // Nahal Sorek station, by its Hebrew article
  khulda: [34.883, 31.832], latron: [34.981, 31.832], saris: [35.074, 31.798], enab: [35.111, 31.805],
  biddu: [35.145, 31.834], // by its Hebrew article
  nebiSamwil: [35.180, 31.833], jerusalem: [35.226, 31.779], beitHannina: [35.216, 31.831], bire: [35.215, 31.905],
  hebron: [35.097, 31.529], halhul: [35.099, 31.579], beitUmmar: [35.102, 31.621], pools: [35.168, 31.690],
  bethlehem: [35.206, 31.704], nablus: [35.261, 32.221],
  auja: [34.825, 32.105], // on the river's line in .plan/ground/yarkon.geojson
  erzincan: [39.491, 39.746], trabzon: [39.723, 41.005], erzurum: [41.277, 39.909], van: [43.38, 38.494],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// One id on pages of different `when` has a label and no note (agents/pages.md) and is defined once, in this section's
// block of shared/markers.yaml. Gaza and Beersheba change hands between their pages, so they take no family's colour.
const shared = {
  'gaza-late-1917': { lnglat: P.gaza, icon: 'map-pin', label: 'Gaza', rank: 2 },
  'beersheba-late-1917': { lnglat: P.beersheba, icon: 'map-pin', label: 'Beersheba', rank: 2 },
  'junction-station': { lnglat: P.junction, icon: 'train-front', color: 'britain', label: 'Junction Station', rank: 2,
    image: 'junction-station-1917' },
  // no image: mughar-ridge ends on 16 November, and the plan's picture for this id is the surrender of 9 December
  'jerusalem-late-1917': { lnglat: P.jerusalem, icon: 'landmark', color: 'ottoman', label: 'Jerusalem', rank: 3 },
};

const pages = [
  { dir: '010-beersheba', id: 'beersheba',
    markers: {
      'tel-es-saba': { lnglat: P.telEsSaba, icon: 'mountain', color: 'ottoman', label: 'Tel es Saba', rank: 1,
        note: 'Holds up the British mounted troops until 3 p.m., 31 Oct' },
    } },
  { dir: '020-third-gaza', id: 'third-gaza',
    routes: ['xx-corps-1917-sheria-huj'],
    routeFiles: {
      // from the ground north-west of Beersheba, where the corps formed up, to Tel esh Sheria, taken at dawn on 7
      // November, and on to Huj, reached on the 8th (Wavell, chapters IV and V); straight between the places
      'xx-corps-1917-sheria-huj': route('The British advance from Beersheba by Tel esh Sheria to Huj, 6–8 November 1917',
        'britain', [P.beersheba, [34.74, 31.31], P.sheria, [34.655, 31.45], P.huj]),
    },
    markers: {
      'tel-el-khuweilfe': { lnglat: P.khuweilfe, icon: 'mountain', color: 'ottoman', label: 'Tel el Khuweilfe',
        note: 'Ottoman reserves hold the British off, 2 to 7 November' },
      hareira: { lnglat: P.hareira, icon: 'shield', color: 'ottoman', label: 'Hareira', rank: 1,
        note: 'The British take the redoubt at dawn, 7 November' },
      sheria: { lnglat: P.sheria, icon: 'shield', color: 'ottoman', label: 'Tel esh Sheria', rank: 2,
        note: 'The British take it with the bayonet, 4 a.m., 7 November' },
      huj: { lnglat: P.huj, icon: 'swords', color: 'ottoman', label: 'Huj', image: 'charge-at-huj',
        note: 'British yeomanry ride down a line of guns, 8 November' },
    } },
  { dir: '030-mughar-ridge', id: 'mughar-ridge',
    // the two Ottoman retreats were ordered in one night, so they draw together
    routes: ['british-1917-gaza-jaffa', ['eighth-army-1917-nahr-el-auja', 'xx-corps-ottoman-1917-jerusalem']],
    routeFiles: {
      // up the coastal plain by its villages to the line of Qatra and Mughar, then north to Jaffa (Falls, chapters VI to
      // VIII; Wavell, chapter V); one line for several columns
      'british-1917-gaza-jaffa': route('The British advance up the plain from Gaza by Mughar to Jaffa, 7–16 November 1917',
        'britain', [P.gaza, P.beitHanun, P.barbara, P.julis, P.beitDaras, P.qatra, P.mughar, P.zernuqa, [34.79, 31.96],
          P.yazur, P.jaffa]),
      // Falls gives the two ends alone, the line lost and the river: north through the plain by Ramle and Ludd, east of
      // the British line and of Jaffa
      'eighth-army-1917-nahr-el-auja': route(
        'The Ottoman Eighth Army goes back from Mughar behind the Nahr el Auja, from 14 November 1917',
        'ottoman', [P.mughar, [34.825, 31.88], P.ramle, P.ludd, [34.875, 32.03], P.auja]),
      // the corps stood astride the road from Junction Station by Khulda to Latron and Amwas on 15 November (Falls,
      // chapter VIII); from there the metalled road from Jaffa up to Jerusalem
      'xx-corps-ottoman-1917-jerusalem': route(
        'The Ottoman XX Corps goes back from Junction Station to Jerusalem, from 14 November 1917',
        'ottoman', [P.junction, P.khulda, P.latron, P.saris, P.enab, [35.17, 31.795], P.jerusalem]),
    },
    markers: {
      mughar: { lnglat: P.mughar, icon: 'mountain', color: 'ottoman', label: 'Mughar', rank: 3,
        note: 'British infantry and yeomanry take the ridge, 13 November' },
      'jaffa-late-1917': { lnglat: P.jaffa, icon: 'anchor', color: 'britain', label: 'Jaffa', rank: 2,
        note: 'The British enter without a fight, 16 November' },
      'nahr-el-auja': { lnglat: P.auja, icon: 'waves', color: 'ottoman', label: 'the Nahr el Auja', rank: 1,
        note: 'The Ottoman Eighth Army goes back behind the river' },
    } },
  { dir: '040-jerusalem', id: 'jerusalem',
    routes: ['british-1917-nebi-samwil', 'british-1917-hebron-road', 'xx-corps-ottoman-1917-bire'],
    routeFiles: {
      // the way of the 75th Division: the plain by Latron, the Jaffa road to Enab, then the track by Biddu to the
      // height (Wavell, chapter V; Falls, chapter IX)
      'british-1917-nebi-samwil': route('The British advance from Junction Station to Nebi Samwil, 18–21 November 1917',
        'britain', [P.junction, P.khulda, P.latron, P.saris, P.enab, P.biddu, P.nebiSamwil]),
      // the road of the 53rd Division by the towns along it (Falls, chapter XI)
      'british-1917-hebron-road': route(
        'The British 53rd Division comes up the road from Hebron by Bethlehem to Jerusalem, December 1917',
        'britain', [P.hebron, P.halhul, P.beitUmmar, P.pools, P.bethlehem, [35.222, 31.742], P.jerusalem]),
      // the Nablus road as far as Bire: the corps left by it and by the Jericho road (Falls, chapter XI)
      'xx-corps-ottoman-1917-bire': route(
        'The Ottoman XX Corps leaves Jerusalem by the Nablus road, night of 8 to 9 December 1917',
        'ottoman', [P.jerusalem, [35.229, 31.806], P.beitHannina, P.bire]),
    },
    markers: {
      'nebi-samwil': { lnglat: P.nebiSamwil, icon: 'mountain', color: 'britain', label: 'Nebi Samwil', rank: 2,
        image: 'nebi-samwil-1917', note: 'Taken late on 21 November; the first advance ends here' },
      'hebron-late-1917': { lnglat: P.hebron, icon: 'map-pin', color: 'ottoman', label: 'Hebron',
        note: 'The British 53rd Division comes up this road in December' },
      'bethlehem-late-1917': { lnglat: P.bethlehem, icon: 'church', color: 'ottoman', label: 'Bethlehem', rank: 1,
        note: 'The Ottoman 27th Division stands here from 20 November' },
      'nablus-late-1917': { lnglat: P.nablus, icon: 'map-pin', color: 'ottoman', label: 'Nablus',
        note: "The road from here is Jerusalem's supply line" },
    } },
  { dir: '050-armistice-of-erzincan', id: 'armistice-of-erzincan',
    markers: {
      'erzincan-late-1917': { lnglat: P.erzincan, icon: 'scroll', color: 'russia', label: 'Erzincan', rank: 1,
        image: 'erzincan-armistice-1917', note: 'The armistice is signed here on 18 December 1917' },
      'trabzon-late-1917': { lnglat: P.trabzon, icon: 'anchor', color: 'russia', label: 'Trabzon',
        note: 'The front starts on the coast west of the town' },
      'erzurum-late-1917': { lnglat: P.erzurum, icon: 'castle', color: 'russia', label: 'Erzurum',
        note: 'Russian since February 1916' },
      'van-late-1917': { lnglat: P.van, icon: 'map-pin', color: 'russia', label: 'Van',
        note: 'The armistice line meets Lake Van west of the town' },
    } },
];

const load = name => yaml.load(fs.readFileSync(path.join(PLAN, name), 'utf8'), { schema: yaml.CORE_SCHEMA });
const plan = load('pages.yaml'), mapPlan = load('map.yaml'), text = load('text.yaml'), battles = load('battles.yaml');

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30 || (m.note ?? '').length > 60) throw new Error(`${id}: label or note too long`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Jerusalem"\n');
for (const p of pages) {
  const pp = plan.find(x => x.id === p.id), mp = mapPlan[p.id];
  for (const id of pp.markers) if (!p.markers[id] && !shared[id]) throw new Error(`${p.id}: no marker ${id}`);
  for (const id of Object.keys(p.markers)) if (!pp.markers.includes(id)) throw new Error(`${p.id}: ${id} is not planned`);
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const when = pp.until ? `{ from: ${pp.when}, to: ${pp.until} }` : pp.when;
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\nwhen: ${when}\nbbox: [${mp.bbox.join(', ')}]\n` +
    `zones: ${list(mp.zones)}\nroutes: ${list(p.routes ?? [])}\nmarkers: ${list(pp.markers)}\n`;
  const battle = battles.find(b => b.page === p.id);
  if (battle) y += `battle: ${battle.id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text.pages[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  if (p.routeFiles) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles)) {
      fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
    }
  }
}
// This section's block of shared/markers.yaml, written in place: the other sections' blocks stay as they are.
{
  const block = '# --- 080 jerusalem ---\n' +
    Object.entries(shared).map(([id, m]) => yamlMarker(id, m)).join('') + '# --- end 080 ---\n';
  let s = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
  const re = /# --- 080 jerusalem ---\n[\s\S]*?# --- end 080 ---\n/;
  s = re.test(s) ? s.replace(re, () => block) : s + (s && !s.endsWith('\n') ? '\n' : '') + block;
  fs.writeFileSync(SHARED, s);
}
console.log('section 080: wrote', pages.length, 'pages');
