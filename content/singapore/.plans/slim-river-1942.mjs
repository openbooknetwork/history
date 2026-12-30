// Writes the two phase pages of the Battle of the Slim River, 7 January 1942: page.yaml and markers.yaml of 021 and
// 022 in section 030. Change them here and run it again: `node content/singapore/.plans/slim-river-1942.mjs` from the
// repo root.
//
// The plan is .plan/030-war-and-self-rule/battles/slim-river-1942.yaml. The river is its ground file. The road and
// the railway are the lines of today from OpenStreetMap: the trunk road (route 1) to Kampong Slim and the A121 from
// there over the bridge, through the places the plan gives. The railway has been rebuilt since, so its course is
// approximate. The milestones are a reconstruction of the plan, measured along the road.
//
// The first phase is framed on the Trolak sector: the 28th Brigade, at rest five miles behind it, is drawn on the
// second phase alone, since a frame that holds both hides the blocks under the labels.
//
// Each block stands where the plan's `opens` puts it, and the arrow is the drive of the tanks through the phase.
// Reconstructions: the 28th Brigade's block by Kampong Slim and the lorried infantry in the second phase, and the
// Hyderabads' way back along the railway in the first. The sources give no width: each is picked to read on the map.
// The texts tell that the Hyderabads fall back and that the infantry follows, as Kirby and Percival do, and give no
// place or width of these. The arrow of the infantry runs beside the road, since the tanks' arrow fills it.
import fs from 'node:fs';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = 'content/singapore';
const SECTION = 'pages/030-war-and-self-rule';
const writePlan = planWriter(STORY);
const q = s => JSON.stringify(s);

const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
// a point shared by two paths would be written as a YAML alias
const copy = path => path.map(p => [...p]);
const mark = (lnglat, label, note, color, icon) => ({ lnglat, icon, color, label, note });

// --- the ground ---
const water = JSON.parse(fs.readFileSync(`${STORY}/.plan/030-war-and-self-rule/battles/slim-river-1942-ground.geojson`,
  'utf8')).features.filter(x => x.properties.km >= 1)
  .map(x => ({ path: x.geometry.coordinates, width: 60, id: 'slim-river', name: 'The Slim River' }));

const NORTH = [[101.3292, 3.9610], [101.3315, 3.9535], [101.3329, 3.9491], [101.3344, 3.9470], [101.3368, 3.9445],
  [101.3404, 3.9424], [101.3422, 3.9410], [101.3429, 3.9390]];
const TROLAK = [[101.3445, 3.9310], [101.3453, 3.9267], [101.3466, 3.9208], [101.3472, 3.9163], [101.3487, 3.9144],
  [101.3528, 3.9123], [101.3599, 3.9024], [101.3622, 3.8995], [101.3669, 3.8961], [101.3689, 3.8937],
  [101.3712, 3.8912], [101.3751, 3.8897], [101.3799, 3.8863], [101.3825, 3.8843], [101.3845, 3.8813]];
const SLIM = [[101.3849, 3.8777], [101.3855, 3.8741], [101.3854, 3.8702], [101.3852, 3.8605], [101.3858, 3.8583],
  [101.3885, 3.8564], [101.3915, 3.8545], [101.3942, 3.8515], [101.3941, 3.8497], [101.3933, 3.8472],
  [101.3945, 3.8438], [101.3965, 3.8407], [101.3987, 3.8368], [101.4012, 3.8338], [101.4036, 3.8312],
  [101.4053, 3.8298], [101.4076, 3.8286]];
const CLUNY = [[101.4104, 3.8283], [101.4115, 3.8288], [101.4116, 3.8310], [101.4139, 3.8332], [101.4141, 3.8353],
  [101.4158, 3.8359], [101.4166, 3.8379], [101.4183, 3.8390], [101.4212, 3.8397], [101.4229, 3.8415],
  [101.4295, 3.8427], [101.4351, 3.8417], [101.4376, 3.8423], [101.4396, 3.8462], [101.4396, 3.8484],
  [101.4430, 3.8511], [101.4454, 3.8540], [101.4476, 3.8524], [101.4507, 3.8509], [101.4536, 3.8490],
  [101.4557, 3.8487], [101.4579, 3.8474], [101.4601, 3.8482], [101.4629, 3.8498], [101.4658, 3.8489],
  [101.4706, 3.8504], [101.4775, 3.8510]];
