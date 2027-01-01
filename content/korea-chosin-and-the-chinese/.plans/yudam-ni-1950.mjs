// Writes the two phase pages of the battle of Yudam-ni, 27 to 30 November 1950: page.yaml, markers.yaml. Change them
// here and run it again from the repo root:
//   node content/korea-chosin-and-the-chinese/.plans/yudam-ni-1950.mjs
//
// The plan is .plan/030-the-great-attack/battles/yudam-ni-1950.yaml. In the first phase the units stand where they dig
// in at dusk on 27 November, and the arrows give the day. In the second they stand where the night finds them, and the
// arrows give the night and the days to the 30th.
//
// Places. The reservoir is the plan's ground file, and the roads are those of today in OpenStreetMap, simplified. The
// hills stand on the summits of the relief (the open Terrarium elevation tiles) that fit their heights in metres, their
// order and the plan's distances: Hill 1403 on 1396, 1282 on 1285, 1240 on 1230, 1384 on 1382, 1426 on 1425, 1294 on
// 1287, 1276 on 1272, 1419 on 1425. All of them are reconstructions, as the plan says. Hill 1426 is then a mile and a
// half from the village, and Hill 1294 1,800 yards from it, as in the US Marine history. The spur that the 2nd
// Battalion, 5th Marines, takes is the ridge west of Hill 1403 with the road bending round its south end.
//
// Reconstructions beside the hills, which no text speaks of:
// - the coming of the 1st and 3rd Battalions, 5th Marines, and the 3rd's place at the foot of North Ridge;
// - the howitzers' place on the flats south of the village;
// - where the Chinese regiments gathered, and the way the 59th Division went round the south;
// - the ground of Sakkat Mountain that the trenches ran over: its marker stands on the eastern slope, by the trenches;
// - every width. A company on a hill that has a marker stands just in front of the summit, clear of the marker.
//
// Markers. An icon is drawn some 14 px below its point and its label under that, so a marker on Hill 1282, 1240 or 1426
// hides the battalion behind it. Two ridges have one marker each instead, and the blocks' names give the hills: North
// Ridge at the foot of its eastern end, towards the reservoir, and Southwest Ridge between Hills 1294 and 1426. A marker with no note has units close under it.
//
// Frame: origin at the village, u due north, w due east, in metres.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/030-the-great-attack';
const GROUND = path.join(STORY, '.plan/030-the-great-attack/battles/yudam-ni-1950-ground.geojson');
const US = 'usa', CN = 'china';
const f = frame([127.112, 40.48], 0), P = f.p;

const unit = (side, type, [u, w], width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = ([u, w], label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, ...(note ? { note } : {}) });

const H1403 = [1709, -2240], H1282 = [1318, 319], H1240 = [521, 1191], H1419 = [-5743, 1860];
const H1294 = [-885, -480], H1276 = [-2900, 464];
const NORTH_RIDGE = [700, 1920], SOUTHWEST_RIDGE = [-900, -1600];

// --- the ground, the same on both phases ---
const water = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features
  .map(x => ({ area: x.geometry.coordinates[0], id: 'reservoir', name: 'The Chosin Reservoir, frozen' }));
const road = (pts, id, name) => ({ side: 'neutral', path: f.path(pts), width: 60, id, name });
const roads = [
  road([[0, 0], [377, -350], [765, -844], [964, -1269], [656, -2101], [540, -2833], [159, -3001], [-486, -3229],
    [-490, -3610], [-268, -3977], [-42, -4866], [130, -5191], [548, -5944], [1032, -6282]], 'road-west', 'The road west, towards Mupyong-ni'),
  road([[0, 0], [-370, 365], [-785, 335], [-1180, 80], [-1565, -222], [-1872, -38], [-2028, 30], [-2300, -267], [-2413, -202],
    [-2316, 258], [-1997, 707], [-2100, 868], [-2574, 1135], [-2834, 1239], [-3485, 1105], [-4173, 1145], [-5186, 1030],
    [-5655, 996], [-6337, 1058], [-6839, 1257], [-7472, 1117], [-7794, 1261], [-8111, 1750], [-8910, 2512]], 'road-south', 'The road to Hagaru-ri'),
];

const SOURCES = [
  'Lynn Montross and Nicholas A. Canzona, The Chosin Reservoir Campaign, US Marine Operations in Korea, vol. III, ch. VIII and IX.',
  'Billy C. Mossman, Ebb and Flow, November 1950 – July 1951 (US Army Center of Military History, 1990), ch. V.',
];
const q = s => JSON.stringify(s);
function page(dir, title, date, when) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-chosin-and-the-chinese/.plans/yudam-ni-1950.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...SOURCES.map(s => `  - ${q(s)}`),
    'map_sources:', '  - text: "Reservoir and roads: © OpenStreetMap contributors, ODbL"',
    '    url: https://www.openstreetmap.org/copyright', '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// The posts that are the same at dusk and in the night.
