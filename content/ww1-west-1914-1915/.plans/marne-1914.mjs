// Writes the five phase pages of the First Battle of the Marne, 5–13 September 1914: page.yaml, markers.yaml.
// Change them here and run it again: `node content/ww1-west-1914-1915/.plans/marne-1914.mjs` from the repo root.
//
// The plan is .plan/040-the-marne/battles/marne-1914.yaml. The field is the valley of the Marne east of Paris,
// from the Thérouanne to Fère-Champenoise and north to the Aisne, about 140 km by 110 km, so the pieces are armies
// and corps, kilometres across, and every position is given as [lon, lat] of the places the plan names. The phases
// share one bbox, so the camera holds still while the armies move. The French Fourth and Third Armies and the
// German Fourth and Fifth Armies stand east of the field and are left out, as the plan says.
//
// Water: the Marne and the Aisne come from the plan's ground file (Natural Earth, where the Aisne is named "Aire"). The Ourcq, the Thérouanne, the
// Grand Morin and the Petit Morin are not in it; they are drawn here as estimates through the places the plan gives
// for them, and the Marshes of Saint-Gond as an area round [3.85, 48.83]. No width is in the sources: the widths
// below are picked to read on the map, and no text gives them.
//
// The plan gives each unit's moves and places, not the width of a corps' front; those are picked to read well and
// stay apart. Where the plan marks a move `reconstruction` (the cavalry of the gap driven north of the Marne on the
// 8th, the right half of the Third Army falling back on the 9th, the Ninth Army's road north after the 9th), the
// block and the arrow are drawn and no text speaks of them. Hentsch is a marker, not a unit (plan, phases 3 and 4).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/040-the-marne';

// One bbox for every phase: Paris's edge in the west, Hausen's army in the east, Provins to the heights of the Aisne,
// with room above the Aisne and below Foch for the commanders' markers, which stand clear of the blocks on a phone.
// On a phone the field is about 143 px a degree of longitude, so a marker is some 13 km across: each commander's
// marker stands at least 0.27° of longitude or 0.17° of latitude from every block and arrow. No place gets a pin: on
// a field this crowded every pin stood on a block or an arrow, so the texts name the places without a link.
const bbox = [2.40, 48.44, 4.30, 49.70];

// Facings, as compass bearings.
const N = 0, E = 90, S = 180, W = 270;

const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/040-the-marne/battles/marne-1914-ground.geojson'), 'utf8'));
const river = name => ground.features.find(f => f.properties.name === name).geometry.coordinates;
const water = [
  { path: river('Marne'), width: 400, id: 'marne-river', name: 'The Marne' },
  // Natural Earth names the Aisne "Aire" ("Aire", "Aisne, Oise"); west of Compiègne the line is the Oise, cut off.
  { path: river('Aire').filter(([lon]) => lon >= 2.83), width: 400, id: 'aisne-river', name: 'The Aisne' },
  // Estimates through the places of the plan's ground.
  { path: [[3.12, 49.21], [3.08, 49.14], [3.06, 49.09], [3.03, 49.04], [3.025, 49.015]], width: 250, id: 'ourcq-river', name: 'The Ourcq' },
  { path: [[2.90, 49.11], [2.92, 49.07], [2.935, 49.035], [2.95, 49.00]], width: 200, id: 'therouanne-stream', name: 'The Thérouanne stream' },
  { path: [[3.62, 48.74], [3.45, 48.765], [3.30, 48.78], [3.20, 48.80], [3.08, 48.81], [2.98, 48.84], [2.89, 48.87], [2.85, 48.905]], width: 250, id: 'grand-morin', name: 'The Grand Morin' },
  { path: [[3.80, 48.835], [3.70, 48.86], [3.54, 48.87], [3.42, 48.86], [3.33, 48.86], [3.23, 48.90], [3.16, 48.935], [3.13, 48.955]], width: 250, id: 'petit-morin', name: 'The Petit Morin' },
  { area: [[3.76, 48.822], [3.81, 48.842], [3.88, 48.846], [3.95, 48.838], [3.96, 48.825], [3.89, 48.812], [3.80, 48.810]], id: 'saint-gond-marshes', name: 'The Marshes of Saint-Gond' },
];

