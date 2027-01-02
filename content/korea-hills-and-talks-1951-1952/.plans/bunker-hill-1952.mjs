// Writes the three phase pages of the battle of Bunker Hill, 11 to 17 August 1952: page.yaml and markers.yaml. Change
// them here and run it again: `node content/korea-hills-and-talks-1951-1952/.plans/bunker-hill-1952.mjs` from the
// repo root. The titles and dates are read from .plan/050-war-for-outposts/pages.yaml, the page texts stand beside.
//
// The plan is .plan/050-war-for-outposts/battles/bunker-hill-1952.yaml. The place of the field is a reconstruction:
// the crest stands on the battle card, and the rest is set from it by the distances and bearings of 050.21, 050.22,
// 050.30 and 050.34 to 050.37, near the points of rough-zones.yaml.
//
// Frame: origin at the crest of Bunker Hill, u northeast along the crest and the main line (bearing 55), w southeast
// towards the marines. The marines face northwest (face 270), the Chinese southeast (face 90).
//   the main line   640 m behind the crest, 190 m behind Hill 124, 400 m behind Siberia, 230 m behind Stromboli
//   Siberia         east of the crest; Hill 120 to its north, Hill 110 to its northeast, Hill 56A to its east
//   Stromboli       some 4,100 m northeast of the crest, with Hill 104 some 800 m to its north; its label would hide the
//                   Chinese block between them, so it has none, nor has Siberia in the second phase
// A label of a hill that troops hold stands on its slope beside the block, never off the hill.
// Places no source gives: where the garrison of Bunker Hill goes, the side the attack in the storm comes from, the
// place on the main line of the tank with the searchlight and of the companies that leave the hill. The widths of the
// blocks are chosen to read on the map.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/050-war-for-outposts';
const entries = yaml.load(fs.readFileSync(path.join(STORY, '.plan/050-war-for-outposts/pages.yaml'), 'utf8'), { schema: yaml.JSON_SCHEMA });

const f = frame([126.738, 37.967], 55), P = f.p, US = f.face(270), CN = f.face(90);

