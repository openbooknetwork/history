// Writes the three phase pages of the battle of White Horse, 6 to 15 October 1952: page.yaml, markers.yaml. Change
// them here and run it again from the repo root:
//   node content/korea-last-battles-and-armistice/.plans/white-horse-1952.mjs
//
// The plan is .plan/010-autumn-hills/battles/white-horse-1952.yaml; titles and dates come from pages.yaml. Each unit
// stands where the plan puts it when its phase opens, under the plan's id, and the arrows give the phase's moves. Only
// the 29th Regiment on the second page stands where its move of 9 October brings it: no file says where it was before.
//
// Frame: origin on the crest, at the coordinates of the article, u due north towards the Chinese, w east. The stream is
// the Yeokgokcheon of today, from battles/white-horse-1952-ground.geojson; its width is unknown, and picked to read.
//
// Reconstructions, which no page text speaks of:
// - which tanks stand on which flank;
// - that the 28th Regiment is in the reserve behind the hill on 6 October;
// - that the 29th goes back to the slope below the crest on the night of 11 October, and on the 12th stands there with
//   the 30th behind it and the 28th behind the 30th;
// - that the Chinese go back to the north by 15 October;
// - the distance of each body from the crest, the ways the arrows take, where the aircraft come from, the width of
//   every block, and the point of the outposts, 1,000 yards due north of the crest (010.25).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/010-autumn-hills', PLAN = path.join(STORY, '.plan/010-autumn-hills');
const plan = yaml.load(fs.readFileSync(path.join(PLAN, 'pages.yaml'), 'utf8'), { schema: yaml.JSON_SCHEMA });
const ground = JSON.parse(fs.readFileSync(path.join(PLAN, 'battles/white-horse-1952-ground.geojson'), 'utf8'));
const SK = 'south-korea', US = 'usa', CN = 'china';

const f = frame([127.15, 38.29], 0), P = f.p;
const bbox = f.box([[-1000, -1350], [1950, 1250]], 0);

// the stream around the field: its points from north of the hill to west of it, in one piece
const course = ground.features[0].geometry.coordinates;
const near = course.map(([x, y], i) => (x > 127.1 && x < 127.2 && y < 38.33 ? i : -1)).filter(i => i >= 0);
const water = [{ path: course.slice(near[0], near.at(-1) + 1), width: 45, id: 'yeokgokcheon', name: 'The Yeokgokcheon, the stream behind the hill' }];