// --- the units' names, the same on every page ---
const NAME = {
  'sixth-army': "French Sixth Army under Maunoury; about 150,000 near the Ourcq, mostly reservists",
  'bef-iii-corps': 'British III Corps, of the BEF under Sir John French',
  'bef-ii-corps': 'British II Corps, of the BEF under Sir John French',
  'bef-i-corps': 'British I Corps, of the BEF under Sir John French',
  'fifth-army': "French Fifth Army under Franchet d'Espèrey",
  'ninth-army': 'French Ninth Army under Foch',
  'iv-reserve-corps': "German IV Reserve Corps under Gronau, Kluck's flank guard; about 24,000",
  'ii-corps': "German II Corps, of Kluck's First Army",
  'iv-corps': "German IV Corps, of Kluck's First Army",
  'iii-corps': "German III Corps, of Kluck's First Army",
  'ix-corps': "German IX Corps under Quast, of Kluck's First Army",
  'gap-cavalry': 'German cavalry in the gap: four cavalry divisions with a few cyclist and Jäger battalions',
  'second-army-right': "German Second Army under Bülow: its right wing",
  'second-army-left': "German Second Army under Bülow: its left wing, with the Guard Corps",
  'third-army': "German Third Army under Hausen",
};
const SIDE = { british: ['bef-iii-corps', 'bef-ii-corps', 'bef-i-corps'], french: ['sixth-army', 'fifth-army', 'ninth-army'] };
const sideOf = id => SIDE.british.includes(id) ? 'british' : SIDE.french.includes(id) ? 'french' : 'german';
// u(id, [lon, lat], width, depth, facing, note): a unit of the plan under its id; note is added to its name.
const u = (id, at, width, depth, facing, note, extra) =>
  unit(sideOf(id), id === 'gap-cavalry' ? 'cavalry' : 'infantry', at, width, depth, facing, id, note ? `${NAME[id]}: ${note}` : NAME[id], extra);

// Places, where a page shows them.
const PLACE = {
  paris: [2.352, 48.857], meaux: [2.878, 48.960], saintSoupplets: [2.81, 49.04], etrepilly: [2.93, 49.04],
  nanteuil: [2.81, 49.14], laFerte: [3.13, 48.95], coulommiers: [3.08, 48.81], bellot: [3.33, 48.86],
  montmirail: [3.54, 48.87], fereChampenoise: [4.00, 48.75], montmort: [3.81, 48.92], mareuil: [3.08, 49.14],
  boissy: [2.87, 49.17], nogent: [3.32, 48.97], charly: [3.28, 48.98], soissons: [3.32, 49.38],
  chateauThierry: [3.40, 49.05], saintGond: [3.85, 48.83],
};

