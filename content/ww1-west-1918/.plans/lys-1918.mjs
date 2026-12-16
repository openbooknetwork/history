// Writes the phase page of the Battle of the Lys, 12-29 April 1918: page.yaml and markers.yaml of
// pages/030-the-lys-and-the-aisne/015-the-kemmelberg. Change them here and run it again:
// `node content/ww1-west-1918/.plans/lys-1918.mjs` from the repo root.
//
// The plan is .plan/030-the-lys-and-the-aisne/battles/lys-1918.yaml. Its one phase runs 12-29 April; the page of
// the card, georgette-breaks-in, tells 9-11 April on its own map. The blocks stand where each unit is at the end of
// the phase, on 29 April, and the arrows give what moved in it. The field is drawn in [lon, lat]: at about 50 km
// across it needs no local frame. Facing is a compass bearing: the Germans face west and north-west, the allies
// east and south-east (a reconstruction in the plan, from the advance westward).
//
// Reconstructions, kept out of every text: the 55th Division at Festubert, where it held on 9 April; the places of
// the Portuguese 2nd Division behind the line, which no claim gives after 9 April; the places of the 19th and 25th
// Divisions on the Kemmel line, which no claim gives after 10 April; the reserve divisions at Estaires, where the
// plan's opens leaves them with no move; the 40th Division behind the line, which no claim places after 9 April
// (the plan's opens leaves it out, but its units list has it, and the check wants each unit drawn). The Sixth Army's drive in the centre on Bailleul (030.16 gives no army). Every width is unknown in the plan and
// chosen to read on a phone.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/030-the-lys-and-the-aisne';
const bbox = [2.42, 50.5, 3.1, 51.0];

const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the water, from the ground file: the Lys, the Lawe and the Yser Canal (OpenStreetMap) ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/030-the-lys-and-the-aisne/battles/lys-1918-ground.geojson'), 'utf8'));
const thin = c => c.filter((_, i, a) => i % 2 === 0 || i === a.length - 1);
const WATER = { 'La Lys': ['lys', 'The Lys'], 'Leie - La Lys': ['lys', 'The Lys'], 'La Lawe': ['lawe', 'The Lawe'],
  Ieperleekanaal: ['yser-canal', 'The Yser Canal'] };
const water = ground.features
  .filter(ft => WATER[ft.properties.name] && ft.properties.km >= 2)
  .map(ft => ({ path: thin(ft.geometry.coordinates), width: 250, id: WATER[ft.properties.name][0], name: WATER[ft.properties.name][1] }));

