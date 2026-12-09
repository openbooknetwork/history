// Writes the three phase pages of the fight for the ridge on the Somme, 14 July – September 1916: page.yaml and
// markers.yaml. Change them here and run it again: `node content/ww1-verdun-and-the-somme/.plans/somme-ridge-1916.mjs`
// from the repo root.
//
// The plan is .plan/050-the-summer/battles/somme-ridge-1916.yaml. Places are real: the villages at the coordinates
// .plans/zones.mjs and pages050.mjs give them (Longueval, the Bazentins, Pozières, High Wood, Mouquet Farm,
// Thiepval), the woods at their sites. No river or lake bounds the field (the plan's ground: the Somme lies well
// south), so no water is drawn.
//
// What is drawn but no source places, and no text speaks of: the course of the German second position and of the
// Switch Line, drawn by the villages and woods the claims name (050.6, 050.10); the O.G. Lines on the crest east of
// Pozières (050.21); the Albert–Bapaume road through Pozières. The plan's reconstructions: the German 8th Division's
// battalions at the north end of High Wood on 14 July (050.8, 050.10); IX Corps making the counter-attack of 7 August
// (050.21, 050.23); the 4th Australian Division pushing north towards Mouquet Farm (050.22, 050.24). Every width is
// unknown (each unit's strength is unknown in the plan) and chosen to read on the map: a division about 600 to 900 m,
// a brigade about 500 m.
//
// The blocks stand where the units are at the end of each phase; the arrows are what they do in it. The two phases
// in the east have close views that a phone can read: the ridge, then the two woods; Pozières has its own, west of it.
// The South African Brigade, relieved on 20 July (050.13), stands back behind the field: where it went is drawn by
// no source, and no text speaks of it.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/050-the-summer';

const EAST1 = [2.730, 50.003, 2.822, 50.062];  // Trônes Wood to Bazentin-le-Petit Wood, the Bazentins to High Wood
const EAST2 = [2.762, 50.004, 2.840, 50.064];  // High Wood to the east of Delville Wood
const WEST = [2.684, 50.026, 2.770, 50.064];   // Pozières, the O.G. Lines, Mouquet Farm and the back of Thiepval

const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the ground ---
// The German second position before 14 July, from the south of Delville Wood by Longueval and the Bazentins
// towards Pozières (050.6, 050.8).
const secondPosition = { side: 'german', style: 'trench', width: 40, id: 'second-position', name: 'The German second position on the ridge',
  path: [[2.806, 50.0225], [2.797, 50.0245], [2.786, 50.027], [2.775, 50.0285], [2.763, 50.0325], [2.750, 50.0335], [2.736, 50.0365]] };
// The Switch Line, behind the second position, across the north end of High Wood (050.10).
const switchLine = { side: 'german', style: 'trench', width: 40, id: 'switch-line', name: 'The Switch Line',
  path: [[2.802, 50.036], [2.794, 50.045], [2.786, 50.0515], [2.776, 50.0545], [2.762, 50.0555], [2.748, 50.053]] };
const road = { side: 'neutral', width: 25, id: 'albert-bapaume-road', name: 'The Albert–Bapaume road',
  path: [[2.690, 50.0205], [2.708, 50.0300], [2.725, 50.0400], [2.742, 50.0510], [2.758, 50.0610], [2.768, 50.0670]] };
const ogLines = { side: 'neutral', style: 'trench', width: 40, id: 'og-lines', name: 'The O.G. Lines, the old German second line',
  path: [[2.7325, 50.0330], [2.7345, 50.0400], [2.7375, 50.0480], [2.7400, 50.0545]] };

const place = (page, key, lnglat, label, note, color) => ({ [`${page}-${key}`]: mark(lnglat, label, note, color, 'map-pin') });

