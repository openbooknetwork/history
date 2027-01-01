// Writes the three phase pages of the first attacks on Heartbreak Ridge, 13 to 27 September 1951: page.yaml and
// markers.yaml of 030, 040 and 050 in section 020. Change them here and run it again from the repo root:
//   node content/korea-hills-and-talks-1951-1952/.plans/heartbreak-ridge-first-1951.mjs
//
// The plan is .plan/020-autumn-offensives/battles/heartbreak-ridge-first-1951.yaml. The field has no water to draw.
//
// The hills stand where the battle's own page and the zone generator have them (pages020.mjs, zones.mjs), held against
// the relief: the points of map.yaml, which the plan names, lie up to 2 km off. The places of Hills 702, 1024, 1142 and
// 867 are reconstructions of the same kind. The relief (AWS Terrain Tiles, zoom 12) gives the spurs: the one that runs
// east from the crest between Hills 931 and 851 lies along 38.308 N with its foot at 128.037 E, and the second one,
// up to Hill 931 itself, along 38.300 N.
//
// Each block stands where the plan's `opens` puts it, and the arrows are the moves. A block on a hill stands just beside
// the hill's point. On a phone a marker's icon is 28 pixels wide and hangs south of its point, so blocks and arrows keep
// clear of the ground south of a marked hill. The third phase holds two fights 5 km apart and marks Hill 1024 alone: an
// icon on Hill 931, 851, 867 or 1142 would hide the units that fight there. Reconstructions, which no text tells: the 6th Division as the troops on the peaks and in the
// counter-attacks on Hill 894, the 9th Regiment's waiting place, the 13th Regiment's in the valley, the 1st Regiment's
// way down, the 12th Division on Hills 1024 and 1142, the start of the attacks on them, the 3rd Regiment beside Hill 931
// and its march to Hill 867, the 13th north of Hill 931 on 23 September, and the French way over the valley. The North
// Korean 15th Regiment stands at Hill 931 as on 26 September, its only day in the sources. No source gives the width of
// a unit: each is picked to read on the map.
import fs from 'node:fs';
import path from 'node:path';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = 'content/korea-hills-and-talks-1951-1952';
const SECTION = 'pages/020-autumn-offensives';
const writePlan = planWriter(STORY);
const q = s => JSON.stringify(s);
const US = 'usa', FR = 'france', SK = 'south-korea', NK = 'north-korea';

