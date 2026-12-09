// Writes the two phase pages of the battle of the Lys, 9-29 April 1918: page.yaml and markers.yaml. Change them
// here and run it again: `node content/ww1-west-1918/.plans/lys-1918.mjs` from the repo root.
//
// The plan is .plan/030-the-lys-and-the-aisne/battles/lys-1918.yaml. The sources give the armies, the divisions
// and the places they hold, take or lose, but no line on the ground: every block stands on the place its claim
// names, and where the claim names none it is a reconstruction, kept out of the texts:
// - the front of 9 April, drawn as a trench, runs from Festubert east of Armentières and Mesen, round the salient
//   of Passendale, to Houthulst Forest and Lake Blankaart, from the places the claims name (030.2, 030.10, 030.16,
//   030.18);
// - the 25th Division stands between the 19th and Armentières on 9 April (the plan's own reconstruction, 030.13);
// - where the 40th Division, the Portuguese and Horne's reserves stand on 11 April, after falling back north or
//   towards Estaires (030.10, 030.12); the 19th's retreat from Mesen (the plan's reconstruction);
// - where the 33rd Division fights beside the Australians (030.15), where the British defenders of the Kemmelberg
//   go once relieved (030.20), and where the French division stands after losing the Kemmelberg (the plan's
//   reconstruction); the German force that takes Bailleul, which no source names (030.16).
// Each phase draws the German-held land of the day it ends on, from shared/zones (zones.mjs): german-1918-04-11
// and german-1918-04-29 of the map design.
// The widths of all units are unknown: chosen to read on the map, kept out of every text.
// Water from battles/lys-1918-ground.geojson (OpenStreetMap, today's courses): the Lys, the Ypres-Yser canal and
// Lake Blankaart.
//
// No frame turns the field: it runs north-south, so points are [lon, lat] as they stand, and facings are compass
// bearings. The Germans face west (270), the allies east (90), turned where a line bends.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/030-the-lys-and-the-aisne';
const GROUND = path.join(STORY, '.plan/030-the-lys-and-the-aisne/battles/lys-1918-ground.geojson');

const bbox = [2.45, 50.5, 3.1, 51.02];
const GE = 270, AL = 90;

// A block under 1,600 m deep reads as a line on a phone at this scale (about 225 m a pixel), so none is thinner.
const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth: Math.max(depth, 1600), facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the ground, the same on both phases ---
const ground = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features;
const pick = (names, kind) => ground.filter(g => names.includes(g.properties.name) && (!kind || g.properties.kind === kind));
const water = [
  ...pick(['La Lys', 'Leie - La Lys'], 'river').filter(g => g.properties.km >= 0.9)
    .map(g => ({ path: g.geometry.coordinates, width: 220, id: 'lys', name: 'The Lys' })),
  ...pick(['Ieperleekanaal']).map(g => ({ path: g.geometry.coordinates, width: 200, id: 'yser-canal', name: 'The Yser Canal' })),
  ...pick(['De Blankaart']).filter(g => g.properties.km2 > 0.1)
    .map(g => ({ area: g.geometry.coordinates[0], id: 'blankaart', name: 'Lake Blankaart' })),
];
const works = [
  { side: 'neutral', style: 'trench', width: 160, id: 'front-9-april', name: 'The front on the morning of 9 April 1918',
    path: [[2.745, 50.540], [2.785, 50.585], [2.840, 50.632], [2.885, 50.658], [2.920, 50.690], [2.935, 50.718],
      [2.930, 50.748], [2.925, 50.772], [2.950, 50.800], [2.970, 50.840], [3.030, 50.878], [3.032, 50.905],
      [2.985, 50.925], [2.950, 50.932], [2.912, 50.950], [2.885, 50.966], [2.850, 50.995]] },
];
const base = { kind: 'battle-plan', water, works };

const belgians = unit('belgian', 'infantry', [2.872, 50.952], 5500, 1300, 110, 'belgian-divisions',
  'Belgian 10th and 3rd Divisions, from Langemark to Lake Blankaart');

const SOURCES = [
  'Wikipedia, "Battle of the Lys (1918)", after J. E. Edmonds, Military Operations France and Belgium 1918, vol. II (1937).',
  'Wikipedia, "German spring offensive".',
];
const q = s => JSON.stringify(s);
function page(dir, title, date, when, zone) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1918/.plans/lys-1918.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, `zones: [${zone}]`, 'routes: []', 'sources:',
    ...SOURCES.map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the break, 9-11 April: the 6th Army breaks the Portuguese front to Estaires, the 4th takes Mesen ---
