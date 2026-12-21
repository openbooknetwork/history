// Writes the three phase pages of the Battle of Caporetto, 24 October – 10 November 1917: page.yaml and
// markers.yaml. Change them here and run it again: `node content/ww1-south-1914-1918/.plans/caporetto-1917.mjs` from
// the repo root.
//
// The plan is .plan/080-caporetto/battles/caporetto-1917.yaml. The places stand on the coordinates of their
// Wikipedia articles, read 20 December 2026: Plezzo (en "Bovec"), Saga (en "Žaga, Bovec"), Tolmino, Caporetto, Kal
// (en "Kal nad Kanalom"), Plava (sl "Plave"), the Colovrat (it "Monte Colovrat"), Cividale, Udine, Beivars (it
// "Chiesa di San Giacomo Apostolo (Udine, Beivars)"), Pozzuolo, Codroipo, Pinzano, Cornino (it), Longarone and Monte
// Grappa. Monte Maggiore, Monte Jessa, Globocek, Monte Corada and Madrisio have no coordinates in the articles read,
// and get no marker. The Isonzo is the plan's ground file, battles/caporetto-1917-ground.geojson; the Tagliamento
// (OpenStreetMap "Taiament") and the Piave (Natural Earth) are from story/tools/ground.py, written in below. The
// Torre, the Livenza and the Monticano are not drawn: no source of the ground tool answered for them.
//
// Each block is the unit's place at the end of its phase; a move during the phase is an arrow. Reconstructions,
// which no text speaks of: the places of the blocks between the places the claims name; the place of the XII Corps in the mountains north of Cornino; Stein's corps at Cividale on 27 October and
// the First Isonzo Army following the Third Army (both marked reconstruction in the plan). The fronts and depths of
// every block are unknown and chosen to read on a phone; no text gives them.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/080-caporetto';
const PLAN = path.join(STORY, '.plan/080-caporetto/battles');

// --- the ground ---
// Metres to degrees at 46° N: a point dx metres east and dy metres north of [lng, lat].
const KX = 1 / 77300, KY = 1 / 111000;
const off = ([lng, lat], dx, dy) => [+(lng + dx * KX).toFixed(5), +(lat + dy * KY).toFixed(5)];
const T = {
  plezzo: [13.5522, 46.3378], saga: [13.4782, 46.3013], tolmino: [13.7352, 46.1857], caporetto: [13.578, 46.246],
  kal: [13.7426, 46.0854], plava: [13.5809, 46.0409], colovrat: [13.6195, 46.1956], cividale: [13.4333, 46.1],
  udine: [13.2333, 46.0667], beivars: [13.2698, 46.093], pozzuolo: [13.1969, 45.9681], codroipo: [12.9769, 45.9614],
  pinzano: [12.9453, 46.1831], cornino: [13.0042, 46.223], longarone: [12.3022, 46.2661], grappa: [11.7992, 45.8733],
};
const ground = JSON.parse(fs.readFileSync(path.join(PLAN, 'caporetto-1917-ground.geojson'), 'utf8'));
const isonzo = { path: ground.features.find(f => f.properties.name === 'Soča').geometry.coordinates, width: 120,
  id: 'isonzo', name: 'The Isonzo' };
