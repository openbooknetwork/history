// Writes the two phase pages of the battle of Chipyong-ni, 13 to 15 February 1951: page.yaml and markers.yaml. Change
// them here and run it again: `node content/korea-war-of-movement-1951/.plans/chipyong-ni-1951.mjs` from the repo root.
//
// The plan is .plan/020-ridgway-turns-the-army/battles/chipyong-ni-1951.yaml. Hill 397 and Goksu-ri stand where
// pages020.mjs has them, and the town on the card's coordinates. No source read gives coordinates for the rest, so these
// are reconstructions from the distances and directions of Mossman and Gugeler:
//   - the exact place of each battalion and company in the ring, which is about a mile across;
//   - the course of Route 24A between the town, its two road cuts and Goksu-ri, and south of Goksu-ri;
//   - where the Chinese stand on each side of the ring and beside Goksu-ri, and which way they leave;
//   - where Company G falls back to, where the Rangers stand on 15 February and where the tanks halt in the ring;
//   - the places of the two battalions of the US 5th Cavalry south of Goksu-ri.
// The widths of all units are unknown and chosen to read on the map; no text gives them.
//
// Frame: origin in the town, e metres to the east and n metres to the north.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/020-ridgway-turns-the-army';
const A = 'usa', F = 'un-battalions', X = 'china';
const TOWN = [127.637, 37.475], HILL_397 = [127.6419, 37.4569], GOKSU_RI = [127.6151, 37.421];
const f = frame(TOWN, 90), P = (e, n) => f.p(e, -n);
const box = (w, s, e, n) => f.box([[w, -s], [e, -n]], 0);

const unit = (side, type, e, n, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(e, n), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts.map(([e, n]) => P(e, n)), width, id, name, ...(style ? { style } : {}) });
const clash = (e, n, size = 200) => ({ at: P(e, n), size });
const mark = (e, n, label, note, color, icon = 'user') => ({ lnglat: P(e, n), icon, color, label, note });
const place = (lnglat, label, note, icon, color) => ({ lnglat, icon, color, label, note });

// --- the ground, the same on both phases: Route 24A, through the road cut at the ring and the deep one below Hill 397 ---
const ROAD = [[-2000, -9000], [-2060, -7500], [-1935, -6011], [-1500, -4800], [-900, -3500], [-380, -2500], [-120, -1700], [-330, -1150], [-390, -780]];
const works = [
  { side: 'neutral', path: [...ROAD, [-250, -350], [0, 0]].map(([e, n]) => P(e, n)), width: 35, id: 'route-24a', name: 'Route 24A, the western road south' },
];

// The ring, which stands in the same place on both phases. The second frame is wider and needs deeper blocks.
const ring = depth => [
  unit(A, 'infantry', -60, 790, 1150, depth, 355, 'us-1st-battalion', '1st Battalion of the US 23rd Infantry, with Companies A and C in the line', { bow: 140 }),
  unit(A, 'infantry', 800, 60, 950, depth, 90, 'us-3rd-battalion', '3rd Battalion of the US 23rd Infantry', { bow: 130 }),
  unit(A, 'infantry', 420, -720, 620, depth, 155, 'us-2nd-battalion', '2nd Battalion of the US 23rd Infantry', { bow: 60 }),
  unit(F, 'infantry', -760, -150, 1150, depth, 255, 'french-battalion', 'The French battalion under Ralph Monclar', { bow: 130 }),
];

