// Writes the three phase pages of the First Battle of Ypres, 21 October – 11 November 1914: page.yaml and
// markers.yaml of 021-first-ypres-langemarck, 022-first-ypres-gheluvelt and 023-first-ypres-nonne-bosschen.
// Change them here and run it again: `node content/ww1-west-1914-1915/.plans/first-ypres-1914.mjs` from the repo root.
//
// The plan is .plan/060-flanders/battles/first-ypres-1914.yaml. The field is the ridge round Ypres, from the
// Ypres–Yser canal at Steenstrate and Bikschote by Langemark, Zonnebeke, Polygon Wood and Geluveld on the Menin
// road to Zandvoorde, Hollebeke, Wijtschate and Mesen. The places are the real ones; the blocks stand on the lines
// the plan gives each unit, one block a corps or a division, with the width of the stretch of front it holds.
// The strengths are unknown, and no block's size says one.
//
// The water is the plan's ground file, battles/first-ypres-1914-ground.geojson, from OpenStreetMap: the Ieperlee
// and its canal north of Ypres, the Ypres–Comines canal, the Lys. The Kortebeek is not in it, and is drawn as the
// plan's estimate, from Bikschote east past the Kortekeer Cabaret to the north of Langemark.
//
// Reconstructions, which no text tells: the French IX Corps coming into line round Zonnebeke from 24 October
// (phase 1); the XXVII Reserve Corps taking the Gheluvelt crossroads on 29 October, the XV Corps taking Zandvoorde
// and the II Bavarian Corps Hollebeke on 30 October (phase 2); the XV Corps attacking the French at the canal on
// 11 November (phase 3). Their blocks and arrows stand where the plan reasons them.
//
// The units work in [lon, lat] directly; widths and depths are metres, facings compass bearings. The British and
// French face east and north-east from the ridge, the Germans west and south-west; on the southern face the
// British face south-east and Fabeck's army group north and north-west.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/060-flanders';

// Each phase is framed on its own fighting, so that its blocks can be told apart on a phone: phase 1 the whole
// ridge from Bikschote to Mesen, phase 2 the Menin road down to Mesen, phase 3 the Menin road down to the canal.
const bbox = [2.80, 50.75, 3.07, 50.94];
const bbox2 = [2.852, 50.756, 3.034, 50.880];
const bbox3 = [2.905, 50.797, 3.032, 50.882];

const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// Places, by the coordinates of the section's markers where it has them. A place's pin stands on its place; where
// room is needed, the blocks and the commanders' markers stand beside it.
const PL = {
  langemark: [2.918, 50.913], zonnebeke: [2.987, 50.872], geluveld: [2.993, 50.834], mesen: [2.898, 50.765],
  wijtschate: [2.880, 50.785], bikschote: [2.851, 50.903], zandvoorde: [2.981, 50.813], hollebeke: [2.937, 50.807],
  polygonWood: [2.993, 50.857], nonnebossen: [2.975, 50.852],
};

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/060-flanders/battles/first-ypres-1914-ground.geojson'), 'utf8'));
const WATER = {
  Ieperlee: ['ypres-yser-canal', 'The Ieperlee, the canal from Ypres to the Yser', 40],
  Ieperleekanaal: ['ypres-yser-canal', 'The Ieperlee, the canal from Ypres to the Yser', 50],
  'Kanaal Ieper-Komen': ['ypres-comines-canal', 'The Ypres–Comines canal', 50],
};
const water = ground.features
  .filter(ft => ft.geometry.type === 'LineString')
  .map(ft => {
    const [id, name, width] = WATER[ft.properties.name] || ['lys', 'The Lys', 50];
    return { path: ft.geometry.coordinates, width, id, name };
  });
water.push({ path: [[2.851, 50.906], [2.866, 50.909], [2.880, 50.911], [2.896, 50.916], [2.912, 50.920], [2.927, 50.922]], width: 30, id: 'kortebeek', name: 'The Kortebeek stream; its course is approximate' });

