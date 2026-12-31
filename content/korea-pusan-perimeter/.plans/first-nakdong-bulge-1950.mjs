// Writes the three phase pages of the first battle of the Nakdong bulge, 5 to 19 August 1950: page.yaml and
// markers.yaml of 040, 050 and 060 in section 010. Change them here and run it again from the repo root:
//   node content/korea-pusan-perimeter/.plans/first-nakdong-bulge-1950.mjs
//
// The plan is .plan/010-the-line-on-the-nakdong/battles/first-nakdong-bulge-1950.yaml. The river is its ground file, and
// RIVER_EAST carries the same line on past the file's edge, from OpenStreetMap by story/tools/ground.py.
//
// The hills with a number stand on the peaks of the public elevation tiles (Terrarium, zoom 13) that fit both their
// height in metres and Appleman's distances: Hill 165 (Cloverleaf Hill) on a peak of 154 m, Hill 207 on 203 m, Hill 311 on
// 307 m, Hill 240 on 239 m. The ridge of Obong-ri is the chain of knobs that runs from [128.4365, 35.443] south-east
// to [128.4515, 35.4255]. The Ohang ferry is set where the river touches the northern edge of the bulge, about two
// miles up the draw from the valley behind the ridge, as Appleman has it.
//
// Each block stands where the plan's `opens` puts it, and the arrows are the moves. The third phase opens twice in the
// plan, on 14 and on 17 August: the blocks are those of 17 August. Reconstructions, which no text tells: the 18th
// Regiment as the troops of the second crossing and behind the 16th on 8 August, the place of the 34th Infantry's
// battalion on 8 August, and the 18th's way on to the ridge and the Marine battalion that takes the rest of it. The
// sources give no width of any unit but the gaps between the posts: each is picked to read on the map.
import fs from 'node:fs';
import path from 'node:path';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = 'content/korea-pusan-perimeter';
const SECTION = 'pages/010-the-line-on-the-nakdong';
const PLAN = `${STORY}/.plan/010-the-line-on-the-nakdong`;
const writePlan = planWriter(STORY);
const q = s => JSON.stringify(s);
const US = 'usa', N = 'north-korea';

const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, points, width, id, name, style) => ({ side, path: points, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, ...(note ? { note } : {}) });

// --- the ground ---
const RIVER_EAST = [[128.565, 35.37803], [128.57388, 35.37857], [128.58047, 35.37973], [128.58504, 35.38296],
  [128.59365, 35.39217], [128.59774, 35.3936], [128.60338, 35.39133], [128.61768, 35.37757], [128.62797, 35.37252],
  [128.64532, 35.37276]];
const river = JSON.parse(fs.readFileSync(`${PLAN}/battles/first-nakdong-bulge-1950-ground.geojson`, 'utf8'))
  .features.find(x => x.properties.kind === 'river').geometry.coordinates;
const water = () => [{ path: [...river, ...RIVER_EAST].map(p => [...p]), width: 260, id: 'nakdong', name: 'The Nakdong' }];

const yeongsan = () => [128.523, 35.447];
// The two heights have markers only where they hide no block: both in the first phase, the ridge alone in the third, and
// none in the second, whose frame has to reach from the river to the road east of Yeongsan.