const SOUTH = [[101.4789, 3.8499], [101.4806, 3.8486], [101.4841, 3.8464], [101.4854, 3.8461], [101.4850, 3.8437],
  [101.4866, 3.8397], [101.4855, 3.8362], [101.4858, 3.8345], [101.4852, 3.8317], [101.4870, 3.8288],
  [101.4868, 3.8246]];
const ROAD_END = [[101.4874, 3.8226], [101.4907, 3.8200], [101.4938, 3.8187], [101.4953, 3.8160], [101.4940, 3.8127],
  [101.4916, 3.8100], [101.4926, 3.8058], [101.4928, 3.8040], [101.4943, 3.8029], [101.4963, 3.7992],
  [101.4966, 3.7958], [101.4975, 3.7892], [101.4989, 3.7861], [101.4973, 3.7825], [101.4968, 3.7769],
  [101.4971, 3.7719], [101.4957, 3.7687], [101.4962, 3.7664], [101.4937, 3.7615], [101.4951, 3.7533]];
const RAIL = [[101.3168, 3.9709], [101.3199, 3.9657], [101.3235, 3.9598], [101.3298, 3.9491], [101.3351, 3.9437],
  [101.3387, 3.9378], [101.3398, 3.9333], [101.3441, 3.9231], [101.3458, 3.9146], [101.3488, 3.9083],
  [101.3504, 3.9066], [101.3593, 3.9005], [101.3607, 3.8992], [101.3659, 3.8934], [101.3751, 3.8889],
  [101.3805, 3.8838], [101.3819, 3.8786], [101.3803, 3.8725], [101.3778, 3.8674], [101.3778, 3.8618],
  [101.3801, 3.8538], [101.3827, 3.8507], [101.3872, 3.8481], [101.3901, 3.8458], [101.3923, 3.8425],
  [101.3996, 3.8311], [101.4020, 3.8274], [101.4033, 3.8253], [101.4062, 3.8220], [101.4164, 3.8107],
  [101.4263, 3.7993], [101.4318, 3.7938], [101.4352, 3.7854], [101.4360, 3.7719], [101.4372, 3.7584],
  [101.4452, 3.7510]];
const works = [
  { side: 'neutral', path: RAIL, width: 30, id: 'railway', name: 'The railway' },
  { side: 'neutral', path: [...NORTH, ...TROLAK, ...SLIM, ...CLUNY, ...SOUTH, ...ROAD_END], width: 80, id: 'trunk-road',
    name: 'The trunk road' },
];

// the one unit that stands the same on both phases
const argylls = name => unit('britain', 'infantry', [101.3712, 3.8937], 800, 400, 315, 'argylls', name);

