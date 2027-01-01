// Writes the two phase pages of the battle east of the Chosin Reservoir, 27 November to 1 December 1950: page.yaml,
// markers.yaml. Change them here and run it again from the repo root:
//   node content/korea-chosin-and-the-chinese/.plans/east-of-chosin-1950.mjs
//
// The plan is .plan/030-the-great-attack/battles/east-of-chosin-1950.yaml. Every unit stands where the plan puts it
// when its phase opens, under the plan's id, and the arrows give the moves of the phase. A unit that comes during a
// phase stands where it comes to: the force on Hill 1221 and the roadblock at the inlet in the first, the 81st
// Division and the force in Hudong-ni in the second.
//
// Places: the reservoir is the plan's ground file. The road is the road of today as .plans/pages030.mjs has it, and
// the camps, Hudong-ni and the head of the inlet stand where that file puts them: the northern camp lies round its
// P.faith, 127.256, 40.525, south of the lake's northern arm, and the drawn road ends just north of it. Hill 1221 is the one of
// .plans/zones.mjs: half a mile west of the hairpin turn of the road, as Mossman has it.
//
// Reconstructions, which no text speaks of:
// - how near the three Chinese forces stand to the camps at 22:00 on 27 November, and the way the force on Hill 1221
//   came; where in the eastern hills the 81st Division came up;
// - the guns in the rear pulling in to the infantry on the morning of 28 November;
// - the exact places of the tanks and of the Chinese in and around Hudong-ni, which stand side by side round the
//   village's marker, and every block's width.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/030-the-great-attack';
const GROUND = path.join(STORY, '.plan/030-the-great-attack/battles/east-of-chosin-1950-ground.geojson');
const US = 'usa', CN = 'china';

const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, ...(note ? { note } : {}) });

const water = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features
  .map(f => ({ area: f.geometry.coordinates[0], id: 'reservoir', name: 'The Chosin Reservoir, frozen' }));
// one piece of road ends at each sharp turn and the next begins there: a single path fills the turn in
const works = [
  [[127.249, 40.384], [127.263, 40.398], [127.261, 40.406], [127.266, 40.416], [127.278, 40.419], [127.28, 40.43]],
  [[127.28, 40.43], [127.274, 40.433], [127.268, 40.444]],
  [[127.268, 40.444], [127.281, 40.452]],
  [[127.281, 40.452], [127.271, 40.455], [127.265, 40.467], [127.268, 40.475], [127.284, 40.483], [127.286, 40.489]],
  [[127.286, 40.489], [127.282, 40.486], [127.268, 40.479]],
  [[127.268, 40.479], [127.261, 40.482], [127.261, 40.496], [127.267, 40.504]],
  [[127.267, 40.504], [127.26, 40.505], [127.256, 40.525], [127.252, 40.533], [127.247, 40.537]],
].map(path => ({ side: 'neutral', path, width: 90, id: 'road', name: 'The road from Hagaru-ri along the east side of the reservoir' }));

const HUDONG = [127.28, 40.43], HILL = [127.268, 40.449], HAGARU = [127.249, 40.384], INLET = [127.259, 40.4765];