// --- the page keys the generator owns besides the plan ---
const SOURCES = {
  appleman: 'Roy E. Appleman, South to the Naktong, North to the Yalu (US Army Center of Military History), chapter 17',
  robertson: 'William Glenn Robertson, Counterattack on the Naktong, 1950 (Leavenworth Papers 13)',
  jang: 'Jang Seong-jin, on the northern river crossings in the battle of Yeongsan, Gunsa 78 (2011), in Korean',
  marines: 'Lynn Montross and Nicholas A. Canzona, U.S. Marine Operations in Korea, vol. 1, The Pusan Perimeter',
};
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    `# Written by ${STORY}/.plans/first-nakdong-bulge-1950.mjs. Change it there and run it again.`,
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the crossing: 5 to 7 August ---
writePlan(page('040-nakdong-bulge-the-crossing', 'Between the Posts', '5 – 7 August 1950', '1950-08-05', ['appleman', 'robertson', 'jang']), {
  bbox: [128.355, 35.4, 128.54, 35.525],
  emblem: {
    water: water(),
    units: [
      unit(US, 'infantry', [128.4302, 35.4850], 750, 400, 290, 'us-34th-river-companies', 'I Company of the American 34th Infantry, on the river hills'),
      unit(US, 'infantry', [128.3940, 35.4520], 750, 400, 270, 'us-34th-river-companies', 'L Company of the American 34th Infantry, on the river hills'),
      unit(US, 'infantry', [128.4370, 35.4140], 750, 400, 250, 'us-34th-river-companies', 'K Company of the American 34th Infantry, on the river hills'),
      unit(US, 'infantry', [128.5080, 35.4490], 1000, 400, 270, 'us-34th-1st-battalion', '1st Battalion of the American 34th Infantry, in reserve near Yeongsan'),
      unit(US, 'infantry', [128.4640, 35.4760], 1300, 400, 260, 'us-19th-infantry', 'American 19th Infantry under Ned Moore, sent in on 6 August'),
      unit(N, 'infantry', [128.4110, 35.4835], 1100, 400, 135, 'north-16th-regiment', "Northern 16th Regiment of Lee Kwon-mu's 4th Division, about 1,500 men, its 3rd Battalion in front"),
      unit(N, 'infantry', [128.3960, 35.4960], 1100, 400, 135, 'north-18th-regiment', "Northern 18th Regiment of Lee Kwon-mu's 4th Division, about 1,500 men, still over the river"),
      unit(N, 'infantry', [128.3730, 35.5090], 900, 400, 40, 'north-second-crossing', 'The northern force that tries to cross further north'),
    ],
    arrows: [
      arrow(N, [[128.4150, 35.4800], [128.4235, 35.4700], [128.4272, 35.4585]], 170, 'north-16th-regiment', '800 men of the 3rd Battalion wade and raft over at the Ohang ferry and go between the posts'),
      arrow(N, [[128.4268, 35.4555], [128.4280, 35.4500], [128.4330, 35.4445], [128.4430, 35.4378]], 170, 'north-16th-regiment', 'The 16th Regiment takes the greater part of Cloverleaf Hill and of Obong-ri ridge, 7 August'),
      arrow(N, [[128.3765, 35.5120], [128.3830, 35.5170], [128.3900, 35.5195]], 130, 'north-second-crossing', 'The second crossing runs into mines and gunfire and is driven back', 'dashed'),
      arrow(N, [[128.3985, 35.4915], [128.4030, 35.4760], [128.4080, 35.4630]], 130, 'north-18th-regiment', 'About two more northern battalions cross in the night of 7 to 8 August'),
      arrow(US, [[128.5010, 35.4470], [128.4700, 35.4460], [128.4440, 35.4450], [128.4250, 35.4390], [128.4020, 35.4470]], 150, 'us-34th-1st-battalion', 'The 1st Battalion strikes back down the road, and A Company reaches the river, 6 August'),
      arrow(US, [[128.4600, 35.4750], [128.4480, 35.4745], [128.4360, 35.4735]], 170, 'us-19th-infantry', 'The 19th Infantry attacks west along the northern side, 6 and 7 August'),
    ],
    clashes: [{ at: [128.4270, 35.4405], size: 500 }],
  },
  markers: {
    'nakdong-bulge-the-crossing-ohang-ferry': mark([128.4208, 35.4762], 'the Ohang ferry', '800 men cross here, 6 August', N, 'ship'),
    'nakdong-bulge-the-crossing-cloverleaf-hill': mark([128.4389, 35.4568], 'Cloverleaf Hill', undefined, N, 'mountain'),
    'nakdong-bulge-the-crossing-obong-ri-ridge': mark([128.4485, 35.4293], 'Obong-ri ridge', undefined, N, 'mountain'),
    'nakdong-bulge-the-crossing-yeongsan': mark(yeongsan(), 'Yeongsan', 'The town behind the bulge', US, 'house'),
    'nakdong-bulge-the-crossing-ned-moore': mark([128.4760, 35.4760], 'Ned Moore', 'Commands the 19th Infantry', US),
    'nakdong-bulge-the-crossing-lee-kwon-mu': mark([128.3790, 35.4900], 'Lee Kwon-mu', 'Commands the northern 4th Division', N),
  },
});

