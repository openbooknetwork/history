// Writes the two phase pages of the Battle of Arras, 9 to 14 April 1917: page.yaml, markers.yaml. Change them here
// and run it again: `node content/ww1-west-1917/.plans/arras-1917.mjs` from the repo root.
//
// The plan is .plan/020-arras-and-the-chemin-des-dames/battles/arras-1917.yaml. The places are the villages, hills
// and rivers the plan names, at their real sites. A block stands where the unit is at the end of its phase, and the
// arrows give the moves of the phase. Reconstructions, which no text speaks of:
// - the Third Army's right (third-army-south) south of the Cambrai road on 9 April, from the phase after (020.25);
// - on 10 April the 79th Reserve Division pulling back from Hill 145 and the 4th Canadian Division taking its crest
//   (020.16 names neither), VI Corps taking Feuchy (020.13 names no division), and the 37th Division pushing on to
//   Monchy-le-Preux (020.18 names no division);
// - the line of the front between the places, the course of the Hindenburg Line south of Wancourt and round the
//   re-entrant between Bullecourt and Quéant, and the places of the German reserves behind Douai;
// - the Scarpe and the Cojeul: no ground file was written (the plan's ground), and both are drawn from the places
//   they pass, the Scarpe east from Arras between Athies and Feuchy and past Fampoux, the Cojeul past Héninel and
//   Wancourt.
// The plan gives no division's frontage: every width is unknown and picked to read on the map, from the front of
// about 14½ miles for the 14 divisions of 9 April; no text gives one.
//
// No frame: the field runs 25 km from Vimy Ridge to Bullecourt, and the blocks are placed by their [lon, lat]
// directly. The British face east (the Australians at Bullecourt north-east), the Germans west (facing in compass
// degrees).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/020-arras-and-the-chemin-des-dames';

const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- places, at their real sites ---
const PL = {
  hill145: [2.774, 50.379], pimple: [2.757, 50.398], vimy: [2.810, 50.372], thelus: [2.800, 50.355],
  athies: [2.843, 50.305], fampoux: [2.873, 50.303], monchy: [2.893, 50.275], wancourt: [2.871, 50.250],
  bullecourt: [2.928, 50.192], queant: [2.983, 50.177], douai: [3.080, 50.370],
};

// --- the ground, the same on both phases: the rivers drawn from the places, and the Hindenburg Line in the south ---
const water = [
  { path: [[2.700, 50.299], [2.740, 50.298], [2.770, 50.297], [2.790, 50.298], [2.810, 50.300], [2.830, 50.300], [2.848, 50.299],
    [2.873, 50.297], [2.890, 50.296], [2.910, 50.298], [2.935, 50.309], [2.965, 50.322], [2.995, 50.331], [3.035, 50.346], [3.090, 50.368]],
    width: 50, id: 'scarpe', name: 'The Scarpe' },
  { path: [[2.720, 50.212], [2.760, 50.218], [2.800, 50.228], [2.835, 50.235], [2.858, 50.241], [2.869, 50.249], [2.886, 50.255],
    [2.905, 50.261], [2.935, 50.268], [2.965, 50.272]],
    width: 25, id: 'cojeul', name: 'The Cojeul' },
];
const works = [
  { side: 'german', style: 'trench', width: 60, id: 'hindenburg-line', name: 'The Hindenburg Line, from Wancourt to the re-entrant between Bullecourt and Quéant',
    path: [[2.866, 50.253], [2.882, 50.236], [2.900, 50.219], [2.915, 50.205], [2.930, 50.199], [2.950, 50.205], [2.968, 50.197], [2.982, 50.184], [2.995, 50.170]] },
];
const bbox = [2.70, 50.155, 3.10, 50.415];