const SOURCES = {
  edmonds14: 'J. E. Edmonds, Military Operations, France and Belgium, 1914, vol. I, 3rd ed. (1937), ch. XIV.',
  edmonds15: 'J. E. Edmonds, Military Operations, France and Belgium, 1914, vol. I, 3rd ed. (1937), ch. XV.',
  edmonds16: 'J. E. Edmonds, Military Operations, France and Belgium, 1914, vol. I, 3rd ed. (1937), ch. XVI.',
  edmonds17: 'J. E. Edmonds, Military Operations, France and Belgium, 1914, vol. I, 3rd ed. (1937), ch. XVII.',
  edmonds1819: 'J. E. Edmonds, Military Operations, France and Belgium, 1914, vol. I, 3rd ed. (1937), ch. XVIII–XIX.',
  kluck4: 'A. von Kluck, The March on Paris and the Battle of the Marne, 1914 (1920), ch. IV.',
  kluck45: 'A. von Kluck, The March on Paris and the Battle of the Marne, 1914 (1920), ch. IV–V.',
  french6: 'J. French, 1914 (1919), ch. VI.',
  wiki: 'Wikipedia, First Battle of the Marne.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1914-1915/.plans/marne-1914.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// The units that stand still through the first two phases.
const ninthEarly = u('ninth-army', [3.95, 48.775], 22000, 4000, N, 'south of the Marshes of Saint-Gond');
const leftEarly = u('second-army-left', [3.96, 48.905], 13000, 4000, S, 'north of the marshes, towards Vertus');
const thirdEarly = u('third-army', [4.18, 48.86], 11000, 4000, S, 'beyond Bülow’s left');

// The Ourcq front from the 7th: the Sixth Army on Penchard–Étrepilly–Betz, the First Army's corps facing it.
const sixthOurcq = note => u('sixth-army', [2.895, 49.07], 18000, 3500, E, note);
const ivrOurcq = note => u('iv-reserve-corps', [2.95, 49.075], 6000, 3500, W, note);
const iiOurcq = note => u('ii-corps', [2.95, 49.01], 6000, 3500, W, note);
const ivOurcq = note => u('iv-corps', [2.955, 49.14], 6000, 3500, W, note);
const ourcqClashes = [{ at: [2.922, 49.03], size: 1800 }, { at: [2.922, 49.11], size: 1800 }];

// --- 1. the Ourcq: 5 September. The Sixth Army meets Gronau's flank guard near Saint-Soupplets; Gronau attacks,
// then falls back behind the Thérouanne and to Étrepilly. ---
writePlan(page('011-marne-the-ourcq', 'The Marne: the Ourcq', '5 September 1914', '1914-09-05', ['edmonds14', 'kluck4', 'wiki']), {
  bbox,
  emblem: {
    kind: 'battle-plan',
    water,
    units: [
      u('sixth-army', [2.72, 49.045], 16000, 3500, E, 'moving east from Paris towards the Ourcq'),
      u('iv-reserve-corps', [2.955, 49.045], 7000, 3500, W, 'with the 4th Cavalry Division, back on a line through Étrepilly'),
      u('ii-corps', [3.02, 48.735], 7000, 3500, S, 'beyond the Grand Morin'),
      u('iv-corps', [3.18, 48.725], 7000, 3500, S, 'beyond the Grand Morin'),
      u('iii-corps', [3.36, 48.715], 7000, 3500, 135, 'beyond the Grand Morin'),
      u('ix-corps', [3.54, 48.735], 7000, 3500, 135, 'beyond the Grand Morin'),
      u('bef-iii-corps', [2.66, 48.66], 6000, 3500, N, 'south of the Grand Morin'),
      u('bef-ii-corps', [2.80, 48.66], 6000, 3500, N, 'south of the Grand Morin'),
      u('bef-i-corps', [2.94, 48.645], 6000, 3500, N, 'south of the Grand Morin'),
      u('fifth-army', [3.49, 48.625], 30000, 4000, 330, 'on the line Sézanne–Provins'),
      ninthEarly,
      u('second-army-right', [3.60, 48.905], 13000, 4000, S, 'marching towards Montmirail'),
      leftEarly, thirdEarly,
    ],
    arrows: [
      arrow('french', [[2.45, 48.93], [2.55, 48.99], [2.66, 49.03]], 1200, 'sixth-army-east', 'The Sixth Army moves east from Paris'),
      arrow('german', [[2.93, 49.07], [2.87, 49.065], [2.82, 49.05]], 1000, 'gronau-attack', 'Gronau attacks the French near Saint-Soupplets'),
      arrow('german', [[2.83, 49.025], [2.88, 49.02], [2.935, 49.03]], 1000, 'gronau-back', 'After dark Gronau falls back behind the Thérouanne, and at 4.30 a.m. on the 6th to Étrepilly', 'dashed'),
    ],
    clashes: [{ at: PLACE.saintSoupplets, size: 2200 }],
  },
  markers: {
    'marne-the-ourcq-maunoury': mark([2.70, 49.31], 'Maunoury', 'The Sixth Army, moving east', 'french'),
    'marne-the-ourcq-gronau': mark([3.26, 49.10], 'Gronau', 'The IV Reserve Corps, the flank guard', 'german'),
    'marne-the-ourcq-kluck': mark([3.24, 48.92], 'Kluck', 'Four corps of the First Army', 'german'),
  },
});

// --- 2. the gap opens: 6–7 September. Kluck pulls his corps to the Ourcq one after another; cavalry holds the gap;
// the BEF and the Fifth Army move north into it; men come out from Paris to Nanteuil, some in taxis. ---
writePlan(page('012-marne-the-gap', 'The Marne: the gap opens', '6–7 September 1914', '1914-09-06', ['edmonds14', 'edmonds15', 'kluck4', 'wiki']), {
  bbox,
  emblem: {
    kind: 'battle-plan',
    water,
    units: [
      sixthOurcq('on Penchard–Étrepilly–Betz by the night of the 7th'),
      ivrOurcq('facing west on the Ourcq front'),
      iiOurcq('over the Marne, south of the IV Reserve Corps'),
      ivOurcq('over the Marne by a night march, on the Ourcq front on the morning of the 7th'),
      u('iii-corps', [3.205, 48.975], 7000, 3500, 150, 'back behind the Petit Morin, by night at La Ferté-sous-Jouarre and Charly'),
      u('ix-corps', [3.43, 48.93], 7000, 3500, 150, 'back behind the Petit Morin and the Dolloir, following the III Corps'),
      u('gap-cavalry', [3.235, 48.885], 11000, 3500, S, 'holding the gap of over thirty miles, on the Petit Morin'),
      u('bef-iii-corps', [2.985, 48.87], 5000, 3500, 30, 'over the Grand Morin, Giremoutiers to La Haute-Maison'),
      u('bef-ii-corps', [3.13, 48.828], 6500, 3500, N, 'over the Grand Morin, Chauffry to Coulommiers'),
      u('bef-i-corps', [3.24, 48.772], 5000, 3500, N, 'on the south bank of the Grand Morin, Jouy-sur-Morin to Saint-Siméon'),
      u('fifth-army', [3.48, 48.785], 26000, 4000, N, 'on the Grand Morin, Charleville to La Ferté-Gaucher'),
      ninthEarly,
      u('second-army-right', [3.66, 48.92], 13000, 4000, S, 'back behind the Petit Morin'),
      leftEarly, thirdEarly,
    ],
    arrows: [
      arrow('french', [[2.74, 49.045], [2.80, 49.06], [2.865, 49.07]], 1000, 'sixth-army-attack', 'The Sixth Army attacks east, 6–7 September'),
      arrow('french', [[2.42, 48.90], [2.58, 49.01], [2.70, 49.10], [2.80, 49.135]], 400, 'paris-taxis', 'Men from Paris by rail, truck and about 600 taxis to Nanteuil-le-Haudouin, night of 7–8 September'),
      arrow('german', [[3.03, 48.76], [3.06, 48.88], [3.03, 48.96], [2.97, 49.00]], 900, 'ii-corps-north', 'The II Corps marches north over the Marne to the Ourcq, 6 September'),
      arrow('german', [[3.18, 48.76], [3.155, 48.88], [3.12, 48.96], [3.05, 49.08], [2.98, 49.135]], 900, 'iv-corps-north', 'The IV Corps marches north by night over the Marne at La Ferté-sous-Jouarre, 6–7 September'),
      arrow('german', [[3.36, 48.74], [3.33, 48.84], [3.24, 48.95]], 900, 'iii-corps-back', 'The III Corps falls back and marches north-west, 7 September'),
      arrow('german', [[3.54, 48.76], [3.50, 48.85], [3.45, 48.91]], 900, 'ix-corps-back', 'The IX Corps falls back behind the Petit Morin and the Dolloir, 7 September'),
      arrow('german', [[3.60, 48.88], [3.63, 48.895], [3.65, 48.905]], 700, 'second-army-right-back', 'Bülow’s right goes back behind the Petit Morin', 'dashed'),
      arrow('british', [[2.85, 48.68], [2.98, 48.74], [3.10, 48.80]], 1200, 'bef-north', 'The BEF advances north to the Grand Morin, 6–7 September'),
      arrow('french', [[3.50, 48.66], [3.49, 48.71], [3.48, 48.765]], 1200, 'fifth-army-north', 'The Fifth Army advances north to the Grand Morin'),
    ],
    clashes: ourcqClashes,
  },
  markers: {
    'marne-the-gap-kluck': mark([3.14, 49.33], 'Kluck', 'Turns the First Army to the Ourcq', 'german'),
    'marne-the-gap-gallieni': mark([2.50, 48.87], 'Gallieni', 'Sends men out from Paris', 'french'),
    'marne-the-gap-french': mark([2.98, 48.64], 'Sir John French', 'The BEF moves north', 'british'),
    'marne-the-gap-franchet': mark([3.50, 48.58], "Franchet d'Espèrey", 'The Fifth Army moves north', 'french'),
    'marne-the-gap-bulow': mark([3.68, 49.12], 'Bülow', 'Pulls his right back', 'german'),
  },
});

// --- 3. the Petit Morin and Saint-Gond: 8 September. The BEF forces the Petit Morin; the Fifth Army's left crosses
// it; at Saint-Gond the Guard and Hausen's right drive Foch back; on the Ourcq Kluck holds and sends the IX Corps
// round the north for the 9th. Hentsch at Montmort in the evening. ---
writePlan(page('013-marne-saint-gond', 'The Marne: the Petit Morin and Saint-Gond', '8 September 1914', '1914-09-08', ['edmonds16', 'kluck4', 'french6', 'wiki']), {
  bbox,
  emblem: {
    kind: 'battle-plan',
    water,
    units: [
      sixthOurcq('attacks on the Ourcq and gains no ground'),
      ivrOurcq('holds on the Ourcq'),
      iiOurcq('holds on the Ourcq'),
      ivOurcq('holds on the Ourcq'),
      u('iii-corps', [3.065, 49.04], 6000, 3500, W, 'over the Marne, behind the Ourcq front'),
      u('ix-corps', [3.00, 49.215], 6000, 3500, 240, 'on Kluck’s northern flank, for the attack of the 9th'),
      u('gap-cavalry', [3.30, 49.035], 9000, 3500, S, 'driven from the Petit Morin, north of the Marne'),
      u('bef-iii-corps', [3.105, 48.925], 5000, 3500, N, 'before La Ferté-sous-Jouarre; it does not cross'),
      u('bef-ii-corps', [3.215, 48.948], 5000, 3500, N, 'past Orly-sur-Morin, its heads within a mile of the Marne'),
      u('bef-i-corps', [3.31, 48.90], 5000, 3500, N, 'over the Petit Morin at Bellot'),
      u('fifth-army', [3.57, 48.845], 18000, 4000, N, 'up to the Petit Morin, its left across'),
      u('second-army-right', [3.58, 48.975], 13000, 4000, S, 'falling back before the Fifth Army'),
      u('second-army-left', [4.00, 48.77], 10000, 3500, 200, 'the Guard Corps in Fère-Champenoise'),
      u('third-army', [4.13, 48.785], 10000, 3500, 200, 'its right half attacking with the Guard Corps'),
      u('ninth-army', [3.88, 48.685], 22000, 4000, 20, 'driven back from the marshes, beyond Fère-Champenoise'),
    ],
    arrows: [
      arrow('british', [[3.28, 48.80], [3.32, 48.85], [3.315, 48.88]], 900, 'bef-i-corps-bellot', 'The I Corps forces the Petit Morin at Bellot, 11 a.m.'),
      arrow('british', [[3.15, 48.85], [3.20, 48.89], [3.215, 48.93]], 900, 'bef-ii-corps-north', 'The II Corps takes Orly-sur-Morin and pushes north'),
      arrow('british', [[3.10, 48.937], [3.115, 48.946], [3.13, 48.953]], 500, 'bef-iii-corps-guns', 'The III Corps shells the bridges of La Ferté-sous-Jouarre', 'fire'),
      arrow('german', [[3.40, 48.95], [3.28, 49.05], [3.14, 49.16], [3.03, 49.21]], 800, 'ix-corps-round', 'The IX Corps marches round the north of the Ourcq front'),
      arrow('german', [[3.24, 48.895], [3.26, 48.96], [3.29, 49.02]], 700, 'gap-cavalry-back', 'The cavalry is driven from the Petit Morin, north over the Marne', 'dashed'),
      arrow('german', [[3.92, 48.885], [3.97, 48.83], [3.99, 48.785]], 900, 'guard-attack', 'The Guard Corps and Hausen’s right attack at dawn, east of the marshes'),
      arrow('french', [[3.93, 48.76], [3.91, 48.73], [3.89, 48.70]], 900, 'ninth-army-back', 'Foch’s Ninth Army is driven back', 'dashed'),
    ],
    clashes: [...ourcqClashes, { at: [3.95, 48.755], size: 2200 }],
  },
  markers: {
    'marne-saint-gond-bulow': mark([3.70, 49.15], 'Bülow', 'Hentsch comes to his headquarters in the evening', 'german'),
    'marne-saint-gond-foch': mark([3.88, 48.47], 'Foch', 'The Ninth Army, driven back', 'french'),
    'marne-saint-gond-hausen': mark([4.20, 49.00], 'Hausen', 'The Third Army attacks by night', 'german'),
    'marne-saint-gond-kluck': mark([3.30, 49.25], 'Kluck', 'Holds on the Ourcq', 'german'),
  },
});

// --- 4. the retreat is ordered: 9 September. The BEF crosses the Marne; Bülow orders his army back, the left first;
// Quast takes Boissy-Fresnoy; Hentsch at Mareuil; the First Army breaks off on the Ourcq and turns north. ---
writePlan(page('014-marne-the-retreat-ordered', 'The Marne: the retreat is ordered', '9 September 1914', '1914-09-09', ['edmonds17', 'kluck45', 'french6', 'wiki']), {
  bbox,
  emblem: {
    kind: 'battle-plan',
    water,
    units: [
      sixthOurcq('holds on the Ourcq'),
      ivrOurcq('breaks off the fight in the afternoon'),
      iiOurcq('breaks off the fight in the afternoon'),
      ivOurcq('breaks off the fight in the afternoon'),
      u('iii-corps', [3.065, 49.04], 6000, 3500, W, 'behind the Ourcq front'),
      u('ix-corps', [2.905, 49.205], 6000, 3500, 240, 'Quast’s attack takes Boissy-Fresnoy about 5 p.m.'),
      u('bef-iii-corps', [3.12, 48.98], 5000, 3500, N, 'over the Marne at La Ferté-sous-Jouarre after dark, by boats and a pontoon bridge'),
      u('bef-ii-corps', [3.215, 49.012], 5000, 3500, N, 'over the Marne between Charly and La Ferté-sous-Jouarre'),
      u('bef-i-corps', [3.31, 49.03], 5000, 3500, N, 'over the Marne at Nogent-l’Artaud and Charly'),
      u('fifth-army', [3.53, 48.845], 26000, 4000, N, 'its left over the Petit Morin'),
      u('second-army-right', [3.62, 49.035], 13000, 4000, S, 'going back north from 2 p.m.'),
      u('second-army-left', [4.00, 48.875], 10000, 3500, S, 'going back north from noon'),
      u('third-army', [4.14, 48.86], 10000, 3500, S, 'its right half falling back with Bülow’s left'),
      u('ninth-army', [3.88, 48.685], 22000, 4000, 20, 'where the fighting of the 8th left it'),
    ],
    arrows: [
      arrow('british', [[3.32, 48.93], [3.32, 48.975], [3.31, 49.015]], 900, 'bef-i-corps-marne', 'The I Corps crosses the Marne: at Nogent-l’Artaud by 7.30 a.m., at Charly by 8.15'),
      arrow('british', [[3.215, 48.96], [3.22, 48.98], [3.215, 49.00]], 900, 'bef-ii-corps-marne', 'The II Corps crosses the Marne'),
      arrow('british', [[3.105, 48.937], [3.12, 48.955], [3.12, 48.97]], 700, 'bef-iii-corps-marne', 'The III Corps crosses at La Ferté-sous-Jouarre after dark'),
      arrow('german', [[2.995, 49.215], [2.95, 49.21], [2.915, 49.205]], 800, 'quast-attack', 'Quast attacks the Sixth Army’s left and takes Boissy-Fresnoy'),
      arrow('german', [[2.98, 49.06], [3.05, 49.15], [3.12, 49.26], [3.20, 49.33]], 1200, 'first-army-north', 'The First Army breaks off on the Ourcq and turns north towards Soissons', 'dashed'),
      arrow('german', [[3.62, 48.995], [3.62, 49.01], [3.62, 49.02]], 800, 'second-army-right-north', 'Bülow’s right goes back north from 2 p.m.', 'dashed'),
      arrow('german', [[4.00, 48.79], [4.00, 48.83], [4.00, 48.858]], 800, 'second-army-left-north', 'Bülow’s left starts back at noon, the first of his army', 'dashed'),
    ],
    clashes: ourcqClashes,
  },
  markers: {
    'marne-the-retreat-ordered-bulow': mark([3.70, 49.22], 'Bülow', 'Orders the Second Army back', 'german'),
    'marne-the-retreat-ordered-quast': mark([2.88, 49.41], 'Quast', 'Takes Boissy-Fresnoy about 5 p.m.', 'german'),
    'marne-the-retreat-ordered-kluck': mark([3.22, 49.26], 'Kluck', 'Breaks off on the Ourcq', 'german'),
  },
});

// --- 5. back to the Aisne: 10–13 September. The First and Second Armies fall back to the heights north of the
// Aisne; Moltke orders the Third Army back on the 11th; the Allies follow slowly and reach the Aisne. The First
// Army's corps and the BEF's are drawn as the plan's units, with one arrow each for the army. ---
writePlan(page('015-marne-to-the-aisne', 'The Marne: back to the Aisne', '10–13 September 1914', '1914-09-10', ['edmonds1819', 'kluck45', 'french6', 'wiki']), {
  bbox,
  emblem: {
    kind: 'battle-plan',
    water,
    units: [
      u('iv-reserve-corps', [3.03, 49.445], 6000, 3500, S, 'on the heights north of the Aisne'),
      u('ix-corps', [3.12, 49.455], 6000, 3500, S, 'on the heights north of the Aisne'),
      u('iv-corps', [3.21, 49.445], 6000, 3500, S, 'on the heights north of the Aisne'),
      u('ii-corps', [3.30, 49.435], 6000, 3500, S, 'on the heights north of the Aisne, by Soissons'),
      u('iii-corps', [3.40, 49.44], 6000, 3500, S, 'on the heights north of the Aisne'),
      u('second-army-right', [3.62, 49.45], 13000, 3500, S, 'behind the Aisne, beside the First Army'),
      u('second-army-left', [3.88, 49.445], 12000, 3500, S, 'behind the Aisne'),
      u('third-army', [4.18, 49.26], 11000, 3500, S, 'ordered back by Moltke on the 11th'),
      u('sixth-army', [3.06, 49.33], 15000, 3500, N, 'up to the Aisne below Soissons'),
      u('bef-iii-corps', [3.37, 49.35], 5000, 3500, N, 'up to the Aisne'),
      u('bef-ii-corps', [3.47, 49.36], 5000, 3500, N, 'up to the Aisne; British troops cross on the 13th'),
      u('bef-i-corps', [3.57, 49.355], 5000, 3500, N, 'up to the Aisne'),
      u('fifth-army', [3.81, 49.28], 22000, 4000, N, 'following north, six or seven miles a day'),
      u('ninth-army', [4.00, 48.99], 20000, 4000, N, 'following north towards the Marne'),
    ],
    arrows: [
      arrow('german', [[3.12, 49.22], [3.17, 49.32], [3.22, 49.42]], 1400, 'first-army-aisne', 'Kluck’s First Army falls back north to the Aisne and on the 12th digs in on the heights', 'dashed'),
      arrow('german', [[3.62, 49.06], [3.63, 49.25], [3.62, 49.43]], 1200, 'second-army-aisne', 'Bülow’s Second Army falls back north to the Aisne', 'dashed'),
      arrow('german', [[4.14, 48.90], [4.16, 49.08], [4.18, 49.24]], 1100, 'third-army-back', 'Hausen’s Third Army goes back, ordered by Moltke on the 11th', 'dashed'),
      arrow('french', [[2.92, 49.10], [2.98, 49.20], [3.04, 49.31]], 1000, 'sixth-army-follows', 'The Sixth Army follows north, slowly'),
      arrow('british', [[3.25, 49.05], [3.38, 49.20], [3.47, 49.34]], 1400, 'bef-aisne', 'The BEF follows north in heavy rain and reaches the Aisne, 13 September'),
      arrow('french', [[3.50, 48.88], [3.55, 49.05], [3.70, 49.18], [3.78, 49.26]], 1200, 'fifth-army-follows', 'The Fifth Army crosses the Marne on the 10th and follows north'),
      arrow('french', [[3.90, 48.71], [3.95, 48.85], [3.99, 48.97]], 900, 'ninth-army-follows', 'The Ninth Army follows north'),
    ],
  },
  markers: {
    'marne-to-the-aisne-kluck': mark([3.21, 49.66], 'Kluck', 'The First Army on the heights', 'german'),
    'marne-to-the-aisne-bulow': mark([3.75, 49.66], 'Bülow', 'The Second Army behind the Aisne', 'german'),
    'marne-to-the-aisne-french': mark([3.30, 48.80], 'Sir John French', 'The BEF reaches the Aisne', 'british'),
    'marne-to-the-aisne-hausen': mark([4.24, 49.45], 'Hausen', 'The Third Army goes back', 'german'),
  },
});

console.log('marne-1914: five phase pages written, bbox', JSON.stringify(bbox));
