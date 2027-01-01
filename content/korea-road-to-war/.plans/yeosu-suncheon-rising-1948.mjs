// Writes the three phase pages of the Yeosu and Suncheon rising, 19-27 October 1948: page.yaml, markers.yaml. Change
// them here and run it again: `node content/korea-road-to-war/.plans/yeosu-suncheon-rising-1948.mjs` from the repo root.
//
// The plan is .plan/020-two-states/battles/yeosu-suncheon-rising-1948.yaml. The towns and villages stand where they are
// today, as the plan gives them, and never move for a block. The two streams come from the plan's ground file.
//
// Every width and depth is unknown and chosen to read at this scale, some 45 to 70 km across: the blocks are far larger
// than the men would stand, and no text gives a width. A block stands beside its town, so that the town's marker and its label show it;
// a marker has a note only where the note covers no block.
// Reconstructions of the plan, of which no text speaks: the main force's start from Suncheon on the second phase; the
// rebels of Ji Chang-su as the defenders of the port on 23 October; on the third phase the units that enter Boseong and
// Beolgyo, and the 12th Regiment's march to Gwangyang.
// Left out: the 3rd Regiment on the heights on 25 October, a reconstruction too. No source names the heights or the
// unit, and it goes back to the outskirts the same night, where its block stands. In a frame 70 km wide an arrow there
// and back would cover the ambush. That frame has to hold Boseong, where the plan puts the units from Gwangju, so
// Mipyeong-dong has no marker: it would cover the fight at Yeosu.
//
// The ships of the third phase are three large hulls, and their fire is a wide arrow that stops short of Yeosu's marker, so
// that both show on a phone, at about 195 m to a pixel.
//
// Frame: origin at Suncheon [127.485, 34.956], u due north and w due east. Points are written [east, north] in km.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/020-two-states';
const PLAN = path.join(STORY, '.plan/020-two-states/battles/yeosu-suncheon-rising-1948');

const f = frame([127.485, 34.956], 0);
const P = (e, n) => f.p(n * 1000, e * 1000);
const box = (w, s, e, n) => f.box([[s * 1000, w * 1000], [n * 1000, e * 1000]], 0);

const R = 'insurgents', G = 'south-korea';
const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(...at), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, id, name, style, width = 380) => ({ side, path: pts.map(p => P(...p)), width, id, name, ...(style ? { style } : {}) });
const clash = (e, n, size = 1100) => ({ at: P(e, n), size });
const mark = (at, icon, color, label, note, rank) => ({ lnglat: P(...at), icon, color, label, ...(note ? { note } : {}), ...(rank ? { rank } : {}) });

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(`${PLAN}-ground.geojson`, 'utf8')).features;
const course = kind => ground.find(g => g.properties.kind === kind).geometry.coordinates;
const water = [
  { path: course('river'), width: 160, id: 'suncheon-river', name: 'The river through Suncheon' },
  { path: course('stream'), width: 120, id: 'yeosu-stream', name: 'The stream through Yeosu' },
];

// The places, by the plan's coordinates.
const PLACES = {
  yeosu: ['Yeosu', [127.739, 34.738], 'anchor', 1],
  suncheon: ['Suncheon', [127.485, 34.956], 'house', 1],
  hakgu: ['Hakgu-ri', [127.438, 35.046], 'map-pin', 1],
  gwangyang: ['Gwangyang', [127.581, 34.973], 'house', 2],
  beolgyo: ['Beolgyo', [127.346, 34.842], 'house', 2],
  boseong: ['Boseong', [127.080, 34.769], 'house', 2],
};
const place = (page, key, color, note) => {
  const [label, lnglat, icon, rank] = PLACES[key];
  return { [`${page}-${key}`]: { lnglat, icon, color, label, ...(note ? { note } : {}), rank } };
};

