// Writes the two phase pages of the September offensive on the Somme, 15–27 September 1916: page.yaml and
// markers.yaml. Change them here and run it again: `node content/ww1-verdun-and-the-somme/.plans/somme-september-1916.mjs`
// from the repo root.
//
// The plan is .plan/050-the-summer/battles/somme-september-1916.yaml. The field is the rear slope of the Thiepval
// (Bazentin) Ridge, from Thiepval in the west to Combles in the east. No river or lake carries a line on it (the
// plan's ground), so it has no water. The villages stand at their real places; the lines between them are the
// plan's. Reconstructions, which no text speaks of: the French Sixth Army's place south of Combles on 15 September;
// XIV Corps' small gain from Ginchy towards Morval and Lesbœufs; the 14th Division's place on the 41st's right; the
// Fourth Army's line of 25 September before Morval, Lesbœufs and Gueudecourt; XV Corps before Gueudecourt and its
// taking of it. No source gives a unit's width: each is chosen to read on the map and no text gives one.
//
// Frame: origin at Flers, u due north, w due east, so P(north, east) in metres. On 15 September the Allies face
// north-east (30) and the Germans south-west (210); on 25 September the Fourth Army faces 45, and the Reserve Army,
// which attacks north on the 26th, faces 0.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/050-the-summer';

const FLERS = [2.8226, 50.0493];
const f = frame(FLERS, 0), P = f.p;
// Each page has its own box, so that the phone shows its units as large as it can.
const bbox1 = f.box([[-6000, -7200], [3800, 5200]], 0);
const bbox2 = f.box([[-6900, -11000], [3200, 7400]], 0);

// The villages, in metres north and east of Flers, from their real places.
const V = {
  flers: [0, 0], courcelette: [1045, -5355], highWood: [-1045, -2681], delvilleWood: [-2702, -901],
  ginchy: [-2836, 658], combles: [-4381, 3024], martinpuich: [-634, -4190], thiepval: [589, -9781],
  morval: [-1835, 3546], lesboeufs: [-845, 2731], gueudecourt: [1001, 1502],
};

