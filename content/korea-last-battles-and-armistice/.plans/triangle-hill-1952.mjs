// Writes the two phase pages of the battle of Triangle Hill, 14 October to 5 November 1952: page.yaml, markers.yaml.
// Change them here and run it again from the repo root:
//   node content/korea-last-battles-and-armistice/.plans/triangle-hill-1952.mjs
//
// The plan is .plan/010-autumn-hills/battles/triangle-hill-1952.yaml; titles and dates come from pages.yaml. Each
// phase lasts for days, and battalion follows battalion: a block stands where its unit fights or ends up in the phase,
// its name gives the day, and the arrows give the main attacks.
//
// Frame: origin on Hill 598, the point of the V, u due north towards the Chinese, w east. The heights stand where
// the section's maps have them (pages010.mjs). No water: the field rests on no river.
//
// Reconstructions, which no page text speaks of:
// - the length of the two arms and the distance from one height to the next;
// - the way the Chinese 45th Division comes on 30 October, along the left arm;
// - how far behind the hill each side stands, the ways the arrows take, and the width of every block.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/010-autumn-hills';
const plan = yaml.load(fs.readFileSync(path.join(STORY, '.plan/010-autumn-hills/pages.yaml'), 'utf8'), { schema: yaml.JSON_SCHEMA });
const US = 'usa', SK = 'south-korea', CN = 'china';

const f = frame([127.4644, 38.3214], 0), P = f.p;
const bbox = f.box([[-560, -1120], [1880, 1130]], 0);

const block = (side, id, u, w, width, facing, name) => ({ side, type: 'infantry', at: P(u, w), width, depth: 120, facing, id, name });
const arrow = (side, id, pts, name, style) => ({ side, path: f.path(pts), width: side === CN ? 70 : 55, id, name, ...(style ? { style } : {}) });
// A marker's disc and label hang below its point, up to 280 m deep in this frame: keep the blocks out of that.
const mark = (lnglat, label, note, color, icon) => ({ lnglat, icon, ...(color ? { color } : {}), label, note });
const HILL = [127.4644, 38.3214], PIKE = [127.457, 38.333], JANE = [127.47, 38.333], SANDY = [127.469, 38.327];

