// Writes the three phase pages of the sweep of Wonsan, 10 to 25 October 1950: page.yaml and markers.yaml of 020, 030
// and 040 in section 030. Change them here and run it again from the repo root:
//   node content/korea-air-and-sea/.plans/wonsan-mines-1950.mjs
//
// The plan is .plan/030-mines-fire-and-jets/battles/wonsan-mines-1950.yaml. No file read gives coordinates: every
// position at sea is a reconstruction from the plan's points, and no text speaks of one. The islands have the shapes of
// .plan/rough-zones.yaml, drawn as land, since the base map has none of them. The ground file holds four small rivers
// of today that no claim names: they are left out, as the plan allows.
//
// Each block stands where the plan's `opens` puts it, and the arrows are the moves. Pirate, Redhead and Kite wait north
// of the two ways on the first page, for the day after the page opens. The ships are not to scale. A row of discs is a
// line of mines, and a disc stands for many of them: the lines lie as far apart as reads on a phone. Every block is at
// least 6 pixels deep there, and a single ship is one hull. The channel of 10 October has its real width of 3,000
// yards, and the later ones a width picked to hold the ships that sail in them.
// MS-14 and YMS-516 on the last page are of the type 'ships': a hull of the type 'destroyer' does not show there on a
// phone. The American sweepers stand far enough east to keep clear of the marker of Ung-do.
// The fleet of the last page waits north of the swept channel, clear of the five lines of the first page.
import fs from 'node:fs';
import path from 'node:path';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = 'content/korea-air-and-sea';
const SECTION = 'pages/030-mines-fire-and-jets';
const writePlan = planWriter(STORY);
const q = s => JSON.stringify(s);
const US = 'usa', ROK = 'south-korea', JP = 'japan', N = 'north-korea';

const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'map-pin') => ({ lnglat, icon, color, label, ...(note ? { note } : {}) });
const ship = (side, at, width, depth, facing, id, name) => unit(side, 'destroyer', at, width, depth, facing, id, name, { count: 1 });
const mines = (at, width, depth, facing, count, id, name) => unit(N, 'elephants', at, width, depth, facing, id, name, { count });

// --- the islands, the same on every page ---
const land = [
  { area: [[127.644, 39.235], [127.638, 39.246], [127.626, 39.248], [127.616, 39.239], [127.619, 39.227], [127.634, 39.222], [127.644, 39.235]] }, // Yo-do
  { area: [[127.638, 39.285], [127.635, 39.291], [127.628, 39.293], [127.622, 39.287], [127.624, 39.28], [127.632, 39.277], [127.638, 39.285]] }, // Ung-do
  { area: [[127.543, 39.212], [127.54, 39.218], [127.533, 39.22], [127.527, 39.214], [127.529, 39.207], [127.537, 39.204], [127.543, 39.212]] }, // Sin-do
  { area: [[127.563, 39.17], [127.56, 39.176], [127.553, 39.178], [127.547, 39.172], [127.549, 39.165], [127.557, 39.162], [127.563, 39.17]] }, // Hwangto-do
];
// A marker of an island stands on the part of it that keeps clear of the other markers on a phone.
// Its icon hangs under the point, so a marker's point lies north of what the icon covers.
const YO_DO = [127.63, 39.235], UNG_DO = [127.6285, 39.2918], WONSAN = [127.443, 39.153], KALMA = [127.49, 39.19];

// The two edges of a swept channel: its middle line moved sideways by half its width, in metres.
const KX = 86200, KY = 111000;
function channel(mid, width, id, name) {
  const edge = s => mid.map((p, i) => {
    const a = mid[Math.max(0, i - 1)], b = mid[Math.min(mid.length - 1, i + 1)];
    const dx = (b[0] - a[0]) * KX, dy = (b[1] - a[1]) * KY, l = Math.hypot(dx, dy);
    return [+(p[0] - s * dy / l * width / 2 / KX).toFixed(5), +(p[1] + s * dx / l * width / 2 / KY).toFixed(5)];
  });
  return [1, -1].map(s => ({ side: 'neutral', path: edge(s), width: Math.round(width / 16), id, name }));
}

