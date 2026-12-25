// Writes the page files, routes and markers of section 010, the-cruisers-hunted. Run from the repo root:
//   node content/ww1-sea-and-colonies-1914-1918/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones, sources and marker notes are the plan's, .plan/010-the-first-shots-overseas/
// {pages,map,text,battles}.yaml; a zone that stages.yaml cuts for a page is listed as that stage. The stations of every
// route are the sources'; the comment over each route says what the line between them follows.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-sea-and-colonies-1914-1918';
const PLAN = `${STORY}/.plan/010-the-first-shots-overseas`;
const SEC = `${STORY}/pages/010-the-first-shots-overseas`;
const HEAD = `# Written by ${STORY}/.plans/pages010.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const read = f => yaml.load(fs.readFileSync(f, 'utf8'));

// Places: the coordinates of their Wikipedia articles, English or German, but for those with a comment. The plan's
// "about" coordinates only place a marker for the checks, so an article's own point stands before them.
const P = {
  scapa: [-3.05, 58.9], wilhelmshaven: [8.1056, 53.5286], dover: [1.5, 51], kamina: [1.1705, 7.5056],
  darEsSalaam: [39.2803, -6.8161], tsingtao: [120.3827, 36.0669], ponape: [158.225, 6.9],
  lome: [1.2153, 6.1308], notse: [1.1681, 6.9483], keteKrachi: [-0.0167, 7.8], tchetti: [1.6667, 7.8333],
  // the villages in OpenStreetMap: their articles give no coordinate
  tsevie: [1.2105, 6.4231], agbeluvoe: [1.1668, 6.6734],
  // where the railway crosses the river; the battle card stands on the same point
  khra: [1.17, 7.17],
  heligoland: [7.8853, 54.1825], harwich: [1.2883, 51.9444],
  // the mouth of the bay and of the river, on the water, as the plan has them; the articles give points farther in
  jade: [8.15, 53.6], ems: [6.9, 53.5],
  garua: [13.4, 9.3], yola: [12.46, 9.23], mora: [14.15, 11.05], duala: [9.7, 4.05],
  // the article on the Battle of Tepe has 12.873 E 9.341 N, a kilometre on the Nigerian side of the zones' border;
  // Tepe was the German border station on the Benue, so it stands just across the line
  tepe: [12.9, 9.347],
  // the station's village in OpenStreetMap, beside the war cemetery; the road ran there from Kabakaul on the coast
  bitaPaka: [152.3013, -4.4039], kabakaul: [152.3274, -4.3417],
  herbertshohe: [152.2681, -4.3419], rabaul: [152.1833, -4.2], toma: [152.1926, -4.3765],
  zanzibar: [39.199, -6.165], rufiji: [39.3639, -7.7739],
  // near the place of the sinking, on the patrol ground: the plan's inference
  broadFourteens: [3.75, 52.5],
  // the place of the wireless call, 52° 18' N and 3° 41' E (Corbett, vol. 1, ch. XII)
  sinking: [3.683, 52.3],
  ijmuiden: [4.6194, 52.4586], ostend: [2.9194, 51.2258],
  sandfontein: [18.5167, -28.6847], warmbad: [18.733, -28.45], portNolloth: [16.8667, -29.25],
  // the crossing on Natural Earth's Orange River; Steinkopf from OpenStreetMap
  ramansDrift: [18.23, -28.89], steinkopf: [17.7333, -29.2625],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// `m(place, icon, family)`: the family is the state that holds the place, or whose ships are there
const m = (lnglat, icon, color) => ({ lnglat, icon, color });

const pages = [
  { dir: '010-war-at-sea-begins', id: 'war-at-sea-begins', routes: [], routeFiles: {},
    markers: { 'scapa-flow-aug-1914': m(P.scapa, 'anchor', 'britain'), 'wilhelmshaven-aug-1914': m(P.wilhelmshaven, 'anchor', 'germany'),
      'dover-strait-aug-1914': m(P.dover, 'waves', 'britain'), 'kamina-station-aug-1914': m(P.kamina, 'radio-tower', 'germany'),
      'dar-es-salaam-aug-1914': m(P.darEsSalaam, 'ship', 'germany'), 'tsingtao-aug-1914': m(P.tsingtao, 'anchor', 'germany'),
      'spee-ponape-aug-1914': m(P.ponape, 'ship', 'germany') } },
  { dir: '020-togoland-falls', id: 'togoland-falls',
    // the three columns were on the march in the same days
    routes: [['bryant-1914-kamina', 'kete-krachi-column-1914-kamina', 'french-1914-dahomey-kamina']],
    routeFiles: {
      // the one railway and road inland (Corbett, vol. 1, p. 131), by the towns on it: Tsevie, Agbeluvoe and Nuatja
      'bryant-1914-kamina': route("Frederick Bryant's British column marches from Lomé to Kamina, August 1914", 'britain',
        [P.lome, P.tsevie, P.agbeluvoe, P.notse, P.khra, P.kamina]),
      // straight: no source read gives the road
      'kete-krachi-column-1914-kamina': route('A British column marches from Kete Krachi towards Kamina, August 1914', 'britain',
        [P.keteKrachi, P.kamina]),
      // straight from Tchetti in Dahomey, where the article on the campaign starts the column of Maroix
      'french-1914-dahomey-kamina': route("Jean Maroix's French column marches from Dahomey to Kamina, August 1914", 'france',
        [P.tchetti, P.kamina]),
    },
    markers: { 'lome-aug-1914': m(P.lome, 'flag', 'germany'), 'agbeluvoe-aug-1914': m(P.agbeluvoe, 'train-front', 'germany'),
      'khra-aug-1914': m(P.khra, 'waves', 'germany'), 'kamina-aug-1914': m(P.kamina, 'radio-tower', 'germany'),
      'kete-krachi-aug-1914': m(P.keteKrachi, 'flag', 'britain') } },
  { dir: '030-heligoland-bight', id: 'heligoland-bight',
    // the two German lines are of the same hours; Beatty turned in at 11.30, after the others were at sea
    routes: ['harwich-force-1914-heligoland-bight', ['german-cruisers-1914-heligoland-bight', 'mainz-1914-heligoland-bight'],
      'beatty-1914-heligoland-bight'],
    routeFiles: {
      // the points of the plan of attack (Corbett, vol. 1, pp. 100 and 101): south-east of the Dogger Bank, 25 miles
      // south-west of the Horns Reef light vessel at 4 a.m., 12 miles west of Heligoland at 8 a.m.
      'harwich-force-1914-heligoland-bight': route("Reginald Tyrwhitt's ships sail from Harwich to Heligoland, 27–28 August 1914", 'britain',
        [[1.3, 51.93], [1.4, 51.92], [2.2, 52.15], [3.2, 52.9], [3.6, 54.2], [5.2, 54.75], [7.15, 55.22], [7.45, 54.8], [7.5, 54.28]]),
      // the start is the Jade; the end is west of the island, short of the battle's place
      'german-cruisers-1914-heligoland-bight': route('German light cruisers sail out of the Jade one by one, 28 August 1914', 'germany',
        [P.jade, [8.05, 53.75], [7.9, 53.92], [7.6, 54.12]]),
      // out by the channel west of Borkum, then north-east to the waters where Corbett has it meet the British
      'mainz-1914-heligoland-bight': route('The light cruiser Mainz sails from the Ems, 28 August 1914', 'germany',
        [P.ems, [6.8, 53.5], [6.62, 53.55], [6.5, 53.66], [6.95, 53.92]]),
      // forty-odd miles west-north-west of 54° N 7° E, the position he steered for (Corbett, vol. 1, pp. 113 and 114)
      'beatty-1914-heligoland-bight': route("David Beatty's battlecruiser squadron sails into the Bight, 28 August 1914", 'britain',
        [[5.95, 54.27], [7, 54.02]]),
    },
    markers: { 'heligoland-aug-1914': m(P.heligoland, 'castle', 'germany'), 'harwich-aug-1914': m(P.harwich, 'anchor', 'britain'),
      'jade-aug-1914': m(P.jade, 'anchor', 'germany'), 'ems-aug-1914': m(P.ems, 'ship', 'germany') } },
  { dir: '040-garua-holds', id: 'garua-holds', routes: ['yola-column-1914-garua'],
    routeFiles: {
      // over the Benue at Yola and up its north side by Tepe; the way back is the same line
      'yola-column-1914-garua': route('The Yola column marches from Yola by Tepe to Garua, August 1914', 'britain',
        [P.yola, [12.47, 9.3], [12.65, 9.36], P.tepe, [13.05, 9.33], [13.22, 9.29], P.garua]),
    },
    markers: { 'garua-aug-1914': m(P.garua, 'castle', 'germany'), 'tepe-aug-1914': m(P.tepe, 'flag', 'britain'),
      'yola-aug-1914': m(P.yola, 'flag', 'britain'), 'mora-aug-1914': m(P.mora, 'mountain', 'germany'),
      'duala-sep-1914': m(P.duala, 'anchor', 'allies-occupied') } },
  { dir: '050-bita-paka', id: 'bita-paka', routes: ['australians-1914-bita-paka', 'australians-1914-toma'],
    routeFiles: {
      // the one road inland, about seven kilometres
      'australians-1914-bita-paka': route('The Australians advance from Kabakaul to Bita Paka, 11 September 1914', 'britain',
        [P.kabakaul, P.bitaPaka]),
      // over the ridge between the two places, and short of Toma, where the flag of truce met them
      'australians-1914-toma': route('The Australians advance from Herbertshöhe towards Toma, 14 September 1914', 'britain',
        [P.herbertshohe, [152.25, -4.358], [152.213, -4.371]]),
    },
    markers: { 'bita-paka-sep-1914': m(P.bitaPaka, 'radio-tower', 'germany'), 'kabakaul-sep-1914': m(P.kabakaul, 'flag', 'britain'),
      'herbertshohe-sep-1914': m(P.herbertshohe, 'flag', 'britain'), 'rabaul-sep-1914': m(P.rabaul, 'anchor', 'germany'),
      'toma-sep-1914': m(P.toma, 'landmark', 'germany') } },
  { dir: '060-zanzibar', id: 'zanzibar', routes: ['konigsberg-1914-zanzibar'],
    routeFiles: {
      // out of the delta, up the coast at a distance and in by the South Channel; it ends about 9,000 yards from the
      // Pegasus, where Corbett (vol. 1, p. 296) has the first shots
      'konigsberg-1914-zanzibar': route('The light cruiser Königsberg sails from the Rufiji to Zanzibar, 19–20 Sept 1914', 'germany',
        [[39.42, -7.76], [39.52, -7.62], [39.6, -7.2], [39.55, -6.85], [39.4, -6.6], [39.22, -6.42], [39.13, -6.23]]),
    },
    markers: { 'zanzibar-sep-1914': m(P.zanzibar, 'anchor', 'britain'), 'rufiji-sep-1914': m(P.rufiji, 'ship', 'germany'),
      // the plan's note reads "is blocked since", which is no English
      'dar-es-salaam-sep-1914': { ...m(P.darEsSalaam, 'anchor', 'germany'), note: 'The entrance has been blocked since August 1914' } } },
  { dir: '070-three-cruisers', id: 'three-cruisers', routes: ['flora-1914-ijmuiden'],
    routeFiles: {
      // straight from the place of the wireless call to the port
      'flora-1914-ijmuiden': route('The Dutch steamer Flora sails to IJmuiden with 286 men, 22 September 1914', 'neutral',
        [P.sinking, [4.56, 52.463]]),
    },
    markers: { 'broad-fourteens-sep-1914': m(P.broadFourteens, 'waves', 'britain'), 'harwich-sep-1914': m(P.harwich, 'anchor', 'britain'),
      'ijmuiden-sep-1914': m(P.ijmuiden, 'anchor', 'neutral'), 'ostend-sep-1914': m(P.ostend, 'anchor', 'belgium') } },
  { dir: '080-sandfontein', id: 'sandfontein', routes: ['lukin-1914-sandfontein', 'heydebreck-1914-sandfontein'],
    routeFiles: {
      // by the railway to Steinkopf, then straight to the drift and on to the wells
      'lukin-1914-sandfontein': route("Henry Lukin's column marches from Port Nolloth to Sandfontein, September 1914", 'britain',
        [P.portNolloth, P.steinkopf, P.ramansDrift, P.sandfontein]),
      // the main road, which crosses the plain about three miles west of the wells (Ploeger)
      'heydebreck-1914-sandfontein': route("Joachim von Heydebreck's troops march from Warmbad, 25–26 September 1914", 'germany',
        [P.warmbad, [18.62, -28.54], [18.5, -28.63], P.sandfontein]),
    },
    markers: { 'sandfontein-sep-1914': m(P.sandfontein, 'droplets', 'britain'), 'ramans-drift-sep-1914': m(P.ramansDrift, 'waves', 'britain'),
      'warmbad-sep-1914': m(P.warmbad, 'flag', 'germany'), 'port-nolloth-sep-1914': m(P.portNolloth, 'anchor', 'britain') } },
];

const plan = read(path.join(PLAN, 'pages.yaml')), mapPlan = read(path.join(PLAN, 'map.yaml'));
const text = read(path.join(PLAN, 'text.yaml')).pages, stages = read(`${STORY}/.plan/stages.yaml`);
const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const stageOf = (zone, page) => Object.entries(stages).find(([, s]) => s.zone === zone && s.pages.includes(page))?.[0] ?? zone;
const same = (what, a, b) => { if ([...a].join() !== [...b].join()) throw new Error(`${what} differ from the plan`); };

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The First Shots Overseas, August – September 1914"\n');
for (const p of pages) {
  const pp = plan.find(x => x.id === p.id), mp = mapPlan[p.id], ids = Object.keys(p.markers);
  same(`${p.id}: markers`, ids, pp.markers);
  same(`${p.id}: routes`, p.routes.flat().sort(), mp.routes.map(r => r.id).sort());
  const dir = path.join(SEC, p.dir), battle = pp.battles[0]?.id;
  fs.mkdirSync(p.routes.length ? path.join(dir, 'routes') : dir, { recursive: true });
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\n` +
    `when: ${pp.until ? `{ from: ${pp.when}, to: ${pp.until} }` : pp.when}\nbbox: ${list(mp.bbox)}\n` +
    `zones: ${list(mp.zones.map(z => stageOf(z, p.id)))}\nroutes: ${list(p.routes)}\nmarkers: ${list(ids)}\n`;
  if (battle) y += `battle: ${battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  const images = Object.fromEntries((text[p.id].images ?? []).filter(i => i.on?.startsWith('marker ')).map(i => [i.on.slice(7), i.name]));
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + ids.map(id => {
    const { lnglat, icon, color } = p.markers[id], { name, rank } = mp.markers[id];
    const note = p.markers[id].note ?? mp.markers[id].note;
    if (name.length > 30 || note.length > 60) throw new Error(`${id}: label or note too long`);
    return `${id}:\n  lnglat: ${list(lnglat)}\n  icon: ${icon}\n  color: ${color}\n` +
      (images[id] ? `  image: ${images[id]}\n` : '') + `  label: ${q(name)}\n  note: ${q(note)}\n` + (rank ? `  rank: ${rank}\n` : '');
  }).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 010: wrote', pages.length, 'pages');
