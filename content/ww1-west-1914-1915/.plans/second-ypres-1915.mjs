// Writes the three phase pages of the Second Battle of Ypres, 22 April – 25 May 1915: page.yaml, markers.yaml.
// Change them here and run it again: `node content/ww1-west-1914-1915/.plans/second-ypres-1915.mjs` from the repo
// root. The phase pages are 021–023 in pages/080-spring-1915, after the battle's page 020-second-ypres.
//
// The plan is .plan/080-spring-1915/battles/second-ypres-1915.yaml. Every unit stands where the plan puts it, under
// the plan's id. The places are their real coordinates, [longitude, latitude], read from today's map: Ypres, the
// villages, the farms and the woods of the salient. The plan's lines (the British front of 22 April from Hill 60 by
// Polygon Wood and Broodseinde to the Poelkapelle road, the French from there past Langemark to Steenstrate, the
// new line of 4 May from Hill 60 by Hooge and Frezenberg ridge to Mouse Trap Farm and Turco Farm) are drawn through
// those places. The widths of every unit are unknown (the plan gives `strength: unknown` and no fronts of units):
// they are chosen to fill the fronts the plan gives and to read on a phone, and no text gives them.
//
// Reconstructions of the plan, of which no text speaks: the XXVII Reserve and XV Corps facing the British on
// 22 April; the 27th and 28th Divisions still on their April line on 24–26 April; the XXVII Reserve Corps
// following up to the new line; the XV Corps and the 52nd Reserve Division as the troops that break in on 24 May;
// the French from Turco Farm to the canal in May, drawn as a work.
//
// The water: the canal from Ypres north by Boezinge, Het Sas and Steenstrate (the Ieperlee) and Bellewaarde Lake.
// No ground file stands: Natural Earth holds neither, and `uv run python -m story.tools.ground 2.80,50.82,3.02,50.94
// --osm` found no Overpass server on 9 December 2026. Both are drawn here as an estimate from the canal's and the
// lake's places on today's map, and are to be drawn from the ground file once it is written.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/080-spring-1915';

// The same box on every phase, so the camera holds still: Steenstrate and the Belgians on the canal in the
// north-west, Hill 60 in the south, Broodseinde in the east.
const bbox = [2.815, 50.815, 3.03, 50.942];

// Places, [longitude, latitude].
const PL = {
  ypres: [2.885, 50.851], steenstrate: [2.853, 50.918], hetSas: [2.862, 50.905], boezinge: [2.866, 50.893],
  langemark: [2.917, 50.911], poelkapelle: [2.957, 50.917], pilkem: [2.903, 50.894], stJulien: [2.938, 50.89],
  kitchenersWood: [2.926, 50.887], mouseTrap: [2.921, 50.879], turco: [2.903, 50.88], wieltje: [2.917, 50.87],
  frezenberg: [2.953, 50.866], hooge: [2.944, 50.846], bellewaarde: [2.954, 50.851], gravenstafel: [2.966, 50.888],
};

const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the ground, the same on every phase ---
const water = [
  { path: [[2.886, 50.857], [2.879, 50.868], [2.872, 50.88], [2.867, 50.892], [2.862, 50.905], [2.855, 50.917], [2.848, 50.93], [2.843, 50.942]],
    width: 60, id: 'ypres-canal', name: 'The canal from Ypres to the Yser' },
  { area: [[2.9515, 50.8502], [2.9558, 50.85], [2.957, 50.8515], [2.9542, 50.8527], [2.9512, 50.8517]], id: 'bellewaarde-lake', name: 'Bellewaarde Lake' },
];
const wood = unit('neutral', 'irregular', PL.kitchenersWood, 650, 380, 0, 'kitcheners-wood', "Kitchener's Wood, an oak plantation west of Sint-Juliaan");

