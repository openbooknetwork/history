// Writes the two phase pages of the Battle of Messines, 7 to 14 June 1917: page.yaml, markers.yaml. Change them here
// and run it again: `node content/ww1-west-1917/.plans/messines-1917.mjs` from the repo root.
//
// The plan is .plan/040-messines-and-the-americans/battles/messines-1917.yaml. Every unit stands where the plan puts
// it, under the id it gives. The phase pages are the folders 011 and 012, after the battle's page
// 010-haigs-flanders-plan, with no group folder.
//
// Places, at their real sites: Hill 60 and the spoil bank by the Ypres–Comines canal, St Eloi and the Dammstrasse,
// Wytschaete and Messines on the crest, Oosttaverne on the eastern slope, Hill 63, St Yves and Ploegsteert Wood in the
// south, Hollebeke, Zandvoorde and Warneton behind the German line, and the line of the withdrawal of 10/11 June,
// Klein Zillebeke–Houthem–Bas-Warneton–Deulemont. A block stands where the unit is at the end of its phase, and the
// arrows give the moves of the phase.
//
// Reconstructions, which no text speaks of:
// - The order of the divisions inside X Corps, and the moves of the 23rd and 41st Divisions (the plan's phase 1).
// - That the garrison of the spoil bank is of the 204th Division.
// - That the German counter-attack of the early afternoon of 7 June is the remnant of the 3rd Bavarian Division.
// - Which piece of the ground file's water carries the Douve of 1917 (the Douvebeek and the Douve, joined).
// - Every block's width: the plan gives no division's frontage, only the front of about 17,000 yards for the nine
//   assault divisions. The widths are picked to read on a phone, and no text gives one. The tanks are one block
//   behind the centre, as the plan draws them.
//
// Water: messines-1917-ground.geojson beside the plan (OpenStreetMap): the Douve and the Douvebeek, the
// Blauwepoortbeek and the Ypres–Comines canal (Kanaal Ieper-Komen).
//
// No frame: the field runs 13 km from Mount Sorrel to Ploegsteert Wood, and the blocks are placed by their [lon, lat]
// directly. The British face east (south-east on the northern flank), the Germans west.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/040-messines-and-the-americans';
const GROUND = path.join(STORY, '.plan/040-messines-and-the-americans/battles/messines-1917-ground.geojson');

const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the water, from the ground file ---
const WATER = {
  'Douvebeek': ['douve', 'The Douve', 30],
  'Douve': ['douve', 'The Douve', 30],
  'Blauwepoortbeek': ['blauwepoortbeek', 'The Blauwepoortbeek', 25],
  'Kanaal Ieper-Komen': ['canal', 'The Ypres–Comines canal', 50],
};
const r5 = c => [+c[0].toFixed(5), +c[1].toFixed(5)];
const water = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features
  .filter(f => WATER[f.properties.name])
  .map(f => { const [id, name, width] = WATER[f.properties.name]; return { path: f.geometry.coordinates.map(r5), width, id, name }; });

// --- places, at their real sites ---
const PL = {
  hill60: [2.928, 50.824], messines: [2.898, 50.765], wytschaete: [2.881, 50.786], ploegsteertWood: [2.893, 50.729],
  oosttaverne: [2.914, 50.793], kleinZillebeke: [2.942, 50.824], deulemont: [2.951, 50.732],
};

// Both phases share one bbox, so the camera holds still.
const BBOX = [2.84, 50.718, 2.99, 50.842];

