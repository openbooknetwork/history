// Writes the five phase pages of Operation Michael, 21 March - 5 April 1918: page.yaml, markers.yaml. Change them
// here and run it again: `node content/ww1-west-1918/.plans/michael-1918.mjs` from the repo root.
//
// The plan is .plan/020-michael/battles/michael-1918.yaml. The battle is fought on a front of some 70 km and a
// salient 60 km deep, so the field is laid out on the real map in [lon, lat], not in a local frame, and the units
// are armies, corps and divisions, their widths chosen to read on the map: the plan gives none (unknown). Every
// place a block or an arrow rests on is a place the plan names (Arras, the Flesquières salient, St Quentin,
// Seraucourt-le-Grand, Tergnier, Jussy, Sommette-Eaucourt, Bapaume, Curlu, the Bazentins and High Wood, the Ancre,
// Colincamps on the line Hamel-Serre, Albert, Bray, Roye, Bouchoir-Guerbigny, Montdidier, Rosières, Vimy Ridge,
// Villers-Bretonneux, Le Hamel, Hangard Wood, the Avre). Between those places the line of a block is drawn to sit
// on the section's German zone of the day (map-design.yaml: german-1918-03-23, -03-25, -03-27, -04-05).
//
// Reconstructions of the plan, which no text speaks of:
//   - phase 1: the 18th Army as the German troops over the Somme and the Crozat canal at Jussy (020.14, 020.16);
//   - phase 2: the 17th Army in Bapaume (020.20); the road and place of the 3rd and 4th Australian Divisions,
//     drawn as a short arrow from the north towards Amiens (020.45);
//   - phase 3: the 18th Army at Roye and Montdidier (020.29), the 2nd Army round Rosières (020.30);
//   - phase 4: the 18th Army at Montdidier (020.33).
// The water: the Somme and the Oise from battles/michael-1918-ground.geojson (Natural Earth); the Crozat canal, the
// Ancre and the Avre are estimates on their course of today, as the plan's ground says: no server gave them.
// Ludendorff's orders of 23 March (020.17) are drawn on phase 1 as thin arrows named as orders, as the plan asks.
// No tank is drawn on phase 5: no source places them (020.36).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/020-michael';

const W = 270, E = 90;   // the Germans face west, the allies east
const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user', extra = {}) => ({ lnglat, icon, color, label, note, ...extra });

// --- the ground ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/020-michael/battles/michael-1918-ground.geojson'), 'utf8'));
const river = (n, width) => {
  const ft = ground.features.find(x => x.properties.name === n);
  return { path: ft.geometry.coordinates, width, id: n.toLowerCase(), name: `The ${n}` };
};
const somme = river('Somme', 450), oise = river('Oise', 400);
// Estimates on the course of today: from the Somme at Saint-Simon by Jussy to the Oise at Tergnier.
const crozat = { path: [[3.165, 49.769], [3.19, 49.742], [3.233, 49.716], [3.265, 49.69], [3.293, 49.662], [3.291, 49.636]], width: 300, id: 'crozat-canal-water', name: 'The Crozat Canal' };
// From above Miraumont by Hamel and Albert to the Somme at Corbie.
const ancre = { path: [[2.745, 50.1], [2.7, 50.08], [2.672, 50.06], [2.655, 50.03], [2.652, 50.003], [2.62, 49.975], [2.57, 49.945], [2.514, 49.918]], width: 300, id: 'ancre-water', name: 'The Ancre' };
// From Roye by Davenescourt, Pierrepont and Moreuil to the Somme at Amiens.
const avre = { path: [[2.79, 49.7], [2.7, 49.69], [2.6, 49.71], [2.545, 49.72], [2.5, 49.755], [2.483, 49.775], [2.44, 49.81], [2.39, 49.845], [2.345, 49.897]], width: 300, id: 'avre-water', name: 'The Avre' };
const water = [somme, oise, crozat, ancre, avre];

// Phases 1 to 4 share one view of the whole front, so the camera holds still while the armies move; phase 5 closes
// on Villers-Bretonneux, Amiens and the Avre.
const FRONT = [2.05, 49.52, 3.65, 50.42];
const CLOSE = [2.26, 49.715, 2.73, 49.935];