// The page keys the generator owns besides the plan: title, date, when, no zones (a battle plan shows none), and
// the sources of the phase.
const SOURCES = [
  '"Battle of the Lys (1918)", Wikipedia',
  'Alexander Watson, "German Spring Offensives 1918", 1914-1918-online',
  'Graydon A. Tunstall, "The Military Collapse of the Central Powers", 1914-1918-online',
  'Robert Weldon Whalen, "War Losses (Germany)", 1914-1918-online',
];
const q = s => JSON.stringify(s);
function page(dir, title, date, when) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1918/.plans/lys-1918.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...SOURCES.map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- the one phase: Hazebrouck holds, the Kemmelberg falls, 12-29 April ---
const P = 'the-kemmelberg';
writePlan(page(`015-${P}`, 'Hazebrouck Holds, the Kemmelberg Falls', '12–29 April 1918', '1918-04-12'), {
  bbox,
  emblem: {
    water,
    units: [
      // Germany
      unit('germany', 'infantry', [2.715, 50.7], 7000, 2500, 280, 'sixth-army',
        'German Sixth Army under Ferdinand von Quast, eight divisions on 9 April (Edmonds): it takes Merville and Bailleul'),
      unit('germany', 'infantry', [2.69, 50.618], 5000, 2500, 210, 'sixth-army',
        'German Sixth Army under Ferdinand von Quast: its attack towards Béthune on 18 April is beaten off'),
      unit('germany', 'infantry', [2.85, 50.765], 6000, 2500, 320, 'fourth-army',
        'German Fourth Army under Friedrich Sixt von Armin: three divisions take the Kemmelberg, 25–26 April (Edmonds)'),
      // Britain, from south to north
      unit('britain', 'infantry', [2.75, 50.535], 4000, 1800, 45, '55th-division', 'British 55th Division by Festubert'),
      unit('britain', 'infantry', [2.625, 50.582], 5000, 1800, 20, '4th-division', 'British 4th Division on Hinges Ridge'),
      unit('britain', 'infantry', [2.62, 50.668], 4500, 1800, 100, '5th-division', 'British 5th Division in Nieppe Forest'),
      unit('britain', 'infantry', [2.5, 50.665], 3500, 1800, 90, '40th-division', 'British 40th Division, broken on 9 April'),
      unit('britain', 'infantry', [2.7, 50.643], 3500, 1800, 100, 'reserve-divisions',
        'British reserve divisions at Estaires, where they stopped the Germans on 9 April'),
      unit('britain', 'infantry', [2.85, 50.818], 4000, 1800, 170, '25th-division', 'British 25th Division'),
      unit('britain', 'infantry', [2.925, 50.828], 3500, 1800, 160, '19th-division', 'British 19th Division, broken at Mesen on 10 April'),
      unit('britain', 'infantry', [2.915, 50.885], 6000, 1800, 90, 'second-army-north',
        'Northern flank of the British Second Army under Herbert Plumer, drawn back to Ypres and the Yser Canal'),
      // Portugal, Australia, France, Belgium
      unit('portugal', 'infantry', [2.52, 50.56], 3500, 1800, 90, 'portuguese-2nd-division',
        'Portuguese 2nd Division under Manuel Gomes da Costa, three brigades (Meneses), routed on 9 April'),
      unit('australia', 'infantry', [2.645, 50.716], 4000, 1800, 100, '1st-australian-division',
        '1st Australian Division before Hazebrouck: it stops the Sixth Army on 13 April'),
      unit('france', 'infantry', [2.745, 50.828], 4500, 1800, 145, 'french-division',
        'French division sent by Foch: it relieves the British on the Kemmelberg and loses it on 25–26 April'),
      unit('belgium', 'infantry', [2.86, 50.955], 5500, 1800, 90, 'belgian-army',
        'Belgian Army at Merkem: it beats off an attack from Houthulst Forest on 17 April'),
    ],
    arrows: [
      arrow('germany', [[2.8, 50.66], [2.71, 50.648], [2.66, 50.672], [2.662, 50.703]], 600, 'sixth-army-hazebrouck',
        'The Sixth Army drives west on Hazebrouck from 12 April and takes Merville'),
      arrow('germany', [[2.88, 50.705], [2.8, 50.728], [2.735, 50.745]], 600, 'sixth-army-bailleul',
        'The German centre drives forward and takes Bailleul, 13–15 April'),
      arrow('germany', [[2.72, 50.64], [2.68, 50.61], [2.648, 50.597]], 500, 'sixth-army-bethune',
        'The Sixth Army attacks towards Béthune on 18 April and is beaten off'),
      arrow('germany', [[2.9, 50.755], [2.85, 50.772], [2.815, 50.787], [2.782, 50.8]], 600, 'fourth-army-kemmelberg',
        'The Fourth Army takes the Kemmelberg, 25–26 April, and the Scherpenberg on 29 April'),
      arrow('britain', [[3.02, 50.9], [2.98, 50.893], [2.94, 50.887]], 500, 'second-army-withdrawal',
        'Plumer’s northern flank falls back from Passendale to Ypres and the Yser Canal', 'dashed'),
      arrow('germany', [[2.97, 50.975], [2.92, 50.965], [2.89, 50.958]], 400, 'houthulst-attack',
        'A German attack from Houthulst Forest on Merkem, 17 April, beaten off by the Belgians'),
    ],
    clashes: [
      { at: [2.664, 50.703], size: 1200 },
      { at: [2.646, 50.598], size: 1000 },
      { at: [2.8, 50.793], size: 1200 },
      { at: [2.889, 50.958], size: 1000 },
    ],
  },
  markers: {
    [`${P}-quast`]: mark([2.78, 50.67], 'Quast', 'German Sixth Army', 'germany'),
    [`${P}-sixt-von-armin`]: mark([2.91, 50.775], 'Sixt von Armin', 'German Fourth Army', 'germany'),
    [`${P}-plumer`]: mark([2.97, 50.865], 'Plumer', 'British Second Army', 'britain'),
    [`${P}-kemmelberg`]: mark([2.818, 50.782], 'the Kemmelberg', 'Taken by the Fourth Army, 25–26 April', 'germany', 'mountain'),
    [`${P}-ypres`]: mark([2.885, 50.851], 'Ypres', 'Held by the British', 'britain', 'map-pin'),
    [`${P}-passendale`]: mark([3.0, 50.9], 'Passendale', 'Given up by the British, April 1918', 'britain', 'map-pin'),
  },
  show: ['hazebrouck'],
});

console.log('lys-1918: bbox', JSON.stringify(bbox), 'water pieces', water.length);
