// Writes the five phase pages of Operation Michael, 21 March – 5 April 1918: page.yaml and markers.yaml. Change
// them here and run it again: `node content/ww1-west-1918/.plans/michael-1918.mjs` from the repo root.
//
// The plan is .plan/020-michael/battles/michael-1918.yaml. The battle is fought by armies on a front of about 80 km,
// so the plan draws each army as one block on its sector at the end of the phase, from north to south, with real
// places for the line: Arras, the Flesquières ground, Saint-Quentin, La Fère, the Somme, the Crozat Canal, the
// Ancre, the Noyon-Roye road, Rosières, Montdidier and Villers-Bretonneux. The line between those places is drawn
// straight and is a reconstruction, as is the 2nd Army's place between the 17th and the 18th on the first phase,
// and the 18th Army at Nesle on the second (the plan marks both). No strength of an army is in the sources but the
// Fifth Army's (Wikipedia alone); the widths and depths of every block are unknown and chosen to read on the map.
//
// Water: the Somme and the Oise from battles/michael-1918-ground.geojson (Natural Earth names the Oise "Petit
// Gland"). The Ancre, the Avre and the Crozat Canal were found by no server and are drawn as estimates from the
// towns on them: the Ancre by Albert to Corbie, the Avre by Moreuil and Boves to Amiens, the canal from Saint-Simon
// by Jussy to Tergnier.
//
// Bboxes: the field, Arras to Noyon and Amiens, on the second to the fourth phase. The first phase reaches south to
// Paris for the long-range guns, and the last closes on Villers-Bretonneux and the Avre, where three divisions and
// a brigade hold the line and would be too small to see on the whole field.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/020-michael';

// A point moved by metres east and north, for markers beside a block.
const off = ([lon, lat], e, n) => [+(lon + e / (111320 * Math.cos(lat * Math.PI / 180))).toFixed(4), +(lat + n / 110540).toFixed(4)];
const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, ...(color ? { color } : {}), label, ...(note ? { note } : {}) });

// --- the water, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/020-michael/battles/michael-1918-ground.geojson'), 'utf8'));
const line = name => ground.features.find(f => f.properties.name === name).geometry.coordinates;
const water = w => [
  { path: line('Somme'), width: w, id: 'somme-river', name: 'The Somme' },
  { path: line('Petit Gland'), width: w, id: 'oise-river', name: 'The Oise' },
  { path: [[2.75, 50.10], [2.70, 50.075], [2.67, 50.04], [2.65, 50.0], [2.61, 49.97], [2.56, 49.94], [2.51, 49.91]], width: w * 0.7, id: 'ancre-river', name: 'The Ancre; its course is approximate' },
  { path: [[2.80, 49.70], [2.70, 49.71], [2.60, 49.73], [2.52, 49.75], [2.48, 49.77], [2.44, 49.81], [2.39, 49.85], [2.34, 49.89]], width: w * 0.7, id: 'avre-river', name: 'The Avre; its course is approximate' },
  { path: [[3.17, 49.755], [3.23, 49.72], [3.29, 49.68], [3.33, 49.66]], width: w * 0.6, id: 'crozat-canal-water', name: 'The Crozat Canal; its course is approximate' },
];

const FIELD = [2.15, 49.5, 3.6, 50.42];
const CLOSE = [2.2, 49.6, 2.95, 50.0];

