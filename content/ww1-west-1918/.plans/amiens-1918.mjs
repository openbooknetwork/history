// Writes the two phase pages of the battle of Amiens, 8-11 August 1918: page.yaml and markers.yaml of
// 011-amiens-the-black-day and 012-amiens-the-battle-closes, after the battle's page 010-foch-plan. Change them here
// and run it again: `node content/ww1-west-1918/.plans/amiens-1918.mjs` from the repo root.
//
// The plan is .plan/050-amiens/battles/amiens-1918.yaml. Each block stands where the phase leaves the unit, and
// each arrow is a movement of the phase. The lines are the story's zones: the black day ends on german-1918-08-08,
// the battle closes on german-1918-08-12, and each block is laid along the front of its page's zone, the allied
// blocks west of it facing east, the German ones east of it facing west. Each page is framed on its own blocks.
//
// Reconstructions of the plan, which no text speaks of: the Australian and Canadian tank brigades placed close
// behind their corps; the Cavalry Corps' place in the breach behind the two corps; the German 2nd Army's six
// divisions split into two blocks either side of the Somme; the two reserve divisions behind its centre, and taken
// into the line after 8 August (so not drawn on the second page); the XXXI Corps taking Moreuil; the divisions
// before the French falling back on 8 August; the French XXXI Corps' line after 8 August, the Battle of Montdidier
// (the IX Corps, of which no claim speaks after 8 August, is not drawn on the second page); the Americans' start
// before the spur. Where Gressaire Wood lies is taken from the map, north of Chipilly; no claim places it. Every
// width of the plan is unknown but the American three battalions: the corps' fronts are sized from the zones'
// lines and the gap of about 24 km (050.16), and no text gives them.
//
// Water: the Somme and the Avre from the ground file amiens-1918-ground.geojson (OpenStreetMap), drawn wider than
// they are so they read at the scale of the field. The Luce no claim names, and it is not drawn.
//
// Frame: origin on the old front by the Somme east of Villers-Bretonneux, [2.6, 49.9]; u runs north, w east.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/050-amiens';

const f = frame([2.6, 49.9], 0), P = f.p;
// Each phase has its own bbox, framed close on its blocks so that a phone, whose frame the field's north-south
// length sets, shows each corps apart. Montdidier stands south of the second frame; a phone shows it all the same.
const bbox1 = f.box([[-21800, -9000], [7800, 14500]], 0);
const bbox2 = f.box([[-18000, -500], [11000, 16500]], 0);

// Geometry in the local frame: a bearing and a step along it, in metres.
const rad = d => d * Math.PI / 180;
const step = ([u, w], bearing, d) => [u + d * Math.cos(rad(bearing)), w + d * Math.sin(rad(bearing))];
const bearingOf = ([u1, w1], [u2, w2]) => (Math.atan2(w2 - w1, u2 - u1) * 180 / Math.PI + 360) % 360;
// A block laid along the front line A-B: at fraction t of it, `back` metres behind the line, facing `side` (+90 or
// -90 from the line's bearing). Returns its centre [u, w] and its facing.
function along(A, B, t, back, side) {
  const b = bearingOf(A, B), facing = (b + side + 360) % 360;
  const on = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
  return { c: step(on, facing + 180, back), facing };
}

const unit = (side, type, [u, w], width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = ([u, w], label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });
const place = (lnglat, label, note, color, icon = 'map-pin') => ({ lnglat, icon, color, label, note });
// [u, w] of a [lon, lat].
const local = ([lon, lat]) => [(lat - 49.9) * 111200, (lon - 2.6) * 71700];

// --- the ground, the same on both phases ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/050-amiens/battles/amiens-1918-ground.geojson'), 'utf8'));
const course = (name, minLen) => ground.features
  .filter(g => g.properties.name === name && g.geometry.coordinates.length >= minLen)
  .map(g => g.geometry.coordinates);
const water = [
  ...course('La Somme Canalisée', 100).map(p => ({ path: p, width: 160, id: 'somme', name: 'The Somme' })),
  ...course('La Somme', 80).map(p => ({ path: p, width: 160, id: 'somme', name: 'The Somme' })),
  ...course("L'Avre", 90).map(p => ({ path: p, width: 140, id: 'avre', name: 'The Avre' })),
  ...course('Avre', 100).map(p => ({ path: p, width: 140, id: 'avre', name: 'The Avre' })),
];