const SOURCES = {
  lim: 'Lim Young-tae, article on the rising of Yeosu and Suncheon, Tongil News, 7 June 2016.',
  aks: 'Encyclopedia of Korean Culture (Academy of Korean Studies), article on the Yeosu and Suncheon 10·19 incident (2015).',
  nikh: 'National Institute of Korean History, article on the rising of Yeosu and Suncheon.',
  sawyer: 'Robert K. Sawyer, Military Advisors in Korea: KMAG in Peace and War (Center of Military History, 1985), ch. II.',
  park: "Soul Park and Seung Joon Paik, 'Command coordination and tactical effectiveness in counter-insurgency operations: lessons from the South Korean campaign'.",
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-road-to-war/.plans/yeosu-suncheon-rising-1948.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${q(when)}`, 'zones: []', 'routes: []', 'sources:',
    ...Object.values(SOURCES).map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// The units that stand still from the first phase to the second.
const fourth = unit(G, 'infantry', [-0.2, 11.2], 2800, 1300, 180, '4th-regiment-battalion', 'A battalion of the 4th Regiment under Major Park Gi-byeong, about 470 men');
const west = unit(R, 'infantry', [-15.4, -12.4], 2600, 1300, 270, 'west-group', 'Rebels who went west and hold Beolgyo and Boseong');
const east = unit(R, 'infantry', [12.1, 2.0], 2600, 1300, 90, 'east-group', 'Rebels who went east and hold Gwangyang');

// --- 1. the rising spreads: Yeosu, Suncheon and the towns beside it, and the halt at Hakgu-ri ---
{
  const id = 'the-rising-spreads';
  writePlan(page(`060-${id}`, 'The Rising Spreads', '19–21 October 1948', '1948-10-19'), {
    bbox: box(-19, -28.5, 27, 14.5),
    emblem: {
      water,
      units: [fourth, west, east,
        unit(R, 'infantry', [21.4, -21.2], 2600, 1300, 315, 'yeosu-rebels', 'Rebels who stay at Yeosu under Sergeant Ji Chang-su'),
        unit(R, 'infantry', [0.0, 7.4], 3000, 1300, 0, 'rebel-main-force', 'The main rebel force under Lieutenant Kim Ji-hoe, about 1,000 as it leaves Suncheon'),
        unit(R, 'infantry', [4.5, -1.3], 2400, 1300, 315, 'suncheon-companies', 'Two companies of the 14th Regiment under Lieutenant Hong Sun-seok, who join the rebels'),
        unit(R, 'infantry', [-4.4, 2.2], 2200, 1300, 120, 'company-gone-over', 'A company of the 4th Regiment, sent from Gwangju against the rebels, which goes over to them'),
        unit(G, 'infantry', [-4.1, -1.5], 2600, 1300, 110, 'suncheon-police', 'Police of Suncheon and the counties around, about 500, beaten on 20 October'),
      ],
      arrows: [
        arrow(R, [[19.5, -25], [21.3, -25.4], [22.9, -24.4]], 'march-into-yeosu', 'The rebels march from their camp into Yeosu in the night of 19 October'),
        arrow(R, [[19.8, -20.4], [17, -19.2], [12.3, -16], [8.2, -12.5], [6.2, -8.2], [3.6, -4.8], [1.2, -2.6]], 'to-suncheon', 'To Suncheon by train and by road, morning of 20 October'),
        arrow(G, [[-13.5, 6.6], [-9, 4.6], [-5.9, 3.1]], 'company-from-gwangju', 'A company of the 4th Regiment comes from Gwangju', null, 300),
        arrow(R, [[-5.4, -3.4], [-7.8, -5.4], [-10.6, -8.6], [-13.6, -11.4]], 'to-beolgyo', 'A group goes west to Beolgyo'),
        arrow(R, [[-16.4, -13.2], [-18.0, -13.9], [-19.8, -14.5]], 'to-boseong', 'On to Boseong'),
        arrow(R, [[1.4, 1.2], [4.2, 2.6], [7.4, 2.6]], 'to-gwangyang', 'A group goes east to Gwangyang'),
        arrow(R, [[-0.6, 1.4], [-0.4, 3.8], [-0.1, 6.4]], 'to-hakgu-ri', 'The main force goes north for the Jiri mountains'),
      ],
      clashes: [clash(-2.1, -0.6), clash(-0.1, 9.3)],
    },
    markers: {
      ...place(id, 'yeosu', R, 'Ji Chang-su stays with his rebels'),
      ...place(id, 'suncheon', R),
      ...place(id, 'hakgu', G),
      ...place(id, 'gwangyang', R),
      ...place(id, 'beolgyo', R, 'Held by rebels from 21 October'),
      [`${id}-kim-ji-hoe`]: mark([4.4, 7.8], 'user', R, 'Kim Ji-hoe'),
    },
  });
}

// --- 2. the fight for Suncheon: the push from Hakgu-ri, the armoured cars, and the first landing at Yeosu ---
{
  const id = 'suncheon-retaken';
  writePlan(page(`070-${id}`, 'The Fight for Suncheon', '22–23 October 1948', '1948-10-22'), {
    bbox: box(-16.5, -28.5, 31.5, 14.5),
    emblem: {
      water,
      units: [fourth, west, east,
        unit(G, 'infantry', [-3.0, 0.9], 3000, 1300, 110, '12th-regiment', 'Two battalions of the 12th Regiment'),
        unit(G, 'armour', [2.7, 1.3], 2200, 1200, 150, 'armoured-cars', 'Armoured cars at the head of the second attack'),
        unit(R, 'irregular', [4.4, -1.9], 2800, 1300, 320, 'suncheon-defenders', 'Those who fight on in Suncheon: a remnant of the regiment with armed townspeople and school pupils'),
        unit(R, 'infantry', [7.4, 7.2], 3000, 1300, 40, 'rebel-main-force', 'The main rebel force under Lieutenant Kim Ji-hoe, gone from Suncheon to the mountains'),
        unit(R, 'infantry', [20.9, -22.2], 2600, 1300, 100, 'yeosu-rebels', 'Rebels at Yeosu under Sergeant Ji Chang-su'),
        unit(G, 'infantry', [28.6, -22.6], 2600, 1300, 265, '5th-regiment-battalion', 'A battalion of the 5th Regiment under Kim Jong-won, come by ship from Busan'),
      ],
      arrows: [
        arrow(G, [[-2.4, 7.2], [-2.1, 5.2], [-1.2, 3.0], [-0.4, 1.4]], 'push-into-suncheon', 'The 12th Regiment pushes south from Hakgu-ri into Suncheon'),
        arrow(G, [[0.7, 1.2], [1.0, 4.4], [0.3, 9.0]], 'back-for-the-night', 'The troops fall back out of the town for the night', 'dashed', 300),
        arrow(G, [[2.3, 7.0], [2.8, 4.6], [2.9, 2.3]], 'armoured-cars-attack', 'The armoured cars lead the troops in again in the morning', null, 420),
        arrow(G, [[-7.0, 8.4], [-6.8, 5.2], [-4.4, 1.7]], '12th-regiment-again', 'The 12th Regiment comes in again behind the armoured cars'),
        arrow(R, [[4.5, 0.9], [5.6, 3.2], [6.7, 5.8]], 'main-force-leaves', 'The main rebel force leaves Suncheon for the mountains', 'dashed'),
        arrow(R, [[8.2, 8.2], [9.6, 10.2], [10.6, 12.8]], 'to-the-mountains', 'Towards the Baekun and Jiri mountains', 'dashed'),
        arrow(G, [[31.6, -28.6], [31.3, -25.4], [29.6, -23.0], [25.0, -23.4]], 'first-landing', 'The battalion tries to land at Yeosu on 23 October and fails'),
      ],
      clashes: [clash(-2.0, 4.9), clash(3.6, -0.3), clash(24.9, -22.8)],
    },
    markers: {
      ...place(id, 'hakgu', G),
      ...place(id, 'suncheon', G),
      ...place(id, 'yeosu', R, 'A landing fails'),
      ...place(id, 'beolgyo', R, 'Still held by rebels'),
      [`${id}-kim-ji-hoe`]: mark([5.0, 14.0], 'user', R, 'Kim Ji-hoe'),
      [`${id}-kim-jong-won`]: mark([30.2, -15.9], 'user', G, 'Kim Jong-won'),
    },
  });
}

// --- 3. the fight for Yeosu: the ambush, the second landing, the towns in the west, and the attack by land and sea ---
{
  const id = 'yeosu-retaken';
  writePlan(page(`080-${id}`, 'The Fight for Yeosu', '24–27 October 1948', '1948-10-24'), {
    bbox: box(-37.6, -29, 32, 9),
    emblem: {
      water,
      units: [
        unit(R, 'infantry', [13.2, 6.0], 3200, 1700, 30, 'yeosu-rebels', 'The rebels of Yeosu under Sergeant Ji Chang-su, gone to the mountains'),
        unit(R, 'irregular', [20.2, -21.9], 3000, 1700, 300, 'yeosu-defenders', 'The last defenders of Yeosu, a few soldiers and armed civilians'),
        unit(G, 'infantry', [12.0, -19.2], 3200, 1700, 120, '3rd-regiment', 'A battalion of the 3rd Regiment, thrown back on 24 October'),
        unit(G, 'infantry', [15.9, -21.7], 3200, 1700, 110, '12th-regiment', 'The 12th Regiment, which leads the attack by land on 26 and 27 October'),
        unit(G, 'armour', [23.1, -20.0], 2600, 1700, 185, 'armoured-cars', 'Armoured cars in the attack on Yeosu'),
        unit(G, 'infantry', [29.0, -21.2], 3200, 1700, 250, '5th-regiment-battalion', 'The battalion of the 5th Regiment under Kim Jong-won, on ships off the port'),
        unit(G, 'ships', [30.6, -25.2], 3400, 2800, 280, 'ships', 'Government ships off Yeosu', { count: 3 }),
        unit(G, 'infantry', [-8.6, -13.2], 3200, 1700, 250, 'beolgyo-battalions', 'Government troops at Beolgyo, 25 October'),
        unit(G, 'infantry', [-37.2, -17.4], 3200, 1700, 170, 'gwangju-units', 'Government troops at Boseong, 24 October'),
      ],
      arrows: [
        arrow(G, [[1.8, -2.6], [4.4, -5.8], [5.0, -10.0], [8.6, -14.4], [13.4, -16.6], [16.4, -17.4], [18.8, -18.7]], '3rd-regiment-advance', 'The 3rd Regiment comes down the road towards Yeosu, 24 October'),
        arrow(G, [[18.2, -19.5], [16.2, -18.9], [14.0, -18.8]], '3rd-regiment-back', 'The 3rd Regiment falls back towards Suncheon, 24 October', 'dashed', 300),
        arrow(G, [[1.8, 1.4], [4.6, 3.4], [7.4, 3.0], [8.4, 0.6], [7.0, -2.8], [6.2, -7.0], [6.4, -11.0], [7.6, -15.6], [9.4, -19.8], [11.4, -22.8], [14.8, -24.0], [17.8, -23.0]], '12th-regiment-advance', 'The 12th Regiment goes from Suncheon to Gwangyang, and on 26 October to Yeosu'),
        arrow(R, [[21.6, -18.3], [17.4, -16.3], [12.8, -14.6], [9.4, -10.6], [7.6, -6.4], [8.4, -2.8], [11.0, 0.4], [12.7, 4.6]], 'rebels-leave-yeosu', 'The rebels leave Yeosu for the mountains', 'dashed'),
        arrow(G, [[-1.6, -1.2], [-5.2, -5.6], [-8.4, -11.4]], 'to-beolgyo', 'Government troops go west from Suncheon to Beolgyo'),
        arrow(G, [[-38.6, -6.6], [-38.2, -11.4], [-37.4, -16]], 'to-boseong', 'Government troops come from the side of Gwangju to Boseong'),
        arrow(G, [[28.0, -21.6], [26.6, -22.4], [24.6, -23.2]], 'second-landing', 'The second landing fails, 24 October'),
        arrow(G, [[29.0, -25.5], [25.8, -25.2]], 'ships-fire', 'The ships fire on Yeosu', 'fire', 850),
      ],
      clashes: [clash(19.4, -19.3, 1000), clash(17.9, -22.2, 1000)],
    },
    markers: {
      ...place(id, 'yeosu', G),
      ...place(id, 'suncheon', G),
      ...place(id, 'gwangyang', G),
      ...place(id, 'beolgyo', G, 'Retaken on 25 October'),
      ...place(id, 'boseong', G, 'Retaken on 24 October'),
      [`${id}-ji-chang-su`]: mark([18.4, 5.8], 'user', R, 'Ji Chang-su'),
    },
  });
}
