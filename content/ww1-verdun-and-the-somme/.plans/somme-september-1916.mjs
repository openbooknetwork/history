// Writes the two phase pages of the September offensive on the Somme, 15–28 September 1916: page.yaml and
// markers.yaml of 070-the-somme-flers-courcelette and 080-the-somme-morval-and-thiepval, after the battle's page
// 060-guillemont-ginchy-and-bouchavesnes. Change them here and run it again, from the repo root:
//   node content/ww1-verdun-and-the-somme/.plans/somme-september-1916.mjs
//
// The plan is .plan/050-the-summer/battles/somme-september-1916.yaml. The field is some 20 km across, so the units
// stand at real coordinates (the villages of .plans/zones.mjs, P) and not in a local frame. The British and the
// French face north-east, the Germans south-west: a reconstruction from the ground, as the plan's `facing` says.
// The widths of the corps and divisions are unknown and chosen to read on the map; no text gives them. The order of
// the British divisions within each corps, III Corps' place on 25 September, and which of the 51st and 52nd Reserve
// divisions held which village are reconstructions (the plan's `opens`); no text speaks of them. No ground file was
// written: the Ancre below Thiepval is an estimate from the villages on it (St Pierre Divion, Beaucourt).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/050-the-summer';

const BR = 'british', FR = 'french', DE = 'german';
const ALLIED = 25, GERMAN = 205;   // the facings
const bbox = [2.645, 49.972, 2.94, 50.095];

// Every block is at least 600 m deep (480 m for the tanks), so it reads as a block on a phone at this bbox.
const U = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth: Math.max(depth, type === 'armour' ? 480 : 600), facing, id, name });
const A = (side, pathPts, width, id, name, style) => ({ side, path: pathPts, width, id, name, ...(style ? { style } : {}) });
const M = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// The places, as .plans/zones.mjs gives them.
const PL = {
  thiepval: [2.688, 50.057], mouquet: [2.71, 50.058], schwaben: [2.684, 50.066], courcelette: [2.745, 50.062],
  martinpuich: [2.765, 50.055], highWood: [2.78, 50.052], flers: [2.82, 50.055], ginchy: [2.835, 50.025],
  gueudecourt: [2.84, 50.06], lesboeufs: [2.86, 50.045], morval: [2.87, 50.035], combles: [2.865, 50.01],
  rancourt: [2.905, 50.008], bouchavesnes: [2.922, 49.985], leTransloy: [2.89, 50.065],
};

const water = [
  { path: [[2.735, 50.09], [2.705, 50.087], [2.686, 50.08], [2.673, 50.071], [2.667, 50.056], [2.664, 50.04], [2.659, 50.02], [2.652, 50.0], [2.648, 49.985]],
    width: 60, id: 'ancre', name: 'The Ancre' },
];

const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-verdun-and-the-somme/.plans/somme-september-1916.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}
const W = a => `Wikipedia, “${a}”`;