const SOURCES = {
  hermes: 'Walter G. Hermes, Truce Tent and Fighting Front (US Army Center of Military History, 1966), ch. XIII.',
  miller: 'John Miller, Owen J. Carroll and Margaret E. Tackley, Korea 1951-1953 (US Army Center of Military History).',
  birtle: 'Andrew J. Birtle, Years of Stalemate (US Army Center of Military History).',
  communique: 'Communiqués of the United Nations Command, October 1952, United Nations document S/2819.',
  ency: 'Encyclopedia of Korean Culture, "Sniper Ridge".',
  li: 'Xiaobing Li, "China\'s War for Korea", in In from the Cold (ANU Press, 2020).',
  wikipedia: '"Battle of Triangle Hill", Wikipedia.',
  qin: '"Qin Jiwei", Wikipedia.',
};
const q = s => JSON.stringify(s);
function page(number, id, sources) {
  const p = plan.find(x => x.id === id), dir = `${SECTION}/${number}-${id}`, file = path.join(STORY, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-last-battles-and-armistice/.plans/triangle-hill-1952.mjs. Change it there and run it again.',
    `title: ${q(p.title)}`, `date: ${q(p.date)}`, `when: { from: ${p.when}, to: ${p.until} }`, 'zones: []', 'routes: []',
    'sources:', ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return dir;
}

// --- 1. up the two arms: 14 to 24 October ---
const P1 = 'triangle-hill-up-the-two-arms';
writePlan(page('080', P1, ['hermes', 'miller', 'communique', 'wikipedia']), {
  bbox,
  emblem: {
    units: [
      block(US, 'us-31st-3rd-battalion', -400, -40, 340, 0, '3rd Battalion, US 31st Regiment, under Lloyd R. Moses: back in the main line on the evening of 14 October'),
      block(US, 'us-31st-1st-battalion', 200, 960, 340, 315, '1st Battalion, US 31st Regiment, under Lloyd R. Moses: back in the main line soon after midnight, in the night of 14 to 15 October'),
      block(US, 'us-31st-2nd-battalion', 285, -145, 320, 333, '2nd Battalion, US 31st Regiment: takes the crest on 15 October and goes on to the foot of Pike\'s Peak'),
      block(US, 'us-17th-3rd-battalion', 565, -285, 320, 333, '3rd Battalion, US 17th Regiment, back from Pike\'s Peak after the evening of 19 October'),
      block(US, 'us-32nd-regiment', 845, -425, 320, 333, '2nd Battalion, US 32nd Regiment, on the left arm on 23 October'),
      block(US, 'us-32nd-1st-battalion', 235, 390, 320, 5, '1st Battalion, US 32nd Regiment, thrown back to Sandy Ridge on 15 October'),
      block(US, 'us-32nd-regiment', 735, 440, 320, 5, '3rd Battalion, US 32nd Regiment, on the right arm on 23 October'),
      block(US, 'us-17th-2nd-battalion', 900, 470, 320, 5, '2nd Battalion, US 17th Regiment: takes Jane Russell Hill on 16 October'),
      block(CN, 'chinese-45th-division', 1620, -520, 380, 160, 'Infantry of the Chinese 45th Division, in the army of Qin Jiwei: three to six companies attack from Pike\'s Peak on 23 October, or two in all by another account'),
      block(CN, 'chinese-134th-regiment', 1590, -980, 320, 125, 'Chinese 134th Regiment, 45th Division: two companies storm Pike\'s Peak on 19 October'),
      block(CN, 'chinese-135th-regiment', 1720, 600, 380, 185, 'Chinese 135th Regiment, 45th Division: a battalion of it holds the whole hill on the morning of 14 October'),
    ],
    arrows: [
      arrow(US, 'us-31st-3rd-battalion', [[-330, -140], [-220, -330], [-60, -300], [-5, -80]], 'The 3rd Battalion of the 31st Regiment attacks the crest on 14 October'),
      arrow(US, 'us-31st-1st-battalion', [[280, 900], [700, 900], [1100, 830], [1290, 640]], 'The 1st Battalion of the 31st Regiment reaches the top of Jane Russell Hill on 14 October'),
      arrow(US, 'us-17th-3rd-battalion', [[500, -460], [780, -830], [1100, -960], [1270, -750]], 'A company of the 17th Regiment reaches the top of Pike\'s Peak on 18 October'),
      arrow(CN, 'chinese-135th-regiment', [[1640, 595], [1500, 560], [1350, 515]], 'The Chinese strike back at Jane Russell Hill on 14 October'),
      arrow(CN, 'chinese-134th-regiment', [[1530, -900], [1450, -820], [1350, -710]], 'The Chinese win Pike\'s Peak back on the evening of 19 October'),
      arrow(CN, 'chinese-45th-division', [[1300, -640], [1275, -480], [1150, -375], [980, -360]], 'The Chinese attack from Pike\'s Peak on the night of 23 October, and fail'),
      arrow(CN, 'chinese-45th-division', [[1560, -330], [1470, 50], [1320, 400]], 'The Chinese attack at Jane Russell Hill on the night of 23 October, and fail'),
    ],
    clashes: [],
  },
  markers: {
    [`${P1}-hill`]: mark(HILL, 'Triangle Hill', 'American from 15 October', US, 'mountain'),
    [`${P1}-pikes-peak`]: mark(PIKE, "Pike's Peak", 'Chinese tunnels', CN, 'mountain'),
    [`${P1}-jane-russell`]: mark(JANE, 'Jane Russell Hill', 'American from 16 October', US, 'mountain'),
    [`${P1}-sandy-ridge`]: mark(SANDY, 'Sandy Ridge', 'American from 15 October', US, 'mountain'),
    [`${P1}-moses`]: mark(P(-400, 320), 'Lloyd R. Moses', 'Commands the US 31st Regiment', US, 'user'),
    [`${P1}-qin`]: mark(P(1870, 100), 'Qin Jiwei', 'Commands the Chinese 15th Army', CN, 'user'),
  },
});

// --- 2. the relief and the loss: 25 October to 5 November ---
const P2 = 'triangle-hill-the-relief-and-the-loss';
writePlan(page('090', P2, ['hermes', 'miller', 'birtle', 'ency', 'li', 'wikipedia', 'qin']), {
  bbox,
  emblem: {
    units: [
      block(SK, 'south-korean-2nd-division', -400, -20, 420, 0, 'South Korean 2nd Division under Chung Il-kwon: takes the hill over from the Americans, and loses the crest on 30 October'),
      block(US, 'us-32nd-regiment', -250, 960, 340, 0, 'US 32nd Regiment, relieved with the rest of the US 7th Division'),
      block(CN, 'chinese-45th-division', 1500, -790, 380, 150, 'Infantry of the Chinese 45th Division, in the army of Qin Jiwei, holding Pike\'s Peak'),
      block(CN, 'chinese-29th-division', 1250, -60, 420, 180, 'Infantry of the Chinese 29th Division, by one account: gathers behind the hill from 25 October, and attacks on 30 October, in ten companies with the 45th Division'),
      block(CN, 'chinese-91st-regiment', 1720, 600, 380, 190, 'Chinese 91st Regiment, 31st Division, by one account: fresh troops on 1 November'),
    ],
    arrows: [
      arrow(US, 'us-32nd-regiment', [[560, 560], [250, 760], [-150, 930]], 'The Americans leave the hill', 'dashed'),
      arrow(CN, 'chinese-29th-division', [[1160, -60], [700, -20], [110, 10]], 'The Chinese sweep the crest on 30 October'),
      arrow(CN, 'chinese-45th-division', [[1420, -660], [1230, -370], [700, -300], [90, -110]], 'Men of the 45th Division join the attack of 30 October, by one account'),
      arrow(CN, 'chinese-91st-regiment', [[1640, 585], [1500, 555], [1350, 515]], 'The Chinese take Jane Russell Hill on 1 November'),
      arrow(SK, 'south-korean-2nd-division', [[10, -90], [-30, -320], [-200, -380], [-350, -250]], 'The South Koreans are driven from the crest on 30 October', 'dashed'),
      arrow(SK, 'south-korean-2nd-division', [[-330, 120], [-220, 320], [-60, 300], [0, 80]], 'The South Koreans attack in vain until 5 November'),
    ],
    clashes: [],
  },
  markers: {
    [`${P2}-hill`]: mark(HILL, 'Triangle Hill', 'Chinese from 30 October', CN, 'mountain'),
    [`${P2}-pikes-peak`]: mark(PIKE, "Pike's Peak", 'Held by the Chinese throughout', CN, 'mountain'),
    [`${P2}-jane-russell`]: mark(JANE, 'Jane Russell Hill', 'Chinese from 1 November', CN, 'mountain'),
    [`${P2}-chung`]: mark(P(-310, 400), 'Chung Il-kwon', 'Commands the South Korean 2nd Division', SK, 'user'),
    [`${P2}-qin`]: mark(P(1870, -60), 'Qin Jiwei', 'Commands the Chinese 15th Army', CN, 'user'),
  },
});