// The page keys the generator owns besides the plan: title, date, when, the zone of the day, and the sources.
const SOURCES = {
  michael35: 'Wikipedia, "Operation Michael", citing J. E. Edmonds, Military Operations France and Belgium 1918, vol. 1 (1935).',
  michael37: 'Wikipedia, "Operation Michael", citing J. E. Edmonds, Military Operations France and Belgium 1918, vol. 2 (1937), M. Middlebrook (1978), D. Zabecki (2004) and M. Marix Evans (2002).',
  spring: 'Wikipedia, "German spring offensive", citing E. Greenhalgh (2004) and P. Hart (2008).',
  doullens: 'Wikipedia, "Doullens Conference".',
  vb: 'Wikipedia, "First Battle of Villers-Bretonneux", citing C. Coulthard-Clark (1998).',
  awm: 'Australian War Memorial, "Operation Michael: The German Offensive of March 21 1918", 1918: Australians in France.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, zone, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1918/.plans/michael-1918.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, `zones: [${zone}]`, 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. Saint-Quentin, 21-23 March: the 18th Army breaks the Fifth Army and crosses the Somme and the canal ---
writePlan(page('020-michael-st-quentin', 'Michael: Saint-Quentin', '21–23 March 1918', '1918-03-21', 'german-1918-03-23', ['michael35', 'spring']), {
  bbox: FRONT,
  emblem: {
    water,
    units: [
      unit('german', 'infantry', [2.99, 50.23], 15000, 4500, 255, 'army-17', 'German 17th Army under Otto von Below, held in the Battle Zone north of the Flesquières salient'),
      unit('german', 'infantry', [3.24, 50.0], 17000, 4500, W, 'army-2', 'German 2nd Army under Georg von der Marwitz, held in the Battle Zone south of the salient'),
      unit('german', 'infantry', [3.36, 49.78], 18000, 5500, 245, 'army-18', 'German 18th Army under Oskar von Hutier, through the Fifth Army south-west of Saint-Quentin'),
      unit('british', 'infantry', [2.8, 50.2], 16000, 4500, 80, 'third-army', 'British Third Army under Julian Byng, its right drawn back to keep touch with the Fifth'),
      unit('british', 'infantry', [2.85, 49.87], 18000, 4500, 110, 'fifth-army', 'British Fifth Army under Hubert Gough, twelve divisions and three cavalry divisions, back behind the Somme'),
      unit('british', 'infantry', [2.99, 49.755], 4000, 2600, 60, 'div-36', 'British 36th Division, fallen back behind the Saint-Quentin canal on 22 March'),
      unit('british', 'infantry', [3.03, 49.69], 4000, 2600, 45, 'div-14', 'British 14th Division, broken at Jussy on 23 March and falling back'),
      unit('british', 'infantry', [3.12, 49.625], 7000, 2600, 40, 'iii-corps', 'British III Corps, back behind the Crozat Canal on 21 March, then pushed back from it'),
      unit('french', 'infantry', [3.04, 49.6], 9000, 3000, 40, 'french', 'French divisions sent by Philippe Pétain, three on 22 March, coming in on the southern flank'),
    ],
    arrows: [
      arrow('german', [[3.42, 49.82], [3.27, 49.79], [3.215, 49.745], [3.16, 49.71]], 1500, 'army-18', 'The 18th Army breaks through, crosses the Somme and the canal at Jussy, 21-23 March'),
      arrow('british', [[3.15, 49.87], [3.0, 49.875], [2.885, 49.87]], 1300, 'fifth-army', 'The Fifth Army falls back to the Somme, 22 March', 'dashed'),
      arrow('french', [[2.88, 49.53], [2.96, 49.56], [3.0, 49.585]], 1300, 'french', 'The first French divisions come into the battle, 22 March'),
      arrow('german', [[2.93, 50.16], [2.72, 50.25], [2.5, 50.33]], 600, 'order-17', "Ludendorff's order of 23 March: the 17th Army north-west on Arras and Saint-Pol"),
      arrow('german', [[2.93, 49.96], [2.7, 49.94], [2.46, 49.9]], 600, 'order-2', "Ludendorff's order of 23 March: the 2nd Army west along the Somme on Amiens"),
      arrow('german', [[3.08, 49.735], [2.95, 49.69], [2.86, 49.66]], 600, 'order-18', "Ludendorff's order of 23 March: the 18th Army south-west on Chaulnes and Noyon"),
    ],
  },
  markers: {
    'crozat-canal': mark([3.282, 49.672], 'Crozat Canal', 'III Corps falls back behind it, 21 March', 'british', 'map-pin'),
    jussy: mark([3.233, 49.716], 'Jussy', 'The 14th Division broken here, 23 March', 'german', 'swords'),
    'paris-guns-1918-03': mark([2.352, 48.857], 'Paris', 'Shelled by long-range guns since 21 March', 'french', 'map-pin'),
    'michael-st-quentin-tergnier': mark([3.301, 49.657], 'Tergnier', 'The 18th Army through the Battle Zone', 'german', 'map-pin', { rank: 1 }),
    'michael-st-quentin-hutier': mark([3.47, 49.74], 'Hutier', '18th Army breaks through', 'german'),
    'michael-st-quentin-gough': mark([2.9, 49.81], 'Gough', 'Fifth Army falls back', 'british'),
    'michael-st-quentin-petain': mark([3.06, 49.55], 'Pétain', 'Sends French divisions', 'french'),
  },
});

// --- 2. The Somme and Bapaume, 24-25 March: the line of the Somme lost, the Third Army swings back to the Ancre ---
writePlan(page('030-michael-the-somme', 'Michael: the Somme and Bapaume', '24–25 March 1918', '1918-03-24', 'german-1918-03-25', ['michael35', 'spring', 'doullens', 'awm']), {
  bbox: FRONT,
  emblem: {
    water,
    units: [
      unit('german', 'infantry', [2.92, 50.14], 14000, 4500, 255, 'army-17', 'German 17th Army under Otto von Below, in Bapaume on 25 March'),
      unit('german', 'infantry', [2.88, 49.97], 15000, 4500, W, 'army-2', 'German 2nd Army under Georg von der Marwitz, pressing the right of the Third Army'),
      unit('german', 'infantry', [3.02, 49.74], 16000, 5000, 240, 'army-18', 'German 18th Army under Oskar von Hutier, south of the Somme'),
      unit('british', 'infantry', [2.83, 50.28], 7000, 3000, E, 'xvii-corps', 'British XVII Corps of the Third Army, near its line of 21 March by Arras'),
      unit('british', 'infantry', [2.73, 50.2], 8000, 3000, 100, 'vi-corps', 'British VI Corps of the Third Army, the hinge of the swing'),
      unit('british', 'infantry', [2.645, 50.04], 9000, 3000, 110, 'v-corps', 'British V Corps of the Third Army, back beyond the Ancre; a gap of over 4 miles to VI Corps'),
      unit('british', 'infantry', [2.78, 49.83], 13000, 4000, 80, 'fifth-army', 'British Fifth Army under Hubert Gough, the line of the Somme lost'),
      unit('french', 'infantry', [2.86, 49.63], 14000, 4000, 45, 'french', 'French divisions sent by Philippe Pétain, twelve on 23 March and thirteen on 25/26 March'),
      unit('australian', 'infantry', [2.42, 50.13], 6000, 2500, 160, 'aus-divisions-3-4', '3rd and 4th Australian Divisions, on their way to the Amiens front'),
    ],
    arrows: [
      arrow('german', [[3.02, 49.98], [2.95, 49.975], [2.905, 49.97]], 1400, 'army-2', 'The 2nd Army presses the Third Army’s right without pause'),
      arrow('british', [[2.86, 50.06], [2.8, 50.0], [2.73, 50.025], [2.675, 50.04]], 1300, 'v-corps', 'V Corps swings back to Curlu, the Bazentins and High Wood, then beyond the Ancre', 'dashed'),
      arrow('german', [[3.04, 50.15], [2.97, 50.14], [2.935, 50.14]], 1300, 'army-17', 'The 17th Army takes Bapaume, 25 March'),
      arrow('british', [[2.95, 49.85], [2.87, 49.84], [2.815, 49.835]], 1300, 'fifth-army', 'The Fifth Army loses the line of the Somme, 24 March', 'dashed'),
      arrow('australian', [[2.37, 50.3], [2.4, 50.22], [2.415, 50.155]], 1200, 'aus-divisions-3-4', 'The 3rd and 4th Australian Divisions on their way from 25 March'),
    ],
  },
  markers: {
    bapaume: mark([2.85, 50.104], 'Bapaume', 'Given up on 24 March, taken on the 25th', 'german', 'map-pin'),
    'ancre-1918-03': mark([2.6, 49.963], 'The Ancre', 'The Third Army falls back beyond it, 25 March', 'british', 'map-pin'),
    'michael-the-somme-byng': mark([2.62, 50.2], 'Byng', 'Orders the Third Army back to the Ancre', 'british'),
    'michael-the-somme-gough': mark([2.72, 49.8], 'Gough', 'Fifth Army loses the Somme', 'british'),
    'michael-the-somme-marwitz': mark([3.0, 50.02], 'Marwitz', '2nd Army presses on', 'german'),
    'michael-the-somme-below': mark([3.04, 50.19], 'Below', '17th Army in Bapaume', 'german'),
  },
});

// --- 3. Doullens and Rosières, 26-27 March: the gap at Colincamps closed, Roye and Montdidier lost, Rosières held ---
writePlan(page('040-michael-rosieres', 'Michael: Doullens and Rosières', '26–27 March 1918', '1918-03-26', 'german-1918-03-27', ['michael35', 'doullens']), {
  bbox: FRONT,
  emblem: {
    water,
    units: [
      unit('german', 'infantry', [2.78, 50.13], 12000, 4000, 265, 'army-17', 'German 17th Army under Otto von Below, west of Bapaume'),
      unit('german', 'infantry', [2.79, 49.9], 13000, 4000, W, 'army-2', 'German 2nd Army under Georg von der Marwitz, astride the Somme towards Amiens'),
      unit('german', 'infantry', [2.72, 49.67], 14000, 4500, 250, 'army-18', 'German 18th Army under Oskar von Hutier, through Roye to Montdidier'),
      unit('british', 'infantry', [2.69, 50.25], 9000, 3500, E, 'third-army', 'British Third Army under Julian Byng, from Arras to the Ancre; Albert given up in the night of 26 March'),
      unit('new-zealand', 'infantry', [2.605, 50.07], 4500, 2600, 95, 'nz-division', 'New Zealand Division, closing the gap on the line Hamel-Serre'),
      unit('british', 'armour', [2.648, 50.103], 2600, 2500, 100, 'whippets', 'Twelve Whippet tanks of the 3rd Tank Battalion, in their first action'),
      unit('british', 'infantry', [2.67, 49.82], 8000, 2500, 80, 'xix-corps', 'British XIX Corps of the Fifth Army, holding round Rosières'),
      unit('french', 'infantry', [2.5, 49.68], 13000, 4000, 70, 'french', 'French divisions under Philippe Pétain, taking over the front south of Amiens; Montdidier lost on 27 March'),
    ],
    arrows: [
      arrow('british', [[2.612, 50.132], [2.625, 50.118], [2.632, 50.11]], 900, 'whippets', 'The Whippets come out of Colincamps, about 13:00 on 26 March'),
      arrow('british', [[2.74, 49.955], [2.68, 49.99], [2.63, 50.02]], 1200, 'third-army', 'The Third Army gives up Bray, the Somme crossings and Albert, 26-27 March', 'dashed'),
      arrow('german', [[2.86, 49.86], [2.79, 49.84], [2.725, 49.83]], 1300, 'army-2', 'German attacks on XIX Corps round Rosières from the north, east and north-west, 27 March'),
      arrow('german', [[2.9, 49.72], [2.79, 49.7], [2.68, 49.71], [2.6, 49.67]], 1400, 'army-18', 'The 18th Army takes Roye on 26 March, then Montdidier on the 27th'),
      arrow('french', [[2.58, 49.655], [2.54, 49.665]], 1100, 'french', 'The French lose Montdidier, 27 March', 'dashed'),
    ],
    clashes: [{ at: [2.715, 49.828], size: 1300 }, { at: [2.635, 50.075], size: 1100 }],
  },
  markers: {
    doullens: mark([2.341, 50.157], 'Doullens', 'Foch to co-ordinate the allies, 26 March', 'entente', 'flag'),
    colincamps: mark([2.605, 50.135], 'Colincamps', 'The gap closed, 26 March', 'british', 'map-pin'),
    albert: mark([2.65, 50.002], 'Albert', 'Given up in the night of 26 March', 'german', 'map-pin'),
    montdidier: mark([2.57, 49.648], 'Montdidier', 'Lost by the French, 27 March', 'german', 'map-pin'),
    rosieres: mark([2.71, 49.814], 'Rosières', 'XIX Corps fights here all day, 27 March', 'british', 'map-pin'),
    'michael-rosieres-roye': mark([2.787, 49.697], 'Roye', 'Taken early on 26 March', 'german', 'map-pin', { rank: 1 }),
  },
});

// --- 4. Mars at Arras, 28 March: the 17th Army thrown back before Vimy Ridge; the south of the salient at Montdidier ---
writePlan(page('050-michael-arras', 'Michael: Mars at Arras', '28 March 1918', '1918-03-28', 'german-1918-03-27', ['michael37', 'spring']), {
  bbox: FRONT,
  emblem: {
    water,
    units: [
      unit('german', 'infantry', [2.95, 50.29], 13000, 4500, W, 'army-17', 'German 17th Army under Otto von Below, attacking at Arras in Operation Mars'),
      unit('german', 'infantry', [2.62, 49.67], 13000, 4500, 250, 'army-18', 'German 18th Army under Oskar von Hutier, at Montdidier'),
      unit('british', 'infantry', [2.69, 50.31], 11000, 4000, E, 'third-army', 'British Third Army under Julian Byng, holding at Arras and Vimy Ridge'),
      unit('british', 'infantry', [2.6, 49.84], 10000, 3000, E, 'fifth-army', 'British Fifth Army, Henry Rawlinson in Hubert Gough’s place'),
      unit('french', 'infantry', [2.48, 49.66], 12000, 4000, 70, 'french', 'French divisions under Philippe Pétain, south of Amiens, facing Montdidier'),
    ],
    arrows: [
      arrow('german', [[3.03, 50.3], [2.9, 50.3], [2.83, 50.305]], 1600, 'army-17', 'Operation Mars: the 17th Army attacks the Third Army at Arras and is thrown back'),
    ],
    clashes: [{ at: [2.815, 50.305], size: 1800 }],
  },
  markers: {
    'vimy-ridge': mark([2.77, 50.375], 'Vimy Ridge', 'The northern anchor of the British line', 'british', 'map-pin'),
    'arras-mars': mark([2.78, 50.29], 'Arras', 'Mars thrown back here, 28 March', 'british', 'map-pin'),
    'michael-arras-below': mark([3.02, 50.24], 'Below', '17th Army attacks in Mars', 'german'),
    'michael-arras-byng': mark([2.6, 50.24], 'Byng', 'Third Army holds', 'british'),
    'michael-arras-montdidier': mark([2.57, 49.648], 'Montdidier', 'The southern point of the salient', 'german', 'map-pin'),
    'michael-arras-rawlinson': mark([2.5, 49.8], 'Rawlinson', 'Takes the Fifth Army from Gough', 'british'),
  },
});

// --- 5. Villers-Bretonneux, 30 March - 5 April: the last attacks east of Amiens, and the counter-attack of 4 April ---
// The line of 4 April before the town, north-west to south-east (020.37), at the end of the day: the 14th Division
// back by Le Hamel, the 9th Brigade's 35th Battalion, the counter-attack before the town with the 33rd and 34th
// Battalions on its flanks, the cavalry and the 18th Division back towards Hangard.
writePlan(page('060-michael-villers-bretonneux', 'Michael: Villers-Bretonneux', '30 March – 5 April 1918', '1918-03-30', 'german-1918-04-05', ['michael37', 'vb', 'spring', 'awm']), {
  bbox: CLOSE,
  emblem: {
    water,
    units: [
      unit('german', 'infantry', [2.69, 49.88], 9000, 2500, W, 'army-2', 'German 2nd Army under Georg von der Marwitz, attacking towards Amiens'),
      unit('german', 'infantry', [2.595, 49.91], 2800, 1000, 255, 'div-228', 'German 228th Division, driving the 14th Division back near Le Hamel'),
      unit('german', 'infantry', [2.568, 49.873], 2800, 1000, 260, 'div-9-bavarian-reserve', 'German 9th Bavarian Reserve Division, thrown back by the Australians'),
      unit('german', 'infantry', [2.545, 49.845], 2800, 1000, 265, 'div-guards-ersatz', 'German Guards Ersatz Division, forcing the 18th Division back'),
      unit('german', 'infantry', [2.515, 49.818], 2800, 1000, 280, 'div-19', 'German 19th Division, forcing the 18th Division back'),
      unit('german', 'infantry', [2.6, 49.75], 9000, 2500, 260, 'army-18', 'German 18th Army under Oskar von Hutier, attacking the French by the Avre'),
      unit('british', 'infantry', [2.556, 49.905], 2800, 900, 100, 'div-14', 'British 14th (Light) Division, fallen back near Le Hamel'),
      unit('australian', 'infantry', [2.545, 49.873], 1500, 800, 95, 'aus-9-brigade', 'Australian 9th Brigade under Henry Goddard, four battalions, its 35th Battalion in the line'),
      unit('australian', 'infantry', [2.528, 49.856], 2000, 800, 90, 'aus-counter-attack', 'Counter-attack under Goddard: the 36th Battalion, a company of the 35th and the British 6th London'),
      unit('australian', 'infantry', [2.551, 49.887], 1000, 800, 90, 'aus-flanks', 'The Australian 33rd and 34th Battalions on the flanks of the counter-attack'),
      unit('australian', 'infantry', [2.511, 49.842], 1000, 800, 110, 'aus-flanks', 'The Australian 33rd and 34th Battalions on the flanks of the counter-attack'),
      unit('british', 'cavalry', [2.498, 49.853], 1200, 800, 100, 'british-cavalry', 'British cavalry on the flanks of the counter-attack'),
      unit('british', 'infantry', [2.494, 49.822], 2800, 900, 80, 'div-18', 'British 18th (Eastern) Division, forced back in the afternoon of 4 April'),
      unit('french', 'infantry', [2.43, 49.745], 9000, 2500, 80, 'french', 'French divisions under Philippe Pétain, holding by the Avre'),
    ],
    arrows: [
      arrow('german', [[2.66, 49.83], [2.6, 49.83], [2.555, 49.825]], 900, 'army-2-hangard', 'The 2nd Army gains ground at Hangard Wood, 30 March'),
      arrow('german', [[2.67, 49.77], [2.58, 49.762], [2.475, 49.75]], 1100, 'army-18', 'The 18th Army renews its attack on the French, 30 March'),
      arrow('british', [[2.51, 49.83], [2.497, 49.825]], 600, 'div-18', 'The 18th Division forced back, afternoon of 4 April', 'dashed'),
      arrow('australian', [[2.49, 49.868], [2.505, 49.862], [2.52, 49.857]], 700, 'aus-counter-attack', 'The counter-attack of 4 April retakes the ground before Villers-Bretonneux'),
    ],
    clashes: [{ at: [2.556, 49.873], size: 700 }, { at: [2.537, 49.856], size: 700 }],
  },
  markers: {
    'villers-bretonneux-1918-04': mark([2.518, 49.868], 'Villers-Bretonneux', 'Held after the counter-attack of 4 April', 'australian', 'flag'),
    'avre-1918-04': mark([2.47, 49.79], 'The Avre', 'The 18th Army attacks the French here', 'french', 'map-pin'),
    'amiens-1918-04': mark([2.302, 49.894], 'Amiens', 'Not taken: the offensive ends on 5 April', 'british', 'flag'),
    'michael-villers-bretonneux-le-hamel': mark([2.584, 49.896], 'Le Hamel', 'The 14th Division falls back, 4 April', 'german', 'map-pin', { rank: 1 }),
    'michael-villers-bretonneux-goddard': mark([2.53, 49.888], 'Goddard', 'Orders the counter-attack', 'australian'),
    'michael-villers-bretonneux-marwitz': mark([2.73, 49.905], 'Marwitz', '2nd Army attacks', 'german'),
    'michael-villers-bretonneux-hutier': mark([2.65, 49.73], 'Hutier', '18th Army attacks the French', 'german'),
  },
});

console.log('michael-1918: wrote 5 phase pages');