const q = s => JSON.stringify(s);
const SOURCES = [
  'Billy C. Mossman, Ebb and Flow, November 1950 – July 1951, US Army official history, chapter XV.',
  'Russell A. Gugeler, Combat Actions in Korea, US Army, "Chipyong-ni" and "Task Force Crombez".',
];
const LATER = [
  'US Army, The Korean War: Restoring the Balance, 25 January – 8 July 1951.',
  'Wikipedia, Battle of Chipyong-ni, for the memoir of Xu Guofu.',
];
function page(dir, title, date, from, to, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-war-of-movement-1951/.plans/chipyong-ni-1951.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: { from: ${from}, to: ${to} }`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the first night: the attacks from 22:00 on, and the Chinese back in the hills on the morning of 14 February ---
writePlan(page('070-chipyong-ni-the-first-night', 'The First Night', '13–14 February 1951', '1951-02-13', '1951-02-14', SOURCES), {
  bbox: box(-2250, -2350, 2250, 2100),
  emblem: {
    works,
    units: [
      ...ring(180),
      unit(A, 'infantry', -130, -860, 300, 180, 180, 'company-g', 'Company G, on the low hill beside the road cut'),
      unit(A, 'infantry', -250, 480, 300, 170, 355, 'company-b', 'Company B, in reserve'),
      unit(A, 'infantry', 170, 480, 300, 170, 355, 'ranger-company', 'The Ranger company, in reserve'),
      unit(X, 'infantry', -60, 1750, 950, 240, 180, 'chinese-north', 'Chinese troops north of the ring'),
      unit(X, 'infantry', 1850, 0, 950, 240, 270, 'chinese-east', 'Chinese troops east of the ring'),
      unit(X, 'infantry', 433, -1520, 750, 240, 340, 'chinese-south', 'Chinese troops south of the ring'),
      unit(X, 'infantry', -1850, -120, 1050, 240, 80, 'chinese-west', 'Chinese troops west of the ring'),
    ],
    arrows: [
      arrow(X, [[90, 1600], [70, 1300], [20, 1010]], 90, 'chinese-north', 'The first assault, on Company C at about 23:30'),
      arrow(X, [[130, -1290], [20, -1180], [-90, -1010]], 80, 'chinese-south', 'The attack on Company G'),
      arrow(X, [[-1690, 260], [-1350, 260], [-1020, 180]], 80, 'chinese-west', 'The attacks on the French line, at two points'),
      arrow(X, [[-1630, -520], [-1250, -510], [-880, -420]], 80, 'chinese-west', 'The attacks on the French line, at two points'),
      arrow(X, [[1690, 180], [1350, 190], [1030, 130]], 90, 'chinese-east', 'The attacks on the 3rd Battalion, the last at 06:30'),
      arrow(X, [[-250, 1020], [-310, 1300], [-270, 1590]], 50, 'chinese-north', 'Back into the hills by the morning', 'dashed'),
      arrow(X, [[-220, -1010], [-200, -1330], [30, -1560]], 50, 'chinese-south', 'Back into the hills by the morning', 'dashed'),
      arrow(X, [[-1030, -120], [-1350, -80], [-1680, -110]], 50, 'chinese-west', 'Back into the hills in the morning', 'dashed'),
      arrow(X, [[1030, -130], [1350, -180], [1690, -150]], 50, 'chinese-east', 'Back into the hills in the morning', 'dashed'),
    ],
    clashes: [clash(10, 970, 180), clash(-110, -1030, 140), clash(-980, 170, 180), clash(-880, -430, 180), clash(980, 120, 180)],
  },
  markers: {
    'chipyong-ni-the-first-night-chipyong-ni': place(TOWN, 'Chipyong-ni', 'Freeman commands from the town', 'landmark', A),
    'chipyong-ni-the-first-night-hill-397': place(HILL_397, 'Hill 397', 'In Chinese hands', 'mountain', X),
    'chipyong-ni-the-first-night-monclar': mark(-1450, 1020, 'Monclar', 'Leads the French battalion', F),
  },
});

// --- 2. the second night and the tanks: the blocks stand as at about 17:15 on 15 February. In so wide a frame a marker on
// the town would cover the whole ring and the lost hill, so the town has none here: the marker of Chiles names it. ---
writePlan(page('080-chipyong-ni-the-second-night', 'The Second Night and the Tanks', '14–15 February 1951', '1951-02-14', '1951-02-15', [...SOURCES, ...LATER]), {
  bbox: box(-3500, -9150, 3000, 2750),
  emblem: {
    works,
    units: [
      ...ring(280),
      unit(A, 'infantry', -130, -860, 320, 280, 180, 'company-b', 'Company B, on the hill it has won back'),
      unit(A, 'infantry', -130, -535, 320, 280, 180, 'ranger-company', 'The Ranger company, which fights for the lost hill'),
      unit(A, 'infantry', 240, -320, 320, 280, 180, 'company-g', 'Company G, which lost its hill at about 03:00'),
      unit(A, 'armour', -430, -190, 320, 280, 20, 'crombez-tanks', 'The tanks of Marcel Crombez: 23 set out, with 160 infantrymen riding on them'),
      unit(A, 'infantry', -2750, -8750, 800, 300, 10, 'us-5th-cavalry-infantry', 'Two battalions of the US 5th Cavalry Regiment, who fight south of Goksu-ri'),
      unit(A, 'infantry', -1300, -8750, 800, 300, 10, 'us-5th-cavalry-infantry', 'Two battalions of the US 5th Cavalry Regiment, who fight south of Goksu-ri'),
      unit(X, 'infantry', -60, 1750, 950, 280, 180, 'chinese-north', 'Chinese troops north of the ring'),
      unit(X, 'infantry', 1850, 0, 950, 280, 270, 'chinese-east', 'Chinese troops east of the ring'),
      unit(X, 'infantry', 1180, -1900, 800, 280, 330, 'chinese-south', 'Chinese troops on Hill 397'),
      unit(X, 'infantry', -1850, -120, 1050, 280, 80, 'chinese-west', 'Chinese troops west of the ring'),
      unit(X, 'infantry', -950, -6150, 900, 280, 190, 'chinese-goksu-ri', 'A regiment of the Chinese 126th Division, at Goksu-ri'),
    ],
    arrows: [
      arrow(X, [[800, -1650], [400, -1420], [-60, -1040]], 110, 'chinese-south', 'The hardest attack of the night, off Hill 397 against Company G'),
      arrow(X, [[40, 1580], [40, 1300], [10, 1030]], 100, 'chinese-north', 'The attack on Companies A and C'),
      arrow(X, [[1680, 120], [1350, 130], [1050, 110]], 100, 'chinese-east', 'The attack on Companies I and K'),
      arrow(A, [[-20, 480], [-35, 100], [-70, -380]], 70, 'company-b', 'Company B and the Rangers go south for the lost hill'),
      arrow(A, [...ROAD, [-430, -385]], 85, 'crombez-tanks', 'Crombez and the tanks, from 15:45 to about 17:15 on 15 February'),
      arrow(X, [[1500, -2150], [1950, -2400], [2500, -2500]], 90, 'chinese-south', 'The Chinese leave Hill 397', 'dashed'),
      arrow(X, [[-60, 1920], [-80, 2250], [-60, 2650]], 90, 'chinese-north', 'The Chinese leave in the evening and the night of 15 February', 'dashed'),
      arrow(X, [[2020, 0], [2400, 30], [2850, 0]], 90, 'chinese-east', 'The Chinese leave in the evening and the night of 15 February', 'dashed'),
      arrow(X, [[-2020, -120], [-2450, -90], [-2950, -120]], 90, 'chinese-west', 'The Chinese leave in the evening and the night of 15 February', 'dashed'),
    ],
    clashes: [clash(-1720, -5500, 300), clash(-120, -1700, 260)],
  },
  markers: {
    'chipyong-ni-the-second-night-chiles': mark(-2000, 1850, 'Chiles', 'Takes command in Chipyong-ni', A),
    'chipyong-ni-the-second-night-hill-397': place(HILL_397, 'Hill 397', 'Chinese attack from here', 'mountain', X),
    'chipyong-ni-the-second-night-goksu-ri': place(GOKSU_RI, 'Goksu-ri', 'Chinese fire on the tanks', 'signpost', X),
    'chipyong-ni-the-second-night-crombez': mark(150, -3950, 'Crombez', 'Breaks through with 23 tanks', A),
  },
});

console.log('chipyong-ni-1951: wrote 2 phase pages');