const D = 320;
const line = [
  unit(US, 'infantry', [2080, -2400], 700, D, 335, 'h-company-7', 'Company H, 7th Marines, on Hill 1403'),
  unit(US, 'infantry', [810, -3250], 500, D, 300, 'second-battalion-5', '2nd Battalion, 5th Marines, under Harold Roise: Company E on Northwest Ridge'),
  unit(US, 'infantry', [290, -3550], 500, D, 300, 'second-battalion-5', '2nd Battalion, 5th Marines, under Harold Roise: Company F on Northwest Ridge'),
  unit(US, 'infantry', [-300, -2800], 500, D, 270, 'second-battalion-5', '2nd Battalion, 5th Marines, under Harold Roise: Company D across the road on Southwest Ridge'),
  unit(US, 'infantry', [-1230, -2580], 900, D, 245, 'third-battalion-7', 'Companies G and I, 7th Marines, on Hill 1426'),
  unit(US, 'infantry', H1294, 500, D, 215, 'first-battalion-7', '1st Battalion, 7th Marines, under Raymond Davis: Company A on Hill 1294'),
  unit(US, 'infantry', H1276, 500, D, 190, 'first-battalion-7', '1st Battalion, 7th Marines, under Raymond Davis: Company B on Hill 1276'),
  unit(US, 'infantry', [680, -170], 500, D, 330, 'third-battalion-5', '3rd Battalion, 5th Marines, under Robert Taplett, in the valley'),
  unit(US, 'infantry', [-60, 760], 600, D, 0, 'first-battalion-5', '1st Battalion, 5th Marines, in the valley'),
];

// --- 1. the day: the attack west on 27 November, and the posts at dusk ---
const P1 = 'yudam-ni-road-west';
writePlan(page(`080-${P1}`, 'The Road West', '27 November 1950', '1950-11-27'), {
  bbox: f.box([[-3350, -5650], [2700, 1650]], 0),
  emblem: {
    water,
    works: [...roads,
      { side: CN, path: f.path([[900, -4150], [300, -4350], [-300, -4500], [-900, -4550], [-1400, -4700]]), width: 60, style: 'trench', id: 'sakkat-trenches', name: 'Tiers of Chinese trenches on the eastern slope of Sakkat Mountain' }],
    units: [
      unit(US, 'infantry', H1240, 550, D, 20, 'd-company-7', 'Company D, 7th Marines, on Hill 1240'),
      unit(US, 'infantry', H1282, 550, D, 0, 'e-company-7', 'Company E, 7th Marines, on Hill 1282'),
      ...line,
      unit(CN, 'infantry', [-250, -4950], 1500, D, 90, 'sakkat-trenches', 'Troops of the Chinese 89th Division in the trenches on Sakkat Mountain'),
    ],
    arrows: [
      arrow(US, [[1050, -950], [1550, -1350], [1950, -1750], [2010, -2050]], 110, 'h-company-7', 'Company H takes Hill 1403 by mid-morning'),
      arrow(US, [[-550, -1200], [-650, -1750], [-750, -2150], [-930, -2420]], 110, 'third-battalion-7', 'Company G takes Hill 1426 at 8.45, and is then stopped'),
      arrow(US, [[330, -420], [800, -1000], [860, -1450], [600, -2200], [520, -3150]], 140, 'second-battalion-5', 'The 2nd Battalion, 5th Marines, goes west along the road and takes the spur of Northwest Ridge'),
      arrow(US, [[-3350, 1050], [-2750, 1180], [-2150, 800], [-1300, 500], [-420, 420]], 110, 'valley-battalions', 'The 3rd and 1st Battalions, 5th Marines, come up the road to Yudam-ni'),
      arrow(CN, [[150, -4300], [250, -4050], [380, -3750]], 90, 'sakkat-trenches', 'Fire from the trenches stops the attack along the road', 'fire'),
      arrow(CN, [[-900, -4450], [-1000, -3800], [-1150, -2950]], 90, 'sakkat-trenches', 'Fire from the trenches stops the attack along Southwest Ridge', 'fire'),
    ],
  },
  markers: {
    [`${P1}-yudam-ni`]: mark([0, 0], 'Yudam-ni', '', US, 'map-pin'),
    [`${P1}-hill-1403`]: mark(H1403, 'Hill 1403', 'Taken by mid-morning', US, 'mountain'),
    [`${P1}-southwest-ridge`]: mark(SOUTHWEST_RIDGE, 'Southwest Ridge', '', US, 'mountain'),
    [`${P1}-sakkat`]: mark([-1050, -5300], 'Sakkat Mountain', 'Trenches on its eastern slope', CN, 'mountain'),
    [`${P1}-roise`]: mark([150, -2150], 'Harold Roise', '', US),
  },
});

