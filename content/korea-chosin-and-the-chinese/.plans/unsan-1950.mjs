// Writes the three phase pages of the 8th Cavalry's battle at Unsan, 1 to 6 November 1950: page.yaml and markers.yaml.
// Change them here and run it again: `node content/korea-chosin-and-the-chinese/.plans/unsan-1950.mjs` from the repo root.
//
// The plan is .plan/020-first-blow-and-pause/battles/unsan-1950.yaml. The Kuryong and the Samtan are drawn from the
// ground file beside it, with the courses of today.
//
// Frame: origin at Unsan, u metres north and w metres east of it. Unsan, the two bends and Ipsok stand where the page of
// the card has them, and Yongbyon where section 010 has it.
//
// Reconstructions, by the plan: that the two bends of today's river are the Camel's Head and the Turtle Head; the
// Nammyon, a short line from the west into the nose; the road fork, the ford and Ipsok; the battery and the tanks west
// of the town as phase 1 opens; the sides the Chinese close in from round the ring. Ours too: the line of each road
// between its known points, the way of the group from the ring to Yongbyon between the points the plan gives, and the
// sides its pursuers stand on. No source gives a front: every width and depth is chosen to read on the map, and no text
// gives one. The ring, about 180 m wide, is smaller than its block.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/020-first-blow-and-pause';
const A = 'usa', K = 'south-korea', C = 'china';

const UNSAN = [125.803, 39.972], CAMEL = [125.782, 39.935], TURTLE = [125.751, 39.907], IPSOK = [125.9, 39.91], YONGBYON = [125.805, 39.814];
const f = frame(UNSAN, 0), P = f.p;

const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/020-first-blow-and-pause/battles/unsan-1950-ground.geojson'), 'utf8'));
const course = i => ground.features[i].geometry.coordinates;
const water = width => [
  { path: course(0), width, id: 'kuryong', name: 'The Kuryong' },
  { path: course(1), width: width * 0.7, id: 'samtan', name: 'The Samtan' },
  { path: f.path([[-3700, -5400], [-3850, -4300], [-4100, -3300], [-4040, -2500], [-4080, -1820]]), width: width * 0.5, id: 'nammyon', name: 'The Nammyon' },
];
const road = (pts, width, id, name) => ({ side: 'neutral', path: f.path(pts), width, id, name });
const roads = width => [
  road([[-100, 100], [-1300, 500], [-2450, 600], [-2900, -300], [-3050, -1500], [-3600, -2400], [-4040, -2500], [-5500, -3800], [-7000, -5000], [-8670, -4435], [-10000, -3500], [-11560, -2300]], width, 'road-south', 'The main road, south from Unsan'),
  road([[-2450, 600], [-2700, 2000], [-3100, 3200], [-3560, 4010], [-5000, 6000], [-6894, 8274]], width, 'road-east', 'The road east from the fork, over the ford of the Kuryong to Ipsok'),
  road([[-2450, 600], [-2450, -800], [-2000, -2600]], width, 'road-west', 'The road west from the fork'),
];