function page(dir, title, date) {
  fs.mkdirSync(`${STORY}/${SECTION}/${dir}`, { recursive: true });
  fs.writeFileSync(`${STORY}/${SECTION}/${dir}/page.yaml`, [
    '# Written by content/singapore/.plans/slim-river-1942.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, 'when: 1942-01-07', 'zones: []', 'routes: []', 'tally: { population: 767700 }', 'tally_year: 1939',
    'sources:',
    '  - "S. Woodburn Kirby, The War Against Japan, vol. 1: The Loss of Singapore, HMSO, 1957"',
    `  - ${q('A. E. Percival, "Operations of Malaya Command, from 8th December 1941 to 15th February 1942", '
      + 'Supplement to the London Gazette, 26 February 1948')}`,
    'map_sources:', '  - text: "Road, railway and river: © OpenStreetMap contributors, ODbL"',
    '    url: https://www.openstreetmap.org/copyright', '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. Trolak: the tanks come down the road, through the Punjabis' mines and the Argylls' blocks ---
writePlan(page('021-slim-river-trolak', 'Tanks by Moonlight', '7 January 1942, before dawn'), {
  bbox: [101.322, 3.874, 101.392, 3.953],
  emblem: {
    water, works,
    units: [
      unit('japan', 'armour', [101.3428, 3.9372], 400, 700, 168, 'tanks', 'Japanese tanks under Matsui: one company at the head of the 5th Division'),
      unit('japan', 'infantry', [101.3358, 3.9455], 400, 700, 140, 'lorried-infantry', 'Japanese infantry in lorries under Matsui: one battalion of the 42nd Regiment'),
      unit('britain', 'infantry', [101.3453, 3.9267], 800, 400, 345, 'hyderabads', '4/19th Hyderabads, one battalion of the 12th Brigade under Stewart, the outpost at Milestone 60'),
      unit('britain', 'infantry', [101.3565, 3.9070], 800, 400, 320, 'punjabis-5-2', '5/2nd Punjabis, one battalion of the 12th Brigade under Stewart, between Milestones 61 and 62'),
      argylls('2nd Argylls, one battalion of the 12th Brigade under Stewart, covering Trolak'),
    ],
    arrows: [
      { side: 'britain', path: [[101.3422, 3.9215], [101.3436, 3.9145], [101.3478, 3.9058], [101.3560, 3.9000]], width: 120, style: 'dashed', id: 'hyderabads-back', name: 'What is left of the Hyderabads falls back along the railway' },
      { side: 'japan', path: copy(TROLAK), width: 170, id: 'tank-drive', name: 'The tanks and the infantry in lorries attack down the trunk road' },
    ],
    clashes: [{ at: [101.3520, 3.9130], size: 300 }, { at: [101.3610, 3.9010], size: 300 }, { at: [101.3799, 3.8863], size: 300 }],
  },
  markers: {
    'slim-river-trolak-matsui': mark([101.3570, 3.9440], 'Matsui Takuro', 'Commands the 5th Division', 'japan', 'user'),
    'slim-river-trolak-stewart': mark([101.3735, 3.9085], 'Ian Stewart', 'Commands the 12th Brigade', 'britain', 'user'),
    'slim-river-trolak-trolak': mark([101.3784, 3.8910], 'Trolak', 'The bridge here is not blown', 'britain', 'map-pin'),
  },
});

// --- 2. the bridge: the tanks run through the troops on the road, take the bridge and are stopped beyond it ---
writePlan(page('022-slim-river-bridge-taken', 'The Bridge Taken Whole', '7 January 1942, morning'), {
  bbox: [101.366, 3.808, 101.496, 3.899],
  emblem: {
    water, works,
    units: [
      argylls('2nd Argylls, one battalion of the 12th Brigade under Stewart, passed by the tanks'),
      unit('japan', 'infantry', [101.3846, 3.8805], 400, 700, 172, 'lorried-infantry', 'Japanese infantry in lorries under Matsui: one battalion of the 42nd Regiment'),
      unit('japan', 'armour', [101.3855, 3.8700], 400, 700, 180, 'tanks', 'Japanese tanks under Matsui: one company at the head of the 5th Division'),
      unit('britain', 'infantry', [101.3942, 3.8445], 800, 400, 340, 'punjabis-5-14', '5/14th Punjabis, one battalion of the 12th Brigade under Stewart, moving up the road'),
      unit('britain', 'infantry', [101.3965, 3.8250], 900, 420, 330, 'brigade-28', '28th Brigade under Selby, moving into its positions by Kampong Slim'),
      unit('britain', 'infantry', [101.4265, 3.8424], 400, 650, 85, 'gurkhas-cluny', 'Gurkhas of the 28th Brigade under Selby, marching east in column'),
      unit('britain', 'artillery', [101.4545, 3.8527], 600, 400, 90, 'guns-cluny', 'Two batteries of field guns, parked beside the road'),
      unit('britain', 'artillery', [101.4872, 3.8215], 500, 400, 0, 'howitzer-155', 'A 4.5-inch howitzer of the 155th Field Regiment'),
    ],
    arrows: [
      { side: 'japan', path: copy([...SLIM.slice(3), ...CLUNY, ...SOUTH]), width: 170, id: 'tank-drive', name: 'The tanks drive down the road and over the bridge' },
      { side: 'japan', path: [[101.3882, 3.8790], [101.3896, 3.8725], [101.3895, 3.8655], [101.3925, 3.8590]], width: 120, id: 'infantry-follows', name: 'The infantry in lorries follows behind the tanks' },
    ],
    clashes: [{ at: [101.3935, 3.8480], size: 300 }, { at: [101.4222, 3.8410], size: 300 }, { at: [101.4545, 3.8492], size: 300 }],
  },
  markers: {
    // no marker for Kampong Slim: on its place it covers the block of the 28th Brigade, whose label names it
    'slim-river-bridge-taken-selby': mark([101.3800, 3.8160], 'Ray Selby', 'Commands the 28th Brigade', 'britain', 'user'),
    'slim-river-bridge-taken-cluny': mark([101.4370, 3.8440], 'Cluny Estate', 'A rubber plantation on the road', 'britain', 'map-pin'),
    'slim-river-bridge-taken-bridge': mark([101.4778, 3.8506], 'Slim River bridge', 'Taken whole at about 8.40 a.m.', 'japan', 'swords'),
    'slim-river-bridge-taken-155': mark([101.4872, 3.8140], '155th Field Regiment', 'Stops the tanks at about 9.30 a.m.', 'britain', 'shield'),
  },
});
