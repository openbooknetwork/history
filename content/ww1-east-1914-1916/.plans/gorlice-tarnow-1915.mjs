// Writes the three phase pages of the Gorlice–Tarnów offensive, 2 May – 3 June 1915: page.yaml, markers.yaml.
// Change them here and run it again, from the repo root:
//   node content/ww1-east-1914-1916/.plans/gorlice-tarnow-1915.mjs
//
// The plan is .plan/050-gorlice-tarnow/battles/gorlice-tarnow-1915.yaml. The field runs from the Dunajec to the San
// and the Tanew, so places are written as [lon, lat] and not in a local frame. On the first phase the blocks stand
// on the lines of the break, 2 – 3 May, and the arrows carry the advance on to 11 May; on the second and third a
// block stands where its unit is at the end of the phase, and an arrow is the way there.
//
// No source gives a width for a corps or an army, so every width is chosen to read on a phone and to fit between
// the places the plan names, and every depth is far more than the men would stand. No text gives either.
// Reconstructions, beyond those the plan marks: the line of every arrow between its named places; the place on the
// San that the XLI Reserve Corps reaches by 11 May (near Dynów, the nearest reach of the river to its road east);
// the two halves of the Russian Third Army on the San, the Russian XXIV Corps after the crossings, and the Russian
// Third and Eighth Armies on their way back in June, each set between the places the sources give.
//
// Towns: Gorlice, Tarnów, Jaroslau, Przemyśl and Rzeszów take the points of zones.mjs (T). Gromnik, Tuchów, Jasło,
// Krosno, Sanok, Radymno and the Tanew take their points from OpenStreetMap (Nominatim,
// December 2026), since no file of the story gives them; the Tanew's is the middle of the river's extent. The water
// is the plan's ground file (Natural Earth): the Dunajec and the San. The Tanew is not in it and is not drawn.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const SECTION = 'pages/050-gorlice-tarnow';
const writePlan = planWriter(STORY);
const G = 'germany', A = 'austria-hungary', R = 'russia';

const T = {
  gorlice: [21.16, 49.66], tarnow: [20.99, 50.01], gromnik: [20.961, 49.838], tuchow: [21.054, 49.895],
  jaslo: [21.474, 49.747], krosno: [21.753, 49.689], sanok: [22.212, 49.559], jaroslau: [22.68, 50.02],
  radymno: [22.827, 49.954],
  przemysl: [22.77, 49.78], tanew: [22.871, 50.415],
};

const unit = (side, at, width, depth, facing, id, name, type = 'infantry') =>
  ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, width, id, name, pts, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => {
  if (label.length > 30 || (note ?? '').length > 60) throw new Error(`${label}: label or note too long`);
  return { lnglat, icon, ...(color ? { color } : {}), label, ...(note ? { note } : {}) };
};

// --- the rivers: the ground file's lines inside the box, with a margin so that none ends in view ---
const ground = JSON.parse(fs.readFileSync(
  path.join(STORY, '.plan/050-gorlice-tarnow/battles/gorlice-tarnow-1915-ground.geojson'), 'utf8'));
const RIVERS = { Dunajec: ['dunajec', 'The Dunajec'], San: ['san', 'The San'] };
function rivers([w, s, e, n], width) {
  const mx = (e - w) * 0.2, my = (n - s) * 0.2, out = [];
  const inside = ([x, y]) => x > w - mx && x < e + mx && y > s - my && y < n + my;
  for (const f of ground.features) {
    if (f.properties.kind !== 'river') continue;
    const [id, name] = RIVERS[f.properties.name];
    let run = [];
    const close = () => { if (run.length > 1) out.push({ path: run, width, id, name }); run = []; };
    for (const p of f.geometry.coordinates) inside(p) ? run.push(p) : close();
    close();
  }
  return out;
}