const tagliamento = { width: 300, id: 'tagliamento', name: 'The Tagliamento', path: [[13.1146,46.3],[13.0971,46.2893],[13.09,46.2765],[13.0651,46.2646],[13.0634,46.2609],[13.0571,46.2608],[13.0384,46.2506],[13.0372,46.2319],[13.0315,46.2258],[13.0318,46.2175],[13.0255,46.2121],[12.9982,46.2037],[12.976,46.202],[12.9717,46.1972],[12.9594,46.1925],[12.9551,46.1738],[12.9595,46.1624],[12.9538,46.1506],[12.9477,46.1471],[12.942,46.1319],[12.9417,46.1158],[12.934,46.0999],[12.9276,46.0942],[12.9279,46.0858],[12.9223,46.0765],[12.9235,46.072],[12.9132,46.0533],[12.918,46.0498],[12.916,46.0384],[12.9205,46.0337],[12.9133,46.0123],[12.9154,46.0061],[12.9135,45.9917],[12.9061,45.9776],[12.905,45.9637],[12.9,45.9598],[12.9003,45.9543],[12.9079,45.9465],[12.9042,45.94],[12.9103,45.933],[12.9083,45.9273],[12.9158,45.9234],[12.9183,45.9181],[12.9163,45.9109],[12.9197,45.9064],[12.9168,45.9017],[12.9316,45.8935],[12.9333,45.8889],[12.9481,45.8882],[12.9501,45.8824],[12.9615,45.8814],[12.9742,45.871],[12.9708,45.8652],[12.9827,45.8505],[12.9725,45.84],[12.984,45.8343],[12.9832,45.8258],[12.9916,45.8186],[12.979,45.8132],[12.9806,45.8085],[12.9763,45.807],[12.9787,45.802],[12.9732,45.7995],[12.9784,45.7985],[12.987,45.8024],[12.9832,45.7937],[12.9765,45.7938],[12.9759,45.7911],[12.998,45.7689],[13.0123,45.7627],[12.9999,45.7585],[13.0018,45.748],[13.0158,45.7413],[13.0161,45.7354],[13.0085,45.7321],[13.0078,45.7253],[13.0143,45.7239],[13.0165,45.7309],[13.0294,45.7366],[13.0275,45.7266],[13.04,45.7203],[13.0404,45.7067],[13.0531,45.6946],[13.0506,45.6885],[13.0439,45.6873],[13.0436,45.6847],[13.0545,45.6774],[13.0626,45.6791],[13.0663,45.6742],[13.0669,45.6702],[13.0614,45.6622],[13.0628,45.6565],[13.0821,45.6591],[13.0851,45.6522],[13.1021,45.6426]] };
const piave = { width: 300, id: 'piave', name: 'The Piave', path: [[12.359,46.4],[12.3506,46.3744],[12.3225,46.3239],[12.3065,46.2592],[12.294,46.2234],[12.2901,46.1933],[12.2832,46.1864],[12.2687,46.1787],[12.197,46.1265],[12.1686,46.1135],[12.1063,46.0947],[12.063,46.0726],[12.0315,46.0639],[12.0021,46.0501],[11.9849,46.0264],[11.9729,46.0021],[11.9558,45.9871],[11.9393,45.9768],[11.9287,45.9638],[11.9279,45.9512],[11.9441,45.9316],[11.952,45.9036],[11.9622,45.8907],[11.9868,45.8781],[12.0262,45.8642],[12.0671,45.8532],[12.0952,45.8477],[12.1133,45.8498],[12.1301,45.8567],[12.155,45.8596],[12.1926,45.8515],[12.2376,45.8325],[12.3176,45.7878],[12.3765,45.7624],[12.4182,45.7313],[12.4573,45.718],[12.48,45.7078],[12.4993,45.693],[12.5243,45.6581],[12.5462,45.641],[12.5886,45.6206],[12.7053,45.5697],[12.7406,45.5399]] };

const W = 270, E = 90;
const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'map-pin') => ({ lnglat, icon, color, label, note });