const unit = (side, type, u, w, width, depth, facing, id, name) => ({ side, type, at: P(u, w), width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const clash = (u, w, size) => ({ at: P(u, w), size });
const mark = (u, w, label, note, color, icon = 'mountain') => ({ lnglat: P(u, w), icon, ...(color ? { color } : {}), label, ...(note ? { note } : {}) });

// --- the ground, the same on every phase ---
const works = [{ side: 'usa', style: 'trench', width: 40, id: 'main-line', name: 'Main line of the US 1st Marines',
  path: f.path([[-1600, 760], [-1050, 700], [-700, 590], [-300, 640], [250, 640], [783, 820], [1175, 950], [1565, 900],
    [2291, 250], [2952, -235], [3949, -282], [4946, -329]]) }];

const hill124 = unit('usa', 'infantry', -700, 390, 160, 90, US, 'hill-124-platoon', 'A platoon of marines on Hill 124');
const siberia = unit('china', 'infantry', 783, 380, 200, 90, CN, 'siberia-garrison', 'Chinese on Siberia, Hill 58A');
const hill120 = unit('china', 'infantry', 1155, -167, 200, 90, CN, 'hill-120-outpost', 'Chinese outpost on Hill 120');

const SOURCES = {
  meid: 'Pat Meid and James M. Yingling, U.S. Marine Operations in Korea, vol. 5: Operations in West Korea, ch. III',
  nalty: 'Bernard C. Nalty, Stalemate: U.S. Marines from Bunker Hill to the Hook',
  hermes: 'Walter G. Hermes, Truce Tent and Fighting Front, US Army official history, ch. XIII',
};
const q = s => JSON.stringify(s);
function page(number, id) {
  const e = entries.find(x => x.id === id), dir = `${SECTION}/${number}-${id}`;
  fs.mkdirSync(path.join(STORY, dir), { recursive: true });
  fs.writeFileSync(path.join(STORY, dir, 'page.yaml'), [
    '# Written by content/korea-hills-and-talks-1951-1952/.plans/bunker-hill-1952.mjs. Change it there and run it again.',
    `title: ${q(e.title)}`, `date: ${q(e.date)}`, `when: { from: ${e.when}, to: ${e.until} }`, 'zones: []', 'routes: []',
    'sources:', ...Object.values(SOURCES).map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  return dir;
}

// --- 1. the night climb: the feint at Siberia, B Company takes the hill, the Chinese come back to its far slope ---
writePlan(page('040', 'bunker-hill-the-night-climb'), {
  bbox: f.box([[-950, -650], [1750, 1150]], 0),
  emblem: {
    works,
    units: [
      hill124, siberia, hill120,
      unit('china', 'infantry', 1578, 275, 200, 90, CN, 'hill-110-outpost', 'Chinese outpost on Hill 110'),
      unit('usa', 'infantry', 105, 130, 170, 90, US, 'b-company', 'B Company, US 1st Marines: takes the hill in the night, then falls back to the near slope'),
      unit('usa', 'infantry', -95, 130, 170, 90, US, 'i-company', 'I Company, US 1st Marines, sent up on the afternoon of 12 August'),
      unit('usa', 'armour', 1600, 760, 200, 100, US, 'feint-tanks', 'Eight tanks, four with searchlights and four with flamethrowers'),
      unit('usa', 'infantry', 1175, 1070, 160, 90, US, 'feint-platoon', 'Marines of D Company, back on the main line by midnight'),
      unit('china', 'infantry', 0, -140, 320, 100, CN, 'attack-of-12-august', 'More than 350 Chinese, on the far slope from the evening of 12 August'),
      unit('china', 'infantry', 360, -470, 170, 90, CN, 'bunker-hill-garrison', 'Chinese garrison of Bunker Hill, driven off in the night'),
    ],
    arrows: [
      arrow('usa', [[1490, 800], [1180, 870], [950, 700], [840, 470]], 45, 'feint-tanks', 'The tanks attack Siberia, to draw the eyes of the Chinese away'),
      arrow('usa', [[1175, 1010], [1175, 641], [1040, 480], [905, 400]], 45, 'feint-platoon', 'Marines of D Company come over Hill 56A and take Siberia'),
      arrow('usa', [[290, 760], [280, 400], [250, 130], [185, -10]], 45, 'b-company', 'B Company climbs Bunker Hill in the dark'),
      arrow('usa', [[-480, 790], [-360, 420], [-280, 250], [-190, 155]], 45, 'i-company', 'I Company comes up from the main line'),
      arrow('china', [[210, -110], [290, -250], [340, -405]], 45, 'bunker-hill-garrison', 'The Chinese garrison is driven off the hill', 'dashed'),
      arrow('china', [[-690, -460], [-420, -330], [-180, -165]], 55, 'attack-of-12-august', 'More than 350 Chinese attack from Hill 123'),
    ],
    clashes: [clash(0, -10, 110), clash(783, 470, 100)],
  },
  markers: {
    'bunker-hill-the-night-climb-bunker-hill': mark(60, 330, 'Bunker Hill', 'Each side holds one slope', null, 'swords'),
    'bunker-hill-the-night-climb-siberia': mark(640, 480, 'Siberia', 'Taken, then left again', 'china'),
    'bunker-hill-the-night-climb-hill-56a': mark(1230, 620, 'Hill 56A', null, 'usa'),
    'bunker-hill-the-night-climb-hill-123': mark(-760, -500, 'Hill 123', 'The Chinese attack from here', 'china'),
    'bunker-hill-the-night-climb-hill-124': mark(-840, 400, 'Hill 124', 'Links Bunker Hill to the main line', 'usa'),
  },
});

// --- 2. Stromboli: the attack on the outpost, the four hours on Bunker Hill, H Company takes over ---
writePlan(page('050', 'bunker-hill-the-attack-on-stromboli'), {
  bbox: f.box([[-800, 480], [-560, -600], [4270, -1080], [4650, -400], [3950, 100], [300, 950], [-1000, 940]], 0),
  emblem: {
    works,
    units: [
      ...[hill124, siberia, hill120].map(u => ({ ...u, depth: 130 })),
      unit('usa', 'infantry', 0, -30, 340, 130, US, 'h-company-7th-marines', 'H Company, US 7th Marines, on Bunker Hill from before noon on 13 August'),
      unit('usa', 'infantry', -900, 860, 190, 130, US, 'b-company', 'B Company, US 1st Marines: on the near slope in the night of 12 August, relieved before noon on 13 August'),
      unit('usa', 'infantry', -530, 860, 190, 130, US, 'i-company', 'I Company, US 1st Marines: on the near slope in the night of 12 August, relieved before noon on 13 August'),
      unit('china', 'infantry', -80, -500, 420, 130, CN, 'night-attack-of-13-august', 'About a reinforced Chinese battalion, thrown back after nearly four hours'),
      unit('china', 'infantry', 1480, 190, 230, 130, CN, 'evening-attack-of-13-august', 'A reinforced Chinese company, which attacks at 21:00'),
      unit('usa', 'infantry', 4060, -560, 190, 130, US, 'stromboli-outpost', 'Marine outpost on Stromboli, Hill 48A, surrounded in the night'),
      unit('usa', 'infantry', 4370, -500, 190, 130, US, 'stromboli-relief', 'The platoon that breaks through to Stromboli before dawn'),
      unit('china', 'infantry', 4270, -960, 240, 130, CN, 'stromboli-attack', 'Chinese infantry, which withdraws to the north, where the Chinese hold Hill 104'),
    ],
    arrows: [
      arrow('china', [[4230, -880], [4170, -760], [4090, -655]], 55, 'stromboli-attack', 'The Chinese attack Stromboli'),
      arrow('china', [[4360, -880], [4570, -670], [4560, -360]], 55, 'stromboli-attack', 'The Chinese attack the main line behind Stromboli'),
      arrow('china', [[3870, -650], [3930, -850], [4110, -980]], 55, 'stromboli-attack', 'The Chinese withdraw to the north', 'dashed'),
      arrow('usa', [[4180, 60], [4290, -170], [4350, -415]], 55, 'stromboli-relief', 'A platoon breaks through to the outpost'),
      arrow('china', [[-60, -420], [-40, -260], [-10, -80]], 70, 'night-attack-of-13-august', 'The Chinese attack in front'),
      arrow('china', [[-300, -440], [-450, -110], [-380, 130], [-205, 90]], 60, 'night-attack-of-13-august', 'The Chinese come at the hill from the rear'),
      arrow('china', [[1370, 230], [1100, 420], [900, 560], [600, 420], [205, -45]], 60, 'evening-attack-of-13-august', 'A Chinese company comes by the draw east of Siberia, 21:00 on 13 August'),
      arrow('usa', [[600, 900], [460, 520], [215, 90]], 55, 'h-company-7th-marines', 'H Company goes up to take over the hill'),
      arrow('usa', [[-60, 60], [-330, 430], [-840, 785]], 55, 'b-company', 'B Company is relieved and leaves the hill', 'dashed'),
      arrow('usa', [[40, 60], [-130, 420], [-490, 785]], 55, 'i-company', 'I Company is relieved and leaves the hill', 'dashed'),
    ],
  },
  markers: {
    'bunker-hill-the-attack-on-stromboli-bunker-hill': mark(110, 380, 'Bunker Hill', 'All of it marine by noon', 'usa'),
    'bunker-hill-the-attack-on-stromboli-stromboli': mark(3730, -500, 'Stromboli', 'The marines hold it, surrounded', 'usa', 'shield'),
  },
});

// --- 3. the searchlight: the attacks of 15 and 16 August, and the companies that follow each other on the hill ---
writePlan(page('060', 'bunker-hill-the-searchlight'), {
  bbox: f.box([[-900, -700], [1300, 950]], 0),
  emblem: {
    works,
    units: [
      hill124, siberia, hill120,
      unit('usa', 'infantry', 0, 0, 320, 90, US, 'c-company', 'C Company, US 1st Marines, on the hill from early on 17 August'),
      unit('usa', 'infantry', -470, 730, 190, 90, US, 'b-company', 'B Company, US 1st Marines: holds the hill from 15 August, and is relieved on 17 August'),
      unit('usa', 'infantry', 150, 760, 190, 90, US, 'h-company-7th-marines', 'H Company, US 7th Marines: holds the hill until about 04:00 on 15 August'),
      unit('usa', 'armour', 530, 830, 120, 90, US, 'main-line-tank', 'A tank with a searchlight, on the main line'),
      unit('china', 'infantry', 560, 90, 220, 90, CN, 'night-attack-of-15-august', 'Chinese infantry massed in the draw, after 01:18 on 15 August'),
      unit('china', 'infantry', 10, -330, 180, 90, CN, 'storm-attack-of-15-august', 'A Chinese company, which attacks in a thunderstorm at 16:40 on 15 August'),
      unit('china', 'infantry', -560, -430, 300, 110, CN, 'attack-of-16-august', 'A Chinese battalion, which attacks at 00:40 on 16 August'),
    ],
    arrows: [
      arrow('usa', [[530, 760], [545, 450], [555, 165]], 60, 'main-line-tank', 'The searchlight finds the Chinese, and shells scatter them', 'fire'),
      arrow('china', [[440, 80], [320, 50], [185, 15]], 45, 'night-attack-of-15-august', 'The Chinese come on again until about 04:00'),
      arrow('china', [[10, -275], [10, -170], [10, -65]], 45, 'storm-attack-of-15-august', 'A Chinese company attacks in the thunderstorm'),
      arrow('china', [[-460, -350], [-320, -210], [-150, -60]], 50, 'attack-of-16-august', 'The battalion comes from the west'),
      arrow('china', [[420, -560], [290, -310], [130, -65]], 50, 'attack-of-16-august', 'The battalion comes from the north'),
      arrow('usa', [[-130, 70], [-330, 400], [-455, 660]], 45, 'b-company', 'B Company goes back to the main line, 17 August', 'dashed'),
      arrow('usa', [[120, 70], [170, 380], [155, 700]], 45, 'h-company-7th-marines', 'H Company goes back to the main line, 15 August', 'dashed'),
    ],
  },
  markers: {
    'bunker-hill-the-searchlight-bunker-hill': mark(-25, 270, 'Bunker Hill', 'The marines keep it', 'usa'),
    'bunker-hill-the-searchlight-tank': mark(745, 965, 'The searchlight', 'A tank on the main line', 'usa', 'target'),
  },
});
