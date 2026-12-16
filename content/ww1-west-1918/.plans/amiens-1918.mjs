// Writes the two phase pages of the battle of Amiens, 8-12 August 1918: page.yaml and markers.yaml. Change them here
// and run it again: `node content/ww1-west-1918/.plans/amiens-1918.mjs` from the repo root.
//
// The plan is .plan/050-amiens/battles/amiens-1918.yaml. The plan places each corps by its order from north to south
// and by the day's gain (050.11, 050.13, 050.15, 050.19-050.23); it gives no coordinates, so every block's exact
// place is laid out here from those: the start line east of Villers-Bretonneux, the first day's line about 12 km
// east of it, and the new line of 12 August before Péronne. The US 33rd Division behind III Corps on 8 August is a
// reconstruction (the plan marks it so); no text speaks of its place that day. Every width is unknown and chosen to
// read on the map; no text gives one. The Somme is drawn from the ground file (Natural Earth); the Avre is an
// estimate through the villages on its banks, Camon, Boves, Thennes, Moreuil, Braches, Pierrepont, Davenescourt
// and Roye, as the plan's ground says.
//
// Frame: origin at [2.55, 49.82], between Villers-Bretonneux and Moreuil; u due north, w due east. The allies face
// east (face 90), the Germans west (face 270). Both phases share one bbox, from Amiens to Péronne and Noyon.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/050-amiens';

const f = frame([2.55, 49.82], 0), P = f.p, AL = f.face(90), DE = f.face(270);
const bbox = f.box([[-27500, -18500], [19000, 33000]], 0);

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });
const at = (u, w) => P(u, w);

// --- the ground, the same on both phases ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/050-amiens/battles/amiens-1918-ground.geojson'), 'utf8'));
const somme = ground.features.find(x => x.properties.name === 'Somme').geometry.coordinates;
const water = [
  { path: somme, width: 250, id: 'somme', name: 'The Somme' },
  { path: [[2.350, 49.888], [2.390, 49.846], [2.412, 49.822], [2.455, 49.807], [2.472, 49.790], [2.484, 49.775],
    [2.515, 49.745], [2.545, 49.715], [2.598, 49.716], [2.660, 49.700], [2.790, 49.700]],
    width: 180, id: 'avre', name: 'The Avre; its course is approximate' },
];
const PLACE = { chipilly: [2.648, 49.913], moreuil: [2.484, 49.775], montdidier: [2.570, 49.648],
  peronne: [2.936, 49.932], noyon: [3.000, 49.582] };

