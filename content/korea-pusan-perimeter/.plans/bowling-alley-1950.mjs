// Writes the three phase pages of the Battle of the Bowling Alley, 18 to 26 August 1950: page.yaml and markers.yaml of
// 070, 080 and 090 in section 020. Change them here and run it again:
// `node content/korea-pusan-perimeter/.plans/bowling-alley-1950.mjs` from the repo root.
//
// The plan is .plan/020-the-battles-of-august/battles/bowling-alley-1950.yaml. The stream is its ground file, and the
// road runs through the places the plan gives, on the line of today.
//
// Frame: origin on the American line across the road, u due north up the road, w east, in metres. The Americans and the
// southern division face north, the northern army south. All three phases share one frame, from the northern guns to the
// American guns, since the fight behind the line is nine kilometres south of it.
//
// Reconstructions: Soi-ri, the American line, the fork, Sinjumak, both places of guns and the road, as the plan says;
// the exact place of every block on the heights; the battalion of the 23rd Infantry on the road, south-east of
// Dabu-dong; the way of the 10th Regiment to Gasan and of the northern 1st Regiment along the eastern ridges; the
// place the northern 1st Regiment and the 13th Division end at; the southern troops who take over the valley. No source
// gives a width: each is picked to read on the map, and no text gives one.
import fs from 'node:fs';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = 'content/korea-pusan-perimeter';
const SECTION = 'pages/020-the-battles-of-august';
const writePlan = planWriter(STORY);
const q = s => JSON.stringify(s);

const f = frame([128.539, 36.075], 0), P = f.p;
const N = 0, E = 90, SOUTH = 180, W = 270;
const bbox = [128.490, 35.982, 128.600, 36.110];

const unit = (side, type, u, w, width, depth, facing, id, name) => ({ side, type, at: P(u, w), width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, ...(note ? { note } : {}) });
const ROK = 'south-korea', US = 'usa', NK = 'north-korea';

// --- the ground, the same on every phase ---
const water = JSON.parse(fs.readFileSync(`${STORY}/.plan/020-the-battles-of-august/battles/bowling-alley-1950-ground.geojson`,
  'utf8')).features.map(x => ({ path: x.geometry.coordinates, width: 50, id: 'stream', name: 'The stream beside the road' }));
const works = [{
  side: 'neutral', width: 60, id: 'road', name: 'The road from Sangju to Daegu',
  path: [[128.526, 36.1005], [128.5325, 36.0975], [128.5355, 36.093], [128.538, 36.087], [128.537, 36.080],
    [128.539, 36.073], [128.5375, 36.066], [128.536, 36.058], [128.529, 36.054], [128.523, 36.045], [128.539, 36.037],
    [128.546, 36.027], [128.5505, 36.012], [128.552, 36.004], [128.556, 35.990]],
}];

// --- the units that stand from phase to phase ---
// about 240 m between the tanks and each battalion: four pixels on a phone
const line27 = [
  unit(US, 'infantry', 0, -790, 700, 340, N, 'us-27th-1st-battalion', '1st Battalion of the American 27th Infantry under Michaelis, left of the road'),
  unit(US, 'infantry', 560, -1000, 420, 340, N, 'us-27th-1st-battalion', 'C Company of the 1st Battalion, furthest forward, on high ground'),
  unit(US, 'infantry', 0, 740, 700, 340, N, 'us-27th-2nd-battalion', '2nd Battalion of the American 27th Infantry under Michaelis, on the road and east of it'),
  unit(US, 'armour', 0, -25, 340, 340, N, 'us-tanks', 'American tanks, on the road and in the stream bed'),
];
const guns = unit(US, 'artillery', -9440, 1530, 700, 340, N, 'us-guns', 'American guns, behind the infantry');
const west = unit(ROK, 'infantry', -600, -2300, 1100, 340, N, 'south-west-heights', 'Troops of the southern 1st Division under Paik, on the heights west of the road');
const east = unit(ROK, 'infantry', -600, 2200, 1100, 340, N, 'south-east-heights', 'Troops of the southern 1st Division under Paik, on the heights east of the road');
const tenth = unit(ROK, 'infantry', -2900, 3900, 800, 340, N, 'south-10th-regiment', 'Troops of the southern 10th Regiment, on the Gasan side');
const by23 = unit(US, 'infantry', -8930, 1050, 700, 340, N, 'us-23rd', 'American 23rd Infantry under Freeman, guarding the guns');
const road23 = unit(US, 'infantry', -5330, 630, 800, 340, 330, 'us-23rd', 'American 23rd Infantry under Freeman, on the road behind the 27th');
const TANK_ROAD = [[2650, -950], [2000, -315], [1330, -110], [900, -170]];