// Points of a lane: `s` metres back to the east from its western end, `t` metres to port, the south, for a ship that
// goes west along it. `to` is a point on its middle line farther east.
function lane(end, to) {
  const dx = (to[0] - end[0]) * KX, dy = (to[1] - end[1]) * KY, l = Math.hypot(dx, dy), ex = dx / l, ey = dy / l;
  return (s, t) => [+(end[0] + (s * ex + t * ey) / KX).toFixed(5), +(end[1] + (s * ey - t * ex) / KY).toFixed(5)];
}

const BOOKS = {
  field: 'James A. Field Jr., History of United States Naval Operations: Korea (1962), chapter 8',
  cagle: 'Malcolm W. Cagle and Frank A. Manson, The Sea War in Korea (1957), chapter 4',
  cox: 'Samuel J. Cox, H-Gram 055-1, "Wonsan: October–November 1950", Naval History and Heritage Command (2020)',
  mcelroy: 'Paul McElroy, The Mining of Wonsan Harbor, North Korea in 1950 (1999)',
  menarchik: 'Jason D. Menarchik, North Korean Protective Mine Warfare (2010)',
  mcmullen: 'C. E. McMullen, report of the loss of USS Pirate, 1950, Naval History and Heritage Command',
  montross: 'Lynn Montross and Nicholas A. Canzona, U.S. Marine Operations in Korea, vol. 3',
  porter: "Samuel P. Porter, In Dangerous Waters: Japan's Forgotten Minesweeping Operations in the Korean War, Asia-Pacific Journal 20 (2022)",
  boose: 'Donald W. Boose Jr., Over the Beach: US Army Amphibious Operations in the Korean War (2008)',
  wikipedia: 'Wikipedia, "UN offensive into North Korea"',
};
function page(dir, title, date, when, until, books) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-air-and-sea/.plans/wonsan-mines-1950.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${until ? `{ from: ${when}, to: ${until} }` : when}`,
    // the zones of the battle's own page, by its ids
    'zones: [north-korea-1950-cut-dabe0f, south-korea-1950-10-10]', 'routes: []', 'sources:',
    ...books.map(b => `  - ${q(BOOKS[b])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the direct way, 10 October, and the longer one, 11 October ---
writePlan(page('020-wonsan-the-direct-way', 'Wonsan: The Direct Way', '10 – 11 October 1950', '1950-10-10', '1950-10-11', ['field', 'cagle', 'cox', 'mcelroy', 'menarchik']), {
  bbox: [127.425, 39.08, 128.135, 39.37],
  emblem: {
    land,
    works: [
      ...channel([[128.07, 39.30], [127.86, 39.25]], 2743, 'direct-channel', 'The channel swept on 10 October, 3,000 yards wide'),
      ...channel([[127.985, 39.3015], [127.72, 39.275]], 1500, 'north-channel', 'The channel swept on 11 October, marked with buoys'),
    ],
    units: [
      ...[[127.84, 39.25], [127.82, 39.245], [127.80, 39.24], [127.78, 39.235], [127.76, 39.23]].map(at =>
        mines(at, 4800, 1350, 75, 4, 'direct-way-mines', 'Five lines of moored mines across the direct way')),
      ship(US, [128.013, 39.2864], 1500, 3300, 253, 'pledge', 'Pledge, a steel minesweeper, leads on the direct way'),
      ship(US, [128.056, 39.2967], 1500, 3300, 253, 'incredible', 'Incredible, a steel minesweeper, follows Pledge'),
      unit(US, 'ships', [128.105, 39.3080], 3600, 4000, 253, 'wooden-sweepers', "Four small wooden minesweepers under D'Arcy Shouldice, behind the steel ones", { count: 4, rows: 2 }),
      unit(US, 'aircraft', [127.968, 39.2757], 2600, 2600, 253, 'helicopter', 'The helicopter that searches ahead of the ships', { count: 1 }),
      ship(US, [128.030, 39.3275], 1500, 3300, 255, 'pirate', 'Pirate, a steel minesweeper, on the longer way from 11 October'),
      ship(US, [128.070, 39.3370], 1350, 2800, 255, 'redhead', 'Redhead, a small wooden minesweeper, marks the channel on 11 October'),
      ship(US, [128.107, 39.3458], 1350, 2800, 255, 'kite', 'Kite, a small wooden minesweeper, marks the channel on 11 October'),
      unit(ROK, 'infantry', [127.462, 39.105], 3400, 1500, 345, 'rok-i-corps', 'South Korean I Corps, the 3rd and the Capital Divisions'),
    ],
    arrows: [
      arrow(US, [[127.948, 39.2709], [127.91, 39.2619], [127.868, 39.2518]], 480, 'pledge', 'Pledge and the ships behind her sweep west, 10 October'),
      arrow(US, [[127.852, 39.2482], [127.74, 39.2215], [127.63, 39.20], [127.525, 39.173]], 240, 'planned-way', 'The way planned to the beaches, given up on the evening of 10 October', 'dashed'),
      arrow(US, [[128.008, 39.3205], [127.95, 39.300], [127.84, 39.287], [127.728, 39.2758]], 480, 'pirate', 'Pirate, Pledge and Incredible sweep the longer way, 11 October'),
      arrow(ROK, [[127.458, 39.114], [127.453, 39.128], [127.446, 39.145]], 420, 'rok-i-corps', 'South Korean troops enter the town, 10 October'),
    ],
  },
  markers: {
    'wonsan-1010': mark(WONSAN, 'Wonsan', 'South Korean troops enter, 10 October', ROK, 'anchor'),
    'yo-do-1010': mark([127.629, 39.2295], 'Yo-do', 'The direct way passes south', N),
    'ung-do-1010': mark([127.63, 39.288], 'Ung-do', 'The longer way passes south', N),
    'wonsan-the-direct-way-mines': mark([127.806, 39.198], 'Five lines of mines', 'Seen from the helicopter', N, 'triangle-alert'),
  },
});

// --- 2. Pirate and Pledge, 12 October ---
// The formation of 12 October in the lane swept the day before: Pledge and Incredible to port of Pirate, each behind
// the one before, Kite beside Incredible. Pledge sinks at the end of her arrow, too near Pirate for a marker of her own.
const PIRATE = [127.603, 39.257], NORTH = [[127.83, 39.286], [127.72, 39.275]], at12 = lane(NORTH[1], NORTH[0]);
writePlan(page('030-wonsan-pirate-and-pledge', 'Wonsan: Pirate and Pledge', '12 October 1950', '1950-10-12', null, ['field', 'cagle', 'cox', 'mcmullen', 'mcelroy', 'montross', 'porter']), {
  bbox: [127.518, 39.195, 127.808, 39.315],
  emblem: {
    land,
    works: channel(NORTH, 4200, 'north-channel', 'The channel swept on 11 October'),
    units: [
      mines([127.63, 39.2625], 2900, 560, 90, 5, 'island-line-mines', 'A line of moored mines from Yo-do to Ung-do, one every 50 yards'),
      ...[[127.578, 39.2555], [127.5685, 39.254], [127.559, 39.2525]].map(at =>
        mines(at, 2600, 560, 82, 5, 'inner-mines', 'Three more lines of moored mines, reported by the helicopter')),
      unit(N, 'artillery', [127.5415, 39.2150], 1300, 600, 70, 'sin-do-guns', 'North Korean guns hidden on Sin-do'),
      ship(US, at12(900, -500), 650, 1700, 263, 'pirate', 'Pirate, a steel minesweeper with a crew of 77, in the lead'),
      ship(US, at12(2000, 250), 650, 1700, 263, 'pledge', 'Pledge, a steel minesweeper, second'),
      ship(US, at12(3100, 1000), 650, 1700, 263, 'incredible', 'Incredible, a steel minesweeper, third'),
      ship(US, at12(2500, -1450), 560, 1400, 263, 'redhead', 'Redhead, a small wooden minesweeper, marks the channel'),
      ship(US, at12(3300, 1680), 560, 1400, 263, 'kite', 'Kite, a small wooden minesweeper, marks the channel'),
      ship(US, at12(4400, -350), 800, 2000, 263, 'endicott', 'Endicott, a destroyer-minesweeper, behind the sweepers with her guns'),
      unit(US, 'ships', at12(6700, -600), 2200, 2400, 263, 'wooden-sweepers', "Four other small wooden minesweepers under D'Arcy Shouldice", { count: 4, rows: 2 }),
      unit(US, 'aircraft', [127.583, 39.3015], 2300, 1700, 180, 'carrier-aircraft', 'Aircraft of the carriers Philippine Sea and Leyte, 39 or 47 in the morning attack on the mines', { count: 5 }),
    ],
    arrows: [
      arrow(US, [at12(-50, -500), [127.67, 39.2695], [127.6085, 39.2580]], 130, 'pirate', 'Pirate leads west, cuts six mines and strikes one at 12.09'),
      arrow(US, [at12(1050, 250), [127.68, 39.2655], [127.630, 39.2585], [127.6155, 39.2540], [127.6095, 39.2490]], 130, 'pledge', "Pledge cuts three mines, stops for Pirate's crew, turns left and strikes a mine"),
      arrow(US, [at12(2150, 1000), [127.69, 39.2605], [127.645, 39.2555], [127.622, 39.2535]], 130, 'incredible', 'Incredible follows and cuts four mines'),
      arrow(US, [[127.648, 39.2500], [127.69, 39.2540], [127.734, 39.2592]], 110, 'incredible', 'Incredible is towed away with dead engines', 'dashed'),
      arrow(US, [at12(5450, -1550), at12(4200, -1930), at12(100, -1930), [127.668, 39.2835]], 130, 'wooden-sweepers', 'The small wooden sweepers come up and fire on the guns'),
      arrow(US, [at12(3300, -500), at12(1900, -1000), at12(-400, -1000), [127.662, 39.2755]], 130, 'endicott', 'Endicott follows the sweepers in'),
      arrow(US, [[127.657, 39.2747], [127.598, 39.2695], [127.548, 39.2225]], 130, 'endicott', 'Endicott fires on the guns', 'fire'),
      arrow(N, [[127.551, 39.2170], [127.573, 39.2250], [127.596, 39.2398]], 130, 'sin-do-guns', 'The guns fire on the ships and on the men in the water', 'fire'),
      arrow(US, [[127.590, 39.2925], [127.5820, 39.2810], [127.5725, 39.2685]], 130, 'carrier-aircraft', 'Bombs on the minefield past Yo-do, early in the morning'),
      arrow(US, [[127.572, 39.2935], [127.551, 39.2650], [127.5385, 39.2235]], 130, 'carrier-aircraft', 'Aircraft attack the guns'),
    ],
  },
  markers: {
    'yo-do-1012': mark(YO_DO, 'Yo-do', null, N),
    'ung-do-1012': mark(UNG_DO, 'Ung-do', null, N),
    'sin-do-1012': mark([127.5305, 39.2115], 'Sin-do', 'Guns here by most accounts', N),
    'wonsan-pirate-and-pledge-pirate': mark(PIRATE, 'Pirate and Pledge', null, US, 'skull'),
  },
});

// --- 3. the last miles, 13 to 25 October ---
const IN = [[127.93, 39.2965], [127.72, 39.275], [127.63, 39.2625], [127.606, 39.254], [127.6015, 39.242], [127.598, 39.226], [127.583, 39.206], [127.552, 39.192], [127.520, 39.177]];
const MS14 = [127.6275, 39.2095], YMS = [127.548, 39.1835], at13 = lane(IN[2], IN[1]);
writePlan(page('040-wonsan-the-last-miles', 'Wonsan: The Last Miles', '13 – 25 October 1950', '1950-10-13', '1950-10-25', ['field', 'cagle', 'cox', 'mcelroy', 'menarchik', 'montross', 'porter', 'boose', 'wikipedia']), {
  bbox: [127.425, 39.092, 127.81, 39.352],
  emblem: {
    land,
    works: channel(IN, 2000, 'channel', 'The channel swept to the beaches, clear on 25 October'),
    units: [
      ...[[127.5685, 39.254], [127.559, 39.2525]].map(at =>
        mines(at, 2600, 750, 82, 4, 'inner-mines', 'Moored mines past the islands')),
      mines([127.5205, 39.184], 3000, 750, 63, 4, 'magnetic-mines', 'Magnetic mines on the sea floor off the beaches'),
      unit(US, 'ships', at13(2500, 0), 1800, 1400, 260, 'wooden-sweepers', "Four small wooden minesweepers under D'Arcy Shouldice, Redhead and Kite among them", { count: 4, rows: 2 }),
      unit(JP, 'ships', at13(4050, 480), 900, 1500, 260, 'ms-14', 'MS-14, a Japanese minesweeper with a civilian crew', { count: 1 }),
      unit(ROK, 'ships', at13(4050, -480), 900, 1500, 260, 'yms-516', 'YMS-516, a South Korean minesweeper', { count: 1 }),
      unit(JP, 'ships', at13(6250, 0), 1900, 2700, 260, 'japanese-sweepers', 'Seven or eight other Japanese minesweepers, with civilian crews', { count: 7, rows: 3 }),
      unit(ROK, 'ships', at13(8450, 0), 1800, 1400, 260, 'rok-sweepers', 'The other two South Korean minesweepers', { count: 2 }),
      unit(ROK, 'infantry', [127.462, 39.105], 2600, 1000, 0, 'rok-i-corps', 'South Korean troops of I Corps, in the town since 10 October'),
      unit(US, 'merchant', [127.768, 39.326], 4200, 4800, 0, 'invasion-fleet', 'The invasion fleet, about 250 ships with the 1st Marine Division', { count: 9, rows: 3 }),
    ],
    arrows: [
      arrow(US, [at13(1500, 0), IN[3], IN[4], IN[5], IN[6], IN[7], [127.530, 39.1817]], 240, 'wooden-sweepers', 'The sweepers clear the way to the beaches, by 18 October, and sweep it again and again until 25 October'),
      arrow(JP, [[127.601, 39.2285], [127.607, 39.2170], [127.621, 39.2105]], 200, 'ms-14', 'MS-14 strikes a mine just south of Yo-do'),
      arrow(ROK, [[127.5755, 39.1975], [127.564, 39.1900], [127.5545, 39.1855]], 200, 'yms-516', 'YMS-516 sweeps off the beaches and strikes a magnetic mine'),
      arrow(ROK, [[127.465, 39.113], [127.479, 39.146], [127.489, 39.179]], 240, 'rok-i-corps', 'South Korean troops gain control of the peninsulas and islands, 17 October'),
      arrow(US, [[127.736, 39.308], [127.733, 39.326], [127.736, 39.344]], 240, 'invasion-fleet', 'The fleet steams up and down off the coast, 19 to 25 October'),
      arrow(US, [[127.800, 39.344], [127.803, 39.326], [127.800, 39.308]], 240, 'invasion-fleet', 'The fleet steams up and down off the coast, 19 to 25 October'),
      arrow(US, [[127.775, 39.302], [127.778, 39.291], [127.768, 39.2822], [127.743, 39.2778]], 240, 'invasion-fleet', 'The fleet goes in by the swept channel, 25 October'),
    ],
  },
  markers: {
    'wonsan-1013': mark(WONSAN, 'Wonsan', null, ROK, 'anchor'),
    'yo-do-1013': mark([127.63, 39.242], 'Yo-do', null, ROK),
    'ung-do-1013': mark(UNG_DO, 'Ung-do', null, ROK),
    'sin-do-1013': mark([127.5345, 39.2150], 'Sin-do', null, ROK),
    'kalma-1013': mark(KALMA, 'Kalma peninsula', 'The landing beaches', ROK, 'target'),
    'wonsan-the-last-miles-ms-14': mark(MS14, 'MS-14', 'Her cook is killed', JP, 'skull'),
    'wonsan-the-last-miles-yms-516': mark(YMS, 'YMS-516', 'Blown apart by a magnetic mine', ROK, 'skull'),
  },
});
