// Writes the three phase pages of the US 2nd Division's battle on the road from Kunu-ri, 29 and 30 November 1950:
// page.yaml, markers.yaml. Change them here and run it again, from the repo root:
//   node content/korea-chosin-and-the-chinese/.plans/kunu-ri-1950.mjs
//
// The plan is .plan/040-roads-cut-behind/battles/kunu-ri-1950.yaml: the places are its places, and every unit has its
// id. The engine has no type for engineers, so they are drawn as infantry. A block stands where its phase opens, and an arrow is its move in the phase.
//
// Reconstructions, which no text speaks of:
// - The plan's: every place but Kunu-ri, the line of the road (the railway of today), the Chinese 113th Division as the
//   unit at the pass on the 29th, on the ridges and in the attack after dark, the 40th Army as the unit that presses the
//   rear guard, the way back of the South Korean 3rd Regiment, the way of the 38th Infantry to the command post, and the
//   order of the last units on the road.
// - This file's: the widths of all blocks, where on each height the Chinese stand, the valley road north of the town and
//   the road from Kaechon, the side of the road on which the last men take to the hills, the side the aircraft come from,
//   the heights the Chinese come down from after dark. That they attack just below the command post is Mossman's.
//
// Water: the Chongchon and the two streams of kunu-ri-1950-ground.geojson (OpenStreetMap). The ford below the pass is
// not drawn: no shape of it was found.
//
// Frame: origin at the pass, u east, w south, in metres; `at(x, y)` takes kilometres east and north of the pass.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/040-roads-cut-behind';

const PASS = [125.869, 39.589], KUNURI = [125.890, 39.702], KAECHON = [125.970, 39.675], POST = [125.897, 39.629];
const f = frame(PASS, 90);
const at = (x, y) => f.p(x * 1000, -y * 1000);
const box = (w, s, e, n) => f.box([[w * 1000, -s * 1000], [e * 1000, -n * 1000]], 0);

const US = 'usa', ROK = 'south-korea', TR = 'turkey', GB = 'britain', CN = 'china';
const unit = (side, type, place, width, depth, facing, id, name, extra = {}) => ({ side, type, at: place, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts.map(([x, y]) => at(x, y)), width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, ...(note ? { note } : {}) });

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/040-roads-cut-behind/battles/kunu-ri-1950-ground.geojson'), 'utf8'));
const WATER = {
  '청천강': { width: 220, id: 'chongchon', name: 'The Chongchon' },
  '남천강': { width: 90, id: 'kaechon-river', name: 'The Kaechon river' },
  '조롱강': { width: 70, id: 'southern-stream', name: 'The stream south of the low ridge' },
};
const water = ground.features.filter(g => WATER[g.properties.name]).map(g => ({ path: g.geometry.coordinates, ...WATER[g.properties.name] }));

const road = (pts, id, name) => ({ side: 'neutral', path: pts, width: 80, id, name });
const works = [
  road([KUNURI, [125.893, 39.694], [125.905, 39.685], [125.911, 39.675], [125.912, 39.660], [125.904, 39.649], [125.909, 39.639],
    [125.897, 39.629], [125.887, 39.618], [125.876, 39.611], [125.864, 39.602], PASS, [125.863, 39.582], [125.859, 39.567], at(-1.1, -4)],
  'sunchon-road', 'The road from Kunu-ri to Sunchon'),
  road([[125.893, 39.694], [125.868, 39.688], [125.820, 39.677], [125.751, 39.656]], 'anju-road', 'The western road, to Anju'),
  road([KUNURI, at(2.2, 14.6), at(3.2, 17), at(4.9, 19.2)], 'valley-road', 'The road up the Chongchon valley'),
  road([KUNURI, at(4.2, 11.9), at(6.3, 10.4), KAECHON, at(11, 10.3), at(13, 11)], 'tokchon-road', 'The road from Tokchon through Kaechon'),
];

