// Writes the three phase pages of the battle of the Kumchon Pocket, 9 to 14 October 1950: page.yaml and markers.yaml.
// Change them here and run it again, from the repo root:
//   node content/korea-inchon-to-the-yalu/.plans/kumchon-pocket-1950.mjs
//
// The plan is .plan/040-to-pyongyang/battles/kumchon-pocket-1950.yaml; the Yesong is read from the ground file beside
// it, and the title, the days and the opening day of each page from pages.yaml.
//
// Frame: origin at Kaesong, in kilometres, u due north and w due east. The towns and the Yesong bridge stand where
// pages040.mjs has them. Sites fitted to Appleman's distances, since no source gives coordinates:
//   the ridge    fifteen miles by road north-east of Kaesong, across the road to Sibyon-ni
//   the turn     five miles north of the crossroads behind the ridge, where the 5th Cavalry goes west to Kumchon
//   the strongpoint  halfway from Kaesong to Kumchon
//   the ambush   north of Paekchon, just north of the 38th parallel
// The roads are lines fitted between these places, and no road is fetched. The widths of the units are unknown: the
// blocks are larger than life, a battalion about 2.5 km and a regiment about 3.5 km wide, to read on the map.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const PLAN = path.join(STORY, '.plan/040-to-pyongyang');
const SECTION = 'pages/040-to-pyongyang';
const writePlan = planWriter(STORY);
const planPages = yaml.load(fs.readFileSync(path.join(PLAN, 'pages.yaml'), 'utf8'), { schema: yaml.JSON_SCHEMA });

const f = frame([126.5528, 37.9717], 0);
const km = pts => pts.map(([u, w]) => [u * 1000, w * 1000]);
const P = (u, w) => f.p(u * 1000, w * 1000);
const line = pts => f.path(km(pts));
const box = (s, w, n, e) => f.box(km([[s, w], [n, e]]), 0);

const unit = (side, u, w, width, depth, facing, id, name) =>
  ({ side, type: 'infantry', at: P(u, w), width: width * 1000, depth: depth * 1000, facing, id, name });
const arrow = (side, pts, id, name, style) => ({ side, path: line(pts), width: 420, id, name, ...(style ? { style } : {}) });
const clash = (u, w) => ({ at: P(u, w), size: 1300 });
const mark = (u, w, icon, color, label, note) => ({ lnglat: P(u, w), icon, color, label, ...(note ? { note } : {}) });
const place = (lnglat, icon, color, label, note) => ({ lnglat, icon, color, label, ...(note ? { note } : {}) });

const KUMCHON = [126.476, 38.163], HANPO = [126.4578, 38.2252], PAEKCHON = [126.302, 37.988];

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(PLAN, 'battles/kumchon-pocket-1950-ground.geojson'), 'utf8'));
const water = ground.features.map(g => ({ path: g.geometry.coordinates, width: 260, id: 'yesong', name: 'The Yesong' }));
const work = (pts, width, id, name, side = 'neutral') => ({ side, path: line(pts), width, id, name });
// the 38th parallel, 3.145 km north of Kaesong
const parallel = work([[3.145, -27], [3.145, 22]], 130, 'parallel', 'The 38th parallel, the line that divided the two states', '#b0562b');
const mainRoad = work([[0, 0], [5, -1.4], [10.5, -3.5], [16, -4.7], [21.2, -6.7], [25, -6.4], [28.1, -7.6], [30, -8.6]], 150, 'main-road', 'The main road from Kaesong to Pyongyang');
const westRoad = work([[0, 0], [0.5, -7], [-0.19, -14.5], [0.3, -18.5], [1.8, -22], [8, -20.6], [14.5, -18.5], [19.5, -15.5], [24, -12.2], [28.1, -8.3]], 150, 'west-road', 'The road over the Yesong to Paekchon and north to Hanpo-ri');
const eastRoad = work([[0, 0], [3.1, 2.8], [8, 7.2], [14.5, 13], [18, 14], [23, 13.6], [22, 6], [21.2, -6.7]], 150, 'east-road', 'The road north-east from Kaesong, with the turn west to Kumchon');
const ridge = work([[17.5, 9.67], [14.5, 13], [11.3, 16.55]], 500, 'ridge', 'The long ridge with Hills 179, 175 and 174, above a pass');

