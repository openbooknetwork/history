// Writes the two phase pages of the battles of Pilckem Ridge and Langemarck, 31 July and 16 August 1917: page.yaml,
// markers.yaml. Change them here and run it again: `node content/ww1-west-1917/.plans/pilckem-langemarck-1917.mjs`
// from the repo root.
//
// The plan is .plan/050-ypres-in-the-rain/battles/pilckem-langemarck-1917.yaml. Every place and move is sourced
// there, so no block stands on a reconstruction. The places are the villages, woods and streams the plan names, at
// their real sites; the front lines are those of the section's zones: the line before 31 July is the edge of
// german-nieuport-1917, the line after 31 July that of german-pilckem-1917 and the line after 16 August that of
// german-langemarck-1917. A block stands where the unit is at the end of its phase, and the arrows give the moves
// of the phase. The plan gives no division's frontage: every width is unknown and picked to read on the map, from
// the Fifth Army's front of about 7 miles for its nine attacking divisions; no text gives one.
// The water is the plan's ground file (OpenStreetMap): the Yser canal, the Yperlee, the Steenbeek, the Broombeek,
// the Hanebeek, the Lekkerboterbeek, the Bassevillebeek, the Zonnebeek and the Lys. The floods north of the canal
// and the Ypres–Comines canal are in no ground file and are not drawn.
//
// No frame: the field runs 25 km from Drie Grachten to the Lys, and the blocks are placed by their [lon, lat]
// directly. The Allies face east and north-east, the Germans west and south-west (facing in compass degrees).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/050-ypres-in-the-rain';
const GROUND = path.join(STORY, '.plan/050-ypres-in-the-rain/battles/pilckem-langemarck-1917-ground.geojson');

const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the water, from the ground file; the southern Steenbeek (near Messines) is another stream and is left out ---
const WATER = {
  'Ieperleekanaal': ['yser-canal', 'The Yser canal', 70],
  'Ieperlee': ['yperlee', 'The Yperlee', 30],
  'Steenbeek': ['steenbeek', 'The Steenbeek', 40],
  'Broenbeek': ['broombeek', 'The Broombeek', 30],
  'Hanebeek': ['hanebeek', 'The Hanebeek', 30],
  'Lekkerboterbeek': ['lekkerboterbeek', 'The Lekkerboterbeek', 25],
  'Bassevillebeek': ['bassevillebeek', 'The Bassevillebeek', 25],
  'Zonnebeek': ['zonnebeek', 'The Zonnebeek', 25],
  'La Lys': ['lys', 'The Lys', 60],
  'Leie - La Lys': ['lys', 'The Lys', 60],
  'Leiemeander': ['lys', 'The Lys', 40],
  'Bras mort de la Lys': ['lys', 'The Lys', 30],
};
const ground = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features;
const r4 = c => [+c[0].toFixed(5), +c[1].toFixed(5)];
// The ground file holds the Yser canal twice, as two equal features: each course is drawn once.
const seen = new Set();
const water = ground
  .filter(f => WATER[f.properties.name] && !(f.properties.name === 'Steenbeek' && f.geometry.coordinates[0][1] < 50.85))
  .filter(f => { const k = JSON.stringify(f.geometry.coordinates); return !seen.has(k) && seen.add(k); })
  .map(f => { const [id, name, width] = WATER[f.properties.name]; return { path: f.geometry.coordinates.map(r4), width, id, name }; });
const waterIn = (s, n) => water.filter(w => w.path.some(([, lat]) => lat > s && lat < n));

// --- places, at their real sites ---
const PL = {
  bixschoote: [2.866, 50.920], langemarck: [2.916, 50.913], stJulien: [2.937, 50.889],
  drieGrachten: [2.818, 50.952],
};