const SOURCES = {
  mossman5: 'Billy C. Mossman, Ebb and Flow, November 1950 – July 1951 (US Army Center of Military History, 1990), ch. V.',
  mossman: 'Billy C. Mossman, Ebb and Flow, November 1950 – July 1951 (US Army Center of Military History, 1990), the parts on Task Force Faith.',
  berquist: 'Paul T. Berquist, Organizational Leadership in Crisis: The 31st Regimental Combat Team at Chosin Reservoir, thesis (US Army Command and General Staff College, 2007), ch. 4.',
  gugeler: 'Russell A. Gugeler, Combat Actions in Korea (US Army Center of Military History), ch. 6.',
  coombs: 'Robert M. Coombs, Changjin (Chosin) Reservoir, Korea 1950: A Case Study of United States Army Tactics and Doctrine, thesis (US Army Command and General Staff College, 1975), ch. III.',
  stewart: 'Richard W. Stewart, The Korean War: The Chinese Intervention (US Army Center of Military History).',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-chosin-and-the-chinese/.plans/east-of-chosin-1950.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`),
    'map_sources:', '  - text: "Reservoir, road and places: © OpenStreetMap contributors, ODbL"',
    '    url: https://www.openstreetmap.org/copyright', '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the night: 22:00 on 27 November, with the moves to the morning of the 28th ---
const P1 = 'the-night-east-of-the-reservoir';
writePlan(page(`110-${P1}`, 'The Night East of the Reservoir', '27 – 28 November 1950', '{ from: 1950-11-27, to: 1950-11-28 }', ['mossman5', 'berquist', 'gugeler', 'coombs']), {
  bbox: [127.215, 40.419, 127.335, 40.546],
  emblem: {
    water, works,
    units: [
      unit(US, 'infantry', [127.249, 40.5235], 750, 450, 0, 'company-a', "Company A of Faith's American battalion, west of the road"),
      unit(US, 'infantry', [127.2625, 40.5235], 750, 450, 40, 'company-c', "Company C of Faith's American battalion, east of the road: loses the knob beside it"),
      unit(US, 'infantry', [127.267, 40.515], 750, 450, 90, 'company-b', "Company B of Faith's American battalion, on the right of the camp"),
      unit(US, 'infantry', [127.2905, 40.4785], 900, 450, 90, 'third-battalion', '3rd Battalion, US 31st Infantry, under William Reilly: pushed back on the guns'),
      unit(US, 'artillery', [127.28, 40.4765], 500, 450, 90, 'forward-battery', 'American guns behind the infantry, under Raymond Embree: overrun, and recovered at dawn'),
      unit(US, 'artillery', [127.2765, 40.4683], 600, 450, 45, 'rear-guns', 'American guns and anti-aircraft guns, under Raymond Embree'),
      unit(US, 'armour', [127.2905, 40.4295], 600, 450, 0, 'tank-company', 'The US 31st Tank Company, at Hudong-ni'),
      unit(CN, 'infantry', [127.2505, 40.5395], 1100, 450, 185, 'lake-road-force', 'Chinese 80th Division, the part on the lake road'),
      unit(CN, 'infantry', [127.2905, 40.5247], 1300, 450, 250, 'eastern-force', 'Chinese 80th Division, the part against the northern camp from the east'),
      unit(CN, 'infantry', [127.315, 40.482], 1300, 450, 260, 'inlet-force', 'Chinese 80th Division, the part against the camp at the inlet'),
      unit(CN, 'infantry', [127.2875, 40.4915], 700, 450, 320, 'inlet-roadblock', 'Chinese roadblock at the head of the inlet, between the two camps'),
      unit(CN, 'infantry', [127.2785, 40.4505], 700, 450, 180, 'hill-1221-force', 'Chinese infantry on Hill 1221 and the road below it'),
    ],
    arrows: [
      arrow(CN, [[127.2525, 40.5365], [127.2535, 40.532], [127.2515, 40.5268]], 150, 'lake-road-force', 'The Chinese attack Company A from the north, soon after midnight'),
      arrow(CN, [[127.284, 40.5229], [127.277, 40.5209], [127.27, 40.5197]], 150, 'eastern-force', 'The Chinese attack from the east between two companies, and take a knob of high ground'),
      arrow(CN, [[127.311, 40.4795], [127.302, 40.4755], [127.293, 40.4735], [127.285, 40.476]], 150, 'inlet-force', 'The Chinese break into the camp at the inlet about 01:00'),
      arrow(CN, [[127.306, 40.452], [127.295, 40.4525], [127.2845, 40.4515]], 130, 'hill-1221-force', 'Chinese infantry takes the empty Hill 1221 in the night'),
      arrow(US, [[127.279, 40.4708], [127.281, 40.4742]], 90, 'rear-guns', 'The guns in the rear pull in to the infantry in the morning'),
    ],
    clashes: [{ at: [127.251, 40.5272], size: 420 }, { at: [127.2715, 40.5199], size: 420 }, { at: [127.2855, 40.4775], size: 420 }],
  },
  markers: {
    [`${P1}-faith`]: mark([127.2505, 40.5115], 'Don Faith', 'Commands the northern camp', US),
    [`${P1}-reilly-embree`]: mark([127.3115, 40.472], 'Reilly and Embree', 'Command at the inlet', US),
    [`${P1}-inlet`]: mark(INLET, 'Pungnyuri inlet', 'Frozen over', US, 'snowflake'),
    [`${P1}-hill-1221`]: mark(HILL, 'Hill 1221', 'Empty, then taken in the night', CN, 'mountain'),
    [`${P1}-hudong-ni`]: mark(HUDONG, 'Hudong-ni', 'The tanks and the rear headquarters', US, 'map-pin'),
  },
});

// --- 2. the road back: the morning of 28 November, with the moves of four days ---
const P2 = 'the-road-back-to-hagaru-ri';
writePlan(page(`120-${P2}`, 'The Road Back to Hagaru-ri', '28 November – 1 December 1950', '{ from: 1950-11-28, to: 1950-12-01 }', ['mossman', 'berquist', 'gugeler', 'stewart']), {
  bbox: [127.215, 40.381, 127.335, 40.543],
  emblem: {
    water, works,
    units: [
      unit(US, 'infantry', [127.258, 40.521], 1200, 540, 30, 'faiths-battalion', '1st Battalion, US 32nd Infantry, under Don Faith: 1,053 men at the start'),
      unit(US, 'infantry', [127.2915, 40.4785], 900, 540, 90, 'third-battalion', '3rd Battalion, US 31st Infantry, at the inlet'),
      unit(US, 'artillery', [127.2815, 40.4768], 540, 540, 90, 'forward-battery', 'American guns at the inlet: destroyed by their crews on 1 December'),
      unit(US, 'artillery', [127.2775, 40.47], 600, 540, 90, 'rear-guns', 'American guns and anti-aircraft guns at the inlet: howitzers destroyed by their crews on 1 December'),
      unit(US, 'armour', [127.2905, 40.4295], 600, 540, 0, 'tank-company', 'The US 31st Tank Company, with Henry Hodes on 28 November: at Hudong-ni until 30 November'),
      unit(CN, 'infantry', [127.2505, 40.5385], 1100, 540, 185, 'lake-road-force', 'Chinese 80th Division, the part on the lake road'),
      unit(CN, 'infantry', [127.2755, 40.5235], 1100, 540, 250, 'eastern-force', 'Chinese 80th Division, the part on the knob east of the northern camp'),
      unit(CN, 'infantry', [127.315, 40.4815], 1100, 540, 265, 'inlet-force', 'Chinese 80th Division, the part against the camp at the inlet'),
      unit(CN, 'infantry', [127.2875, 40.4915], 700, 540, 320, 'inlet-roadblock', 'Chinese roadblock at the head of the inlet, broken on 29 November'),
      unit(CN, 'infantry', [127.312, 40.4675], 1100, 540, 285, 'late-regiments', 'Main force of the Chinese 81st Division, come up by 30 November'),
      unit(CN, 'infantry', [127.2785, 40.4505], 700, 540, 180, 'hill-1221-force', 'Chinese infantry on Hill 1221 and the road below it'),
      unit(CN, 'infantry', [127.2895, 40.4378], 600, 540, 240, 'hudong-ni-force', 'Chinese infantry in Hudong-ni, 1 December'),
    ],
    arrows: [
      arrow(US, [[127.287, 40.4315], [127.282, 40.4355], [127.279, 40.4405], [127.2785, 40.4465]], 140, 'tank-company', 'The tanks attack on 28 and 29 November, and are stopped at Hill 1221'),
      arrow(US, [[127.287, 40.426], [127.2785, 40.4185], [127.267, 40.414], [127.262, 40.406], [127.262, 40.398], [127.2555, 40.3915]], 130, 'tank-company', 'The tanks are called back to Hagaru-ri on the afternoon of 30 November', 'dashed'),
      arrow(CN, [[127.2525, 40.5355], [127.2545, 40.5305], [127.2565, 40.5255]], 130, 'lake-road-force', 'The Chinese attack again in the night of 28 November'),
      arrow(CN, [[127.3105, 40.481], [127.304, 40.48], [127.2962, 40.479]], 130, 'inlet-force', 'The Chinese attack again in the night of 28 November'),
      arrow(CN, [[127.308, 40.469], [127.299, 40.4715], [127.292, 40.475]], 130, 'late-regiments', 'Fresh Chinese troops join the attack in the night of 30 November'),
      arrow(US, [[127.2585, 40.5165], [127.259, 40.508], [127.262, 40.4985], [127.261, 40.487], [127.2685, 40.4815], [127.2775, 40.4788]], 150, 'faiths-battalion', "Faith's battalion marches south on 29 November, and goes over the ice to the inlet camp"),
      arrow(US, [[127.263, 40.4915], [127.271, 40.4965], [127.2825, 40.4935]], 110, 'faiths-battalion', 'Two companies go round through the hills and break the roadblock'),
      arrow(US, [[127.2725, 40.473], [127.2655, 40.4675], [127.2675, 40.459], [127.2755, 40.4535]], 150, 'faiths-battalion', 'The column goes south on 1 December: Faith in front, the 3rd Battalion at the rear'),
      arrow(US, [[127.274, 40.4475], [127.2695, 40.443], [127.273, 40.4345], [127.279, 40.433]], 150, 'faiths-battalion', 'The column goes on in the dark to Hudong-ni, and is wrecked there'),
      arrow(US, [[127.264, 40.4415], [127.251, 40.435], [127.2505, 40.42], [127.2535, 40.408], [127.2515, 40.398], [127.2492, 40.388]], 130, 'faiths-battalion', 'Survivors go over the frozen reservoir to Hagaru-ri', 'dashed'),
    ],
    clashes: [{ at: [127.2835, 40.4905], size: 480 }, { at: [127.2735, 40.4555], size: 420 }, { at: [127.2815, 40.4345], size: 420 }],
  },
  markers: {
    [`${P2}-maclean-faith`]: mark([127.242, 40.512], 'MacLean and Faith', null, US),
    [`${P2}-inlet`]: mark(INLET, 'Pungnyuri inlet', null, US, 'snowflake'),
    [`${P2}-hill-1221`]: mark(HILL, 'Hill 1221', null, CN, 'mountain'),
    [`${P2}-hudong-ni`]: mark(HUDONG, 'Hudong-ni', 'The column ends here', CN, 'map-pin'),
    [`${P2}-hagaru-ri`]: mark(HAGARU, 'Hagaru-ri', "The marines' base", US, 'package'),
  },
});
