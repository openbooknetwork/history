// Writes the three phase pages of Second Ypres, 1915: page.yaml and markers.yaml. Change them here and run it again:
// `node content/ww1-west-1914-1915/.plans/second-ypres-1915.mjs` from the repo root.
//
// The plan is .plan/080-spring-1915/battles/second-ypres-1915.yaml: it gives each unit its place and each move its
// claim. The places are longitude and latitude, set against the villages of zones.mjs (T) and the zone edge of each
// page. The canal, the beeks and the lake of Zillebeke are read from the plan's ground file, in their course of today.
// The lake of Bellewaarde is not in it and is left off.
// The blocks stand as in the night of 22 to 23 April, on the morning of 4 May and on 25 May; the arrows start from the
// line at the start of each phase.
//
// Reconstructions: the two French divisions west of the canal on page 1; the retreat of the 2nd Canadian Brigade, the
// 52nd Reserve Division on Mauser Ridge and the German moves of 4 May on page 2; the Allied places of 24 May on page 3.
// The widths and depths of the blocks are unknown. They fill the sector the plan gives, and no text gives them.
// Left undrawn: the way of the 10th and 16th Battalions to Mouse Trap Farm, and on page 2 the right of the 4th Division
// drawing in, for want of room. The plan lists Geddes's detachment among the units and also says it gets no block, as it
// was broken up on 28 April. The check asks for the unit, so it stands at Sint-Jan, where it was on 23 April before it
// went forward (Edmonds, ch. X), with both dates in its name, as the Lahore Division stands at its start of 26 April.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const SECTION = 'pages/080-spring-1915';
const writePlan = planWriter(STORY);
const bbox = [2.825, 50.822, 3.015, 50.935];

const ground = JSON.parse(fs.readFileSync(
  path.join(STORY, '.plan/080-spring-1915/battles/second-ypres-1915-ground.geojson'), 'utf8')).features;
const metres = ([x1, y1], [x2, y2]) => Math.hypot((x2 - x1) * 70300, (y2 - y1) * 111200);
// Points closer together than `gap` metres are dropped: the engine's band round such a bend crosses itself.
const thin = (pts, gap) => pts.reduce((kept, p, i) => {
  if (!i || metres(kept.at(-1), p) >= gap) return [...kept, p];
  return i === pts.length - 1 ? [...kept.slice(0, -1), p] : kept;
}, []);
const courses = (name, id, label, width, gap) => ground
  .filter(f => f.properties.name === name && f.geometry.type === 'LineString')
  .map(f => ({ path: thin(f.geometry.coordinates, gap), width, id, name: label }));
const water = [
  ...courses('Ieperleekanaal', 'yser-canal', 'The canal from Ypres to the Yser', 70, 350),
  ...courses('Steenbeek', 'steenbeek', 'The Steenbeek', 30, 200),
  ...courses('Lekkerboterbeek', 'lekkerboterbeek', 'The Lekkerboterbeek', 25, 200),
  ...courses('Hanebeek', 'hanebeek', 'The Hanebeek', 25, 200),
  ...courses('Bellewaardebeek', 'bellewaardebeek', 'The Bellewaardebeek', 25, 200),
  { area: ground.find(f => f.properties.name === 'Zillebekevijver').geometry.coordinates[0], id: 'zillebeke-lake', name: 'The lake of Zillebeke' },
];

const GB = 'britain', FR = 'france', DE = 'germany';
const unit = (side, at, width, facing, id, name, type = 'infantry') => ({ side, type, at, width, depth: 330, facing, id, name });
const arrow = (side, pts, id, name, style, width = 130) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, icon, color, label, note, rank) => ({ lnglat, icon, color, label, ...(note ? { note } : {}), ...(rank ? { rank } : {}) });
const ypres = note => mark([2.8846, 50.8522], 'landmark', GB, 'Ypres', note, 3);

