// Writes the two phase pages of the Battle of Dobro Pole, 15 – 17 September 1918: page.yaml and markers.yaml.
// Change them here and run it again: `node content/ww1-south-1914-1918/.plans/dobro-pole-1918.mjs` from the repo
// root.
//
// The plan is .plan/090-dobro-pole/battles/dobro-pole-1918.yaml. The card's site, Dobro Pole, and the Sokol,
// Kravica and the Vetrenik stand where .plans/pages090.mjs puts them; no source read gives the heights a
// coordinate, so the rest are placed by the order the claims give: Point 1765 behind (north of) Dobro Pole, the
// Kravički Kamen between Kravica and the Vetrenik (090.15), the Kozjak north of the Vetrenik (Villari: "Hill 1550,
// north of the Vetrenik", 090.16), Blatec north of the Kozjak on the third line (090.17), and Zborsko west of the
// Serbian First Army, as the plan and names.yaml have it (090.16). The Crna is the plan's ground file,
// battles/dobro-pole-1918-ground.geojson (OpenStreetMap "Crna Reka"); the Gradešnica is not drawn.
//
// Reconstructions, which no text speaks of: the Bulgarian 2nd Division on the west and the 3rd on the east; the
// French 16th Colonial Division and the Greeks before Zborsko; the course of the Bulgarian first and second lines
// between the heights the claims name; the places of the Yugoslav and Timok Divisions behind the French; the
// Bulgarian 2nd Division's place behind the Crna and the 3rd's on its third line. The fronts of every block are
// unknown and chosen to read on a phone; no text gives them.
//
// Each block is the unit's place at the end of its phase; a move during the phase is an arrow. The Allies face
// north, up the slopes; the Bulgarians face south.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/090-dobro-pole';
const PLAN = path.join(STORY, '.plan/090-dobro-pole/battles');

// --- the ground ---
// Metres to degrees at 41° N: a point dx metres east and dy metres north of [lng, lat].
const KX = 1 / 84000, KY = 1 / 111000;
const off = ([lng, lat], dx, dy) => [+(lng + dx * KX).toFixed(5), +(lat + dy * KY).toFixed(5)];
const T = {
  sokol: [21.845, 41.03], dobroPole: [21.885, 41.035], p1765: [21.893, 41.047], kravica: [21.915, 41.045],
  kamen: [21.932, 41.053], vetrenik: [21.95, 41.06], kozjak: [21.955, 41.104], blatec: [21.895, 41.142],
  zborsko: [21.708, 41.03],
};
const ground = JSON.parse(fs.readFileSync(path.join(PLAN, 'dobro-pole-1918-ground.geojson'), 'utf8'));
const crna = ground.features.find(f => f.properties.name === 'Crna Reka').geometry.coordinates;
const water = [{ path: crna, width: 60, id: 'crna', name: 'The Crna' }];

const N = 0, S = 180;
const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'mountain') => ({ lnglat, icon, color, label, note });

// The Bulgarian lines, as works. Their course between the named heights is a reconstruction.
const firstLine = { side: 'bulgaria', style: 'trench', width: 60, id: 'bulgarian-first-line',
  name: 'The Bulgarian first line from the Sokol to the Vetrenik',
  path: [off(T.sokol, -1200, 300), off(T.sokol, 0, 350), off(T.dobroPole, 0, 350), off(T.kravica, 0, 350),
    off(T.kamen, 0, 350), off(T.vetrenik, 0, 350), off(T.vetrenik, 1500, 600)] };
const secondLine = { side: 'bulgaria', style: 'trench', width: 60, id: 'bulgarian-second-line',
  name: 'The Bulgarian second line from the Crna to the Kozjak',
  path: [[21.672, 41.072], [21.74, 41.077], [21.80, 41.079], [21.86, 41.081], [21.91, 41.088],
    off(T.kozjak, 0, -350), off(T.kozjak, 2500, 0)] };

// Blocks that stand still from the first phase to the second.
const div122 = unit('france', 'infantry', [21.864, 41.046], 3000, 800, N, 'division-122nd',
  'French 122nd Division, on the Sokol, Dobro Pole and Point 1765');
