// Writes the three phase pages of the first battle of Maryang-san, 3 to 8 October 1951: page.yaml, markers.yaml.
// Change them here and run it again: `node content/korea-hills-and-talks-1951-1952/.plans/maryang-san-1951.mjs`
// from the repo root.
//
// The plan is .plan/020-autumn-offensives/battles/maryang-san-1951.yaml. The hills stand where pages020.mjs and
// zones.mjs (AT) have them, so they match the section's own map. Sierra and the Hinge are a reconstruction from the
// order of the knolls on the ridge. The plan gives no water for the field. Every width and depth is unknown and is
// chosen to read on the map: no text gives one.
//
// Frame: origin on Hill 355, u due north, w due east, in metres.
//
// The first phase has two days. A battalion's block stands where it is at last light on 3 October, the arrow behind it
// is that day's advance and the arrow before it the attack of 4 October; the Chinese stand on the hills they hold as
// the phase opens. In the other two each block stands where the plan opens the phase, and the arrows are its moves.
//
// A block on a hill stands on its point, and that hill has no marker: on a phone the marker would hide the block. The
// names of the blocks and arrows say which hill it is.
//
// Reconstructions, beside those of the plan: the start of each arrow of 3 October, and the way west by which the Chinese
// leave Hill 217. No source says how the Chinese left the summit, so that has no arrow. The Patricias on Hill 159 in the
// second phase (020.112) are not drawn: the hill is 5 km south of Hill 355, and a frame that holds it makes the
// companies on the ridge too small to read.
import fs from 'node:fs';
import path from 'node:path';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = 'content/korea-hills-and-talks-1951-1952';
const SECTION = 'pages/020-autumn-offensives';
const writePlan = planWriter(STORY);
const f = frame([126.9142, 38.1061], 0), P = f.p;

const HILL = {
  h355: [126.9142, 38.1061], maryang: [126.9208, 38.1342], h217: [126.9015, 38.1293], h199: [126.9489, 38.1228],
  h210: [126.9029, 38.0923], h227: [126.8981, 38.1058], h187: [126.8885, 38.0669], sierra: [126.9125, 38.1355],
  hinge: [126.9046, 38.1379],
};
const GB = 'britain', AU = 'australia', CA = 'canada', CN = 'china';

