// Writes the page files, routes and markers of section 030, van-and-the-landings. Run from the repo root:
//   node content/ww1-ottoman-1914-1918/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones, routes and marker ids are read from the plan, .plan/030-van-and-the-landings/
// {pages,map,battles}.yaml, so a change of the plan reaches the pages on the next run. The phase pages of Anzac Cove
// are the battle implementor's: the numbers 041 to 049 are left for them.
// Every route is a reconstruction: the sources give the stations and no road, and the comment over each says what
// the line follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-ottoman-1914-1918';
const SEC = `${STORY}/pages/030-van-and-the-landings`;
const PLAN = `${STORY}/.plan/030-van-and-the-landings`;
const HEAD = `# Written by ${STORY}/.plans/pages030.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places by the coordinates of their articles; those with no article, by OpenStreetMap (OSM).
const P = {
  van: [43.38, 38.4942], citadel: [43.3405, 38.5029], ercis: [43.3597, 39.0311], shatakh: [43.0597, 38.0086],
  // the garden quarter lay east of the walled town, with an open space between: midway from the old town to the
  // eastern edge of the town of today
  aygestan: [43.372, 38.4985],
  bargiri: [43.7612, 38.9903],                                    // Muradiye, OSM
  constantinople: [28.955, 41.0136], erzurum: [41.2769, 39.9086], mamahatun: [40.3842, 39.7794],
  erzincan: [39.4914, 39.7464], bitlis: [42.1083, 38.4], aleppo: [37.16, 36.2], rasAlAyn: [40.0706, 36.8503],
  deirEzZor: [40.14, 35.336],
  kemahGorge: [39.1589, 39.6099],                                 // the gorge of the Euphrates above Kemah, OSM
  vBeach: [26.184, 40.0429], wBeach: [26.1683, 40.0499], xBeach: [26.1714, 40.058], yBeach: [26.2102, 40.1048],   // OSM
  sBeach: [26.2135, 40.0514],                                     // OSM
  kumKale: [26.2, 40.007],   // the fort at the mouth of the Menderes, where the French landed; the village is inland
  anzac: [26.2775, 40.2361], gabaTepe: [26.2683, 40.2064], maidos: [26.3564, 40.1839], boghali: [26.3594, 40.2361],
  sariBair: [26.3133, 40.2569],                                   // Hill Q, in the middle of the heights, OSM
  krithia: [26.2273, 40.0949], achiBaba: [26.2549, 40.0978],      // OSM
  gullyRavine: [26.2001, 40.0861], kerevesDere: [26.2375, 40.0721],   // the middle of each stream, OSM
  capeHelles: [26.1753, 40.0431],
};

// This story's own route shape: `why` stays in the comment, never in the file.
const routes = {
  // from Bargiri down to the lake, round its north-eastern arm and along the eastern shore to Van, as the road of
  // today runs
  'relief-of-van-1915': { name: 'Russian troops and Armenian volunteers march from Bargiri to Van, May 1915',
    color: 'russia', at: [P.bargiri, [43.72, 38.965], [43.67, 38.925], [43.60, 38.90], [43.55, 38.885], [43.49, 38.85],
      [43.445, 38.835], [43.405, 38.80], [43.355, 38.755], [43.30, 38.69], [43.285, 38.62], [43.325, 38.565], [43.365, 38.52], P.van] },
  // west over the plain of Erzurum and the pass to Mamahatun, then by the Euphrates to Erzincan, as the road of today
  // runs
  'deported-erzurum-1915': { name: 'Armenian villagers of the Erzurum plain are driven to Mamahatun and Erzincan, May 1915',
    color: 'armenia', at: [P.erzurum, [41.08, 39.946], [40.96, 39.985], [40.74, 39.94], [40.64, 39.87], [40.53, 39.81], P.mamahatun,
      [40.29, 39.76], [40.18, 39.65], [40.06, 39.555], [39.875, 39.59], [39.63, 39.70], P.erzincan] },
  // north-east over the steppe by the crossing of the Euphrates at Jarablus and along the Baghdad railway to Ras
  // al-Ayn, then south to the Khabur and down it to the Euphrates and Deir ez-Zor
  'deported-aleppo-1915': { name: 'Deported Armenians are marched from Aleppo to Ras al-Ayn and Deir ez-Zor, 1915–1916',
    color: 'armenia', at: [P.aleppo, [37.46, 36.33], [37.72, 36.47], [38.02, 36.81], [38.45, 36.72], [38.95, 36.70], [39.50, 36.72], P.rasAlAyn,
      [40.35, 36.65], [40.72, 36.50], [40.74, 36.28], [40.66, 36.08], [40.46, 35.93], [40.38, 35.70], [40.24, 35.47], P.deirEzZor] },
};

// Label, note, icon and colour of each marker; `image` where text.yaml gives one, `rank` as map.yaml gives it.
const markers = {
  'van-april-1915': { at: P.van, icon: 'house', color: 'armenia', label: 'Van', note: 'Fighting begins at dawn, 20 April 1915', rank: 3 },
  'aygestan': { at: P.aygestan, icon: 'shield', color: 'armenia', label: 'Aygestan', note: 'Held behind some eighty barricaded posts', rank: 2 },
  'van-citadel': { at: P.citadel, icon: 'castle', color: 'ottoman', label: 'The citadel of Van', image: 'van-citadel-and-old-town',
    note: 'Guns fire down on the old town from 20 April 1915', rank: 1 },
  'ercis-april-1915': { at: P.ercis, icon: 'skull', color: 'ottoman', label: 'Erciş', note: 'The Armenian men are killed, 19 April 1915' },
  'shatakh': { at: P.shatakh, icon: 'shield', color: 'armenia', label: 'Shatakh', note: 'Attacked in mid-April 1915; its Armenians hold out' },

  'constantinople-april-1915': { at: P.constantinople, icon: 'landmark', color: 'ottoman', label: 'Constantinople',
    note: 'Armenian leaders arrested, night of 24 to 25 April 1915' },
  'erzurum-1915': { at: P.erzurum, icon: 'users', color: 'ottoman', label: 'Erzurum',
    note: 'The villagers of its plain are sent off, 16 May 1915' },
  'bitlis-1915': { at: P.bitlis, icon: 'skull', color: 'ottoman', label: 'Bitlis',
    note: 'The Armenian men are rounded up from 25 June 1915' },
  'kemah': { at: P.kemahGorge, icon: 'skull', color: 'ottoman', label: 'The gorge of Kemah',
    note: 'One of the main killing places, May and June 1915' },
  'aleppo-1915': { at: P.aleppo, icon: 'users', color: 'ottoman', label: 'Aleppo', image: 'armenian-refugees-syria-1915',
    note: 'The convoys that get through come by here' },
  'ras-al-ayn': { at: P.rasAlAyn, icon: 'tent', color: 'ottoman', label: 'Ras al-Ayn',
    note: 'Deportees in the camp are killed from March 1916' },
  'deir-ez-zor': { at: P.deirEzZor, icon: 'tent', color: 'ottoman', label: 'Deir ez-Zor',
    note: 'The second wave of killing, summer and autumn 1916' },

  'v-beach': { at: P.vBeach, icon: 'ship', color: 'britain', label: 'V Beach', note: 'Under fire all day, and won only on 26 April 1915', rank: 3 },
  'w-beach': { at: P.wBeach, icon: 'anchor', color: 'britain', label: 'W Beach', image: 'w-beach-landing-1915',
    note: 'The Lancashire Fusiliers break through the wire', rank: 2 },
  'x-beach': { at: P.xBeach, icon: 'anchor', color: 'britain', label: 'X Beach', note: 'Twelve men watch the shore; the landing is easy' },
  'y-beach': { at: P.yBeach, icon: 'anchor', color: 'britain', label: 'Y Beach', note: 'Landed on unopposed, given up on 26 April 1915' },
  's-beach': { at: P.sBeach, icon: 'anchor', color: 'britain', label: 'S Beach', note: 'Taken with little resistance, 25 April 1915' },
  'kum-kale-april-1915': { at: P.kumKale, icon: 'anchor', color: 'france', label: 'Kum Kale',
    note: 'A French regiment lands as a diversion, 25 April 1915' },

  // no note: map.yaml gives none
  'anzac-cove-april-1915': { at: P.anzac, icon: 'anchor', color: 'ottoman', label: 'Anzac Cove', rank: 2 },
  'gaba-tepe': { at: P.gabaTepe, icon: 'shield', color: 'ottoman', label: 'Gaba Tepe', note: 'The corps is to land north of this headland' },
  'sari-bair-april-1915': { at: P.sariBair, icon: 'mountain', color: 'ottoman', label: 'Sari Bair', image: 'sari-bair-from-the-sea',
    note: 'The heights the corps is to take' },
  'maidos': { at: P.maidos, icon: 'flag', color: 'ottoman', label: 'Maidos', note: 'The way across the peninsula leads here' },
  'boghali': { at: P.boghali, icon: 'tent', color: 'ottoman', label: 'Boghali', note: "Mustafa Kemal's 19th Division lies in reserve" },

  'krithia-april-1915': { at: P.krithia, icon: 'house', color: 'ottoman', label: 'Krithia', note: 'The aim of the attack, 28 April 1915', rank: 2 },
  'achi-baba-april-1915': { at: P.achiBaba, icon: 'mountain', color: 'ottoman', label: 'Achi Baba', note: 'The height the Allies hope to storm later' },
  'gully-ravine-april-1915': { at: P.gullyRavine, icon: 'map-pin', color: 'ottoman', label: 'Gully Ravine', image: 'gully-ravine-1915',
    note: 'The British left advances on both sides of it' },
  'cape-helles-april-1915': { at: P.capeHelles, icon: 'anchor', color: 'britain', label: 'Cape Helles',
    note: 'The beaches here are joined by 27 April 1915' },
  'kereves-dere-april-1915': { at: P.kerevesDere, icon: 'map-pin', color: 'ottoman', label: 'Kereves Dere',
    note: 'The French push forward to this ravine' },
};

// map.yaml gives a state's base zone, and a zone is cut once for the whole story by every land held on any page. So a
// page that shows held land lists the stage shared/zones.yaml makes for it in place of the base.
const STAGES = {
  'the-armenian-genocide': { 'ottoman-1914': 'ottoman-van-aug-1915', 'egypt-1914': 'egypt-sinai-1915' },
  'first-krithia': { 'ottoman-1914': 'ottoman-beachheads-apr-1915' },
};

const DIRS = { 'van': '010', 'the-armenian-genocide': '020', 'cape-helles': '030', 'anzac-cove': '040', 'first-krithia': '050' };

// ---- the plan, by the few forms these files are written in ----
const read = f => fs.readFileSync(`${PLAN}/${f}`, 'utf8');
const need = (m, what) => { if (!m) throw new Error('the plan gives no ' + what); return m; };
const words = s => s.split(',').map(x => x.trim()).filter(Boolean);
const mapBlock = id => {
  const [, rest] = need(('\n' + read('map.yaml')).match(new RegExp(`\\n${id}:\\n((?:(?: .*)?\\n)+)`)), `map of ${id}`);
  return rest;
};
const pageBlock = id => need(('\n' + read('pages.yaml')).split('\n- id: ').find(b => b.startsWith(id + '\n')), `page ${id}`);
const field = (b, name) => (b.match(new RegExp(`^  ${name}: "?(.*?)"?$`, 'm')) || [])[1];
const planned = id => {
  const m = mapBlock(id), p = pageBlock(id);
  return {
    title: field(p, 'title'), date: field(p, 'date'), when: field(p, 'when'), until: field(p, 'until'),
    markers: words(need(p.match(/^  markers: \[(.*)\]$/m), `markers of ${id}`)[1]),
    battle: (p.match(/battles: \[\{ id: ([a-z0-9-]+)/) || [])[1],
    bbox: need(m.match(/^  bbox: \[(.*)\]$/m), `bbox of ${id}`)[1],
    zones: words(need(m.match(/^  zones: \[(.*)\]$/m), `zones of ${id}`)[1]).map(z => STAGES[id]?.[z] ?? z),
    routes: [...m.matchAll(/^    - id: (\S+)$/gm)].map(x => x[1]),
  };
};
const planSources = id => {
  const t = read('text.yaml');
  const block = t.slice(t.indexOf(`\n  ${id}:\n`) + 1);
  return need(block.match(/\n    sources:\n((?:      - .*\n)+)/), `sources of ${id}`)[1].replace(/^ {6}/gm, '  ');
};

const yamlMarker = (id, m) => `${id}:\n  lnglat: [${m.at.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n` +
  (m.image ? `  image: ${m.image}\n` : '') + `  label: ${q(m.label)}\n` + (m.note ? `  note: ${q(m.note)}\n` : '') +
  (m.rank ? `  rank: ${m.rank}\n` : '');

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "Van and the Landings"\n');
for (const [id, number] of Object.entries(DIRS)) {
  const p = planned(id), dir = `${SEC}/${number}-${id}`;
  fs.mkdirSync(p.routes.length ? `${dir}/routes` : dir, { recursive: true });
  const when = p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when;
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${when}\nbbox: [${p.bbox}]\n` +
    `zones: [${p.zones.join(', ')}]\nroutes: [${p.routes.join(', ')}]\nmarkers: [${p.markers.join(', ')}]\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // The writer may change the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  fs.writeFileSync(file, y + (kept ? kept[0] : 'sources:\n' + planSources(id)));
  fs.writeFileSync(`${dir}/markers.yaml`, HEAD + p.markers.map(m => yamlMarker(m, need(markers[m], `drawing of ${m}`))).join(''));
  for (const r of p.routes) {
    const { name, color, at } = need(routes[r], `drawing of ${r}`);
    fs.writeFileSync(`${dir}/routes/${r}.geojson`, JSON.stringify({ type: 'Feature',
      properties: { id: r, name, style: 'solid', arrows: true, color }, geometry: { type: 'LineString', coordinates: at } }) + '\n');
  }
}
console.log('section 030: wrote', Object.keys(DIRS).length, 'pages');