const col17 = unit('france', 'infantry', [21.922, 41.061], 1800, 800, N, 'colonial-17th',
  'French 17th Colonial Division, on Kravica and the Kravički Kamen');

// --- the page keys besides the plan ---
const SOURCES = {
  falls: 'Falls, Military Operations Macedonia vol. 2, ch. VIII',
  villari: 'Villari, The Macedonian Campaign, ch. XIV',
  hall: "1914-1918-online, 'Bulgaria': 1918",
  wiki: "Wikipedia, 'Battle of Dobro Pole'",
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-south-1914-1918/.plans/dobro-pole-1918.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the assault, 15 September: the first line falls from the Sokol to the Vetrenik ---
{
  const id = 'dobro-pole-the-assault';
  writePlan(page(`040-${id}`, 'Dobro Pole: the Assault', '15 September 1918', '1918-09-15',
    ['falls', 'villari', 'wiki']), {
    bbox: [21.77, 40.995, 22.0, 41.115],
    emblem: {
      kind: 'battle-plan',
      works: [firstLine, secondLine],
      units: [
        unit('serbia', 'infantry', [21.80, 41.022], 4500, 800, N, 'serbian-first-army',
          'Serbian First Army, the Danube and Drina Divisions in line from the Lesnica to the Sokol'),
        div122, col17,
        unit('serbia', 'infantry', [21.963, 41.073], 1800, 800, N, 'sumadija', 'Serbian Šumadija Division, on the Vetrenik'),
        unit('serbia', 'infantry', [21.893, 41.023], 1600, 800, N, 'timok', 'Serbian Timok Division, passing through the French'),
        unit('serbia', 'infantry', [21.935, 41.036], 1600, 800, N, 'yugoslav', 'Serbian Yugoslav Division, passing through the French'),
        unit('bulgaria', 'infantry', [21.83, 41.0865], 5000, 800, S, 'bulgarian-2nd',
          'Bulgarian 2nd Division of the German Eleventh Army, on its second line'),
        unit('bulgaria', 'infantry', [21.925, 41.0955], 3200, 800, S, 'bulgarian-3rd',
          'Bulgarian 3rd Division of the German Eleventh Army, on its second line'),
      ],
      arrows: [
        arrow('france', [[21.875, 41.018], [21.884, 41.03], [21.885, 41.042]], 220, 'french-122nd-attack',
          '5.30 a.m.: the 122nd Division takes Dobro Pole, then Point 1765, and the Sokol after dark'),
        arrow('france', [[21.918, 41.03], [21.919, 41.045], [21.925, 41.056]], 220, 'french-17th-attack',
          'The 17th Colonial Division takes Kravica by 8 a.m. and the Kravički Kamen about 3.45 p.m.'),
        arrow('serbia', [[21.945, 41.04], [21.952, 41.056], [21.96, 41.068]], 220, 'sumadija-attack',
          'The Šumadija Division takes the Vetrenik'),
        arrow('serbia', [[21.935, 41.03], [21.94, 41.042], [21.945, 41.05]], 160, 'serbian-pursuit',
          '6 p.m.: the Yugoslav and Timok Divisions begin to pass through the French'),
        arrow('bulgaria', [[21.86, 41.05], [21.845, 41.065], [21.835, 41.08]], 180, 'bulgarian-2nd-back',
          'The Bulgarians fall back on their second line', 'dashed'),
        arrow('bulgaria', [[21.94, 41.067], [21.935, 41.08], [21.928, 41.09]], 180, 'bulgarian-3rd-back',
          'The Bulgarians fall back on their second line', 'dashed'),
      ],
      clashes: [{ at: T.kravica, size: 500 }, { at: off(T.sokol, 0, 250), size: 450 }],
    },
    markers: {
      [`${id}-sokol`]: mark(T.sokol, 'the Sokol', 'Falls to the French after dark', 'france'),
      [`${id}-dobro-pole`]: mark(T.dobroPole, 'Dobro Pole', 'Taken soon after 7.30 a.m.', 'france'),
      [`${id}-point-1765`]: mark(T.p1765, 'Point 1765', 'Taken about 2 p.m.', 'france'),
      [`${id}-kravica`]: mark(T.kravica, 'Kravica', 'Five counter-attacks held off', 'france'),
      [`${id}-kravicki-kamen`]: mark(T.kamen, 'Kravički Kamen', 'Stormed about 3.45 p.m.', 'france'),
      [`${id}-vetrenik`]: mark(T.vetrenik, 'the Vetrenik', 'Taken by the Šumadija Division', 'serbia'),
    },
  });
}

// --- 2. the breakthrough, 16 – 17 September: the second line falls and the 2nd Division goes behind the Crna ---
{
  const id = 'dobro-pole-the-breakthrough';
  writePlan(page(`050-${id}`, 'Dobro Pole: the Breakthrough', '16 – 17 September 1918',
    '{ from: 1918-09-16, to: 1918-09-17 }', ['falls', 'villari', 'hall', 'wiki']), {
    bbox: [21.6, 40.995, 22.0, 41.175],
    emblem: {
      kind: 'battle-plan',
      water,
      works: [secondLine],
      units: [
        unit('greece', 'infantry', [21.697, 41.037], 1300, 800, N, 'greek-left', 'Greek troops, at Zborsko'),
        unit('france', 'infantry', [21.72, 41.037], 1300, 800, N, 'colonial-16th', 'French 16th Colonial Division, at Zborsko'),
        unit('serbia', 'infantry', [21.77, 41.097], 4500, 800, N, 'serbian-first-army',
          'Serbian First Army, the Danube and Drina Divisions, through the gap'),
        div122, col17,
        unit('serbia', 'infantry', [21.895, 41.131], 1800, 800, N, 'timok', 'Serbian Timok Division, at Blatec'),
        unit('serbia', 'infantry', [21.958, 41.115], 1800, 800, N, 'yugoslav', 'Serbian Yugoslav Division, on the Kozjak'),
        unit('bulgaria', 'infantry', [21.648, 41.098], 3000, 800, 90, 'bulgarian-2nd',
          'Bulgarian 2nd Division, behind the Crna'),
        unit('bulgaria', 'infantry', [21.92, 41.157], 4000, 800, S, 'bulgarian-3rd',
          'Bulgarian 3rd Division, on its third line'),
      ],
      arrows: [
        arrow('serbia', [[21.94, 41.07], [21.95, 41.09], [21.956, 41.11]], 260, 'yugoslav-kozjak',
          '16 September: the Yugoslav Division attacks the Kozjak'),
        arrow('serbia', [[21.78, 41.03], [21.775, 41.06], [21.77, 41.09]], 300, 'serbian-first-army-advance',
          'The Serbian First Army crosses the Gradešnica and pushes through the gap'),
        arrow('bulgaria', [[21.735, 41.079], [21.70, 41.088], [21.665, 41.097]], 260, 'bulgarian-2nd-crna',
          '17 September: the Bulgarian 2nd Division goes back behind the Crna without orders', 'dashed'),
        arrow('serbia', [[21.89, 41.06], [21.89, 41.1], [21.895, 41.126]], 260, 'timok-blatec',
          '17 September: the Timok Division breaks the Bulgarians at Blatec'),
        arrow('bulgaria', [[21.93, 41.098], [21.93, 41.125], [21.925, 41.152]], 260, 'bulgarian-3rd-back',
          'The Bulgarian 3rd Division falls back to its third line', 'dashed'),
        arrow('france', [[21.71, 41.005], [21.709, 41.02], [21.709, 41.032]], 220, 'zborsko-attack',
          'Thrown back at Zborsko on the 16th, the French and Greeks occupy it on the 17th'),
      ],
      clashes: [{ at: T.blatec, size: 700 }],
    },
    markers: {
      [`${id}-kozjak`]: mark(T.kozjak, 'the Kozjak', 'Taken in the night of the 16th', 'serbia'),
      [`${id}-blatec`]: mark(T.blatec, 'Blatec', 'The Bulgarians break, 17 September', 'serbia'),
      [`${id}-zborsko`]: mark(T.zborsko, 'Zborsko', 'Occupied on 17 September', 'france'),
      [`${id}-bulgarian-2nd`]: mark([21.624, 41.098], 'Bulgarian 2nd Division', 'Goes behind the Crna without orders',
        'bulgaria', 'user'),
    },
  });
}
