// Writes the page files, routes and markers of section 030, the-war-zone. Run from the repo root:
//   node content/ww1-sea-and-colonies-1914-1918/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones, battles and sources come from the plan, and .plan/stages.yaml puts a stage in a
// zone's place, so a change of either needs a rerun and no edit. Every route is a reconstruction: the sources give
// the stations and no track, and the comment over each says what the line follows. Places stand at the coordinates of
// their Wikipedia articles, and at OpenStreetMap's where an article has none.
import fs from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';

const STORY = 'content/ww1-sea-and-colonies-1914-1918';
const PLAN = `${STORY}/.plan/030-the-war-zone`;
const SEC = `${STORY}/pages/030-the-war-zone`;
const HEAD = `# Written by ${STORY}/.plans/pages030.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const read = file => load(fs.readFileSync(file, 'utf8'));
const planPages = read(`${PLAN}/pages.yaml`), planMap = read(`${PLAN}/map.yaml`);
const text = read(`${PLAN}/text.yaml`), planText = text.pages ?? text;
const stages = Object.entries(read(`${STORY}/.plan/stages.yaml`) ?? {});

const P = {
  rosyth: [-3.453, 56.021], harwich: [1.288, 51.944], wilhelmshaven: [8.106, 53.529],
  // the north-east part of the bank, where Corbett puts the meeting point
  dogger: [3.5, 55.0],
  // the open sea south of Ireland, inside the zone and clear of the legend on a laptop; and mid-Channel south of the
  // Isle of Wight
  warZone: [-7.6, 50.3], channel: [-1.8, 50.1],
  dieppe: [1.075, 49.925], doverStrait: [1.5, 51.0], shetland: [-1.333, 60.333],
  wreck: [-8.548, 51.4125], queenstown: [-8.297, 51.851], liverpool: [-2.992, 53.407],
  garua: [13.4, 9.3], gurin: [12.885, 9.112], mora: [14.15, 11.05], ngaundere: [13.567, 7.338],
  waterberg: [17.217, -20.417], otavi: [17.333, -19.65], tsumeb: [17.7, -19.25], namutoni: [16.983, -18.8],
  gaub: [17.750, -19.470], ombika: [15.941, -19.315], okaukuejo: [15.933, -19.183],
  // between Otavi and the spring named Khorab in OpenStreetMap [17.470, -19.459]. The article's point, 2.6 km from
  // Otavi, is that of the monument of 1973, and not of the farm where the force was shut in
  khorab: [17.4, -19.5],
  // the northern mouth nearest the ship; the firing position on this branch lies 9.6 km from the ship's place, and
  // Corbett has 11,000 yards
  rufijiMouth: [39.315, -7.72],
  mafia: [39.783, -7.85], darEsSalaam: [39.280, -6.816],
  elisabethville: [27.483, -11.664], likasi: [26.733, -10.983], fungurume: [26.3, -10.6], bukama: [25.833, -9.2],
  kabalo: [26.917, -6.05], lukuga: [29.191, -5.913], kigoma: [29.633, -4.883],
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });
const marker = (lnglat, icon, color, label, note, extra = {}) => ({ lnglat, icon, color, label, note, ...extra });

const pages = {
  'dogger-bank': {
    dir: '010-dogger-bank',
    // the two British forces sailed at the same time for one meeting point
    routes: ['hipper-1915-dogger-bank', ['beatty-1915-dogger-bank', 'tyrwhitt-1915-dogger-bank']],
    files: {
      // down the Jade, west of Heligoland to the bank's eastern side, and home south-east past the Blücher's place
      'hipper-1915-dogger-bank': route("Hipper's ships sail to the Dogger Bank and flee home, 23–24 January 1915", 'germany',
        [[8.19, 53.53], [8.19, 53.57], [8.16, 53.62], [8.08, 53.70], [8.05, 53.77], [7.85, 53.93], [7.55, 54.12],
          [6.6, 54.56], [5.2, 54.92], [4.25, 55.02], [4.0, 54.93], [4.4, 54.78], [5.33, 54.38], [6.4, 54.05],
          [7.5, 53.89], [7.98, 53.83]]),
      // out of the Forth, about south-east round the north of the bank to the meeting point, then the chase on the
      // Germans' south-western side, ending short of the Blücher's place
      'beatty-1915-dogger-bank': route("Beatty's battlecruisers sail from Rosyth to the Dogger Bank, 23–24 January 1915", 'britain',
        [[-3.40, 56.008], [-3.30, 56.01], [-3.15, 56.025], [-2.9, 56.10], [-2.6, 56.13], [-2.0, 56.13], [0.5, 55.78],
          [2.5, 55.38], [3.42, 55.08], [3.65, 54.86], [4.3, 54.65], [4.95, 54.42]]),
      // no course is given: north through open sea, clear of the coast of Norfolk
      'tyrwhitt-1915-dogger-bank': route("Tyrwhitt's ships sail from Harwich to the Dogger Bank, 23–24 January 1915", 'britain',
        [[1.31, 51.935], [1.42, 51.93], [1.78, 52.02], [2.15, 52.5], [2.75, 53.5], [3.2, 54.4], [3.44, 54.93]]),
    },
    markers: {
      rosyth: marker(P.rosyth, 'anchor', 'britain', 'Rosyth', "Beatty's five battlecruisers sail, 23 January 1915"),
      harwich: marker(P.harwich, 'anchor', 'britain', 'Harwich', "Tyrwhitt's ships sail in fog, 23 January 1915"),
      wilhelmshaven: marker(P.wilhelmshaven, 'anchor', 'germany', 'Wilhelmshaven',
        "Hipper's ships sail, evening of 23 January 1915"),
      'dogger-bank-battle': marker(P.dogger, 'waves', null, 'Dogger Bank', 'First shots at dawn, 24 January 1915'),
    } },
  'the-war-zone-declared': {
    dir: '020-the-war-zone-declared', routes: [], files: {},
    markers: {
      'war-zone': marker(P.warZone, 'triangle-alert', 'germany', 'the war zone',
        'Declared on 4 February 1915, in force on 18 February'),
      'english-channel': marker(P.channel, 'waves', 'germany', 'the Channel', 'All of it lies in the German war zone'),
      'dieppe-1915': marker(P.dieppe, 'ship', 'france', 'Dieppe', 'A ship is torpedoed off here, 18 February 1915'),
      'dover-strait-1915': marker(P.doverStrait, 'ship', 'neutral', 'the Strait of Dover',
        'Neutral tanker Belridge hit near here, February 1915'),
      'shetland-islands': marker(P.shetland, 'flag', 'britain', 'the Shetland Islands',
        'Ships north of here are not threatened'),
    } },
  'the-lusitania': {
    dir: '030-the-lusitania',
    routes: ['lusitania-1915-kinsale'],
    files: {
      // in from the open ocean by the point 120 nautical miles west-southwest of the Fastnet where the ship was at
      // 5 a.m. on 7 May, wide of the Fastnet, in towards the land after Brow Head, and back on the old course about
      // ten miles off the Old Head of Kinsale
      'lusitania-1915-kinsale': route('The liner Lusitania sails from New York for Liverpool, May 1915', 'britain',
        [[-20.0, 49.5], [-16.0, 50.1], [-12.53, 50.62], [-9.4, 51.22], [-8.95, 51.38], P.wreck]),
    },
    markers: {
      'lusitania-wreck': marker(P.wreck, 'ship', 'britain', 'the Old Head of Kinsale',
        'The Lusitania sinks off here, 7 May 1915', { rank: 2 }),
      queenstown: marker(P.queenstown, 'anchor', 'britain', 'Queenstown', 'The survivors are landed here, 7 May 1915'),
      liverpool: marker(P.liverpool, 'anchor', 'britain', 'Liverpool', 'The port the Lusitania was bound for'),
    } },
  'the-fort-at-garua': {
    dir: '040-the-fort-at-garua',
    routes: ['cunliffe-1915-garua'],
    files: {
      // up the south side of the Benue to Garua, then south over the plain and up to the plateau
      'cunliffe-1915-garua': route('Cunliffe marches from Gurin to Garua and on to Ngaundere, April – June 1915', 'britain',
        [P.gurin, [13.10, 9.15], [13.27, 9.18], P.garua, [13.46, 9.05], [13.50, 8.45], [13.62, 7.85], P.ngaundere]),
    },
    markers: {
      garua: marker(P.garua, 'castle', 'germany', 'Garua', 'The fort surrenders on 10 June 1915'),
      gurin: marker(P.gurin, 'flame', 'britain', 'Gurin', 'Raided by the Germans in April 1915'),
      mora: marker(P.mora, 'mountain', 'germany', 'Mora', 'The last German post in the north'),
      ngaundere: marker(P.ngaundere, 'flag', 'britain', 'Ngaundere', 'Taken by the Allies, 28 to 29 June 1915'),
    } },
  'south-west-africa-surrenders': {
    dir: '050-south-west-africa-surrenders',
    // the two wings rode at the same time
    routes: [['myburgh-1915-tsumeb', 'brits-1915-namutoni']],
    files: {
      // wide round the east by the way of Esere to Gaub, then into Tsumeb from the east
      'myburgh-1915-tsumeb': route("Myburgh's riders go by the Waterberg and Gaub to Tsumeb, June – July 1915", 'britain',
        [P.waterberg, [17.55, -20.32], [17.88, -20.0], [17.86, -19.66], P.gaub, [17.83, -19.33], P.tsumeb]),
      // from Ombika to Okaukuejo at the pan's south-west corner, then along its south side
      'brits-1915-namutoni': route("Brits's riders go round the Etosha Pan to Namutoni, July 1915", 'britain',
        [P.ombika, P.okaukuejo, [16.2, -19.08], [16.5, -19.03], [16.8, -18.92], P.namutoni]),
    },
    markers: {
      waterberg: marker(P.waterberg, 'mountain', 'britain', 'the Waterberg',
        "Myburgh's riders are here on 26 June 1915"),
      otavi: marker(P.otavi, 'train-front', 'germany', 'Otavi', 'Botha beats Ritter here, 1 July 1915'),
      tsumeb: marker(P.tsumeb, 'train-front', 'germany', 'Tsumeb', 'Surrenders to Myburgh, 6 July 1915'),
      namutoni: marker(P.namutoni, 'castle', 'germany', 'Namutoni', 'Surrenders to Brits, 8 July 1915'),
      khorab: marker(P.khorab, 'flag', 'germany', 'Khorab', 'The German force surrenders, 9 July 1915', { rank: 2 }),
    } },
  'the-konigsberg-destroyed': {
    dir: '060-the-konigsberg-destroyed',
    routes: ['monitors-1915-rufiji'],
    files: {
      // from the water west of the island to the northern mouth nearest the ship, and some four miles up it
      'monitors-1915-rufiji': route('Two British monitors sail from Mafia Island into the Rufiji, July 1915', 'britain',
        [[39.66, -7.85], [39.55, -7.76], [39.42, -7.70], [39.335, -7.70], [39.312, -7.73], [39.310, -7.755],
          [39.304, -7.772], [39.289, -7.793]]),
    },
    markers: {
      'rufiji-delta': marker(P.rufijiMouth, 'waves', 'germany', 'the Rufiji delta',
        'The monitors go in here, 6 and 11 July 1915'),
      'mafia-island': marker(P.mafia, 'plane', 'britain', 'Mafia Island',
        'Base of the monitors and aircraft, June to July 1915'),
      'dar-es-salaam': marker(P.darEsSalaam, 'anchor', 'germany', 'Dar es Salaam',
        "Five of the Königsberg's guns are mounted here"),
    } },
  'the-boats-of-lake-tanganyika': {
    dir: '070-the-boats-of-lake-tanganyika',
    routes: ['mimi-and-toutou-1915-lukuga'],
    files: {
      // up the railway through Northern Rhodesia, from well south of the frame, by Elisabethville and Likasi to
      // Fungurume; by road to Sankisia, 18 miles of railway short of Bukama; down the Lualaba to Kabalo; and by the
      // railway up the valley of the Lukuga
      'mimi-and-toutou-1915-lukuga': route('The Mimi and the Toutou travel from Cape Town to Lukuga, July – October 1915', 'britain',
        [[25.86, -17.85], [28.28, -15.42], [28.45, -14.44], [28.64, -12.97], [28.35, -12.35], [27.95, -11.95],
          P.elisabethville, P.likasi, P.fungurume, [26.22, -10.0], [26.03, -9.4], P.bukama, [26.05, -8.95],
          [26.18, -8.65], [26.43, -8.28], [26.79, -8.13], [26.95, -7.90], [26.81, -7.65], [27.04, -7.19],
          [27.01, -6.90], [26.97, -6.40], P.kabalo, [27.4, -5.99], [28.0, -5.74], [28.5, -5.92], P.lukuga]),
    },
    markers: {
      elisabethville: marker(P.elisabethville, 'train-front', 'belgium', 'Elisabethville',
        'The boats come through by railway, summer of 1915'),
      fungurume: marker(P.fungurume, 'train-front', 'belgium', 'Fungurume',
        'Railway ends, the road starts, August 1915'),
      lukuga: marker(P.lukuga, 'anchor', 'belgium', 'Lukuga', 'The Kingani is captured off here, 26 December 1915'),
      kigoma: marker(P.kigoma, 'anchor', 'germany', 'Kigoma', 'Base of the German steamers'),
    } },
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const stage = (zone, page) => stages.find(([, s]) => s.zone === zone && s.pages.includes(page))?.[0] ?? zone;
const imageOf = (page, id) => planText[page].images?.find(i => i.on === `marker ${id}`)?.name;
const yamlMarker = (page, id, m) => `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n` +
  (m.color ? `  color: ${m.color}\n` : '') + (imageOf(page, id) ? `  image: ${imageOf(page, id)}\n` : '') +
  `  label: ${q(m.label)}\n  note: ${q(m.note)}\n` + (m.rank === undefined ? '' : `  rank: ${m.rank}\n`);

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The War Zone, January – December 1915"\n');
for (const plan of planPages) {
  const p = pages[plan.id], map = planMap[plan.id], dir = path.join(SEC, p.dir), file = path.join(dir, 'page.yaml');
  fs.mkdirSync(dir, { recursive: true });
  // A reviewer or the writer may change the sources in page.yaml: a rerun keeps the lines already there.
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  fs.writeFileSync(file, HEAD + `title: ${q(plan.title)}\ndate: ${q(plan.date)}\n` +
    `when: ${plan.until ? `{ from: ${plan.when}, to: ${plan.until} }` : plan.when}\nbbox: ${list(map.bbox)}\n` +
    `zones: ${list(map.zones.map(z => stage(z, plan.id)))}\nroutes: ${list(p.routes)}\n` +
    `markers: ${list(plan.markers)}\n` + (plan.battles.length ? `battle: ${plan.battles[0].id}\n` : '') +
    (kept ? kept[0] : 'sources:\n' + planText[plan.id].sources.map(s => `  - ${q(s)}\n`).join('')));
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + plan.markers.map(id => yamlMarker(plan.id, id, p.markers[id])).join(''));
  for (const [id, f] of Object.entries(p.files)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 030: wrote', planPages.length, 'pages');
