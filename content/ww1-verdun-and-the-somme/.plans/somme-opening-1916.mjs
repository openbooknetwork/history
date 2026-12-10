// Writes the three phase pages of the opening of the Somme, 1–13 July 1916: page.yaml, markers.yaml. Change them
// here and run it again: `node content/ww1-verdun-and-the-somme/.plans/somme-opening-1916.mjs` from the repo root.
//
// The plan is .plan/040-the-somme-opens/battles/somme-opening-1916.yaml, and the ground file beside it gives the
// Somme and the Ancre, drawn here as water. The field is about 30 km from Gommecourt to Foucaucourt, so a unit is a
// corps or a division and its block stands on its stretch of front: each block is given by the two ends of its front
// and the side it faces, and its depth lies behind that front. The fronts follow the villages the claims name
// (040.19, 040.24–040.31, 040.33–040.35, 040.37, 040.39, 040.40); where a front runs between them, its line is a
// reconstruction. The plan marks these moves a reconstruction, and no text speaks of how they are known: the Guard
// Corps throwing back the 56th Division at Gommecourt, XXXV Corps on the south flank, XXXV Corps at Barleux, XIII
// Corps in Trônes Wood, and the XIV Reserve Corps on the new line. The 19th, 23rd, 38th and 26th Reserve Divisions
// have no strength in the plan: their widths are chosen to read on the map, and no text gives them.
//
// Each phase has its own bbox: the north and the south of 1 July are two fields some 15 km apart, and one frame
// round both leaves every block a sliver on a phone. The last phase spans the whole front, as its moves do. A unit drawn in pieces, the XIV
// Reserve Corps along a bent front, keeps one id, so its pieces highlight together.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/040-the-somme-opens';
const BOX = {
  north: [2.590, 49.995, 2.745, 50.165],
  south: [2.680, 49.855, 2.880, 50.045],
  second: [2.600, 49.855, 2.950, 50.130],
};

// --- geometry: a block from the two ends of its front ---
const M_LAT = 111200;
const mx = (a, b) => (b[0] - a[0]) * M_LAT * Math.cos(((a[1] + b[1]) / 2) * Math.PI / 180);
const my = (a, b) => (b[1] - a[1]) * M_LAT;
// toward: 1 faces 90° clockwise from the line a → b, -1 faces 90° anticlockwise from it.
function block(side, type, a, b, depth, toward, id, name, extra = {}) {
  const width = Math.round(Math.hypot(mx(a, b), my(a, b)));
  const bearing = Math.atan2(mx(a, b), my(a, b)) * 180 / Math.PI;
  const f = frame([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], bearing);
  return { side, type, at: f.p(0, -toward * depth / 2), width, depth, facing: f.face(toward > 0 ? 90 : 270), id, name, ...extra };
}
const arrow = (side, path, width, id, name, style) => ({ side, path, width, id, name, ...(style ? { style } : {}) });
const clash = (at, size = 700) => ({ at, size });
const mark = (lnglat, label, note, color, icon = 'castle') => ({ lnglat, icon, color, label, note });

// --- the ground, the same on every phase: the Somme and the Ancre from the ground file ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/040-the-somme-opens/battles/somme-opening-1916-ground.geojson'), 'utf8'));
const water = ground.features
  .filter(f => (/^La Somme/.test(f.properties.name) && f.properties.km > 10) || (f.properties.name === 'Ancre' && f.properties.km > 10))
  .map(f => ({ path: f.geometry.coordinates, width: 160, id: f.properties.name === 'Ancre' ? 'ancre' : 'somme', name: f.properties.name === 'Ancre' ? 'The river Ancre' : 'The river Somme' }));

// --- the British units: their front of 1 July, from Gommecourt south to Maricourt (040.40) ---
const BR = 'britain', FR = 'france', DE = 'germany';
const D = 900;   // every block's depth: under it a block reads as a line on a phone at this bbox
const D3 = 1800; // the last phase's frame spans the whole front, so its blocks are deeper to read on a phone
const viiCorps = () => block(BR, 'infantry', [2.628, 50.152], [2.641, 50.123], D, -1, 'vii-corps', 'British VII Corps of the Third Army: the 46th and 56th Divisions, before Gommecourt');
const viiiCorps = () => block(BR, 'infantry', [2.640, 50.115], [2.653, 50.072], D, -1, 'viii-corps', 'British VIII Corps: the 31st, 4th and 29th Divisions, with the Newfoundland battalion, before Serre and Beaumont-Hamel');
const xCorps = () => block(BR, 'infantry', [2.667, 50.067], [2.679, 50.036], D, -1, 'x-corps', 'British X Corps: the 36th (Ulster) and 32nd Divisions, before Thiepval, astride the Ancre');
const iiiCorps = () => block(BR, 'infantry', [2.679, 50.032], [2.693, 50.007], D, -1, 'iii-corps', 'British III Corps: the 8th and 34th Divisions, before Ovillers and La Boisselle, astride the Albert–Bapaume road');