// --- 2. Task Force Hill: 8 to 13 August ---
writePlan(page('050-nakdong-bulge-task-force-hill', 'Task Force Hill', '8 – 13 August 1950', '1950-08-08', ['appleman', 'robertson', 'jang']), {
  bbox: [128.368, 35.365, 128.607, 35.49],
  emblem: {
    water: water(),
    units: [
      unit(N, 'infantry', [128.4390, 35.4595], 800, 540, 90, 'north-16th-regiment', "Northern 16th Regiment of Lee Kwon-mu's 4th Division, about 1,500 men at the start, on Cloverleaf Hill"),
      unit(N, 'infantry', [128.4410, 35.4375], 1200, 540, 55, 'north-16th-regiment', "Northern 16th Regiment of Lee Kwon-mu's 4th Division, about 1,500 men at the start, on Obong-ri ridge"),
      unit(N, 'infantry', [128.4080, 35.4560], 1100, 540, 90, 'north-18th-regiment', "Northern 18th Regiment of Lee Kwon-mu's 4th Division, about 1,500 men at the start, coming up behind the 16th"),
      unit(N, 'artillery', [128.4180, 35.4460], 1000, 540, 90, 'north-guns', 'About 12 northern guns, over the river from the night of 10 August'),
      unit(N, 'infantry', [128.5080, 35.4170], 1000, 540, 200, 'north-southern-group', 'Northern troops who have come round the south of the bulge'),
      unit(N, 'infantry', [128.5560, 35.4430], 1000, 540, 90, 'north-southern-group', 'Northern troops across the road to Miryang'),
      unit(US, 'infantry', [128.4570, 35.4460], 2000, 540, 270, 'us-9th-infantry', 'American 9th Infantry under John Hill, two battalions, astride the road'),
      unit(US, 'infantry', [128.4510, 35.4720], 1300, 540, 260, 'us-19th-infantry', 'American 19th Infantry under Ned Moore, on the right of the line'),
      unit(US, 'infantry', [128.4635, 35.4285], 800, 540, 270, 'us-34th-1st-battalion', '1st Battalion of the American 34th Infantry, what is left of it'),
      unit(US, 'infantry', [128.4370, 35.4130], 700, 540, 250, 'us-34th-river-companies', 'K Company of the American 34th Infantry, still on the river hills'),
      unit(US, 'infantry', [128.4900, 35.4010], 900, 540, 30, 'us-27th-infantry', 'American 27th Infantry, its 2nd Battalion under Gordon Murch in front, north of the bridge at Namji'),
      unit(US, 'irregular', [128.5800, 35.4430], 900, 540, 270, 'us-rear-troops', 'About 135 clerks, bakers, military police and others of the American 24th Division'),
      unit(US, 'infantry', [128.5970, 35.4430], 1000, 540, 270, 'us-23rd-1st-battalion', '1st Battalion of the American 23rd Infantry, coming from Miryang, 13 August'),
    ],
    arrows: [
      arrow(US, [[128.4535, 35.4550], [128.4490, 35.4575], [128.4435, 35.4590]], 200, 'us-9th-infantry', 'The 9th Infantry attacks Cloverleaf Hill, 8 August'),
      arrow(US, [[128.4535, 35.4415], [128.4495, 35.4408], [128.4445, 35.4393]], 200, 'us-9th-infantry', 'The 9th Infantry attacks Obong-ri ridge, 8 August'),
      arrow(N, [[128.3680, 35.4500], [128.3850, 35.4440], [128.4090, 35.4450]], 200, 'north-guns', 'The guns cross on rafts and by a bridge hidden under the water, night of 10 August'),
      arrow(N, [[128.4300, 35.4300], [128.4480, 35.4210], [128.4750, 35.4110], [128.4990, 35.4160]], 200, 'north-southern-group', 'Northern troops come round behind Task Force Hill'),
      arrow(US, [[128.4690, 35.3640], [128.4745, 35.3780], [128.4920, 35.4000], [128.5190, 35.4250], [128.5230, 35.4420]], 200, 'us-27th-infantry', 'The 27th Infantry fights its way up the road to Yeongsan, reached on 13 August'),
      arrow(US, [[128.5960, 35.4490], [128.5750, 35.4505], [128.5400, 35.4485]], 200, 'us-23rd-1st-battalion', 'The battalion of the 23rd Infantry clears the road from the east, 13 August'),
    ],
    clashes: [{ at: [128.5020, 35.4085], size: 600 }],
  },
  markers: {
    'nakdong-bulge-task-force-hill-yeongsan': mark(yeongsan(), 'Yeongsan', 'Under northern shells', US, 'house'),
    'nakdong-bulge-task-force-hill-namji': mark([128.4750, 35.3830], 'Namji', undefined, N, 'house'),
    'nakdong-bulge-task-force-hill-john-hill': mark([128.4820, 35.4575], 'John Hill', 'Leads all troops in the bulge', US),
    'nakdong-bulge-task-force-hill-gordon-murch': mark([128.5060, 35.3800], 'Gordon Murch', '2nd Battalion of the 27th', US),
  },
});

