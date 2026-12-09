// Writes the two phase pages of the Second Battle of Passchendaele, 26 October to 10 November 1917: page.yaml,
// markers.yaml. Change them here and run it again: `node content/ww1-west-1917/.plans/passchendaele-1917.mjs` from
// the repo root.
//
// The plan is .plan/070-passchendaele-and-la-malmaison/battles/passchendaele-1917.yaml. Every unit stands where the
// plan puts it, under the id it gives. Places, from the plan's ground and the forms of names.yaml: Passchendaele on
// the crest with Crest Farm below it on the south-west, the Bellevue spur north-west of it over the Ravebeek, Decline
// Copse on the Ypres–Roulers railway below the Keiberg, Meetcheele, Mosselmarkt and Goudberg on the road north of the
// Bellevue spur, Source and Vapour Farms on the corps boundary west of it, Hill 52 and Westroosebeke on the crest to
// the north. Wolf Copse, Furst Farm, Vine Cottages, Venture Farm and the crossroads are placed from the claims'
// words, beside the places above.
//
// Reconstructions, which no text speaks of:
// - The places of 1917 are read from the places of today (the plan's ground).
// - The blocks of each division along the line it reaches: the claims name objectives and farms, not the ground each
//   division held. The front's width is unknown in the plan: the blocks are chosen to read on a phone, and no text
//   gives a width.
// - The German blocks: the main line of Bellevue, broken by the 3rd Canadian Division, stands back towards
//   Mosselmarkt; the 39th Division in and east of the village (070.25 places it between the railway and the
//   Mosselmarkt road); the 238th behind Decline Copse, where its counter-attack starts; on the second phase the 11th
//   Division, relieved on 9 November, stands back on the crest, and the 4th and 44th Reserve regiments before Hill 52
//   and Westroosebeke. The counter-attack of 10 November is given to those fresh regiments.
// - The British 1st Division on the second phase beside the Canadians from the start of it (070.27 places it there
//   on 10 November).
// - The two headquarters, the Canadian Corps' and Group Ypres', stand behind each side's line: the claims give no
//   place for either.
// - The Ravebeek of 1917: OpenStreetMap names no Ravebeek. The upper course of its Stroombeek, from below the village
//   west between the two spurs, is drawn as the Ravebeek (the plan's ground).
//
// Water: the Stroombeek and the Lekkerboterbeek of passchendaele-1917-ground.geojson beside the plan (OpenStreetMap).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/070-passchendaele-and-la-malmaison';

// The frame only sizes the box: origin at Passchendaele, u north, w east. Units and arrows take [lon, lat].
const f = frame([3.021, 50.900], 0);
const bbox = f.box([[-2900, -5000], [3500, 3000]], 0);

const BR = 'british', DE = 'german';
const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the ground, the same on both phases: the streams of the ground file ---
// The Stroombeek's upper course, east of 2.980, is the Ravebeek of 1917; the rest keeps its name of today.
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/070-passchendaele-and-la-malmaison/battles/passchendaele-1917-ground.geojson'), 'utf8'));
const lines = name => ground.features
  .filter(g => g.properties.name === name && g.geometry.type === 'LineString' && g.geometry.coordinates.length > 1)
  .map(g => g.geometry.coordinates);
const stroom = lines('Stroombeek')[0];
const cut = stroom.findIndex(([lon]) => lon < 2.980);
const water = [
  { path: stroom.slice(0, cut + 1), width: 120, id: 'ravebeek', name: 'The Ravebeek, shelled into a swamp between the Bellevue spur and the ridge of Passchendaele' },
  { path: stroom.slice(cut), width: 60, id: 'stroombeek', name: 'The Stroombeek, below the Gravenstafel ridge' },
  ...lines('Lekkerboterbeek').map(p => ({ path: p, width: 60, id: 'lekkerboterbeek', name: 'The Lekkerboterbeek, flooded, on the Fifth Army’s front' })),
];

// The page keys the generator owns besides the plan: title, date, when, no zones (a close battle view shows
// none), and the sources of the phase, as the battle's page gives them.
const SOURCES = [
  'C. E. W. Bean, The Official History of Australia in the War of 1914–1918, vol. IV, The A.I.F. in France: 1917 (1933), chapter XXII',
  'Michael S. LoCicero, A Moonlight Massacre: The Night Operation on the Passchendaele Ridge, 2nd December 1917, PhD thesis, University of Birmingham (2011)',
  'Wikipedia, "Second Battle of Passchendaele"',
  'Wikipedia, "Battle of Passchendaele"',
];
const q = s => JSON.stringify(s);
function page(dir, title, date, when) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1917/.plans/passchendaele-1917.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...SOURCES.map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

const CORPS = 'Canadian Corps under Arthur Currie';
const corpsHq = unit(BR, 'camp', [2.962, 50.884], 300, 300, 50, 'canadian-corps', `Headquarters of the ${CORPS}: four divisions`);
const groupHq = unit(DE, 'camp', [3.052, 50.913], 300, 300, 230, 'gruppe-ypern', 'Headquarters of Group Ypres under Alfred zu Dohna-Schlobitten, which holds the ridge');