// Places, [lon, lat].
const PL = { chipilly: [2.648, 49.915], gressaire: [2.655, 49.94], moreuil: [2.483, 49.774], mezieres: [2.546, 49.784] };

const SOURCES = {
  amiens: 'Battle of Amiens (1918), Wikipedia',
  hundred: 'Hundred Days Offensive, Wikipedia',
  cwm: 'Canadian War Museum, Amiens',
  vac: "Veterans Affairs Canada, Canada's Hundred Days",
  anzac: "Department of Veterans' Affairs (Australia), Anzac Portal: Battle of Amiens 1918",
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, zone, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1918/.plans/amiens-1918.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, `zones: [${zone}]`, 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// ===== 1. the black day, 8 August: the line of the evening, zone german-1918-08-08 =====
// The front of the zone south of the Somme, [u, w]: by the river east of Chipilly, down past the Canadians, and the
// French front from the Amiens-Roye road to the Avre.
const L1 = { somme: [1780, 7300], ausCan: [-4450, 7890], canFr: [-11500, 4200], fr: [-12230, 3585], avre: [-21130, -3940] };

const aus1 = along(L1.somme, L1.ausCan, 0.47, 1000, -90);
const can1 = along(L1.ausCan, L1.canFr, 0.5, 1000, -90);
const ger1 = along(L1.fr, L1.avre, 0.5, 900, 90);            // the German blocks face the other way
const xxxi1 = along(L1.fr, L1.avre, 0.27, 1000, -90);
const ix1 = along(L1.fr, L1.avre, 0.78, 1000, -90);

writePlan(page('011-amiens-the-black-day', 'Amiens: the black day', '8 August 1918', '1918-08-08', 'german-1918-08-08',
  ['amiens', 'hundred', 'cwm', 'anzac', 'vac']), {
  bbox: bbox1,
  emblem: {
    water,
    units: [
      unit('british', 'infantry', [4800, 2500], 4500, 1600, 90, 'iii-corps', 'British III Corps under Butler, with one battalion of Mark V tanks: about 3 km, held short of the Chipilly spur'),
      unit('german', 'infantry', [3600, 4500], 3600, 1500, 270, 'german-2nd-army-north', 'German 2nd Army under von der Marwitz, north of the Somme: holds the Chipilly spur'),
      unit('australian', 'infantry', aus1.c, 5000, 1800, aus1.facing, 'australian-corps', 'Australian Corps under Monash: about 11 km on 8 August'),
      unit('australian', 'armour', [-1800, 4500], 2800, 1300, 90, 'australian-tanks', 'Australian Corps tank brigade: 108 Mark V, 36 Mark V Star and 24 supply tanks'),
      unit('british', 'cavalry', [-2300, 2400], 1800, 1300, 90, 'cavalry-corps', 'British Cavalry Corps, with two battalions of 48 Whippet tanks each'),
      unit('canadian', 'infantry', can1.c, 7000, 1800, can1.facing, 'canadian-corps', 'Canadian Corps under Currie, four divisions: about 13 km on 8 August'),
      unit('canadian', 'armour', step(can1.c, can1.facing + 180, 2500), 3500, 1300, can1.facing, 'canadian-tanks', 'Canadian Corps tank brigade: 108 Mark V, 36 Mark V Star and 24 supply tanks'),
      unit('german', 'infantry', [-3500, 9500], 9000, 1700, 285, 'german-2nd-army-south', 'German 2nd Army under von der Marwitz, south of the Somme: broken, five divisions engulfed'),
      unit('german', 'infantry', [-3000, 13300], 3500, 1300, 270, 'german-reserve', 'German 2nd Army reserve: two divisions'),
      unit('french', 'infantry', xxxi1.c, 5000, 1700, xxxi1.facing, 'french-xxxi-corps', 'French XXXI Corps, First Army: Moreuil, Mézières and Fresnoy taken'),
      unit('french', 'infantry', ix1.c, 4000, 1700, ix1.facing, 'french-ix-corps', 'French IX Corps, First Army: stopped on the Avre'),
      unit('german', 'infantry', ger1.c, 10000, 1700, ger1.facing, 'german-facing-french', 'German divisions facing the French First Army: two divisions'),
    ],
    arrows: [
      arrow('british', [[4800, -700], [4850, 1000], [4800, 1950]], 500, 'iii-corps-advance', 'The III Corps takes its first objectives north of the Somme'),
      arrow('australian', [[-1500, -1500], [-1100, 1500], [-1200, 5600]], 650, 'australian-advance', 'The Australian Corps attacks at 04:20 and goes about 11 km'),
      arrow('canadian', [[-7700, -3500], [-7900, -500], [-7500, 4200]], 650, 'canadian-advance', 'The Canadian Corps attacks at 04:20 behind a creeping barrage and goes about 13 km'),
      arrow('british', [[-5200, -1800], [-4000, 600], [-2700, 1800]], 400, 'cavalry-advance', 'The Cavalry Corps goes through the breach'),
      arrow('german', [[-4300, 5300], [-4250, 6900], [-4100, 8300]], 350, 'german-2nd-army-south-retreat', 'The broken German front south of the Somme falls back', 'dashed'),
      arrow('french', [[-14600, -7000], [-14200, -4000], [-14000, -1000]], 550, 'french-xxxi-advance', 'The French XXXI Corps attacks 45 minutes after the British and goes about 8 km'),
      arrow('french', [[-21200, -7500], [-20200, -6000], [-19300, -4500]], 450, 'french-ix-advance', 'The French IX Corps advances to the Avre'),
    ],
    clashes: [{ at: P(4800, 3460), size: 600 }, { at: P(-20000, -3500), size: 500 }],
  },
  markers: {
    'amiens-the-black-day-butler': mark([5200, 1100], 'Butler', 'British III Corps', 'british'),
    'amiens-the-black-day-monash': mark([-1800, 3700], 'Monash', 'Australian Corps', 'australian'),
    'amiens-the-black-day-currie': mark(step(can1.c, can1.facing + 180, 1350), 'Currie', 'Canadian Corps', 'canadian'),
    'amiens-the-black-day-debeney': mark(step(along(L1.fr, L1.avre, 0.57, 0, -90).c, xxxi1.facing + 180, 2300), 'Debeney', 'French First Army', 'french'),
    'amiens-the-black-day-chipilly': place(PL.chipilly, 'Chipilly', 'The spur stays German', 'german'),
    'amiens-the-black-day-moreuil': place(PL.moreuil, 'Moreuil', 'French by 09:30', 'french'),
    'amiens-the-black-day-mezieres': place(PL.mezieres, 'Mézières', 'Taken by the French XXXI Corps', 'french'),
  },
});

// ===== 2. the battle closes, 9-11 August: the line of the halt, zone german-1918-08-12 =====
const L2 = {
  north: [10560, 1790], spur: [5560, 4300], somme: [2780, 5740], aus: [-2220, 9320], bend: [-7780, 12190],
  frTop: [-12230, 12190], fr: [-16680, 8600],
};
const iii2 = along(L2.north, L2.spur, 0.5, 900, -90);
const us2 = along(L2.spur, L2.somme, 0.72, 600, -90);
const gerN2 = along(L2.north, L2.somme, 0.62, 1500, 90);
const aus2 = along([2600, 6000], [-4500, 10500], 0.5, 1000, -90);
const can2 = along([-4500, 10700], [-12230, 12190], 0.5, 1000, -90);
const reinf2 = along(L2.aus, L2.bend, 0.5, 850, 90);
const gerS2 = along(L2.aus, L2.bend, 0.35, 3300, 90);
const xxxi2 = along([-12600, 11900], [-17000, 8400], 0.5, 1000, -90);
const ff2 = along(L2.frTop, L2.fr, 0.5, 1200, 90);

writePlan(page('012-amiens-the-battle-closes', 'Amiens: the battle closes', '9–11 August 1918', '1918-08-09', 'german-1918-08-12',
  ['amiens', 'hundred', 'cwm', 'vac']), {
  bbox: bbox2,
  emblem: {
    water,
    units: [
      unit('british', 'infantry', iii2.c, 4000, 1600, iii2.facing, 'iii-corps', 'British III Corps under Butler, north of the Somme'),
      unit('american', 'infantry', us2.c, 2000, 1000, us2.facing, 'us-33rd-division', 'American 33rd Division, three battalions: the Chipilly spur and Gressaire Wood taken'),
      unit('german', 'infantry', gerN2.c, 4000, 1300, gerN2.facing, 'german-2nd-army-north', 'German 2nd Army under von der Marwitz, north of the Somme: driven off the Chipilly spur'),
      unit('australian', 'infantry', aus2.c, 6000, 1800, aus2.facing, 'australian-corps', 'Australian Corps under Monash, south of the Somme'),
      unit('australian', 'armour', step(aus2.c, aus2.facing + 180, 2500), 2500, 1300, aus2.facing, 'australian-tanks', 'Australian Corps tank brigade, worn out'),
      unit('canadian', 'infantry', can2.c, 7000, 1800, can2.facing, 'canadian-corps', 'Canadian Corps under Currie: about 20 km in the three days from 8 August'),
      unit('canadian', 'armour', step(can2.c, can2.facing + 180, 2500), 3000, 1300, can2.facing, 'canadian-tanks', 'Canadian Corps tank brigade, worn out: of more than 500 tanks, six fit within four days'),
      unit('british', 'infantry', step(can2.c, can2.facing + 180, 4200), 2200, 1300, can2.facing, 'british-32nd-division', 'British 32nd Division, slowed on congested roads behind the Canadians'),
      unit('german', 'infantry', reinf2.c, 5500, 1300, reinf2.facing, 'german-reinforcements', 'German reinforcements before the Canadian and Australian Corps'),
      unit('german', 'infantry', gerS2.c, 5500, 1300, gerS2.facing, 'german-2nd-army-south', 'German 2nd Army under von der Marwitz, south of the Somme: pulling out of the salient from 10 August'),
      unit('french', 'infantry', xxxi2.c, 5000, 1700, xxxi2.facing, 'french-xxxi-corps', 'French XXXI Corps, First Army, in the Battle of Montdidier'),
      unit('german', 'infantry', ff2.c, 5000, 1300, ff2.facing, 'german-facing-french', 'German divisions facing the French First Army, pulling back from 10 August'),
    ],
    arrows: [
      arrow('american', [[3000, 2300], [3300, 3200], [3700, 4000]], 400, 'us-33rd-attack', 'Three American battalions attack the Chipilly spur at 17:30'),
      arrow('german', [[5700, 4300], [5900, 5300], [5900, 6200]], 350, 'german-2nd-army-north-retreat', 'The Germans lose the Chipilly spur and Gressaire Wood and fall back', 'dashed'),
      arrow('canadian', [[-10500, 5000], [-10200, 7500], [-9700, 9300]], 550, 'canadian-advance', 'The Canadian Corps goes on beyond the reach of its guns'),
      arrow('german', [[-9000, 15600], [-7600, 14200], [-6300, 12700]], 450, 'german-reinforcements-arrive', 'German reinforcements arrive and slow the advance'),
      arrow('german', [[-1000, 11800], [-200, 13600], [300, 15100]], 400, 'german-2nd-army-south-retreat', 'From 10 August the Germans begin to pull out towards the Hindenburg Line', 'dashed'),
      arrow('german', [[-17000, 10500], [-17200, 12500], [-17000, 14300]], 400, 'german-facing-french-retreat', 'The divisions before the French pull back with the rest', 'dashed'),
      arrow('french', [[-14600, 1800], [-14800, 5000], [-14500, 8100]], 500, 'french-xxxi-advance', 'The French go on in the south, the Battle of Montdidier'),
    ],
    clashes: [{ at: P(4500, 4950), size: 450 }, { at: P(...step(can2.c, can2.facing, 1500)), size: 600 }],
  },
  markers: {
    'amiens-the-battle-closes-chipilly': place(PL.chipilly, 'Chipilly', 'The spur taken by Americans', 'american'),
    'amiens-the-battle-closes-gressaire-wood': place(PL.gressaire, 'Gressaire Wood', 'Cleared by Americans', 'american'),
    'amiens-the-battle-closes-monash': mark(step(aus2.c, aus2.facing + 180, 1350), 'Monash', 'Australian Corps', 'australian'),
    'amiens-the-battle-closes-currie': mark(step(can2.c, can2.facing + 180, 1350), 'Currie', 'Canadian Corps', 'canadian'),
    'amiens-the-battle-closes-montdidier': place([2.57, 49.648], 'Montdidier', 'Names the French attack in the south', 'german', 'flag'),
    'amiens-the-battle-closes-debeney': mark(step(xxxi2.c, xxxi2.facing + 180, 1900), 'Debeney', 'French First Army', 'french'),
  },
});

console.log('amiens-1918: bboxes', JSON.stringify([bbox1, bbox2]), 'Chipilly at', JSON.stringify(local(PL.chipilly)));