const P1 = 'lys-the-break';
writePlan(page(`011-${P1}`, 'The Lys: backs to the wall', '9–11 April 1918', '1918-04-09', 'german-1918-04-11'), {
  bbox,
  emblem: {
    ...base,
    units: [
      unit('german', 'infantry', [2.800, 50.618], 13000, 3200, 300, 'sixth-army',
        'German 6th Army under Ferdinand von Quast: eight divisions in the attack of 9 April'),
      unit('german', 'infantry', [2.912, 50.745], 8500, 2400, GE, 'fourth-army',
        'German 4th Army under Friedrich Sixt von Armin: four divisions in the attack of 10 April'),
      belgians,
      unit('british', 'infantry', [2.990, 50.875], 7500, 1800, AL, 'second-army-north',
        'British Second Army under Herbert Plumer, its northern flank in the ground of Passendale'),
      unit('british', 'infantry', [2.850, 50.792], 3800, 1300, 110, 'br-19th',
        'British 19th Division, Second Army: broken through north of Armentières, it gives up Mesen'),
      unit('british', 'infantry', [2.800, 50.738], 3800, 1300, 120, 'br-25th',
        'British 25th Division, Second Army: flanked on both sides, it falls back about 4 km'),
      unit('british', 'infantry', [2.735, 50.712], 3500, 1200, 130, 'br-40th',
        'British 40th Division, First Army: it gives way and falls back to the north'),
      unit('british', 'infantry', [2.680, 50.668], 5500, 1400, 120, 'br-reserve-divisions',
        'British reserve divisions: they halt the Germans at Estaires on the Lys'),
      unit('portuguese', 'infantry', [2.610, 50.640], 3000, 1100, AL, 'portuguese-2nd',
        'Portuguese 2nd Division, under the British First Army: overrun, it falls back towards Estaires'),
      unit('british', 'cavalry', [2.665, 50.600], 2600, 1000, 70, 'first-army-reserves',
        'King Edward’s Horse and the 11th Cyclist Battalion, sent into the gap by Horne and beaten'),
      unit('british', 'infantry', [2.688, 50.548], 4200, 1400, 60, 'br-55th',
        'British 55th Division, First Army: it pulls back its northern brigade and holds'),
    ],
    arrows: [
      arrow('german', [[2.880, 50.585], [2.820, 50.610], [2.745, 50.640]], 700, 'sixth-army-attack',
        'The 6th Army breaks 15 km of front and reaches Estaires on the Lys'),
      arrow('german', [[2.985, 50.770], [2.940, 50.772], [2.900, 50.770]], 600, 'fourth-army-attack',
        'The 4th Army attacks north of Armentières and takes Mesen'),
      arrow('portuguese', [[2.800, 50.585], [2.720, 50.615], [2.640, 50.633]], 400, 'portuguese-2nd-retreat',
        'The Portuguese 2nd Division falls back towards Estaires', 'dashed'),
      arrow('british', [[2.850, 50.640], [2.800, 50.680], [2.750, 50.703]], 400, 'br-40th-retreat',
        'The British 40th Division falls back to the north', 'dashed'),
      arrow('british', [[2.905, 50.725], [2.860, 50.735], [2.825, 50.738]], 350, 'br-25th-retreat',
        'The British 25th Division falls back about 4 km', 'dashed'),
      arrow('british', [[2.925, 50.785], [2.895, 50.790], [2.870, 50.792]], 350, 'br-19th-retreat',
        'The British 19th Division gives up Mesen', 'dashed'),
    ],
    clashes: [{ at: [2.712, 50.652], size: 900 }, { at: [2.888, 50.770], size: 800 }],
  },
  markers: {
    [`${P1}-quast`]: mark([2.840, 50.560], 'Quast', 'The 6th Army: eight divisions', 'german'),
    [`${P1}-sixt-von-armin`]: mark([2.985, 50.735], 'Sixt von Armin', 'The 4th Army takes Mesen', 'german'),
    [`${P1}-horne`]: mark([2.560, 50.600], 'Horne', 'The British First Army', 'british'),
    [`${P1}-plumer`]: mark([2.760, 50.790], 'Plumer', 'The British Second Army', 'british'),
    [`${P1}-estaires`]: mark([2.723, 50.646], 'Estaires', 'The Germans halted on the Lys', 'german', 'map-pin'),
    [`${P1}-armentieres`]: mark([2.881, 50.688], 'Armentières', 'Taken by the 6th Army, 10 April', 'german', 'map-pin'),
  },
});