// The page keys the generator owns besides the plan: title, date, when, no zones, and the sources of the phase.
const SOURCES = {
  mossman: 'Billy C. Mossman, Ebb and Flow: November 1950 – July 1951 (US Army)',
  gugeler: 'Russell A. Gugeler, Combat Actions in Korea: Artillery at Kunu-ri (US Army)',
  stewart: 'Richard W. Stewart, The Chinese Intervention (US Army)',
  sina: 'The Second Campaign, a Chinese account with no author named, Sina, 20 June 2000 (in Chinese)',
  wiki: 'Wikipedia, "Battle of the Ch\'ongch\'on River"',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-chosin-and-the-chinese/.plans/kunu-ri-1950.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

const post = unit(US, 'camp', POST, 700, 700, 0, 'division-command-post', 'Command post of the US 2nd Division under Laurence Keiser');

// On 30 November the town and the pass are drawn on the ground: on a phone a marker there hides the 23rd Infantry's
// block on the low ridge, and in the morning the Middlesex Battalion's arrow.
const town = { ...road([[-0.25, 0], [0, 0.25], [0.25, 0], [0, -0.25], [-0.25, 0]].map(([x, y]) => at(1.8 + x, 12.58 + y)), 'kunu-ri-town', 'Kunu-ri, in Chinese hands'), side: CN };
const cut = { ...road([at(0, 0.25), PASS, at(-0.1, -0.2)], 'pass-above-yongwon', 'The pass above Yongwon, held by the Chinese'), side: CN, width: 180 };

// --- 1. 29 November and the night after it: the town is given up ---
writePlan(page('060-kunu-ri-the-town', 'Kunu-ri Is Given Up', '29 November 1950', '1950-11-29', ['mossman', 'gugeler', 'sina', 'wiki']), {
  bbox: box(-4.5, -2, 13, 19.4),
  emblem: {
    water,
    works,
    units: [
      unit(CN, 'infantry', at(4.6, 17.9), 1900, 700, 210, 'chinese-40th-army', 'Chinese 40th Army under Wen Yucheng, coming down the Chongchon valley'),
      unit(CN, 'infantry', at(11.6, 10.6), 1900, 700, 265, 'chinese-38th-army', 'Chinese 38th Army, coming along the road from Tokchon'),
      unit(CN, 'infantry', at(-1.5, 0.3), 1000, 600, 75, 'chinese-113th-division', 'Chinese troops in the heights at the pass, by dusk thought to be a battalion'),
      unit(CN, 'infantry', at(1.6, -0.3), 1000, 600, 300, 'chinese-113th-division', 'Chinese troops in the heights at the pass, by dusk thought to be a battalion'),
      unit(US, 'infantry', at(2.3, 15.2), 1500, 600, 15, 'us-23rd-infantry', 'US 23rd Infantry under Paul Freeman: two battalions across the valley road'),
      unit(ROK, 'infantry', at(5.1, 14.2), 1300, 600, 30, 'south-korean-3rd-regiment', 'South Korean 3rd Regiment'),
      unit(US, 'infantry', at(7.2, 12.8), 1500, 600, 50, 'us-38th-infantry', 'US 38th Infantry under George Peploe'),
      unit(TR, 'infantry', at(8.5, 10.9), 1200, 600, 95, 'turkish-brigade', 'Turkish brigade under Tahsin Yazıcı, at Kaechon'),
      post,
      unit(US, 'cavalry', at(-0.4, 1.9), 800, 500, 190, 'division-scouts', 'The military police patrol, then the reconnaissance company, of the US 2nd Division'),
      unit(US, 'infantry', at(1.4, 2.5), 800, 500, 215, 'rifle-company', 'A rifle company of no more than 75 men, with tanks'),
    ],
    arrows: [
      arrow(CN, [[4.0, 17.1], [3.7, 15.4], [2.5, 13.3]], 260, 'chinese-40th-army', 'The 40th Army comes down on Kunu-ri from the north and reaches the edge of the town at about midnight'),
      arrow(CN, [[11.0, 9.9], [9.4, 8.2], [7.6, 8.3], [6.5, 9.7]], 260, 'chinese-38th-army', 'The 38th Army passes south of Kaechon and takes the pass on the road to Kunu-ri under fire'),
      arrow(US, [[1.6, 14.6], [0.8, 13.2], [1.1, 11.5]], 170, 'us-23rd-infantry', 'The 23rd Infantry draws back through the town in the night to the low ridge', 'dashed'),
      arrow(US, [[6.4, 12.5], [4.3, 12.4], [2.5, 10.9]], 170, 'us-38th-infantry', 'The 38th Infantry draws back in the night to the low ridge', 'dashed'),
      arrow(ROK, [[4.5, 13.6], [4.1, 11.5], [4.3, 8.2], [3.6, 5.3]], 150, 'south-korean-3rd-regiment', 'The South Korean 3rd Regiment draws back south in the night', 'dashed'),
      arrow(TR, [[7.8, 10.7], [6.2, 11.0], [4.9, 10.2], [3.1, 8.2], [2.7, 5.2]], 150, 'turkish-brigade', 'The Turkish brigade leaves Kaechon and breaks up; its men are scattered from the pass to the command post', 'dashed'),
      arrow(US, [[2.0, 4.1], [0.5, 2.9], [-0.4, 1.3], [-0.1, 0.5]], 130, 'division-scouts', 'The scouts go down the road and fail to clear the pass'),
      arrow(US, [[1.1, 2.1], [0.5, 1.3], [0.2, 0.5]], 130, 'rifle-company', 'The rifle company and its tanks fail at the pass too'),
    ],
    clashes: [{ at: at(2.6, 13.1), size: 420 }, { at: at(6.3, 10.3), size: 420 }, { at: at(0.1, 0.6), size: 360 }],
  },
  markers: {
    'kunu-ri-1129': mark(KUNURI, 'Kunu-ri', null, US, 'shield'),
    'kaechon-1129': mark(KAECHON, 'Kaechon', 'The Turks leave it that afternoon', TR, 'map-pin'),
    'sunchon-road-pass-1129': mark(PASS, 'The pass', 'The Chinese hold it all day', CN, 'ban'),
    'keiser-1129': mark(at(3.6, 4.1), 'Laurence Keiser', 'US 2nd Division', US),
    'freeman-1129': mark(at(0.7, 15.6), 'Paul Freeman', 'US 23rd Infantry', US),
    'yazici-1129': mark(at(10.3, 13.9), 'Tahsin Yazıcı', 'Turkish brigade', TR),
  },
});

// --- 2. 30 November, morning: the attack along the ridges ---
writePlan(page('070-kunu-ri-the-ridges', 'The Ridges beside the Road', '30 November 1950, morning', '1950-11-30', ['mossman', 'gugeler', 'wiki']), {
  bbox: box(-5, -3, 7, 14.3),
  emblem: {
    water,
    works: [...works, town, cut],
    units: [
      unit(CN, 'infantry', at(3.2, 13.4), 1500, 600, 215, 'chinese-40th-army', 'Chinese troops of the 40th Army under Wen Yucheng, in and around Kunu-ri'),
      unit(US, 'infantry', at(1.6, 10.9), 1400, 550, 30, 'us-23rd-infantry', 'US 23rd Infantry under Paul Freeman, the rear guard, on the low ridge'),
      unit(US, 'infantry', at(3.5, 6.0), 1000, 500, 190, 'us-38th-infantry', 'US 38th Infantry under George Peploe, getting on its trucks'),
      post,
      unit(US, 'infantry', at(0.7, 3.6), 800, 450, 215, 'us-9th-infantry', 'US 9th Infantry under Charles Sloane, 400 to 500 men, on both sides of the road'),
      unit(US, 'infantry', at(2.1, 2.9), 800, 450, 215, 'us-9th-infantry', 'US 9th Infantry under Charles Sloane, 400 to 500 men, on both sides of the road'),
      unit(ROK, 'infantry', at(0.9, 4.9), 1000, 500, 215, 'south-korean-3rd-regiment', 'South Korean 3rd Regiment'),
      unit(CN, 'infantry', at(-1.8, 1.2), 1200, 550, 50, 'chinese-113th-division', 'Chinese troops of the 113th Division on the heights on both sides of the road'),
      unit(CN, 'infantry', at(1.5, 0.6), 1200, 550, 345, 'chinese-113th-division', 'Chinese troops of the 113th Division on the heights on both sides of the road'),
      unit(GB, 'infantry', at(-0.9, -2.2), 900, 500, 15, 'middlesex-battalion', 'The British Middlesex Battalion, near Yongwon'),
    ],
    arrows: [
      arrow(US, [[0.4, 3.3], [0.1, 2.9], [-0.1, 2.5]], 130, 'us-9th-infantry', 'The 9th Infantry attacks south along the ridges and is stopped'),
      arrow(US, [[1.9, 2.6], [1.7, 2.2], [1.6, 1.6]], 130, 'us-9th-infantry', 'The 9th Infantry attacks south along the ridges and is stopped'),
      arrow(ROK, [[0.3, 4.7], [-0.6, 4.0], [-1.1, 3.1], [-1.3, 2.2]], 150, 'south-korean-3rd-regiment', 'The South Korean 3rd Regiment takes one hill and fails twice at the next'),
      arrow(CN, [[3.1, 12.9], [3.0, 12.2], [2.5, 11.5]], 180, 'chinese-40th-army', 'The Chinese press the rear guard just below Kunu-ri'),
      arrow(US, [[3.8, 9.0], [3.8, 7.8], [3.5, 6.5]], 130, 'us-38th-infantry', 'The 38th Infantry comes down the road to the command post'),
      arrow(GB, [[-1.1, -1.8], [-1.1, -1.0], [-0.5, -0.2]], 130, 'middlesex-battalion', 'The Middlesex Battalion tries the pass from the south and is stopped; by another account it does not attack on this day'),
    ],
    clashes: [{ at: at(-1.2, 2.0), size: 320 }, { at: at(1.6, 1.4), size: 320 }],
  },
  markers: {
    'keiser-1130': mark(at(4.4, 4.7), 'Laurence Keiser', 'Decides to drive through', US),
    'sloane-1130': mark(at(3.5, 1.9), 'Charles Sloane', 'US 9th Infantry', US),
    'freeman-1130': mark(at(-0.2, 11.7), 'Paul Freeman', 'US 23rd Infantry, the rear guard', US),
  },
});

// --- 3. 30 November, afternoon and night: the run through the pass ---
const last = 'The last men leave their vehicles and make for Sunchon across the hills';
writePlan(page('080-kunu-ri-the-pass', 'The Run through the Pass', '30 November 1950, afternoon and night', '1950-11-30', ['mossman', 'gugeler', 'stewart', 'wiki']), {
  bbox: box(-5.6, -3, 7, 13.3),
  emblem: {
    water,
    works: [...works, town],
    units: [
      unit(US, 'infantry', at(1.6, 10.9), 1400, 550, 30, 'us-23rd-infantry', 'US 23rd Infantry under Paul Freeman, the rear guard, on the low ridge'),
      unit(US, 'infantry', at(3.6, 9.3), 900, 450, 185, 'us-9th-infantry', 'The rest of the US 9th Infantry under Charles Sloane'),
      unit(US, 'infantry', at(3.8, 8.1), 900, 450, 185, 'division-engineers', 'The engineers of the US 2nd Division'),
      unit(US, 'artillery', at(3.2, 6.8), 900, 450, 185, 'last-guns', 'The last two battalions of guns', { count: 4 }),
      unit(US, 'artillery', at(3.3, 5.7), 900, 450, 195, 'leading-guns', 'Two battalions of guns, the 17th and the 37th Field Artillery', { count: 4 }),
      post,
      unit(US, 'infantry', at(1.3, 3.0), 900, 450, 220, 'us-38th-infantry', 'US 38th Infantry under George Peploe, on trucks at the head of the column'),
      unit(US, 'armour', at(0.55, 0.75), 600, 400, 180, 'light-tanks', 'Two light tanks, which push the wrecks aside in the pass'),
      unit(CN, 'infantry', at(-1.9, 1.7), 1300, 550, 70, 'chinese-113th-division', 'Two regiments of the Chinese 113th Division on the heights on both sides of the road, with perhaps 30 to 40 machine guns and about ten mortars'),
      unit(CN, 'infantry', at(2.0, 1.1), 1300, 550, 300, 'chinese-113th-division', 'Two regiments of the Chinese 113th Division on the heights on both sides of the road, with perhaps 30 to 40 machine guns and about ten mortars'),
      unit(US, 'aircraft', at(2.0, -0.9), 1200, 700, 300, 'aircraft', 'Aircraft, which beat down the Chinese fire at the pass from about 4.30 in the afternoon'),
      unit(GB, 'infantry', at(-1.5, -2.0), 900, 500, 30, 'middlesex-battalion', 'The British Middlesex Battalion near Yongwon, covering the troops as they come out of the pass'),
    ],
    arrows: [
      arrow(US, [[0.9, 2.7], [-0.4, 1.6], [0, 0], [-0.5, -0.8], [-0.6, -2.5]], 150, 'us-38th-infantry', 'The column drives south under fire, the 38th Infantry first'),
      arrow(US, [[2.9, 5.3], [2.9, 4.1], [2.2, 3.3]], 120, 'leading-guns', 'The leading guns go down the road after the first trucks'),
      arrow(CN, [[-1.5, 1.8], [-0.5, 2.0]], 150, 'chinese-113th-division', 'Machine guns and mortars fire on the road', 'fire'),
      arrow(CN, [[1.6, 1.3], [0.5, 1.9]], 150, 'chinese-113th-division', 'Machine guns and mortars fire on the road', 'fire'),
      arrow(CN, [[-1.5, 2.5], [-0.5, 3.6], [1.6, 3.85]], 150, 'chinese-113th-division', 'After dark the Chinese come down and attack the last units just below the command post'),
      arrow(US, [[1.5, -0.6], [0.6, 0.1]], 150, 'aircraft', 'Aircraft attack the heights at the pass', 'fire'),
      arrow(US, [[2.6, 6.6], [1.7, 5.7], [1.75, 4.3]], 120, 'last-guns', 'The last guns come down the road and are attacked after dark just below the command post'),
      arrow(US, [[1.4, 4.6], [-1.2, 5.0], [-3.2, 3.4], [-3.7, -2]], 150, 'last-guns', last, 'dashed'),
      arrow(US, [[3.2, 8.2], [0, 7.3], [-3.9, 4.0], [-4.5, -2]], 150, 'division-engineers', last, 'dashed'),
      arrow(US, [[3.0, 9.4], [-0.4, 8.2], [-4.6, 4.4], [-5.2, -2]], 150, 'us-9th-infantry', last, 'dashed'),
      arrow(US, [[0.8, 10.9], [-2, 10.5], [-5.3, 9.3]], 170, 'us-23rd-infantry', 'The 23rd Infantry leaves at dusk by the western road, through Anju', 'dashed'),
    ],
    clashes: [{ at: at(1.95, 3.85), size: 360 }],
  },
  markers: {
    'sunchon-road-pass-1130-pm': mark(PASS, 'The pass', null, CN, 'ban'),
    'keiser-1130-pm': mark(at(4.6, 4.5), 'Laurence Keiser', 'US 2nd Division', US),
    'peploe-1130-pm': mark(at(3.95, 2.5), 'George Peploe', 'US 38th Infantry', US),
    'freeman-1130-pm': mark(at(-0.2, 11.9), 'Paul Freeman', 'Leaves by the western road', US),
  },
});