// --- 3. Obong-ri ridge: 14 to 19 August ---
writePlan(page('060-nakdong-bulge-obong-ri', 'Obong-ri Ridge', '14 – 19 August 1950', '1950-08-14', ['appleman', 'robertson', 'marines']), {
  bbox: [128.365, 35.41, 128.475, 35.492],
  emblem: {
    water: water(),
    units: [
      unit(N, 'infantry', [128.4270, 35.4735], 1200, 320, 75, 'north-5th-regiment', "Northern 5th Regiment of Lee Kwon-mu's 4th Division, about 1,500 men at the start"),
      unit(N, 'infantry', [128.4390, 35.4590], 850, 320, 90, 'north-16th-regiment', "Northern 16th Regiment of Lee Kwon-mu's 4th Division, about 1,500 men at the start, on Cloverleaf Hill, a battalion of it on the ridge"),
      unit(N, 'infantry', [128.4408, 35.4382], 1300, 320, 55, 'north-18th-regiment', "Northern 18th Regiment of Lee Kwon-mu's 4th Division, about 1,500 men at the start, on Obong-ri ridge with a battalion of the 16th"),
      unit(N, 'armour', [128.4230, 35.4455], 600, 320, 90, 'north-tanks', 'Four northern T-34 tanks, evening of 17 August'),
      unit(US, 'infantry', [128.4620, 35.4215], 900, 320, 280, 'us-21st-1st-battalion', '1st Battalion of the American 21st Infantry, on the left of the Marines'),
      unit(US, 'infantry', [128.4520, 35.4395], 800, 320, 235, 'marines-2nd-battalion', '2nd Battalion of the 5th Marines under Raymond Murray, first against the ridge'),
      unit(US, 'infantry', [128.4600, 35.4440], 800, 320, 245, 'marines-1st-battalion', '1st Battalion of the 5th Marines under Raymond Murray, second against the ridge'),
      unit(US, 'infantry', [128.4510, 35.4555], 1300, 320, 270, 'us-9th-infantry', 'American 9th Infantry under John Hill, before Cloverleaf Hill'),
      unit(US, 'infantry', [128.4490, 35.4690], 1100, 320, 260, 'us-34th-infantry', 'American 34th Infantry'),
      unit(US, 'infantry', [128.4440, 35.4825], 1100, 320, 245, 'us-19th-infantry', 'American 19th Infantry under Ned Moore, on the right of the line'),
    ],
    arrows: [
      arrow(US, [[128.4500, 35.4380], [128.4470, 35.4365], [128.4440, 35.4350]], 110, 'marines-2nd-battalion', 'The 2nd Battalion attacks alone and is thrown back, morning of 17 August'),
      arrow(US, [[128.4480, 35.4560], [128.4450, 35.4575], [128.4420, 35.4585]], 110, 'us-9th-infantry', 'The 9th Infantry takes Cloverleaf Hill, afternoon of 17 August'),
      arrow(US, [[128.4570, 35.4455], [128.4480, 35.4460], [128.4385, 35.4450], [128.4350, 35.4400], [128.4400, 35.4335], [128.4470, 35.4285]], 110, 'marines-1st-battalion', 'The 1st Battalion takes the northern knobs of the ridge on 17 August, and the ridge is won from north to south the next day'),
      arrow(N, [[128.4265, 35.4470], [128.4310, 35.4480], [128.4345, 35.4470]], 110, 'north-tanks', 'The tanks come down the road between the two heights'),
      arrow(N, [[128.4310, 35.4340], [128.4180, 35.4330], [128.4000, 35.4410], [128.3710, 35.4460]], 140, 'north-16th-regiment', 'The northern troops flee over the river, 18 August', 'dashed'),
      arrow(US, [[128.4450, 35.4665], [128.4300, 35.4600], [128.4100, 35.4570], [128.3900, 35.4570]], 140, 'us-34th-infantry', 'The 34th Infantry drives to the river, 18 and 19 August'),
    ],
    clashes: [{ at: [128.4365, 35.4452], size: 320 }],
  },
  markers: {
    'nakdong-bulge-obong-ri-ridge': mark([128.4512, 35.4258], 'Obong-ri ridge', undefined, N, 'mountain'),
    'nakdong-bulge-obong-ri-raymond-murray': mark([128.4665, 35.4395], 'Raymond Murray', 'Commands the 5th Marines', US),
    'nakdong-bulge-obong-ri-john-hill': mark([128.4600, 35.4590], 'John Hill', 'Task Force Hill', US),
  },
});
