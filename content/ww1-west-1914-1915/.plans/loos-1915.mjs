// Writes the two phase pages of the battle of Loos, 25 September to 13 October 1915: page.yaml and markers.yaml.
// Change them here and run it again: `node content/ww1-west-1914-1915/.plans/loos-1915.mjs` from the repo root.
//
// The plan is .plan/090-autumn-1915/battles/loos-1915.yaml. Edmonds is Military Operations 1915, vol. II.
// The village, pit and hill points are those of zones.mjs (PLACES), and the two front lines stand about 140 m on each
// side of the line of summer 1915 that zones.mjs draws (200 to 400 yards apart, Edmonds p. 145). The German second
// position follows Edmonds pp. 145, 193 and 316: before Haisnes, Cité Saint-Élie and Hulluch, some thousand yards east
// of the Lens road behind the Bois Hugo, then by Cité Saint-Auguste and Cité Saint-Laurent. The canal is
// OpenStreetMap's, from battles/loos-1915-ground.geojson, in its course of today.
//
// Phase 1 has the blocks where the units stand on the evening of 25 September, phase 2 where they stand on the morning
// of 26 September (the 46th where it starts on 13 October). The zones are those of map-design.yaml: the line at the end
// of each phase. Block widths are unknown to the sources and chosen to read on the map. Reconstructions of the plan:
// the four German regiments of phase 1, and the part of the Hill 70 reserves in the attack of 8 October.
//
// Points are [lon, lat]; bearings are of the compass.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/090-autumn-1915';
const bbox = [2.738, 50.428, 2.846, 50.536];

const unit = (side, at, width, facing, id, name, depth = side === 'britain' ? 350 : 300) =>
  ({ side, type: 'infantry', at, width, depth, facing, id, name });
const arrow = (side, pts, id, name, style, width = 110) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon) => ({ lnglat, icon, color, label, note });

