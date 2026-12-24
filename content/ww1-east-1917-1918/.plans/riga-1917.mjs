// Writes the two phase pages of the battle of Riga, 1–3 September 1917: page.yaml and markers.yaml of
// 020-riga-the-crossing and 030-riga-the-jugla in pages/040-riga-and-the-islands. Change them here and run it again:
// `node content/ww1-east-1917-1918/.plans/riga-1917.mjs` from the repo root.
//
// The plan is .plan/040-riga-and-the-islands/battles/riga-1917.yaml. Each unit takes the id the plan gives it. The
// Dvina and the Jugla (the Mazā Jugla with the lower Jugla and its lake) come from battles/riga-1917-ground.geojson.
// A block stands where its unit is late in the phase, and its arrow starts where the unit opens it.
//
// Reconstructions, which no text tells: the place of the guns of both sides; how far the divisions stand from the
// north bank on 1 September; the ground of both sides west of the Dvina, on the road from Mitau; the stretch of the
// Jugla that is fought over, 24.44 to 24.65 E, with the Russians on its north bank; the XLIII Corps west of the
// Latvian riflemen there; the LI Corps as the force that breaks the line; the VI Corps as the one that enters Riga;
// the roads of every retreat. The Dvina is drawn 350 m wide (300 to 400 in the plan). Every other width and depth is
// unknown and chosen to read on the map; no text gives one.
//
// Frame: origin on the Dvina by Uxküll, u due north, w east, in metres. Near Uxküll the river runs along about 105
// degrees, so the Germans face 15 and the Russians 195.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/040-riga-and-the-islands';
const GROUND = path.join(STORY, '.plan/040-riga-and-the-islands/battles/riga-1917-ground.geojson');

const f = frame([24.495, 56.82], 0), P = f.p;
const UXKULL = [24.50, 56.83];

const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, ...(color ? { color } : {}), label, ...(note ? { note } : {}) });

// --- the ground, the same on both phases ---
const ground = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features;
const river = (name, width, id, label) => ground
  .filter(x => x.properties.name === name && x.geometry.type === 'LineString' && x.properties.km > 1)
  .map(x => ({ path: x.geometry.coordinates, width, id, name: label }));
const lake = ground.find(x => x.properties.name === 'Juglas ezers').geometry.coordinates[0];
const water = [
  ...river('Даугава', 350, 'dvina', 'The Dvina'),
  ...river('Mazā Jugla', 150, 'jugla', 'The Jugla'),
  ...river('Jugla', 150, 'jugla', 'The Jugla'),
  { area: lake, id: 'jugla', name: 'The Jugla' },
];

