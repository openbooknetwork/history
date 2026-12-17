// Writes the three phase pages of First Ypres, 1914: page.yaml and markers.yaml. Change them here and run it again:
// `node content/ww1-west-1914-1915/.plans/first-ypres-1914.mjs` from the repo root.
//
// The plan is .plan/060-flanders/battles/first-ypres-1914.yaml: it gives each unit its place and each move its claim.
// The places are longitude and latitude, set against the villages of zones.mjs (T) and the zone edge of each page.
// The canals and the Douve are read from the plan's ground file; the Kortebeek is in no file and is left off.
// The blocks stand as on the evening of 24 October, in the night of 31 October and in the evening of 11 November.
//
// Reconstructions: the line of the British 7th Division in the night of 31 October, the 2nd Division's place on the
// last two pages, and the course of the Menin Road, drawn straight between Ypres, Hooge, Veldhoek and Geluveld.
// The widths and depths of the blocks are unknown. They fill the sector the plan gives, and no text gives them.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const SECTION = 'pages/060-flanders';
const writePlan = planWriter(STORY);

const ground = JSON.parse(fs.readFileSync(
  path.join(STORY, '.plan/060-flanders/battles/first-ypres-1914-ground.geojson'), 'utf8')).features;
const metres = ([x1, y1], [x2, y2]) => Math.hypot((x2 - x1) * 70300, (y2 - y1) * 111200);
// Points closer together than `gap` metres are dropped: the engine's band round such a bend crosses itself, and the
// browser then fills the whole bend with water.
const thin = (pts, gap) => pts.reduce((kept, p, i) => {
  if (!i || metres(kept.at(-1), p) >= gap) return [...kept, p];
  return i === pts.length - 1 ? [...kept.slice(0, -1), p] : kept;
}, []);
const course = (name, gap = 350) =>
  thin(ground.find(f => f.properties.name === name && f.geometry.type === 'LineString').geometry.coordinates, gap);

const unit = (side, type, at, width, depth, facing, id, name) =>
  ({ side, type, at, width, depth, facing, ...(id ? { id, name } : {}) });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, icon, color, label, note, rank) => ({ lnglat, icon, color, label, note, ...(rank ? { rank } : {}) });
const GB = 'britain', FR = 'france', DE = 'germany';

const yserCanal = { path: course('Ieperleekanaal'), width: 70, id: 'yser-canal', name: 'The canal from Ypres to the Yser' };
const cominesCanal = { path: course('Kanaal Ieper-Komen'), width: 60, id: 'comines-canal', name: 'The Ypres–Comines canal' };
const douve = { path: thin([...course('Douvebeek', 0), ...course('Douve', 0).slice(1)], 300), width: 35, id: 'douve', name: 'The Douve' };
const meninRoad = { side: 'neutral', width: 30, id: 'menin-road', name: 'The Menin Road, from Ypres to Menen',
  path: [[2.8890, 50.8515], [2.9110, 50.8497], [2.9430, 50.8462], [2.9615, 50.8437], [2.9750, 50.8403],
    [2.9944, 50.8345], [3.0100, 50.8280], [3.0400, 50.8180]] };