function page(dir, title, date, when) {
  fs.mkdirSync(`${STORY}/${SECTION}/${dir}`, { recursive: true });
  fs.writeFileSync(`${STORY}/${SECTION}/${dir}/page.yaml`, [
    '# Written by content/korea-pusan-perimeter/.plans/bowling-alley-1950.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []',
    'sources:',
    '  - "Roy E. Appleman, South to the Naktong, North to the Yalu, US Army official history, chapter 19."',
    `  - ${q('Yang Yeong-jo, "The battle of Dabu-dong", South Korean government site, from the army newspaper, 8 June 2010 (in Korean).')}`,
    '  - "John D. Dill, Fire Support in the Pusan Perimeter, US Army Command and General Staff College."',
    'map_sources:', '  - text: "Stream and places: © OpenStreetMap contributors, ODbL"',
    '    url: https://www.openstreetmap.org/copyright', '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the first nights: the tanks come down the road and are stopped; the 23rd and the 10th come up ---
const p1 = 'bowling-alley-first-nights';
writePlan(page(`070-${p1}`, 'The First Night Attacks', '18 – 20 August 1950', '1950-08-18'), {
  bbox,
  emblem: {
    water, works,
    units: [...line27, guns, west, east, tenth, by23, road23,
      unit(NK, 'armour', 3080, -1750, 500, 340, 110, 'north-tanks', 'Northern tanks, reported to be 14, and self-propelled guns, back by Sinjumak'),
      unit(NK, 'infantry', 1650, 330, 700, 340, SOUTH, 'north-valley-infantry', 'Infantry of the northern 13th Division, on the road'),
    ],
    arrows: [
      arrow(NK, [...TANK_ROAD, [330, -90]], 130, 'north-tanks', 'Northern tanks come down the road by night, on 18 and 20 August'),
      arrow(NK, [[1450, 380], [900, 420], [280, 450]], 130, 'north-valley-infantry', 'Northern infantry attacks with the tanks and is driven back'),
      arrow(ROK, [[-400, -2300], [100, -2330], [550, -2380]], 130, 'south-west-heights', 'The southern troops attack along the ridge, 19 August'),
      arrow(ROK, [[-400, 2200], [100, 2230], [550, 2280]], 130, 'south-east-heights', 'The southern troops attack along the ridge, 19 August'),
      arrow(ROK, [[-5300, 3300], [-4400, 3150], [-3200, 3700]], 130, 'south-10th-regiment', 'Troops of the southern 10th Regiment come to the Gasan side, 19 August'),
      arrow(US, [[-8700, 1330], [-7880, 1170], [-7000, 1036], [-5600, 740]], 130, 'us-23rd', 'The American 23rd Infantry comes up the road, 19 August'),
    ],
    clashes: [{ at: P(230, 130), size: 260 }],
  },
  markers: {
    // the lead page's markers of these two places carry notes that cover the blocks here
    [`${p1}-soi-ri`]: { lnglat: [128.538, 36.07], icon: 'house', color: ROK, label: 'Soi-ri' },
    [`${p1}-sinjumak`]: { lnglat: [128.526, 36.1005], icon: 'flag', color: NK, label: 'Sinjumak' },
    [`${p1}-michaelis`]: mark(-2000, 1500, 'Michaelis', 'Commands the American 27th Infantry', US),
    [`${p1}-paik`]: mark(-1350, -3550, 'Paik Sun-yup', 'Commands the southern 1st Division', ROK),
    [`${p1}-gasan`]: mark(-4110, 3960, 'Gasan', 'A gap opens on this side', ROK, 'mountain'),
    [`${p1}-freeman`]: mark(-6600, -900, 'Freeman', 'Commands the American 23rd Infantry', US),
  },
});

// --- 2. the great night battle: the column is destroyed on the road, and a regiment comes out behind the line ---
const p2 = 'bowling-alley-great-night-battle';
writePlan(page(`080-${p2}`, 'The Great Night Battle', '21 – 22 August 1950', '1950-08-21'), {
  bbox,
  emblem: {
    water, works,
    units: [...line27, guns, west, east, tenth, by23, road23,
      unit(NK, 'armour', 1050, -140, 340, 340, SOUTH, 'north-tanks', 'Nine northern tanks and several self-propelled guns: the column is destroyed'),
      unit(NK, 'infantry', 1250, -720, 600, 340, SOUTH, 'north-valley-infantry', 'Infantry of the northern 13th Division, west of the road'),
      unit(NK, 'infantry', 1250, 500, 700, 340, SOUTH, 'north-valley-infantry', 'Infantry of the northern 13th Division, east of the road'),
      unit(NK, 'infantry', 900, -2350, 1000, 340, SOUTH, 'north-ridge-infantry', 'Infantry of the northern 13th Division, on the western ridge'),
      unit(NK, 'infantry', 900, 2250, 1000, 340, SOUTH, 'north-ridge-infantry', 'Infantry of the northern 13th Division, on the eastern ridge'),
      unit(NK, 'artillery', 2775, -2610, 700, 340, SOUTH, 'north-guns', 'Guns of the northern 13th Division under Jeong Bong-uk, hidden in an orchard: seven 122-mm howitzers and thirteen 76-mm guns'),
      unit(NK, 'infantry', -7500, 2450, 1100, 340, W, 'north-1st-regiment', '1st Regiment of the northern 1st Division, on the ridges east of the road'),
    ],
    arrows: [
      arrow(NK, [[2650, -950], [2000, -315], [1650, -160], [1240, -140]], 130, 'north-tanks', 'The northern tanks come down the road in the night of 21 August'),
      arrow(US, [[160, -30], [480, -100], [860, -140]], 110, 'us-tanks', 'The American tanks fire up the road for about five hours', 'fire'),
      arrow(NK, [[1060, 520], [650, 560], [200, 600]], 130, 'north-valley-infantry', 'The main attack comes down the valley'),
      arrow(NK, [[710, -2350], [150, -2320], [-420, -2300]], 130, 'north-ridge-infantry', 'The northern infantry attacks the southern troops on the ridge'),
      arrow(NK, [[710, 2250], [150, 2220], [-420, 2200]], 130, 'north-ridge-infantry', 'The northern infantry attacks the southern troops on the ridge'),
      arrow(NK, [[2800, 3900], [800, 3500], [-1500, 3150], [-3800, 2650], [-5600, 2800], [-6850, 2550]], 130, 'north-1st-regiment', 'The northern 1st Regiment goes round by the eastern ridges'),
      arrow(NK, [[-7500, 2250], [-7520, 1800], [-7550, 1250]], 110, 'north-1st-regiment', 'The northern 1st Regiment fires on the road, about noon on 22 August', 'fire'),
    ],
    clashes: [{ at: P(-370, -2650), size: 260 }, { at: P(-370, 2550), size: 260 }, { at: P(2480, -2610), size: 260 }],
  },
  markers: {
    [`${p2}-michaelis`]: mark(-2000, 1500, 'Michaelis', 'Holds the line', US),
    [`${p2}-paik`]: mark(-1350, -2900, 'Paik Sun-yup', 'Leads a battalion up again', ROK),
    [`${p2}-jeong`]: mark(2775, -4100, 'Jeong Bong-uk', 'Tells where his guns stand', NK),
    [`${p2}-northern-regiment`]: mark(-7500, 4100, 'Northern 1st Regiment', 'Fires on the road below', NK, 'swords'),
    [`${p2}-freeman`]: mark(-7900, -900, 'Freeman', 'Guards the guns and the road', US),
  },
});

// --- 3. the rear cleared: the 23rd takes the eastern heights, the 13th Division draws back, the 27th is relieved ---
const p3 = 'bowling-alley-the-rear-cleared';
writePlan(page(`090-${p3}`, 'The Rear Cleared', '23 – 26 August 1950', '1950-08-23'), {
  bbox,
  emblem: {
    water, works,
    units: [...line27, guns, west, east,
      unit(US, 'infantry', -8750, 2250, 700, 340, E, 'us-23rd', 'American 23rd Infantry under Freeman, on the heights above the guns'),
      unit(US, 'infantry', -6700, 2250, 1100, 340, E, 'us-23rd', 'American 23rd Infantry under Freeman, on the high ground east of the road'),
      unit(NK, 'infantry', -5400, 4000, 800, 340, 225, 'north-1st-regiment', '1st Regiment of the northern 1st Division, driven from most of the high ground by the road'),
      unit(NK, 'armour', 3080, -1750, 500, 340, 110, 'north-tanks', 'Northern tanks, a few of them in the last attack'),
      unit(NK, 'infantry', 2150, 350, 700, 340, SOUTH, 'north-valley-infantry', 'Infantry of the northern 13th Division, drawn back up the road'),
      unit(NK, 'infantry', 2350, -2650, 1000, 340, SOUTH, 'north-ridge-infantry', 'Infantry of the northern 13th Division, drawn back from the western ridge'),
      unit(NK, 'infantry', 2350, 2350, 1000, 340, SOUTH, 'north-ridge-infantry', 'Infantry of the northern 13th Division, drawn back from the eastern ridge'),
    ],
    arrows: [
      arrow(US, [[-8900, 1250], [-8850, 1650], [-8770, 2060]], 130, 'us-23rd', 'The American 23rd Infantry attacks at dawn on 23 August'),
      arrow(US, [[-7100, 1150], [-6900, 1600], [-6720, 2060]], 130, 'us-23rd', 'The American 23rd Infantry attacks at dawn on 23 August'),
      arrow(NK, [[-6900, 2650], [-6450, 3100], [-5750, 3650]], 130, 'north-1st-regiment', 'The northern 1st Regiment is driven off the high ground', 'dashed'),
      arrow(NK, [[700, 750], [1300, 780], [1950, 600]], 130, 'north-valley-infantry', 'The northern 13th Division draws back, 23 August', 'dashed'),
      arrow(NK, [[900, -2350], [1500, -2450], [2150, -2600]], 130, 'north-ridge-infantry', 'The northern 13th Division draws back, 23 August', 'dashed'),
      arrow(NK, [[900, 2250], [1500, 2280], [2150, 2330]], 130, 'north-ridge-infantry', 'The northern 13th Division draws back, 23 August', 'dashed'),
      arrow(NK, [[1950, 250], [1200, 240], [300, 330]], 130, 'north-valley-infantry', 'About two companies attack once more in the night of 24 August'),
      arrow(NK, [...TANK_ROAD, [330, -100]], 130, 'north-tanks', 'A few tanks come down with the last attack'),
      arrow(ROK, [[-820, -2050], [-900, -1450], [-300, -850]], 130, 'south-west-heights', 'The southern 1st Division takes over the valley, 25 to 26 August'),
    ],
    clashes: [{ at: P(230, 90), size: 260 }],
  },
  markers: {
    [`${p3}-michaelis`]: mark(-2000, 1500, 'Michaelis', 'Hands the valley over', US),
    [`${p3}-paik`]: mark(-1350, -2900, 'Paik Sun-yup', 'His division takes the valley over', ROK),
    [`${p3}-northern-regiment`]: mark(-6300, 4600, 'Northern 1st Regiment', 'Driven off the high ground', NK, 'swords'),
    [`${p3}-freeman`]: mark(-7900, -900, 'Freeman', 'Clears the heights behind the line', US),
  },
});