// The units that stand still from one phase to the next.
const div27 = unit('british', 'infantry', [2.958, 50.84], 3800, 450, 140, '27th-division', 'British 27th Division under Major-General T. D’O. Snow, from near Hill 60 to Polygon Wood');
const div28 = unit('british', 'infantry', [2.988, 50.868], 3200, 450, 95, '28th-division', 'British 28th Division under Major-General E. S. Bulfin, from Polygon Wood to opposite Passchendaele');
const xvCorps = unit('german', 'infantry', [2.977, 50.827], 3400, 450, 320, 'xv-corps', 'German XV Corps, south-east of the salient');
const xxvii = unit('german', 'infantry', [3.009, 50.874], 3000, 450, 275, 'xxvii-reserve-corps', 'German XXVII Reserve Corps, east of the salient');

const SOURCES = {
  edmonds: 'J. E. Edmonds and G. C. Wynne, Military Operations, France and Belgium, 1915, vol. I (Macmillan, 1927)',
  falk: 'E. von Falkenhayn, General Headquarters 1914–1916 and its Critical Decisions (Hutchinson, 1919), ch. V',
  vac: 'Veterans Affairs Canada, 2nd Battle of Ypres',
  wiki: 'Wikipedia, Second Battle of Ypres',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1914-1915/.plans/second-ypres-1915.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(([s, ch]) => `  - ${q(ch ? `${SOURCES[s]}, ${ch}` : SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the gas, 22–23 April: the French flank breaks, the Canadians and the British reserves close a line ---
writePlan(page('021-second-ypres-gravenstafel', 'Second Ypres: the gas', '22–23 April 1915', '1915-04-22',
  [['edmonds', 'ch. IX–X'], ['falk'], ['vac'], ['wiki']]), {
  bbox,
  emblem: {
    water,
    // The XV and XXVII Reserve Corps stand east of the salient too, a reconstruction: they are drawn from the next
    // phase on, where they act, and left out here to keep the phase readable.
    units: [wood, div27, div28,
      unit('british', 'infantry', [2.983, 50.891], 1800, 350, 40, 'canadian-2nd-brigade', '2nd Canadian Brigade, the right of the Canadian Division, facing north-east'),
      unit('british', 'infantry', [2.951, 50.897], 1700, 350, 300, 'canadian-3rd-brigade', '3rd Canadian Brigade under Brigadier-General Turner, its left bent back to face west and covering Sint-Juliaan'),
      unit('british', 'infantry', [2.917, 50.881], 800, 350, 345, 'geddes-detachment', "Geddes's Detachment under Colonel Geddes, attacking north on 23 April"),
      unit('british', 'infantry', [2.904, 50.883], 800, 350, 345, 'canadian-1st-brigade', '1st Canadian Brigade, up from army reserve, attacking towards Pilkem ridge on 23 April'),
      unit('british', 'infantry', [2.884, 50.884], 900, 350, 345, '13th-brigade', 'British 13th Brigade, attacking north west of the Ypres–Pilkem road on 23 April'),
      unit('french', 'infantry', [2.848, 50.884], 800, 350, 70, '45th-algerian-division', 'French 45th (Algerian) Division, broken by the gas and fled to the canal'),
      unit('french', 'infantry', [2.834, 50.905], 800, 350, 70, '87th-territorial-division', 'French 87th Territorial Division, broken by the gas and fled to the canal'),
      unit('belgian', 'infantry', [2.836, 50.932], 1100, 350, 90, 'belgians-on-the-canal', 'The Belgian Army on the canal north of Steenstrate'),
      unit('german', 'infantry', [2.902, 50.893], 2400, 400, 170, '52nd-reserve-division', 'German 52nd Reserve Division of the XXVI Reserve Corps, dug in on the south slope of Pilkem ridge'),
      unit('german', 'infantry', [2.928, 50.904], 1300, 350, 170, '51st-reserve-division', 'German 51st Reserve Division of the XXVI Reserve Corps, through Langemark'),
      unit('german', 'infantry', [2.866, 50.906], 900, 350, 225, '46th-reserve-division', 'German 46th Reserve Division of the XXIII Reserve Corps, over the canal at Het Sas'),
      unit('german', 'infantry', [2.854, 50.924], 900, 350, 250, '45th-reserve-division', 'German 45th Reserve Division of the XXIII Reserve Corps, at the western exit of Steenstrate'),
    ],
    arrows: [
      arrow('german', [[2.905, 50.913], [2.904, 50.904], [2.902, 50.897]], 140, '52nd-reserve-division', 'The 52nd Reserve Division follows the gas and reaches Pilkem by 5.30 p.m.'),
      arrow('german', [[2.922, 50.918], [2.926, 50.912], [2.928, 50.908]], 120, '51st-reserve-division', 'The 51st Reserve Division goes through Langemark towards 6 p.m.'),
      arrow('french', [[2.905, 50.905], [2.878, 50.896], [2.856, 50.887]], 120, '45th-algerian-division', 'The Algerians flee south towards the canal and Ypres', 'dashed'),
      arrow('french', [[2.882, 50.914], [2.862, 50.912], [2.842, 50.907]], 120, '87th-territorial-division', 'The Territorials flee towards the canal', 'dashed'),
      arrow('british', [[2.83, 50.858], [2.865, 50.866], [2.896, 50.875], [2.904, 50.886]], 120, 'canadian-1st-brigade', 'The 1st Canadian Brigade comes up from Vlamertinge and attacks north on 23 April'),
    ],
    clashes: [{ at: [2.927, 50.8895], size: 250 }, { at: [2.941, 50.899], size: 250 }],
  },
  markers: {
    'second-ypres-gravenstafel-ypres': mark(PL.ypres, 'Ypres', 'The gap opens towards the town', 'british', 'map-pin'),
    'second-ypres-gravenstafel-langemark': mark(PL.langemark, 'Langemark', 'Gas released on either side', 'german', 'map-pin'),
    'second-ypres-gravenstafel-pilkem': mark([2.897, 50.899], 'Pilkem', 'Reached by 5.30 p.m.', 'german', 'map-pin'),
    'second-ypres-gravenstafel-het-sas': mark([2.872, 50.912], 'Het Sas', 'The Germans cross the canal', 'german', 'map-pin'),
    'second-ypres-gravenstafel-st-julien': mark([2.944, 50.889], 'Sint-Juliaan', 'Covered by the Canadians', 'british', 'map-pin'),
    'second-ypres-gravenstafel-turner': mark([2.963, 50.904], 'Turner', '3rd Canadian Brigade', 'british'),
    'second-ypres-gravenstafel-geddes': mark([2.919, 50.876], 'Geddes', 'Attacks north, 23 April', 'british'),
  },
});

// --- 2. St Julien and the withdrawal, 24 April – 4 May ---
const newLine = { side: 'british', style: 'trench', width: 40, id: 'line-of-4-may', name: 'The new British line of 4 May, three miles round Ypres',
  path: [[2.931, 50.826], [2.94, 50.836], [2.948, 50.846], [2.955, 50.856], [2.957, 50.865], [2.94, 50.874], [2.921, 50.879], [2.903, 50.88], [2.875, 50.882]] };
writePlan(page('022-second-ypres-st-julien', 'Second Ypres: St Julien and the withdrawal', '24 April – 6 May 1915', '1915-04-24',
  [['edmonds', 'ch. XI–XV'], ['vac'], ['wiki']]), {
  bbox,
  emblem: {
    water,
    works: [newLine],
    units: [wood, div27, div28, xvCorps,
      unit('german', 'infantry', [2.988, 50.906], 2400, 450, 210, 'xxvii-reserve-corps', 'German XXVII Reserve Corps, attacking the Canadian apex from the north-east'),
      unit('british', 'infantry', [2.985, 50.889], 1600, 350, 40, 'canadian-2nd-brigade', '2nd Canadian Brigade, holding the right of the old front near Gravenstafel'),
      unit('british', 'infantry', [2.959, 50.884], 1200, 350, 320, 'canadian-3rd-brigade', '3rd Canadian Brigade under Brigadier-General Turner, driven back from the apex'),
      unit('british', 'infantry', [2.933, 50.88], 800, 350, 0, '10th-brigade', 'British 10th Brigade under Brigadier-General Hull, attacking towards Sint-Juliaan on 25 April'),
      unit('british', 'infantry', [2.946, 50.873], 800, 350, 345, 'northumberland-brigade', 'Northumberland Brigade, attacking towards Sint-Juliaan on 26 April; it loses 42 officers and 1,912 other ranks'),
      unit('british', 'infantry', [2.887, 50.883], 1500, 350, 0, 'lahore-division', 'Lahore Division, attacking north between Sint-Juliaan and the canal on 26 April'),
      unit('british', 'infantry', [2.909, 50.876], 1300, 350, 350, '4th-division', 'British 4th Division, from Mouse Trap Farm to Turco Farm on the new line by 4 May'),
      unit('german', 'infantry', [2.935, 50.894], 1400, 350, 180, '51st-reserve-division', 'German 51st Reserve Division, in Sint-Juliaan'),
      unit('german', 'infantry', [2.9, 50.894], 2200, 400, 170, '52nd-reserve-division', 'German 52nd Reserve Division on Pilkem ridge'),
    ],
    arrows: [
      arrow('german', [[3.0, 50.912], [2.985, 50.902], [2.972, 50.894]], 150, 'xxvii-reserve-corps', 'The XXVII Reserve Corps follows the gas against the Canadian apex at 4 a.m. on 24 April'),
      arrow('british', [[2.931, 50.874], [2.933, 50.881], [2.936, 50.888]], 110, '10th-brigade', 'Hull’s 10th Brigade attacks Sint-Juliaan on 25 April and fails'),
      arrow('british', [[2.886, 50.876], [2.887, 50.884], [2.892, 50.89]], 110, 'lahore-division', 'The Lahore Division attacks north on 26 April and fails'),
      arrow('british', [[2.968, 50.84], [2.958, 50.843], [2.947, 50.842]], 120, '27th-division', 'The 27th Division falls back to the new line near Hooge, 1–3 May', 'dashed'),
      arrow('british', [[2.985, 50.876], [2.972, 50.87], [2.96, 50.866]], 120, '28th-division', 'The 28th Division falls back to Frezenberg ridge, 1–3 May', 'dashed'),
    ],
    clashes: [{ at: [2.938, 50.89], size: 250 }, { at: [2.972, 50.896], size: 250 }],
  },
  markers: {
    'second-ypres-st-julien-ypres': mark(PL.ypres, 'Ypres', 'The new line covers the town', 'british', 'map-pin'),
    'second-ypres-st-julien-plumer': mark([2.915, 50.857], 'Plumer', 'Takes the troops round Ypres, 27 April', 'british'),
    'second-ypres-st-julien-st-julien': mark([2.944, 50.896], 'Sint-Juliaan', 'Lost on 24 April', 'german', 'map-pin'),
    'second-ypres-st-julien-frezenberg': mark([2.951, 50.861], 'Frezenberg', 'The new line on its ridge', 'british', 'map-pin'),
    'second-ypres-st-julien-mouse-trap-farm': mark([2.92, 50.872], 'Mouse Trap Farm', 'The new line turns west', 'british', 'map-pin'),
    'second-ypres-st-julien-turner': mark([2.968, 50.88], 'Turner', 'Driven back from the apex', 'british'),
    'second-ypres-st-julien-hull': mark([2.926, 50.874], 'Hull', 'Attacks on 25 April', 'british'),
  },
});

// --- 3. Hill 60, 5 May, Frezenberg, 8–13 May, and Bellewaarde, 24–25 May ---
writePlan(page('023-second-ypres-frezenberg', 'Second Ypres: Frezenberg and Bellewaarde', '5–25 May 1915', '1915-05-05',
  [['edmonds', 'ch. XVI–XVIII'], ['wiki']]), {
  bbox,
  emblem: {
    water,
    works: [{ side: 'french', style: 'trench', width: 40, id: 'french-line-may', name: 'The French line from Turco Farm to the canal',
      path: [[2.899, 50.881], [2.887, 50.882], [2.875, 50.883]] }],
    units: [wood,
      unit('british', 'infantry', [2.941, 50.837], 2600, 400, 115, '27th-division', 'British 27th Division under Major-General T. D’O. Snow, from near Hill 60 through the woods to Hooge'),
      unit('british', 'infantry', [2.935, 50.862], 2600, 400, 50, '28th-division', 'British 28th Division under Major-General E. S. Bulfin, pushed back from Frezenberg ridge, 8–13 May'),
      unit('british', 'infantry', [2.908, 50.877], 1300, 350, 350, '4th-division', 'British 4th Division, from Wieltje to Mouse Trap Farm and on to Turco Farm'),
      unit('german', 'infantry', [2.963, 50.838], 2600, 400, 290, 'xv-corps', 'German XV Corps, from Zillebeke to Bellewaarde Lake'),
      unit('german', 'infantry', [2.959, 50.869], 2200, 400, 235, 'xxvii-reserve-corps', 'German XXVII Reserve Corps, on Frezenberg ridge'),
      unit('german', 'infantry', [2.944, 50.882], 1500, 350, 210, '51st-reserve-division', 'German 51st Reserve Division of the XXVI Reserve Corps, between Frezenberg and Mouse Trap Farm'),
      unit('german', 'infantry', [2.918, 50.89], 1200, 350, 180, '52nd-reserve-division', 'German 52nd Reserve Division of the XXVI Reserve Corps, facing Mouse Trap Farm'),
    ],
    arrows: [
      arrow('german', [[2.978, 50.876], [2.968, 50.872], [2.952, 50.866]], 150, 'xxvii-reserve-corps', 'The XXVII Reserve Corps takes Frezenberg ridge on 8 May'),
      arrow('british', [[2.952, 50.868], [2.945, 50.866], [2.94, 50.864]], 110, '28th-division', 'The 28th Division is pushed back a little over 1,000 yards by 13 May', 'dashed'),
      arrow('german', [[2.978, 50.842], [2.965, 50.847], [2.951, 50.846]], 150, 'xv-corps', 'The XV Corps attacks astride the Menin road and breaks in at Bellewaarde on 24 May'),
      arrow('german', [[2.918, 50.897], [2.919, 50.889], [2.921, 50.881]], 130, '52nd-reserve-division', 'The Germans break in at Mouse Trap Farm behind the gas on 24 May'),
    ],
    clashes: [{ at: [2.947, 50.867], size: 250 }, { at: [2.951, 50.846], size: 250 }, { at: [2.921, 50.8805], size: 220 }],
  },
  markers: {
    'second-ypres-frezenberg-hill-60': mark([2.9285, 50.8245], 'Hill 60', 'Retaken with gas, 5 May', 'german', 'map-pin'),
    'second-ypres-frezenberg-ypres': mark(PL.ypres, 'Ypres', 'Held, under fire from three sides', 'british', 'map-pin'),
    'second-ypres-frezenberg-frezenberg': mark([2.958, 50.861], 'Frezenberg', 'Ridge lost on 8 May', 'german', 'map-pin'),
    'second-ypres-frezenberg-hooge': mark([2.937, 50.849], 'Hooge', 'Gas front starts south of it', 'british', 'map-pin'),
    'second-ypres-frezenberg-bellewaarde': mark([2.962, 50.854], 'Bellewaarde', 'Broken into on 24 May', 'german', 'map-pin'),
    'second-ypres-frezenberg-mouse-trap-farm': mark([2.926, 50.875], 'Mouse Trap Farm', 'Lost on 24 May', 'german', 'map-pin'),
    'second-ypres-frezenberg-albrecht': mark([2.985, 50.862], 'Duke Albrecht', 'Masses most of three corps', 'german'),
  },
});

console.log('second-ypres-1915: bbox', JSON.stringify(bbox));