// --- the ground, the same on both phases ---
const canal = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/090-autumn-1915/battles/loos-1915-ground.geojson'), 'utf8'))
  .features.filter(f => /^Canal d'Aire/i.test(f.properties.name))
  .map(f => ({ path: f.geometry.coordinates, width: 60, id: 'la-bassee-canal', name: 'The La Bassée canal' }));
const FRONT = [[2.770, 50.534], [2.768, 50.528], [2.767, 50.512], [2.768, 50.500], [2.768, 50.485], [2.765, 50.465], [2.764, 50.441]];
const shift = (pts, dx) => pts.map(([x, y]) => [+(x + dx).toFixed(4), y]);
const second = { side: 'germany', style: 'trench', width: 50, id: 'german-second-position', name: 'The German second position',
  path: [[2.795, 50.5115], [2.8, 50.503], [2.8045, 50.496], [2.8105, 50.489], [2.815, 50.4825], [2.8265, 50.477], [2.8275, 50.468],
    [2.828, 50.459], [2.822, 50.4515], [2.813, 50.446], [2.803, 50.4405]] };

const DIV = {
  d47: '47th (London) Division under Charles Barter', d15: '15th (Scottish) Division under Frederick McCracken',
  d1: '1st Division under Arthur Holland', d7: '7th Division under Sir Thompson Capper',
  d9: '9th (Scottish) Division under George Thesiger', d2: '2nd Division under Henry Horne',
};

const SOURCES = {
  edmonds: 'J. E. Edmonds, Military Operations, France and Belgium, 1915, vol. II, 1928',
  nam: 'National Army Museum, "Battle of Loos"',
  jones: 'Spencer Jones, "The Nadir of the Regular Army: 28th Division and the Battle for the Hohenzollern Redoubt, September-October 1915", Journal of the Society for Army Historical Research, 98, 2020',
  gas: '"Gas Warfare", 1914-1918-online',
  wiki: 'Wikipedia, "Battle of Loos"',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, zones, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1914-1915/.plans/loos-1915.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, `zones: [${zones.join(', ')}]`, 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the gas cloud: 25 September, the blocks at nightfall, the arrows from the trenches of the morning ---
writePlan(page('040-loos-the-gas-cloud', 'Loos: the Gas Cloud', '25 September 1915', '1915-09-25',
  ['germany-loos-1915', 'france-loos-1915', 'belgium-ridges-1915', 'britain-1914', 'neutral-1914'], ['edmonds', 'nam', 'gas', 'wiki']), {
  bbox,
  emblem: {
    water: canal,
    works: [
      { side: 'britain', style: 'trench', width: 50, id: 'british-front', path: shift(FRONT, -0.002), name: 'The British front trenches, where the gas is let out' },
      { side: 'germany', style: 'trench', width: 50, id: 'german-front', path: shift(FRONT, 0.002), name: 'The German front trenches on the morning of 25 September' },
      second,
    ],
    units: [
      unit('britain', [2.7815, 50.4452], 1400, 156, '47th-division', `${DIV.d47}, by the Double Crassier, facing Lens`),
      unit('britain', [2.8015, 50.4605], 1500, 95, '15th-division', `${DIV.d15}, on the slope below Hill 70`),
      unit('britain', [2.8055, 50.4755], 1200, 90, '1st-division', `${DIV.d1}, at the Lens to La Bassée road`),
      unit('britain', [2.7976, 50.4910], 1000, 53, '7th-division', `${DIV.d7}, before Cité Saint-Élie`),
      unit('britain', [2.7840, 50.5014], 1000, 45, '9th-division', `${DIV.d9}, at Fosse 8 and the Hohenzollern Redoubt`),
      unit('britain', [2.7590, 50.5220], 1500, 90, '2nd-division', `${DIV.d2}, back in its own trenches`),
      unit('germany', [2.8290, 50.4470], 1000, 315, '22nd-reserve-regiment', '22nd Reserve Regiment: its reserve battalion, north of Lens'),
      unit('germany', [2.8145, 50.4558], 800, 275, 'hill-70-reserves', 'German reserves from Lens, back in the redoubt on Hill 70'),
      unit('germany', [2.8305, 50.4725], 1100, 270, '157th-regiment', '157th Regiment: its reserve battalion, from the Bois Hugo to Hulluch'),
      unit('germany', [2.8190, 50.4875], 800, 250, 'hulluch-garrison', 'The German garrison of Hulluch'),
      unit('germany', [2.8095, 50.4975], 900, 235, '11th-reserve-regiment', '11th Reserve Regiment: its reserve battalion, by Cité Saint-Élie'),
      unit('germany', [2.7755, 50.5215], 1400, 270, '16th-regiment', '16th Regiment, holding its front at the canal'),
    ],
    arrows: [
      arrow('britain', [[2.7612, 50.4505], [2.7690, 50.4500], [2.7765, 50.4475]], '47th-attack', 'The 47th Division takes its ground by the Double Crassier'),
      arrow('britain', [[2.7612, 50.4600], [2.7780, 50.4590], [2.7975, 50.4603]], '15th-attack', 'The 15th Division takes Loos and goes on over Hill 70'),
      arrow('britain', [[2.7625, 50.4740], [2.7810, 50.4745], [2.8020, 50.4755]], '1st-attack', 'The 1st Division reaches the Lens to La Bassée road'),
      arrow('britain', [[2.7645, 50.4865], [2.7790, 50.4865], [2.7938, 50.4893]], '7th-attack', 'The 7th Division reaches the road before Cité Saint-Élie'),
      arrow('britain', [[2.7640, 50.4975], [2.7720, 50.4980], [2.7795, 50.4998]], '9th-attack', 'The 9th Division takes the Hohenzollern Redoubt and Fosse 8'),
      arrow('britain', [[2.7625, 50.5190], [2.7665, 50.5188], [2.7715, 50.5190]], '2nd-attack', 'The 2nd Division attacks, fails and goes back'),
      arrow('germany', [[2.8190, 50.4355], [2.8165, 50.4430], [2.8150, 50.4512]], 'hill-70-retaken', 'German battalions from Lens take back the redoubt on Hill 70'),
    ],
    clashes: [{ at: [2.8085, 50.4562], size: 260 }],
  },
  markers: {
    'loos-the-gas-cloud-loos': mark([2.7926, 50.4576], 'Loos', 'Taken by the 15th Division in the morning', 'britain', 'flag'),
    'loos-the-gas-cloud-hill-70': mark([2.8190, 50.4605], 'Hill 70', 'The Germans take back its redoubt', 'germany', 'mountain'),
    'loos-the-gas-cloud-hulluch': mark([2.8195, 50.4835], 'Hulluch', 'Stays in German hands', 'germany', 'flag'),
    'loos-the-gas-cloud-redoubt': mark([2.7710, 50.5078], 'Hohenzollern Redoubt', 'Taken with Fosse 8 behind it', 'britain', 'swords'),
    'loos-the-gas-cloud-rawlinson': mark([2.7560, 50.4670], 'Rawlinson', 'IV Corps: 47th, 15th and 1st Divisions', 'britain', 'user'),
    'loos-the-gas-cloud-gough': mark([2.7560, 50.5030], 'Gough', 'I Corps: 7th, 9th and 2nd Divisions', 'britain', 'user'),
  },
});

// --- 2. the reserves: the blocks on the morning of 26 September, the arrows to 13 October ---
writePlan(page('050-loos-the-reserves', 'Loos: the Reserves', '26 September – 13 October 1915', '1915-09-26',
  ['germany-autumn-1915', 'france-autumn-1915', 'belgium-ridges-1915', 'britain-1914', 'neutral-1914'], ['edmonds', 'nam', 'jones', 'wiki']), {
  bbox,
  emblem: {
    water: canal,
    works: [second],
    units: [
      unit('britain', [2.7815, 50.4452], 1400, 156, '47th-division', `${DIV.d47}, by the Double Crassier, facing Lens`),
      unit('britain', [2.8000, 50.4598], 900, 95, '15th-division', `${DIV.d15}, on the slope below Hill 70`),
      unit('britain', [2.8125, 50.4690], 900, 90, '21st-division', '21st Division under George Forestier-Walker, at the Chalk Pit and the Bois Hugo'),
      unit('britain', [2.7990, 50.4743], 900, 90, '24th-division', '24th Division under Sir J. G. Ramsay, south-west of Hulluch'),
      unit('britain', [2.8010, 50.4832], 800, 75, '1st-division', `${DIV.d1}, before Hulluch`),
      unit('britain', [2.7790, 50.4885], 900, 55, '7th-division', `${DIV.d7}, in the old German front line west of the Quarries`),
      unit('britain', [2.7850, 50.5032], 900, 45, '9th-division', `${DIV.d9}, at Fosse 8 with a brigade of the 24th`),
      unit('britain', [2.7535, 50.4735], 1100, 120, 'guards-division', 'Guards Division under the Earl of Cavan, in reserve'),
      unit('britain', [2.7640, 50.4985], 1000, 80, '46th-division', '46th (North Midland) Division under E. J. Montagu-Stuart-Wortley, 13 October'),
      unit('germany', [2.8155, 50.4555], 800, 285, 'hill-70-reserves', 'German reserves from Lens, in the redoubt on Hill 70'),
      unit('germany', [2.8190, 50.4875], 800, 250, 'hulluch-garrison', 'The German garrison of Hulluch and the second position'),
      unit('germany', [2.7970, 50.5005], 1100, 240, 'northern-reserves', 'German reserves from the north, before Cité Saint-Élie and Haisnes'),
    ],
    arrows: [
      arrow('britain', [[2.7580, 50.4715], [2.7750, 50.4600], [2.7920, 50.4530], [2.8095, 50.4538]], 'guards-attack', 'The Guards come up through Loos and attack Hill 70, 27 September'),
      arrow('britain', [[2.8080, 50.4668], [2.7930, 50.4662], [2.7770, 50.4670]], '21st-retreat', 'The 21st Division falls back, 26 September', 'dashed', 90),
      arrow('britain', [[2.7955, 50.4740], [2.7860, 50.4738], [2.7750, 50.4745]], '24th-retreat', 'The 24th Division falls back, 26 September', 'dashed', 90),
      arrow('britain', [[2.8150, 50.4655], [2.8165, 50.4620], [2.8165, 50.4585]], '21st-attack', 'The 21st Division drifts south-east towards Hill 70'),
      arrow('britain', [[2.8025, 50.4745], [2.8150, 50.4768], [2.8258, 50.4745]], '24th-attack', 'The 24th Division reaches the uncut wire of the second position'),
      arrow('britain', [[2.7675, 50.4988], [2.7710, 50.4992], [2.7755, 50.4998]], '46th-attack', 'The 46th Division attacks the Hohenzollern Redoubt, 13 October'),
      arrow('britain', [[2.7830, 50.5010], [2.7810, 50.4998], [2.7785, 50.4985]], '9th-retreat', 'The line goes back from Fosse 8 to the redoubt, 27 September', 'dashed', 90),
      arrow('germany', [[2.8245, 50.4590], [2.8235, 50.4665], [2.8160, 50.4690]], 'bois-hugo-attack', 'The Germans counter-attack through the Bois Hugo, 26 September'),
      arrow('germany', [[2.8200, 50.4845], [2.8205, 50.4815], [2.8205, 50.4780]], 'hulluch-fire', 'Fire from Hulluch into the side of the attack', 'fire', 80),
      arrow('germany', [[2.7945, 50.5090], [2.7850, 50.5105], [2.7775, 50.5070], [2.7765, 50.5015]], 'fosse-8-retaken', 'The Germans take back Fosse 8 by 27 September and the redoubt by 4 October'),
      arrow('germany', [[2.8165, 50.4475], [2.8080, 50.4490], [2.7985, 50.4495]], 'october-attack', 'The German counter-attack of 8 October, which fails'),
    ],
    clashes: [{ at: [2.7768, 50.4998], size: 240 }],
  },
  markers: {
    'loos-the-reserves-21st': mark([2.8100, 50.4628], '21st Division', 'Attacks at 11 and is thrown back', 'britain', 'swords'),
    'loos-the-reserves-24th': mark([2.7900, 50.4782], '24th Division', 'Stopped by uncut wire', 'britain', 'swords'),
    'loos-the-reserves-cavan': mark([2.7460, 50.4690], 'Cavan', 'The Guards attack on 27 September', 'britain', 'user'),
    'loos-the-reserves-loos': mark([2.7926, 50.4576], 'Loos', 'Stays in allied hands', 'britain', 'flag'),
    'loos-the-reserves-hill-70': mark([2.8225, 50.4550], 'Hill 70', 'The Germans keep the redoubt', 'germany', 'mountain'),
    // The 46th's label, left of its block, makes the redoubt's label stand above its icon, clear of the block and the arrows.
    'loos-the-reserves-46th': mark([2.7508, 50.5043], '46th Division', 'Attacks 13 October', 'britain', 'swords'),
    'loos-the-reserves-redoubt': mark([2.7700, 50.5092], 'Hohenzollern Redoubt', 'Most of it German again, 13 October', 'germany', 'swords'),
  },
});
