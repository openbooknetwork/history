// Writes the three phase pages of the Second Battle of the Marne, 15 July to 6 August 1918: page.yaml and
// markers.yaml of 021-023 in pages/040-the-second-marne. Change them here and run it again:
// `node content/ww1-west-1918/.plans/second-marne-1918.mjs` from the repo root.
//
// The plan is .plan/040-the-second-marne/battles/second-marne-1918.yaml. The battle runs on a front of 119 km from
// Château-Thierry almost to the Argonne (040.25), so the field is the whole Marne salient and Champagne east of
// Reims, one box on every phase, and the pieces are armies, corps and divisions. Their widths are no source's: the
// sources give the front of the attack (119 km), the bridgehead (about 6 km deep on 14 km, 040.33) and the
// shortening of the front (45 km, 040.49), and the plan marks the width of the counter-attack unknown. Each block is
// sized to read on a phone and kept within its army's sector; no text gives a width.
//
// Where each unit stands follows the plan and the fronts of the zones (shared/zones, drawn by zones.mjs): the front
// of 14 to 16 July (german-1918-07-16, the bridgehead either side of Dormans), of the evening of 19 July
// (german-1918-07-19, the line Berzy-le-Sec, Visigneux, Charentigny, Tigny, 040.43) and of 6 August
// (german-1918-08-06, the Aisne and the Vesle, 040.48). Each page shows the zone of the front at its end.
// Reconstructions, which no text speaks of: the French 73rd Division's place south of the Marne (from where it is
// attacked on 17 July, 040.34); the I and XI Corps' advance toward Vauxbuin and Chouy (their places in the order of
// 040.38 and the line of noon on 18 July, 040.42); the American 3rd Division's advance with the Sixth Army
// (040.33, 040.45). The places of the IV Corps beside the XXI Corps in the Fourth Army, of the Fourth Army's own
// block west of them, and of the British and Italian divisions in the valley of the Ardre are drawn within their
// army's front; no source read gives them closer.
//
// Water: the Marne and the Aisne from the ground file (Natural Earth, whose Aisne is named "Aire"); the Vesle along
// the line zones.mjs draws for it through Braine, Fismes and Jonchery, since Natural Earth lacks it. The Ourcq and
// the Ardre are left out: no source gives their courses and the markers carry the places.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/040-the-second-marne';
const PLAN = path.join(STORY, '.plan/040-the-second-marne/battles');

const bbox = [2.95, 48.9, 4.7, 49.5];
const G = 'german', F = 'french', US = 'american', GB = 'british', IT = 'italian';

// Sizes in kilometres; the emblem wants metres.
const U = (side, type, at, wKm, dKm, facing, id, name, extra = {}) =>
  ({ side, type, at, width: wKm * 1000, depth: dKm * 1000, facing, id, name, ...extra });
const A = (side, pts, wKm, id, name, style) => ({ side, path: pts, width: wKm * 1000, id, name, ...(style ? { style } : {}) });
const M = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(PLAN, 'second-marne-1918-ground.geojson'), 'utf8'));
const river = n => ground.features.find(f => f.properties.name === n && f.geometry.coordinates[0][0] < 4.5).geometry.coordinates;
const water = [
  { path: river('Marne'), width: 450, id: 'marne', name: 'The Marne' },
  { path: river('Aire'), width: 400, id: 'aisne', name: 'The Aisne' },
  { path: [[3.49, 49.395], [3.53, 49.345], [3.615, 49.32], [3.685, 49.31], [3.82, 49.29], [3.89, 49.275], [3.98, 49.255], [4.03, 49.25]],
    width: 300, id: 'vesle', name: 'The Vesle' },
];

// Places, by the modern map (the plan's ground).
const P = {
  soissons: [3.324, 49.381], fere: [3.516, 49.200],
  reims: [4.034, 49.258], dormans: [3.638, 49.074],
};