const SOURCES = {
  bean14: 'C. E. W. Bean, Official History of Australia in the War of 1914-1918, vol. IV, The A.I.F. in France: 1917 (1933), ch. XIV, "The Flanders Plan".',
  bean15: 'C. E. W. Bean, Official History of Australia in the War of 1914-1918, vol. IV, The A.I.F. in France: 1917 (1933), ch. XV, "The Battle of Messines".',
  bean16: 'C. E. W. Bean, Official History of Australia in the War of 1914-1918, vol. IV, The A.I.F. in France: 1917 (1933), ch. XVI, "Holding the Gains at Messines".',
  nam: 'National Army Museum, "1917: Year of stalemate".',
  battle: 'Wikipedia, "Battle of Messines (1917)".',
  mines: 'Wikipedia, "Mines in the Battle of Messines (1917)".',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1917/.plans/messines-1917.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. The mines, 7 June from 3.10 a.m.: the crest is taken and the observation line is out on the eastern slope
// by 8.40; the German front divisions are back on the Oosttaverne line, the counter-attack divisions on their way.
// Blocks at the long pause after 8.40. ---
const P1 = 'messines-the-mines';
writePlan(page(`011-${P1}`, 'Messines: the mines', '7 June 1917', '1917-06-07',
  ['bean14', 'bean15', 'nam', 'battle', 'mines']), {
  bbox: BBOX,
  emblem: {
    water,
    units: [
      unit('british', 'infantry', [2.941, 50.828], 900, 400, 140, '23rd-division', '23rd Division, X Corps (Plumer’s Second Army): the northern flank south of Mount Sorrel'),
      unit('british', 'infantry', [2.909, 50.8135], 800, 400, 115, '47th-division', '47th Division, X Corps: astride the canal, held at the spoil bank'),
      unit('british', 'infantry', [2.905, 50.8045], 800, 400, 105, '41st-division', '41st Division, X Corps: past St Eloi and the Dammstrasse'),
      unit('british', 'infantry', [2.900, 50.795], 750, 400, 100, '19th-division', '19th Division, IX Corps: through Grand Bois to Oosttaverne Wood'),
      unit('british', 'infantry', [2.890, 50.786], 750, 400, 95, '16th-irish-division', '16th (Irish) Division, IX Corps: Wytschaete taken'),
      unit('british', 'infantry', [2.894, 50.7775], 750, 400, 95, '36th-ulster-division', '36th (Ulster) Division, IX Corps: past Spanbroekmolen, south of Wytschaete'),
      unit('british', 'infantry', [2.903, 50.7695], 750, 400, 95, '25th-division', '25th Division, II Anzac Corps: the crest north of Messines'),
      unit('british', 'infantry', [2.907, 50.761], 750, 400, 100, 'new-zealand-division', 'New Zealand Division, II Anzac Corps: Messines taken'),
      unit('british', 'infantry', [2.912, 50.7505], 850, 400, 120, '3rd-australian-division', '3rd Australian Division, II Anzac Corps: the southern flank astride the Douve'),
      unit('british', 'armour', [2.874, 50.796], 600, 350, 95, 'tanks', 'Tanks, 72 Mark IV: behind the infantry, most outstripped'),
      unit('german', 'infantry', [2.927, 50.8155], 800, 400, 290, '204th-division', 'German 204th Division, Group Wytschaete under Laffert: by the canal, the spoil bank holds'),
      unit('german', 'infantry', [2.922, 50.803], 900, 400, 280, '35th-division', 'German 35th Division, Group Wytschaete: back on the Oosttaverne line'),
      unit('german', 'infantry', [2.919, 50.7905], 900, 400, 270, '2nd-division', 'German 2nd Division, Group Wytschaete: overrun at Wytschaete, survivors on the Oosttaverne line'),
      unit('german', 'infantry', [2.923, 50.7705], 1200, 400, 270, '3rd-bavarian-division', 'German 3rd Bavarian Division, Group Wytschaete: broken round Messines, survivors on the Oosttaverne line'),
      unit('german', 'infantry', [2.929, 50.744], 900, 400, 300, '4th-bavarian-division', 'German 4th Bavarian Division, Lille Group: south of the Douve'),
      unit('german', 'infantry', [2.963, 50.809], 900, 400, 250, '7th-division', 'German 7th Division, counter-attack division: delayed on its way to Hollebeke'),
      unit('german', 'infantry', [2.961, 50.767], 900, 400, 275, '1st-guard-reserve-division', 'German 1st Guard Reserve Division, counter-attack division: delayed on its way to Warneton'),
    ],
    arrows: [
      arrow('british', [[2.890, 50.814], [2.898, 50.809], [2.902, 50.806]], 140, 'x-corps-advance', 'X Corps attacks past the mines of Hill 60, the Caterpillar and St Eloi'),
      arrow('british', [[2.861, 50.785], [2.872, 50.786], [2.885, 50.786]], 150, 'ix-corps-advance', 'IX Corps attacks past the Spanbroekmolen, Kruisstraat, Maedelstede and Petit Bois mines'),
      arrow('british', [[2.884, 50.741], [2.894, 50.751], [2.903, 50.759]], 150, 'anzac-advance', 'The New Zealand Division crosses from Hill 63 and takes Messines'),
      arrow('german', [[2.903, 50.782], [2.910, 50.781], [2.917, 50.780]], 120, 'german-fall-back', 'The German front breaks from the south; the survivors fall back to the Oosttaverne line', 'dashed'),
      arrow('german', [[2.981, 50.815], [2.973, 50.813], [2.967, 50.811]], 110, '7th-division-march', 'The German 7th Division is ordered from Zandvoorde towards Hollebeke'),
      arrow('german', [[2.986, 50.757], [2.974, 50.762], [2.965, 50.766]], 110, '1st-guard-reserve-division-march', 'The German 1st Guard Reserve Division is ordered to the Warneton line'),
    ],
    clashes: [{ at: [2.918, 50.8155], size: 220 }],
  },
  markers: {
    [`${P1}-plumer`]: mark([2.856, 50.772], 'Plumer', 'Second Army: nine assault divisions', 'british'),
    [`${P1}-laffert`]: mark([2.946, 50.790], 'Laffert', 'Group Wytschaete', 'german'),
    [`${P1}-hill-60`]: mark(PL.hill60, 'Hill 60', 'The northernmost mine', 'german', 'flag'),
    [`${P1}-wytschaete`]: mark(PL.wytschaete, 'Wytschaete', 'Taken by the Irish', 'british', 'flag'),
    [`${P1}-messines`]: mark(PL.messines, 'Messines', 'Taken by the New Zealanders', 'british', 'flag'),
    [`${P1}-ploegsteert-wood`]: mark(PL.ploegsteertWood, 'Ploegsteert Wood', 'The southernmost mines', 'british', 'flag'),
  },
});

// --- 2. The far slope, 7 to 14 June: the Oosttaverne line is taken in the afternoon of 7 June but for the spoil bank
// and the Blauwepoortbeek; the Germans withdraw in the night of 10/11 June. Blocks at 14 June: the British on the
// Oosttaverne line, the counter-attack divisions on the line of the withdrawal. ---
const P2 = 'messines-the-far-slope';
writePlan(page(`012-${P2}`, 'Messines: the far slope', '7–14 June 1917', '1917-06-07',
  ['bean15', 'bean16', 'nam', 'battle']), {
  bbox: BBOX,
  emblem: {
    water,
    units: [
      unit('british', 'infantry', [2.903, 50.8165], 700, 400, 110, '47th-division', '47th Division, X Corps: its attack on the spoil bank fails at 7 p.m.'),
      unit('british', 'infantry', [2.926, 50.806], 800, 400, 110, '24th-division', '24th Division, X Corps: down the Roozebeek valley to Bug Wood, Rose Wood and Ravine Wood'),
      unit('british', 'infantry', [2.922, 50.7955], 800, 400, 100, '19th-division', '57th Brigade, 19th Division, IX Corps: the Oosttaverne line from Van Hove Farm to Bug Wood'),
      unit('british', 'infantry', [2.926, 50.784], 800, 400, 95, '11th-division', '11th Division, IX Corps: the line north of the Blauwepoortbeek, posts out by 14 June'),
      unit('british', 'infantry', [2.921, 50.765], 1400, 400, 95, '4th-australian-division', '4th Australian Division, II Anzac Corps: the Oosttaverne line from the Douve to the Blauwepoortbeek, lost and retaken on 8 June'),
      unit('german', 'infantry', [2.925, 50.8185], 500, 350, 280, '204th-division', 'German garrison of the spoil bank, 204th Division: holds out'),
      unit('german', 'infantry', [2.952, 50.804], 1000, 400, 260, '7th-division', 'German 7th Division, Group Wytschaete under Laffert: by Hollebeke, then back to the new line'),
      unit('german', 'infantry', [2.962, 50.772], 1000, 400, 275, '1st-guard-reserve-division', 'German 1st Guard Reserve Division, Group Wytschaete: thrown back, then on the new line'),
    ],
    arrows: [
      arrow('german', [[2.926, 50.756], [2.916, 50.757], [2.907, 50.760]], 110, '3rd-bavarian-division-counter-attack', 'German counter-attack from the Oosttaverne line either side of Messines, spent by 2.30 p.m.'),
      arrow('german', [[2.952, 50.770], [2.941, 50.769], [2.930, 50.768]], 120, '1st-guard-reserve-division-attack', 'The German 1st Guard Reserve Division comes up at about 3 p.m. and is thrown back by the barrage'),
      arrow('british', [[2.902, 50.767], [2.910, 50.766], [2.916, 50.766]], 150, '4th-australian-division-advance', 'The 4th Australian Division goes down the slope at 3.10 p.m.'),
      arrow('british', [[2.900, 50.808], [2.911, 50.807], [2.920, 50.806]], 140, '24th-division-advance', 'The 24th Division goes forward from the Dammstrasse'),
      arrow('british', [[2.907, 50.8175], [2.913, 50.818], [2.920, 50.8185]], 110, '47th-division-attack', 'The 47th Division attacks the spoil bank at 7 p.m. and fails'),
      arrow('german', [[2.931, 50.776], [2.944, 50.775], [2.956, 50.774]], 120, 'german-withdrawal', 'In the night of 10/11 June the Germans withdraw from the Blauwepoortbeek to the line Klein Zillebeke–Deulemont', 'dashed'),
    ],
    clashes: [{ at: [2.921, 50.8185], size: 200 }, { at: [2.928, 50.768], size: 220 }],
  },
  markers: {
    [`${P2}-plumer`]: mark([2.880, 50.778], 'Plumer', 'Second Army: the afternoon attack', 'british'),
    [`${P2}-laffert`]: mark([2.951, 50.789], 'Laffert', 'Group Wytschaete', 'german'),
    [`${P2}-messines`]: mark(PL.messines, 'Messines', 'British since the morning', 'british', 'flag'),
    [`${P2}-oosttaverne`]: mark(PL.oosttaverne, 'Oosttaverne', 'On the Oosttaverne line', 'british', 'flag'),
    [`${P2}-klein-zillebeke`]: mark(PL.kleinZillebeke, 'Klein Zillebeke', 'North end of the new German line', 'german', 'flag'),
    [`${P2}-deulemont`]: mark(PL.deulemont, 'Deulemont', 'South end of the new German line', 'german', 'flag'),
  },
});

console.log('messines-1917: 2 phase pages,', water.length, 'waters');