const SOURCES = {
  pilckem: 'Wikipedia, Battle of Pilckem Ridge',
  langemarck: 'Wikipedia, Battle of Langemarck (1917)',
  passchendaele: 'Wikipedia, Battle of Passchendaele',
  bean: 'C. E. W. Bean, The Official History of Australia in the War of 1914–1918, vol. IV, The A.I.F. in France: 1917 (1933), chapter XVII',
  charteris: 'John Charteris, Field Marshal Earl Haig (1929)',
  nam: 'National Army Museum, 1917: the year of stalemate',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1917/.plans/pilckem-langemarck-1917.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the ridge, 31 July: the left takes Pilckem ridge and the Steenbeek, the centre is thrown back from the
// green line, the plateau holds. Blocks at the evening of 31 July, on the line of german-pilckem-1917. ---
const P1 = 'pilckem-langemarck-the-ridge';
writePlan(page(`011-${P1}`, 'Pilckem Ridge: the first attack', '31 July – 2 August 1917', '1917-07-31',
  ['pilckem', 'passchendaele', 'bean', 'charteris']), {
  bbox: [2.81, 50.725, 3.04, 50.955],
  emblem: {
    water: waterIn(50.72, 50.96),
    units: [
      unit('french', 'infantry', [2.856, 50.933], 1300, 650, 10, 'fr-51st-div', 'French 51st Division, I Corps under Lacapelle: over the canal, it takes Bixschoote and holds it'),
      unit('french', 'infantry', [2.878, 50.927], 1300, 650, 40, 'fr-1st-div', 'French 1st Division, I Corps under Lacapelle: level with the 51st by 1:30 p.m., to Kortekeer Cabaret'),
      unit('british', 'infantry', [2.894, 50.917], 1100, 650, 50, 'guards-div', 'Guards Division, XIV Corps (Gough’s Fifth Army): over Pilckem ridge to the Steenbeek'),
      unit('british', 'infantry', [2.906, 50.906], 1100, 650, 50, '38th-div', '38th (Welsh) Division, XIV Corps (Gough): Pilckem ridge taken, on the Steenbeek opposite Langemarck'),
      unit('british', 'infantry', [2.919, 50.896], 1100, 650, 50, '51st-div', '51st (Highland) Division, XVIII Corps (Gough): dug in along the Steenbeek north of St Julien'),
      unit('british', 'infantry', [2.926, 50.884], 1000, 650, 60, '39th-div', '39th Division, XVIII Corps (Gough): St Julien taken, then lost in the afternoon'),
      unit('british', 'infantry', [2.935, 50.874], 1000, 650, 70, '55th-div', '55th Division, XIX Corps (Gough): back on the black line after reaching the green line'),
      unit('british', 'infantry', [2.942, 50.863], 900, 650, 75, '15th-div', '15th Division, XIX Corps (Gough): back on the black line north of the Ypres–Roulers railway'),
      unit('british', 'infantry', [2.952, 50.853], 900, 650, 85, '8th-div', '8th Division, II Corps (Gough): Westhoek taken, holding the crest'),
      unit('british', 'infantry', [2.953, 50.840], 800, 650, 95, '30th-div', '30th Division, II Corps (Gough): Stirling Castle taken, stopped short of Glencorse Wood'),
      unit('british', 'infantry', [2.961, 50.846], 650, 650, 90, '18th-div', 'A brigade of the 18th Division, II Corps (Gough), with the 30th: over the Menin road, short of Glencorse Wood'),
      unit('british', 'infantry', [2.946, 50.826], 1100, 650, 100, '24th-div', '24th Division, II Corps (Gough): east of Klein Zillebeke on its right, short of the first objective on its left'),
      unit('british', 'infantry', [2.948, 50.809], 1700, 650, 100, 'x-corps', 'X Corps, Plumer’s Second Army: Hollebeke and Klein Zillebeke taken and held'),
      unit('british', 'infantry', [2.963, 50.789], 1700, 650, 95, 'ix-corps', 'IX Corps, Plumer’s Second Army: about 500 yards past Oosttaverne, east of Messines'),
      unit('british', 'infantry', [2.961, 50.769], 1300, 650, 95, '3rd-aus-div', '3rd Australian Division, II Anzac Corps (Plumer): German posts near Gapaard taken'),
      unit('british', 'infantry', [2.953, 50.748], 1100, 650, 115, 'nz-div', 'New Zealand Division, II Anzac Corps (Plumer): La Basse-Ville taken, a counter-attack beaten off'),
      unit('german', 'infantry', [2.895, 50.940], 3200, 650, 215, 'de-front-north', 'German ground-holding divisions of the 4th Army under Sixt von Armin: their first and second positions lost, Steenstraat to St Julien'),
      unit('german', 'infantry', [2.953, 50.880], 1800, 650, 245, 'de-221st-50th-res', 'Regiments of the German 221st and 50th Reserve Divisions, Group Ypres (Sixt von Armin): St Julien retaken, stopped short of the black line'),
      unit('german', 'infantry', [2.978, 50.846], 2600, 700, 270, 'de-plateau', 'German divisions of Sixt von Armin holding the Gheluvelt plateau, with the 4th Army’s main strength behind it'),
      unit('german', 'infantry', [2.987, 50.786], 4600, 650, 275, 'de-front-south', 'German ground-holding divisions of Sixt von Armin from Klein Zillebeke to the Lys: La Basse-Ville, Hollebeke and Klein Zillebeke lost, Rifle Farm retaken'),
    ],
    arrows: [
      arrow('french', [[2.846, 50.913], [2.851, 50.922], [2.856, 50.929]], 160, 'fr-crossing', 'The French cross the canal and take Bixschoote at about 10:30 a.m.'),
      arrow('british', [[2.872, 50.894], [2.884, 50.903], [2.896, 50.911]], 160, 'xiv-corps-advance', 'XIV Corps takes Pilckem ridge and reaches the Steenbeek'),
      arrow('british', [[2.908, 50.879], [2.925, 50.884], [2.938, 50.892]], 140, 'xviii-corps-advance', 'The 39th Division takes St Julien and crosses the Steenbeek by 8 a.m.'),
      arrow('british', [[2.922, 50.866], [2.945, 50.872], [2.966, 50.879]], 160, 'xix-corps-advance', 'XIX Corps crosses Frezenberg ridge, the black line, to the green line'),
      arrow('german', [[3.015, 50.900], [2.990, 50.894], [2.962, 50.884]], 180, 'de-counter-attack', 'The German counter-attack from near Passchendaele, from 11 a.m., in the rain from 2 p.m.'),
      arrow('british', [[2.968, 50.883], [2.956, 50.873], [2.944, 50.870]], 120, 'xix-corps-back', 'The three foremost British brigades are driven back to the black line', 'dashed'),
      arrow('german', [[2.969, 50.850], [2.963, 50.853]], 110, 'de-plateau-counter-attack', 'The German counter-attack from Glencorse Wood towards Westhoek, driven back'),
    ],
    clashes: [{ at: [2.944, 50.879], size: 450 }, { at: [2.966, 50.849], size: 380 }, { at: [2.955, 50.808], size: 380 }],
  },
  markers: {
    [`${P1}-lacapelle`]: mark([2.842, 50.940], 'Lacapelle', 'French I Corps over the canal', 'french'),
    [`${P1}-gough`]: mark([2.910, 50.880], 'Gough', 'Fifth Army: the main attack', 'british'),
    [`${P1}-plumer`]: mark([2.925, 50.795], 'Plumer', 'Second Army on the right', 'british'),
    [`${P1}-sixt-von-armin`]: mark([3.002, 50.858], 'Sixt von Armin', 'German 4th Army', 'german'),
    [`${P1}-bixschoote`]: mark(PL.bixschoote, 'Bixschoote', 'Taken by the French', 'french', 'flag'),
    [`${P1}-langemarck`]: mark(PL.langemarck, 'Langemarck', 'German, beyond the Steenbeek', 'german', 'flag'),
    [`${P1}-st-julien`]: mark(PL.stJulien, 'St Julien', 'Taken, then lost again', 'german', 'flag'),
  },
});

// --- 2. Langemarck, 16 August: the north goes forward to the Broombeek, the centre and the plateau are thrown back
// to their start line. Blocks at the end of 16 August, on the line of german-langemarck-1917. ---
const P2 = 'pilckem-langemarck-langemarck';
writePlan(page(`012-${P2}`, 'Langemarck', '16–18 August 1917', '1917-08-16',
  ['langemarck', 'passchendaele', 'bean', 'charteris', 'nam']), {
  bbox: [2.80, 50.825, 3.02, 50.97],
  emblem: {
    water: waterIn(50.825, 50.97),
    units: [
      unit('french', 'infantry', [2.850, 50.952], 2800, 500, 15, 'fr-i-corps', 'French I Corps under Lacapelle: Drie Grachten taken, on the south bank of the Broombeek'),
      unit('british', 'infantry', [2.890, 50.921], 1100, 500, 30, '29th-div', '29th Division, XIV Corps (Gough’s Fifth Army): the Wilhelmstellung taken by 10 a.m., patrols to the Broombeek'),
      unit('british', 'infantry', [2.925, 50.923], 1100, 500, 45, '20th-div', '20th (Light) Division, XIV Corps (Gough): Langemarck taken, its final objective by 7:45 a.m.'),
      unit('british', 'infantry', [2.936, 50.900], 1000, 500, 65, 'xviii-corps', 'XVIII Corps (Gough): the north end of St Julien and ground south-east of Langemarck, short of the White House'),
      unit('british', 'infantry', [2.932, 50.880], 1000, 500, 70, '36th-div', '36th (Ulster) Division, XIX Corps (Gough): overrun at Fortuin, back on its start line'),
      unit('british', 'infantry', [2.941, 50.869], 1000, 500, 75, '16th-div', '16th (Irish) Division, XIX Corps (Gough): held at the farms, back on its start line'),
      unit('british', 'infantry', [2.952, 50.857], 1000, 500, 80, '8th-div', '8th Division, II Corps (Gough): driven back from the spur beyond the Hanebeek'),
      unit('british', 'infantry', [2.957, 50.846], 900, 500, 90, '56th-div', '56th Division, II Corps (Gough): Glencorse Wood taken and lost, back on its start line'),
      unit('british', 'infantry', [2.955, 50.837], 550, 400, 100, '18th-div', 'A brigade of the 18th Division, II Corps (Gough), at Stirling Castle: stopped before Inverness Copse'),
      unit('german', 'infantry', [2.905, 50.954], 3400, 500, 205, 'de-front-north', 'German ground-holding divisions of the 4th Army under Sixt von Armin: Langemarck and Drie Grachten lost'),
      unit('german', 'infantry', [2.958, 50.884], 1400, 500, 250, 'de-5th-bav-12th-res', 'The reserve regiment of the German 5th Bavarian Division and part of the 12th Reserve Division (Sixt von Armin), counter-attacking'),
      unit('german', 'infantry', [2.972, 50.864], 1200, 500, 260, 'de-3rd-res-54th', 'A regiment of the German 3rd Reserve Division and one of the 54th Division (Sixt von Armin), counter-attacking'),
      unit('german', 'infantry', [2.979, 50.849], 1100, 500, 270, 'de-34th-div', 'German 34th Division (Sixt von Armin), counter-attacking from Polygon Wood'),
    ],
    arrows: [
      arrow('french', [[2.840, 50.936], [2.843, 50.943], [2.846, 50.948]], 140, 'fr-i-corps-advance', 'The French wade the floods to Drie Grachten and reach the Broombeek'),
      arrow('british', [[2.881, 50.906], [2.884, 50.912], [2.888, 50.917]], 120, '29th-div-advance', 'The 29th Division takes the Wilhelmstellung'),
      arrow('british', [[2.903, 50.908], [2.914, 50.915], [2.923, 50.920]], 120, '20th-div-advance', 'The 20th Division crosses the Steenbeek and takes Langemarck'),
      arrow('german', [[2.968, 50.887], [2.955, 50.881], [2.942, 50.875]], 140, 'de-5th-bav-12th-res-attack', 'Counter-attack over the Zonnebeke–St Julien spur at about 9 a.m.'),
      arrow('german', [[2.982, 50.866], [2.970, 50.861], [2.959, 50.858]], 130, 'de-3rd-res-54th-attack', 'Counter-attack over Anzac Farm spur from 9:30 a.m.'),
      arrow('german', [[2.988, 50.853], [2.975, 50.849], [2.963, 50.847]], 130, 'de-34th-div-attack', 'Counter-attack at the edge of Polygon Wood'),
      arrow('british', [[2.975, 50.854], [2.966, 50.850], [2.961, 50.848]], 100, '56th-div-back', 'The 56th Division is driven back from the edge of Polygon Wood', 'dashed'),
    ],
    clashes: [{ at: [2.943, 50.877], size: 380 }, { at: [2.961, 50.860], size: 340 }, { at: [2.966, 50.846], size: 340 }],
  },
  markers: {
    [`${P2}-lacapelle`]: mark([2.836, 50.933], 'Lacapelle', 'French I Corps', 'french'),
    [`${P2}-gough`]: mark([2.912, 50.885], 'Gough', 'Fifth Army', 'british'),
    [`${P2}-sixt-von-armin`]: mark([2.996, 50.872], 'Sixt von Armin', 'German 4th Army', 'german'),
    [`${P2}-drie-grachten`]: mark(PL.drieGrachten, 'Drie Grachten', 'Bridgehead taken by the French', 'french', 'flag'),
    [`${P2}-langemarck`]: mark(PL.langemarck, 'Langemarck', 'Taken by the 20th Division', 'british', 'flag'),
    [`${P2}-st-julien`]: mark(PL.stJulien, 'St Julien', 'Taken by XVIII Corps', 'british', 'flag'),
  },
});

console.log('pilckem-langemarck-1917: 2 phase pages,', water.length, 'waters');
