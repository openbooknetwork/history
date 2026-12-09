// Writes the two phase pages of the Chemin des Dames, 16–20 April 1917: page.yaml, markers.yaml. Change them here
// and run it again: `node content/ww1-west-1917/.plans/chemin-des-dames-1917.mjs` from the repo root.
//
// The plan is .plan/020-arras-and-the-chemin-des-dames/battles/chemin-des-dames-1917.yaml. Both phases share one
// view, from Laffaux in the west to Aubérive in the east, so the camera holds still while the Fourth Army joins in.
// No frame: the field runs about 75 km, and the blocks are placed by their [lon, lat] directly, at the villages,
// woods and hills the plan names. A block stands where the unit is at the end of its phase; the arrows give the
// moves of the phase. Facing is in compass degrees: the French face north, north-east on the Fifth Army's right
// and east on the Sixth Army's flank at Laffaux; the Germans face them. On a phone an icon covers some 7 km of this
// field, so an icon on the line covers the blocks under it there: the blocks stand where the plan puts them, the
// German line closed through Craonne and the groups on the hills' north slopes, and no block moves for an icon
// (the battle auditor's rounds 3 to 5).
//
// Reconstructions, which no text speaks of: the place of the Tenth Army behind the Fifth and Sixth, south of the
// Aisne; the sector of the German 1st Army north of Reims, from Brimont to opposite Courcy; the north-east facing of
// the Fifth Army's right. The taking and loss of Mont des Singes (a reconstructed move of I Colonial Corps) is not
// drawn. The plan gives no frontage: every width is unknown and picked to read on the map; no text gives one. The
// German 7th Army stands in pieces that share its id, along the bends of its line.
//
// The water: the Aisne from the plan's ground file (Natural Earth, which labels the feature "Aire" with the names
// Aisne and Oise; its course is the Aisne's, by Soissons, Berry-au-Bac and Rethel). The Ailette, the Miette and the
// Suippe were found by no source of shapes and are estimates, as the plan describes them.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/020-arras-and-the-chemin-des-dames';
const GROUND = path.join(STORY, '.plan/020-arras-and-the-chemin-des-dames/battles/chemin-des-dames-1917-ground.geojson');

const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the water, the same on both phases ---
const r5 = c => [+c[0].toFixed(5), +c[1].toFixed(5)];
const aisne = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features[0].geometry.coordinates.map(r5);
const water = [
  { path: aisne, width: 120, id: 'aisne', name: 'The Aisne' },
  { path: [[3.38, 49.52], [3.45, 49.505], [3.52, 49.5], [3.6, 49.495], [3.68, 49.488], [3.75, 49.481], [3.81, 49.477]], width: 60, id: 'ailette', name: 'The Ailette, behind the ridge' },
  { path: [[3.8, 49.46], [3.83, 49.445], [3.86, 49.425], [3.885, 49.408]], width: 40, id: 'miette', name: 'The Miette' },
  { path: [[4.47, 49.25], [4.44, 49.216], [4.42, 49.2], [4.39, 49.176], [4.36, 49.156]], width: 50, id: 'suippe', name: 'The Suippe at Aubérive' },
];

// One view for both phases, from Laffaux to Aubérive and from the Ailette to south of the hills.
const bbox = [3.36, 49.14, 4.47, 49.53];

// --- units that stand the same in both phases ---
const russians = unit('russian', 'infantry', [3.998, 49.322], 2500, 1800, 70, 'russian-1st-brigade', 'Russian 1st Brigade with Mazel’s Fifth Army: Courcy taken');
const tenthArmy = unit('french', 'infantry', [3.7, 49.33], 14000, 3000, 0, 'tenth-army', 'French Tenth Army under Duchêne, waiting to pass through the gap');
const firstArmy = unit('german', 'infantry', [4.045, 49.32], 6000, 2000, 250, 'german-1st-army', 'German 1st Army under Fritz von Below, north of Reims');
const seventhSouth = unit('german', 'infantry', [4.012, 49.385], 6000, 2000, 250, 'german-7th-army', 'German 7th Army under Max von Boehn, from the Aisne to Berméricourt');