// --- 1. Flers and Courcelette, 15 September ---
const P1 = 'the-somme-flers-courcelette';
writePlan(page(`070-${P1}`, 'The Somme: Flers and Courcelette', '15 September 1916', '1916-09-15',
  [W('Battle of Flers–Courcelette'), W('Battle of the Somme')]), {
  bbox,
  emblem: {
    kind: 'battle-plan',
    water,
    units: [
      U(BR, 'infantry', [2.744, 50.061], 1700, 450, ALLIED, 'canadian-corps', 'Canadian Corps, the right of Gough’s Reserve Army: takes Courcelette'),
      U(BR, 'infantry', [2.772, 50.0575], 2300, 450, ALLIED, 'iii-corps', 'III Corps of Rawlinson’s Fourth Army, the 15th (Scottish), 50th and 47th divisions: takes Martinpuich and High Wood'),
      U(BR, 'infantry', [2.811, 50.0505], 2300, 450, ALLIED, 'xv-corps', 'XV Corps of the Fourth Army, the New Zealand, 41st and 14th (Light) divisions: takes Flers'),
      U(BR, 'armour', [2.807, 50.0435], 900, 220, ALLIED, 'tanks', 'The tanks: 49 assembled, 36 reached the British front line, 27 crossed no man’s land, six reached the third objective'),
      U(BR, 'infantry', [2.838, 50.0255], 2200, 450, 50, 'xiv-corps', 'XIV Corps of the Fourth Army, the Guards, 6th and 56th divisions: held at the Quadrilateral east of Ginchy'),
      U(FR, 'infantry', [2.893, 49.997], 4200, 500, 35, 'french-sixth-army', 'French Sixth Army under Fayolle, pausing after its attack of 12 September'),
      U(DE, 'infantry', [2.742, 50.0745], 1700, 400, GERMAN, 'res-45-division', '45th Reserve Division of Below’s 1st Army, Reserve Infantry Regiments 211 and 210: driven out of Courcelette'),
      U(DE, 'infantry', [2.774, 50.0705], 1700, 400, GERMAN, 'bav-3-division', '3rd Bavarian Division of the 1st Army: loses Martinpuich and High Wood'),
      U(DE, 'infantry', [2.805, 50.069], 1500, 400, GERMAN, 'bav-4-division', '4th Bavarian Division of the 1st Army: loses Flers and counter-attacks at 2:30 p.m.'),
      U(DE, 'infantry', [2.836, 50.068], 1500, 400, GERMAN, 'bav-6-division', '6th Bavarian Division of the 1st Army, up from Le Transloy: holds Gird Trench beyond Flers'),
      U(DE, 'infantry', [2.857, 50.037], 1700, 400, 230, 'bav-5-division', '5th Bavarian Division of the 1st Army: holds before Ginchy'),
    ],
    arrows: [
      A(BR, [[2.748, 50.049], [2.746, 50.054], [2.745, 50.0585]], 260, 'canadian-advance', 'The Canadians take the sugar factory, then Courcelette at about 6 p.m.'),
      A(BR, [[2.772, 50.045], [2.771, 50.05], [2.771, 50.0545]], 260, 'iii-corps-advance', 'III Corps takes High Wood by 1 p.m., and Martinpuich'),
      A(BR, [[2.809, 50.0465], [2.816, 50.051], [2.82, 50.0545]], 200, 'd16', 'Tank D16 enters Flers at 8:20 a.m., the 122nd Brigade behind it'),
      A(DE, [[2.884, 50.068], [2.862, 50.07], [2.846, 50.069]], 220, 'bav-6-up', 'The 6th Bavarian Division comes up from Le Transloy from 1 p.m.'),
      A(DE, [[2.742, 50.064], [2.742, 50.068], [2.742, 50.0715]], 200, 'res-45-retreat', 'The 45th Reserve Division is driven from Courcelette', 'dashed'),
    ],
    clashes: [{ at: [2.809, 50.0635], size: 450 }, { at: [2.849, 50.032], size: 450 }],
  },
  markers: {
    [`${P1}-gough`]: M([2.705, 50.04], 'Gough', 'Reserve Army; the Canadians', BR),
    [`${P1}-rawlinson`]: M([2.752, 50.033], 'Rawlinson', 'Fourth Army', BR),
    [`${P1}-russell`]: M([2.79, 50.038], 'Russell', 'New Zealand Division', BR),
    [`${P1}-flers`]: M(PL.flers, 'Flers', 'Taken behind tank D16', BR, 'flag'),
    [`${P1}-below`]: M([2.79, 50.097], 'Below', 'German 1st Army', DE),
    [`${P1}-fayolle`]: M([2.905, 50.009], 'Fayolle', 'French Sixth Army', FR),
  },
});