const unit = (side, type, [n, e], width, depth, facing, id, name, extra = {}) =>
  ({ side, type, at: P(n, e), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) =>
  ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = ([n, e], label, note, color, icon = 'user') => ({ lnglat: P(n, e), icon, color, label, note });

const SOURCES = {
  flers: 'Battle of Flers–Courcelette, Wikipedia: https://en.wikipedia.org/wiki/Battle_of_Flers%E2%80%93Courcelette',
  morval: 'Battle of Morval, Wikipedia: https://en.wikipedia.org/wiki/Battle_of_Morval',
  thiepval: 'Battle of Thiepval Ridge, Wikipedia: https://en.wikipedia.org/wiki/Battle_of_Thiepval_Ridge',
  philpott: 'William Philpott, Somme, Battles of, 1914-1918-online: https://encyclopedia.1914-1918-online.net/article/somme-battles-of/',
  kennedy: 'Michael David Kennedy, Tanks and Tank Warfare, 1914-1918-online: https://encyclopedia.1914-1918-online.net/article/tanks-and-tank-warfare/',
  warfare: 'Warfare 1914-1918, 1914-1918-online: https://encyclopedia.1914-1918-online.net/article/warfare-1914-1918-1-1/',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-verdun-and-the-somme/.plans/somme-september-1916.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. Flers and Courcelette, 15 September: the Fourth Army crosses the ridge with the first tanks ---
const A1 = 30, G1 = 210;
writePlan(page('031-the-september-offensive-flers', 'The September Offensive: Flers and Courcelette',
  '15–22 September 1916', '1916-09-15', ['flers', 'kennedy', 'philpott', 'warfare']), {
  bbox: bbox1,
  emblem: {
    units: [
      unit('france', 'infantry', [-5200, 3900], 1800, 450, A1, 'sixth-army', 'French Sixth Army under Émile Fayolle, south of Combles'),
      unit('britain', 'infantry', [-2800, 1900], 2200, 450, A1, 'xiv-corps', 'XIV Corps under the Earl of Cavan: the 56th, 6th and Guards Divisions'),
      unit('britain', 'infantry', [-700, 1800], 800, 450, A1, '14th-division', '14th Division, XV Corps under John Du Cane'),
      unit('britain', 'armour', [100, 1400], 400, 400, A1, 'tanks', 'The tanks: 49, of which 31 cross the German lines by one count; D16 drives into Flers'),
      unit('britain', 'infantry', [1100, 600], 850, 450, A1, '41st-division', '41st Division, XV Corps under John Du Cane: takes Flers'),
      unit('britain', 'infantry', [-300, -1300], 900, 450, A1, 'new-zealand-division', 'New Zealand Division under Andrew Russell, XV Corps: takes the Switch Line'),
      unit('britain', 'infantry', [-300, -2700], 850, 450, A1, '47th-division', '47th Division, III Corps: takes High Wood'),
      unit('britain', 'infantry', [700, -4500], 1300, 450, A1, 'iii-corps', 'III Corps under William Pulteney: the 50th and 15th Divisions take Martinpuich'),
      unit('britain', 'infantry', [2300, -5300], 950, 450, A1, '2nd-canadian-division', '2nd Canadian Division under Richard Turner, Canadian Corps: takes Courcelette'),
      unit('germany', 'infantry', [2200, 1500], 1400, 450, G1, '4th-bavarian-division', 'German 4th Bavarian Division: overrun opposite Delville Wood, loses Flers'),
      unit('germany', 'infantry', [1500, -3300], 1600, 450, G1, '3rd-bavarian-division', 'German 3rd Bavarian Division: loses High Wood and Martinpuich'),
      unit('germany', 'infantry', [3150, -4950], 1200, 450, G1, '45th-reserve-division', 'German 45th Reserve Division, Reserve Infantry Regiments 211 and 210: loses Courcelette'),
    ],
    arrows: [
      arrow('britain', [[-3600, 1100], [-3250, 1500], [-3000, 1850]], 120, 'xiv-corps', 'XIV Corps attacks from Ginchy towards Morval and Lesbœufs'),
      arrow('britain', [[-2300, -650], [-1250, -350], [300, 150]], 120, 'tanks', 'Tank D16 drives into Flers ahead of the 122nd Brigade'),
      arrow('britain', [[-2300, -1700], [-1600, -1550], [-550, -1350]], 120, 'new-zealand-division', 'The New Zealanders attack between Delville Wood and High Wood'),
      arrow('britain', [[-2000, -4500], [-1300, -4400], [450, -4450]], 120, 'iii-corps', 'III Corps attacks Martinpuich'),
      arrow('britain', [[-200, -5800], [500, -5600], [2050, -5350]], 120, '2nd-canadian-division', 'The Canadians attack up the Albert–Bapaume road into Courcelette'),
    ],
    clashes: [{ at: P(2750, -5150), size: 260 }, { at: P(-2350, 2200), size: 260 }],
  },
  markers: {
    'the-september-offensive-flers-flers': mark(V.flers, 'Flers', 'Taken by the 41st Division', 'britain', 'flag'),
    'the-september-offensive-flers-courcelette': mark(V.courcelette, 'Courcelette', 'Taken by the Canadians', 'britain', 'flag'),
    'the-september-offensive-flers-martinpuich': mark(V.martinpuich, 'Martinpuich', 'Taken by III Corps', 'britain', 'flag'),
    'the-september-offensive-flers-du-cane': mark([-1400, -300], 'Du Cane', 'XV Corps', 'britain'),
    'the-september-offensive-flers-russell': mark([-2100, -1700], 'Russell', 'New Zealand Division', 'britain'),
    'the-september-offensive-flers-turner': mark([-300, -6600], 'Turner', '2nd Canadian Division', 'britain'),
  },
});

// --- 2. Morval and Thiepval, 25–27 September: Morval, Lesbœufs, Gueudecourt and Combles; then Thiepval ---
const A2 = 45, G2 = 225, R = 0, RG = 180;
writePlan(page('032-the-september-offensive-thiepval', 'The September Offensive: Morval and Thiepval',
  '25–28 September 1916', '1916-09-25', ['morval', 'thiepval', 'philpott', 'flers', 'warfare']), {
  bbox: bbox2,
  emblem: {
    units: [
      unit('france', 'infantry', [-6100, 4700], 700, 420, 315, 'french-2nd-division', 'French 2nd Division: enters Combles from the south-east'),
      unit('britain', 'infantry', [-3200, 1700], 700, 420, 135, '56th-division', 'British 56th Division, XIV Corps: closes on Combles from the north-west'),
      unit('germany', 'infantry', [-3500, 4800], 550, 420, G2, 'german-combles-garrison', 'The German garrison of Combles: part of it is caught'),
      unit('britain', 'infantry', [-2300, 5300], 650, 450, A2, '5th-division', '5th Division, XIV Corps: takes Morval'),
      unit('britain', 'infantry', [300, 3900], 650, 450, A2, '6th-division', '6th Division, XIV Corps: takes Lesbœufs with the Guards'),
      unit('britain', 'infantry', [600, 2100], 650, 450, A2, 'guards-division', 'Guards Division, XIV Corps: takes Lesbœufs with the 6th'),
      unit('britain', 'infantry', [2100, 900], 900, 450, A2, 'xv-corps', 'XV Corps under John Du Cane: before Gueudecourt, taken on 26 September'),
      unit('germany', 'infantry', [1200, 5300], 1600, 450, G2, 'german-1st-army-east', 'German 1st Army: loses Morval, Lesbœufs and Gueudecourt'),
      unit('britain', 'infantry', [1600, -5900], 2000, 450, R, 'canadian-corps', 'Canadian Corps under Julian Byng: the 2nd and 1st Canadian Divisions'),
      unit('britain', 'infantry', [1400, -9300], 2400, 450, R, 'ii-corps', 'II Corps: the 11th and 18th Divisions take Thiepval'),
      unit('germany', 'infantry', [2550, -6000], 2400, 450, RG, 'german-7th-8th-divisions', 'German 7th and 8th Divisions, north of Courcelette'),
      unit('germany', 'infantry', [2300, -9500], 2200, 450, RG, '26th-reserve-division', 'German 26th Reserve Division; Württemberg Infantry Regiment 180 loses Thiepval'),
    ],
    arrows: [
      arrow('britain', [[-2700, 3100], [-2000, 3800], [-2250, 4950]], 120, '5th-division', 'The 5th Division takes Morval'),
      arrow('britain', [[-1500, 1800], [-700, 2500], [100, 3200]], 120, 'guards-division', 'The 6th and Guards Divisions take Lesbœufs'),
      arrow('france', [[-5850, 4450], [-5100, 3700], [-4550, 3150]], 110, 'french-2nd-division', 'French patrols get into Combles overnight'),
      arrow('germany', [[-4200, 3250], [-3900, 4000], [-3600, 4600]], 110, 'german-combles-garrison', 'The garrison leaves Combles', 'dashed'),
      arrow('britain', [[-150, -9500], [500, -9500], [1200, -9400]], 120, 'ii-corps', 'II Corps attacks north into Thiepval, 26 September'),
      arrow('germany', [[1100, -9900], [1600, -9850], [2100, -9700]], 100, '26th-reserve-division', 'The Germans lose Thiepval; its last corner falls on 27 September', 'dashed'),
    ],
    clashes: [{ at: P(1850, -9400), size: 260 }, { at: P(2100, -5950), size: 260 }],
  },
  markers: {
    'the-september-offensive-thiepval-combles': mark(V.combles, 'Combles', 'Taken by the French and British', 'france', 'flag'),
    'the-september-offensive-thiepval-morval': mark(V.morval, 'Morval', 'Taken by the 5th Division', 'britain', 'flag'),
    'the-september-offensive-thiepval-lesboeufs': mark(V.lesboeufs, 'Lesbœufs', 'Taken by the 6th and Guards', 'britain', 'flag'),
    'the-september-offensive-thiepval-thiepval': mark(V.thiepval, 'Thiepval', 'Taken by II Corps', 'britain', 'flag'),
    'the-september-offensive-thiepval-cavan': mark([-1500, 0], 'Cavan', 'XIV Corps', 'britain'),
    'the-september-offensive-thiepval-byng': mark([800, -6800], 'Byng', 'Canadian Corps', 'britain'),
  },
});

console.log('somme-september-1916: bbox', JSON.stringify(bbox1), JSON.stringify(bbox2));