const unit = (side, type, id, u, w, width, depth, facing, name) => ({ side, type, at: P(u, w), width, depth, facing, id, name });
const foot = (side, id, u, w, width, facing, name) => unit(side, 'infantry', id, u, w, width, 140, facing, name);
const arrow = (side, id, pts, name, style) => ({ side, path: f.path(pts), width: side === CN ? 70 : 55, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon) => ({ lnglat: P(u, w), icon, ...(color ? { color } : {}), label, note });

const SOURCES = {
  hermes: 'Walter G. Hermes, Truce Tent and Fighting Front (US Army Center of Military History, 1966), ch. XIII.',
  yang: 'Yang Yeong-jo, "White Horse Hill", Encyclopedia of Korean Culture (Academy of Korean Studies, E0022107).',
  miller: 'John Miller, Owen J. Carroll and Margaret E. Tackley, Korea 1951-1953 (US Army Center of Military History).',
  wikipedia: 'Wikipedia, Battle of White Horse Hill.',
};
const q = s => JSON.stringify(s);
function page(number, id, sources) {
  const p = plan.find(x => x.id === id), dir = `${SECTION}/${number}-${id}`, file = path.join(STORY, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-last-battles-and-armistice/.plans/white-horse-1952.mjs. Change it there and run it again.',
    `title: ${q(p.title)}`, `date: ${q(p.date)}`, `when: { from: ${p.when}, to: ${p.until} }`, 'zones: []', 'routes: []',
    'sources:', ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return dir;
}

// --- 1. the evening of 6 October, with the moves of two nights and the day between ---
const P1 = 'white-horse-the-first-two-nights';
writePlan(page('030', P1, ['hermes', 'yang', 'miller', 'wikipedia']), {
  bbox,
  emblem: {
    water,
    units: [
      foot(SK, 'sk-30th', 170, -300, 420, 330, 'South Korean 30th Regiment, 9th Division'),
      foot(SK, 'sk-28th', -560, 150, 420, 0, 'South Korean 28th Regiment, 9th Division'),
      unit(SK, 'armour', 'sk-tanks', 130, -830, 230, 110, 330, 'South Korean tanks, 53rd Tank Squadron'),
      unit(US, 'armour', 'american-tanks', 130, 680, 230, 110, 20, 'American tanks, C Company of the 73rd Tank Battalion'),
      unit('neutral', 'artillery', 'flank-guns', -130, -830, 230, 110, 330, 'Anti-aircraft guns of the UN Command, on the flanks of the hill'),
      unit('neutral', 'artillery', 'flank-guns', -130, 680, 230, 110, 20, 'Anti-aircraft guns of the UN Command, on the flanks of the hill'),
      foot(CN, 'cn-340th', 1150, -780, 480, 150, 'Chinese 340th Regiment, 114th Division: two battalions'),
      foot(CN, 'cn-fresh-battalions', 1600, -50, 450, 180, 'Two fresh Chinese battalions, 114th Division'),
    ],
    arrows: [
      arrow(CN, 'cn-340th', [[1040, -740], [700, -590], [290, -400]], 'The Chinese attack three times in the night from the northwest end of the hill'),
      arrow(CN, 'cn-340th', [[1110, -500], [850, -260], [500, -170], [180, -60]], 'By one account, one of the two battalions comes along the ridge to the north'),
      arrow(CN, 'cn-fresh-battalions', [[1500, -30], [950, 80], [450, 100], [110, 30]], 'Two fresh battalions join in on 7 October, and the Chinese take the crest'),
      arrow(SK, 'sk-30th', [[50, -330], [-180, -430], [-480, -420]], 'The 30th Regiment is forced off the crest on 7 October', 'dashed'),
      arrow(SK, 'sk-28th', [[-470, 320], [-230, 420], [-10, 140]], 'Two battalions of the 28th Regiment win the crest back in the dark'),
    ],
    clashes: [{ at: P(330, -400), size: 130 }],
  },
  markers: {
    [`${P1}-hill`]: mark(0, 0, 'White Horse', 'Lost and won back on 7 October', null, 'mountain'),
  },
});

// --- 2. 8 October, with the moves of four days ---
const P2 = 'white-horse-the-crest';
writePlan(page('040', P2, ['hermes', 'yang', 'miller', 'wikipedia']), {
  bbox,
  emblem: {
    water,
    units: [
      foot(SK, 'sk-28th', 0, 370, 420, 0, 'South Korean 28th Regiment, 9th Division'),
      foot(SK, 'sk-29th', -380, -150, 420, 0, 'South Korean 29th Regiment, 9th Division: two battalions, on the hill from 9 October'),
      foot(CN, 'cn-340th', 700, -780, 400, 150, 'Chinese 340th Regiment, 114th Division, worn out'),
      foot(CN, 'cn-342nd', 850, -60, 330, 180, 'Chinese 342nd Regiment, 114th Division: a battalion'),
      foot(CN, 'cn-334th', 1000, 480, 450, 190, 'Chinese 334th Regiment, 112th Division: two battalions'),
      foot(CN, 'cn-335th', 1750, 150, 450, 180, 'Chinese 335th Regiment, 112th Division, gathering north of the hill'),
      foot(CN, 'cn-crest', 1450, -470, 450, 170, 'Chinese infantry of the 38th Army, regiment not known'),
      unit(US, 'aircraft', 'american-aircraft', 1750, 980, 300, 200, 270, 'American aircraft, US Fifth Air Force'),
    ],
    arrows: [
      arrow(CN, 'cn-340th', [[800, -840], [1150, -1020], [1700, -1130]], 'The worn 340th Regiment is relieved on 8 October', 'dashed'),
      arrow(CN, 'cn-334th', [[1500, 590], [1300, 550], [1100, 500]], 'The 334th Regiment comes up in its place'),
      arrow(CN, 'cn-342nd', [[760, -60], [420, -40], [120, -10]], 'The Chinese reach the crest in the afternoon of 8 October, or of the 9th in one account'),
      arrow(SK, 'sk-28th', [[90, 420], [190, 290], [70, 110]], 'The 28th Regiment wins the crest back the same night'),
      arrow(US, 'american-aircraft', [[1750, 820], [1750, 620], [1750, 400]], 'American aircraft strike the 335th Regiment on 9 October', 'fire'),
      arrow(CN, 'cn-335th', [[1660, 130], [1350, 110], [1040, 90]], 'The 335th Regiment comes late to the fight'),
      arrow(SK, 'sk-29th', [[-980, 20], [-750, -60], [-470, -130]], 'Two battalions of the 29th Regiment come up on 9 October'),
      arrow(SK, 'sk-29th', [[-290, -350], [-120, -390], [10, -130]], 'The 29th Regiment has the crest early on 10 October'),
      arrow(CN, 'cn-crest', [[1350, -460], [900, -380], [450, -260], [90, -90]], 'By one account the Chinese take the crest on the night of 11 October'),
      arrow(SK, 'sk-29th', [[-50, 130], [-160, 360], [-310, 320], [-380, 100]], 'The 29th Regiment goes back from the crest', 'dashed'),
    ],
    clashes: [{ at: P(220, -20), size: 130 }],
  },
  markers: {
    [`${P2}-hill`]: mark(0, 0, 'White Horse', 'Changes hands throughout 9 October', null, 'mountain'),
    [`${P2}-kim`]: mark(-700, -520, 'Kim Jong-oh', 'Commands the South Korean 9th Division', SK, 'user'),
  },
});

// --- 3. the morning of 12 October, with the moves of four days ---
const P3 = 'white-horse-regiment-through-regiment';
writePlan(page('050', P3, ['hermes', 'yang', 'miller', 'wikipedia']), {
  bbox,
  emblem: {
    water,
    units: [
      foot(CN, 'cn-crest', 200, 0, 420, 180, 'Chinese infantry of the 38th Army, regiment not known'),
      foot(SK, 'sk-29th', -360, 50, 450, 0, 'South Korean 29th Regiment, 9th Division, dug in'),
      foot(SK, 'sk-30th', -580, -50, 420, 0, 'South Korean 30th Regiment, 9th Division'),
      foot(SK, 'sk-28th', -790, -300, 420, 0, 'South Korean 28th Regiment, 9th Division'),
    ],
    arrows: [
      arrow(SK, 'sk-30th', [[-500, -120], [-360, -120], [-60, -120], [70, -80]], 'The 30th Regiment passes through the 29th on 12 October and attacks'),
      arrow(CN, 'cn-crest', [[120, 150], [0, 160], [-130, 130]], 'By one account the Chinese strike back and take the crest again'),
      arrow(SK, 'sk-28th', [[-710, -400], [-400, -470], [-80, -380], [110, -190]], 'The 28th Regiment takes up the assault'),
      arrow(CN, 'cn-crest', [[280, -100], [800, -380], [1450, -480]], 'The Chinese are off the hill by 15 October', 'dashed'),
      arrow(SK, 'sk-29th', [[-280, 240], [50, 390], [500, 330], [850, 80]], 'The 29th Regiment wins back the outposts to the north by 15 October'),
    ],
    clashes: [{ at: P(100, -130), size: 130 }],
  },
  markers: {
    [`${P3}-hill`]: mark(0, 0, 'White Horse', 'South Korean by 15 October', SK, 'mountain'),
    [`${P3}-outposts`]: mark(914, 0, 'The outposts', 'Won back by 15 October', SK, 'flag'),
    [`${P3}-kim`]: mark(-620, 380, 'Kim Jong-oh', 'Commands the South Korean 9th Division', SK, 'user'),
  },
});