// --- 2. Hazebrouck and the Kemmelberg, 12-29 April: stopped before Hazebrouck, Passendale given up, the
// Kemmelberg and the Scherpenberg taken ---
const P2 = 'lys-hazebrouck-and-kemmel';
writePlan(page(`012-${P2}`, 'The Lys: Hazebrouck and the Kemmelberg', '12–29 April 1918', '1918-04-12', 'german-1918-04-29'), {
  bbox,
  emblem: {
    ...base,
    units: [
      unit('german', 'infantry', [2.672, 50.632], 11000, 3000, 280, 'sixth-army',
        'German 6th Army under Ferdinand von Quast: it takes Merville and is stopped before Hazebrouck'),
      unit('german', 'infantry', [2.758, 50.735], 5500, 2400, 290, 'german-centre',
        'German forces in the centre: they take Bailleul'),
      unit('german', 'infantry', [2.818, 50.778], 5000, 2400, 290, 'fourth-army',
        'German 4th Army under Friedrich Sixt von Armin: it closes up to the new British line before Ypres, then takes the Kemmelberg and the Scherpenberg'),
      unit('german', 'infantry', [2.945, 50.972], 4000, 2000, 250, 'german-houthulst',
        'German 58th, 2nd Naval and 6th Bavarian Divisions, attacking from Houthulst Forest'),
      belgians,
      unit('british', 'infantry', [2.872, 50.862], 6500, 1500, AL, 'second-army-north',
        'British Second Army under Herbert Plumer, its northern flank back at Ypres and the Yser Canal'),
      unit('british', 'infantry', [2.850, 50.822], 3000, 1100, 135, 'kemmel-defenders',
        'British defenders of the Kemmelberg, Second Army: they hold it on 17–19 April, until a French division relieves them'),
      unit('french', 'infantry', [2.748, 50.806], 3200, 1200, 110, 'french-division',
        'French division sent by Foch: it relieves the British on the Kemmelberg and loses it on 25–26 April'),
      unit('british', 'infantry', [2.668, 50.738], 3000, 1100, 110, 'br-33rd',
        'British 33rd Division, fighting beside the Australians'),
      unit('australian', 'infantry', [2.630, 50.705], 3200, 1200, 110, 'aus-1st',
        '1st Australian Division: it stops the Germans before Hazebrouck on 13 April'),
      unit('british', 'infantry', [2.590, 50.668], 3000, 1100, 100, 'br-5th',
        'British 5th Division, holding Nieppe Forest'),
      unit('british', 'infantry', [2.614, 50.566], 3500, 1200, 70, 'br-4th',
        'British 4th Division, holding Hinges Ridge'),
    ],
    arrows: [
      arrow('german', [[2.735, 50.640], [2.680, 50.665], [2.642, 50.690]], 650, 'sixth-army-attack',
        'The 6th Army drives on Hazebrouck and takes Merville'),
      arrow('german', [[2.700, 50.612], [2.688, 50.585], [2.668, 50.558]], 500, 'sixth-army-bethune',
        'The 6th Army attacks south towards Béthune on 18 April and is thrown back'),
      arrow('german', [[3.028, 50.856], [2.988, 50.851], [2.948, 50.849]], 400, 'fourth-army-close-up',
        'The 4th Army closes up to the new British line before Ypres on 16 April'),
      arrow('german', [[2.825, 50.712], [2.785, 50.728], [2.742, 50.738]], 500, 'german-centre-attack',
        'The Germans drive forward in the centre and take Bailleul'),
      arrow('german', [[2.880, 50.765], [2.830, 50.785], [2.785, 50.797]], 500, 'fourth-army-kemmel',
        'The 4th Army takes the Kemmelberg on 25–26 April and the Scherpenberg on 29 April'),
      arrow('british', [[3.020, 50.895], [2.955, 50.885], [2.895, 50.866]], 450, 'second-army-north-retreat',
        'The Second Army’s northern flank falls back from Passendale to Ypres and the Yser Canal', 'dashed'),
      arrow('german', [[2.925, 50.968], [2.900, 50.962], [2.880, 50.957]], 350, 'german-houthulst-attack',
        'The German attack from Houthulst Forest at Merkem takes Kippe'),
      arrow('french', [[2.790, 50.792], [2.770, 50.800], [2.760, 50.804]], 300, 'french-division-retreat',
        'The French division loses the Kemmelberg', 'dashed'),
    ],
    clashes: [{ at: [2.645, 50.684], size: 800 }, { at: [2.662, 50.552], size: 600 }, { at: [2.872, 50.958], size: 600 }, { at: [2.795, 50.792], size: 700 }],
  },
  markers: {
    [`${P2}-quast`]: mark([2.720, 50.590], 'Quast', 'The 6th Army drives on Hazebrouck', 'german'),
    [`${P2}-sixt-von-armin`]: mark([2.880, 50.745], 'Sixt von Armin', 'The 4th Army takes the Kemmelberg', 'german'),
    [`${P2}-plumer`]: mark([2.830, 50.895], 'Plumer', 'Falls back to Ypres', 'british'),
    [`${P2}-french`]: mark([2.700, 50.815], 'French division', 'Sent by Foch', 'french'),
    [`${P2}-bethune`]: mark([2.637, 50.530], 'Béthune', 'The 6th Army thrown back, 18 April', 'british', 'map-pin'),
    [`${P2}-hazebrouck`]: mark([2.539, 50.724], 'Hazebrouck', 'The supply centre stays allied', 'british', 'map-pin'),
  },
});

console.log('lys-1918: two phase pages written, bbox', JSON.stringify(bbox), 'water pieces', water.length);
