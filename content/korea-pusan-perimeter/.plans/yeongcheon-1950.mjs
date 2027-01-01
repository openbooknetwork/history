// Writes the three phase pages of the battle of Yeongcheon, 2 to 13 September 1950: page.yaml and markers.yaml. Change
// them here and run it again: `node content/korea-pusan-perimeter/.plans/yeongcheon-1950.mjs` from the repo root.
//
// The plan is .plan/040-daegu-and-yeongcheon/battles/yeongcheon-1950.yaml, and the Geumho is drawn from the ground file
// beside it, with the course of today.
//
// Frame: origin at the town, u metres north and w metres east of it. The places are those of OpenStreetMap today, as
// zones.mjs has them, and the railway station is a mile south of the town, where a block stands on it and no marker does:
// the two would cover each other. Daeui-dong is the village of Daeui-ri east of the town, at 128.988, 35.9674, where the
// headquarters stands and no marker does, for the same reason; and Seoncheon-dong that of Seoncheon-ri.
// Three distances are sourced, all from the town: the roadblock 3.5 miles south-east, the southern regiment a mile
// south, and the farthest southern troops eight miles north on 12 September. No source gives the width of a front:
// every width and depth is chosen to read on the map, and no text gives one.
//
// Reconstructions, by the plan: the tanks beside the main body and the way round the right of the southern line in
// phase 1; the main body north of the town and the two halves of the southern 8th Division in phase 2; which regiment
// closes in from which side in phase 3. The side from which the southern 19th Regiment came is ours too.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/040-daegu-and-yeongcheon';
const S = 'south-korea', N = 'north-korea', A = 'usa';

const f = frame([128.939, 35.973], 0), P = f.p;
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/040-daegu-and-yeongcheon/battles/yeongcheon-1950-ground.geojson'), 'utf8'));
const river = width => ground.features.map(g => ({ path: g.geometry.coordinates, width, id: 'geumho', name: 'The Geumho river' }));