const SOURCES = {
  noorman: 'Randy Noorman, The Battle of Riga: A Case Study for Successful Breakthrough Operations, Military Review (September-October 2025)',
  hoffmann: 'Max Hoffmann, Aufzeichnungen, vol. 2 (1929)',
  denikin: 'Anton Denikin, The Russian Turmoil (1922)',
  jekabsons: 'Ēriks Jēkabsons, Latvian Riflemen, 1914-1918-online',
  ludendorff: 'Erich Ludendorff, My War Memories, vol. 2 (1919)',
  wiki: 'Wikipedia, "Battle of Jugla"',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-east-1917-1918/.plans/riga-1917.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`,
    'zones: []', 'routes: []', 'sources:', ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the crossing, 1 September: the guns, three divisions over the Dvina, the 186th Division breaks ---
{
  const id = 'riga-the-crossing', DE = 15, RU = 195;
  const trench = (du, tid, name) => ({ side: 'russia', width: 130, style: 'trench', id: tid, name,
    path: f.path([[2500, -6600], [2650, -4600], [2750, -2800], [1800, -1000], [700, 100], [-200, 900], [-200, 3000], [350, 4300], [-700, 5900]].map(([u, w]) => [u + du, w])) });
  const bridge = (u, w) => ({ side: 'germany', width: 130, id: 'de-bridges', name: 'Pontoon bridges, one for each division', path: f.path([[u - 450, w - 120], [u + 450, w + 120]]) });
  writePlan(page(`020-${id}`, 'The Crossing of the Dvina', '1 September 1917', '1917-09-01', ['noorman', 'hoffmann', 'wiki']), {
    bbox: [23.945, 56.76, 24.63, 56.98],
    emblem: {
      water,
      works: [
        trench(0, 'ru-first-line', 'First line of the Russian trenches'),
        trench(900, 'ru-second-line', 'Second line of the Russian trenches'),
        bridge(1950, -5300), bridge(650, -800), bridge(-880, 2700),
      ],
      units: [
        unit('germany', 'artillery', P(-2700, -300), 8500, 1100, DE, 'de-guns', 'German guns under Bruchmüller: more than 1,100 guns, howitzers and mortars'),
        unit('germany', 'infantry', P(4735, -3360), 3200, 1100, DE, 'de-2nd-guards', '2nd Guards Division, LI Corps under Berrer, on the left'),
        unit('germany', 'infantry', P(3700, 500), 3200, 1100, DE, 'de-14th-bavarian', '14th Bavarian Division, LI Corps under Berrer, in the centre'),
        unit('germany', 'infantry', P(2665, 4360), 3200, 1100, DE, 'de-19th-reserve', '19th Reserve Division, LI Corps under Berrer, on the right'),
        unit('russia', 'infantry', P(6150, -300), 4500, 1000, RU, 'ru-186th', '186th Rifle Division, XLIII Corps under Boldyrev: some surrender, most run'),
        unit('russia', 'artillery', P(7850, -3300), 1800, 930, RU, 'ru-guns', 'Russian guns, 66 in this sector, most of them left behind'),
        unit('russia', 'infantry', [24.06, 56.888], 5500, 1500, 215, 'ru-siberian-corps', 'II and VI Siberian Corps, in what is left of the bridgehead'),
        unit('germany', 'infantry', [24.0, 56.815], 5500, 1500, 35, 'de-bridgehead', 'Three German divisions, facing the bridgehead'),
      ],
      arrows: [
        arrow('germany', f.path([[-1700, -3000], [2900, -2300]]), 500, 'de-bombardment', 'The bombardment, from 4 in the morning', 'fire'),
        arrow('germany', f.path([[-3000, 1500], [600, 2200]]), 500, 'de-bombardment', 'The bombardment, from 4 in the morning', 'fire'),
        arrow('germany', f.path([[700, -4700], [2500, -4250], [4050, -3650]]), 380, 'de-2nd-guards', 'The 2nd Guards Division crosses, from 9.10'),
        arrow('germany', f.path([[-900, -1500], [1300, -1150], [3000, -100]]), 380, 'de-14th-bavarian', 'The 14th Bavarian Division crosses, from 9.10'),
        arrow('germany', f.path([[-1900, 3400], [-200, 3700], [1950, 4150]]), 380, 'de-19th-reserve', 'The 19th Reserve Division crosses, from 9.10'),
        arrow('russia', f.path([[6950, -600], [8200, -300], [10300, -700]]), 350, 'ru-186th', 'The 186th Rifle Division runs', 'dashed'),
        arrow('russia', f.path([[5900, 2100], [7200, 2900], [9600, 3200]]), 350, 'ru-186th', 'The 186th Rifle Division runs', 'dashed'),
        arrow('russia', [[24.072, 56.902], [24.085, 56.922], [24.1, 56.94]], 450, 'ru-siberian-corps', 'By one account, the rest of the bridgehead is cleared in haste', 'dashed'),
      ],
    },
    markers: {
      // No marker for Uxküll: on a phone it covers the crossing, and the bridgehead keeps the frame wide.
      [`${id}-dvina`]: mark([24.299, 56.844], 'the Dvina', null, null, 'waves'),
      [`${id}-berrer`]: mark(P(1200, 8200), 'Berrer', 'LI Corps', 'germany'),
      [`${id}-bruchmueller`]: mark(P(-2700, -6500), 'Bruchmüller', 'The German guns', 'germany'),
      [`${id}-boldyrev`]: mark(P(9600, -7800), 'Boldyrev', 'XLIII Corps', 'russia'),
      [`${id}-siberian-corps`]: mark([24.16, 56.872], 'Siberian corps', 'The bridgehead before Riga', 'russia', 'swords'),
    },
    show: ['riga-sept-1917'],
  });
}

// --- 2. the Jugla and Riga, 2–3 September: the stand, the breakthrough, the city entered, the army away ---
{
  const id = 'riga-the-jugla';
  writePlan(page(`030-${id}`, 'The Jugla and the Fall of Riga', '2 – 3 September 1917', '1917-09-02', ['noorman', 'jekabsons', 'denikin', 'hoffmann', 'ludendorff', 'wiki']), {
    bbox: [23.93, 56.775, 24.76, 57.095],
    emblem: {
      water,
      units: [
        unit('germany', 'infantry', [24.02, 56.853], 5000, 1500, 35, 'de-bridgehead', 'German divisions on the road from Mitau'),
        unit('germany', 'infantry', [24.232, 56.908], 3500, 1400, 315, 'de-vi-corps', 'German VI Corps, by one account before Riga by nightfall on 2 September'),
        unit('germany', 'infantry', [24.525, 56.858], 4500, 1400, 20, 'de-li-corps', 'German LI Corps under Berrer'),
        unit('germany', 'infantry', [24.665, 56.832], 3500, 1400, 75, 'de-iii-reserve-corps', 'German III Reserve Corps, by one account covering the eastern flank'),
        unit('russia', 'infantry', [24.47, 56.923], 4000, 1400, 195, 'ru-xliii-corps', 'Russian XLIII Corps under Boldyrev, holding the Jugla'),
        unit('russia', 'infantry', [24.61, 56.894], 3500, 1400, 195, 'ru-latvian-riflemen', 'Latvian riflemen, one or both of their brigades, holding the Jugla'),
        unit('russia', 'infantry', [24.35, 57.03], 4500, 1500, 60, 'ru-siberian-corps', 'II and VI Siberian Corps, going back north-east'),
      ],
      arrows: [
        arrow('germany', [[24.04, 56.872], [24.06, 56.893], [24.08, 56.92]], 500, 'de-bridgehead', 'The Germans attack along the road from Mitau, 2 September'),
        arrow('germany', [[24.405, 56.85], [24.335, 56.86], [24.25, 56.895]], 500, 'de-vi-corps', 'By one account, the VI Corps goes down the Dvina, 2 September'),
        arrow('germany', [[24.212, 56.919], [24.175, 56.934], [24.135, 56.947]], 500, 'de-vi-corps', 'The Germans enter Riga, 3 September'),
        arrow('germany', [[24.565, 56.826], [24.6, 56.828], [24.645, 56.83]], 400, 'de-iii-reserve-corps', 'By one account, the III Reserve Corps covers the eastern flank'),
        arrow('germany', [[24.535, 56.868], [24.542, 56.905], [24.54, 56.96]], 600, 'de-li-corps', 'The Germans break the line on the Jugla towards evening and turn north, 2 September'),
        arrow('russia', [[24.09, 56.935], [24.14, 56.965], [24.23, 57.012], [24.31, 57.025]], 500, 'ru-siberian-corps', 'The Twelfth Army leaves Riga', 'dashed'),
        arrow('russia', [[24.39, 57.037], [24.47, 57.055], [24.56, 57.085]], 500, 'ru-siberian-corps', 'The Twelfth Army goes back towards Wenden', 'dashed'),
        arrow('russia', [[24.475, 56.934], [24.5, 56.985], [24.59, 57.05]], 400, 'ru-xliii-corps', 'The XLIII Corps falls back', 'dashed'),
        arrow('russia', [[24.62, 56.905], [24.645, 56.97], [24.72, 57.06]], 400, 'ru-latvian-riflemen', 'The Latvian riflemen fall back to the front near Sigulda', 'dashed'),
      ],
      clashes: [{ at: [24.485, 56.904], size: 900 }, { at: [24.585, 56.876], size: 900 }],
    },
    markers: {
      [`${id}-uexkull`]: mark(UXKULL, 'Uxküll', null, 'germany', 'map-pin'),
      [`${id}-river`]: mark([24.387, 56.917], 'the Jugla', null, null, 'waves'),
      [`${id}-berrer`]: mark([24.46, 56.852], 'Berrer', null, 'germany'),
      [`${id}-boldyrev`]: mark([24.405, 56.976], 'Boldyrev', 'XLIII Corps', 'russia'),
      [`${id}-latvian-riflemen`]: mark([24.715, 56.91], 'Latvian riflemen', 'Lose heavily on the Jugla', 'russia', 'swords'),
    },
    show: ['riga-sept-1917'],
  });
}

console.log('riga-1917: Uxküll at', JSON.stringify(UXKULL));
