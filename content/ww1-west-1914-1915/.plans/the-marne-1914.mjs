// Writes the five phase pages of the First Battle of the Marne, 5 - 12 September 1914: page.yaml, markers.yaml.
// Change them here and run it again, from the repo root:
//   node content/ww1-west-1914-1915/.plans/the-marne-1914.mjs
//
// The plan is .plan/040-the-marne/battles/the-marne-1914.yaml. The field runs from Paris to Verdun, so places are
// written as [lon, lat] and not in a local frame. A block stands where its unit is at the end of the phase, and an
// arrow is the way there. Phase 5 shows the evening of the 12th in the west and, in the east, the line the German
// Third and Fourth Armies reached on the 13th and the Fifth on the 14th.
//
// No source gives a width for a corps or an army, so every width is chosen to read on a phone and to fit between the
// places the plan names, and every depth is far more than the men would stand. No text gives either.
// Reconstructions, beyond those the plan marks: the marshes of Saint-Gond, a strip of 2 km along the upper Petit
// Morin; the line of every arrow between its named places. Where III and IX Corps stand on the evening of the 7th
// (La Ferté and Charly; the Dolloir) and of the 8th is from Edmonds, pp. 316 and 329.
//
// The rivers are the plan's ground file (OpenStreetMap), cut to each frame and thinned.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const SECTION = 'pages/040-the-marne';
const writePlan = planWriter(STORY);
const F = 'france', B = 'britain', G = 'germany';

const unit = (side, at, width, depth, facing, id, name, type = 'infantry') =>
  ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, width, id, name, pts, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the rivers ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/040-the-marne/battles/the-marne-1914-ground.geojson'), 'utf8'));
const RIVERS = {
  'La Marne': ['marne', 'The Marne'], "L'Ourcq": ['ourcq', 'The Ourcq'], "L'Ourcq Canalisée": ['ourcq', 'The Ourcq'],
  Ourcq: ['ourcq', 'The Ourcq'], 'La Thérouanne': ['therouanne', 'The Thérouanne'],
  'Le Grand Morin': ['grand-morin', 'The Grand Morin'], 'Le Petit Morin': ['petit-morin', 'The Petit Morin'],
  'La Vesle': ['vesle', 'The Vesle'], "L'Aisne": ['aisne', 'The Aisne'], "L'Oise": ['oise', 'The Oise'],
};
const COS = Math.cos(49 * Math.PI / 180);
// Douglas-Peucker: drops each point nearer than `tol` degrees of latitude to the line it leaves
function thin(pts, tol) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts.at(-1)], dx = (b[0] - a[0]) * COS, dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1e-9;
  let far = 0, at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = Math.abs((pts[i][0] - a[0]) * COS * dy - (pts[i][1] - a[1]) * dx) / len;
    if (d > far) [far, at] = [d, i];
  }
  return far <= tol ? [a, b] : [...thin(pts.slice(0, at + 1), tol).slice(0, -1), ...thin(pts.slice(at), tol)];
}
// OpenStreetMap gives a river in many short ways. Joined end to end first, as thin() keeps both ends of each path,
// and the build draws each point it keeps as about twelve.
function join(runs) {
  const key = p => p.join(), out = [];
  for (let run of runs) {
    for (let i = 0; i < out.length; i++) {
      const o = out[i];
      const both = key(o.at(-1)) === key(run[0]) ? [...o, ...run.slice(1)] : key(run.at(-1)) === key(o[0]) ? [...run, ...o.slice(1)]
        : key(o.at(-1)) === key(run.at(-1)) ? [...o, ...run.toReversed().slice(1)] : key(o[0]) === key(run[0]) ? [...run.toReversed(), ...o.slice(1)] : null;
      if (both) { run = both; out.splice(i, 1); i = -1; }
    }
    out.push(run);
  }
  return out;
}
const span = run => Math.hypot((run.at(-1)[0] - run[0][0]) * COS, run.at(-1)[1] - run[0][1]);
// The rivers named in `ids` inside the box, with a margin so that none ends in view. A piece shorter than
// the river's stroke is wide does not show and is left out.
function rivers([w, s, e, n], ids, width, tol) {
  const mx = (e - w) * 0.25, my = (n - s) * 0.6, out = [];
  const inside = ([x, y]) => x > w - mx && x < e + mx && y > s - my && y < n + my;
  for (const want of ids) {
    const runs = []; let name;
    for (const f of ground.features) {
      const [id, title] = RIVERS[f.properties.name] ?? [];
      if (id !== want) continue;
      name = title;
      let run = [];
      const close = () => { if (run.length > 1) runs.push(run); run = []; };
      for (const p of f.geometry.coordinates) inside(p) ? run.push(p) : close();
      close();
    }
    for (const run of join(runs)) if (span(run) * 111000 > width) out.push({ path: thin(run, tol), width, id: want, name });
  }
  return out;
}
const upperMorin = ground.features.filter(f => f.properties.name === 'Le Petit Morin').flatMap(f => f.geometry.coordinates)
  .filter(([x]) => x > 3.80 && x < 3.98).sort((a, b) => a[0] - b[0]).filter((_, i) => i % 6 === 0);
