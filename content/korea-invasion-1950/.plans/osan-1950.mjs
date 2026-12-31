// Writes the three phase pages of the battle of Osan, 5 July 1950: page.yaml and markers.yaml. Change them here and
// run it again: `node content/korea-invasion-1950/.plans/osan-1950.mjs` from the repo root.
//
// The plan is .plan/030-the-first-americans/battles/osan-1950.yaml. The claims give distances and no coordinates but
// those of the ridge, so these are reconstructions:
//   - the course of the road and of the railway: the road through the saddle and Osan, crossing the railway a little
//     over a mile north of the ridge, and the railway almost a mile east of the road at the ridge;
//   - the exact places of the knob, the high hill, the guns and the mortars, laid out from the distances;
//   - the ways of the two northern wings, and where they stand round the ridge;
//   - where the American companies stand on their way out, on the last phase.
// The widths of all units are unknown and chosen to read on the map; no text gives them.
//
// Frame: origin at the saddle where the road crosses the ridge, u due east along the American line, w due south
// towards Osan. The Americans face north, the northern army south.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/030-the-first-americans';
const N = 'north-korea', A = 'usa';
const f = frame([127.053, 37.185], 90), P = f.p;

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });

// --- the ground, the same on every phase ---
const works = [
  { side: 'neutral', path: f.path([[-3300, -6100], [-2100, -3700], [-1500, -2500], [-1060, -1555], [-450, -700], [0, 0], [250, 900], [480, 1830], [800, 3000], [1080, 4000], [1150, 4500], [1180, 5300], [1200, 8000]]), width: 45, id: 'road', name: 'The main road from Suwon to Osan' },
  { side: 'neutral', path: f.path([[-3700, -6100], [-2500, -3700], [-1850, -2650], [-1200, -1850], [-100, -1300], [900, -750], [1420, -50], [1480, 700], [1450, 1800], [1420, 3200], [1400, 4300], [1500, 5300], [1600, 8000]]), width: 22, id: 'railway', name: 'The railway' },
];

// The units that stand still from phase to phase.
const bCompany = unit(A, 'infantry', 370, 0, 480, 180, 0, 'b-company', 'The rest of B Company, east of the road');
const cCompany = unit(A, 'infantry', 980, 0, 480, 180, 0, 'c-company', 'Two platoons of C Company, as far as the railway');
const cFlank = unit(A, 'infantry', 1270, 430, 420, 180, 90, 'c-company-flank', 'The third platoon of C Company, bent back along the railway');
const mortars = unit(A, 'artillery', 510, 400, 240, 180, 0, 'mortars', 'The American mortars, behind the ridge');
const battery = unit(A, 'artillery', 190, 1830, 400, 200, 0, 'battery', 'Four howitzers under Miller O. Perry', { count: 4 });
const column = unit(N, 'infantry', -990, -1470, 260, 1000, 150, 'main-column', 'The 16th and 18th Regiments of the 4th Division under Lee Kwon-mu, in lorries and on foot, halted on the road');