// --- 2. the night of 27 November, and the days to the evening of the 30th ---
const P2 = 'yudam-ni-night-on-the-ridges';
writePlan(page(`090-${P2}`, 'Night on the Ridges', '27 – 30 November 1950', '{ from: 1950-11-27, to: 1950-11-30 }'), {
  bbox: f.box([[-6950, -4400], [3350, 3300]], 0),
  emblem: {
    water,
    works: roads,
    units: [
      unit(US, 'infantry', [890, 1400], 550, D, 30, 'd-company-7', 'Company D, 7th Marines, on Hill 1240'),
      unit(US, 'infantry', [1700, 319], 550, D, 0, 'e-company-7', 'Company E, 7th Marines, on Hill 1282'),
      ...line,
      unit(US, 'artillery', [-1500, 620], 900, D, 0, 'howitzers', '48 howitzers of the 11th Marines: thirty of 105 mm and eighteen of 155 mm', { count: 5 }),
      unit(US, 'infantry', [-5650, 1320], 450, D, 90, 'c-company-7', 'Company C, 7th Marines, near Hill 1419 on the road to Hagaru-ri'),
      unit(CN, 'infantry', [2750, -3350], 1300, D, 160, 'regiments-266-267', '266th and 267th Regiments of the Chinese 89th Division'),
      unit(CN, 'infantry', [3060, -400], 900, D, 190, 'regiment-237', '237th Regiment of the Chinese 79th Division, by Hill 1384'),
      unit(CN, 'infantry', [2850, 800], 900, D, 195, 'regiment-235', '235th Regiment of the Chinese 79th Division'),
      unit(CN, 'infantry', [2250, 2050], 900, D, 215, 'regiment-236', '236th Regiment of the Chinese 79th Division'),
      unit(CN, 'infantry', [-5700, 2800], 1200, D, 270, 'division-59', 'Chinese 59th Division, come round to the south-east'),
    ],
    arrows: [
      arrow(CN, [[2400, -3900], [1550, -4100], [740, -3730]], 130, 'regiments-266-267', 'The Chinese 89th Division strikes where Companies E and F meet, from about 21.00 and again at 3.00'),
      arrow(CN, [[2750, -2650], [2780, -2350], [2420, -2130]], 130, 'regiments-266-267', 'The Chinese break the right flank of Company H, and attack again at 3.00'),
      arrow(US, [[1800, -1850], [1300, -1550], [750, -1700], [600, -2500]], 100, 'h-company-7', 'Company H is ordered off Hill 1403 at 4.00 on 28 November', 'dashed'),
      arrow(CN, [[2850, -520], [2200, -620], [1620, -560]], 130, 'regiment-237', 'The 237th Regiment comes down the spur of Hill 1384 and pushes two outposts off it at about 2.20'),
      arrow(US, [[900, -330], [1120, -430], [1380, -500]], 100, 'third-battalion-5', "Taplett's battalion takes the spur back before daylight"),
      arrow(CN, [[2640, 820], [2350, 760], [1980, 430]], 130, 'regiment-235', 'The 235th Regiment strays west of its way to Hill 1240 and attacks Hill 1282'),
      arrow(US, [[130, 600], [450, 330], [850, 250], [1400, 290]], 100, 'first-battalion-5', 'Company C, 5th Marines, attacks the summit of Hill 1282 soon after daybreak on 28 November'),
      arrow(CN, [[2050, 2080], [1550, 2130], [1120, 1640]], 130, 'regiment-236', 'The 236th Regiment strays west of its way to Hill 1167 and attacks Hill 1240'),
      arrow(CN, [[-5300, -2700], [-6450, -1700], [-6800, 400], [-6800, 1900], [-6400, 2700]], 150, 'division-59', 'The Chinese 59th Division goes round the south and cuts the road to Hagaru-ri'),
      arrow(CN, [[-5300, 2560], [-5150, 2000], [-5430, 1580]], 130, 'division-59', 'The Chinese attack Company C at about 2.30'),
      arrow(US, [[-3250, 520], [-3600, 900], [-4400, 980], [-5250, 1020]], 130, 'first-battalion-7', "Davis's battalion attacks down the road on 28 November and brings Company C back at 21.10"),
      arrow(US, [[300, -3150], [230, -2550], [-150, -1950], [-620, -1650]], 110, 'second-battalion-5', 'The 2nd Battalion, 5th Marines, goes back to Southwest Ridge by 20.00 on 28 November', 'dashed'),
    ],
    clashes: [{ at: P(600, -3500), size: 240 }, { at: P(2390, -2150), size: 240 }, { at: P(2000, 380), size: 240 }, { at: P(1170, 1570), size: 240 }, { at: P(-5470, 1640), size: 240 }],
  },
  markers: {
    [`${P2}-hill-1403`]: mark(H1403, 'Hill 1403', '', CN, 'mountain'),
    [`${P2}-north-ridge`]: mark(NORTH_RIDGE, 'North Ridge', 'Hills 1282 and 1240', US, 'mountain'),
    [`${P2}-hill-1419`]: mark(H1419, 'Hill 1419', '', CN, 'mountain'),
    [`${P2}-roise`]: mark([-500, -3900], 'Harold Roise', '2nd Battalion, 5th Marines', US),
    [`${P2}-davis`]: mark([-3050, -150], 'Raymond Davis', '1st Battalion, 7th Marines', US),
  },
});