const SOURCES = {
  badsey: 'Stephen Badsey, "Amiens, Battle of", 1914-1918-online',
  pegram: 'Aaron Pegram, "Monash, John", 1914-1918-online',
  lloyd: 'Nicholas Lloyd, "Hundred Days Offensive", 1914-1918-online',
  tunstall: 'Graydon A. Tunstall, "The Military Collapse of the Central Powers", 1914-1918-online',
  grotelueschen: 'Mark E. Grotelueschen, "Warfare 1917-1918 (USA)", 1914-1918-online',
  wikiAmiens: 'Wikipedia, "Battle of Amiens (1918)"',
  wikiHundred: 'Wikipedia, "Hundred Days Offensive"',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1918/.plans/amiens-1918.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the Black Day, 8 August: the centre breaks through, the flanks lag ---
writePlan(page('020-amiens-the-black-day', 'Amiens: the Black Day', '8 August 1918', '1918-08-08',
  ['badsey', 'lloyd', 'pegram', 'tunstall', 'wikiAmiens', 'wikiHundred']), {
  bbox,
  emblem: {
    water,
    units: [
      unit('britain', 'infantry', 14000, 4800, 5000, 1400, AL, 'iii-corps', 'British III Corps under Butler, short of the Chipilly spur'),
      unit('usa', 'infantry', 14000, -1500, 2500, 1300, AL, 'us-33rd-division', 'US 33rd Division, behind III Corps'),
      unit('australia', 'infantry', 7700, 11800, 5400, 1400, AL, 'australian-corps', 'Australian Corps under Monash, almost 12 km east of its start'),
      unit('canada', 'infantry', 0, 8500, 8000, 1400, AL, 'canadian-corps', 'Canadian Corps under Currie, four divisions, almost 12 km east of its start'),
      unit('britain', 'armour', 0, 10200, 6000, 1300, AL, 'tank-corps', 'Tank Corps: 342 Mark V tanks and 72 Whippets (Badsey); almost 600 tanks in all (Wikipedia)'),
      unit('britain', 'cavalry', 3000, 12600, 3000, 1300, AL, 'cavalry-corps', 'Cavalry Corps under Kavanagh, with Whippets and armoured cars'),
      unit('france', 'infantry', -7500, -1000, 6000, 1400, AL, 'french-first-army', 'French First Army under Debeney: XXXI Corps and IX Corps'),
      unit('germany', 'infantry', 13500, 7600, 4500, 1200, DE, 'german-north', 'German Second Army north of the Somme, holding the Chipilly spur'),
      unit('germany', 'infantry', 4000, 16000, 13000, 1200, DE, 'german-centre', 'German Second Army under Marwitz, falling back east; ten weak divisions in line on the whole front (Badsey), six facing the British (Wikipedia)'),
      unit('germany', 'infantry', -7500, 1200, 6000, 1200, DE, 'german-south', 'German Second Army facing the French; two divisions (Wikipedia)'),
      unit('germany', 'infantry', 3000, 22500, 6000, 1200, DE, 'german-reserve', 'German reserve: four divisions (Badsey), two in immediate reserve (Wikipedia)'),
    ],
    arrows: [
      arrow('australia', [[7700, 1000], [7900, 6000], [7700, 10900]], 700, 'australian-corps-advance', 'The Australian Corps attacks at 4:20 and goes almost 12 km east'),
      arrow('canada', [[1500, -2000], [1200, 3000], [800, 7600]], 700, 'canadian-corps-advance', 'The Canadian Corps attacks at 4:20 beside the Australians'),
      arrow('britain', [[3000, 2000], [3400, 7000], [3000, 11900]], 450, 'cavalry-corps-advance', 'Cavalry, Whippets and armoured cars push through the centre once the first lines fall'),
      arrow('britain', [[14000, 1000], [14000, 2700], [14000, 4000]], 450, 'iii-corps-advance', 'III Corps takes its first objectives north of the Somme'),
      arrow('france', [[-6000, -5800], [-6200, -3800], [-6600, -1800]], 500, 'french-first-army-advance', 'The French attack at 5:05 and take Moreuil by 9:30'),
      arrow('germany', [[4000, 9500], [4200, 12500], [4000, 15300]], 500, 'german-centre-retreat', 'The German first lines fall by 7:30; the rest fall back east', 'dashed'),
    ],
    clashes: [{ at: P(13000, 6300), size: 1200 }, { at: P(-7500, 100), size: 1200 }],
  },
  markers: {
    'amiens-the-black-day-butler': mark(at(17300, 4800), 'Butler', 'III Corps, held short of Chipilly', 'britain'),
    'amiens-the-black-day-chipilly': mark(PLACE.chipilly, 'Chipilly spur', 'Still held by the Germans', 'germany', 'map-pin'),
    'amiens-the-black-day-monash': mark(at(9500, 14000), 'Monash', 'Australian Corps, 12 km in a day', 'australia'),
    'amiens-the-black-day-currie': mark(at(-4800, 8500), 'Currie', 'Canadian Corps', 'canada'),
    'amiens-the-black-day-kavanagh': mark(at(5300, 13300), 'Kavanagh', 'Cavalry Corps', 'britain'),
    'amiens-the-black-day-debeney': mark(at(-11300, -1000), 'Debeney', 'French First Army; Moreuil taken', 'france'),
    'amiens-the-black-day-marwitz': mark(at(-1200, 17500), 'Marwitz', 'German Second Army falls back', 'germany'),
  },
});

// --- 2. the New Line, 9-12 August: the advance slows, the flanks catch up, the Germans hold a new line ---
writePlan(page('030-amiens-the-new-line', 'Amiens: the New Line', '9 – 12 August 1918', '1918-08-09',
  ['badsey', 'grotelueschen', 'wikiAmiens', 'wikiHundred']), {
  bbox,
  emblem: {
    water,
    units: [
      unit('britain', 'infantry', 15500, 6500, 4000, 1400, AL, 'iii-corps', 'British III Corps under Butler, north of the Somme'),
      unit('usa', 'infantry', 11800, 8000, 2000, 1300, AL, 'us-33rd-division', 'US 33rd Division: three battalions take the Chipilly spur'),
      unit('australia', 'infantry', 7700, 15500, 5400, 1400, AL, 'australian-corps', 'Australian Corps under Monash, on the old 1916 battlefield'),
      unit('canada', 'infantry', -1500, 14000, 8000, 1400, AL, 'canadian-corps', 'Canadian Corps under Currie, 5 km more on 9 August'),
      unit('britain', 'armour', 3800, 12000, 2000, 1300, AL, 'tank-corps', 'Tank Corps: six working tanks by 12 August'),
      unit('france', 'infantry', -13500, 4500, 13000, 1400, AL, 'french-first-army', 'French First Army under Debeney: Montdidier taken on 10 August'),
      unit('germany', 'infantry', 16000, 11500, 4000, 1200, DE, 'german-north', 'German Second Army north of the Somme, off the Chipilly spur'),
      unit('germany', 'infantry', 4500, 18500, 11000, 1200, DE, 'german-centre', 'German Second Army under Marwitz, on a new line before Péronne'),
      unit('germany', 'infantry', -4500, 18000, 5000, 1200, DE, 'german-reinforcements', 'German reinforcements: eight divisions'),
      unit('germany', 'infantry', -14000, 8500, 11000, 1200, DE, 'german-south', 'German Second Army facing the French, out of Montdidier'),
      unit('germany', 'infantry', 4500, 23500, 5000, 1200, DE, 'german-reserve', 'German reserve behind the new line'),
    ],
    arrows: [
      arrow('canada', [[-500, 9500], [-1000, 11500], [-1300, 13100]], 700, 'canadian-corps-advance', 'The Canadian Corps gains another 5 km on 9 August'),
      arrow('australia', [[7700, 12500], [7800, 13700], [7700, 14600]], 600, 'australian-corps-advance', 'The Australian Corps goes on, slowly, over the old battlefield'),
      arrow('usa', [[14000, -1500], [13000, 3500], [12000, 7400]], 450, 'us-33rd-division-attack', 'Three battalions of the US 33rd Division attack the Chipilly spur'),
      arrow('france', [[-13500, -1000], [-13800, 1500], [-13700, 3600]], 600, 'french-first-army-advance', 'The French widen the battle south and take Montdidier'),
      arrow('germany', [[-14000, 2000], [-14200, 5000], [-14000, 7700]], 500, 'german-south-retreat', 'The Germans give up Montdidier and fall back east', 'dashed'),
      arrow('germany', [[-4500, 30000], [-4300, 24000], [-4500, 18800]], 600, 'german-reinforcements-arrive', 'Eight German divisions come up from the east'),
    ],
    clashes: [{ at: P(7700, 17000), size: 1200 }, { at: P(-1500, 16300), size: 1200 }],
  },
  markers: {
    'amiens-the-new-line-us-33rd': mark(at(11300, 10000), 'US 33rd Division', 'Takes the Chipilly spur', 'usa', 'swords'),
    'amiens-the-new-line-monash': mark(at(11600, 15500), 'Monash', 'Australian Corps slows', 'australia'),
    'amiens-the-new-line-currie': mark(at(-6500, 13500), 'Currie', 'Canadian Corps, 5 km more', 'canada'),
    'amiens-the-new-line-debeney': mark(PLACE.montdidier, 'Debeney', 'Takes Montdidier, 10 August', 'france'),
    'amiens-the-new-line-marwitz': mark(at(10300, 19500), 'Marwitz', 'A new German line', 'germany'),
    'amiens-the-new-line-peronne': mark(PLACE.peronne, 'Péronne', 'The new line runs before it', 'germany', 'map-pin'),
    'amiens-the-new-line-noyon': mark(PLACE.noyon, 'Noyon', 'The new line runs before it', 'germany', 'map-pin'),
  },
});

console.log('amiens-1918: bbox', JSON.stringify(bbox));