// --- 2. Morval and Thiepval, 25–28 September ---
const P2 = 'the-somme-morval-and-thiepval';
writePlan(page(`080-${P2}`, 'The Somme: Morval and Thiepval', '25 – 28 September 1916', '1916-09-25',
  [W('Battle of Morval'), W('Battle of Thiepval Ridge'), W('Battle of the Somme')]), {
  bbox,
  emblem: {
    kind: 'battle-plan',
    water,
    units: [
      U(BR, 'infantry', [2.707, 50.0608], 2000, 450, 15, 'ii-corps', 'II Corps of Gough’s Reserve Army, the 18th (Eastern) and 11th divisions: takes Thiepval and Mouquet Farm'),
      U(BR, 'armour', [2.716, 50.0515], 600, 200, 15, 'tanks', 'Three tanks before Thiepval'),
      U(BR, 'infantry', [2.741, 50.0695], 1700, 450, ALLIED, 'canadian-corps', 'Canadian Corps of the Reserve Army, the 1st Canadian Division and the 6th Canadian Brigade: attacks north from Courcelette'),
      U(BR, 'infantry', [2.777, 50.0625], 1800, 450, ALLIED, 'iii-corps', 'III Corps, the northern flank of Rawlinson’s Fourth Army'),
      U(BR, 'infantry', [2.83, 50.0625], 2000, 450, 35, 'xv-corps', 'XV Corps of the Fourth Army, the 21st Division and the 1st New Zealand Brigade: takes Gird Trench and Gueudecourt'),
      U(BR, 'infantry', [2.862, 50.035], 2600, 450, 80, 'xiv-corps', 'XIV Corps of the Fourth Army, the Guards, 6th, 5th and 56th divisions: takes Lesbœufs and Morval'),
      U(FR, 'infantry', [2.889, 49.999], 3600, 500, 40, 'french-sixth-army', 'French Sixth Army under Fayolle, seven divisions: takes Rancourt, Frégicourt and, with the British, Combles'),
      U(DE, 'infantry', [2.681, 50.0705], 1200, 400, GERMAN, 'res-26-division', '26th Reserve Division, Infantry Regiments 180 and 66: loses Thiepval, holds the Schwaben Redoubt'),
      U(DE, 'infantry', [2.712, 50.0715], 1500, 400, GERMAN, 'div-8', '8th Division, Infantry Regiments 93, 165 and 153: loses Mouquet Farm and the edge of Thiepval'),
      U(DE, 'infantry', [2.745, 50.0825], 1700, 400, GERMAN, 'div-7', '7th Division, near Courcelette'),
      U(DE, 'infantry', [2.85, 50.0775], 1500, 400, GERMAN, 'bav-6-division', '6th Bavarian Division of Below’s 1st Army: loses Gird Trench and Gueudecourt on 26 September'),
      U(DE, 'infantry', [2.89, 50.045], 1700, 400, 260, 'res-52-division', '52nd Reserve Division of the 1st Army: pushed back to a new line along the Le Transloy road'),
      U(DE, 'infantry', [2.892, 50.0245], 1500, 400, 250, 'res-51-division', '51st Reserve Division of the 1st Army: falls back from Combles to the Le Transloy road'),
    ],
    arrows: [
      A(BR, [[2.706, 50.048], [2.705, 50.053], [2.704, 50.0578]], 260, 'ii-corps-advance', 'II Corps attacks at 12:35 p.m. on 26 September; all of Thiepval is taken by 11 a.m. on the 27th'),
      A(BR, [[2.851, 50.031], [2.857, 50.033], [2.861, 50.0345]], 220, 'xiv-corps-advance', 'XIV Corps takes Morval and Lesbœufs on the afternoon of 25 September'),
      A(BR, [[2.818, 50.059], [2.826, 50.0605], [2.833, 50.064]], 200, 'pilgrims-way', 'The 21st Division and a tank take Gird Trench and Gueudecourt, 26 September'),
      A(FR, [[2.872, 49.996], [2.868, 50.003], [2.866, 50.009]], 220, 'combles', 'French patrols enter Combles in the night and hold its south-east by dawn on 26 September'),
      A(DE, [[2.872, 50.04], [2.88, 50.043], [2.886, 50.044]], 200, 'res-52-retreat', 'The 52nd Reserve Division falls back east of Morval', 'dashed'),
      A(DE, [[2.869, 50.014], [2.878, 50.019], [2.887, 50.023]], 200, 'res-51-retreat', 'The 51st Reserve Division falls back from Combles', 'dashed'),
    ],
    clashes: [{ at: [2.697, 50.0655], size: 400 }, { at: [2.842, 50.0705], size: 400 }],
  },
  markers: {
    [`${P2}-gough`]: M([2.735, 50.035], 'Gough', 'Reserve Army', BR),
    [`${P2}-thiepval`]: M(PL.thiepval, 'Thiepval', 'Taken by 11 a.m., 27 September', BR, 'flag'),
    [`${P2}-rawlinson`]: M([2.845, 50.0475], 'Rawlinson', 'Fourth Army', BR),
    [`${P2}-combles`]: M(PL.combles, 'Combles', 'Taken with the British 56th Division', FR, 'flag'),
    [`${P2}-fayolle`]: M([2.912, 49.99], 'Fayolle', 'French Sixth Army', FR),
    [`${P2}-below`]: M([2.875, 50.059], 'Below', 'German 1st Army', DE),
  },
});

console.log('somme-september-1916: wrote', P1, 'and', P2, 'bbox', JSON.stringify(bbox));