const SOURCES = {
  appleman: 'Appleman, South to the Naktong, North to the Yalu, chapter 6, "American Ground Forces Enter the Battle", https://www.koreanwaronline.com/history/Appleman/Chapter6.htm',
  garrett: 'Garrett, Task Force Smith: The Lesson Never Learned, School of Advanced Military Studies, https://archive.org/download/DTIC_ADA381834/DTIC_ADA381834_djvu.txt',
  korean: 'South Korean Institute for Military History, 6·25 War History, volume 3 (2006), chapter 5, https://web.archive.org/web/20240625120328/https://www.imhc.mil.kr/user/imhc/upload/pblictn/PBLICTNEBOOK_201401080329167360.pdf',
  wiersema: 'Wiersema, No More Bad Force Myths: A Tactical Study of Regimental Combat in Korea, School of Advanced Military Studies, https://archive.org/download/DTIC_ADA340611/DTIC_ADA340611_djvu.txt',
  longabaugh: 'Longabaugh, Task Force Smith and the 24th Infantry Division in Korea, July 1950, School of Advanced Military Studies, https://archive.org/download/DTIC_ADA612249/DTIC_ADA612249_djvu.txt',
  north: 'Research Institute of History, Academy of Sciences of the DPRK, History of the Just Fatherland Liberation War of the Korean People (Pyongyang: Foreign Languages Publishing House, 1981), https://archive.org/download/HistoryOfTheJustFatherlandLiberationWarOfHteKoreanPeople/KoreanWar_djvu.txt',
};
const q = s => JSON.stringify(s);
function page(dir, title, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-invasion-1950/.plans/osan-1950.mjs. Change it there and run it again.',
    `title: ${q(title)}`, 'date: "5 July 1950"', 'when: 1950-07-05', 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the tanks: they drive through the infantry and past the guns ---
writePlan(page('020-osan-tanks', 'Tanks on the Road', ['appleman', 'garrett', 'korean']), {
  bbox: f.box([[-2300, -2500], [2300, 3200]], 0),
  emblem: {
    works,
    units: [
      unit(A, 'infantry', -290, 0, 300, 180, 0, 'b-company-west', 'One platoon of B Company, on the knob west of the road'),
      bCompany, cCompany, cFlank, mortars, battery,
      unit(A, 'artillery', 60, 920, 200, 180, 0, 'forward-gun', 'One howitzer with the only six shells made to pierce armour', { count: 1 }),
      unit(N, 'armour', 745, 2800, 260, 480, 165, 'tank-column', 'The northern tanks, 33 at the start, past the guns and on the way to Osan'),
    ],
    arrows: [
      arrow(A, [[-30, 1700], [-850, 900], [-1180, -200], [-1200, -1450]], 110, 'battery', 'The howitzers open fire at 8.16, at about 3.5 km', 'fire'),
      arrow(N, [[-1500, -2450], [-1060, -1555], [-450, -700], [0, 0], [250, 900], [480, 1830], [660, 2490]], 100, 'tank-column', 'The tanks keep to the road, through the infantry and past the guns'),
      arrow(A, [[70, 810], [40, 260]], 60, 'forward-gun', 'The forward gun fires at the tanks in the pass', 'fire'),
    ],
    clashes: [{ at: P(60, 190), size: 200 }, { at: P(440, 1560), size: 200 }],
  },
  markers: {
    'osan-tanks-smith': mark(860, 420, 'Smith', 'Leads the American infantry', A),
    'osan-tanks-perry': mark(-260, 1830, 'Perry', 'Leads the American guns', A),
    'osan-tanks-forward-gun': mark(-240, 920, 'Forward gun', 'Destroyed by the tanks', A, 'skull'),
  },
});

// --- 2. the second column: stopped on the road, its infantry goes round both sides ---
writePlan(page('030-osan-ridge-surrounded', 'Round the Ridge', ['appleman', 'korean']), {
  bbox: f.box([[-2300, -2300], [2500, 2200]], 0),
  emblem: {
    works,
    units: [
      unit(A, 'infantry', 240, 340, 260, 160, 270, 'b-company-west', 'The platoon of B Company from the knob, drawn back east of the road'),
      bCompany, cCompany, cFlank, mortars, battery, column,
      unit(N, 'armour', -170, -330, 200, 180, 150, 'three-tanks', 'Three northern tanks from the head of the column'),
      unit(N, 'infantry', -950, -30, 520, 200, 90, 'west-wing', 'Northern infantry on the high hill west of the road, part of about 1,000 men'),
      unit(N, 'infantry', 1800, 50, 700, 200, 270, 'east-wing', 'Northern infantry round the American right, part of about 1,000 men'),
    ],
    arrows: [
      arrow(A, [[330, -130], [0, -560], [-440, -890]], 70, 'mortars', 'Mortars and machine guns stop the column at about 11.45', 'fire'),
      arrow(N, [[-560, -800], [-290, -490]], 70, 'three-tanks', 'The three tanks come closer to the ridge'),
      arrow(N, [[-560, -1050], [350, -700], [1200, -650], [1720, -330]], 90, 'east-wing', 'Infantry climbs east of the road and goes round the American right'),
      arrow(N, [[-1180, -1000], [-1450, -650], [-1080, -270]], 90, 'west-wing', 'Infantry goes round west of the road'),
      arrow(A, [[-290, 0], [-160, 260], [130, 340]], 60, 'b-company-west', 'The platoon on the knob is drawn back at about 12.30', 'dashed'),
    ],
    clashes: [{ at: P(-590, -910), size: 200 }],
  },
  markers: {
    'osan-ridge-surrounded-smith': mark(860, 420, 'Smith', 'Leads the American infantry', A),
    'osan-ridge-surrounded-perry': mark(-260, 1830, 'Perry', 'Cut off from the ridge', A),
    'osan-ridge-surrounded-lee-kwon-mu': mark(-1750, -1900, 'Lee Kwon-mu', 'Leads the 4th Division', N),
  },
});

// --- 3. the withdrawal: company by company along the railway, and by lorry to the east ---
writePlan(page('040-osan-withdrawal', 'Off the Ridge', ['appleman', 'garrett', 'korean', 'wiersema', 'longabaugh', 'north']), {
  bbox: f.box([[-2300, -2200], [3700, 5900]], 0),
  emblem: {
    works,
    units: [
      unit(A, 'infantry', 1000, 1200, 400, 200, 180, 'b-company', 'B Company, the last to leave'),
      unit(A, 'infantry', 1000, 1650, 300, 200, 180, 'b-company-west', 'The platoon of B Company from the knob'),
      unit(A, 'infantry', 1000, 2350, 300, 200, 180, 'c-company-flank', 'The third platoon of C Company'),
      unit(A, 'infantry', 1030, 2800, 400, 200, 180, 'c-company', 'C Company, the first to leave'),
      battery, column,
      unit(N, 'infantry', 850, 0, 900, 200, 180, 'east-wing', 'Northern infantry on the empty ridge'),
      unit(N, 'infantry', -320, 0, 480, 200, 180, 'west-wing', 'Northern infantry on the ridge west of the road'),
      unit(N, 'armour', 1180, 5400, 260, 220, 0, 'tank-column', 'Three northern tanks, halted at the southern edge of Osan'),
    ],
    arrows: [
      arrow(A, [[1050, 170], [1290, 600], [1320, 1600], [1310, 2400], [1240, 2700]], 80, 'c-company', 'C Company leaves first, along the railway', 'dashed'),
      arrow(A, [[450, 170], [850, 500], [1000, 1040]], 80, 'b-company', 'B Company leaves last', 'dashed'),
      arrow(A, [[270, 2000], [780, 3000], [1040, 4000], [1165, 5230]], 80, 'battery', 'The gunners leave with Smith and Perry and meet three tanks', 'dashed'),
      arrow(A, [[1130, 3950], [1900, 3750], [2700, 4050], [3500, 4700]], 80, 'battery', 'They turn back and drive east to Anseong with about 100 of the infantry', 'dashed'),
      arrow(N, [[1950, 300], [1800, -200], [1370, -30]], 80, 'east-wing', 'Northern infantry takes the empty ridge'),
      arrow(N, [[-1150, -100], [-900, -130], [-620, -20]], 80, 'west-wing', 'Northern infantry comes onto the ridge'),
    ],
  },
  show: ['osan'],
  markers: {
    'osan-withdrawal-perry': mark(-300, 1830, 'Smith and Perry', 'Leave with the gunners', A),
  },
});

console.log('osan-1950: wrote 3 phase pages');
