// Writes the page files, routes and markers of section 040, the-summer-of-1915. Run from the repo root:
//   node content/ww1-ottoman-1914-1918/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones, labels, notes and ranks are read from the plan, in
// .plan/040-the-summer-of-1915, but for the `note` of a marker below. Every route is a reconstruction:
// the sources give the stations and few roads, and the comment over each says what the line follows. The phase pages
// of Sari Bair, 040 and 050, are the battle implementor's.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-ottoman-1914-1918';
const PLAN = `${STORY}/.plan/040-the-summer-of-1915`;
const SEC = `${STORY}/pages/040-the-summer-of-1915`;
const HEAD = `# Written by ${STORY}/.plans/pages040.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places: the coordinates of the Wikipedia article where it has them, else OpenStreetMap's.
const P = {
  krithia: [26.2272, 40.0949], achiBaba: [26.2549, 40.0978], gullyRavine: [26.189, 40.078],
  kerevesDere: [26.2365, 40.068],         // the lower stream, at the edge of the Allied line
  manzikert: [42.5441, 39.1477], kop: [42.2708, 39.0924],       // Kop at Bulanık, as the plan infers
  karaKillisse: [43.05, 39.72], tutak: [42.773, 39.539], lakeVan: [42.9, 38.63],
  klychGyaduk: [42.79, 39.648],           // the village of Kılıçgediği, by the pass
  // Korsun has Dayar west of Alashkert, and the pass south-east of it. Tahir, on that road, is the nearest name of today
  dayar: [42.438, 39.864],
  chunukBair: [26.3085, 40.252], hill971: [26.3199, 40.2593], lonePine: [26.287, 40.2304], nek: [26.2903, 40.2425],
  anzac: [26.2775, 40.2375],
  suvlaBeach: [26.243, 40.284],           // the shore south of Lala Baba and the bay (040.58)
  tekkeTepe: [26.3255, 40.3173], kiretchTepe: [26.2839, 40.3452],
  scimitar: [26.297, 40.296],             // as the zones have it: the article's own point lies too far west
  bulair: [26.7573, 40.5157], anafarta: [26.3193, 40.3059],
  aliGharbi: [46.688, 32.462], esSinn: [45.93, 32.57], kut: [45.8247, 32.5056], ctesiphon: [44.57, 33.09],
  // the lines ran seven miles north from the river (Moberly, ch. XII) and ended in this redoubt
  northernRedoubt: [45.94, 32.67],
};

// The Tigris upstream of Kut and downstream of it, as the ground of the plan gives it, each from its upper end.
const [UPPER, LOWER] = JSON.parse(fs.readFileSync(`${STORY}/.plan/ground/tigris.geojson`, 'utf8')).features
  .map(f => f.geometry.coordinates);
const near = (line, p) => line.reduce((best, c, i) =>
  Math.hypot(c[0] - p[0], c[1] - p[1]) < Math.hypot(line[best][0] - p[0], line[best][1] - p[1]) ? i : best, 0);
// the river upstream from one place to another
const upstream = (line, from, to) => line.slice(near(line, to), near(line, from) + 1).reverse();

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates } });

// The Murat between Tutak and Manzikert, from OpenStreetMap, north to south.
const MURAT = [[42.724, 39.515], [42.683, 39.492], [42.655, 39.445], [42.596, 39.405], [42.559, 39.365], [42.541, 39.31],
  [42.53, 39.26], [42.525, 39.206]];

// The zones are the plan's: map.yaml names, for each page, the stage of shared/zones.yaml made for it. A marker's `note`
// replaces the plan's where that told what came later.
const pages = [
  { dir: '010-krithia-in-summer', id: 'krithia-in-summer', battle: 'third-krithia-1915',
    markers: {
      'krithia-june-1915': { lnglat: P.krithia, icon: 'house', color: 'ottoman',
        note: 'Not taken, and in ruins by the summer of 1915' },
      'achi-baba-june-1915': { lnglat: P.achiBaba, icon: 'mountain', color: 'ottoman' },
      'gully-ravine': { lnglat: P.gullyRavine, icon: 'flag', color: 'britain' },
      'kereves-dere': { lnglat: P.kerevesDere, icon: 'flag', color: 'france' },
    } },
  { dir: '020-manzikert-and-kara-killisse', id: 'manzikert-and-kara-killisse', battle: 'manzikert-1915',
    routes: {
      // only the two ends are given; the corps had its staff at Manzikert, and the division stood before Kop on 11 July
      'oganovsky-1915-kop': route('The Russian 66th Division attacks and takes Kop, 11–16 July 1915', 'russia',
        [P.manzikert, [42.41, 39.115], P.kop], { offset: 4 }),
      // back to Manzikert, then up the Murat, on whose two banks the corps went, by Tutak and Hamur
      'abdulkerim-1915-pursuit': route('Abdülkerim Pasha follows the Russians to Kara Killisse, 22 July – 3 August 1915',
        'ottoman', [P.kop, [42.41, 39.115], P.manzikert, ...MURAT.toReversed(), P.tutak, [42.89, 39.555], [42.975, 39.63],
          P.karaKillisse], { offset: 4 }),
      // south-east from Dayar to the pass, as Korsun has it, to Tutak and down the Murat
      'baratov-1915-flank': route("Nikolai Baratov's force strikes from Dayar by Tutak to Manzikert, August 1915", 'russia',
        [P.dayar, [42.61, 39.76], P.klychGyaduk, P.tutak, ...MURAT, P.manzikert], { offset: 4 }),
    },
    markers: {
      'manzikert-july-1915': { lnglat: P.manzikert, icon: 'castle', color: 'ottoman' },
      'kop-1915': { lnglat: P.kop, icon: 'flag', color: 'ottoman' },
      'kara-killisse': { lnglat: P.karaKillisse, icon: 'flag', color: 'ottoman' },
      'lake-van-july-1915': { lnglat: P.lakeVan, icon: 'waves' },
    } },
  { dir: '030-sari-bair', id: 'sari-bair', battle: 'sari-bair-1915',
    markers: {
      'chunuk-bair-august-1915': { lnglat: P.chunukBair, icon: 'mountain', color: 'ottoman' },
      'hill-971-august-1915': { lnglat: P.hill971, icon: 'mountain', color: 'ottoman' },
      'lone-pine-august-1915': { lnglat: P.lonePine, icon: 'trees', color: 'ottoman' },
      'the-nek-august-1915': { lnglat: P.nek, icon: 'shield', color: 'ottoman' },
      'anzac-august-1915': { lnglat: P.anzac, icon: 'anchor', color: 'britain' },
    } },
  { dir: '060-suvla-bay', id: 'suvla-bay', battle: 'suvla-1915',
    routes: {
      // down the middle of the peninsula to the villages of Anafarta, then up the hill
      'ottoman-1915-bulair-suvla': route('The Ottoman 7th and 12th Divisions march from Bulair to Suvla, 7–9 August 1915',
        'ottoman', [P.bulair, [26.63, 40.455], [26.53, 40.41], [26.45, 40.355], [26.4045, 40.3171], [26.36, 40.3105],
          P.anafarta, P.tekkeTepe]),
    },
    markers: {
      'suvla-beaches': { lnglat: P.suvlaBeach, icon: 'anchor', color: 'britain' },
      'tekke-tepe': { lnglat: P.tekkeTepe, icon: 'mountain', color: 'ottoman' },
      'kiretch-tepe': { lnglat: P.kiretchTepe, icon: 'mountain', color: 'ottoman' },
      'scimitar-hill': { lnglat: P.scimitar, icon: 'mountain', color: 'ottoman',
        note: 'A large British attack fails, 21 August 1915' },
    } },
  { dir: '070-townshend-takes-kut', id: 'townshend-takes-kut', battle: 'es-sinn-1915',
    routes: {
      // up the Tigris by Sheikh Saad to the camp below the lines, round the marshes to the north and down to Kut
      'townshend-1915-kut': route("Charles Townshend's division goes up the Tigris and round the lines to Kut, September 1915",
        'britain', [P.aliGharbi, ...upstream(LOWER, [46.663, 32.479], [46.036, 32.625]), [46.03, 32.665], [45.985, 32.69],
          P.northernRedoubt, [45.90, 32.62], [45.865, 32.56], P.kut]),
      // up the river
      'nureddin-1915-retreat': route("Nureddin's force gets away up the Tigris to Ctesiphon, 28 September – 3 October 1915",
        'ottoman', [P.esSinn, ...upstream(LOWER, P.esSinn, P.kut).slice(1, -1), P.kut, ...upstream(UPPER, P.kut, P.ctesiphon)]),
    },
    markers: {
      'es-sinn': { lnglat: P.esSinn, icon: 'shield', color: 'ottoman' },
      'kut-september-1915': { lnglat: P.kut, icon: 'flag', color: 'britain' },
      'ali-gharbi': { lnglat: P.aliGharbi, icon: 'tent', color: 'britain' },
    } },
];

const load = name => yaml.load(fs.readFileSync(path.join(PLAN, name), 'utf8'));
const plan = load('pages.yaml'), mapPlan = load('map.yaml'), text = load('text.yaml').pages;
const list = a => '[' + a.join(', ') + ']';
const same = (what, a, b) => { if (a.join() !== b.join()) throw new Error(`${what} differ from the plan`); };

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Summer of 1915"\n');
for (const p of pages) {
  const pp = plan.find(x => x.id === p.id), mp = mapPlan[p.id], ids = Object.keys(p.markers);
  const routes = Object.keys(p.routes ?? {});
  same(`${p.id}: markers`, ids, pp.markers);
  same(`${p.id}: routes`, routes, (mp.routes ?? []).map(r => r.id));
  const dir = path.join(SEC, p.dir), file = path.join(dir, 'page.yaml');
  fs.mkdirSync(dir, { recursive: true });
  const when = pp.when instanceof Date ? pp.when.toISOString().slice(0, 10) : pp.when;
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\nwhen: ${when}\nbbox: ${list(mp.bbox)}\n` +
    `zones: ${list(mp.zones)}\nroutes: ${list(routes)}\nmarkers: ${list(ids)}\nbattle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + ids.map(id => {
    const m = p.markers[id], { name, rank } = mp.markers[id], note = m.note ?? mp.markers[id].note;
    if (name.length > 30 || (note ?? '').length > 60) throw new Error(`${id}: label or note too long`);
    return `${id}:\n  lnglat: ${list(m.lnglat)}\n  icon: ${m.icon}\n` + (m.color ? `  color: ${m.color}\n` : '') +
      `  label: ${q(name)}\n` + (note ? `  note: ${q(note)}\n` : '') + (rank ? `  rank: ${rank}\n` : '');
  }).join(''));
  if (routes.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const id of routes) fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(p.routes[id]) + '\n');
}
console.log('section 040: wrote', pages.length, 'pages');