const SOURCES = {
  bean: 'C. E. W. Bean, The A.I.F. in France: 1917, Official History of Australia in the War of 1914–1918, vol. IV (1933), ch. XI.',
  aisne: 'Wikipedia, "Second Battle of the Aisne".',
  hills: 'Wikipedia, "Battle of the Hills".',
  nivelle: 'Wikipedia, "Nivelle offensive".',
  fasse: 'Alexander Fasse, Im Zeichen des „Tankdrachen“, doctoral thesis, Humboldt-Universität zu Berlin (2007), ch. 6.5.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1917/.plans/chemin-des-dames-1917.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. 16 April: the Fifth and Sixth Armies take the first German line and little more ---
const P1 = 'chemin-des-dames-16-april';
writePlan(page(`050-${P1}`, 'The Chemin des Dames: 16 April', '16 April 1917', '1917-04-16', ['bean', 'aisne', 'nivelle']), {
  bbox,
  emblem: {
    water,
    units: [
      unit('french', 'infantry', [3.392, 49.445], 5000, 2000, 75, 'i-colonial-corps', 'French I Colonial Corps, Mangin’s Sixth Army: a few hundred yards gained near Laffaux'),
      unit('french', 'infantry', [3.585, 49.436], 6000, 2000, 0, 'xx-corps', 'French XX Corps, Mangin’s Sixth Army: its 153rd Division on the Chemin des Dames south of Courtecon'),
      unit('french', 'infantry', [3.69, 49.424], 5500, 2000, 0, 'ii-colonial-corps', 'French II Colonial Corps, Mangin’s Sixth Army: stopped after half a mile, west of Oulches'),
      unit('french', 'infantry', [3.77, 49.43], 4500, 2000, 0, 'i-corps', 'French I Corps, Mazel’s Fifth Army: on the German support line below Craonne'),
      unit('french', 'armour', [3.835, 49.421], 2500, 1800, 30, 'french-tanks', 'French tanks with Mazel’s Fifth Army, 132 (Bean): shot to pieces south of the Miette'),
      unit('french', 'infantry', [3.895, 49.433], 4000, 2000, 10, 'fifth-army-42nd-69th', 'French 42nd and 69th Divisions, Mazel’s Fifth Army: on the German second position north of Berry-au-Bac'),
      unit('french', 'infantry', [3.962, 49.385], 6000, 2000, 70, 'fifth-army-bermericourt', 'Divisions of Mazel’s Fifth Army between the Aisne and Berméricourt: thrown back to their start line'),
      russians,
      tenthArmy,
      unit('french', 'infantry', [4.345, 49.193], 11000, 2000, 0, 'fourth-army', 'French Fourth Army, Pétain’s army group: VIII, XVII and XII Corps, waiting to attack the hills'),
      unit('german', 'infantry', [3.437, 49.46], 5000, 2000, 255, 'german-7th-army', 'German 7th Army under Max von Boehn, at Laffaux'),
      unit('german', 'infantry', [3.63, 49.462], 23000, 2000, 180, 'german-7th-army', 'German 7th Army under Max von Boehn, on the Chemin des Dames'),
      unit('german', 'infantry', [3.88, 49.458], 11500, 2000, 190, 'german-7th-army', 'German 7th Army under Max von Boehn, from Craonne to the Aisne'),
      seventhSouth,
      firstArmy,
      unit('german', 'infantry', [4.35, 49.229], 12000, 2000, 180, 'german-3rd-army', 'German 3rd Army in the Moronvilliers hills: seven divisions in line and two in reserve'),
    ],
    arrows: [
      arrow('french', [[3.6, 49.415], [3.615, 49.432], [3.635, 49.45]], 700, 'xx-corps-advance', 'The 153rd Division reaches the Chemin des Dames south of Courtecon'),
      arrow('french', [[3.83, 49.43], [3.85, 49.44], [3.862, 49.448]], 600, 'french-tanks-attack', 'The French tanks attack from the Bois de Beau Marais and few reach the German line'),
      arrow('french', [[3.9, 49.405], [3.9, 49.425], [3.9, 49.446]], 700, 'fifth-army-42nd-69th-advance', 'The 42nd and 69th Divisions reach the German second position'),
      arrow('german', [[4.025, 49.395], [4.0, 49.38], [3.98, 49.372]], 700, 'german-7th-army-counter-attack', 'German counter-attacks take back Berméricourt'),
    ],
    clashes: [{ at: [3.418, 49.452], size: 1800 }, { at: [3.785, 49.448], size: 1800 }, { at: [3.9, 49.447], size: 1800 }, { at: [3.988, 49.378], size: 1800 }],
  },
  markers: {
    [`${P1}-mangin`]: mark([3.5, 49.405], 'Mangin', 'Sixth Army: little gained', 'french'),
    [`${P1}-mazel`]: mark([3.86, 49.395], 'Mazel', 'Fifth Army: 7,000 prisoners', 'french'),
    [`${P1}-duchene`]: mark([3.7, 49.3], 'Duchêne', 'Tenth Army waits for the gap', 'french'),
    [`${P1}-boehn`]: mark([3.63, 49.545], 'Boehn', 'German 7th Army holds the ridge', 'german'),
    [`${P1}-below`]: mark([4.09, 49.33], 'Fritz von Below', 'German 1st Army', 'german'),
    [`${P1}-craonne`]: mark([3.792, 49.444], 'Craonne', 'German guns directed from here', 'german', 'mountain'),
  },
});

// --- 2. The hills of Champagne, 17–20 April: the Fourth Army takes part of the hills; the Sixth closes up to the
// Siegfried position ---
const P2 = 'chemin-des-dames-the-hills';
writePlan(page(`060-${P2}`, 'The Chemin des Dames: the hills of Champagne', '17–20 April 1917', '1917-04-17', ['bean', 'aisne', 'hills', 'nivelle', 'fasse']), {
  bbox,
  emblem: {
    water,
    units: [
      unit('french', 'infantry', [3.56, 49.448], 22000, 2000, 10, 'sixth-army', 'French Sixth Army under Mangin: closed up to the Siegfried position from Laffaux Mill to Courtecon'),
      unit('french', 'infantry', [3.81, 49.435], 11500, 2000, 0, 'fifth-army', 'French Fifth Army under Mazel, from Oulches to Craonne and north of Berry-au-Bac: little gained'),
      unit('french', 'infantry', [3.966, 49.38], 7500, 2000, 70, 'fifth-army', 'French Fifth Army under Mazel, from the Aisne towards Courcy'),
      russians,
      tenthArmy,
      unit('french', 'infantry', [4.295, 49.213], 3300, 1800, 0, '34th-division', 'French 34th Division, Fourth Army: the top of Mont Blond and a foothold on Mont Cornillet'),
      unit('french', 'infantry', [4.35, 49.213], 4200, 1800, 0, 'xvii-corps', 'French XVII Corps, Fourth Army: the summit of Le Téton and a hold on Mont Haut'),
      unit('french', 'infantry', [4.401, 49.203], 2600, 1800, 340, 'moroccan-division', 'Moroccan Division, Fourth Army: Mont sans Nom taken on 17 April'),
      unit('german', 'infantry', [3.55, 49.478], 18000, 2000, 190, 'german-7th-army', 'German 7th Army under Max von Boehn, on the Siegfried position from Laffaux Mill to Courtecon'),
      unit('german', 'infantry', [3.82, 49.459], 19000, 2000, 185, 'german-7th-army', 'German 7th Army under Max von Boehn, from Courtecon to the Aisne'),
      seventhSouth,
      firstArmy,
      unit('german', 'infantry', [4.31, 49.239], 6000, 2000, 180, 'group-prosnes', 'German Group Prosnes, 3rd Army: 14th Reserve, 29th, 214th and 58th Divisions, the 32nd in reserve'),
      unit('german', 'infantry', [4.398, 49.232], 5000, 2000, 190, 'group-py', 'German Group Py, 3rd Army: 30th, 239th and 54th Reserve Divisions, the 23rd in reserve'),
      unit('german', 'infantry', [4.31, 49.268], 6000, 2000, 180, 'german-5th-6th-divisions', 'German 5th and 6th Divisions, brought up to counter-attack'),
    ],
    arrows: [
      arrow('french', [[3.56, 49.395], [3.56, 49.42], [3.565, 49.455]], 900, 'sixth-army-advance', 'The Sixth Army goes forward about 4 miles to the Siegfried position'),
      arrow('german', [[3.45, 49.44], [3.452, 49.455], [3.455, 49.47]], 700, 'german-7th-army-withdrawal', 'The Germans fall back in a rush from Braye, Condé and Laffaux, leaving guns behind', 'dashed'),
      arrow('french', [[4.295, 49.196], [4.297, 49.21], [4.3, 49.228]], 600, '34th-division-attack', 'The 34th Division takes Mont Cornillet and Mont Blond'),
      arrow('french', [[4.355, 49.196], [4.358, 49.21], [4.362, 49.226]], 600, 'xvii-corps-attack', 'XVII Corps climbs Mont Haut and Le Téton'),
      arrow('french', [[4.405, 49.188], [4.402, 49.2], [4.395, 49.218]], 600, 'moroccan-division-attack', 'The Moroccan Division takes Mont sans Nom'),
      arrow('german', [[4.31, 49.258], [4.31, 49.245], [4.305, 49.226]], 600, 'german-5th-6th-divisions-counter-attack', 'The counter-attack of 19 April between Nauroy and Moronvilliers'),
    ],
    clashes: [{ at: [3.6, 49.465], size: 1800 }, { at: [3.83, 49.448], size: 1800 }, { at: [4.3, 49.227], size: 1500 }, { at: [4.37, 49.224], size: 1500 }],
  },
  markers: {
    [`${P2}-mangin`]: mark([3.47, 49.41], 'Mangin', 'Sixth Army: about 4 miles gained', 'french'),
    [`${P2}-mazel`]: mark([3.84, 49.405], 'Mazel', 'Fifth Army gains little', 'french'),
    [`${P2}-boehn`]: mark([3.6, 49.545], 'Boehn', 'German 7th Army falls back', 'german'),
    [`${P2}-petain`]: mark([4.345, 49.158], 'Pétain', 'Fourth Army takes some hills', 'french'),
    [`${P2}-mont-cornillet`]: mark([4.3, 49.226], 'Mont Cornillet', 'A foothold taken', 'french', 'mountain'),
    [`${P2}-mont-sans-nom`]: mark([4.395, 49.217], 'Mont sans Nom', 'Taken on 17 April', 'french', 'mountain'),
  },
});

console.log('chemin-des-dames-1917: 2 phase pages, bbox', JSON.stringify(bbox));