// A place whose marker's circle would cover the blocks beside it stands as a small named work in the marker's stead.
const bridge = work([[-0.19, -15], [-0.19, -14]], 420, 'yesong-bridge', 'The damaged Yesong bridge');
const kumchon = work([[21.2, -7.1], [21.2, -6.3]], 800, 'kumchon', 'Kumchon');
const hanpo = work([[28.2, -8.7], [28.2, -7.9]], 800, 'hanpo-ri', 'Hanpo-ri');

const A = 'usa', K = 'north-korea';
const divisions = unit(K, 16.9, -5.6, 5, 1.8, 180, 'kumchon-divisions', 'North Korean 19th and 27th Divisions, holding the country round Kumchon');
const firstAtBridge = name => unit(A, -0.1, -17, 2.6, 1.5, 270, '7th-cavalry-1st-battalion', name);

const SOURCES = [
  'Roy E. Appleman, South to the Naktong, North to the Yalu (US Army Center of Military History), chapter XXX',
  'Yong Ho, South Korean Institute for Military History, on the taking of Pyongyang, South Korean government site (2010), in Korean',
];
const q = s => JSON.stringify(s);
function page(number, id, plan) {
  const p = planPages.find(x => x.id === id);
  const dir = `${SECTION}/${number}-${id}`;
  fs.mkdirSync(path.join(STORY, dir), { recursive: true });
  fs.writeFileSync(path.join(STORY, dir, 'page.yaml'), [
    '# Written by content/korea-inchon-to-the-yalu/.plans/kumchon-pocket-1950.mjs. Change it there and run it again.',
    `title: ${q(p.title)}`, `date: ${q(p.date)}`, `when: ${p.when}`, 'zones: []', 'routes: []',
    'sources:', ...SOURCES.map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  const { markers, ...rest } = plan;
  writePlan(dir, { ...rest, markers: Object.fromEntries(Object.entries(markers).map(([k, v]) => [`${id}-${k}`, v])) });
}

// --- 1. the bridge: 9 and 10 October ---
page('030', 'kumchon-pocket-the-bridge', {
  bbox: box(-4.2, -23.2, 22.5, 6.2),
  show: ['kumchon', 'kaesong-october'],
  emblem: {
    water,
    works: [parallel, mainRoad, westRoad, eastRoad, bridge],
    units: [
      divisions,
      unit(A, 6.2, -1.9, 3.5, 1.6, 340, '8th-cavalry', 'American 8th Cavalry under Raymond Palmer, infantry with tanks, slowed by mines'),
      unit(A, 5.6, 5, 3.5, 1.6, 42, '5th-cavalry', 'American 5th Cavalry under Marcel Crombez, on the hills beside the road'),
      firstAtBridge('1st Battalion, American 7th Cavalry under William Harris, on the hills at the far end of the bridge'),
      unit(A, 4, -22, 2.6, 1.5, 0, '7th-cavalry-2nd-battalion', '2nd Battalion, American 7th Cavalry under William Harris, which takes Paekchon on 10 October'),
      unit(A, -0.3, -11.7, 2.6, 1.5, 270, '7th-cavalry-3rd-battalion', '3rd Battalion, American 7th Cavalry under William Harris, still east of the Yesong'),
      unit(K, -4, -18.6, 2.8, 1.5, 20, 'yesong-defenders', 'North Korean infantry with mortars that held the west bank of the Yesong'),
    ],
    arrows: [
      arrow(A, [[2.6, -11.6], [2, -13.5], [1.6, -15.6]], 'shelling', 'The American guns shell the west bank for three hours', 'fire'),
      arrow(A, [[0.6, -1.2], [2.5, -1.7], [5, -2]], '8th-cavalry-advance', 'The 8th Cavalry goes up the main road'),
      arrow(A, [[0.8, 1.2], [2.6, 2.6], [4.5, 4]], '5th-cavalry-advance', 'The 5th Cavalry crosses the 38th parallel on the morning of 10 October'),
      arrow(A, [[-0.25, -12.7], [-0.19, -14.5], [-1.7, -15.7], [-2.2, -17.2], [-0.6, -19.8], [1, -21]], 'paekchon-attack', 'The 2nd Battalion crosses in the night, fights off the blow at its flank and goes on to Paekchon'),
      arrow(K, [[-3.6, -17.3], [-3.1, -16.6], [-2.3, -16.3]], 'yesong-counterattack', 'The North Koreans strike the 2nd Battalion from the south in the night'),
    ],
    clashes: [clash(-2, -16)],
  },
  markers: {
    paekchon: place(PAEKCHON, 'map-pin', A, 'Paekchon', 'Taken on 10 October'),
    palmer: mark(7.5, -6, 'user', A, 'Palmer', 'The 8th Cavalry'),
    crombez: mark(2.7, 5.6, 'user', A, 'Crombez', 'The 5th Cavalry'),
    harris: mark(-2.6, -11.3, 'user', A, 'Harris', 'The 7th Cavalry'),
  },
});

// --- 2. the ridge and Hanpo-ri: 11 and 12 October ---
page('040', 'kumchon-pocket-the-ridge-and-hanpo-ri', {
  bbox: box(-3, -25, 35, 19.5),
  emblem: {
    water,
    works: [parallel, mainRoad, westRoad, eastRoad, ridge, bridge, kumchon],
    units: [
      divisions,
      unit(K, 12.9, -4.1, 3, 1.6, 165, 'main-road-defenders', 'North Korean strongpoint with tanks, self-propelled guns and anti-aircraft weapons'),
      unit(A, 9.2, -3, 3.5, 1.6, 345, '8th-cavalry', 'American 8th Cavalry under Raymond Palmer, infantry with tanks, stopped halfway to Kumchon'),
      unit(A, 14, 9.8, 3.3, 1.6, 42, '5th-cavalry', 'American 5th Cavalry under Marcel Crombez, which takes the ridge on 12 October'),
      unit(A, 11.3, 12.5, 2.6, 1.6, 42, '5th-cavalry-2nd-battalion', '2nd Battalion, American 5th Cavalry under Marcel Crombez, which joins the fight on 12 October'),
      unit(K, 17.6, 15.4, 3, 1.5, 222, 'ridge-defenders', 'North Korean infantry driven off the ridge'),
      firstAtBridge('1st Battalion, American 7th Cavalry under William Harris'),
      unit(A, 30.6, -8.8, 2.6, 1.6, 180, '7th-cavalry-3rd-battalion', '3rd Battalion, American 7th Cavalry under William Harris, which closes the road at Hanpo-ri'),
      unit(A, 27.6, -12.4, 2.6, 1.6, 110, '7th-cavalry-2nd-battalion', '2nd Battalion, American 7th Cavalry under William Harris, which joins at Hanpo-ri on the evening of 12 October'),
    ],
    arrows: [
      arrow(A, [[-0.25, -11.8], [-0.19, -14.5], [1.2, -15.2], [2.5, -17], [4, -19], [9, -19.4], [15, -17.4], [22, -12.9], [26.6, -9.5]], 'hanpo-ri-march', 'The 3rd Battalion crosses the Yesong on 11 October and takes the bridges at Hanpo-ri the next morning'),
      arrow(A, [[3.4, -22.6], [9, -22], [16, -19.2], [22.5, -15.6], [26, -13.5]], '2nd-battalion-march', 'The 2nd Battalion follows from Paekchon to Hanpo-ri'),
      arrow(A, [[12.3, 10.6], [13.5, 11.9], [15, 13.5]], 'ridge-attack', 'The 5th Cavalry takes the ridge on the afternoon of 12 October'),
      arrow(K, [[18.5, 16], [20.3, 17], [22.5, 17.6]], 'ridge-retreat', 'The North Koreans are driven off the ridge', 'dashed'),
    ],
    clashes: [clash(11.05, -3.55), clash(14.5, 13), clash(27.4, -7)],
  },
  markers: {
    'hanpo-ri': place(HANPO, 'map-pin', A, 'Hanpo-ri', 'Taken on 12 October'),
    paekchon: place(PAEKCHON, 'map-pin', A, 'Paekchon'),
    ridge: mark(11.9, 15.88, 'mountain', K, 'Hills 179, 175 and 174', 'Held until 12 October'),
    palmer: mark(7.1, -4.6, 'user', A, 'Palmer', 'The 8th Cavalry'),
    crombez: mark(12.2, 7.8, 'user', A, 'Crombez', 'The 5th Cavalry'),
    harris: mark(33.5, -13, 'user', A, 'Harris', 'The 7th Cavalry'),
  },
});

// --- 3. Kumchon taken: 13 and 14 October ---
page('050', 'kumchon-pocket-kumchon-taken', {
  bbox: box(0.8, -24, 34.8, 10.5),
  emblem: {
    water,
    works: [parallel, mainRoad, westRoad, eastRoad, hanpo],
    units: [
      unit(K, 12.4, -4.1, 3, 1.5, 165, 'main-road-defenders', 'North Koreans with tanks, guns and mortars, who hold the main road on 13 October'),
      unit(A, 9, -3, 3.5, 1.6, 345, '8th-cavalry', 'American 8th Cavalry under Raymond Palmer, infantry with tanks'),
      unit(A, 21.4, -2.9, 3, 1.6, 270, '5th-cavalry', 'American 5th Cavalry under Marcel Crombez, which comes on Kumchon from the east'),
      unit(A, 16.6, -5, 2.6, 1.5, 165, '5th-cavalry-3rd-battalion', '3rd Battalion, American 5th Cavalry under Marcel Crombez, which takes the southern part of Kumchon and goes south'),
      unit(A, 29.9, -4.3, 2.4, 1.5, 315, '5th-cavalry-2nd-battalion', '2nd Battalion, American 5th Cavalry under Marcel Crombez, which takes the northern part of Kumchon and goes north'),
      unit(A, 30.6, -8.8, 2.6, 1.6, 180, '7th-cavalry-3rd-battalion', '3rd Battalion, American 7th Cavalry under William Harris, at the roadblock of Hanpo-ri'),
      unit(A, 27.6, -12.4, 2.6, 1.6, 110, '7th-cavalry-2nd-battalion', '2nd Battalion, American 7th Cavalry under William Harris, at Hanpo-ri'),
      unit(A, 12.2, -19.2, 2.6, 1.6, 15, '7th-cavalry-1st-battalion', '1st Battalion, American 7th Cavalry under William Harris, moving north from Paekchon'),
      unit(A, 4.4, -21.5, 2, 1.4, 10, '21st-infantry-company', 'A company of the American 21st Infantry, which takes 36 prisoners'),
      unit(K, 7, -16.9, 2, 1.4, 275, 'cut-off-men', 'Men of the North Korean 43rd Division, cut off below Paekchon'),
      unit(K, 24.3, -5.9, 2.2, 1.6, 350, 'column-from-kumchon', 'North Korean column of trucks and carts, about 1,000 men'),
      unit(K, 33.1, -4, 3, 1.5, 200, 'hanpo-ri-attackers', 'About 2,400 North Koreans who attack the roadblock at Hanpo-ri'),
    ],
    arrows: [
      arrow(K, [[21.9, -6.6], [22.6, -6.4], [23.4, -6.1]], 'column-north', 'The column leaves Kumchon northward on 13 October'),
      arrow(K, [[25.1, -4.7], [26.6, -2.2], [29.2, 1.6]], 'column-flight', 'Many of the column get away into the hills to the north-east', 'dashed'),
      arrow(A, [[22.4, 10], [22.3, 6], [21.7, -0.9]], '5th-cavalry-advance', 'The 5th Cavalry comes west through a minefield'),
      arrow(A, [[22.9, -3.6], [25.5, -3.2], [28.6, -3.6]], '5th-cavalry-north', 'The 2nd Battalion goes north to meet the 7th Cavalry'),
      arrow(A, [[19.7, -3.6], [18.9, -4.1], [17.6, -4.7]], '5th-cavalry-south', 'The 3rd Battalion goes south to meet the 8th Cavalry'),
      arrow(A, [[9.8, -1.2], [12.2, -1.3], [14.9, -3.4]], '8th-cavalry-task-force', 'A task force of the 8th Cavalry attacks north on 14 October'),
      arrow(K, [[7.1, -17.8], [7.4, -18.8], [7.8, -20]], 'ambush', 'The cut-off men ambush the tail of the 1st Battalion'),
      arrow(K, [[34, -3.6], [34.8, -2], [35.3, 0.5]], 'attackers-flight', 'The attackers leave the fight for the hills', 'dashed'),
    ],
    clashes: [clash(27.4, -7), clash(7.9, -20.6), clash(10.7, -3.5), clash(22.4, 6.2)],
  },
  markers: {
    kumchon: place(KUMCHON, 'map-pin', A, 'Kumchon'),
    paekchon: place(PAEKCHON, 'map-pin', A, 'Paekchon'),
    palmer: mark(7, -4.6, 'user', A, 'Palmer', 'The 8th Cavalry'),
    crombez: mark(19.6, 0.8, 'user', A, 'Crombez', 'The 5th Cavalry'),
    harris: mark(33.5, -13, 'user', A, 'Harris', 'The 7th Cavalry'),
  },
});

console.log('kumchon-pocket-1950: three phase pages written');