const unit = (side, at, width, depth, facing, id, name) => ({ side, type: 'infantry', at, width, depth, facing, id, name });
const arrow = (side, points, width, id, name, style) => ({ side, path: points, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'mountain') => ({ lnglat: [...lnglat], icon, color, label, ...(note ? { note } : {}) });

const H = { 894: [128.0163, 38.2893], 931: [128.0153, 38.2998], 851: [128.0156, 38.3157], 702: [128.05, 38.28],
  1024: [127.9473, 38.2653], 1142: [127.9277, 38.2734], 867: [127.9645, 38.2682], 868: [128.0568, 38.2945] };
const SATAE = [128.039, 38.32];

const french = d => unit(FR, H[868], 600, d, 270, 'french-battalion', 'French battalion under Ralph Monclar, on Hill 868');
const sixth = (at, hill, d) => unit(NK, at, 600, d, 90, 'north-korean-6th-division', `Troops of the North Korean 6th Division under Hong Nim, on Hill ${hill}`);

// --- the page keys the generator owns besides the plan ---
const SOURCES = [
  'Walter G. Hermes, Truce Tent and Fighting Front, US Army official history, chapter V.',
  'Bryan Gibby, Fire and Maneuver: the 2nd Infantry Division at the Punchbowl, West Point.',
];
function page(dir, title, date, when) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    `# Written by ${STORY}/.plans/heartbreak-ridge-first-1951.mjs. Change it there and run it again.`,
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...SOURCES.map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. stopped at the foot: 13 to 15 September ---
writePlan(page('030-heartbreak-ridge-foot-of-the-ridge', 'Heartbreak Ridge: Stopped at the Foot', '13 – 15 September 1951', '1951-09-13'), {
  bbox: [127.956, 38.266, 128.061, 38.324],
  emblem: {
    units: [
      unit(US, [128.0400, 38.2858], 550, 280, 325, 'us-23rd-regiment-3rd-battalion', '3rd Battalion of the US 23rd Regiment under James Adams, at the head of the column'),
      unit(US, [128.0437, 38.2815], 550, 280, 325, 'us-23rd-regiment-2nd-battalion', '2nd Battalion of the US 23rd Regiment under James Adams, behind the 3rd'),
      unit(US, [128.0045, 38.2770], 600, 280, 40, 'us-9th-regiment-2nd-battalion', '2nd Battalion of the US 9th Regiment, waiting for its turn'),
      french(280),
      unit(NK, [128.0272, 38.3080], 650, 280, 90, 'north-korean-1st-regiment', "North Korean 1st Regiment of Hong Nim's 6th Division, in bunkers on the spur"),
      sixth([128.0218, 38.2893], 894, 280),
      sixth([128.0208, 38.2998], 931, 280),
      sixth([128.0211, 38.3157], 851, 280),
      unit(NK, [127.9620, 38.2740], 1100, 280, 110, 'north-korean-12th-division', 'North Korean 12th Division, on the hills west of the valley of Mundeung-ri'),
    ],
    arrows: [
      arrow(US, [[128.0365, 38.2880], [128.0340, 38.2925], [128.0375, 38.3000], [128.0380, 38.3060], [128.0345, 38.3078], [128.0308, 38.3080]], 130, 'us-23rd-regiment-3rd-battalion', 'The 3rd Battalion goes up the valley and is stopped at the foot of the spur, 13 September'),
      arrow(US, [[128.0420, 38.2870], [128.0395, 38.2925], [128.0420, 38.3000], [128.0412, 38.3050]], 130, 'us-23rd-regiment-2nd-battalion', 'The 2nd Battalion follows and digs in at the foot of the spur, 13 September'),
      arrow(US, [[128.0065, 38.2795], [128.0095, 38.2845], [128.0150, 38.2882]], 130, 'us-9th-regiment-2nd-battalion', 'The 2nd Battalion of the 9th Regiment climbs the southwest shoulder and clears Hill 894, 14 and 15 September'),
    ],
    clashes: [{ at: [128.0316, 38.3080], size: 320 }],
  },
  markers: {
    'heartbreak-ridge-foot-of-the-ridge-hill-894': mark(H[894], 'Hill 894', 'Cleared by the afternoon of 15 September', NK),
    'heartbreak-ridge-foot-of-the-ridge-hill-931': mark(H[931], 'Hill 931', undefined, NK),
    'heartbreak-ridge-foot-of-the-ridge-hill-851': mark(H[851], 'Hill 851', undefined, NK),
    'heartbreak-ridge-foot-of-the-ridge-hill-702': mark(H[702], 'Hill 702', 'The attack starts here, 13 September', US),
    'heartbreak-ridge-foot-of-the-ridge-satae-ri': mark(SATAE, 'Satae-ri', undefined, NK, 'house'),
    'heartbreak-ridge-foot-of-the-ridge-james-adams': mark([128.0545, 38.3068], 'James Adams', 'Commands the US 23rd Regiment', US, 'user'),
  },
});

// --- 2. from three sides: 16 to 22 September ---
writePlan(page('040-heartbreak-ridge-three-sides', 'Heartbreak Ridge: From Three Sides', '16 – 22 September 1951', '1951-09-16'), {
  bbox: [127.985, 38.280, 128.0605, 38.320],
  emblem: {
    units: [
      unit(US, [128.0372, 38.3082], 500, 240, 270, 'us-23rd-regiment-3rd-battalion', '3rd Battalion of the US 23rd Regiment under James Adams, dug in at the foot of the spur'),
      unit(US, [128.0388, 38.3030], 500, 240, 250, 'us-23rd-regiment-2nd-battalion', '2nd Battalion of the US 23rd Regiment under James Adams, dug in at the foot of the spur'),
      unit(US, [128.0095, 38.2838], 320, 240, 30, 'us-23rd-regiment-1st-battalion', '1st Battalion of the US 23rd Regiment under James Adams, C Company in front'),
      unit(US, [128.0221, 38.2888], 500, 240, 10, 'us-9th-regiment-2nd-battalion', '2nd Battalion of the US 9th Regiment, on Hill 894'),
      french(240),
      unit(NK, [128.0272, 38.3084], 560, 240, 90, 'north-korean-1st-regiment', "North Korean 1st Regiment of Hong Nim's 6th Division, in bunkers on the spur until 16 September"),
      unit(NK, [127.9925, 38.3068], 600, 240, 90, 'north-korean-13th-regiment', "North Korean 13th Regiment of Hong Nim's 6th Division, fresh, sent up on 16 September"),
      sixth([128.0206, 38.2998], 931, 240),
      sixth([128.0193, 38.3157], 851, 240),
    ],
    arrows: [
      arrow(US, [[128.0354, 38.3082], [128.0335, 38.3083], [128.0313, 38.3084]], 100, 'us-23rd-regiment-3rd-battalion', 'The 3rd Battalion attacks due west up the spur, 16 September'),
      arrow(US, [[128.0365, 38.3018], [128.0310, 38.3002], [128.0251, 38.2998]], 100, 'us-23rd-regiment-2nd-battalion', 'The 2nd Battalion swings southwest against Hill 931 along another spur, 16 September'),
      arrow(US, [[128.0365, 38.3040], [128.0270, 38.3040], [128.0195, 38.3042], [128.0162, 38.3014]], 100, 'us-23rd-regiment-2nd-battalion', 'The 2nd Battalion attacks Hill 931 from the north, 21 and 22 September'),
      arrow(US, [[128.0108, 38.2855], [128.0136, 38.2874], [128.0159, 38.2893], [128.0160, 38.2916], [128.0155, 38.2940]], 100, 'us-23rd-regiment-1st-battalion', 'C Company passes over Hill 894 and attacks Hill 931 from the south on 16 September, and the 1st Battalion on 21 and 22 September'),
      arrow(NK, [[127.9950, 38.3068], [128.0040, 38.3075], [128.0140, 38.3078], [128.0250, 38.3083]], 100, 'north-korean-13th-regiment', 'The 13th Regiment climbs the western side and replaces the 1st, 16 September'),
      arrow(NK, [[128.0262, 38.3112], [128.0180, 38.3118], [128.0060, 38.3125], [127.9945, 38.3120]], 100, 'north-korean-1st-regiment', 'The 1st Regiment leaves the ridge, 16 September', 'dashed'),
      arrow(NK, [[128.0208, 38.2968], [128.0222, 38.2946], [128.0221, 38.2925]], 100, 'north-korean-6th-division', 'The North Koreans attack Hill 894 again and again for two days'),
    ],
    clashes: [{ at: [128.0300, 38.3084], size: 240 }, { at: [128.0236, 38.2998], size: 240 }, { at: [128.0221, 38.2913], size: 240 }],
  },
  markers: {
    'heartbreak-ridge-three-sides-hill-931': mark(H[931], 'Hill 931', undefined, NK),
    'heartbreak-ridge-three-sides-hill-894': mark(H[894], 'Hill 894', undefined, US),
    'heartbreak-ridge-three-sides-mundeung-ri': mark([127.9900, 38.2880], 'The valley of Mundeung-ri', 'The North Korean way up the ridge', NK, 'truck'),
    'heartbreak-ridge-three-sides-james-adams': mark([128.0478, 38.3042], 'James Adams', 'Commands the US 23rd Regiment', US, 'user'),
    'heartbreak-ridge-three-sides-hong-nim': mark([127.9935, 38.3012], 'Hong Nim', 'Commands the North Korean 6th Division', NK, 'user'),
  },
});

// --- 3. called off: 23 to 27 September ---
writePlan(page('050-heartbreak-ridge-called-off', 'Heartbreak Ridge: Called Off', '23 – 27 September 1951', '1951-09-23'), {
  bbox: [127.919, 38.253, 128.060, 38.321],
  emblem: {
    units: [
      unit(US, [128.0110, 38.2922], 480, 300, 20, 'us-23rd-regiment-1st-battalion', '1st Battalion of the US 23rd Regiment under James Adams, south of Hill 931'),
      unit(US, [128.0212, 38.3068], 480, 300, 200, 'us-23rd-regiment-2nd-battalion', '2nd Battalion of the US 23rd Regiment under James Adams, north of Hill 931'),
      unit(US, [128.0210, 38.2885], 500, 300, 0, 'us-9th-regiment-2nd-battalion', '2nd Battalion of the US 9th Regiment, on Hill 894'),
      french(300),
      unit(US, [127.9650, 38.2600], 550, 300, 300, 'us-9th-regiment-1st-battalion', '1st Battalion of the US 9th Regiment'),
      unit(SK, [127.9255, 38.2615], 900, 300, 0, 'south-korean-7th-division', 'South Korean 7th Division'),
      unit(NK, [128.0228, 38.2996], 550, 300, 270, 'north-korean-3rd-regiment', 'North Korean 3rd Regiment of the 12th Division, by Hill 931'),
      unit(NK, [128.0110, 38.2996], 550, 300, 180, 'north-korean-15th-regiment', "North Korean 15th Regiment of Hong Nim's 6th Division, on Hill 931 on 26 September"),
      unit(NK, [128.0190, 38.3132], 600, 300, 180, 'north-korean-13th-regiment', "North Korean 13th Regiment of Hong Nim's 6th Division, on the crest"),
      unit(NK, [127.9478, 38.2694], 550, 300, 170, 'north-korean-12th-division', 'Troops of the North Korean 12th Division, on Hill 1024'),
      unit(NK, [127.9262, 38.2752], 550, 300, 180, 'north-korean-12th-division', 'Troops of the North Korean 12th Division, on Hill 1142'),
      unit(NK, [127.9665, 38.2690], 550, 300, 150, 'north-korean-12th-division', 'Troops of the North Korean 12th Division, on Hill 867'),
    ],
    arrows: [
      arrow(US, [[128.0122, 38.2942], [128.0140, 38.2964], [128.0152, 38.2990]], 130, 'us-23rd-regiment-1st-battalion', 'The 1st Battalion reaches the top of Hill 931 on 23 September and is thrown off; on 26 September it attacks again and fails'),
      arrow(NK, [[128.0210, 38.2997], [128.0188, 38.2998], [128.0162, 38.2998]], 130, 'north-korean-3rd-regiment', 'A company of the 3rd Regiment wins back the top from the east, 23 September'),
      arrow(NK, [[128.0222, 38.3025], [128.0160, 38.3035], [128.0070, 38.3024], [127.9970, 38.2960], [127.9860, 38.2860], [127.9780, 38.2765], [127.9712, 38.2708]], 130, 'north-korean-3rd-regiment', 'A regiment leaves the ridge to guard Hill 867', 'dashed'),
      arrow(US, [[127.9630, 38.2620], [127.9570, 38.2652], [127.9503, 38.2665]], 130, 'us-9th-regiment-1st-battalion', 'The 1st Battalion of the 9th Regiment clears Hill 1024, 25 September'),
      arrow(SK, [[127.9255, 38.2632], [127.9257, 38.2675], [127.9260, 38.2712]], 130, 'south-korean-7th-division', 'The South Korean 7th Division takes Hill 1142, 26 September'),
      arrow(US, [[128.0242, 38.3062], [128.0310, 38.3046], [128.0385, 38.3030]], 130, 'us-23rd-regiment-2nd-battalion', 'The 2nd Battalion gives up its place to the French', 'dashed'),
      arrow(FR, [[128.0550, 38.2975], [128.0460, 38.3050], [128.0370, 38.3090], [128.0240, 38.3101], [128.0162, 38.3082], [128.0153, 38.3014]], 130, 'french-battalion', 'The French battalion attacks Hill 931 down the ridge line and is thrown back, 26 September'),
    ],
    clashes: [{ at: [127.9482, 38.2669], size: 280 }, { at: [127.9261, 38.2725], size: 280 }],
  },
  markers: {
    'heartbreak-ridge-called-off-hill-1024': mark(H[1024], 'Hill 1024', 'Taken by Americans, 25 September', US),
    'heartbreak-ridge-called-off-james-adams': mark([128.0060, 38.2830], 'James Adams', 'His 23rd Regiment attacks Hill 931', US, 'user'),
    'heartbreak-ridge-called-off-ralph-monclar': mark([128.0530, 38.2905], 'Ralph Monclar', 'Attacks Hill 931 from the north', FR, 'user'),
  },
});