const EDMONDS = 'J. E. Edmonds, Military Operations, France and Belgium, 1914, vol. II, 1925';
const SCHWINK = 'O. Schwink, Ypres 1914: An Official Account Published by Order of the German General Staff, tr. 1919';
const FRENCH = 'Sir John French, 1914, 1919';
const q = s => JSON.stringify(s);
function page(dir, title, date, when, zones, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(/^sources:\n((?:  - .*\n)+)/m);
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1914-1915/.plans/first-ypres-1914.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, `zones: [${zones.join(', ')}]`, 'routes: []', 'sources:',
    kept ? kept[1].trimEnd() : sources.map(s => `  - ${q(s)}`).join('\n'), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. Langemarck, 21 to 24 October: the new corps run into Haig's, and the line holds ---
const L = 'first-ypres-langemarck';
writePlan(page(`030-${L}`, 'First Ypres: Langemarck', '21–24 October 1914', '1914-10-21',
  ['germany-langemarck-1914', 'france-yser-1914', 'belgium-langemarck-1914'],
  [EDMONDS, SCHWINK, FRENCH, 'L. Grawe, "Langemarck Myth", 1914-1918-online']), {
  bbox: [2.80, 50.82, 3.06, 50.955],
  emblem: {
    water: [yserCanal, cominesCanal],
    works: [meninRoad],
    units: [
      unit(FR, 'cavalry', [2.8345, 50.9105], 1500, 400, 65, 'de-mitry-cavalry', 'French cavalry under de Mitry, west of the canal'),
      unit(GB, 'infantry', [2.8960, 50.9175], 2400, 400, 22, 'british-1st-division', 'British 1st Division under Lomax, from Langemark along the road to Bikschote'),
      unit(FR, 'infantry', [2.9600, 50.8960], 4400, 450, 42, 'french-ix-corps', 'French IX Corps, in the line from the evening of 23 October'),
      unit(GB, 'infantry', [2.9945, 50.8630], 1400, 400, 85, 'british-2nd-division', 'British 2nd Division, between Zonnebeke and Polygon Wood'),
      unit(GB, 'infantry', [3.0010, 50.8370], 1700, 400, 95, 'british-7th-division', 'British 7th Division, from Reutel to before Geluveld'),
      unit(DE, 'infantry', [2.8830, 50.9400], 3000, 500, 188, 'xxiii-reserve-corps', 'German XXIII Reserve Corps'),
      unit(DE, 'infantry', [2.9580, 50.9215], 3400, 500, 222, 'xxvi-reserve-corps', 'German XXVI Reserve Corps'),
      unit(DE, 'infantry', [3.0290, 50.8550], 2800, 500, 265, 'xxvii-reserve-corps', 'German XXVII Reserve Corps, between Zonnebeke and Beselare'),
    ],
    arrows: [
      arrow(FR, [[2.8720, 50.9235], [2.8580, 50.9205], [2.8410, 50.9165]], 200, 'de-mitry-withdrawal', 'The French cavalry goes back over the canal, 21 October', 'dashed'),
      arrow(FR, [[2.9050, 50.8600], [2.9280, 50.8730], [2.9510, 50.8890]], 220, 'french-ix-corps-march', 'The French IX Corps comes up through Ypres, from 23 October'),
      arrow(DE, [[2.8820, 50.9365], [2.8800, 50.9315], [2.8785, 50.9262]], 220, 'xxiii-reserve-corps-attack', 'The XXIII Reserve Corps takes the Kortekeer inn, 22 October, and loses it the next day'),
      arrow(DE, [[2.9420, 50.9250], [2.9330, 50.9215], [2.9245, 50.9170]], 220, 'xxvi-reserve-corps-attack', 'The XXVI Reserve Corps attacks Langemark, 22 and 23 October'),
      arrow(DE, [[3.0240, 50.8510], [3.0090, 50.8497], [2.9930, 50.8500]], 220, 'xxvii-reserve-corps-attack', 'The XXVII Reserve Corps breaks into Polygon Wood, 24 October, and is driven out'),
    ],
    clashes: [{ at: [2.9232, 50.9162], size: 320 }],
  },
  markers: {
    langemarck: mark([2.9184, 50.9120], 'shield', GB, 'Langemark', 'The village holds, 21–24 October 1914', 3),
    bixschoote: mark([2.8625, 50.9281], 'map-pin', FR, 'Bikschote', 'Fighting for the inn east of it, 22–23 October 1914'),
    zonnebeke: mark([2.9860, 50.8732], 'map-pin', GB, 'Zonnebeke', 'British and French lines meet here, 24 October 1914', 1),
    [`${L}-polygon-wood`]: mark([2.9800, 50.8510], 'trees', GB, 'Polygon Wood', 'Lost and cleared again, 24 October 1914', 2),
    [`${L}-lomax`]: mark([2.8930, 50.9085], 'user', GB, 'Lomax', 'Leads the British 1st Division', 1),
    [`${L}-haig`]: mark([2.9480, 50.8600], 'user', GB, 'Sir Douglas Haig', 'Leads the British I Corps', 1),
    [`${L}-de-mitry`]: mark([2.8200, 50.9130], 'user', FR, 'Antoine de Mitry', 'Leads the French cavalry', 1),
  },
});

// --- 2. Gheluvelt, 29 to 31 October: Fabeck's group breaks the line at Geluveld, and it is closed again ---
const G = 'first-ypres-gheluvelt';
writePlan(page(`040-${G}`, 'First Ypres: Gheluvelt', '29–31 October 1914', '1914-10-29',
  ['germany-gheluvelt-1914', 'france-yser-1914', 'belgium-gheluvelt-1914'], [EDMONDS, SCHWINK, FRENCH]), {
  bbox: [2.862, 50.748, 3.04, 50.868],
  emblem: {
    water: [cominesCanal, douve],
    works: [meninRoad],
    units: [
      unit(GB, 'infantry', [2.9950, 50.8560], 1300, 340, 92, 'british-2nd-division', 'British 2nd Division, west of Reutel'),
      unit(GB, 'infantry', [2.9833, 50.8447], 360, 330, 105, 'south-wales-borderers', 'South Wales Borderers, back from the château of Geluveld after dark'),
      unit(GB, 'infantry', [2.9812, 50.8402], 360, 330, 105, 'worcestershire-2nd', '2nd Worcestershire: 7 officers and 350 men charged to the château'),
      unit(GB, 'infantry', [2.9780, 50.8345], 560, 340, 110, 'british-1st-division', 'British 1st Division at the Menin Road, after the loss of Geluveld'),
      unit(GB, 'infantry', [2.9630, 50.8275], 1300, 340, 142, 'british-7th-division', 'British 7th Division, fallen back after the loss of Zandvoorde'),
      unit(GB, 'cavalry', [2.9055, 50.7790], 1900, 340, 92, 'british-cavalry-corps', 'British Cavalry Corps, fighting on foot, from Wijtschate to Mesen'),
      unit(DE, 'infantry', [3.0140, 50.8440], 1800, 380, 262, 'xxvii-reserve-corps', 'German XXVII Reserve Corps'),
      unit(DE, 'infantry', [2.9890, 50.8215], 2000, 380, 318, 'xv-corps', 'German XV Corps, going on from Zandvoorde against Geluveld'),
      unit(DE, 'infantry', [2.9365, 50.7965], 1500, 380, 292, 'ii-bavarian-corps', 'II Bavarian Corps'),
      unit(DE, 'infantry', [2.9245, 50.7820], 900, 340, 280, 'bavarian-reserve-division-6th', '6th Bavarian Reserve Division, in the line on 31 October'),
      unit(DE, 'infantry', [2.9290, 50.7660], 1500, 380, 270, 'division-26th', 'German 26th (Württemberg) Division'),
    ],
    arrows: [
      arrow(DE, [[3.0230, 50.8310], [3.0110, 50.8285], [2.9988, 50.8333]], 190, 'xxvii-reserve-corps-attack', 'The XXVII Reserve Corps takes the crossroads, 29 October, and attacks Geluveld, 31 October'),
      arrow(DE, [[3.0000, 50.8020], [2.9910, 50.8070], [2.9822, 50.8122]], 190, 'xv-corps-attack', 'The XV Corps takes Zandvoorde, 30 October'),
      arrow(DE, [[2.9640, 50.7985], [2.9530, 50.8045], [2.9395, 50.8062]], 190, 'ii-bavarian-corps-attack', 'The II Bavarian Corps takes Hollebeke, 30 October'),
      arrow(DE, [[2.9250, 50.7650], [2.9130, 50.7645], [2.9030, 50.7643]], 190, 'division-26th-attack', 'The 26th Division attacks Mesen, 30 and 31 October'),
      arrow(GB, [[2.9840, 50.8480], [2.9895, 50.8445], [2.9925, 50.8385]], 150, 'worcestershire-charge', 'The 2nd Worcestershire charges to the château of Geluveld, 31 October'),
    ],
    clashes: [{ at: [2.9930, 50.8380], size: 220 }, { at: [2.9020, 50.7643], size: 260 }],
  },
  markers: {
    gheluvelt: mark([2.9944, 50.8345], 'flag', DE, 'Geluveld', 'Lost by the British, 31 October 1914', 3),
    messines: mark([2.8970, 50.7635], 'shield', GB, 'Mesen', 'Still British on the night of 31 October 1914', 2),
    wytschaete: mark([2.8826, 50.7857], 'shield', GB, 'Wijtschate', 'Attacks thrown back, 30 October 1914', 2),
    'polygon-wood': mark([2.9830, 50.8530], 'trees', GB, 'Polygon Wood', 'The counter-attack starts here, 31 October 1914', 2),
    [`${G}-fabeck`]: mark([2.9720, 50.7890], 'user', DE, 'Max von Fabeck', 'Leads the new army group', 2),
    [`${G}-fitzclarence`]: mark([2.9690, 50.8420], 'user', GB, 'FitzClarence', 'Sends in the Worcestershire, 31 October 1914', 1),
    [`${G}-lomax`]: mark([2.9424, 50.8455], 'skull', GB, 'Lomax', 'Mortally wounded at Hooge, 31 October 1914', 1),
  },
});

// --- 3. Nonne Bosschen, 11 November: the Guard breaks in north of the Menin Road and is thrown out again ---
const N = 'first-ypres-nonne-bosschen';
writePlan(page(`050-${N}`, 'First Ypres: Nonne Bosschen', '11 November 1914', '1914-11-11',
  ['germany-winter-1914', 'france-winter-1914', 'belgium-winter-1914'], [EDMONDS, SCHWINK, FRENCH]), {
  bbox: [2.908, 50.795, 3.014, 50.862],
  emblem: {
    water: [cominesCanal],
    works: [meninRoad],
    units: [
      unit(FR, 'infantry', [2.9300, 50.8255], 1000, 220, 155, 'french-at-the-canal', 'French troops, north of the canal'),
      unit(GB, 'infantry', [2.9480, 50.8310], 1200, 220, 148),   // the mixed force of I Corps: no name of its own
      unit(GB, 'infantry', [2.9660, 50.8375], 1100, 220, 125, 'british-ii-corps-part', 'Part of the British II Corps, at the Menin Road'),
      unit(GB, 'infantry', [2.9755, 50.8433], 420, 180, 115, 'guards-brigade-1st', 'British 1st (Guards) Brigade under FitzClarence, about 300 men left in the evening'),
      unit(GB, 'infantry', [2.9725, 50.8473], 380, 180, 150, 'oxfordshire-light-infantry', 'Oxfordshire Light Infantry, south of the wood after its charge'),
      unit(GB, 'infantry', [2.9895, 50.8478], 950, 200, 172, 'british-2nd-division', 'British 2nd Division, along the south edge of Polygon Wood'),
      unit(GB, 'artillery', [2.9600, 50.8530], 800, 220, 120, 'british-guns', 'British guns, from near Hooge to behind Polygon Wood'),
      unit(DE, 'infantry', [3.0020, 50.8415], 800, 260, 335, 'reserve-division-54th', 'German 54th Reserve Division'),
      unit(DE, 'infantry', [2.9885, 50.8395], 800, 260, 300, 'guard-division', 'Guard Division under Winckler'),
      unit(DE, 'infantry', [2.9800, 50.8315], 900, 260, 305, 'german-4th-division', 'German 4th Division, in Plettenberg’s corps'),
      unit(DE, 'infantry', [2.9610, 50.8200], 1900, 280, 330, 'xv-corps', 'German XV Corps, between the canal and the Menin Road'),
      unit(DE, 'infantry', [2.9270, 50.8020], 1500, 300, 310, 'fabeck-group', 'Fabeck’s divisions, south of the canal'),
    ],
    arrows: [
      arrow(DE, [[2.9855, 50.8420], [2.9803, 50.8458], [2.9752, 50.8498]], 150, 'guard-division-attack', 'The Guard breaks in as far as the wood of Nonne Bosschen, morning'),
      arrow(DE, [[2.9770, 50.8330], [2.9725, 50.8352]], 110, 'german-4th-division-attack', 'The 4th Division attacks at the Menin Road and is stopped'),
      arrow(DE, [[2.9580, 50.8230], [2.9535, 50.8280]], 110, 'xv-corps-attack', 'The XV Corps attacks north of the canal'),
      arrow(DE, [[2.9998, 50.8432], [2.9962, 50.8453]], 100, 'reserve-division-54th-attack', 'The 54th Reserve Division attacks Polygon Wood and does not get in'),
      arrow(GB, [[2.9655, 50.8560], [2.9690, 50.8525], [2.9718, 50.8486]], 120, 'oxfordshire-charge', 'The Oxfordshire Light Infantry charges through the wood, afternoon'),
    ],
    clashes: [{ at: [2.9712, 50.8358], size: 170 }, { at: [2.9950, 50.8460], size: 150 }],
  },
  markers: {
    'nonne-bosschen': mark([2.9745, 50.8520], 'trees', GB, 'Nonne Bosschen', 'The Guard is driven out, 11 November 1914', 3),
    [`${N}-polygon-wood`]: mark([2.9950, 50.8535], 'trees', GB, 'Polygon Wood', 'Holds, 11 November 1914', 1),
    [`${N}-fitzclarence`]: mark([2.9630, 50.8450], 'skull', GB, 'FitzClarence', 'Shot dead, night of 11 to 12 November 1914', 2),
    [`${N}-winckler`]: mark([2.9985, 50.8370], 'user', DE, 'Winckler', 'Leads the Guard Division', 1),
    [`${N}-plettenberg`]: mark([2.9905, 50.8300], 'user', DE, 'Karl von Plettenberg', 'Leads the corps at the Menin Road', 1),
    [`${N}-linsingen`]: mark([2.9720, 50.8130], 'user', DE, 'Alexander von Linsingen', 'Leads the group north of the canal', 1),
    [`${N}-fabeck`]: mark([2.9390, 50.7990], 'user', DE, 'Max von Fabeck', 'Leads the group south of the canal', 1),
  },
});