// --- 1. Bellevue and Crest Farm, 26 and 30 October ---
{
  const id = 'passchendaele-bellevue-and-crest-farm';
  writePlan(page(`030-${id}`, 'Passchendaele: Bellevue and Crest Farm', '26 and 30 October 1917', '1917-10-26'), {
    bbox,
    emblem: {
      water,
      units: [
        unit(BR, 'infantry', [2.961, 50.9135], 700, 300, 50, 'div-58', '58th Division, XVIII Corps (Fifth Army): 30 October, makes only slight progress in the mud'),
        unit(BR, 'infantry', [2.976, 50.906], 800, 300, 55, 'rnd-63', '63rd (Royal Naval) Division, XVIII Corps (Fifth Army): caught at its jumping-off line on 30 October, held up in the Lekkerboterbeek'),
        unit(BR, 'infantry', [2.9955, 50.9035], 1300, 300, 50, 'cdn-3', `3rd Canadian Division, ${CORPS}: the Bellevue spur on 26 October, Meetcheele and Source and Vapour Farms on 30 October`),
        unit(BR, 'infantry', [3.018, 50.8915], 1300, 300, 45, 'cdn-4', `4th Canadian Division, ${CORPS}: Decline Copse on 26 and 27 October, Crest Farm on 30 October`),
        unit(BR, 'infantry', [3.033, 50.879], 900, 300, 60, 'aus-1', '1st Australian Division, I Anzac Corps: takes its objectives beside the Canadians at Decline Copse'),
        corpsHq,
        unit(DE, 'infantry', [3.004, 50.9105], 1000, 300, 225, 'bellevue-line', 'The German main line of Bellevue, behind its lightly held forward zone: broken on the spur'),
        unit(DE, 'infantry', [3.030, 50.8985], 1100, 300, 230, 'div-39', '39th Division, between the Roulers railway and the Mosselmarkt road: seen leaving the village on 30 October; Passchendaele stays German'),
        unit(DE, 'infantry', [3.042, 50.8885], 800, 300, 265, 'div-238', '238th Division: the night after 27 October, briefly retakes Decline Copse and is thrown out'),
        groupHq,
      ],
      arrows: [
        arrow(BR, [[2.982, 50.8955], [2.991, 50.8985], [2.994, 50.902]], 300, 'cdn-3-advance', '3rd Canadian Division: Wolf Copse and the Bellevue spur on 26 October, Meetcheele and Source and Vapour Farms on 30 October'),
        arrow(BR, [[2.966, 50.9025], [2.970, 50.9045], [2.972, 50.9055]], 250, 'fifth-army-advance', '30 October: the 63rd (Royal Naval) and 58th Divisions make only slight progress in the mud of the Lekkerboterbeek'),
        arrow(BR, [[3.007, 50.8835], [3.016, 50.8865], [3.023, 50.8875]], 280, 'cdn-4-decline-copse', '26 October: the 10th Canadian Brigade takes its objectives and reaches Decline Copse on the railway'),
        arrow(BR, [[3.025, 50.8885], [3.019, 50.8870], [3.014, 50.8865]], 200, 'cdn-4-falls-back', '26 October: the 4th Canadian Division falls back from Decline Copse, and retakes it on the night of 27 October', 'dashed'),
        arrow(BR, [[3.006, 50.890], [3.010, 50.893], [3.012, 50.8955]], 220, 'cdn-4-crest-farm', '30 October, 5.50 a.m.: the 4th Canadian Division takes Crest Farm; its patrols go into Passchendaele'),
        arrow(BR, [[3.020, 50.8745], [3.026, 50.8765], [3.030, 50.8775]], 250, 'aus-1-advance', '26 October: the 1st Australian Division takes its objectives beside the Canadians'),
        arrow(DE, [[3.047, 50.8885], [3.038, 50.8885], [3.029, 50.8885]], 220, 'div-238-counter-attack', 'The night after 27 October, the 238th Division briefly retakes Decline Copse and is thrown out again'),
      ],
      clashes: [{ at: [3.0265, 50.8885], size: 220 }],
    },
    markers: {
      [`${id}-currie`]: mark([2.955, 50.8805], 'Arthur Currie', 'Canadian Corps: four divisions', BR),
      [`${id}-dohna-schlobitten`]: mark([3.054, 50.9175], 'Alfred zu Dohna-Schlobitten', 'Group Ypres holds the ridge', DE),
      [`${id}-passchendaele`]: mark([3.021, 50.9015], 'Passchendaele', 'Still German', DE, 'map-pin'),
      [`${id}-bellevue`]: mark([2.986, 50.8985], 'Bellevue', 'The spur taken, 26 October', BR, 'mountain'),
      [`${id}-crest-farm`]: mark([3.009, 50.8975], 'Crest Farm', 'Taken, 30 October', BR, 'map-pin'),
      [`${id}-decline-copse`]: mark([3.027, 50.8855], 'Decline Copse', 'Lost and retaken, 26–27 October', BR, 'trees'),
      [`${id}-meetcheele`]: mark([2.9985, 50.9075], 'Meetcheele', 'Crossroads taken, 30 October', BR, 'map-pin'),
    },
  });
}