// The page keys the generator owns besides the plan: title, date, when, no zones (a close battle view shows none),
// and the sources of the phase.
const SOURCES = {
  edmonds: 'J. E. Edmonds, Military Operations, France and Belgium, 1914, vol. II (London, 1925), ch. V–XVII.',
  schwink: 'O. Schwink, Ypres 1914: An Official Account Published by Order of the German General Staff, tr. G. C. Wynne (London, 1919).',
  french: 'J. French, 1914 (London, 1919), ch. X–XII.',
  belgian: 'Belgian Army, The War of 1914: Military Operations of Belgium, report of the Commander-in-Chief (London, 1915).',
  falkenhayn: 'E. von Falkenhayn, General Headquarters 1914–1916 and its Critical Decisions (London, 1919), ch. III.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1914-1915/.plans/first-ypres-1914.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. Langemarck, 21–24 October: I Corps comes into line, the new reserve corps attack and are stopped ---
const P1 = 'first-ypres-langemarck';
writePlan(page(`021-${P1}`, 'First Ypres: Langemarck', '21–24 October 1914', '1914-10-21', ['edmonds', 'schwink', 'french', 'belgian', 'falkenhayn']), {
  bbox,
  emblem: {
    water,
    units: [
      unit('french', 'cavalry', [2.832, 50.924], 1800, 500, 75, 'mitry-cavalry-corps', 'French cavalry corps, gone back west of the canal'),
      unit('british', 'infantry', [2.889, 50.909], 4800, 500, 10, '1st-division', 'British 1st Division, of Haig’s I Corps: from the canal to north of Langemark'),
      unit('british', 'infantry', [2.944, 50.899], 3800, 500, 43, '2nd-division', 'British 2nd Division, of Haig’s I Corps: from Langemark towards Zonnebeke'),
      unit('french', 'infantry', [2.977, 50.880], 1800, 500, 55, 'ix-corps', 'French IX Corps, coming into line round Zonnebeke from 24 October'),
      unit('british', 'infantry', [3.002, 50.846], 5200, 500, 90, '7th-division', 'British 7th Division: from Zonnebeke by Geluveld to Zandvoorde', { bow: 500 }),
      unit('british', 'cavalry', [2.972, 50.811], 1600, 500, 150, '3rd-cavalry-division', 'British 3rd Cavalry Division at Zandvoorde'),
      unit('british', 'cavalry', [2.917, 50.785], 4800, 500, 115, 'cavalry-corps', 'British Cavalry Corps under Allenby, from Hollebeke to Mesen'),
      unit('german', 'infantry', [2.884, 50.930], 4600, 600, 195, 'xxiii-reserve-corps', 'German XXIII Reserve Corps, of Duke Albrecht’s Fourth Army, before Bikschote and Langemark'),
      unit('german', 'infantry', [2.968, 50.914], 4200, 600, 223, 'xxvi-reserve-corps', 'German XXVI Reserve Corps, of Duke Albrecht’s Fourth Army, before Langemark and Zonnebeke'),
      unit('german', 'infantry', [3.033, 50.856], 4600, 600, 265, 'xxvii-reserve-corps', 'German XXVII Reserve Corps, of Duke Albrecht’s Fourth Army, before the 7th Division down to the Menin road'),
      unit('german', 'cavalry', [2.982, 50.790], 3000, 500, 320, 'v-cavalry-corps', 'German V Cavalry Corps, on the southern face'),
    ],
    arrows: [
      arrow('french', [[2.893, 50.933], [2.862, 50.935], [2.842, 50.928]], 140, 'mitry-withdrawal', 'The French cavalry go back west of the canal, uncovering Bikschote', 'dashed'),
      arrow('german', [[2.880, 50.926], [2.874, 50.918], [2.872, 50.912]], 160, 'xxiii-attack', 'The 46th Reserve Division breaks in on the Kortebeek, 22–23 October, and is thrown back'),
      arrow('german', [[2.962, 50.910], [2.950, 50.906], [2.942, 50.903]], 160, 'xxvi-attack', 'The XXVI Reserve Corps attacks Langemark and the line to Zonnebeke, 21–24 October'),
      arrow('german', [[3.027, 50.857], [3.017, 50.855], [3.008, 50.853]], 160, 'xxvii-attack', 'The XXVII Reserve Corps attacks the 7th Division and is stopped'),
      arrow('german', [[2.982, 50.794], [2.979, 50.800], [2.976, 50.805]], 130, 'v-cavalry-push', 'The V Cavalry Corps presses towards Zandvoorde'),
    ],
    clashes: [{ at: [2.872, 50.913], size: 500 }, { at: [2.942, 50.902], size: 450 }, { at: [3.008, 50.853], size: 450 }],
  },
  markers: {
    [`${P1}-haig`]: mark([2.915, 50.897], 'Haig', 'I Corps comes into line', 'british'),
    [`${P1}-albrecht`]: mark([2.935, 50.928], 'Duke Albrecht', 'The Fourth Army’s reserve corps', 'german'),
    [`${P1}-langemark`]: mark(PL.langemark, 'Langemark', 'Held by the 1st Division', 'british', 'map-pin'),
    [`${P1}-bikschote`]: mark(PL.bikschote, 'Bikschote', 'The left of I Corps', 'british', 'map-pin'),
    [`${P1}-zonnebeke`]: mark(PL.zonnebeke, 'Zonnebeke', 'I Corps meets the 7th Division', 'british', 'map-pin'),
    [`${P1}-zandvoorde`]: mark([2.985, 50.818], 'Zandvoorde', 'The right of the 7th Division', 'british', 'map-pin'),
  },
});

// --- 2. Gheluvelt, 29 October – 5 November: Fabeck's army group attacks; the break at Geluveld is closed ---
const P2 = 'first-ypres-gheluvelt';
writePlan(page(`022-${P2}`, 'First Ypres: Gheluvelt', '29 October – 5 November 1914', '1914-10-29', ['edmonds', 'schwink', 'french', 'falkenhayn']), {
  bbox: bbox2,
  emblem: {
    water,
    units: [
      unit('french', 'infantry', [3.008, 50.877], 1600, 500, 70, 'ix-corps', 'French IX Corps, north of I Corps'),
      unit('british', 'infantry', [3.002, 50.861], 2000, 500, 95, '2nd-division', 'British 2nd Division, of Haig’s I Corps, by Polygon Wood'),
      unit('british', 'infantry', [2.993, 50.842], 600, 500, 150, '2nd-worcestershire', 'The 2nd Worcestershire, three companies: 7 officers and 350 men, at Geluveld château'),
      unit('british', 'infantry', [2.976, 50.838], 1600, 500, 100, '1st-division', 'British 1st Division, of Haig’s I Corps, back on the Menin road west of Geluveld'),
      unit('british', 'infantry', [2.968, 50.820], 2400, 500, 136, '7th-division', 'British 7th Division, south of the Menin road, its left come forward again'),
      unit('british', 'cavalry', [2.948, 50.833], 1200, 500, 140, '3rd-cavalry-division', 'British 3rd Cavalry Division, driven from Zandvoorde'),
      unit('british', 'cavalry', [2.878, 50.766], 2400, 500, 105, 'cavalry-corps', 'British Cavalry Corps under Allenby, back from Mesen'),
      unit('french', 'infantry', [2.861, 50.789], 2000, 500, 95, 'xvi-corps', 'French XVI Corps, west of Wijtschate'),
      unit('german', 'infantry', [3.013, 50.836], 2200, 550, 275, 'xxvii-reserve-corps', 'German XXVII Reserve Corps, of Duke Albrecht’s Fourth Army, on the Menin road at Geluveld'),
      unit('german', 'infantry', [2.995, 50.808], 2400, 550, 320, 'xv-corps', 'German XV Corps, of Fabeck’s army group, at Zandvoorde'),
      unit('german', 'infantry', [2.944, 50.798], 2400, 550, 330, 'ii-bavarian-corps', 'German II Bavarian Corps, of Fabeck’s army group, at Hollebeke'),
      unit('german', 'artillery', [2.962, 50.777], 2400, 500, 330, 'fabeck-heavy-artillery', 'The Sixth Army’s heavy artillery, with Fabeck’s army group'),
      unit('german', 'infantry', [2.896, 50.790], 1400, 500, 280, '6th-bavarian-reserve-division', 'German 6th Bavarian Reserve Division, of Fabeck’s army group, in Wijtschate'),
      unit('german', 'infantry', [2.918, 50.760], 1400, 500, 290, '26th-division', 'German 26th (Württemberg) Division, of Fabeck’s army group, in Mesen'),
    ],
    arrows: [
      arrow('german', [[3.028, 50.838], [3.012, 50.836], [2.998, 50.836]], 160, 'xxvii-gheluvelt', 'The XXVII Reserve Corps breaks the 1st Division’s line and takes Geluveld, 31 October'),
      arrow('british', [[2.987, 50.856], [2.997, 50.849], [2.995, 50.844]], 180, 'worcestershire-counter-attack', 'The Worcestershire counter-attack from Polygon Wood to Geluveld château'),
      arrow('german', [[2.995, 50.800], [2.990, 50.808], [2.982, 50.816]], 150, 'fabeck-zandvoorde', 'Fabeck’s attack drives the British from Zandvoorde, 30 October'),
      arrow('german', [[2.950, 50.790], [2.945, 50.798], [2.942, 50.806]], 150, 'fabeck-hollebeke', 'Fabeck’s attack takes Hollebeke, 30 October'),
      arrow('german', [[2.912, 50.763], [2.906, 50.765], [2.901, 50.766]], 140, '26th-messines', 'The 26th Division fights into Mesen, 31 October'),
      arrow('german', [[2.891, 50.789], [2.887, 50.787], [2.883, 50.786]], 140, '6th-bavarian-wytschaete', 'The 6th Bavarian Reserve Division takes Wijtschate, 31 October and again 2 November'),
      arrow('german', [[2.962, 50.781], [2.968, 50.800], [2.975, 50.816]], 120, 'fabeck-bombardment', 'Fabeck’s heavy guns fire on the British line from 30 October', 'fire'),
    ],
    clashes: [{ at: [2.999, 50.838], size: 350 }, { at: [2.877, 50.787], size: 350 }],
  },
  markers: {
    [`${P2}-fabeck`]: mark([2.970, 50.792], 'Fabeck', 'His army group attacks', 'german'),
    [`${P2}-fitzclarence`]: mark([2.958, 50.857], 'FitzClarence', 'Sends the Worcestershire', 'british'),
    [`${P2}-allenby`]: mark([2.858, 50.758], 'Allenby', 'The Cavalry Corps gives up Mesen', 'british'),
    [`${P2}-geluveld`]: mark(PL.geluveld, 'Geluveld', 'Broken into on 31 October', 'german', 'map-pin'),
    [`${P2}-zandvoorde`]: mark(PL.zandvoorde, 'Zandvoorde', 'Lost on 30 October', 'german', 'map-pin'),
    [`${P2}-mesen`]: mark(PL.mesen, 'Mesen', 'Given up on 1 November', 'german', 'map-pin'),
    [`${P2}-wijtschate`]: mark(PL.wijtschate, 'Wijtschate', 'German from 2 November', 'german', 'map-pin'),
  },
});

// --- 3. Nonne Bosschen, 11 November: the Guard breaks into the Nonnebossen and is driven out ---
const P3 = 'first-ypres-nonne-bosschen';
writePlan(page(`023-${P3}`, 'First Ypres: Nonne Bosschen', '11 November 1914', '1914-11-11', ['edmonds', 'schwink', 'french']), {
  bbox: bbox3,
  emblem: {
    water,
    units: [
      unit('french', 'infantry', [3.006, 50.879], 3000, 500, 75, 'ix-corps', 'French IX Corps, north of the salient'),
      unit('british', 'infantry', [3.004, 50.861], 1800, 500, 95, '2nd-division', 'British 2nd Division, of Haig’s I Corps, at Polygon Wood'),
      unit('british', 'infantry', [2.985, 50.846], 1100, 500, 110, '1st-division', 'British 1st Division, of Haig’s I Corps: its 1st (Guards) Brigade, between Polygon Wood and the Menin road'),
      unit('british', 'infantry', [2.972, 50.833], 1800, 500, 115, '3rd-division', 'British 3rd Division, south of the Menin road'),
      unit('british', 'infantry', [2.958, 50.864], 600, 500, 135, '2nd-oxfordshire-and-buckinghamshire', 'The 2nd Oxfordshire and Buckinghamshire Light Infantry, under 400, in reserve at Westhoek'),
      unit('french', 'infantry', [2.932, 50.818], 1400, 500, 135, 'french-canal-troops', 'French troops, driven from their trenches at the canal about noon'),
      unit('german', 'infantry', [3.021, 50.861], 1800, 550, 270, 'xxvii-reserve-corps', 'German XXVII Reserve Corps, of Duke Albrecht’s Fourth Army: its 54th Reserve Division, against Polygon Wood'),
      unit('german', 'infantry', [3.002, 50.842], 1800, 550, 285, 'guard-division', 'German Guard Division under Winckler, of Plettenberg’s Corps, astride the Menin road'),
      unit('german', 'infantry', [2.988, 50.826], 1800, 550, 295, '4th-division', 'German 4th Division, of Plettenberg’s Corps, south of the Menin road'),
      unit('german', 'infantry', [2.958, 50.812], 2200, 550, 320, 'xv-corps', 'German XV Corps, of Linsingen’s army group, south to the canal'),
      unit('german', 'artillery', [2.918, 50.803], 2400, 500, 30, 'fabeck-heavy-artillery', 'The heavy guns of Fabeck’s army group, west of the canal'),
    ],
    arrows: [
      arrow('german', [[2.996, 50.846], [2.986, 50.851], [2.977, 50.853]], 170, 'guard-break-in', 'Two Guard regiments break through and press about a thousand yards into the Nonnebossen'),
      arrow('british', [[2.961, 50.860], [2.967, 50.855], [2.973, 50.851]], 150, 'oxfordshire-counter-attack', 'The Oxfordshire and Buckinghamshire drive the Guard out of the Nonnebossen'),
      arrow('german', [[2.983, 50.828], [2.977, 50.831]], 140, '4th-division-attack', 'The 4th Division attacks south of the road and gains little ground'),
      arrow('french', [[2.945, 50.818], [2.938, 50.818], [2.930, 50.820]], 130, 'french-canal-withdrawal', 'The French at the canal fall back about noon', 'dashed'),
      arrow('german', [[2.922, 50.808], [2.945, 50.822], [2.962, 50.834]], 120, 'fabeck-fire', 'Fabeck’s guns fire from west of the canal in support', 'fire'),
    ],
    clashes: [{ at: [2.974, 50.850], size: 300 }, { at: [3.012, 50.861], size: 300 }],
  },
  markers: {
    [`${P3}-winckler`]: mark([3.014, 50.839], 'Winckler', 'The Guard Division', 'german'),
    [`${P3}-plettenberg`]: mark([3.000, 50.821], 'Plettenberg', 'His corps on the Menin road', 'german'),
    [`${P3}-fabeck`]: mark([2.912, 50.798], 'Fabeck', 'Holds west of the canal', 'german'),
    [`${P3}-polygon-wood`]: mark(PL.polygonWood, 'Polygon Wood', 'Held by the 2nd Division', 'british', 'map-pin'),
    [`${P3}-nonnebossen`]: mark(PL.nonnebossen, 'Nonnebossen', 'The Guard is driven out', 'british', 'map-pin'),
  },
});

console.log('first-ypres-1914: three phase pages, bboxes', JSON.stringify([bbox, bbox2, bbox3]), 'water', water.length);