const EDMONDS = 'J. E. Edmonds and G. C. Wynne, Military Operations, France and Belgium, 1915, vol. I (1927).';
const DUGUID = 'A. F. Duguid, Official History of the Canadian Forces in the Great War, vol. I (1938).';
const JONES = 'Spencer Jones, Ypres, Battles of, 1914-1918-online (2015).';
const KRAUSE = 'Jonathan Krause, Western Front, 1914-1918-online (2015).';
const VETERANS = 'Veterans Affairs Canada, Battle of Ypres.';
const LLOYD = 'Nicholas Lloyd, French, John Denton Pinkstone, Earl of Ypres, 1914-1918-online.';
const q = s => JSON.stringify(s);
function page(dir, title, date, when, stage, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(/^sources:\n((?:  - .*\n)+)/m);
  const zones = [`germany-${stage}-1915`, 'france-spring-1915', `belgium-${stage}-1915`, 'britain-1914', 'neutral-1914'];
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1914-1915/.plans/second-ypres-1915.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, `zones: [${zones.join(', ')}]`, 'routes: []', 'sources:',
    kept ? kept[1].trimEnd() : sources.map(s => `  - ${q(s)}`).join('\n'), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the gas: 22 April, the blocks in the night, the arrows from the trenches of 5 p.m. ---
const G = 'second-ypres-the-gas';
writePlan(page(`030-${G}`, 'Second Ypres: the Gas', '22 April 1915', '1915-04-22', 'gas', [EDMONDS, DUGUID, KRAUSE, VETERANS]), {
  bbox,
  emblem: {
    water,
    units: [
      unit(DE, [2.8500, 50.9175], 1100, 255, '45th-reserve-division', 'German 45th Reserve Division, at Steenstrate late in the evening'),
      unit(DE, [2.8600, 50.9075], 1100, 235, '46th-reserve-division', 'German 46th Reserve Division, at the canal by Het Sas'),
      unit(DE, [2.8883, 50.8907], 2400, 203, '52nd-reserve-division', 'German 52nd Reserve Division, dug in on the south slope of Pilckem Ridge'),
      unit(DE, [2.9262, 50.8962], 1300, 116, '51st-reserve-division', 'German 51st Reserve Division, at the Steenbeek, short of Sint-Juliaan'),
      unit(FR, [2.8490, 50.8995], 1000, 43, '87th-territorial-division', 'French 87th Territorial Division, behind the canal after its flight'),
      unit(FR, [2.8615, 50.8850], 1300, 70, '45th-algerian-division', 'French 45th (Algerian) Division, behind the canal after its flight'),
      unit(GB, [2.9557, 50.9077], 1400, 32, '3rd-canadian-brigade', '3rd Canadian Brigade under Richard Turner: its old front, and its left bent back along the Poelkapelle road'),
      unit(GB, [2.9386, 50.8984], 1200, 295, '3rd-canadian-brigade', '3rd Canadian Brigade under Richard Turner: its old front, and its left bent back along the Poelkapelle road'),
      unit(GB, [2.9777, 50.8992], 1500, 31, '2nd-canadian-brigade', '2nd Canadian Brigade under Arthur Currie, before Gravenstafel'),
      unit(GB, [2.9182, 50.8815], 700, 0, '10th-and-16th-canadian-battalions', '10th and 16th Canadian Battalions, at the southern edge of Kitchener’s Wood'),
      unit(GB, [2.9920, 50.8780], 2700, 85, '28th-division', 'British 28th Division, from opposite Passendale to Polygon Wood'),
      unit(GB, [2.9770, 50.8407], 3200, 130, '27th-division', 'British 27th Division, from Polygon Wood towards Hill 60'),
    ],
    arrows: [
      arrow(FR, [[2.8770, 50.9150], [2.8700, 50.9035], [2.8545, 50.8990]], '87th-flight', 'The French 87th Territorial Division flees over the canal', 'dashed'),
      arrow(FR, [[2.9090, 50.9060], [2.9110, 50.8925], [2.9010, 50.8790], [2.8830, 50.8790], [2.8680, 50.8835]], '45th-algerian-flight', 'The French 45th (Algerian) Division flees south and south-west', 'dashed'),
      arrow(DE, [[2.8690, 50.9285], [2.8620, 50.9255], [2.8545, 50.9205]], '45th-reserve-attack', 'The German 45th Reserve Division attacks Steenstrate'),
      arrow(DE, [[2.8830, 50.9285], [2.8755, 50.9205], [2.8645, 50.9105]], '46th-reserve-attack', 'The German 46th Reserve Division goes to the canal and crosses it at Het Sas'),
      arrow(DE, [[2.9000, 50.9280], [2.8965, 50.9120], [2.8910, 50.8945]], '52nd-reserve-attack', 'The German 52nd Reserve Division follows the gas to Pilkem, reached at 5.30 p.m.'),
      arrow(DE, [[2.9290, 50.9275], [2.9265, 50.9150], [2.9245, 50.9020]], '51st-reserve-attack', 'The German 51st Reserve Division goes on past Langemark, towards 6 p.m.'),
      arrow(GB, [[2.9182, 50.8832], [2.9186, 50.8865], [2.9190, 50.8915]], 'kitcheners-wood-attack', 'The 10th and 16th Canadian Battalions go through Kitchener’s Wood near midnight', undefined, 110),
    ],
  },
  markers: {
    [`${G}-ypres`]: ypres('In Allied hands, 22 April 1915'),
    [`${G}-steenstrate`]: mark([2.8410, 50.9215], 'map-pin', DE, 'Steenstrate', 'Taken late in the evening, 22 April 1915', 1),
    [`${G}-langemark`]: mark([2.9184, 50.9135], 'map-pin', DE, 'Langemark', 'Lost towards 6 p.m., 22 April 1915', 2),
    [`${G}-pilckem-ridge`]: mark([2.8840, 50.8995], 'mountain', DE, 'Pilckem Ridge', 'Taken on 22 April 1915', 3),
    // Under their block, so that the label hides neither the block nor the arrow through the wood.
    [`${G}-10th-and-16th`]: mark([2.9182, 50.8765], 'swords', GB, '10th and 16th Battalions', "Attack Kitchener's Wood near midnight, 22 April 1915", 2),
    [`${G}-sint-juliaan`]: mark([2.9385, 50.8892], 'shield', GB, 'Sint-Juliaan', 'Still in Canadian hands, night of 22 April 1915', 2),
    [`${G}-turner`]: mark([2.9550, 50.9019], 'user', GB, 'Richard Turner', '3rd Canadian Brigade', 1),
  },
});

// --- 2. St Julien: 24 April to 4 May, the blocks on the morning of 4 May ---
const J = 'second-ypres-st-julien';
writePlan(page(`040-${J}`, 'Second Ypres: St Julien', '24 April – early May 1915', '1915-04-24', 'st-julien', [EDMONDS, DUGUID, VETERANS, LLOYD]), {
  bbox,
  emblem: {
    water,
    works: [{ side: GB, style: 'trench', width: 50, id: 'line-of-23-april', name: 'The thin line put together on 23 April by the detachment of A. D. Geddes and others',
      path: [[2.9205, 50.8808], [2.9080, 50.8803], [2.8985, 50.8797], [2.8905, 50.8812]] }],
    units: [
      unit(DE, [2.9010, 50.8848], 1400, 187, '52nd-reserve-division', 'German 52nd Reserve Division, on Mauser Ridge'),
      unit(DE, [2.9212, 50.8867], 1000, 190, '51st-reserve-division', 'German 51st Reserve Division, by Sint-Juliaan'),
      unit(DE, [2.9725, 50.8655], 1700, 266, 'xxvii-reserve-corps', 'German XXVII Reserve Corps, before Frezenberg on 4 May'),
      unit(DE, [2.9710, 50.8430], 1800, 272, 'xv-corps', 'German XV Corps, before the British 27th Division on 4 May'),
      unit(FR, [2.8812, 50.8820], 1100, 35, '152nd-french-division', 'French 152nd Division, east of the canal'),
      unit(GB, [2.9085, 50.8778], 1200, 356, '4th-division', 'British 4th Division, between Mouse Trap Farm and Turco Farm, its right drawn in'),
      unit(GB, [2.9420, 50.8747], 2200, 25, '28th-division', 'British 28th Division, from Frezenberg to Mouse Trap Farm'),
      unit(GB, [2.9563, 50.8450], 2200, 92, '27th-division', 'British 27th Division, by Sanctuary Wood and Hooge'),
      unit(GB, [2.9035, 50.8718], 700, 0, '10th-brigade', 'British 10th Brigade under C. P. A. Hull, on Hill Top Ridge on 4 May'),
      unit(GB, [2.8925, 50.8645], 900, 5, 'lahore-division', 'Lahore Division of the Indian Corps, at La Brique before its attack of 26 April'),
      unit(GB, [2.9170, 50.8685], 800, 30, 'northumberland-brigade', 'Northumberland Brigade, at Wieltje before its attack of 26 April'),
      unit(GB, [2.9050, 50.8612], 600, 0, 'geddes-detachment', 'The detachment of A. D. Geddes, at Sint-Jan before its counter-attack of 23 April; broken up on 28 April'),
      unit(GB, [2.8660, 50.8700], 800, 40, '2nd-canadian-brigade', '2nd Canadian Brigade under Arthur Currie, by the canal on 4 May'),
      unit(GB, [2.8400, 50.8720], 800, 60, '3rd-canadian-brigade', '3rd Canadian Brigade under Richard Turner, in reserve west of the canal on 4 May'),
    ],
    arrows: [
      arrow(GB, [[2.9530, 50.9045], [2.9440, 50.8940], [2.9390, 50.8845], [2.9290, 50.8770]], '3rd-canadian-retreat', 'The 3rd Canadian Brigade is forced back past Sint-Juliaan, 24 April', 'dashed'),
      arrow(GB, [[2.9760, 50.8940], [2.9590, 50.8850], [2.9350, 50.8735], [2.9240, 50.8690]], '2nd-canadian-retreat', 'The 2nd Canadian Brigade goes back from Gravenstafel, before dawn on 26 April', 'dashed'),
      arrow(GB, [[2.9930, 50.8560], [2.9790, 50.8545], [2.9640, 50.8525]], '27th-withdrawal', 'The 27th Division withdraws from Polygon Wood, night of 3 to 4 May', 'dashed'),
      arrow(GB, [[2.9880, 50.8790], [2.9730, 50.8775], [2.9575, 50.8745]], '28th-withdrawal', 'The 28th Division withdraws from Zonnebeke to Frezenberg Ridge, night of 3 to 4 May', 'dashed'),
      arrow(DE, [[2.9790, 50.9170], [2.9700, 50.9105], [2.9600, 50.9040]], 'second-gas-attack', 'A mixed brigade of the XXVII Reserve Corps follows the gas, 24 April'),
      arrow(DE, [[2.9370, 50.9130], [2.9365, 50.9030], [2.9365, 50.8935]], '51st-reserve-attack', 'The 51st Reserve Division takes Sint-Juliaan, afternoon of 24 April'),
      arrow(DE, [[3.0060, 50.8680], [2.9930, 50.8668], [2.9775, 50.8658]], 'xxvii-follow', 'The XXVII Reserve Corps follows through Zonnebeke and Polygon Wood, 4 May'),
      arrow(GB, [[2.9160, 50.8715], [2.9240, 50.8790], [2.9335, 50.8868]], '10th-attack', 'The 10th Brigade attacks towards Sint-Juliaan, 25 April'),
      arrow(GB, [[2.9205, 50.8710], [2.9260, 50.8752], [2.9345, 50.8797]], 'northumberland-attack', 'The Northumberland Brigade attacks towards Sint-Juliaan, 26 April'),
      arrow(GB, [[2.8930, 50.8665], [2.8935, 50.8740], [2.8965, 50.8822]], 'lahore-attack', 'The Lahore Division attacks Mauser Ridge, 26 and 27 April'),
      arrow(FR, [[2.8835, 50.8842], [2.8860, 50.8870], [2.8880, 50.8905]], '152nd-attack', 'The French 152nd Division attacks beside the Lahore Division, 26 April'),
    ],
  },
  markers: {
    [`${J}-ypres`]: ypres('In Allied hands, May 1915'),
    // No note: the marker stands by the village, and its note would hide the ends of the two attacks from the south.
    [`${J}-sint-juliaan`]: mark([2.9425, 50.8938], 'flag', DE, 'Sint-Juliaan', undefined, 3),
    [`${J}-gravenstafel`]: mark([2.9793, 50.8906], 'flag', DE, 'Gravenstafel', 'Left by the Canadians, 26 April 1915', 2),
    [`${J}-turner`]: mark([2.8335, 50.8665], 'user', GB, 'Richard Turner', '3rd Canadian Brigade', 1),
    [`${J}-currie`]: mark([2.8647, 50.8637], 'user', GB, 'Arthur Currie', '2nd Canadian Brigade', 1),
    [`${J}-hull`]: mark([2.9190, 50.8610], 'user', GB, 'C. P. A. Hull', 'His 10th Brigade attacks on 25 April 1915', 2),
    [`${J}-plumer`]: mark([2.8448, 50.8468], 'user', GB, 'Sir Herbert Plumer', 'Takes command, 27 April 1915', 2),
  },
});

// --- 3. the ridges: 8 to 25 May, the blocks on 25 May, the arrows from the line of 4 May ---
const R = 'second-ypres-the-ridges';
writePlan(page(`050-${R}`, 'Second Ypres: Frezenberg and Bellewaarde', '8 – 25 May 1915', '1915-05-08', 'ridges', [EDMONDS, DUGUID, JONES]), {
  bbox,
  emblem: {
    water,
    units: [
      unit(DE, [2.9355, 50.8785], 1100, 210, 'xxvi-reserve-corps', 'German XXVI Reserve Corps, at Mouse Trap Farm'),
      unit(DE, [2.9425, 50.8590], 1500, 250, 'xxvii-reserve-corps', 'German XXVII Reserve Corps, at Verlorenhoek and on Bellewaarde Ridge'),
      unit(DE, [2.9640, 50.8422], 1200, 262, 'xv-corps', 'German XV Corps, before Hooge'),
      unit(GB, [2.9035, 50.8756], 1200, 21, '4th-division', 'British 4th Division, from Wieltje to Turco Farm'),
      unit(GB, [2.9150, 50.8678], 700, 52, '10th-brigade', 'British 10th Brigade under C. P. A. Hull, at Wieltje'),
      unit(GB, [2.9280, 50.8622], 1100, 72, '28th-division', 'British 28th Division, west of Verlorenhoek'),
      unit(GB, [2.9350, 50.8515], 800, 62, '80th-brigade', 'British 80th Brigade, with Princess Patricia’s Canadians, behind Bellewaarde Ridge'),
      unit(GB, [2.9390, 50.8415], 800, 35, '1st-cavalry-division', 'British 1st Cavalry Division, on foot, south-west of Hooge', 'cavalry'),
      unit(GB, [2.9500, 50.8325], 1400, 85, '27th-division', 'British 27th Division, by Sanctuary Wood, where it fights from 8 to 13 May'),
    ],
    arrows: [
      arrow(GB, [[2.9530, 50.8697], [2.9440, 50.8687], [2.9320, 50.8645]], '28th-retreat', 'The 28th Division falls back from Frezenberg Ridge, 8 May', 'dashed'),
      arrow(GB, [[2.9185, 50.8812], [2.9130, 50.8806], [2.9065, 50.8783]], '4th-retreat', 'The 4th Division gives up the corner by Mouse Trap Farm, night after 24 May', 'dashed', 110),
      arrow(GB, [[2.8950, 50.8628], [2.9030, 50.8636], [2.9105, 50.8658]], '10th-advance', 'The 10th Brigade goes forward by Wieltje, evening of 8 May'),
      arrow(DE, [[2.9736, 50.8786], [2.9624, 50.8765], [2.9547, 50.8715]], 'xxvii-attack', 'The XXVII Reserve Corps breaks the front at Frezenberg, 8 May'),
      arrow(DE, [[2.9520, 50.8865], [2.9500, 50.8810], [2.9460, 50.8745]], 'xxvi-attack', 'The XXVI Reserve Corps attacks between Frezenberg and Mouse Trap Farm, 8 May'),
      arrow(DE, [[2.9790, 50.8362], [2.9680, 50.8362], [2.9555, 50.8355]], 'xv-attack', 'The XV Corps attacks the 27th Division by the Menin Road, 8 May'),
      arrow(DE, [[2.9625, 50.8402], [2.9550, 50.8400], [2.9475, 50.8402]], 'xv-gas-attack', 'The XV Corps follows the gas at Hooge, 24 May'),
      arrow(DE, [[2.9369, 50.8900], [2.9316, 50.8853], [2.9240, 50.8818]], 'xxvi-farm', 'The XXVI Reserve Corps takes Mouse Trap Farm, 24 May'),
    ],
  },
  markers: {
    [`${R}-ypres`]: ypres('In Allied hands at the end, 25 May 1915'),
    // These three stand by their places, close to the blocks, so they have no note: it would hide a block.
    [`${R}-frezenberg`]: mark([2.9600, 50.8690], 'mountain', DE, 'Frezenberg Ridge', undefined, 3),
    [`${R}-bellewaarde`]: mark([2.9520, 50.8532], 'mountain', DE, 'Bellewaarde Ridge', undefined, 2),
    [`${R}-mouse-trap-farm`]: mark([2.9236, 50.8802], 'flag', DE, 'Mouse Trap Farm', undefined, 2),
    [`${R}-plumer`]: mark([2.8630, 50.8560], 'user', GB, 'Sir Herbert Plumer', 'Leads the British Second Army from 6 May 1915', 2),
    [`${R}-albrecht`]: mark([2.9900, 50.8915], 'user', DE, 'Albrecht of Württemberg', 'Leads the German Fourth Army', 2),
  },
});