const unit = (side, type, u, w, width, depth, facing, id, name) => ({ side, type, at: P(u, w), width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, color, icon = 'house', note) => ({ lnglat, icon, color, label, ...(note ? { note } : {}) });

const TOWN = [128.939, 35.973], BOHYEON = [128.977, 36.165], JACHEON = [128.9175, 36.117], IMPO = [129.0105, 35.922];

const SOURCES = {
  appleman: 'Roy E. Appleman, South to the Naktong, North to the Yalu (Washington, 1961), chapter XXII.',
  appleman27: 'Roy E. Appleman, South to the Naktong, North to the Yalu (Washington, 1961), chapters XXII and XXVII.',
  park: 'Park Dong-hwi, on the political and military meaning of the battle of Yeongcheon, Korean Journal of Political Science 32-2 (2024), in Korean.',
  yi: 'Yi Sang-ho, "The battle of Yeongcheon", Encyclopedia of Korean Culture, in Korean.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-pusan-perimeter/.plans/yeongcheon-1950.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the breakthrough: the southern line of 4 September, and the attack that breaks it on the 5th and 6th ---
writePlan(page('040-yeongcheon-the-breakthrough', 'The Breakthrough', '2 – 6 September 1950', '1950-09-03', ['appleman', 'park', 'yi']), {
  bbox: f.box([[-4600, -7500], [23000, 9000]], 0),
  emblem: {
    water: river(180),
    units: [
      unit(S, 'infantry', 17700, -1300, 4200, 1000, 10, 'southern-8th-division', 'The southern 8th Division, on its line of 4 September north of Jacheon'),
      unit(S, 'infantry', 9400, -3800, 3000, 1000, 10, 'southern-8th-division', 'The southern 8th Division, on its line of 4 September near Seoncheon-dong'),
      unit(N, 'infantry', 19700, -900, 4400, 1100, 190, 'northern-15th-division', 'The northern 15th Division, its main body; the division has about 3,600 men in its three regiments, or about 4,200 in all'),
      unit(N, 'armour', 18500, 5000, 1700, 1000, 200, 'northern-tanks', 'Northern tanks, twelve by one account'),
      unit(N, 'infantry', -2900, 2700, 2600, 900, 150, 'northern-foremost-troops', 'The foremost northern troops, on the hills south and south-east of the town on 6 September'),
      unit(A, 'armour', 100, -3700, 1500, 900, 90, 'american-tanks', 'Five American tanks, which help win the town back on the afternoon of 6 September, by one account'),
    ],
    arrows: [
      arrow(S, [[17000, -3400], [13600, -5600], [9600, -6300], [5400, -5200]], 380, 'southern-8th-division', 'The southern 8th Division breaks up and falls back, 5 September', 'dashed'),
      arrow(N, [[19000, -1700], [18500, -1900], [17900, -2000]], 420, 'northern-15th-division', 'The northern 15th Division attacks from the north'),
      arrow(N, [[17800, 4700], [14600, 3000], [12600, 700], [11900, -1500]], 320, 'northern-tanks', 'A northern tank gets behind the southern line'),
      arrow(N, [[17600, 7600], [11500, 7300], [5000, 4300], [2100, 1500], [0, 0], [-1300, 900], [-2300, 2050]], 420, 'northern-foremost-troops', 'Northern troops come down into the town on 6 September, and go on to the hills beyond it'),
      arrow(A, [[100, -2900], [100, -1900], [50, -900]], 320, 'american-tanks', 'American tanks and southern troops win the town back, by one account'),
    ],
    clashes: [{ at: P(18700, -100), size: 800 }],
  },
  markers: {
    'yeongcheon-the-breakthrough-town': mark(TOWN, 'Yeongcheon', S, 'landmark'),
    'yeongcheon-the-breakthrough-bohyeon': mark(BOHYEON, 'Bohyeon mountain', N, 'mountain'),
    'yeongcheon-the-breakthrough-jacheon': mark(JACHEON, 'Jacheon', S),
  },
});

// --- 2. the town: the blocks stand as on the evening of 8 September ---
writePlan(page('050-yeongcheon-the-town', 'The Town Lost and Won', '7 – 8 September 1950', '1950-09-07', ['appleman', 'park', 'yi']), {
  // Closer than Ahwa, which the arrow leaves the frame for: the town's marker would cover the railway station on a phone.
  bbox: f.box([[-5900, -4300], [4600, 6700]], 0),
  emblem: {
    water: river(130),
    units: [
      unit(S, 'infantry', 4000, -3700, 1700, 650, 45, 'southern-8th-division', 'What is left of the southern 8th Division'),
      unit(S, 'infantry', 4000, 4600, 1700, 650, 315, 'southern-8th-division', 'What is left of the southern 8th Division'),
      unit(S, 'infantry', 1500, -2300, 1000, 550, 130, 'southern-19th-regiment', 'The 19th Regiment of the southern 6th Division'),
      unit(S, 'infantry', -100, -2300, 1000, 550, 90, 'southern-11th-regiment', 'The 11th Regiment of the southern 1st Division, from the Daegu front'),
      unit(S, 'infantry', -1480, -900, 900, 550, 150, 'southern-regiment-south-of-town', 'A southern regiment about 1.5 km south of the town, attacked on 7 September'),
      unit(S, 'infantry', 500, 3400, 1000, 550, 270, 'southern-5th-regiment', 'The 5th Regiment of the southern 7th Division'),
      unit(N, 'infantry', 3700, 400, 2400, 750, 180, 'northern-15th-division', 'The northern 15th Division, its main body'),
      unit(N, 'infantry', -1554, 250, 900, 500, 270, 'northern-15th-division', 'Northern troops who keep the railway station'),
      unit(N, 'infantry', -3000, 500, 1300, 550, 330, 'northern-foremost-troops', 'The foremost northern troops, on the hills south of the town'),
      unit(N, 'infantry', -3980, 3980, 1300, 550, 135, 'northern-foremost-troops', 'The northern roadblock, about 5.5 km south-east of the town, 7 September'),
    ],
    arrows: [
      arrow(S, [[500, 2900], [400, 1900], [150, 750]], 200, 'southern-5th-regiment', 'The southern 5th Regiment clears the town from the east, 7 September'),
      arrow(N, [[3200, 400], [2100, 350], [700, 150]], 240, 'northern-15th-division', 'Fresh northern troops take the town again, on 7 or 8 September'),
      arrow(S, [[-100, -1950], [-50, -1300], [0, -600]], 200, 'southern-11th-regiment', 'The southern 11th Regiment attacks the town, 8 September'),
      arrow(S, [[1250, -1950], [850, -1300], [450, -500]], 200, 'southern-19th-regiment', 'The southern 19th Regiment attacks the town, 8 September, by one account'),
      arrow(N, [[-4300, 4350], [-5000, 5700], [-6500, 7400], [-8650, 9650]], 240, 'northern-foremost-troops', 'The foremost northern troops come as far as Impo and Ahwa'),
    ],
    clashes: [{ at: P(-2350, -450), size: 500 }],
  },
  markers: {
    'yeongcheon-the-town-town': mark(TOWN, 'Yeongcheon', S, 'landmark'),
    'yeongcheon-the-town-impo': mark(IMPO, 'Impo', N),
  },
});

// --- 3. the ring: the northern division surrounded on 9 and 10 September, and the southern army eight miles north ---
writePlan(page('060-yeongcheon-the-ring', 'The Ring on the Gyeongju Road', '9 – 13 September 1950', '1950-09-09', ['appleman27', 'park', 'yi']), {
  bbox: f.box([[-7600, -3600], [14200, 9200]], 0),
  emblem: {
    water: river(150),
    units: [
      unit(S, 'infantry', 12500, 700, 2600, 800, 0, 'southern-8th-division', 'The southern 8th Division and the 5th Regiment, about 13 km north of the town on 12 September'),
      unit(S, 'infantry', -3400, -700, 1200, 600, 95, 'southern-11th-regiment', 'The southern 11th Regiment'),
      unit(S, 'infantry', 700, 2300, 1200, 600, 170, 'southern-5th-regiment', 'The southern 5th Regiment'),
      unit(S, 'infantry', -6500, 2300, 1200, 600, 15, 'southern-regiment-south-of-town', 'A southern regiment'),
      unit(S, 'infantry', 2300, 4000, 1200, 600, 170, 'southern-19th-regiment', 'The southern 19th Regiment'),
      unit(S, 'infantry', 2300, 6000, 1200, 600, 190, 'southern-16th-regiment', 'The southern 16th Regiment'),
      unit(N, 'infantry', -3700, 3200, 2200, 800, 45, 'northern-15th-division', 'The northern 15th Division on the hills beside the Gyeongju road, surrounded on 9 and 10 September'),
      unit(N, 'artillery', -4000, 7000, 1200, 700, 135, 'northern-artillery', 'The artillery of the northern 15th Division, ahead of its infantry'),
      unit(N, 'camp', -620, 4410, 800, 800, 0, 'northern-headquarters', 'The headquarters of the northern 15th Division in an orchard at Daeui-dong'),
    ],
    arrows: [
      arrow(S, [[-500, 700], [-1700, 2900], [-3100, 4700], [-4600, 5700]], 220, 'southern-8th-division', 'The southern 8th Division clears the road to Gyeongju, 10 September'),
      arrow(S, [[1000, 100], [5000, 500], [11700, 700]], 260, 'southern-8th-division', 'The southern 8th Division and the 5th Regiment go north after the survivors'),
      arrow(S, [[-3450, -300], [-3600, 700], [-3600, 2000]], 220, 'southern-11th-regiment', 'Southern troops attack from the west'),
      arrow(S, [[300, 2350], [-1200, 2500], [-2700, 2700]], 220, 'southern-5th-regiment', 'Southern troops attack from the north'),
      arrow(S, [[-6100, 2400], [-5500, 2550], [-4750, 2800]], 220, 'southern-regiment-south-of-town', 'Southern troops attack from the south'),
      arrow(S, [[1900, 4050], [900, 4200], [-180, 4250]], 200, 'southern-19th-regiment', 'The southern 19th Regiment raids the northern headquarters, 10 September'),
      arrow(S, [[1900, 5850], [700, 5600], [-420, 4900]], 200, 'southern-16th-regiment', 'The southern 16th Regiment raids the northern headquarters, 10 September'),
    ],
  },
  markers: {
    'yeongcheon-the-ring-town': mark(TOWN, 'Yeongcheon', S, 'landmark'),
    'yeongcheon-the-ring-impo': mark(IMPO, 'Impo', N),
    'yeongcheon-the-ring-kim-yon': mark(P(-5300, 4400), 'Kim Yon', N, 'skull'),
  },
});