const SOURCES = {
  bean8: 'C. E. W. Bean, The A.I.F. in France: 1917, Official History of Australia in the War of 1914–1918, vol. IV (1933), ch. VIII.',
  bean9: 'C. E. W. Bean, The A.I.F. in France: 1917, Official History of Australia in the War of 1914–1918, vol. IV (1933), ch. IX.',
  bean11: 'C. E. W. Bean, The A.I.F. in France: 1917, Official History of Australia in the War of 1914–1918, vol. IV (1933), ch. XI.',
  nam: 'National Army Museum, "1917: Year of stalemate".',
  arras: 'Wikipedia, "Battle of Arras (1917)".',
  vimy: 'Wikipedia, "Battle of Vimy Ridge".',
  nivelle: 'Wikipedia, "Nivelle offensive".',
  bullecourt: 'Wikipedia, "First Battle of Bullecourt".',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1917/.plans/arras-1917.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. Vimy Ridge and the Scarpe, 9 April: blocks at the evening of 9 April ---
const P1 = 'arras-vimy-and-the-scarpe';
writePlan(page(`020-${P1}`, 'Arras: Vimy Ridge and the Scarpe', '9 April 1917', '1917-04-09',
  ['bean8', 'bean11', 'nam', 'arras', 'vimy', 'nivelle']), {
  bbox,
  emblem: {
    water, works,
    units: [
      unit('british', 'infantry', [2.757, 50.382], 1300, 750, 80, 'can-4', '4th Canadian Division, Byng’s Canadian Corps: held up before Hill 145'),
      unit('british', 'infantry', [2.783, 50.368], 1300, 750, 80, 'can-3', '3rd Canadian Division, Canadian Corps: on the Black Line'),
      unit('british', 'infantry', [2.788, 50.354], 1300, 750, 85, 'can-2', '2nd Canadian Division, Canadian Corps: on the Black Line'),
      unit('british', 'infantry', [2.794, 50.340], 1300, 750, 90, 'can-1', '1st Canadian Division, Canadian Corps: on the Black Line'),
      unit('british', 'infantry', [2.838, 50.313], 1500, 750, 90, 'div-9', '9th (Scottish) Division, Allenby’s Third Army: through the second German line at Athies'),
      unit('british', 'infantry', [2.864, 50.316], 1500, 750, 90, 'div-4', '4th Division, Third Army: through the 9th, the third line at Fampoux taken'),
      unit('british', 'infantry', [2.826, 50.285], 2600, 750, 95, 'vi-corps', 'VI Corps, Third Army: the 12th and 15th (Scottish) Divisions, Observation Ridge and The Triangle carried in the afternoon'),
      unit('british', 'infantry', [2.856, 50.283], 1600, 700, 95, 'div-37', '37th Division, Third Army: two brigades, stopped at the uncut wire of the third line about 7 p.m.'),
      unit('british', 'infantry', [2.822, 50.258], 2400, 750, 100, 'third-army-south', 'The right of the Third Army, south of the Cambrai road towards the Cojeul'),
      unit('british', 'infantry', [2.927, 50.176], 1100, 700, 20, 'aus-12-bde', '12th Australian Brigade, 4th Australian Division, Gough’s Fifth Army: waiting before Bullecourt'),
      unit('british', 'infantry', [2.950, 50.172], 1100, 700, 20, 'aus-4-bde', '4th Australian Brigade, 4th Australian Division: waiting, the attack put off because the wire is not cut'),
      unit('german', 'infantry', [2.772, 50.399], 1200, 750, 260, 'bav-16', 'German 16th Bavarian Division, Falkenhausen’s 6th Army: holding the Pimple'),
      unit('german', 'infantry', [2.815, 50.358], 2000, 750, 265, 'res-79', 'German 79th Reserve Division: holding the centre of the ridge, Vimy cleared at about 6 p.m.'),
      unit('german', 'infantry', [2.783, 50.381], 1000, 700, 260, 'res-79', 'German 79th Reserve Division: holding Hill 145, the highest point of the ridge'),
      unit('german', 'infantry', [2.880, 50.376], 2600, 750, 265, 'div-111', 'German 111th Division: up by late evening, in the third line near Acheville and Arleux'),
      unit('german', 'infantry', [2.900, 50.315], 2200, 750, 260, 'arras-front', 'The 6th Army’s front divisions east of Arras: their first two lines lost, many men taken in their dugouts'),
      unit('german', 'infantry', [2.874, 50.272], 3200, 750, 265, 'arras-front', 'The 6th Army’s front divisions east of Arras: their first two lines lost, many men taken in their dugouts'),
      unit('german', 'infantry', [2.946, 50.322], 3200, 800, 250, 'relief-douai', 'Five German relief divisions from behind Douai, beginning to reach the field in the evening'),
      unit('german', 'infantry', [2.952, 50.200], 2200, 700, 200, 'wurt-27', 'German 27th (Württemberg) Division in the Hindenburg Line before Bullecourt'),
    ],
    arrows: [
      arrow('british', [[2.735, 50.352], [2.755, 50.356], [2.772, 50.358]], 220, 'canadian-advance', 'The Canadians go up the ridge in the snow at 5.30 a.m. and take the Black Line'),
      arrow('german', [[2.842, 50.366], [2.828, 50.369], [2.815, 50.371]], 140, 'res-79-counter-attack', 'The 79th Reserve Division counter-attacks at about 6 p.m. and clears the Canadians out of Vimy'),
      arrow('german', [[2.950, 50.385], [2.925, 50.380], [2.900, 50.377]], 160, 'div-111-up', 'The 111th Division comes up to the third line by late evening'),
      arrow('british', [[2.790, 50.310], [2.815, 50.313], [2.835, 50.308], [2.860, 50.307]], 200, 'scarpe-north-advance', 'The 9th Division breaks the second line at Athies, and the 4th passes through to Fampoux'),
      arrow('british', [[2.790, 50.287], [2.812, 50.287], [2.838, 50.283], [2.850, 50.283]], 200, 'scarpe-south-advance', 'VI Corps carries Observation Ridge in the afternoon, and the 37th Division passes through'),
      arrow('german', [[3.025, 50.346], [2.990, 50.334], [2.954, 50.324]], 180, 'relief-douai-up', 'The German reserves begin to arrive in the evening'),
    ],
    clashes: [{ at: [2.766, 50.381], size: 450 }, { at: [2.865, 50.279], size: 450 }],
  },
  markers: {
    [`${P1}-byng`]: mark([2.735, 50.372], 'Byng', 'Canadian Corps up Vimy Ridge', 'british'),
    [`${P1}-allenby`]: mark([2.780, 50.272], 'Allenby', 'Third Army astride the Scarpe', 'british'),
    [`${P1}-gough`]: mark([2.900, 50.165], 'Gough', 'Fifth Army: its attack put off', 'british'),
    [`${P1}-falkenhausen`]: mark([3.000, 50.360], 'Falkenhausen', 'German 6th Army', 'german'),
    [`${P1}-hill-145`]: mark(PL.hill145, 'Hill 145', 'The ridge’s highest point, still German', 'german', 'mountain'),
    [`${P1}-vimy`]: mark(PL.vimy, 'Vimy', 'Cleared of the Canadians about 6 p.m.', 'german', 'flag'),
    [`${P1}-fampoux`]: mark(PL.fampoux, 'Fampoux', 'Taken by the 4th Division', 'british', 'flag'),
  },
});

// --- 2. Monchy and Bullecourt, 10 to 14 April: blocks at the end of 14 April, Bullecourt at noon on 11 April ---
const P2 = 'arras-monchy-and-bullecourt';
writePlan(page(`030-${P2}`, 'Arras: Monchy and Bullecourt', '10–14 April 1917', '1917-04-10',
  ['bean9', 'bean11', 'arras', 'vimy', 'nivelle', 'bullecourt']), {
  bbox,
  emblem: {
    water, works,
    units: [
      unit('british', 'infantry', [2.773, 50.390], 1700, 750, 75, 'can-4', '4th Canadian Division, Byng’s Canadian Corps: the crest of Hill 145, then the Pimple, taken by its 10th Brigade on 12 April'),
      unit('british', 'infantry', [2.793, 50.369], 1300, 750, 85, 'can-3', '3rd Canadian Division, Canadian Corps: on the ridge'),
      unit('british', 'infantry', [2.809, 50.355], 1300, 750, 90, 'can-2', '2nd Canadian Division, Canadian Corps: Thélus and the Brown Line taken on 10 April'),
      unit('british', 'infantry', [2.815, 50.341], 1300, 750, 95, 'can-1', '1st Canadian Division, Canadian Corps: the Brown Line taken on 10 April'),
      unit('british', 'infantry', [2.872, 50.310], 1500, 750, 90, 'div-4', '4th Division, Allenby’s Third Army: holding Fampoux'),
      unit('british', 'infantry', [2.862, 50.290], 2000, 750, 95, 'vi-corps', 'VI Corps, Third Army: Feuchy taken by 10 April, thrown back in the attack of 14 April'),
      unit('british', 'infantry', [2.880, 50.272], 1300, 700, 95, 'div-37', '37th Division, Third Army: pushed on to Monchy-le-Preux, with heavy losses near the village'),
      unit('british', 'infantry', [2.871, 50.247], 1800, 750, 95, 'third-army-south', 'The right of the Third Army: Héninel, Wancourt and 2,000 yards of the Hindenburg Line taken on 12 April'),
      unit('british', 'armour', [2.941, 50.188], 800, 700, 20, 'tanks-bullecourt', 'Eleven tanks at Bullecourt, 11 April: four at the start line in time, and all fail'),
      unit('british', 'infantry', [2.927, 50.180], 1100, 700, 20, 'aus-12-bde', '12th Australian Brigade, Gough’s Fifth Army: into the Hindenburg Line on the left, driven out by noon on 11 April'),
      unit('british', 'infantry', [2.955, 50.177], 1100, 700, 20, 'aus-4-bde', '4th Australian Brigade, some 3,000 men: into the Hindenburg Line in the re-entrant, driven out by noon on 11 April'),
      unit('german', 'infantry', [2.845, 50.374], 2000, 750, 265, 'res-79', 'German 79th Reserve Division, Falkenhausen’s 6th Army: off the ridge from Hill 145 on 10 April'),
      unit('german', 'infantry', [2.805, 50.403], 1400, 750, 250, 'gd-4', 'German 4th Guards Division: relieves the 16th Bavarian on the Pimple on 11 April, off the ridge on 13 April'),
      unit('german', 'infantry', [2.882, 50.380], 2600, 750, 265, 'div-111', 'German 111th Division in the third line near Acheville and Arleux'),
      unit('german', 'infantry', [2.905, 50.318], 2200, 750, 260, 'relief-douai', 'German relief divisions from Douai, closing the gaps east of Arras from 10 April'),
      unit('german', 'infantry', [2.906, 50.266], 3000, 750, 265, 'relief-douai', 'German relief divisions from Douai, closing the gaps east of Arras from 10 April'),
      unit('german', 'infantry', [2.954, 50.203], 2200, 700, 200, 'wurt-27', 'German 27th (Württemberg) Division, with the guns of the 2nd Guard Reserve and 220th Divisions: the Australians driven out by noon'),
    ],
    arrows: [
      arrow('british', [[2.792, 50.333], [2.800, 50.344], [2.805, 50.350]], 160, 'canadian-brown-line', 'The 1st and 2nd Canadian Divisions take Thélus and the Brown Line on 10 April'),
      arrow('german', [[2.782, 50.378], [2.805, 50.377], [2.828, 50.375]], 130, 'res-79-withdrawal', 'The Germans pull back off the ridge from Hill 145 on 10 April', 'dashed'),
      arrow('german', [[2.762, 50.402], [2.778, 50.404], [2.792, 50.404]], 120, 'gd-4-withdrawal', 'The 4th Guards Division gives up the Pimple on 12 April and the last positions on the ridge on 13 April', 'dashed'),
      arrow('british', [[2.845, 50.282], [2.858, 50.276], [2.870, 50.273]], 160, 'monchy-advance', 'The British push on to Monchy-le-Preux'),
      arrow('british', [[2.828, 50.250], [2.848, 50.247], [2.871, 50.250]], 150, 'wancourt-advance', 'Héninel and Wancourt taken on 12 April'),
      arrow('british', [[2.940, 50.181], [2.948, 50.192], [2.952, 50.199]], 140, 'australian-attack', 'The Australians attack at 4.45 a.m. on 11 April with no creeping barrage and break into the line'),
      arrow('german', [[2.975, 50.212], [2.962, 50.203], [2.952, 50.190]], 140, 'wurt-27-counter-attack', 'The 27th Division counter-attacks and drives the Australians out by about noon'),
    ],
    clashes: [{ at: [2.894, 50.270], size: 420 }, { at: [2.945, 50.196], size: 380 }],
  },
  markers: {
    [`${P2}-byng`]: mark([2.745, 50.365], 'Byng', 'Canadian Corps holds the ridge', 'british'),
    [`${P2}-allenby`]: mark([2.800, 50.272], 'Allenby', 'Third Army, thrown back on 14 April', 'british'),
    [`${P2}-gough`]: mark([2.900, 50.165], 'Gough', 'Fifth Army attacks at Bullecourt', 'british'),
    [`${P2}-falkenhausen`]: mark([3.000, 50.300], 'Falkenhausen, Lossberg', 'German 6th Army; Lossberg from 11 April', 'german'),
    [`${P2}-pimple`]: mark(PL.pimple, 'the Pimple', 'Taken by the Canadians on 12 April', 'british', 'mountain'),
    [`${P2}-monchy`]: mark(PL.monchy, 'Monchy-le-Preux', 'Heavy losses near the village', 'neutral', 'flag'),
    [`${P2}-bullecourt`]: mark(PL.bullecourt, 'Bullecourt', 'The Australians thrown back, 11 April', 'german', 'flag'),
  },
});

console.log('arras-1917: 2 phase pages, bbox', JSON.stringify(bbox));