const SOURCES = {
  cmh: 'Mark E. McGeorge and Mark Watson, The Marne, 15 July–6 August 1918, U.S. Army Center of Military History (2018).',
  soissons: 'Wikipedia, "Battle of Soissons (1918)", after the German records in Lanza (1923) and the records of the U.S. Army Center of Military History.',
  marne: '"Second Battle of the Marne", Wikipedia, after D. T. Zabecki and E. Wyrall.',
  spring: '"German spring offensive", Wikipedia, after B. H. Liddell Hart and D. T. Zabecki.',
  goldenberg: 'Richard Goldenberg, "National Guardsmen of the Rainbow Division stopped Germans cold in 1918 battle", army.mil (2018).',
  abmc: 'American Battle Monuments Commission, WWI battlefield tours: the Aisne-Marne offensive.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, zone, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1918/.plans/second-marne-1918.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, `zones: [${zone}]`, 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// The units that stand in the same place on the first two pages: east of Reims the front of the end of the attack
// holds through the counter-attack (040.30, 040.32).
const fifthArmy = U(F, 'infantry', [3.93, 49.165], 14, 4, 300, 'fifth-army', 'French Fifth Army under Henri Berthelot, on the east side of the salient along the Ardre');
const thirdArmy = name => U(G, 'infantry', [4.38, 49.226], 24, 3, 180, 'third-army', name);
const fourthArmy = name => U(F, 'infantry', [4.165, 49.205], 8, 3, 330, 'fourth-army', name);

// --- 1. the German attack, 15-17 July: east of Reims the attack breaks on the main line; west of it the Seventh
// Army crosses the Marne either side of Dormans. The blocks stand where they are on the evening of 16 July, the
// front of german-1918-07-16. ---
writePlan(page('021-second-marne-the-german-attack', 'The Second Marne: the German attack', '15–17 July 1918', '1918-07-15',
  'german-1918-07-16', ['cmh', 'marne', 'spring', 'goldenberg', 'abmc']), {
  bbox,
  emblem: {
    water,
    units: [
      U(G, 'infantry', [3.19, 49.30], 20, 5, 270, 'ninth-army', 'German 9th Army under Johannes von Eben: three corps of three divisions and four in reserve, on the west side of the salient'),
      U(G, 'infantry', [3.645, 49.05], 16, 4.5, 180, 'seventh-army', 'German 7th Army under Max von Boehn, with nearly half the guns of the offensive: elements of six divisions south of the Marne by 16 July'),
      thirdArmy('German 3rd Army under Karl von Einem: of the 22 divisions east of Reims, elements of at least six against the American 42nd Division'),
      U(F, 'infantry', [3.06, 49.28], 20, 5, 90, 'tenth-army', 'French Tenth Army under Charles Mangin, gathering in the Forest of Retz: 22 infantry and 3 cavalry divisions, 1,500 guns'),
      U(US, 'infantry', [3.462, 49.058], 5, 3, 335, 'us-3rd-division', 'American 3rd Division on the Marne from Château-Thierry to the Surmelin, the 38th Infantry on its right'),
      U(F, 'infantry', [3.585, 48.99], 13, 3.5, 0, 'sixth-army', 'French Sixth Army under Jean Degoutte, on the Marne and south of the bridgehead'),
      U(F, 'infantry', [3.745, 49.003], 5, 3, 330, 'french-73rd-division', 'French 73rd Division, south of the Marne'),
      fifthArmy,
      fourthArmy('French Fourth Army under Henri Gouraud, holding its main line several kilometres behind an emptied front line'),
      U(F, 'infantry', [4.305, 49.193], 10, 3, 0, 'iv-corps', 'French IV Corps of the Fourth Army, on the main line'),
      U(F, 'infantry', [4.475, 49.178], 10, 3, 0, 'xxi-corps', 'French XXI Corps of the Fourth Army: the French 13th and 170th Divisions'),
      U(US, 'infantry', [4.475, 49.143], 6, 3, 0, 'us-42nd-division', 'American 42nd Division behind the XXI Corps, about 30 km east of Reims'),
    ],
    arrows: [
      A(F, [[4.29, 49.207], [4.30, 49.222], [4.315, 49.236]], 1.2, 'iv-corps-raid', 'The IV Corps raids the German trenches at 20:00 on 14 July and brings in 27 prisoners'),
      A(F, [[4.16, 49.22], [4.19, 49.245], [4.22, 49.262]], 1.6, 'fourth-army-guns', 'The French guns open on the German assembly areas from 23:30 on 14 July', 'fire'),
      A(G, [[4.40, 49.262], [4.405, 49.235], [4.42, 49.196]], 2.4, 'third-army-attack', 'The 3rd Army attacks at 03:50 on 15 July, takes the forward zone and is stopped on the main line'),
      A(G, [[3.62, 49.125], [3.63, 49.095], [3.64, 49.07]], 2.4, 'seventh-army-crossing', 'The 7th Army crosses the Marne from 02:10 on 15 July, in boats and rafts and on bridges'),
      A(G, [[3.70, 49.05], [3.725, 49.035], [3.74, 49.018]], 1.4, 'seventh-army-last-attack', 'A last German attack on the French 73rd Division, on the morning of 17 July'),
    ],
    clashes: [{ at: [4.39, 49.207], size: 2500 }, { at: [3.515, 49.075], size: 1800 }, { at: [3.60, 49.016], size: 2200 }, { at: [3.74, 49.022], size: 1500 }],
  },
  markers: {
    'second-marne-the-german-attack-einem': M([4.25, 49.255], 'Einem', '3rd Army', G),
    'second-marne-the-german-attack-gouraud': M([4.15, 49.165], 'Gouraud', 'Fourth Army', F),
    'second-marne-the-german-attack-boehn': M([3.64, 49.14], 'Boehn', '7th Army', G),
    'second-marne-the-german-attack-degoutte': M([3.56, 48.945], 'Degoutte', 'Sixth Army', F),
    'second-marne-the-german-attack-mangin': M([3.06, 49.165], 'Mangin', 'Tenth Army', F),
    'second-marne-the-german-attack-reims': M(P.reims, 'Reims', 'The Germans strike on both sides', F, 'landmark'),
    'second-marne-the-german-attack-dormans': M(P.dormans, 'Dormans', 'The German bridgehead, 15 July', G, 'flag'),
  },
});

// --- 2. the counter-attack, 18-19 July: the Tenth Army strikes the west side of the salient with no bombardment,
// the Sixth beside it. The blocks stand on the line of the evening of 19 July, the front of german-1918-07-19. ---
writePlan(page('022-second-marne-the-counter-attack', 'The Second Marne: the counter-attack', '18–19 July 1918', '1918-07-18',
  'german-1918-07-19', ['soissons', 'cmh', 'spring', 'abmc']), {
  bbox,
  emblem: {
    water,
    units: [
      U(G, 'infantry', [3.365, 49.30], 20, 4, 270, 'ninth-army', 'German 9th Army under Johannes von Eben, pushed back from the Forest of Retz, holding Soissons'),
      U(G, 'infantry', [3.47, 49.135], 16, 4, 225, 'seventh-army', 'German 7th Army under Max von Boehn, its troops back north of the Marne'),
      U(F, 'infantry', [3.225, 49.375], 4, 3, 100, 'i-corps', 'French I Corps of the Tenth Army: the 69th and 153rd Divisions'),
      U(US, 'infantry', [3.28, 49.339], 3, 3, 95, 'us-1st-division', 'American 1st Division of the XX Corps'),
      U(F, 'infantry', [3.268, 49.311], 3, 3, 95, 'moroccan-1st-division', 'Moroccan 1st Division of the XX Corps, between the two American divisions'),
      U(US, 'infantry', [3.268, 49.27], 3, 3, 95, 'us-2nd-division', 'American 2nd Division of the XX Corps, by Tigny'),
      U(F, 'infantry', [3.245, 49.232], 4.5, 3, 90, 'xxx-corps', 'French XXX Corps of the Tenth Army: the 38th and 48th Divisions'),
      U(F, 'infantry', [3.235, 49.18], 4.5, 3, 90, 'xi-corps', 'French XI Corps of the Tenth Army: the 128th and 41st Divisions'),
      U(F, 'infantry', [3.205, 49.305], 8, 3, 95, 'xx-corps', 'French XX Corps under General Berdoulat, behind its three divisions: the American 1st, the Moroccan 1st and the American 2nd'),
      U(F, 'armour', [3.195, 49.232], 4, 3, 90, 'tank-brigade-2', 'French 2nd Tank Brigade with the Tenth Army: 324 tanks, 225 on the field on 18 July'),
      U(US, 'infantry', [3.15, 49.28], 5, 3, 90, 'us-iii-corps', 'American III Corps, in reserve behind the Tenth Army'),
      U(F, 'infantry', [3.29, 49.065], 10, 3, 40, 'sixth-army', 'French Sixth Army under Jean Degoutte, south of the Tenth Army, with 154 tanks'),
      fifthArmy,
      thirdArmy('German 3rd Army under Karl von Einem, east of Reims, stopped before the French main line'),
      fourthArmy('French Fourth Army under Henri Gouraud, east of Reims, on its main line'),
    ],
    arrows: [
      A(F, [[3.12, 49.385], [3.17, 49.38], [3.205, 49.376]], 1.6, 'i-corps', 'The I Corps advances on the Tenth Army’s north flank toward Vauxbuin'),
      A(F, [[3.10, 49.335], [3.17, 49.345], [3.25, 49.34]], 2.6, 'xx-corps', 'The XX Corps under Berdoulat attacks at 04:35 on 18 July in the middle of the Tenth Army, behind a rolling barrage and the tanks'),
      A(F, [[3.13, 49.20], [3.17, 49.19], [3.215, 49.183]], 1.6, 'xi-corps', 'The XI Corps advances on the Tenth Army’s south flank toward Chouy'),
      A(F, [[3.20, 49.03], [3.24, 49.045], [3.265, 49.055]], 2, 'sixth-army-attack', 'The Sixth Army attacks after a half-hour bombardment'),
      A(G, [[3.66, 49.035], [3.655, 49.075], [3.62, 49.11]], 2, 'seventh-army-back', 'Ordered on the night of 18 July, the 7th Army brings its troops back over the Marne', 'dashed'),
    ],
    clashes: [{ at: [3.305, 49.335], size: 1500 }, { at: [3.29, 49.29], size: 1600 }, { at: [3.29, 49.255], size: 1500 }],
  },
  markers: {
    'second-marne-the-counter-attack-mangin': M([3.12, 49.235], 'Mangin', 'Tenth Army attacks 18 July', F),
    'second-marne-the-counter-attack-eben': M([3.43, 49.34], 'Eben', '9th Army', G),
    'second-marne-the-counter-attack-boehn': M([3.52, 49.18], 'Boehn', '7th Army', G),
    'second-marne-the-counter-attack-degoutte': M([3.23, 49.105], 'Degoutte', 'Sixth Army', F),
    'second-marne-the-counter-attack-soissons': M(P.soissons, 'Soissons', 'Rail junction of the salient', G, 'landmark'),
  },
});

// --- 3. the retreat, 20 July-6 August: the Germans give up the salient by stages to the Vesle. The blocks stand
// where they are on 6 August, the front of german-1918-08-06; the British and Italians in the Ardre valley, where
// they attack in the last days of July. ---
writePlan(page('023-second-marne-the-retreat', 'The Second Marne: the retreat to the Vesle', '20 July – 6 August 1918', '1918-07-20',
  'german-1918-08-06', ['cmh', 'soissons', 'marne', 'spring', 'abmc']), {
  bbox,
  emblem: {
    water,
    units: [
      U(G, 'infantry', [3.36, 49.432], 16, 3.5, 180, 'ninth-army', 'German 9th Army under Johannes von Eben, back over the Aisne'),
      U(G, 'infantry', [3.73, 49.36], 18, 3.5, 195, 'seventh-army', 'German 7th Army under Max von Boehn, back behind the Vesle'),
      U(F, 'infantry', [3.375, 49.352], 12, 3, 20, 'tenth-army', 'French Tenth Army under Charles Mangin, on the Aisne and the Vesle'),
      U(F, 'infantry', [3.60, 49.288], 13, 3, 10, 'sixth-army', 'French Sixth Army under Jean Degoutte, on the Vesle'),
      U(US, 'infantry', [3.555, 49.245], 5, 3, 10, 'us-3rd-division', 'American 3rd Division, forward with the Sixth Army'),
      U(F, 'infantry', [3.90, 49.235], 10, 3, 330, 'fifth-army', 'French Fifth Army under Henri Berthelot, on the Vesle west of Reims'),
      U(GB, 'infantry', [3.795, 49.197], 4, 3, 300, 'british-51st-division', 'British 51st (Highland) Division, attacking down the Ardre with the Fifth Army'),
      U(GB, 'infantry', [3.835, 49.163], 4, 3, 300, 'british-62nd-division', 'British 62nd (West Riding) Division, attacking down the Ardre beside the 51st'),
      U(IT, 'infantry', [3.885, 49.128], 5, 3, 300, 'italian-corps', 'Italian corps, attacking down the Ardre beside the two British divisions'),
    ],
    arrows: [
      A(G, [[3.52, 49.16], [3.58, 49.26], [3.70, 49.335]], 2.4, 'seventh-army-retreat', 'The 7th Army withdraws by stages from the night of 19 to 20 July, stands on the Ourcq, and falls back to the Vesle', 'dashed'),
      A(G, [[3.36, 49.36], [3.355, 49.39], [3.36, 49.414]], 1.8, 'ninth-army-retreat', 'The 9th Army draws back to the Aisne and the Vesle in the night of 1 to 2 August, and leaves Soissons on 2 August', 'dashed'),
      A(F, [[3.26, 49.27], [3.33, 49.30], [3.37, 49.335]], 2.2, 'tenth-army-advance', 'The Tenth Army presses east; on 1 August it attacks again by Grand-Rozoy'),
      A(F, [[3.48, 49.09], [3.54, 49.17], [3.585, 49.27]], 2.2, 'sixth-army-advance', 'The Sixth Army follows north over the Marne toward Fère-en-Tardenois and the Vesle'),
      A(F, [[3.95, 49.15], [3.87, 49.195], [3.81, 49.23]], 2, 'ardre-attack', 'The Fifth Army, with the British and Italians, attacks west down the valley of the Ardre'),
    ],
  },
  markers: {
    'second-marne-the-retreat-mangin': M([3.25, 49.335], 'Mangin', 'Tenth Army', F),
    'second-marne-the-retreat-degoutte': M([3.49, 49.29], 'Degoutte', 'Sixth Army', F),
    'second-marne-the-retreat-berthelot': M([3.99, 49.205], 'Berthelot', 'Fifth Army, along the Ardre', F),
    'second-marne-the-retreat-boehn': M([3.80, 49.395], 'Boehn', '7th Army', G),
    'second-marne-the-retreat-soissons': M(P.soissons, 'Soissons', 'The last Germans leave, 2 August', F, 'landmark'),
    'second-marne-the-retreat-fere': M(P.fere, 'Fère-en-Tardenois', 'The German stand on the Ourcq', F, 'map-pin'),
    'second-marne-the-retreat-reims': M(P.reims, 'Reims', 'The Vesle front ends here, 6 August', F, 'landmark'),
  },
});

console.log('second-marne-1918: bbox', JSON.stringify(bbox));