const marshes = { area: [...upperMorin.map(([x, y]) => [x, y + 0.009]), ...upperMorin.toReversed().map(([x, y]) => [x, y - 0.009])],
  id: 'saint-gond', name: 'The marshes of Saint-Gond' };

// --- the pages ---
const SRC = {
  edmonds: 'J. E. Edmonds, Military Operations, France and Belgium, 1914, vol. I, 3rd ed., 1937',
  perris: 'G. H. Perris, The Battle of the Marne, 1920',
  kluck: 'A. von Kluck, The March on Paris and the Battle of the Marne, 1914, 1920',
  cochet: 'F. Cochet, "Septembre 1914. La première bataille de la Marne", Chemins de mémoire',
  taxi: 'Musée de l\'Armée, "Taxi de la Marne"',
  wiki: 'Wikipedia, "First Battle of the Marne"',
};
const q = s => JSON.stringify(s);
// The zones are those of map-design.yaml for each page: the line at the end of its phase, under the German stage's name.
function page(dir, title, date, when, stage, sources) {
  const zones = [`germany-${stage}-1914`, `france-${stage}-1914`, 'belgium-antwerp-1914', 'britain-1914', 'neutral-1914'];
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1914-1915/.plans/the-marne-1914.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, `zones: [${zones.join(', ')}]`, 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SRC[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. on the Ourcq: the fight before Saint-Soupplets and Penchard, with the blocks as they stand that night ---
const near = [2.63, 48.93, 3.03, 49.14];
writePlan(page('020-marne-the-ourcq', 'The Marne: on the Ourcq', '5 September 1914', '1914-09-05', 'marne-eve', ['edmonds', 'perris', 'kluck', 'cochet']), {
  bbox: near,
  emblem: {
    water: rivers(near, ['marne', 'ourcq', 'therouanne'], 130, 0.0008),
    units: [
      unit(F, [2.765, 49.000], 6500, 900, 85, 'lamaze-group', 'Lamaze’s group of the French Sixth Army: two reserve divisions and a Moroccan brigade'),
      unit(G, [2.922, 49.056], 6500, 900, 215, 'iv-reserve-corps', 'German IV Reserve Corps under Gronau, about 24,000 men'),
      unit(G, [2.880, 49.108], 3500, 900, 250, 'fourth-cavalry-division', 'German 4th Cavalry Division', 'cavalry'),
    ],
    arrows: [
      arrow(F, 350, 'lamaze-march', 'Lamaze’s group marches east towards the Ourcq', [[2.655, 49.008], [2.705, 49.012], [2.752, 49.004]]),
      arrow(G, 350, 'gronau-attack', 'Gronau attacks westward', [[2.905, 49.022], [2.860, 49.016], [2.812, 49.010]]),
      arrow(G, 350, 'gronau-withdrawal', 'After dark the IV Reserve Corps goes back behind the Thérouanne', [[2.815, 49.026], [2.850, 49.040], [2.897, 49.046]], 'dashed'),
    ],
    clashes: [{ at: [2.794, 49.005], size: 700 }],
  },
  markers: {
    'marne-the-ourcq-lamaze': mark([2.700, 49.055], 'Lamaze', 'Leads the first French troops into the fight', F),
    'marne-the-ourcq-gronau': mark([2.985, 49.105], 'Hans von Gronau', 'Attacks first, then goes back after dark', G),
    'marne-the-ourcq-saint-soupplets': mark([2.808, 49.038], 'Saint-Soupplets', 'North end of the German line', G, 'map-pin'),
    'marne-the-ourcq-penchard': mark([2.860, 48.987], 'Penchard', 'South end of the German line', G, 'map-pin'),
    'marne-the-ourcq-villeroy': mark([2.785, 48.982], 'Villeroy', 'Charles Péguy is killed here, 5 September 1914', F, 'skull'),
    'marne-the-ourcq-meaux': mark([2.8883, 48.9603], 'Meaux', 'The town on the Marne, south-east of the fight', F, 'map-pin'),
  },
});

// --- 2 to 4 share one frame ---
const wide = [2.50, 48.52, 4.30, 49.34];
const D = 3000;                                             // the depth of every block in this frame
const field = [...rivers(wide, ['marne', 'ourcq', 'grand-morin', 'petit-morin'], 420, 0.0045), marshes];
const sixthArmy = unit(F, [2.895, 49.052], 12500, D, 90, 'sixth-army', 'French Sixth Army under Maunoury, some 70,000 men on 5 September (Edmonds)');
const seventhDivision = unit(F, [2.825, 49.155], 4500, D, 110, 'seventh-division', 'French 7th Division, with five or six thousand men brought up from Gagny by taxi');
const fourthReserve = unit(G, [2.985, 49.057], 4800, D, 270, 'iv-reserve-corps', 'German IV Reserve Corps under Gronau, about 24,000 men on 5 September');
const fourthCorps = unit(G, [2.985, 49.105], 4800, D, 270, 'iv-corps', 'German IV Corps');
const secondCorps = unit(G, [2.985, 49.009], 4800, D, 270, 'ii-corps', 'German II Corps under Linsingen');
const ourcqFight = { at: [2.941, 49.055], size: 2600 };

// --- 2. the gap opens: the evening of the 7th ---
writePlan(page('030-marne-the-gap-opens', 'The Marne: the gap opens', '6 – 7 September 1914', '1914-09-06', 'marne-gap', ['edmonds', 'kluck', 'perris', 'cochet', 'taxi', 'wiki']), {
  bbox: wide,
  emblem: {
    water: field,
    units: [sixthArmy, seventhDivision, fourthReserve, fourthCorps, secondCorps,
      unit(G, [3.205, 48.992], 6500, D, 200, 'iii-corps', 'German III Corps, called away to the Ourcq'),
      unit(G, [3.405, 48.962], 6000, D, 200, 'ix-corps', 'German IX Corps under Quast, called away to the Ourcq'),
      unit(G, [3.235, 48.913], 9000, D, 200, 'cavalry-screen', 'German cavalry, almost alone in the gap', 'cavalry'),
      unit(G, [3.640, 48.885], 16000, D, 195, 'second-army', 'German Second Army under Bülow'),
      unit(G, [3.910, 48.858], 9500, D, 190, 'guard-corps', 'Prussian Guard Corps, the left of the German Second Army'),
      unit(B, [3.130, 48.796], 14000, D, 20, 'bef', 'British Expeditionary Force under Sir John French'),
      unit(F, [3.480, 48.748], 20000, D, 350, 'french-fifth-army', 'French Fifth Army under Franchet d’Espèrey'),
      unit(F, [3.975, 48.752], 25000, D, 15, 'ninth-army', 'French Ninth Army under Foch'),
    ],
    arrows: [
      arrow(F, 800, 'sixth-army-march', 'The French Sixth Army comes up to the line west of the Ourcq', [[2.740, 49.015], [2.800, 49.035], [2.870, 49.045]]),
      arrow(F, 800, 'taxi-ride', 'The taxis carry men of the 7th Division from Gagny to Nanteuil-le-Haudouin', [[2.534, 48.883], [2.620, 49.010], [2.790, 49.138]]),
      arrow(G, 800, 'ii-corps-march', 'The II Corps goes back over the Marne, 6 September', [[2.960, 48.770], [2.985, 48.870], [2.990, 48.985]]),
      arrow(G, 800, 'iv-corps-march', 'The IV Corps goes back over the Marne in the evening and night of 6 September', [[3.080, 48.850], [3.100, 48.990], [3.020, 49.090]]),
      arrow(G, 800, 'iii-corps-march', 'The III Corps leaves Bülow’s right, 7 September', [[3.380, 48.790], [3.350, 48.900], [3.255, 48.975]]),
      arrow(G, 800, 'ix-corps-march', 'The IX Corps leaves Bülow’s right, 7 September', [[3.480, 48.790], [3.480, 48.870], [3.430, 48.945]]),
      arrow(B, 800, 'bef-advance', 'The BEF advances to the Grand Morin', [[2.850, 48.690], [2.980, 48.725], [3.100, 48.782]]),
      arrow(F, 800, 'fifth-army-advance', 'The French Fifth Army advances to the Grand Morin', [[3.510, 48.620], [3.500, 48.680], [3.483, 48.735]]),
      arrow(G, 800, 'guard-press', 'The Guard Corps presses down to the marshes', [[3.940, 48.950], [3.930, 48.915], [3.915, 48.872]]),
      arrow(F, 800, 'ninth-army-guards', 'Foch’s advanced guards are thrown back over the marshes', [[3.822, 48.858], [3.835, 48.825], [3.862, 48.787]], 'dashed'),
    ],
    clashes: [ourcqFight],
  },
  markers: {
    'marne-the-gap-opens-maunoury': mark([2.660, 49.305], 'Michel-Joseph Maunoury', 'His Sixth Army holds west of the Ourcq', F),
    'marne-the-gap-opens-french': mark([3.090, 48.752], 'Sir John French', 'The BEF turns about and advances', B),
    'marne-the-gap-opens-franchet': mark([3.580, 48.690], "Louis Franchet d'Espèrey", 'The Fifth Army reaches the Grand Morin', F),
    'marne-the-gap-opens-foch': mark([4.030, 48.620], 'Ferdinand Foch', 'The Ninth Army stands behind the marshes', F),
    'marne-the-gap-opens-kluck': mark([3.260, 49.210], 'Alexander von Kluck', 'Pulls his corps back to the Ourcq', G),
    'marne-the-gap-opens-bulow': mark([3.660, 49.025], 'Karl von Bülow', 'His right flank is left bare', G),
    'marne-the-gap-opens-gagny': mark([2.534, 48.883], 'Gagny', 'Men get into the taxis here', F, 'map-pin'),
  },
});

// --- 3. into the gap: the evening of the 8th ---
writePlan(page('040-marne-into-the-gap', 'The Marne: into the gap', '8 September 1914', '1914-09-08', 'marne-petit-morin', ['edmonds', 'perris', 'kluck', 'wiki']), {
  bbox: wide,
  emblem: {
    water: field,
    units: [sixthArmy, seventhDivision, fourthReserve, fourthCorps, secondCorps,
      unit(G, [3.090, 49.068], 5500, D, 290, 'iii-corps', 'German III Corps, on the march to the Ourcq'),
      unit(G, [3.120, 49.158], 5500, D, 290, 'ix-corps', 'German IX Corps under Quast, on the march to Kluck’s right flank'),
      unit(G, [3.260, 49.010], 8000, D, 190, 'cavalry-screen', 'German cavalry, driven back over the Marne', 'cavalry'),
      unit(B, [3.225, 48.926], 13500, D, 0, 'bef', 'British Expeditionary Force under Sir John French'),
      unit(F, [3.500, 48.838], 19000, D, 15, 'french-fifth-army', 'French Fifth Army under Franchet d’Espèrey'),
      unit(G, [3.690, 48.900], 14500, D, 215, 'second-army', 'German Second Army under Bülow, its right wing drawn back'),
      unit(F, [3.735, 48.793], 4500, D, 20, 'forty-second-division', 'French 42nd Division under Grossetti, on the left of the Ninth Army'),
      unit(F, [3.935, 48.712], 20000, D, 24, 'ninth-army', 'French Ninth Army under Foch, driven back on its right and centre'),
      unit(G, [3.950, 48.777], 9500, D, 204, 'guard-corps', 'Prussian Guard Corps, which enters Fère-Champenoise'),
      unit(G, [4.120, 48.733], 11000, D, 204, 'german-third-army', 'Right half of the German Third Army under Hausen, who has 82,000 men for the attack'),
    ],
    arrows: [
      arrow(B, 800, 'bef-petit-morin', 'The BEF forces the Petit Morin', [[3.190, 48.810], [3.215, 48.860], [3.222, 48.915]]),
      arrow(F, 800, 'fifth-army-petit-morin', 'The left of the Fifth Army crosses the Petit Morin', [[3.420, 48.765], [3.405, 48.815], [3.395, 48.865]]),
      arrow(G, 800, 'cavalry-retreat', 'The German cavalry goes back over the Marne', [[3.325, 48.885], [3.345, 48.945], [3.305, 48.998]], 'dashed'),
      arrow(G, 800, 'iii-corps-march', 'The III Corps marches to the Ourcq', [[3.165, 48.970], [3.160, 49.015], [3.115, 49.055]]),
      arrow(G, 800, 'ix-corps-march', 'The IX Corps marches to Kluck’s right flank', [[3.420, 48.985], [3.340, 49.085], [3.160, 49.145]]),
      arrow(G, 800, 'second-army-right', 'Bülow’s right wing draws back east from Montmirail', [[3.530, 48.890], [3.570, 48.950], [3.625, 48.950]], 'dashed'),
      arrow(G, 800, 'guard-attack', 'The Guard Corps breaks Foch’s right wing', [[4.010, 48.880], [4.000, 48.830], [3.965, 48.787]]),
      arrow(G, 800, 'third-army-attack', 'The right half of the Third Army attacks beside the Guard', [[4.175, 48.850], [4.165, 48.800], [4.130, 48.747]]),
      arrow(F, 800, 'ninth-army-retreat', 'Foch’s right wing is driven back', [[4.215, 48.740], [4.200, 48.675], [4.085, 48.655]], 'dashed'),
    ],
    clashes: [ourcqFight, { at: [3.985, 48.732], size: 2200 }],
  },
  markers: {
    'marne-into-the-gap-french': mark([3.135, 48.885], 'Sir John French', 'The BEF forces the Petit Morin', B),
    'marne-into-the-gap-franchet': mark([3.530, 48.785], "Louis Franchet d'Espèrey", 'His left is over the Petit Morin', F),
    'marne-into-the-gap-foch': mark([3.880, 48.635], 'Ferdinand Foch', 'His right and centre give way', F),
    'marne-into-the-gap-bulow': mark([3.830, 49.075], 'Karl von Bülow', 'Hentsch is with him from about 7 p.m.', G),
    'marne-into-the-gap-hausen': mark([4.170, 48.960], 'Max von Hausen', 'Attacks with the right half of his army', G),
    'marne-into-the-gap-fere': mark([3.991, 48.754], 'Fère-Champenoise', '', G, 'map-pin'),
    'marne-into-the-gap-la-ferte': mark([3.1303, 48.9497], 'La Ferté-sous-Jouarre', '', B, 'map-pin'),
  },
});

// --- 4. the turn: the evening of the 9th ---
writePlan(page('050-marne-the-turn', 'The Marne: the turn', '9 September 1914', '1914-09-09', 'marne-turn', ['edmonds', 'kluck', 'perris', 'cochet', 'wiki']), {
  bbox: wide,
  emblem: {
    water: field,
    units: [sixthArmy, { ...seventhDivision, at: [2.810, 49.130] }, fourthReserve, fourthCorps,
      unit(G, [3.115, 49.098], 5500, D, 170, 'ii-corps', 'German II Corps under Linsingen, going back north'),
      unit(G, [2.800, 49.196], 5500, D, 195, 'ix-corps', 'German IX Corps under Quast, against the left of the French Sixth Army'),
      unit(G, [2.892, 49.190], 5000, D, 195, 'iii-corps', 'Part of the German III Corps, beside the IX Corps'),
      unit(B, [3.245, 49.003], 12500, D, 345, 'bef', 'British Expeditionary Force under Sir John French, over the Marne'),
      unit(F, [3.540, 48.935], 18000, D, 35, 'french-fifth-army', 'French Fifth Army under Franchet d’Espèrey'),
      unit(G, [3.820, 49.010], 14500, D, 215, 'second-army', 'German Second Army under Bülow, going back to the Marne'),
      unit(F, [3.955, 48.715], 20000, D, 30, 'ninth-army', 'French Ninth Army under Foch'),
      unit(F, [3.850, 48.695], 4500, D, 60, 'forty-second-division', 'French 42nd Division under Grossetti, which arrives at about 6 p.m.'),
      unit(G, [3.970, 48.838], 9500, D, 204, 'guard-corps', 'Prussian Guard Corps, going back north'),
      unit(G, [4.140, 48.800], 11000, D, 204, 'german-third-army', 'Right half of the German Third Army under Hausen, going back'),
    ],
    arrows: [
      arrow(B, 800, 'bef-marne', 'The BEF crosses the Marne', [[3.270, 48.930], [3.268, 48.960], [3.255, 48.993]]),
      arrow(F, 800, 'fifth-army-marne', 'Cavalry and a brigade of the Fifth Army cross the Marne', [[3.440, 48.930], [3.385, 48.985], [3.400, 49.065]]),
      arrow(G, 800, 'second-army-retreat', 'The Second Army goes back north-east', [[3.670, 48.930], [3.720, 48.965], [3.790, 48.995]], 'dashed'),
      arrow(G, 800, 'ix-corps-advance', 'The IX Corps advances against the left of the Sixth Army', [[2.930, 49.275], [2.870, 49.240], [2.815, 49.210]]),
      arrow(G, 800, 'ii-corps-retreat', 'The II Corps goes back north first', [[3.000, 49.005], [3.065, 49.035], [3.105, 49.085]], 'dashed'),
      arrow(G, 800, 'iv-corps-retreat', 'The rest of the First Army follows in the evening and the night', [[3.005, 49.110], [3.030, 49.160], [3.030, 49.220]], 'dashed'),
      arrow(F, 800, 'forty-second-march', 'The 42nd Division crosses behind the Ninth Army', [[3.700, 48.800], [3.735, 48.735], [3.825, 48.695]]),
      arrow(G, 800, 'guard-retreat', 'The Guard Corps goes back north from Fère-Champenoise', [[3.995, 48.760], [3.990, 48.795], [3.975, 48.825]], 'dashed'),
      arrow(G, 800, 'third-army-retreat', 'The right half of the Third Army goes back', [[4.130, 48.730], [4.140, 48.760], [4.142, 48.788]], 'dashed'),
    ],
    clashes: [{ at: [3.795, 48.796], size: 1800 }],
  },
  markers: {
    'marne-the-turn-hentsch': mark([3.285, 49.185], 'Richard Hentsch', 'With Kuhl at about 11:30', G),
    'marne-the-turn-quast': mark([2.640, 49.325], 'Ferdinand von Quast', 'Advances against Maunoury’s left', G),
    'marne-the-turn-french': mark([3.170, 48.890], 'Sir John French', 'The BEF crosses the Marne', B),
    'marne-the-turn-bulow': mark([3.950, 49.180], 'Karl von Bülow', 'Orders the Second Army back', G),
    'marne-the-turn-grossetti': mark([3.780, 48.615], 'Paul Grossetti', 'Brings the 42nd Division across', F),
    'marne-the-turn-mondement': mark([3.775, 48.789], 'Mondement', '', F, 'map-pin'),
    'marne-the-turn-chateau-thierry': mark([3.400, 49.040], 'Château-Thierry', '', F, 'map-pin'),
  },
});

// --- 5. back to the Aisne: the evening of the 12th in the west, the new line of the 13th and 14th in the east ---
const front = [2.25, 48.50, 5.60, 49.60];
const L = 5400;
writePlan(page('060-marne-to-the-aisne', 'The Marne: back to the Aisne', '10 – 13 September 1914', '1914-09-10', 'aisne', ['edmonds', 'perris', 'cochet', 'wiki']), {
  bbox: front,
  emblem: {
    water: rivers(front, ['marne', 'ourcq', 'grand-morin', 'petit-morin', 'vesle', 'aisne', 'oise'], 750, 0.008),
    units: [
      unit(G, [3.260, 49.462], 35000, L, 185, 'german-first-army', 'German First Army under Kluck, on the heights north of the Aisne'),
      unit(G, [4.130, 49.300], 20000, L, 215, 'second-army', 'German Second Army under Bülow, on the hills near Reims'),
      unit(G, [4.455, 49.215], 16000, L, 190, 'german-third-army', 'German Third Army under Hausen'),
      unit(G, [4.770, 49.212], 17000, L, 180, 'german-fourth-army', 'German Fourth Army under Albrecht of Württemberg'),
      unit(G, [5.170, 49.280], 20000, L, 180, 'german-fifth-army', 'German Fifth Army under Crown Prince Wilhelm'),
      unit(F, [3.110, 49.350], 25000, L, 5, 'sixth-army', 'French Sixth Army under Maunoury'),
      unit(B, [3.510, 49.352], 13500, L, 0, 'bef', 'British Expeditionary Force under Sir John French'),
      unit(F, [3.790, 49.265], 21000, L, 20, 'french-fifth-army', 'French Fifth Army under Franchet d’Espèrey'),
      unit(F, [4.170, 49.095], 20000, L, 35, 'ninth-army', 'French Ninth Army under Foch'),
      unit(F, [4.660, 49.095], 27000, L, 0, 'french-fourth-army', 'French Fourth Army under de Langle de Cary'),
      unit(F, [5.160, 49.170], 21000, L, 5, 'french-third-army', 'French Third Army under Sarrail'),
    ],
    arrows: [
      arrow(G, 1500, 'first-army-retreat', 'The First Army goes back behind the Aisne', [[3.180, 49.130], [3.340, 49.250], [3.350, 49.430]], 'dashed'),
      arrow(G, 1500, 'second-army-retreat', 'The Second Army goes back to the hills near Reims', [[3.850, 49.010], [3.930, 49.130], [4.080, 49.270]], 'dashed'),
      arrow(G, 1500, 'third-army-retreat', 'The Third Army goes back by the 13th', [[4.400, 48.800], [4.365, 49.000], [4.420, 49.185]], 'dashed'),
      arrow(G, 1500, 'fourth-army-retreat', 'The Fourth Army goes back by the 13th', [[4.800, 48.780], [4.900, 49.000], [4.830, 49.185]], 'dashed'),
      arrow(G, 1500, 'fifth-army-retreat', 'The Fifth Army goes back last, by the 14th', [[5.060, 48.880], [4.970, 49.070], [5.060, 49.255]], 'dashed'),
      arrow(F, 1500, 'sixth-army-follow', 'The French Sixth Army follows to the Aisne', [[2.920, 49.080], [2.990, 49.200], [3.080, 49.320]]),
      arrow(B, 1500, 'bef-follow', 'The BEF follows over the Ourcq and the Vesle', [[3.270, 49.030], [3.440, 49.160], [3.500, 49.322]]),
      arrow(F, 1500, 'fifth-army-follow', 'The French Fifth Army follows to the Vesle', [[3.540, 48.960], [3.680, 49.100], [3.770, 49.235]]),
      arrow(F, 1500, 'ninth-army-follow', 'The French Ninth Army follows over the Marne', [[3.970, 48.740], [4.090, 48.900], [4.155, 49.065]]),
      arrow(F, 1500, 'fourth-army-follow', 'The French Fourth Army follows into Champagne', [[4.560, 48.620], [4.680, 48.850], [4.662, 49.065]]),
      arrow(F, 1500, 'third-army-follow', 'The French Third Army comes up beside Verdun', [[5.220, 48.850], [5.240, 49.000], [5.172, 49.140]]),
    ],
  },
  markers: {
    'marne-to-the-aisne-kluck': mark([3.130, 49.565], 'Alexander von Kluck', 'On the heights north of the Aisne by the 12th', G),
    'marne-to-the-aisne-bulow': mark([4.270, 49.440], 'Karl von Bülow', 'Gives up Reims and holds the hills', G),
    'marne-to-the-aisne-french': mark([3.640, 49.530], 'Sir John French', 'Close to the Aisne on the night of the 12th', B),
    'marne-to-the-aisne-reims': mark([4.0347, 49.2628], 'Reims', '', F, 'map-pin'),
    'marne-to-the-aisne-soissons': mark([3.3236, 49.3817], 'Soissons', '', F, 'map-pin'),
    'marne-to-the-aisne-vitry': mark([4.585, 48.725], 'Vitry-le-François', 'The Germans leave it on 11 September 1914', F, 'map-pin'),
    'marne-to-the-aisne-verdun': mark([5.3876, 49.162], 'Verdun', '', F, 'castle'),
  },
});

console.log('the-marne-1914: five phase pages written');