// --- the German units north of the road (040.19, 040.40) ---
const guardCorps = () => block(DE, 'infantry', [2.653, 50.150], [2.661, 50.119], D, 1, 'guard-corps', 'German Guard Corps under Karl von Plettenberg, 3 divisions, opposite Gommecourt and Serre');
const reserve26 = () => block(DE, 'infantry', [2.662, 50.112], [2.699, 50.032], D, 1, '26th-reserve-division', 'German 26th Reserve Division, from Serre to Ovillers, astride the Ancre');
// The XIV Reserve Corps under Hermann von Stein, 2 divisions, from the Ancre to the Somme: three pieces of one front.
const XIV = 'German XIV Reserve Corps under Hermann von Stein, 2 divisions';
const xivPieces = (pieces, note) => pieces.map(([a, b, toward]) => block(DE, 'infantry', a, b, D, toward, 'xiv-reserve-corps', `${XIV}, ${note}`));

// --- 1. the north, 1 July: the attack fails from the Albert–Bapaume road to Gommecourt ---
const NORTH = 'the-somme-opening-the-north';
const SOUTH = 'the-somme-opening-the-south';
const SECOND = 'the-somme-opening-to-the-second-line';

const SOURCES = {
  firstDay: 'Wikipedia, “First day on the Somme”.',
  albert: 'Wikipedia, “Battle of Albert (1916)”.',
  somme: 'Wikipedia, “Battle of the Somme”.',
  krause: 'Jonathan Krause, “Western Front”, 1914-1918-online.',
  philpottSomme: 'William Philpott, “Somme, Battles of”, 1914-1918-online.',
  philpottWarfare: 'William Philpott, “Warfare 1914-1918”, 1914-1918-online.',
  greenhalgh: 'Elizabeth Greenhalgh, “General Ferdinand Foch and the French Contribution to the Battle of the Somme”, British Journal for Military History.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-verdun-and-the-somme/.plans/somme-opening-1916.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

writePlan(page(`021-${NORTH}`, '1 July: the North', '1 July 1916', '1916-07-01', ['krause', 'firstDay', 'albert', 'somme', 'philpottSomme', 'philpottWarfare']), {
  bbox: BOX.north,
  emblem: {
    water,
    units: [
      viiCorps(), viiiCorps(), xCorps(), iiiCorps(), guardCorps(), reserve26(),
      ...xivPieces([[[2.703, 50.028], [2.716, 50.003], 1]], 'from south of Ovillers to the Somme'),
    ],
    arrows: [
      arrow(BR, [[2.638, 50.142], [2.652, 50.141], [2.664, 50.136]], 260, 'vii-corps-attack', 'The 56th Division reaches the third German trench at Gommecourt and is driven out by evening; the 46th finds the wire uncut'),
      arrow(BR, [[2.650, 50.101], [2.658, 50.098], [2.662, 50.096]], 260, 'viii-corps-attack', 'VIII Corps attacks Serre and Beaumont-Hamel and is shot down in no man’s land'),
      arrow(BR, [[2.676, 50.055], [2.684, 50.060], [2.693, 50.064]], 260, 'x-corps-attack', 'The 36th (Ulster) Division takes the Schwaben Redoubt and reaches the German second line, and is driven out by night'),
      arrow(BR, [[2.689, 50.020], [2.695, 50.019], [2.699, 50.018]], 260, 'iii-corps-attack', 'III Corps attacks along the Albert–Bapaume road, after the mines either side of La Boisselle, and fails'),
      arrow(DE, [[2.680, 50.088], [2.672, 50.090], [2.664, 50.091]], 200, '26th-reserve-division-fire', 'The 26th Reserve Division comes up from its dugouts and mans its machine guns', 'fire'),
    ],
    clashes: [clash([2.657, 50.137]), clash([2.664, 50.084]), clash([2.690, 50.063]), clash([2.698, 50.019])],
  },
  markers: {
    [`${NORTH}-plettenberg`]: mark([2.676, 50.146], 'Plettenberg', 'The Guard Corps holds Gommecourt', DE, 'user'),
    [`${NORTH}-gommecourt`]: mark([2.648, 50.139], 'Gommecourt', 'The 56th Division driven out by evening', DE),
    [`${NORTH}-serre`]: mark([2.662, 50.107], 'Serre', 'The attack shot down before it', DE),
    [`${NORTH}-beaumont-hamel`]: mark([2.656, 50.084], 'Beaumont-Hamel', 'The Newfoundlanders lose 91 per cent', DE),
    [`${NORTH}-thiepval`]: mark([2.686, 50.054], 'Thiepval', 'Holds all day', DE),
    [`${NORTH}-schwaben-redoubt`]: mark([2.6815, 50.0625], 'Schwaben Redoubt', 'Taken, then lost by night', DE),
    [`${NORTH}-la-boisselle`]: mark([2.693, 50.020], 'La Boisselle', 'Holds between the two mines', DE),
  },
});

// --- 2. the south, 1 July: the British right and the French take the German first position ---
writePlan(page(`022-${SOUTH}`, '1 July: the South', '1 July 1916', '1916-07-01', ['krause', 'firstDay', 'albert', 'somme', 'philpottWarfare', 'greenhalgh']), {
  bbox: BOX.south,
  emblem: {
    water,
    units: [
      block(BR, 'infantry', [2.722, 50.003], [2.758, 50.004], D, -1, 'xv-corps', 'British XV Corps: the 21st and 7th Divisions and the 50th Brigade of the 17th; Mametz taken, Fricourt cut off'),
      block(BR, 'infantry', [2.762, 49.999], [2.796, 49.999], D, -1, 'xiii-corps', 'British XIII Corps: the 18th and 30th Divisions; Montauban taken'),
      block(FR, 'infantry', [2.808, 49.979], [2.810, 49.961], D, -1, 'xx-corps', 'French XX Corps: the 11th, 39th, 72nd and 153rd Divisions, north of the Somme'),
      block(FR, 'infantry', [2.826, 49.932], [2.814, 49.902], D, -1, 'i-colonial-corps', 'French I Colonial Corps: the 2nd, 3rd and 16th Colonial and 99th Territorial Divisions, south of the Somme'),
      block(FR, 'infantry', [2.811, 49.897], [2.793, 49.870], D, -1, 'xxxv-corps', 'French XXXV Corps: the 51st, 61st and 121st Divisions, on the south flank'),
      block(DE, 'infantry', [2.847, 49.936], [2.813, 49.864], D, 1, 'xvii-corps', 'German XVII Corps, 3 divisions, south of the Somme: its first position lost'),
      ...xivPieces([[[2.703, 50.030], [2.716, 50.004], 1], [[2.728, 50.011], [2.800, 50.006], 1], [[2.819, 49.991], [2.823, 49.962], 1]], 'its first position south of the road lost'),
    ],
    arrows: [
      arrow(BR, [[2.735, 49.983], [2.737, 49.990], [2.740, 49.998]], 260, 'xv-corps-attack', 'XV Corps takes Mametz and cuts off Fricourt'),
      arrow(BR, [[2.778, 49.977], [2.780, 49.986], [2.781, 49.995]], 260, 'xiii-corps-attack', 'XIII Corps takes Montauban by mid-afternoon behind a creeping barrage'),
      arrow(FR, [[2.795, 49.970], [2.801, 49.971], [2.808, 49.970]], 260, 'xx-corps-attack', 'XX Corps attacks beside the British at 7.30 and takes all its objectives'),
      arrow(FR, [[2.805, 49.917], [2.813, 49.918], [2.821, 49.918]], 260, 'i-colonial-corps-attack', 'I Colonial Corps attacks two hours later, next to the river, and takes all its objectives'),
      arrow(FR, [[2.789, 49.885], [2.797, 49.884], [2.804, 49.883]], 260, 'xxxv-corps-attack', 'XXXV Corps attacks two hours later on the south flank and takes all its objectives'),
    ],
  },
  markers: {
    [`${SOUTH}-fayolle`]: mark([2.772, 49.952], 'Fayolle', 'The Sixth Army astride the Somme', FR, 'user'),
    [`${SOUTH}-stein`]: mark([2.765, 50.022], 'Stein', 'The XIV Reserve Corps loses its first position', DE, 'user'),
    [`${SOUTH}-fricourt`]: mark([2.715, 49.997], 'Fricourt', 'Cut off; given up in the night', DE),
    [`${SOUTH}-mametz`]: mark([2.738, 49.992], 'Mametz', 'Taken by XV Corps', BR),
    [`${SOUTH}-montauban`]: mark([2.781, 49.989], 'Montauban-de-Picardie', 'Taken by mid-afternoon', BR),
    [`${SOUTH}-foucaucourt`]: mark([2.778, 49.871], 'Foucaucourt-en-Santerre', 'South end of the French attack', FR),
  },
});

// --- 3. 2–13 July: up to the German second line ---
// La Boisselle, Contalmaison, Mametz Wood and Trônes Wood have no marker here: at a phone's size a marker of each
// would cover the block that took it, and each block's name gives its place and its day. Haig stands clear of VIII Corps.
writePlan(page(`023-${SECOND}`, 'Up to the German Second Line', '2–13 July 1916', '1916-07-02', ['albert', 'somme', 'philpottSomme', 'philpottWarfare', 'greenhalgh']), {
  bbox: BOX.second,
  emblem: {
    water,
    units: [
      viiiCorps(),
      block(BR, 'infantry', [2.692, 50.036], [2.709, 50.024], D3, -1, '19th-division', 'British 19th Division: La Boisselle taken, 3–4 July'),
      block(BR, 'infantry', [2.717, 50.035], [2.740, 50.034], D3, -1, '23rd-division', 'British 23rd Division: Contalmaison taken, 10 July'),
      block(BR, 'infantry', [2.748, 50.023], [2.768, 50.019], D3, -1, '38th-division', 'British 38th (Welsh) Division: Mametz Wood cleared, 12 July'),
      block(BR, 'infantry', [2.774, 50.008], [2.799, 50.003], D3, -1, 'xiii-corps', 'British XIII Corps, fighting for Trônes Wood'),
      block(FR, 'infantry', [2.812, 49.990], [2.834, 49.955], 1200, -1, 'xx-corps', 'French XX Corps: Hem taken on 5 July and Hardecourt on 8 July; it waits on the British'),
      block(FR, 'infantry', [2.910, 49.932], [2.890, 49.912], D3, -1, 'i-colonial-corps', 'French I Colonial Corps on the Flaucourt plateau, facing Péronne: Biaches taken on 9 July, La Maisonnette on 9–10 July'),
      block(FR, 'infantry', [2.873, 49.902], [2.856, 49.872], D3, -1, 'xxxv-corps', 'French XXXV Corps: its attack on Barleux fails'),
      block(DE, 'infantry', [2.917, 49.906], [2.895, 49.866], 1500, 1, 'xvii-corps', 'German XVII Corps on its third position, on the east side of the Flaucourt plateau'),
      ...xivPieces([[[2.712, 50.050], [2.800, 50.039], 1], [[2.816, 50.021], [2.849, 49.966], 1]], 'on its new line north of the Somme'),
    ],
    arrows: [
      arrow(BR, [[2.688, 50.016], [2.694, 50.020], [2.699, 50.025]], 260, '19th-division-attack', 'The 19th Division takes La Boisselle, 3–4 July'),
      arrow(BR, [[2.722, 50.008], [2.728, 50.018], [2.731, 50.027]], 260, '23rd-division-attack', 'The 23rd Division takes Contalmaison on 10 July'),
      arrow(BR, [[2.748, 50.001], [2.752, 50.010], [2.756, 50.018]], 260, '38th-division-attack', 'The 38th (Welsh) Division attacks Mametz Wood from 10 July and clears it on 12 July'),
      arrow(FR, [[2.810, 49.972], [2.818, 49.973], [2.825, 49.970]], 260, 'xx-corps-advance', 'XX Corps takes Hem on 5 July and Hardecourt on 8 July'),
      arrow(FR, [[2.830, 49.920], [2.858, 49.920], [2.893, 49.923]], 300, 'i-colonial-corps-advance', 'I Colonial Corps breaks through the German second position, 2–4 July, and takes Biaches on 9 July'),
    ],
    clashes: [clash([2.806, 50.007], 600), clash([2.877, 49.889], 600)],
  },
  markers: {
    [`${SECOND}-haig`]: mark([2.645, 50.126], 'Haig', 'Gives up the attack in the north', BR, 'user'),
    [`${SECOND}-flaucourt-plateau`]: mark([2.852, 49.925], 'Flaucourt plateau', 'French from 4 July', FR),
    [`${SECOND}-biaches`]: mark([2.922, 49.927], 'Biaches', 'Taken on 9 July', FR),
  },
});

console.log('somme-opening-1916: bboxes', JSON.stringify(BOX), 'water pieces', water.length);