const unit = (side, north, east, width, depth, facing, id, name) => ({ side, type: 'infantry', at: P(north, east), width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
// A hill has no note: on a laptop the note's box hides the blocks round the hill. What happens there is in the names of
// the blocks and arrows.
const hill = (at, label, color) => ({ lnglat: HILL[at], icon: 'mountain', color, label });
const person = (north, east, label, note, color) => ({ lnglat: P(north, east), icon: 'user', color, label, note });

const SOURCES = {
  wood: 'Herbert Fairlie Wood, Strange Battleground, official history of the Canadian Army in Korea, chapter IX.',
  breen: 'Bob Breen, "The Battle of Maryang San", in In from the Cold, ANU Press, 2020.',
  awm: 'Australian War Memorial, Out in the Cold: Maryang San, Operation Commando.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    `# Written by ${STORY}/.plans/maryang-san-1951.mjs. Change it there and run it again.`,
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the first hills: 3 and 4 October, from the ground before the Wyoming line to Hill 355 ---
writePlan(page('080-maryang-san-the-first-hills', 'Maryang-san: The First Hills', '3 – 4 October 1951', '1951-10-03', ['wood', 'breen', 'awm']), {
  bbox: f.box([[-5650, -2750], [3850, 4150]], 0),
  emblem: {
    units: [
      unit(GB, -2450, -800, 750, 300, 345, 'shropshires', "King's Shropshire Light Infantry, a British battalion, under John Barlow"),
      unit(GB, -950, 650, 750, 300, 325, 'borderers', "King's Own Scottish Borderers, a British battalion, under John MacDonald"),
      unit(AU, 1750, 3680, 750, 300, 315, 'australians', '3rd Battalion, Royal Australian Regiment, under Francis Hassett'),
      unit(AU, 950, 1550, 400, 260, 235, 'australian-c-company', 'C Company of the Australians, under Jack Gerke, 4 October'),
      unit(CA, -5300, -1750, 750, 300, 330, 'patricias', "Princess Patricia's Canadian Light Infantry, a Canadian battalion, under J. R. Stone"),
      unit(CN, -4351, -2251, 600, 280, 155, 'chinese-on-hill-187', 'Chinese on Hill 187, who lose it on 4 October'),
      unit(CN, -1532, -990, 500, 280, 170, 'chinese-on-hill-210', 'Chinese on Hill 210, who lose it on 4 October'),
      unit(CN, 0, 0, 650, 280, 160, 'chinese-on-hill-355', 'Chinese on Hill 355, who fall back on 4 October'),
      unit(CN, 1854, 3040, 500, 280, 135, 'chinese-on-hill-199', 'Chinese on Hill 199, who lose it on 3 October'),
      unit(CN, 3125, 577, 700, 280, 170, 'chinese-on-maryang-san', 'Chinese on Maryang-san'),
    ],
    arrows: [
      arrow(GB, [[-4300, -250], [-3500, -400], [-2680, -740]], 130, 'shropshires', 'The Shropshires advance on 3 October'),
      arrow(GB, [[-2240, -840], [-2000, -880], [-1740, -930]], 130, 'shropshires', 'The Shropshires take Hill 210 on 4 October'),
      arrow(GB, [[-1450, -1380], [-1150, -1640], [-800, -1600]], 110, 'shropshires', 'The Shropshires go on to Hill 227'),
      arrow(GB, [[-3900, 1700], [-2400, 1500], [-1130, 800]], 130, 'borderers', 'The Borderers advance on 3 October'),
      arrow(GB, [[-770, 530], [-500, 350], [-230, 150]], 130, 'borderers', 'The Borderers attack Hill 355 again on 4 October'),
      arrow(AU, [[-1700, 3500], [-100, 3800], [1480, 3740]], 130, 'australians', 'The Australians advance to Hill 199 on 3 October'),
      arrow(AU, [[800, 1350], [560, 950], [270, 440]], 110, 'australian-c-company', 'C Company attacks the spur northeast of Hill 355, 4 October'),
      arrow(CA, [[-5080, -1860], [-4830, -1990], [-4580, -2130]], 130, 'patricias', 'The Patricias take Hill 187 on 4 October'),
      arrow(CN, [[260, -80], [1500, -150], [2720, 400]], 110, 'chinese-on-hill-355', 'The Chinese fall back north to Maryang-san on 4 October', 'dashed'),
    ],
  },
  markers: {
    'maryang-san-the-first-hills-hill-227': hill('h227', 'Hill 227', GB),
  },
});

// --- 2. along the ridge: 5 and 6 October, the summit, Sierra and two attacks on Hill 217 ---
writePlan(page('090-maryang-san-along-the-ridge', 'Maryang-san: Along the Ridge', '5 – 6 October 1951', '1951-10-05', ['breen', 'awm', 'wood']), {
  bbox: f.box([[-200, -1750], [4200, 2850]], 0),
  emblem: {
    units: [
      unit(GB, 1450, -1150, 480, 190, 0, 'fusiliers', 'Royal Northumberland Fusiliers, a British battalion'),
      unit(GB, 0, 0, 480, 190, 0, 'borderers', "King's Own Scottish Borderers on Hill 355, under John MacDonald"),
      unit(GB, 0, -1410, 480, 190, 345, 'shropshires', "King's Shropshire Light Infantry on Hill 227, under John Barlow"),
      unit(AU, 1950, 1550, 300, 150, 325, 'australian-a-company', 'A Company of the Australians, under Jim Shelton'),
      unit(AU, 3600, 2250, 300, 150, 270, 'australian-b-company', 'B Company of the Australians, under Henry Nicholls'),
      unit(AU, 3120, 1950, 300, 150, 270, 'australian-d-company', 'D Company of the Australians, under Jack Hardiman'),
      unit(AU, 2780, 2600, 300, 150, 280, 'australian-c-company', 'C Company of the Australians, under Jack Gerke'),
      unit(AU, 3440, 280, 190, 135, 250, 'australian-platoon', 'An Australian platoon, under Arthur Pembroke, 6 October'),
      unit(CN, 3125, 577, 420, 170, 160, 'chinese-on-maryang-san', 'Chinese on Maryang-san, at least 600 men with those on the Hinge, or about 1,200; they leave the summit on 5 October'),
      unit(CN, 3263, -149, 260, 150, 100, 'chinese-on-sierra', 'Chinese company on Sierra, driven off on 6 October'),
      unit(CN, 3537, -839, 300, 150, 110, 'chinese-on-the-hinge', 'Chinese on the Hinge'),
      unit(CN, 2580, -1110, 360, 160, 180, 'chinese-on-hill-217', 'Chinese on Hill 217, who throw the Fusiliers off'),
    ],
    arrows: [
      arrow(AU, [[2070, 1450], [2400, 1200], [2780, 850]], 70, 'australian-a-company', 'A Company attacks up a spur to draw the Chinese fire, 5 October'),
      arrow(AU, [[3620, 2070], [3760, 1750], [3980, 1550], [4020, 1250]], 60, 'australian-b-company', 'B Company loses its way in the mist, 5 October', 'dashed'),
      arrow(AU, [[3130, 1770], [3220, 1480], [3230, 1180]], 80, 'australian-d-company', 'D Company takes the knolls along the ridge, 5 October'),
      arrow(AU, [[2810, 2420], [2800, 1900], [2880, 1350], [3070, 880]], 70, 'australian-c-company', 'C Company climbs to the summit in the afternoon of 5 October'),
      arrow(AU, [[3400, 185], [3350, 70], [3295, -50]], 50, 'australian-platoon', 'The platoon takes Sierra, 6 October'),
      arrow(GB, [[1570, -1300], [1950, -1420], [2380, -1220]], 90, 'fusiliers', 'The Fusiliers get onto Hill 217 on 5 October and again on 6 October'),
      arrow(GB, [[2400, -960], [2000, -760], [1590, -900]], 70, 'fusiliers', 'The Fusiliers have to leave the hill both times', 'dashed'),
    ],
  },
  markers: {
    'maryang-san-along-the-ridge-hassett': person(2350, 2450, 'Hassett', 'Commands the Australian battalion', AU),
  },
});

// --- 3. the Hinge: 7 and 8 October, the last knoll, the night attacks and the relief ---
writePlan(page('100-maryang-san-the-hinge', 'Maryang-san: The Hinge', '7 – 8 October 1951', '1951-10-07', ['breen', 'awm', 'wood']), {
  bbox: f.box([[-200, -2400], [4200, 1550]], 0),
  emblem: {
    units: [
      unit(GB, 1450, -1150, 480, 190, 0, 'fusiliers', 'Royal Northumberland Fusiliers, a British battalion'),
      unit(GB, 0, 0, 480, 190, 0, 'borderers', "King's Own Scottish Borderers on Hill 355, under John MacDonald"),
      unit(AU, 3330, 200, 300, 150, 285, 'australian-b-company', 'B Company of the Australians, under Henry Nicholls'),
      unit(AU, 3125, 577, 300, 150, 180, 'australian-c-company', 'C Company of the Australians on the summit, under Jack Gerke'),
      unit(AU, 3263, -149, 190, 135, 285, 'australian-platoon', 'The Australian platoon on Sierra, under Arthur Pembroke'),
      unit(CN, 3537, -839, 300, 150, 110, 'chinese-on-the-hinge', 'Chinese on the Hinge, driven off on 7 October'),
      unit(CN, 2580, -1110, 360, 160, 180, 'chinese-on-hill-217', 'Chinese on Hill 217, who leave it in the night of 7 to 8 October'),
      unit(CN, 3450, -2150, 420, 190, 85, 'chinese-counterattack', 'Chinese who attack the Hinge in the night of 7 to 8 October'),
    ],
    arrows: [
      arrow(AU, [[3400, 70], [3530, -130], [3560, -640]], 70, 'australian-b-company', 'B Company takes the Hinge, 7 October'),
      arrow(CN, [[3470, -1920], [3560, -1500], [3550, -1060]], 90, 'chinese-counterattack', 'The Chinese attack the Hinge three times in the night'),
      arrow(CN, [[2600, -1370], [2640, -1800], [2800, -2250]], 70, 'chinese-on-hill-217', 'The Chinese leave Hill 217 in the night', 'dashed'),
      arrow(GB, [[1570, -1300], [1950, -1420], [2380, -1220]], 90, 'fusiliers', 'The Fusiliers occupy Hill 217 without a fight, 8 October'),
      arrow(GB, [[120, 60], [1500, 600], [2900, 430]], 90, 'borderers', 'The Borderers come up to relieve the Australians, 8 October'),
    ],
  },
  markers: {
    'maryang-san-the-hinge-hassett': person(3550, 1250, 'Hassett', 'Commands the Australian battalion', AU),
  },
});