// --- 2. the village and the ridge, 6 and 10 November ---
{
  const id = 'passchendaele-the-village-and-the-ridge';
  writePlan(page(`040-${id}`, 'Passchendaele: the Village and the Ridge', '6 and 10 November 1917', '1917-11-06'), {
    bbox,
    emblem: {
      water,
      units: [
        unit(BR, 'infantry', [2.983, 50.9155], 900, 300, 40, 'brit-1st', '1st Division, II Corps (Second Army): 10 November, a German counter-attack breaks into the gap between two of its battalions'),
        unit(BR, 'infantry', [3.0045, 50.9155], 1300, 300, 15, 'cdn-1', `1st Canadian Division, ${CORPS}: Mosselmarkt and Goudberg on 6 November, the crossroads and Venture Farm on 10 November`),
        unit(BR, 'infantry', [3.0245, 50.9055], 900, 300, 25, 'cdn-2', `2nd Canadian Division, ${CORPS}: takes Passchendaele on 6 November in under three hours`),
        corpsHq,
        unit(DE, 'infantry', [3.009, 50.9225], 1300, 300, 195, 'div-4-44r', 'Regiments of the 4th and 44th Reserve Divisions, in the line from 9 November: hold Hill 52 and Westroosebeke'),
        unit(DE, 'infantry', [3.040, 50.9225], 900, 300, 225, 'div-11', '11th Division, in place of the 39th from 3 November: loses the village, Mosselmarkt and Goudberg on 6 November; relieved on 9 November'),
        groupHq,
      ],
      arrows: [
        arrow(BR, [[3.010, 50.8955], [3.017, 50.8995], [3.022, 50.9035]], 300, 'cdn-2-village', '6 November: the 2nd Canadian Division takes Passchendaele, against pillboxes at its north end'),
        arrow(BR, [[2.992, 50.9055], [2.996, 50.9085], [2.999, 50.9125]], 280, 'cdn-1-green-line', '6 November: the 1st Canadian Brigade advances past Vine Cottages to the Green Line by Mosselmarkt and Goudberg by 8 a.m.'),
        arrow(DE, [[3.025, 50.9085], [3.031, 50.9145], [3.036, 50.920]], 220, 'div-11-falls-back', '6 November: the 11th Division loses the village, Mosselmarkt and Goudberg', 'dashed'),
        arrow(BR, [[3.008, 50.9105], [3.010, 50.9135], [3.012, 50.9165]], 220, 'cdn-1-crossroads', '10 November, in a rainstorm: the 2nd Canadian Brigade takes the crossroads and Venture Farm, short of the summit of Hill 52'),
        arrow(DE, [[2.999, 50.9255], [2.994, 50.9225], [2.989, 50.919]], 220, 'div-4-44r-counter-attack', '10 November: the German counter-attack into the gap in the British 1st Division'),
        arrow(BR, [[2.987, 50.920], [2.985, 50.9185], [2.983, 50.9175]], 180, 'brit-1st-driven-back', '10 November: the Munster Fusiliers are cut off and the South Wales Borderers driven back', 'dashed'),
        arrow(BR, [[2.999, 50.913], [2.995, 50.9145], [2.992, 50.9155]], 160, 'cdn-1-flank', '10 November: the 2nd Canadian Brigade fills the gap and throws back a flank along the corps boundary'),
      ],
      clashes: [{ at: [2.9895, 50.9195], size: 220 }],
    },
    markers: {
      [`${id}-currie`]: mark([2.955, 50.8805], 'Arthur Currie', 'Canadian Corps: two fresh divisions', BR),
      [`${id}-dohna-schlobitten`]: mark([3.054, 50.9175], 'Alfred zu Dohna-Schlobitten', 'Group Ypres holds the north', DE),
      [`${id}-passchendaele`]: mark([3.021, 50.900], 'Passchendaele', 'Taken, 6 November', BR, 'map-pin'),
      [`${id}-mosselmarkt`]: mark([3.0115, 50.9105], 'Mosselmarkt', 'Taken, 6 November', BR, 'map-pin'),
      [`${id}-hill-52`]: mark([3.019, 50.9185], 'Hill 52', 'The summit stays German', DE, 'mountain'),
      [`${id}-westroosebeke`]: mark([3.000, 50.928], 'Westroosebeke', 'Stays German', DE, 'map-pin'),
    },
  });
}

console.log('passchendaele-1917: bbox', JSON.stringify(bbox), 'water', water.length);