const unit = (side, type, u, w, width, depth, facing, id, name) => ({ side, type, at: P(u, w), width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
// No marker has a note: on a laptop its box would cover the blocks beside it.
const mark = (lnglat, label, color, icon = 'house') => ({ lnglat, icon, color, label });

const SOURCES = {
  appleman: 'Roy E. Appleman, South to the Naktong, North to the Yalu, US Army official history, chapter 34.',
  stewart: 'Richard W. Stewart, The Chinese Intervention, US Army Center of Military History, 2000.',
  wikipedia: 'Wikipedia, "Battle of Unsan", from a Chinese army history.',
  chinese: 'Chinese Wikipedia, on the battle of Unsan (in Chinese).',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, from, to, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-chosin-and-the-chinese/.plans/unsan-1950.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: { from: ${from}, to: ${to} }`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the night attack: the lines of the late afternoon of 1 November, and the night that breaks them ---
writePlan(page('020-unsan-the-night-attack', 'Unsan: The Night Attack', '1–2 November 1950', '1950-11-01', '1950-11-02', ['appleman', 'stewart', 'wikipedia']), {
  bbox: f.box([[-10100, -5400], [4500, 8500]], 0),
  emblem: {
    water: water(150),
    works: roads(80),
    units: [
      unit(K, 'infantry', 1900, 1900, 1700, 500, 45, 'south-korean-15th', 'The South Korean 15th Regiment, dug in east of the Samtan'),
      unit(A, 'infantry', 1500, -850, 1300, 450, 0, 'us-1st-battalion', 'The 1st Battalion of the US 8th Cavalry, under John Millikin'),
      unit(A, 'infantry', -300, -2600, 1300, 450, 285, 'us-2nd-battalion', 'The 2nd Battalion of the US 8th Cavalry, under William Walton'),
      unit(A, 'artillery', -1200, -1900, 620, 380, 285, 'us-battery-west', 'A battery of the US 99th Field Artillery Battalion'),
      unit(A, 'armour', -1300, -1200, 620, 380, 285, 'us-tanks-west', 'A platoon of the US 70th Tank Battalion'),
      unit(A, 'infantry', -3400, -2500, 900, 400, 180, 'us-3rd-battalion', 'The 3rd Battalion of the US 8th Cavalry, under Robert Ormond, guarding the rear'),
      unit(A, 'infantry', -9900, -4000, 1000, 400, 0, 'us-5th-cavalry-1st-battalion', 'Two companies of the 1st Battalion, US 5th Cavalry'),
      unit(C, 'infantry', 3700, 3600, 2400, 700, 225, 'chinese-117th', 'The Chinese 117th Division'),
      unit(C, 'infantry', 3400, -3000, 2400, 700, 145, 'chinese-116th', 'The Chinese 116th Division'),
      unit(C, 'infantry', -2500, 1300, 620, 380, 270, 'chinese-roadblock-east', 'Chinese troops of the 116th Division, who cut the last road at 02.30 on 2 November'),
      unit(C, 'infantry', -2450, -250, 620, 380, 270, 'chinese-roadblock-west', 'Chinese troops, who cut the road about 800 m west of the fork'),
      unit(C, 'infantry', -8750, -4300, 1700, 400, 180, 'chinese-343rd', 'The Chinese 343rd Regiment, across the main road'),
    ],
    arrows: [
      arrow(C, [[3200, 3200], [2800, 2800], [2350, 2350]], 220, 'chinese-117th', 'The Chinese attack the South Koreans in the afternoon and evening of 1 November'),
      arrow(C, [[3000, -2100], [2500, -1300], [1850, -900]], 220, 'chinese-116th', 'The Chinese probe the 1st Battalion at 17.00 and strike its whole line at 19.30'),
      arrow(C, [[2850, -2700], [1700, -2000], [600, -1750], [-250, -2150]], 220, 'chinese-116th', 'About 21.00 the Chinese come down the ridge behind the 2nd Battalion'),
      arrow(K, [[1500, 1900], [300, 2200], [-900, 2700]], 160, 'south-korean-15th', 'The South Korean regiment breaks up after about 23.00', 'dashed'),
      arrow(A, [[1200, -400], [0, 700], [-1900, 450], [-3200, 1300], [-4700, 4800], [-6500, 7500]], 160, 'us-1st-battalion', 'Men of the 1st Battalion go back by the town and the fork, then over the hills to Ipsok', 'dashed'),
      arrow(A, [[-1050, -2800], [-2000, -2300], [-2900, -1000], [-4300, 1400], [-6000, 4800], [-7200, 7300]], 160, 'us-2nd-battalion', 'Men of the 2nd Battalion scatter into the hills south of the road; many reach Ipsok', 'dashed'),
      arrow(A, [[-1550, -1850], [-2150, -1450], [-2450, -650]], 120, 'us-battery-west', 'The battery is stopped at the block west of the fork'),
      arrow(A, [[-1630, -1130], [-1950, -850], [-2250, -520]], 120, 'us-tanks-west', 'The tanks are stopped at the block west of the fork'),
    ],
    clashes: [{ at: P(2130, 2130), size: 450 }, { at: P(1800, -1000), size: 450 }],
  },
  markers: {
    'unsan-the-night-attack-town': mark(UNSAN, 'Unsan', C),
    'unsan-the-night-attack-millikin': mark(P(3500, 300), 'Millikin', A, 'user'),
    'unsan-the-night-attack-walton': mark(P(0, -3950), 'Walton', A, 'user'),
    'unsan-the-night-attack-ipsok': mark(IPSOK, 'Ipsok', K),
  },
});

// --- 2. the ring: the column over the bridge, the failed relief from the south, and the night of 2 November ---
writePlan(page('030-unsan-the-ring', "Unsan: The Ring at the Camel's Head Bend", '2–3 November 1950', '1950-11-02', '1950-11-03', ['appleman', 'stewart', 'wikipedia']), {
  bbox: f.box([[-11000, -7300], [-1900, 500]], 0),
  emblem: {
    water: water(130),
    works: roads(60),
    units: [
      unit(A, 'infantry', -3400, -2500, 600, 300, 180, 'us-3rd-battalion', 'The 3rd Battalion of the US 8th Cavalry, under Robert Ormond; about 6 officers and 200 men can still fight on 2 November'),
      unit(A, 'armour', -3730, -2820, 320, 225, 180, 'us-ring-tanks', 'Tanks of the US 70th Tank Battalion; three are left by daylight'),
      unit(A, 'armour', -3730, -2120, 320, 225, 180, 'us-ring-tanks', 'Tanks of the US 70th Tank Battalion; three are left by daylight'),
      unit(A, 'infantry', -2450, -750, 380, 225, 235, 'us-2nd-battalion', 'About 50 men of the 2nd Battalion, who have been in the hills all day'),
      unit(A, 'infantry', -9850, -4650, 800, 350, 0, 'us-5th-cavalry-1st-battalion', 'The 1st Battalion of the US 5th Cavalry, left of the road'),
      unit(A, 'infantry', -9850, -3060, 720, 350, 0, 'us-5th-cavalry-2nd-battalion', 'The 2nd Battalion of the US 5th Cavalry, right of the road'),
      unit(A, 'infantry', -9500, -6400, 800, 350, 340, 'us-7th-cavalry-battalion', 'A battalion of the US 7th Cavalry, sent round the flank'),
      unit(C, 'infantry', -4620, -2900, 400, 225, 20, 'chinese-bridge-column', 'A Chinese column, about a company, taken for South Koreans at the bridge'),
      unit(C, 'infantry', -2550, -2500, 650, 250, 180, 'chinese-round-the-ring', 'Chinese troops round the 3rd Battalion, about 400 men in each attack'),
      unit(C, 'infantry', -3400, -3500, 650, 250, 90, 'chinese-round-the-ring', 'Chinese troops round the 3rd Battalion, about 400 men in each attack'),
      unit(C, 'infantry', -3450, -1500, 550, 250, 270, 'chinese-round-the-ring', 'Chinese troops round the 3rd Battalion, about 400 men in each attack'),
      unit(C, 'infantry', -8750, -4250, 1700, 400, 180, 'chinese-343rd', 'The Chinese 343rd Regiment, dug in on the ridge'),
    ],
    arrows: [
      arrow(C, [[-4460, -2830], [-4040, -2500], [-3620, -2480]], 110, 'chinese-bridge-column', 'The Chinese column walks over the bridge and attacks the command post, close to 03.00 on 2 November'),
      arrow(C, [[-2710, -2500], [-2950, -2500], [-3200, -2500]], 110, 'chinese-round-the-ring', 'The Chinese attack the ring six times in the night of 2 to 3 November'),
      arrow(C, [[-3400, -3340], [-3400, -3100], [-3400, -2860]], 110, 'chinese-round-the-ring', 'The Chinese attack the ring six times in the night of 2 to 3 November'),
      arrow(C, [[-3450, -1660], [-3430, -1900], [-3400, -2140]], 110, 'chinese-round-the-ring', 'The Chinese attack the ring six times in the night of 2 to 3 November'),
      arrow(A, [[-3760, -2990], [-4300, -3900], [-5700, -4900], [-7500, -5600]], 100, 'us-ring-tanks', 'The last three tanks leave the ring after dusk on 2 November and are abandoned about 5 km away', 'dashed'),
      arrow(A, [[-2580, -900], [-2850, -1400], [-3180, -2120]], 90, 'us-2nd-battalion', 'About 50 men of the 2nd Battalion break through to the ring in the night'),
      arrow(A, [[-9620, -4650], [-9350, -4650], [-9060, -4600]], 150, 'us-5th-cavalry-1st-battalion', 'The 1st Battalion of the 5th Cavalry attacks the ridge, 2 November'),
      arrow(A, [[-9620, -3080], [-9350, -3250], [-9060, -3700]], 150, 'us-5th-cavalry-2nd-battalion', 'The 2nd Battalion of the 5th Cavalry attacks the ridge, 2 November'),
      arrow(A, [[-10080, -4650], [-10400, -4640], [-10850, -4600]], 130, 'us-5th-cavalry-1st-battalion', 'The 1st Battalion of the 5th Cavalry goes back at dusk, by order', 'dashed'),
      arrow(A, [[-10080, -3120], [-10400, -3180], [-10850, -3300]], 130, 'us-5th-cavalry-2nd-battalion', 'The 2nd Battalion of the 5th Cavalry goes back at dusk, by order', 'dashed'),
      arrow(A, [[-9250, -6500], [-8600, -6750], [-7800, -6850]], 130, 'us-7th-cavalry-battalion', 'The battalion of the 7th Cavalry goes round the flank and never enters the fight'),
    ],
    clashes: [{ at: P(-3590, -2480), size: 220 }, { at: P(-9000, -4250), size: 300 }],
  },
  markers: {
    'unsan-the-ring-ormond': mark(P(-1800, -3600), 'Ormond', A, 'user'),
    'unsan-the-ring-camels-head-bend': mark(CAMEL, "Camel's Head Bend", A, 'map-pin'),
    'unsan-the-ring-turtle-head-bend': mark(TURTLE, 'Turtle Head Bend', C, 'map-pin'),
  },
});

// --- 3. the end of the battalion: the last days of the ring, the way out to the east, and 6 November ---
writePlan(page('040-unsan-the-end-of-the-battalion', 'Unsan: The End of the 3rd Battalion', '3–6 November 1950', '1950-11-03', '1950-11-06', ['appleman', 'stewart', 'wikipedia', 'chinese']), {
  bbox: f.box([[-18700, -4900], [-1100, 9200]], 0),
  emblem: {
    water: water(150),
    units: [
      unit(A, 'infantry', -3400, -2500, 900, 450, 180, 'us-3rd-battalion', 'The 3rd Battalion of the US 8th Cavalry in its ring; about 250 wounded stay behind with the surgeon'),
      unit(A, 'infantry', -15500, 2300, 1000, 500, 200, 'us-3rd-battalion-group', 'The group of about 200 men from the ring, surrounded on 6 November'),
      unit(C, 'infantry', -2100, -2500, 1000, 450, 180, 'chinese-round-the-ring', 'Chinese troops round the 3rd Battalion'),
      unit(C, 'infantry', -3400, -4000, 1000, 450, 90, 'chinese-round-the-ring', 'Chinese troops round the 3rd Battalion'),
      unit(C, 'infantry', -4900, -2900, 1000, 450, 10, 'chinese-round-the-ring', 'Chinese troops round the 3rd Battalion'),
      unit(C, 'infantry', -15300, 400, 1000, 450, 95, 'chinese-pursuers', 'Chinese troops who surround the group, 6 November'),
      unit(C, 'infantry', -17000, 2600, 1000, 450, 10, 'chinese-pursuers', 'Chinese troops who surround the group, 6 November'),
      unit(C, 'infantry', -15300, 4200, 1000, 450, 265, 'chinese-pursuers', 'Chinese troops who surround the group, 6 November'),
    ],
    arrows: [
      arrow(C, [[-2380, -2500], [-2700, -2500], [-3080, -2500]], 180, 'chinese-round-the-ring', 'The Chinese keep the ring under fire and work closer, then cover it with smoke on 4 November'),
      arrow(C, [[-3400, -3720], [-3400, -3400], [-3400, -3030]], 180, 'chinese-round-the-ring', 'The Chinese keep the ring under fire and work closer, then cover it with smoke on 4 November'),
      arrow(C, [[-4620, -2850], [-4200, -2700], [-3740, -2600]], 180, 'chinese-round-the-ring', 'The Chinese keep the ring under fire and work closer, then cover it with smoke on 4 November'),
      arrow(A, [[-3400, -1950], [-3000, 0], [-2000, 2600], [-2100, 4700], [-4300, 6500], [-7400, 7000], [-11200, 5000], [-15000, 2500]], 200, 'us-3rd-battalion-group', 'About 200 men leave the ring to the east on 4 November and go through the hills', 'dashed'),
      arrow(C, [[-15330, 700], [-15370, 1100], [-15420, 1650]], 180, 'chinese-pursuers', 'The Chinese close in on the group, 6 November'),
      arrow(C, [[-15330, 3900], [-15370, 3500], [-15430, 2950]], 180, 'chinese-pursuers', 'The Chinese close in on the group, 6 November'),
    ],
    clashes: [{ at: P(-15950, 2400), size: 500 }],
  },
  markers: {
    'unsan-the-end-of-the-battalion-ormond': mark(P(-1700, -700), 'Ormond', A, 'skull'),
    'unsan-the-end-of-the-battalion-ipsok': mark(IPSOK, 'Ipsok', A),
    'unsan-the-end-of-the-battalion-yongbyon': mark(YONGBYON, 'Yongbyon', A),
  },
});