const SOURCES = {
  bazentin: 'Wikipedia, “Battle of Bazentin Ridge”',
  delville: 'Wikipedia, “Battle of Delville Wood”',
  pozieres: 'Wikipedia, “Battle of Pozières”',
  somme: 'Wikipedia, “Battle of the Somme”',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-verdun-and-the-somme/.plans/somme-ridge-1916.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. Bazentin Ridge, 14 July: the dawn attack on the second position, High Wood open, the cavalry at evening ---
const P1 = 'the-somme-bazentin-ridge';
writePlan(page(`020-${P1}`, 'The Somme: Bazentin Ridge', '14 July 1916', '1916-07-14', ['bazentin', 'delville', 'somme']), {
  bbox: EAST1,
  emblem: {
    works: [secondPosition, switchLine],
    units: [
      // British, from the right (beside the French) to the left
      unit('british', 'infantry', [2.8125, 50.0125], 700, 250, 80, '18th-division', '18th (Eastern) Division under Ivor Maxse, a flank on Trônes Wood'),
      unit('british', 'infantry', [2.7970, 50.0205], 700, 300, 10, '9th-division', '9th (Scottish) Division under William Furse, in the south of Longueval'),
      unit('british', 'infantry', [2.7810, 50.0300], 800, 300, 0, '3rd-division', '3rd Division under Aylmer Haldane, at Bazentin-le-Grand'),
      unit('british', 'infantry', [2.7665, 50.0365], 800, 300, 10, '7th-division', '7th Division under Herbert Watts, at Bazentin-le-Petit'),
      unit('british', 'infantry', [2.7515, 50.0365], 700, 300, 345, '21st-division', '21st Division under David Campbell, in Bazentin-le-Petit Wood'),
      unit('british', 'infantry', [2.7385, 50.0320], 600, 250, 330, '1st-division', '1st Division, a flank on the left'),
      unit('british', 'infantry', [2.7835, 50.0480], 450, 180, 0, '91st-brigade', '91st Brigade of the 7th Division, two battalions dug in across High Wood'),
      unit('british', 'cavalry', [2.7930, 50.0405], 450, 180, 20, 'indian-cavalry', '2nd Indian Cavalry Division'),
      // Germans: Gruppe Sixt von Armin
      unit('german', 'infantry', [2.8100, 50.0300], 1100, 300, 210, '10th-bavarian-division', '10th Bavarian Division, in the north of Longueval and Delville Wood'),
      unit('german', 'infantry', [2.7650, 50.0535], 1100, 250, 180, '7th-division-german', 'German 7th Division, back behind the Switch Line'),
      unit('german', 'infantry', [2.7860, 50.0555], 500, 200, 180, '8th-division', 'German 8th Division, up from reserve at the north end of High Wood'),
    ],
    arrows: [
      arrow('british', [[2.7965, 50.0120], [2.7968, 50.0170], [2.7970, 50.0220]], 90, '9th-division-attack', 'The 9th (Scottish) Division attacks Longueval at 3:25 a.m.'),
      arrow('british', [[2.7790, 50.0220], [2.7800, 50.0260], [2.7810, 50.0310]], 90, '3rd-division-attack', 'The 3rd Division takes Bazentin-le-Grand'),
      arrow('british', [[2.7680, 50.0235], [2.7670, 50.0300], [2.7665, 50.0375]], 90, '7th-division-attack', 'The 7th Division takes Bazentin-le-Grand Wood and Bazentin-le-Petit'),
      arrow('british', [[2.7520, 50.0290], [2.7515, 50.0330], [2.7515, 50.0375]], 90, '21st-division-attack', 'The 21st Division takes Bazentin-le-Petit Wood'),
      arrow('british', [[2.7880, 50.0130], [2.7895, 50.0230], [2.7900, 50.0310], [2.7925, 50.0390]], 90, 'cavalry-charge', 'The cavalry charges between Longueval and High Wood in the evening'),
      arrow('british', [[2.7700, 50.0400], [2.7760, 50.0440], [2.7830, 50.0485]], 70, '91st-brigade-advance', 'Two battalions of the 91st Brigade enter High Wood in the evening'),
      arrow('german', [[2.7650, 50.0430], [2.7650, 50.0475], [2.7650, 50.0525]], 80, '7th-division-german-withdrawal', 'The German 7th Division is gone from before Bazentin-le-Petit by 10 a.m.', 'dashed'),
      arrow('german', [[2.8050, 50.0610], [2.7960, 50.0590], [2.7870, 50.0565]], 80, '8th-division-up', 'Battalions of the German 8th Division come up from reserve'),
    ],
    clashes: [{ at: [2.8040, 50.0270], size: 220 }, { at: [2.7840, 50.0515], size: 200 }],
  },
  markers: {
    [`${P1}-maxse`]: mark([2.8125, 50.0060], 'Maxse', '18th (Eastern) Division', 'british'),
    [`${P1}-furse`]: mark([2.8050, 50.0160], 'Furse', '9th (Scottish) Division', 'british'),
    [`${P1}-haldane`]: mark([2.7740, 50.0175], 'Haldane', '3rd Division', 'british'),
    [`${P1}-watts`]: mark([2.7595, 50.0250], 'Watts', '7th Division', 'british'),
    [`${P1}-campbell`]: mark([2.7450, 50.0265], 'Campbell', '21st Division', 'british'),
    ...place(P1, 'high-wood', [2.7760, 50.0495], 'High Wood', 'Half held by night', 'german'),
    ...place(P1, 'longueval', [2.7972, 50.0283], 'Longueval', 'South end taken, 14 July', 'british'),
  },
});

// --- 2. Delville Wood and High Wood, 15 July – early September ---
const P2 = 'the-somme-delville-and-high-wood';
writePlan(page(`030-${P2}`, 'The Somme: Delville Wood and High Wood', '15 July – early September 1916', '1916-07-15', ['delville', 'bazentin', 'somme']), {
  bbox: EAST2,
  emblem: {
    works: [switchLine],
    units: [
      unit('british', 'infantry', [2.8050, 50.0100], 500, 220, 20, 'south-african-brigade', '1st South African Brigade under Henry Lukin, relieved on 20 July'),
      unit('british', 'infantry', [2.8110, 50.0300], 600, 250, 0, 'fourth-army-reliefs', 'Fresh British divisions in Delville Wood: 32 British divisions engaged, 15 July – 12 September (Prior and Wilson)'),
      // Germans, from High Wood to the south-east of Delville Wood
      unit('german', 'infantry', [2.7690, 50.0595], 600, 220, 180, '7th-division-german', 'German 7th Division, behind the Switch Line'),
      unit('german', 'infantry', [2.7880, 50.0580], 500, 220, 190, '8th-division-high-wood', 'Battalions of the German 8th Division, in High Wood again'),
      unit('german', 'infantry', [2.7990, 50.0405], 500, 220, 150, '8th-division', 'German 8th Division, north of Longueval'),
      unit('german', 'infantry', [2.8130, 50.0475], 600, 220, 180, '3rd-guards-division', 'German 3rd Guards Division, north of Delville Wood'),
      unit('german', 'infantry', [2.8275, 50.0420], 500, 220, 225, '5th-division', 'Part of the German 5th Division, north-east of Delville Wood'),
      unit('german', 'infantry', [2.8320, 50.0300], 600, 220, 270, '10th-bavarian-division', '10th Bavarian Division, east of Delville Wood'),
      unit('german', 'infantry', [2.8310, 50.0175], 700, 220, 300, '24th-reserve-division', '24th Reserve Division, by the Ginchy–Flers road'),
      unit('german', 'infantry', [2.8320, 50.0565], 700, 250, 180, 'german-reliefs', 'Fresh German divisions under Below’s 1st Army: 28 German divisions engaged, 15 July – 12 September (Prior and Wilson)'),
    ],
    arrows: [
      arrow('british', [[2.8012, 50.0208], [2.8037, 50.0236], [2.8062, 50.0265]], 90, 'south-african-attack', 'The South Africans attack Delville Wood from its south-west corner at dawn on 15 July'),
      arrow('british', [[2.8075, 50.0235], [2.8070, 50.0185], [2.8062, 50.0125]], 80, 'south-african-relief', 'The South Africans are relieved on 20 July', 'dashed'),
      arrow('british', [[2.8115, 50.0160], [2.8113, 50.0220], [2.8110, 50.0282]], 80, 'fourth-army-reliefs-advance', 'Fresh British divisions take the last German foothold in the wood, 27 August'),
      arrow('british', [[2.7830, 50.0465], [2.7805, 50.0425], [2.7785, 50.0385]], 70, '91st-brigade-withdrawal', 'The 91st Brigade is withdrawn from High Wood in the night of 15 July', 'dashed'),
      arrow('german', [[2.7875, 50.0560], [2.7862, 50.0525], [2.7850, 50.0495]], 80, '8th-division-high-wood-attack', 'Battalions of the German 7th and 8th divisions counter-attack High Wood on 15 July'),
      arrow('german', [[2.8270, 50.0180], [2.8250, 50.0198], [2.8230, 50.0215]], 80, '24th-reserve-division-attack', 'The 24th Reserve Division counter-attacks from the south-east'),
      arrow('german', [[2.8270, 50.0300], [2.8230, 50.0300], [2.8190, 50.0300]], 80, '10th-bavarian-division-attack', 'The 10th Bavarian Division attacks from the east'),
      arrow('german', [[2.8130, 50.0455], [2.8125, 50.0420], [2.8120, 50.0385]], 80, '3rd-guards-division-attack', 'The 3rd Guards Division advances at night behind a creeping barrage'),
      arrow('german', [[2.8025, 50.0395], [2.8055, 50.0380], [2.8085, 50.0365]], 90, '8th-division-attack', 'The 8th Division and part of the 5th attack from the north and north-east on 18 July, about 6,000 men'),
    ],
    clashes: [{ at: [2.8110, 50.0355], size: 200 }, { at: [2.7845, 50.0480], size: 180 }],
  },
  markers: {
    [`${P2}-lukin`]: mark([2.7920, 50.0100], 'Lukin', '1st South African Brigade', 'british'),
    [`${P2}-below`]: mark([2.8200, 50.0590], 'Below, Gallwitz', 'The German 1st and 2nd Armies', 'german'),
    ...place(P2, 'delville-wood', [2.8175, 50.0240], 'Delville Wood', 'British by 27 August', 'british'),
    ...place(P2, 'high-wood', [2.7760, 50.0495], 'High Wood', 'German again from 15 July', 'german'),
    ...place(P2, 'longueval', [2.7972, 50.0283], 'Longueval', 'Fought over beside the wood', 'british'),
  },
});

// --- 3. Pozières, 23 July – September ---
const P3 = 'the-somme-pozieres';
writePlan(page(`040-${P3}`, 'The Somme: Pozières', '23 July – September 1916', '1916-07-23', ['pozieres', 'somme', 'bazentin', 'delville']), {
  bbox: WEST,
  emblem: {
    works: [road, ogLines],
    units: [
      unit('british', 'infantry', [2.7135, 50.0400], 500, 250, 0, '1st-australian-division', '1st Australian Division, in Pozières'),
      unit('british', 'infantry', [2.7342, 50.0395], 600, 250, 90, '2nd-australian-division', '2nd Australian Division, on the O.G. Lines'),
      unit('british', 'infantry', [2.7130, 50.0490], 700, 250, 320, '4th-australian-division', '4th Australian Division, north towards Mouquet Farm'),
      unit('british', 'infantry', [2.6995, 50.0455], 700, 250, 20, 'canadian-corps', 'Canadian Corps, taking over from the Australians on the ridge in September'),
      unit('german', 'infantry', [2.7250, 50.0530], 500, 220, 200, '117th-division', 'German 117th Division, out of Pozières'),
      unit('german', 'infantry', [2.7520, 50.0395], 800, 280, 270, 'ix-corps', 'German IX Corps, before the O.G. Lines'),
      unit('german', 'artillery', [2.7620, 50.0560], 600, 200, 230, 'iv-corps-guns', 'Guns of the German IV Corps'),
    ],
    arrows: [
      arrow('british', [[2.7150, 50.0325], [2.7147, 50.0355], [2.7143, 50.0383]], 100, '1st-australian-division-attack', 'The 1st Australian Division attacks Pozières from the south just after midnight, 23 July'),
      arrow('german', [[2.7250, 50.0450], [2.7250, 50.0480], [2.7250, 50.0515]], 80, '117th-division-retreat', 'The German 117th Division loses Pozières', 'dashed'),
      arrow('german', [[2.7580, 50.0545], [2.7440, 50.0500], [2.7330, 50.0455]], 80, 'iv-corps-fire', 'The IV Corps shells the village and its approaches', 'fire'),
      arrow('british', [[2.7336, 50.0300], [2.7340, 50.0330], [2.7343, 50.0360]], 90, '2nd-australian-division-attack', 'The 2nd Australian Division attacks the O.G. Lines, 29 July and 4 August'),
      arrow('german', [[2.7475, 50.0395], [2.7448, 50.0395], [2.7420, 50.0395]], 80, 'ix-corps-attack', 'The last German counter-attack, at dawn on 7 August'),
      arrow('british', [[2.7138, 50.0425], [2.7136, 50.0445], [2.7133, 50.0465]], 90, '4th-australian-division-advance', 'The Australians push north along the ridge towards Mouquet Farm'),
    ],
    clashes: [{ at: [2.7400, 50.0395], size: 180 }],
  },
  markers: {
    [`${P3}-gough`]: mark([2.7080, 50.0320], 'Gough', 'The Reserve Army', 'british'),
    ...place(P3, 'mouquet-farm', [2.7060, 50.0560], 'Mouquet Farm', 'Guards the back of Thiepval', 'german'),
    ...place(P3, 'thiepval', [2.6880, 50.0570], 'Thiepval', 'German', 'german'),
    ...place(P3, 'pozieres', [2.7250, 50.0400], 'Pozières', 'Taken by the Australians, 23 July', 'british'),
  },
});

console.log('somme-ridge-1916: east', JSON.stringify(EAST1), JSON.stringify(EAST2), 'west', JSON.stringify(WEST));