// --- the page keys besides the plan ---
const SOURCES = {
  edmonds: 'James E. Edmonds and H. R. Davies, Military Operations: Italy 1915-1919 (1949).',
  grillini: 'Anna Grillini, "Caporetto, Battle of", 1914-1918-online.',
  rauchensteiner: 'Manfried Rauchensteiner, The First World War and the End of the Habsburg Monarchy (2014).',
  cappellano: 'Filippo Cappellano, "Warfare 1914-1918 (Italy)", 1914-1918-online.',
  lemo: 'Deutsches Historisches Museum, LeMO: the breakthrough to the Piave, 1917.',
  wiki: 'Wikipedia, "Battle of Caporetto".',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, from, to, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-south-1914-1918/.plans/caporetto-1917.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: { from: ${from}, to: ${to} }`, 'zones: []', 'routes: []',
    'sources:', ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the breakthrough, 24 – 26 October ---
{
  const id = 'caporetto-breakthrough';
  writePlan(page(`020-${id}`, 'Caporetto: The Breakthrough', '24 – 26 October 1917', '1917-10-24', '1917-10-26',
    ['edmonds', 'grillini', 'rauchensteiner', 'lemo', 'wiki']), {
    bbox: [13.3, 45.98, 13.85, 46.4],
    emblem: {
      water: [isonzo],
      units: [
        unit('austria-hungary', 'infantry', [13.40, 46.265], 6000, 1500, 245, 'krauss-corps',
          "Krauss's corps, Austro-Hungarian: from the Plezzo basin by Saga to Monte Maggiore, 26 October"),
        unit('germany', 'infantry', [13.51, 46.15], 6000, 1500, 240, 'stein-corps',
          "Stein's corps, German: over the Colovrat, within 5 miles of Cividale on 26 October"),
        unit('germany', 'infantry', [13.55, 46.112], 4000, 1200, 250, 'berrer-corps',
          "Berrer's corps, German: by Monte Jessa and Globocek to Monte Corada"),
        unit('austria-hungary', 'infantry', [13.588, 46.072], 4000, 1200, 250, 'scotti-corps',
          "Scotti's corps, Austro-Hungarian: turned back at Globocek on 24 October, on Monte Corada on the 26th"),
        unit('austria-hungary', 'infantry', off(T.kal, 4000, -500), 6000, 1500, W, 'second-isonzo-army',
          'Austro-Hungarian Second Isonzo Army, at the second Italian line on the Bainsizza'),
        unit('italy', 'infantry', [13.455, 46.215], 3500, 1300, 60, 'iv-corps',
          'What is left of the Italian IV Corps under Cavaciocchi: its four divisions break up on 24 October'),
        unit('italy', 'infantry', off(T.colovrat, -1500, -2500), 4000, 1300, 60, 'vii-corps',
          'Italian VII Corps: it holds the Colovrat heights instead of counter-attacking; they fall on 25 October'),
        unit('italy', 'infantry', T.kal, 4000, 1200, E, 'xxvii-corps',
          'Italian XXVII Corps under Badoglio, of the Second Army, at Kal on the Bainsizza'),
        unit('italy', 'infantry', [13.548, 46.01], 8000, 1500, 70, 'second-army',
          'Italian Second Army under Capello, back over the Isonzo near Plava'),
      ],
      arrows: [
        arrow('austria-hungary', [T.plezzo, T.saga, off(T.saga, -4000, -2000), [13.415, 46.27]], 500, 'krauss-advance',
          "24 – 26 October: Krauss's corps attacks from the Plezzo basin, by Saga to Monte Maggiore"),
        arrow('germany', [off(T.tolmino, -1500, 1000), off(T.caporetto, 2500, -3000), off(T.colovrat, -2000, 0),
          [13.525, 46.16]], 500, 'stein-advance',
          "24 – 26 October: Stein's corps attacks from the Tolmino bridgehead and takes the Colovrat"),
        arrow('germany', [off(T.tolmino, -1000, -2500), [13.63, 46.14], [13.565, 46.118]], 450, 'berrer-advance',
          "24 – 26 October: Berrer's corps reaches Monte Jessa, then Monte Corada"),
        arrow('austria-hungary', [off(T.tolmino, 500, -5000), [13.66, 46.1], [13.603, 46.077]], 450, 'scotti-advance',
          "24 – 26 October: Scotti's corps takes Globocek with Berrer's and reaches Monte Corada"),
        arrow('italy', [[13.69, 46.075], [13.64, 46.045], off(T.plava, -1000, -1500), [13.565, 46.018]], 450,
          'second-army-back', '26 October: the Second Army falls back over the Isonzo near Plava', 'dashed'),
      ],
      clashes: [{ at: [13.475, 46.142], size: 1200 }, { at: [13.52, 46.095], size: 1200 }],
    },
    markers: {
      [`${id}-saga`]: mark(T.saga, 'Saga', "Krauss's head by night, 24 October", 'austria-hungary'),
      [`${id}-cividale`]: mark(T.cividale, 'Cividale', 'Stein within 5 miles, 26 October', 'italy'),
      [`${id}-krauss`]: mark([13.37, 46.29], 'Krauss', 'Austro-Hungarian corps', 'austria-hungary', 'user'),
      [`${id}-stein`]: mark([13.545, 46.165], 'Stein', 'German corps', 'germany', 'user'),
      [`${id}-berrer-scotti`]: mark([13.615, 46.083], 'Berrer, Scotti', 'Corps on Monte Corada', 'germany', 'user'),
    },
  });
}

// --- 2. back to the Tagliamento, 27 – 31 October ---
{
  const id = 'caporetto-tagliamento';
  writePlan(page(`030-${id}`, 'Caporetto: Back to the Tagliamento', '27 – 31 October 1917', '1917-10-27',
    '1917-10-31', ['edmonds', 'grillini', 'lemo', 'wiki']), {
    bbox: [12.78, 45.66, 13.5, 46.32],
    emblem: {
      water: [isonzo, tagliamento],
      units: [
        unit('italy', 'infantry', [12.87, 46.075], 14000, 2500, E, 'second-army',
          'Italian Second Army, behind the Tagliamento: its left reaches Pinzano and Cornino on 29 October'),
        unit('italy', 'infantry', [12.94, 45.82], 5000, 2000, E, 'xxiv-corps',
          'Italian XXIV Corps: it holds Pozzuolo to the close of 30 October, then crosses at Madrisio and Latisana'),
        unit('italy', 'infantry', [12.975, 45.725], 8000, 2000, 70, 'third-army',
          'Italian Third Army, most of it over the Tagliamento on 29 October'),
        unit('austria-hungary', 'infantry', [13.08, 46.225], 4500, 2000, 250, 'krauss-corps',
          "Krauss's corps, Austro-Hungarian, held off by the Pinzano bridgehead"),
        unit('germany', 'infantry', [13.015, 46.16], 4500, 2000, W, 'stein-corps',
          "Stein's corps, German, held off by the Pinzano bridgehead"),
        unit('germany', 'infantry', [13.13, 46.03], 5000, 2000, W, 'berrer-corps',
          "Berrer's corps, German: its 200th Division enters Udine on 28 October"),
        unit('germany', 'infantry', [12.94, 45.96], 3500, 2000, W, 'german-26th-division',
          'German 26th Division: 12,000 prisoners at Codroipo, 30 October'),
        unit('austria-hungary', 'infantry', [13.23, 45.8], 6000, 2000, W, 'first-isonzo-army',
          'Austro-Hungarian First Isonzo Army, following the Third Army west'),
      ],
      arrows: [
        arrow('italy', [T.cividale, [13.3, 46.14], [13.1, 46.13], [12.89, 46.1]], 600, 'second-army-back',
          '27 – 29 October: the Second Army falls back by the Torre to the Tagliamento', 'dashed'),
        arrow('italy', [[13.5, 45.84], [13.25, 45.76], [13.0, 45.735]], 600, 'third-army-back',
          '27 – 29 October: the Third Army falls back to the Tagliamento', 'dashed'),
        arrow('germany', [[13.38, 46.13], T.beivars, off(T.udine, 1000, 500)], 500, 'berrer-udine',
          "28 October: Berrer's 200th Division fords the Torre at Beivars and enters Udine"),
        arrow('germany', [[13.15, 46.0], [13.05, 45.965], [12.955, 45.96]], 450, 'german-26th-codroipo',
          '30 October: the German 26th Division reaches the blown bridges at Codroipo'),
        arrow('italy', [off(T.pozzuolo, -1500, -1000), [13.05, 45.87], [12.955, 45.825]], 450, 'xxiv-corps-back',
          '30 – 31 October: the XXIV Corps crosses at Madrisio and Latisana', 'dashed'),
      ],
      clashes: [{ at: [12.917, 45.96], size: 1500 }],
    },
    markers: {
      [`${id}-udine`]: mark(T.udine, 'Udine', 'Taken, 28 or 30 October', 'germany'),
      [`${id}-berrer`]: mark(T.beivars, 'Berrer', 'Killed entering Udine', 'germany', 'skull'),
      [`${id}-pozzuolo`]: mark(T.pozzuolo, 'Pozzuolo', 'XXIV Corps holds to 30 October', 'italy'),
      [`${id}-codroipo`]: mark(T.codroipo, 'Codroipo', 'Bridges blown, 30 October', 'italy'),
      [`${id}-pinzano`]: mark(T.pinzano, 'Pinzano', 'The bridgehead holds', 'italy'),
      [`${id}-krauss-stein`]: mark([13.075, 46.15], 'Krauss, Stein', 'Held at Pinzano and Cornino', 'germany', 'user'),
    },
  });
}

// --- 3. back to the Piave, 1 – 10 November ---
{
  const id = 'caporetto-piave';
  writePlan(page(`040-${id}`, 'Caporetto: Back to the Piave', '1 – 10 November 1917', '1917-11-01', '1917-11-10',
    ['edmonds', 'grillini', 'rauchensteiner', 'cappellano', 'lemo', 'wiki']), {
    bbox: [11.7, 45.5, 13.15, 46.4],
    emblem: {
      water: [tagliamento, piave],
      units: [
        unit('austria-hungary', 'infantry', [12.375, 46.275], 6000, 2800, 250, 'krauss-corps',
          "Krauss's corps, Austro-Hungarian: over the Tagliamento at Cornino, at Longarone on 9 November"),
        unit('germany', 'infantry', [12.81, 46.13], 5000, 2800, 250, 'german-12th-division',
          'German 12th Division, over the Tagliamento at Pinzano'),
        unit('italy', 'infantry', [12.88, 46.3], 5000, 2800, E, 'xii-corps',
          'Italian XII Corps: two divisions cut off in the mountains, over 10,000 men taken'),
        unit('italy', 'infantry', [12.285, 46.212], 5000, 2800, 30, 'fourth-army',
          'A division of the I Corps, the rear guard of the Italian Fourth Army, cut off at Longarone: '
            + 'about 10,000 men taken'),
        unit('italy', 'infantry', [12.16, 45.81], 14000, 3000, 25, 'second-army',
          'Italian Second Army, behind the Piave from 7 November'),
        unit('italy', 'infantry', [12.43, 45.685], 12000, 3000, 40, 'third-army',
          'Italian Third Army, behind the Piave'),
      ],
      arrows: [
        arrow('austria-hungary', [T.cornino, [12.75, 46.27], [12.5, 46.29], [12.41, 46.28]], 900, 'krauss-longarone',
          "2 – 9 November: Krauss's corps crosses at Cornino and reaches Longarone"),
        arrow('germany', [off(T.pinzano, 2000, -500), [12.88, 46.15], [12.835, 46.135]], 800, 'german-12th-pinzano',
          '2 – 3 November: the German 12th Division crosses at Pinzano'),
        arrow('italy', [[12.88, 46.02], [12.6, 45.94], [12.35, 45.86], [12.2, 45.83]], 1000, 'second-army-back',
          '4 – 9 November: the Second Army falls back by the Livenza and the Monticano to the Piave', 'dashed'),
        arrow('italy', [[12.93, 45.76], [12.7, 45.74], [12.49, 45.71]], 1000, 'third-army-back',
          '4 – 9 November: the Third Army falls back to the Piave', 'dashed'),
      ],
      clashes: [{ at: [12.33, 46.25], size: 2500 }],
    },
    markers: {
      [`${id}-cornino`]: mark(T.cornino, 'Cornino', 'The 55th Division crosses, 2 – 3 November', 'austria-hungary'),
      [`${id}-pinzano`]: mark(T.pinzano, 'Pinzano', 'The German 12th Division crosses', 'germany'),
      [`${id}-longarone`]: mark(T.longarone, 'Longarone', 'Reached on 9 November', 'austria-hungary'),
      [`${id}-krauss`]: mark([12.47, 46.245], 'Krauss', 'Austro-Hungarian corps', 'austria-hungary', 'user'),
      [`${id}-monte-grappa`]: mark(T.grappa, 'Monte Grappa', 'Held by the Italians, 10 November', 'italy', 'mountain'),
    },
  });
}

console.log('caporetto-1917: three phase pages written');