// --- the pages ---
const SRC = {
  rauch: 'Manfried Rauchensteiner, The First World War and the End of the Habsburg Monarchy, 1914–1918 (2014), ch. 8',
  falk: 'Erich von Falkenhayn, General Headquarters, 1914–1916, and its Critical Decisions (1919), ch. V',
  lein: "Richard Lein, 'Offensive, Gorlice-Tarnow', 1914-1918-online",
  dowling: "Timothy C. Dowling, 'Eastern Front', 1914-1918-online",
  knox: 'Alfred Knox, With the Russian Army, 1914–1917, vol. 1 (1921), ch. VIII',
  wiki: "Wikipedia, 'Gorlice–Tarnów offensive'",
};
const ZONES = ['germany-1914', 'austria-hungary-1914', 'russia-1914'];
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-east-1914-1916/.plans/gorlice-tarnow-1915.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, `zones: [${ZONES.join(', ')}]`, 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SRC[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the breakthrough: the lines broken on 2 May, the counter-attacks, and the way on to the San by 11 May ---
const P1 = 'gorlice-tarnow-the-breakthrough';
const box1 = [20.55, 49.42, 22.40, 50.28];
const D1 = 3000;
writePlan(page(`020-${P1}`, 'Gorlice–Tarnów: the breakthrough', '2 – 11 May 1915', '1915-05-02',
  ['falk', 'rauch', 'lein', 'dowling', 'knox', 'wiki']), {
  bbox: box1,
  emblem: {
    water: rivers(box1, 500),
    units: [
      unit(G, [21.205, 49.595], 7000, D1, 60, 'korps-kneussl', 'German Korps Kneussl, south of Gorlice'),
      unit(G, [21.235, 49.690], 7000, D1, 60, 'xli-reserve-corps', 'German XLI Reserve Corps under Hermann von François'),
      unit(A, [21.150, 49.752], 7000, D1, 60, 'vi-corps', 'Austro-Hungarian VI Corps under Arthur Arz von Straussenburg, in the German Eleventh Army'),
      unit(G, [21.075, 49.808], 7000, D1, 60, 'guards-corps', 'German Guards Corps under Karl von Plettenberg'),
      unit(G, [20.930, 49.650], 7000, D1, 60, 'x-corps', 'German X Corps, in reserve'),
      unit(G, [21.045, 49.690], 7000, 3000, 60, 'heavy-artillery', 'German heavy artillery under Alfred Ziethen, with the heavy mortars', 'artillery'),
      unit(A, [21.035, 49.930], 14000, D1, 80, 'fourth-army', 'Austro-Hungarian Fourth Army under Archduke Joseph Ferdinand, five infantry divisions and one cavalry division with one German infantry division'),
      unit(R, [21.255, 49.790], 7000, D1, 240, 'russian-x-corps', 'Russian X Corps under Nikolai Protopopov, its trenches overrun'),
      unit(R, [21.300, 50.090], 9000, D1, 255, 'russian-ix-corps', 'Russian IX Corps under Dmitry Shcherbachev, back from the lower Dunajec'),
      unit(R, [21.560, 49.700], 6000, D1, 270, 'iii-caucasian-corps', 'Russian III Caucasian Corps, the Third Army’s one reserve'),
      unit(R, [21.840, 49.650], 6000, D1, 270, 'russian-xxi-corps', 'Russian XXI Corps under Yakov Shchkinsky'),
    ],
    arrows: [
      arrow(G, 700, 'heavy-artillery-fire', 'The four-hour bombardment of 2 May', [[21.085, 49.705], [21.150, 49.725], [21.215, 49.755]], 'fire'),
      arrow(A, 700, 'fourth-army-tarnow', 'The Austro-Hungarian Fourth Army storms Tarnów', [[20.930, 49.985], [20.975, 49.975], [21.010, 49.990]]),
      arrow(R, 700, 'iii-caucasian-corps-attack', 'The III Caucasian Corps counter-attacks through Jasło and is swept aside', [[21.600, 49.760], [21.474, 49.738], [21.330, 49.705]]),
      arrow(R, 700, 'russian-xxi-corps-attack', 'The XXI Corps counter-attacks through Krosno and fails', [[21.900, 49.700], [21.760, 49.680], [21.640, 49.650]]),
      arrow(G, 900, 'xli-reserve-corps-advance', 'The XLI Reserve Corps drives east and reaches the San by 11 May', [[21.300, 49.700], [21.650, 49.790], [21.980, 49.800], [22.235, 49.805]]),
      arrow(R, 900, 'third-army-retreat', 'The Russian Third Army falls back towards the San, in full retreat by 6 May', [[21.380, 50.090], [21.800, 50.060], [22.200, 50.030]], 'dashed'),
    ],
    clashes: [{ at: [21.200, 49.760], size: 3500 }, { at: [21.390, 49.715], size: 2500 }],
  },
  show: ['gorlice', 'tarnow'],
  markers: {
    [`${P1}-jaslo`]: mark(T.jaslo, 'Jasło', 'The Russian reserve counter-attacks here', R, 'map-pin'),
    [`${P1}-francois`]: mark([21.360, 49.630], 'Hermann von François', 'His XLI Reserve Corps breaks through', G),
    [`${P1}-joseph-ferdinand`]: mark([21.180, 49.950], 'Archduke Joseph Ferdinand', 'His Fourth Army takes Tarnów', A),
    [`${P1}-dimitriev`]: mark([21.700, 49.880], 'Radko Dimitriev', 'Throws in his reserves', R),
  },
});

// --- 2. to the San: Jaroslau, the crossing and Radymno; the end of the phase is 24 May ---
const P2 = 'gorlice-tarnow-to-the-san';
const box2 = [21.95, 49.65, 23.25, 50.40];
const D2 = 2500;
const bridgehead = unit(G, [22.745, 50.100], 19000, D2, 57, 'eleventh-army', 'German Eleventh Army under August von Mackensen, in its bridgehead over the San');
writePlan(page(`030-${P2}`, 'Gorlice–Tarnów: to the San', '12 – 24 May 1915', '1915-05-12',
  ['knox', 'wiki', 'lein', 'falk']), {
  bbox: box2,
  emblem: {
    water: rivers(box2, 400),
    units: [
      bridgehead,
      unit(R, [22.935, 50.125], 6000, D2, 237, 'russian-xxiv-corps', 'Russian XXIV Corps, overwhelmed at the crossings of the San'),
      unit(R, [22.505, 50.315], 12000, D2, 235, 'third-army', 'Russian Third Army under Radko Dimitriev, holding the San below the bridgehead'),
      unit(R, [22.985, 49.965], 10000, D2, 250, 'third-army', 'Russian Third Army under Radko Dimitriev, holding the San above the bridgehead'),
    ],
    arrows: [
      arrow(G, 700, 'eleventh-army-jaroslau', 'The Eleventh Army takes Jaroslau by 15 May', [[22.250, 49.930], [22.480, 49.985], [22.655, 50.015]]),
      arrow(G, 700, 'eleventh-army-crossing', 'The Eleventh Army crosses below Jaroslau and widens the bridgehead downstream', [[22.700, 50.050], [22.760, 50.110], [22.660, 50.170]]),
      arrow(G, 700, 'eleventh-army-radymno', 'The Eleventh Army takes Radymno on 24 May', [[22.650, 49.990], [22.740, 49.975], [22.810, 49.958]]),
      arrow(R, 700, 'russian-xxiv-corps-retreat', 'The XXIV Corps is driven back from the crossings', [[22.740, 50.020], [22.830, 50.060], [22.900, 50.110]], 'dashed'),
    ],
    clashes: [{ at: [22.705, 50.035], size: 2200 }],
  },
  markers: {
    'san-1915': mark([22.467, 49.797], 'San', '', null, 'waves'),
    'jaroslau-1915': mark(T.jaroslau, 'Jaroslau', 'Taken by 15 May 1915', G, 'flag'),
    'radymno-1915': mark(T.radymno, 'Radymno', 'Taken on 24 May 1915', G, 'flag'),
    [`${P2}-mackensen`]: mark([22.900, 50.220], 'August von Mackensen', 'Orders the bridgeheads on 12 May', G),
    [`${P2}-dimitriev`]: mark([22.330, 50.250], 'Radko Dimitriev', 'Holds the San on both sides', R),
  },
});

// --- 3. Przemyśl: the forts from 31 May, the fortress given up on the night of 2 June, the march in on 3 June ---
const P3 = 'gorlice-tarnow-przemysl';
const box3 = [22.35, 49.55, 23.85, 50.45];
const D3 = 2500;
writePlan(page(`040-${P3}`, 'Gorlice–Tarnów: Przemyśl', '28 May – 3 June 1915', '1915-05-28',
  ['knox', 'wiki', 'rauch', 'falk', 'lein', 'dowling']), {
  bbox: box3,
  emblem: {
    water: rivers(box3, 450),
    units: [
      { ...bridgehead, name: 'German Eleventh Army under August von Mackensen, on the San from Jaroslau to Radymno' },
      unit(G, [23.000, 49.880], 5000, D3, 200, 'xli-reserve-corps', 'German XLI Reserve Corps under Hermann von François, with its 81st Infantry Division north of Przemyśl'),
      unit(G, [22.665, 49.745], 5000, D3, 60, 'korps-kneussl', 'German Korps Kneussl, with the 11th Bavarian Infantry Division'),
      unit(R, [22.990, 50.030], 5000, D3, 190, 'iii-caucasian-corps', 'Russian III Caucasian Corps, down to 4,000 men'),
      unit(R, [23.520, 49.810], 22000, D3, 260, 'eighth-army', 'Russian Eighth Army under Aleksei Brusilov, falling back towards Lemberg'),
      unit(R, [22.760, 50.330], 24000, D3, 215, 'third-army', 'Russian Third Army, now under Leonid Lesh, falling back towards the Tanew'),
    ],
    arrows: [
      arrow(G, 700, 'eleventh-army-forts', 'The Eleventh Army takes the forts round Przemyśl from 31 May', [[22.700, 49.940], [22.760, 49.870], [22.785, 49.820]]),
      arrow(G, 700, 'xli-reserve-corps-stubno', 'The 81st Infantry Division takes the villages north of Przemyśl on 28 May', [[22.860, 49.960], [22.920, 49.930], [22.965, 49.895]]),
      arrow(G, 700, 'korps-kneussl-przemysl', 'The 11th Bavarian Infantry Division marches into Przemyśl on 3 June', [[22.680, 49.765], [22.725, 49.775], [22.760, 49.780]]),
      arrow(R, 700, 'iii-caucasian-corps-south', 'The III Caucasian Corps presses south up the right bank of the San', [[22.960, 50.150], [22.980, 50.100], [22.990, 50.055]]),
      arrow(R, 900, 'eighth-army-retreat', 'The Eighth Army gives up Przemyśl and falls back towards the Gródek lakes', [[22.840, 49.790], [23.100, 49.800], [23.390, 49.810]], 'dashed'),
      arrow(R, 900, 'third-army-retreat', 'The Third Army falls back towards the Tanew', [[22.640, 50.190], [22.700, 50.250], [22.740, 50.300]], 'dashed'),
    ],
    clashes: [{ at: [22.790, 49.830], size: 2200 }],
  },
  show: ['san-1915'],
  markers: {
    'przemysl-1915': mark(T.przemysl, 'Przemyśl', 'Bavarian troops march in, 3 June 1915', G, 'castle'),
    'tanew-1915': mark(T.tanew, 'Tanew', '', null, 'waves'),
    [`${P3}-kneussl`]: mark([22.560, 49.700], 'Kneussl', 'His Bavarians march in unopposed', G),
    [`${P3}-brusilov`]: mark([23.520, 49.690], 'Aleksei Brusilov', 'Orders Przemyśl given up', R),
    [`${P3}-lesh`]: mark([22.600, 50.400], 'Leonid Lesh', 'Takes the Third Army back', R),
  },
});

console.log('gorlice-tarnow-1915: three phase pages written');