const SOURCES = {
  watson: 'Alexander Watson, “German Spring Offensives 1918”, 1914-1918-online',
  tunstall: 'Graydon A. Tunstall, “The Military Collapse of the Central Powers”, 1914-1918-online',
  krause: 'Jonathan Krause, “Western Front”, 1914-1918-online',
  greenhalgh: 'Elizabeth Greenhalgh, “Foch, Ferdinand”, 1914-1918-online',
  whalen: 'Robert Weldon Whalen, “War Losses (Germany)”, 1914-1918-online',
  dutrone: 'Christophe Dutrône, “Paris Guns”, 1914-1918-online',
  michael: '“Operation Michael”, Wikipedia',
  doullens: '“Doullens Conference”, Wikipedia',
  spring: '“German spring offensive”, Wikipedia',
  villers: '“First Battle of Villers-Bretonneux”, Wikipedia',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1918/.plans/michael-1918.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the break, 21–23 March: the bombardment, the fog, the 18th Army over the Crozat Canal ---
{
  const third = [2.88, 50.18], fifth = [2.98, 49.86], g17 = [2.99, 50.22], g2 = [3.08, 50.0], g18 = [3.17, 49.76];
  writePlan(page('020-michael-the-break', 'Michael: the break', '21–23 March 1918', '1918-03-21',
    ['watson', 'tunstall', 'dutrone', 'michael']), {
    bbox: [1.95, 48.75, 3.75, 50.42],
    emblem: {
      kind: 'battle-plan',
      water: water(500),
      units: [
        unit('germany', 'infantry', g17, 18000, 5000, 255, 'seventeenth-army', 'German 17th Army under Otto von Below; held in the Battle Zone on 21 March'),
        unit('germany', 'infantry', g2, 18000, 5000, 255, 'second-army', 'German 2nd Army under Georg von der Marwitz; held in the Battle Zone on 21 March, then sent west along the Somme'),
        unit('germany', 'infantry', g18, 22000, 5000, 240, 'eighteenth-army', 'German 18th Army under Oskar von Hutier, over the Crozat Canal on 23 March'),
        unit('germany', 'artillery', [3.52, 49.62], 6000, 4500, 225, 'paris-guns', 'The long-range guns on Mont-de-Joie, about 120 km from Paris'),
        unit('britain', 'infantry', third, 24000, 5000, 75, 'third-army', 'British Third Army under Julian Byng, from Arras south; it keeps touch with the Fifth Army'),
        unit('britain', 'infantry', fifth, 26000, 5000, 75, 'fifth-army', 'British Fifth Army under Hubert Gough, twelve infantry and three cavalry divisions, falling back to the Somme and the Crozat Canal'),
        unit('france', 'infantry', [3.03, 49.65], 14000, 4500, 45, 'fayolle-french', 'The first French troops, on the southern flank from 22 March'),
      ],
      arrows: [
        arrow('germany', [[3.10, 50.24], [3.03, 50.23]], 2000, 'seventeenth-army-attack', 'The 17th Army attacks in the fog on 21 March'),
        arrow('germany', [[3.20, 50.04], [3.13, 50.02]], 2000, 'second-army-attack', 'The 2nd Army attacks in the fog on 21 March'),
        arrow('britain', [[3.21, 49.89], [3.10, 49.885], [3.01, 49.88]], 2000, 'fifth-army-retreat', 'The Fifth Army falls back from its old front line to the Somme, 21–22 March', 'dashed'),
        arrow('germany', [[3.36, 49.84], [3.30, 49.77], [3.22, 49.71]], 2500, 'eighteenth-army-break', 'The 18th Army breaks through south-west of Saint-Quentin and crosses the Crozat Canal, 21–23 March'),
        arrow('germany', [[3.47, 49.58], [3.0, 49.2], [2.40, 48.90]], 1500, 'paris-guns-fire', 'The long-range guns fire on Paris from 23 March', 'fire'),
      ],
      clashes: [{ at: [2.905, 50.24], size: 3500 }, { at: [3.06, 49.79], size: 3500 }],
    },
    markers: {
      'crozat-canal': mark([3.32, 49.666], 'the Crozat Canal', 'The Germans cross it on 23 March', null, 'waves'),
      paris: mark([2.349, 48.857], 'Paris', 'Shelled from 23 March', 'france', 'map-pin'),
      'michael-the-break-below': mark(off(g17, 7500, 6000), 'Below', 'The 17th Army', 'germany'),
      'michael-the-break-marwitz': mark(off(g2, 7000, 2000), 'Marwitz', 'The 2nd Army', 'germany'),
      'michael-the-break-hutier': mark(off(g18, 6000, 4500), 'Hutier', 'The 18th Army', 'germany'),
      'michael-the-break-byng': mark(off(third, -9000, -2000), 'Byng', 'The Third Army', 'britain'),
      'michael-the-break-gough': mark(off(fifth, -8000, -1000), 'Gough', 'The Fifth Army', 'britain'),
    },
  });
}

// --- 2. the Somme lost, 24–25 March: the Somme and Bapaume lost, the Third Army back to the Ancre ---
{
  const third = [2.74, 50.15], fifth = [2.76, 49.86], g17 = [2.92, 50.21], g2 = [2.88, 49.97], g18 = [2.96, 49.72];
  writePlan(page('030-michael-the-somme-lost', 'Michael: the Somme lost', '24–25 March 1918', '1918-03-24',
    ['tunstall', 'krause', 'michael']), {
    bbox: FIELD,
    emblem: {
      kind: 'battle-plan',
      water: water(400),
      units: [
        unit('germany', 'infantry', g17, 20000, 5000, 288, 'seventeenth-army', 'German 17th Army under Otto von Below, before Arras and at Bapaume'),
        unit('germany', 'infantry', g2, 16000, 5000, 255, 'second-army', 'German 2nd Army under Georg von der Marwitz, moving west along the Somme'),
        unit('germany', 'infantry', g18, 20000, 5000, 230, 'eighteenth-army', 'German 18th Army under Oskar von Hutier, heading south-west'),
        unit('britain', 'infantry', third, 32000, 5000, 108, 'third-army', 'British Third Army under Julian Byng, going back beyond the Ancre'),
        unit('britain', 'infantry', fifth, 18000, 5000, 80, 'fifth-army', 'British Fifth Army under Hubert Gough, south of the Somme'),
        unit('france', 'infantry', [2.86, 49.62], 20000, 4000, 40, 'fayolle-french', 'French troops under Émile Fayolle, on the Noyon–Roye road'),
      ],
      arrows: [
        arrow('britain', [[2.97, 50.08], [2.86, 50.07], [2.79, 50.07]], 2000, 'third-army-retreat', 'The Third Army swings back on its left, leaves Bapaume and goes back to the Ancre', 'dashed'),
        arrow('britain', [[3.0, 49.85], [2.90, 49.85], [2.83, 49.855]], 2000, 'fifth-army-retreat', 'The Fifth Army loses the line of the Somme on 24 March', 'dashed'),
        arrow('germany', [[3.0, 49.98], [2.94, 49.975]], 2000, 'second-army-advance', 'The 2nd Army moves west along the Somme'),
        arrow('germany', [[3.12, 49.80], [3.07, 49.74], [3.0, 49.685]], 2000, 'eighteenth-army-advance', 'German troops take Nesle, cross the Canal du Nord and reach the Noyon–Roye road, 25 March'),
      ],
      clashes: [{ at: [2.92, 49.665], size: 3500 }],
    },
    markers: {
      somme: mark([2.80, 49.945], 'the Somme', 'Lost on 24 March', null, 'waves'),
      bapaume: mark([2.851, 50.104], 'Bapaume', 'German from 25 March', 'germany', 'map-pin'),
      dury: mark([2.268, 49.847], 'Dury', 'Haig meets Pétain, night of 24 March', 'britain', 'map-pin'),
      'michael-the-somme-lost-byng': mark(off(third, -10000, 0), 'Byng', 'The Third Army', 'britain'),
      'michael-the-somme-lost-gough': mark(off(fifth, -9000, -1000), 'Gough', 'The Fifth Army', 'britain'),
    },
  });
}

// The Third Army's line from Arras to the Somme at the end of the third and fourth phases, in two pieces with the
// New Zealanders at Colincamps between them on the third.
const thirdNorth = [2.71, 50.20], thirdSouth = [2.61, 49.97];

// --- 3. Doullens, 26–27 March: Foch to co-ordinate; Albert and Montdidier lost, the fight round Rosières ---
{
  const fifth = [2.66, 49.84], g17 = [2.86, 50.21], g2 = [2.75, 49.97], g18 = [2.66, 49.64], fr = [2.53, 49.57];
  writePlan(page('040-michael-doullens', 'Michael: Doullens', '26–27 March 1918', '1918-03-26',
    ['greenhalgh', 'michael', 'doullens']), {
    bbox: FIELD,
    emblem: {
      kind: 'battle-plan',
      water: water(400),
      units: [
        unit('germany', 'infantry', g17, 20000, 5000, 285, 'seventeenth-army', 'German 17th Army under Otto von Below, facing west'),
        unit('germany', 'infantry', g2, 18000, 5000, 265, 'second-army', 'German 2nd Army under Georg von der Marwitz, due west, Amiens among its targets'),
        unit('germany', 'infantry', g18, 22000, 5000, 230, 'eighteenth-army', 'German 18th Army under Oskar von Hutier, fanning out south-west towards Montdidier and Compiègne'),
        unit('britain', 'infantry', thirdNorth, 22000, 4000, 105, 'third-army', 'British Third Army under Julian Byng, from Arras to the Ancre'),
        unit('britain', 'infantry', thirdSouth, 9000, 4000, 90, 'third-army', 'British Third Army under Julian Byng, west of Albert down to the Somme'),
        unit('new-zealand', 'infantry', [2.62, 50.085], 5000, 2500, 100, 'new-zealand-division', 'New Zealand Division, newly arrived, closing the gap at Colincamps'),
        unit('britain', 'armour', [2.63, 50.04], 3500, 2500, 100, 'whippets', 'British Whippet tanks, helping the New Zealanders'),
        unit('britain', 'infantry', fifth, 10000, 4000, 75, 'fifth-army', 'British Fifth Army under Hubert Gough; its XIX Corps fights round Rosières on 27 March'),
        unit('france', 'infantry', fr, 20000, 4000, 50, 'fayolle-french', 'French troops under Émile Fayolle, falling back; Montdidier lost on 27 March'),
      ],
      arrows: [
        arrow('germany', [[2.88, 49.72], [2.77, 49.69], [2.70, 49.665]], 2000, 'eighteenth-army-advance', 'The 18th Army takes Roye and opens fanwise to the south-west'),
        arrow('germany', [[2.88, 49.975], [2.80, 49.97]], 2000, 'second-army-advance', 'The 2nd Army keeps due west'),
        arrow('britain', [[2.71, 50.0], [2.67, 49.99], [2.635, 49.975]], 1500, 'third-army-albert', 'The ruins of Albert are given up, night of 26/27 March', 'dashed'),
        arrow('new-zealand', [[2.50, 50.11], [2.58, 50.09]], 1500, 'new-zealand-division-up', 'The New Zealanders come up to Colincamps'),
      ],
      clashes: [{ at: [2.66, 50.085], size: 3000 }, { at: [2.73, 49.84], size: 3000 }],
    },
    markers: {
      doullens: mark([2.341, 50.157], 'Doullens', 'Foch to co-ordinate, 26 March', 'france', 'map-pin'),
      albert: mark([2.651, 50.003], 'Albert', 'Given up, night of 26/27 March', 'germany', 'map-pin'),
      montdidier: mark([2.570, 49.648], 'Montdidier', 'Lost by the French, 27 March', 'germany', 'map-pin'),
      rosieres: mark([2.712, 49.814], 'Rosières', 'XIX Corps holds round it, 27 March', 'britain', 'map-pin'),
      'michael-doullens-hutier': mark(off(g18, 4600, 3900), 'Hutier', 'The 18th Army', 'germany'),
      'michael-doullens-fayolle': mark(off(fr, -8000, -4000), 'Fayolle', 'The French on the right', 'france'),
    },
  });
}

// --- 4. Mars, 28–29 March: the 17th Army attacks at Arras and is thrown back in a day ---
{
  const g17 = [2.88, 50.27], third = [2.72, 50.24], fifth = [2.62, 49.84], aus = [2.52, 49.87];
  writePlan(page('050-michael-mars', 'Michael: Mars at Arras', '28–29 March 1918', '1918-03-28',
    ['michael', 'spring', 'villers']), {
    bbox: FIELD,
    emblem: {
      kind: 'battle-plan',
      water: water(400),
      units: [
        unit('germany', 'infantry', g17, 22000, 5000, 270, 'seventeenth-army', 'German 17th Army under Otto von Below: twenty-nine divisions attack at Arras on 28 March'),
        unit('germany', 'infantry', [2.76, 49.98], 18000, 5000, 265, 'second-army', 'German 2nd Army under Georg von der Marwitz'),
        unit('germany', 'infantry', [2.66, 49.64], 22000, 5000, 230, 'eighteenth-army', 'German 18th Army under Oskar von Hutier'),
        unit('britain', 'infantry', third, 20000, 4000, 90, 'third-army', 'British Third Army under Julian Byng, holding at Arras'),
        unit('britain', 'infantry', [2.62, 50.03], 18000, 4000, 95, 'third-army', 'British Third Army under Julian Byng, from the Ancre to the Somme'),
        unit('britain', 'infantry', fifth, 12000, 4000, 80, 'fifth-army', 'British Fifth Army, under Henry Rawlinson from 28 March'),
        unit('australia', 'infantry', aus, 3500, 2500, 90, 'ninth-australian-brigade', 'Australian 9th Brigade, about 3,500 men, sent south to Villers-Bretonneux on 29 March'),
        unit('france', 'infantry', [2.53, 49.57], 20000, 4000, 50, 'fayolle-french', 'French troops under Émile Fayolle'),
      ],
      arrows: [
        arrow('germany', [[3.0, 50.285], [2.90, 50.28], [2.77, 50.275]], 2500, 'mars-attack', '“Mars”: the 17th Army attacks the Third Army at Arras, 28 March'),
        arrow('australia', [[2.47, 49.98], [2.50, 49.93], [2.515, 49.885]], 1500, 'ninth-australian-brigade-south', 'The Australian 9th Brigade goes south to Villers-Bretonneux, 29 March'),
      ],
      clashes: [{ at: [2.79, 50.275], size: 3500 }],
    },
    markers: {
      'michael-mars-arras': mark([2.781, 50.290], 'Arras', 'Held, 28 March', 'britain', 'map-pin'),
      'michael-mars-below': mark(off(g17, 8000, 8000), 'Below', 'The 17th Army', 'germany'),
      'michael-mars-byng': mark(off(third, -9000, 2000), 'Byng', 'The Third Army', 'britain'),
      'michael-mars-rawlinson': mark(off(fifth, -9000, -3000), 'Rawlinson', 'The Fifth Army from 28 March', 'britain'),
    },
  });
}

// --- 5. before Amiens, 30 March – 5 April: the attacks of 30 March and 4 April, the end on 5 April ---
{
  const g2 = [2.64, 49.86], g18 = [2.60, 49.70], aus = [2.545, 49.862], fr = [2.49, 49.70];
  writePlan(page('060-michael-before-amiens', 'Michael: before Amiens', '30 March – 5 April 1918', '1918-03-30',
    ['watson', 'tunstall', 'whalen', 'michael', 'villers']), {
    bbox: CLOSE,
    emblem: {
      kind: 'battle-plan',
      water: water(200),
      units: [
        unit('germany', 'infantry', g2, 13000, 4000, 270, 'second-army', 'German 2nd Army under Georg von der Marwitz: fifteen divisions attack seven allied divisions on 4 April'),
        unit('germany', 'infantry', g18, 14000, 4000, 255, 'eighteenth-army', 'German 18th Army under Oskar von Hutier, attacking the French on 30 March'),
        unit('britain', 'infantry', [2.58, 49.97], 7000, 3000, 80, 'third-army', 'British Third Army, north of the Somme'),
        unit('britain', 'infantry', [2.565, 49.895], 3500, 1500, 95, 'fourteenth-division', 'British 14th (Light) Division, falling back near Le Hamel on 4 April'),
        unit('australia', 'infantry', aus, 3000, 1500, 100, 'ninth-australian-brigade', 'Australian 9th Brigade, about 3,500 men, holding Villers-Bretonneux'),
        unit('britain', 'infantry', [2.535, 49.826], 3500, 1500, 100, 'eighteenth-division', 'British 18th (Eastern) Division, south of Villers-Bretonneux'),
        unit('france', 'infantry', fr, 16000, 3000, 75, 'fayolle-french', 'French troops under Émile Fayolle, south of the Somme salient and on the Avre'),
      ],
      arrows: [
        arrow('germany', [[2.70, 49.865], [2.63, 49.862], [2.565, 49.862]], 900, 'second-army-attack', 'The 2nd Army attacks towards Villers-Bretonneux, 30 March and 4 April'),
        arrow('britain', [[2.60, 49.90], [2.585, 49.897]], 600, 'fourteenth-division-back', 'The 14th Division falls back near Le Hamel, 4 April', 'dashed'),
        arrow('australia', [[2.525, 49.875], [2.55, 49.881], [2.585, 49.874]], 800, 'ninth-australian-brigade-counter', 'The counter-attack of the late afternoon of 4 April, led by the 36th Australian Battalion'),
        arrow('germany', [[2.64, 49.715], [2.575, 49.71], [2.52, 49.705]], 900, 'eighteenth-army-attack', 'The 18th Army attacks the French, 30 March'),
      ],
      clashes: [{ at: [2.575, 49.866], size: 1500 }, { at: [2.515, 49.705], size: 1500 }],
    },
    markers: {
      amiens: mark([2.302, 49.894], 'Amiens', 'Not reached', 'britain', 'map-pin'),
      'villers-bretonneux': mark([2.519, 49.868], 'Villers-Bretonneux', 'Held on 4 April', 'australia', 'map-pin'),
      avre: mark([2.43, 49.825], 'the Avre', 'The French line', null, 'waves'),
      'michael-before-amiens-goddard': mark(off(aus, -2500, -2600), 'Goddard', 'Orders the counter-attack, 4 April', 'australia'),
      'michael-before-amiens-marwitz': mark(off(g2, 6000, 3000), 'Marwitz', 'The 2nd Army', 'germany'),
      'michael-before-amiens-hutier': mark(off(g18, 6000, -3000), 'Hutier', 'The 18th Army', 'germany'),
    },
  });
}

console.log('michael-1918: five phase pages written');
