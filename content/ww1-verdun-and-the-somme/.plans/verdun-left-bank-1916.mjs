// Writes the five phase pages of the Battle of Verdun on the left bank and at the forts, 6 March – 25 June 1916:
// page.yaml and markers.yaml. Change them here and run it again:
// `node content/ww1-verdun-and-the-somme/.plans/verdun-left-bank-1916.mjs` from the repo root.
//
// The plan is .plan/030-verdun-the-left-bank-and-the-forts/battles/verdun-left-bank-1916.yaml. The places are the
// points of .plans/zones.mjs (the villages, the hills, the forts) and its fronts: LB0, the German line of February
// on the left bank, RB3 on the right bank to mid-March, LB6 and RB6 for late June. The Meuse is the plan's ground
// file, battles/verdun-left-bank-1916-ground.geojson (Natural Earth "Maas"). Côte 265 and Côte 295, the two
// summits of Le Mort-Homme, stand west and east of the hill's point; the Bois des Corbeaux between Le Mort-Homme
// and Cumières, the Bois d'Avocourt north-east of Avocourt, the Bois de Malancourt south of Malancourt, the Bois
// de la Caillette between Fort Douaumont and Fort Vaux: none of these has a point in the sources, so their places
// are read from the claims that say what lies next to what (030.8, 030.11, 030.15, 030.37, 030.47).
//
// Reconstructions, which no text speaks of: the place of the 75th Brigade on 6 March (sourced for 14 March); the
// German front before the attack, as LB0 runs; the block of the 11th Bavarian and 11th Reserve divisions north of
// the two woods; the French 5th Division and the German attack before Vaux in March and April; the French lines of
// 22 May south of Fort Douaumont and the 34th Division behind them; the German 5th Division at Douaumont in June;
// the direction of the French counter-attack at Fort Vaux; the course of the Line of Panic; the place of the
// German attack of 23 June before its start and of the French line before Fort Souville; the place of the gas
// guns and of the French batteries they fire on. The widths of every block are unknown and chosen to read on a
// phone; no text gives them.
//
// Each block is the unit's place at the end of its phase; a move during the phase is an arrow. The Germans face
// south, the French north; at Fort Vaux and at the guns of the left bank the facing follows the target.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/030-verdun-the-left-bank-and-the-forts';
const PLAN = path.join(STORY, '.plan/030-verdun-the-left-bank-and-the-forts/battles');

// --- the ground ---
// Metres to degrees at 49.2° N: a point dx metres east and dy metres north of [lng, lat].
const KX = 1 / 72800, KY = 1 / 111200;
const off = ([lng, lat], dx, dy) => [+(lng + dx * KX).toFixed(5), +(lat + dy * KY).toFixed(5)];
const T = {
  avocourt: [5.1424, 49.2068], malancourt: [5.18, 49.2417], haucourt: [5.200, 49.2440], bethincourt: [5.2334, 49.2524],
  esnes: [5.2128, 49.2084], cote304: [5.205, 49.222], mortHomme: [5.255, 49.24], cote265: [5.242, 49.2425],
  cote295: [5.2645, 49.2375], corbeaux: [5.2735, 49.2445], cumieres: [5.2805, 49.2321], chattancourt: [5.2694, 49.2177],
  forges: [5.2915, 49.2625], marre: [5.288, 49.212], bourrus: [5.31, 49.192],
  fortDouaumont: [5.4388, 49.2168], fortVaux: [5.4701, 49.2005], fortSouville: [5.4392, 49.1878], fleury: [5.4229, 49.1951],
  thiaumont: [5.4196, 49.2067], froideterre: [5.4031, 49.1976], sainteFine: [5.4381, 49.1922], caillette: [5.455, 49.2055],
  verdun: [5.3867, 49.1589],
};
const ground = JSON.parse(fs.readFileSync(path.join(PLAN, 'verdun-left-bank-1916-ground.geojson'), 'utf8'));
const meuse = ground.features.find(f => f.properties.name === 'Maas').geometry.coordinates;
const water = [{ path: meuse, width: 90, id: 'meuse', name: 'The Meuse' }];

const S = 180, N = 0;   // the Germans face south, the French north
const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// The blocks that stand still from phase to phase.
const guns = unit('france', 'artillery', off(T.marre, 900, -1000), 1800, 700, 30, 'french-guns-marre-bourrus',
  'French guns behind the Côte de Marre and the Bois Bourrus, firing across the Meuse');
const brigadeOnCote295 = unit('france', 'infantry', T.cote295, 1400, 700, N, 'french-75th-brigade', 'French 75th Infantry Brigade on Côte 295, the east summit of Le Mort-Homme');

// --- the page keys besides the plan ---
const SOURCES = {
  verdun: 'Wikipedia, "Battle of Verdun".',
  mortHomme: 'Wikipedia, "Le Mort Homme".',
  vaux: 'Wikipedia, "Fort Vaux".',
  philpott: 'William Philpott, "Warfare 1914-1918", 1914-1918-online.',
  jankowski: 'Paul Jankowski, "Verdun: the endless battle", The Historian, Historical Association (2016).',
  weinland: 'Martina Weinland, "Wilhelm, Crown Prince of Germany", 1914-1918-online.',
  cosson: 'Olivier Cosson, "Pétain, Philippe", 1914-1918-online.',
  rolland: 'Denis Rolland, "Nivelle, Robert Georges", 1914-1918-online.',
  andurain: 'Julie d\'Andurain, "Mangin, Charles", 1914-1918-online.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-verdun-and-the-somme/.plans/verdun-left-bank-1916.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// The boxes: the left bank alone for March; both banks from Avocourt to Fort Vaux for April, a tighter one for
// May; the right bank with the town for June, the left bank at its west edge; the plateau of Fleury for the last days.
const LEFT = [5.125, 49.185, 5.335, 49.275];
const BOTH = [5.115, 49.175, 5.495, 49.27];
const VAUX = [5.17, 49.150, 5.495, 49.255];
const MAY = [5.165, 49.175, 5.48, 49.27];
const FLEURY = [5.375, 49.170, 5.495, 49.235];

// --- 1. Le Mort-Homme, 6–14 March ---
{
  const id = 'verdun-le-mort-homme';
  writePlan(page(`020-${id}`, 'Verdun: Le Mort-Homme', '6–14 March 1916', '1916-03-06', ['verdun', 'mortHomme', 'philpott', 'jankowski', 'weinland']), {
    bbox: LEFT,
    emblem: {
      kind: 'battle-plan',
      water,
      units: [
        unit('germany', 'camp', [5.165, 49.268], 700, 700, S, 'fifth-army-command', 'German Fifth Army under Crown Prince Wilhelm, with Knobelsdorf his chief of staff'),
        unit('germany', 'infantry', [5.163, 49.2535], 3800, 700, 150, 'vi-reserve-corps', 'German VI Reserve Corps under Gossler, with the X Reserve Corps'),
        unit('germany', 'infantry', off(T.mortHomme, 300, 900), 4800, 700, S, 'vi-reserve-corps', 'German VI Reserve Corps under Gossler, with the X Reserve Corps: on Côte 265 and the north faces of the hills'),
        unit('germany', 'artillery', [5.232, 49.2665], 2600, 700, S, 'german-left-bank-guns', 'German guns of the two corps under one artillery commander, 25 more heavy batteries'),
        unit('france', 'infantry', off(T.cote304, 0, -100), 2400, 600, N, 'french-cote-304', 'French troops on Côte 304'),
        unit('france', 'infantry', off(T.cote265, -400, -650), 1800, 500, N, 'french-mort-homme', 'French troops on Le Mort-Homme, off its west summit'),
        brigadeOnCote295,
        guns,
      ],
      arrows: [
        arrow('germany', [off(T.forges, -300, -300), off(T.corbeaux, 400, 900), off(T.corbeaux, 0, 150)], 160, 'gossler-corbeaux', '6 March: the Germans storm the Bois des Corbeaux'),
        arrow('france', [off(T.cumieres, -400, -300), off(T.corbeaux, 500, -500), off(T.corbeaux, 150, -100)], 140, 'french-corbeaux', 'The French take the Bois des Corbeaux back'),
        arrow('germany', [off(T.bethincourt, 0, 600), off(T.bethincourt, 600, -200), off(T.cote265, 0, 300)], 160, 'gossler-mort-homme', '9 March: the Germans attack Le Mort-Homme again from Béthincourt'),
        arrow('germany', [[5.205, 49.252], [5.205, 49.237], off(T.cote304, 0, 700)], 160, 'gossler-cote-304', '14 March: the Germans take parts of Côte 304'),
        arrow('france', [off(T.marre, -200, 500), off(T.cote265, 700, -1300), off(T.cote265, 0, -100)], 120, 'french-guns-fire', 'French guns fire on the German guns moved up to Côte 265', 'fire'),
      ],
      clashes: [{ at: off(T.cote295, 0, 450), size: 260 }, { at: off(T.corbeaux, 0, -150), size: 240 }],
    },
    markers: {
      [`${id}-cote-304`]: mark(off(T.cote304, -2100, 0), 'Côte 304', 'Hill north of Esnes', 'france', 'mountain'),
      [`${id}-cote-265`]: mark(off(T.cote265, -900, 1500), 'Côte 265', 'West summit, taken 14 March', 'germany', 'mountain'),
      [`${id}-cote-295`]: mark(off(T.cote295, 1300, -700), 'Côte 295', 'East summit, held by the French', 'france', 'mountain'),
      [`${id}-corbeaux`]: mark(off(T.corbeaux, 1700, 500), 'Bois des Corbeaux', 'Taken twice by the Germans', 'germany', 'map-pin'),
      [`${id}-gossler`]: mark([5.205, 49.2615], 'Gossler', 'VI and X Reserve Corps', 'germany'),
      [`${id}-marre`]: mark(off(T.marre, 2300, -300), 'Côte de Marre', 'French guns behind it', 'france', 'crosshair'),
    },
  });
}

// --- 2. Avocourt and Malancourt, 20 March – April ---
{
  const id = 'verdun-avocourt-and-malancourt';
  writePlan(page(`030-${id}`, 'Verdun: Avocourt and Malancourt', '20 March – April 1916', '1916-03-20', ['verdun', 'mortHomme', 'philpott']), {
    bbox: BOTH,
    emblem: {
      kind: 'battle-plan',
      water,
      units: [
        unit('germany', 'infantry', [5.151, 49.2225], 2400, 700, 150, 'bavarian-and-reserve-divisions', 'German 11th Bavarian and 11th Reserve divisions, in the Bois d\'Avocourt and the Bois de Malancourt'),
        unit('germany', 'infantry', [5.207, 49.2445], 4000, 700, 170, 'attack-group-west', 'German Attack Group West under Gallwitz, with the XXII Reserve Corps: five divisions on 9 April'),
        unit('germany', 'infantry', off(T.mortHomme, 700, 900), 2800, 700, S, 'vi-reserve-corps', 'German VI Reserve Corps on Côte 265 and the north faces of Le Mort-Homme'),
        unit('france', 'infantry', off(T.cote304, 0, -100), 2200, 700, N, 'french-cote-304', 'French troops on Côte 304'),
        unit('france', 'infantry', off(T.cote265, -400, -650), 1800, 700, N, 'french-42nd-division', 'French 42nd Division on Le Mort-Homme'),
        brigadeOnCote295,
        guns,
        unit('germany', 'infantry', [5.452, 49.2155], 2400, 700, 200, 'german-vaux-attack', 'German troops attacking near the village of Vaux'),
        unit('france', 'infantry', [5.452, 49.2005], 2400, 700, 20, 'french-5th-division', 'French 5th Division before the village of Vaux'),
      ],
      arrows: [
        arrow('germany', [[5.128, 49.238], [5.140, 49.233], off([5.151, 49.2225], -100, 400)], 160, 'bavarians-woods', '20 March: the 11th Bavarian and 11th Reserve divisions take the two woods'),
        arrow('germany', [[5.166, 49.226], [5.178, 49.2245], [5.188, 49.2235]], 140, 'bavarians-termite-hill', '22 March: the attack on Termite Hill near Côte 304 stops under French guns'),
        arrow('germany', [[5.205, 49.262], [5.203, 49.254], [5.205, 49.248]], 160, 'gallwitz-villages', 'From 30 March: Attack Group West takes Malancourt, Haucourt and Béthincourt'),
        arrow('germany', [[5.448, 49.2205], [5.446, 49.2125], [5.443, 49.2065]], 130, 'vaux-attack', 'German attacks reach the Bois de la Caillette and the Vaux–Fleury railway'),
        arrow('germany', [[5.4575, 49.207], [5.459, 49.2115], [5.458, 49.2135]], 120, 'vaux-attack-back', 'The French 5th Division drives them back', 'dashed'),
      ],
      clashes: [{ at: [5.191, 49.2235], size: 240 }, { at: off(T.cote304, 0, 1000), size: 260 }, { at: off(T.cote265, 300, -150), size: 260 }],
    },
    markers: {
      [`${id}-malancourt`]: mark(off(T.malancourt, -1600, 900), 'Malancourt', 'Taken 31 March', 'germany', 'house'),
      [`${id}-bethincourt`]: mark(off(T.bethincourt, 1400, 600), 'Béthincourt', 'Taken 8 April', 'germany', 'house'),
      [`${id}-cote-304`]: mark(off(T.cote304, 0, -1400), 'Côte 304', 'Still French', 'france', 'mountain'),
      [`${id}-gallwitz`]: mark([5.180, 49.2600], 'Gallwitz', 'Attack Group West', 'germany'),
      [`${id}-vaux`]: mark([5.476, 49.2085], 'Vaux village', 'Attacks thrown back', 'france', 'house'),
    },
  });
}

// --- 3. Côte 304 and Douaumont, May ---
{
  const id = 'verdun-cote-304-and-douaumont';
  const d = T.fortDouaumont;
  writePlan(page(`040-${id}`, 'Verdun: Côte 304 and Douaumont', 'May 1916', '1916-05', ['verdun', 'mortHomme', 'cosson', 'rolland', 'andurain', 'philpott']), {
    bbox: MAY,
    emblem: {
      kind: 'battle-plan',
      water,
      units: [
        unit('germany', 'infantry', off(T.cote304, 0, 950), 2400, 700, S, 'attack-group-west', 'German Attack Group West under Gallwitz, on the north slope of Côte 304'),
        unit('germany', 'infantry', off(T.mortHomme, 300, 50), 3400, 700, S, 'attack-group-west', 'German Attack Group West under Gallwitz, on Le Mort-Homme and at Cumières'),
        unit('france', 'infantry', off(T.cote304, 0, -800), 2200, 700, N, 'french-cote-304', 'French troops forced off the crest of Côte 304'),
        unit('france', 'infantry', off(T.cote295, 0, -1250), 1500, 700, N, 'french-75th-brigade', 'French 75th Infantry Brigade, south of Le Mort-Homme'),
        guns,
        unit('france', 'camp', [5.335, 49.183], 700, 700, N, 'second-army-command', 'French Second Army under Nivelle from early May, after Pétain'),
        unit('germany', 'infantry', off(d, 0, 550), 3200, 700, 190, 'german-5th-division', 'German 5th Division: Infantry Regiment 52, Grenadier Regiment 12, Leib-Grenadier Regiment 8'),
        unit('france', 'infantry', off(d, -2000, -1000), 1500, 700, 20, 'french-36th-ri', 'French 36th Infantry Regiment, at Morchée Trench and Bonnet-d\'Evèque'),
        unit('france', 'infantry', off(d, 0, -1100), 1500, 700, N, 'french-129th-ri', 'French 129th Infantry Regiment, two battalions'),
        unit('france', 'infantry', off(d, 2000, -1000), 1500, 700, 340, 'french-74th-ri', 'French 74th Infantry Regiment, two battalions'),
        unit('france', 'infantry', off(d, 0, -2500), 2800, 700, N, 'french-34th-division', 'French 34th Division, sent up on 23 May'),
        unit('france', 'fort', T.fortVaux, 600, 600, 45, 'raynal-garrison', 'Fort Vaux: Major Raynal\'s garrison, in command from 14 May'),
      ],
      arrows: [
        arrow('germany', [off(T.cote304, -300, 2600), off(T.cote304, -100, 1800), off(T.cote304, 0, 1300)], 150, 'gallwitz-cote-304', '4 May: the Germans take the north slope of Côte 304'),
        arrow('france', [off(T.cote304, 300, 100), off(T.cote304, 350, -250)], 120, 'french-cote-304-back', '7 May: the French are forced off the crest of Côte 304', 'dashed'),
        arrow('germany', [off(T.corbeaux, 900, 1400), off(T.corbeaux, 700, 500), off(T.cote295, 600, 400)], 150, 'gallwitz-cote-295', '24 May: the Germans take Cumières, the Caurettes wood and Côte 295'),
        arrow('france', [off(d, -200, -700), off(d, -350, -350), off(d, -150, -100)], 120, 'french-129th-attack', '22 May: the 129th gets into Fort Douaumont from the west and south'),
        arrow('france', [off(d, -2900, -2000), off(d, -2700, -1600), off(d, -2350, -1400)], 120, 'french-36th-attack', 'The 36th takes Morchée Trench and Bonnet-d\'Evèque'),
        arrow('france', [off(d, 2000, -600), off(d, 1900, -200), off(d, 1700, 100)], 120, 'french-74th-attack', 'The 74th advances along the east side of the fort'),
      ],
      clashes: [{ at: d, size: 260 }],
    },
    markers: {
      [`${id}-cote-304`]: mark(off(T.cote304, -1900, 0), 'Côte 304', 'North slope taken 4 May', 'germany', 'mountain'),
      [`${id}-cote-295`]: mark(off(T.cote295, 1500, -500), 'Côte 295', 'Taken 24 May', 'germany', 'mountain'),
      [`${id}-douaumont`]: mark(off(d, 0, 3300), 'Fort Douaumont', 'Half of it French on 22 May', 'germany', 'castle'),
      [`${id}-mangin`]: mark(off(d, -3000, -3300), 'Mangin', '5th Division', 'france'),
      [`${id}-nivelle`]: mark([5.346, 49.192], 'Nivelle', 'French Second Army', 'france'),
      [`${id}-gallwitz`]: mark(off(T.mortHomme, -1200, 1300), 'Gallwitz', 'Attack Group West', 'germany'),
    },
  });
}

// --- 4. Fort Vaux, 1–9 June ---
{
  const id = 'verdun-fort-vaux';
  const v = T.fortVaux;
  writePlan(page(`050-${id}`, 'Verdun: Fort Vaux', '1–9 June 1916', '1916-06-01', ['verdun', 'vaux', 'jankowski']), {
    bbox: VAUX,
    emblem: {
      kind: 'battle-plan',
      water,
      works: [
        { side: 'france', path: [off(T.verdun, -1500, 1300), off(T.verdun, -500, 1600), off(T.verdun, 600, 1550), off(T.verdun, 1600, 1100)], width: 60, style: 'trench', id: 'line-of-panic', name: 'The Line of Panic at the edge of Verdun' },
      ],
      units: [
        unit('germany', 'infantry', [5.2425, 49.2310], 5600, 700, 168, 'attack-group-west', 'German Attack Group West on the line Côte 304–Le Mort-Homme–Cumières'),
        unit('france', 'infantry', [5.2350, 49.2125], 6000, 600, 348, 'french-cote-304', 'French troops on the left bank, before Avocourt and Chattancourt'),
        unit('germany', 'infantry', off(T.fortDouaumont, 0, 250), 1500, 600, 190, 'german-5th-division', 'German 5th Division at Fort Douaumont'),
        unit('germany', 'infantry', off(v, -1150, 200), 1200, 700, 110, 'rackow-assault', 'German assault under Kurt Rackow, about 10,000 on 1 June'),
        unit('france', 'infantry', off(v, -1300, -1400), 1400, 700, 30, 'french-vaux-relief', 'French troops whose counter-attacks of 8 and 9 June fail'),
      ],
      arrows: [
        arrow('germany', [off(T.caillette, -1300, 600), off(v, -1200, 400), off(v, -150, 50)], 130, 'rackow-attack', '1–2 June: the Germans attack from the Bois de la Caillette and stand on top of the fort'),
        arrow('france', [off(v, -900, -1050), off(v, -550, -600), off(v, -200, -250)], 110, 'vaux-relief-attack', '8–9 June: French counter-attacks towards the fort'),
        arrow('france', [off(v, -100, -500), off(v, -550, -1000), off(v, -850, -1250)], 100, 'vaux-relief-back', 'The counter-attacks fail', 'dashed'),
        arrow('germany', [off(T.cumieres, -1000, -400), off(T.chattancourt, 200, 700), off(T.chattancourt, 0, 350)], 140, 'gallwitz-chattancourt', 'The Germans advance on the left bank towards Chattancourt and Avocourt'),
      ],
      clashes: [{ at: off(v, 0, 0), size: 200 }],
    },
    markers: {
      [`${id}-fort-vaux`]: mark(off(v, 1400, -300), 'Fort Vaux', 'Its garrison gives up 7 June', 'germany', 'skull'),
      [`${id}-raynal`]: mark(off(v, 1300, 800), 'Raynal', 'Commands Fort Vaux', 'france'),
      [`${id}-rackow`]: mark(off(v, -1000, 1300), 'Rackow', 'Leads the assault', 'germany'),
      [`${id}-douaumont`]: mark(off(T.fortDouaumont, -1600, 900), 'Fort Douaumont', 'German since February', 'germany', 'castle'),
      [`${id}-verdun`]: mark(off(T.verdun, 0, -900), 'Verdun', 'The Line of Panic is manned', 'france', 'house'),
      [`${id}-chattancourt`]: mark(off(T.chattancourt, 1500, -700), 'Chattancourt', 'Threatened on the left bank', 'france', 'house'),
    },
  });
}

// --- 5. Fleury and Thiaumont, 22–25 June ---
{
  const id = 'verdun-fleury-and-thiaumont';
  const batteries = [5.415, 49.180];   // the French batteries behind Fleury ridge
  writePlan(page(`060-${id}`, 'Verdun: Fleury and Thiaumont', '22–25 June 1916', '1916-06-22', ['verdun', 'rolland', 'jankowski']), {
    bbox: FLEURY,
    emblem: {
      kind: 'battle-plan',
      water,
      units: [
        unit('germany', 'artillery', [5.432, 49.2265], 2400, 600, 200, 'german-gas-guns', 'German guns firing more than 116,000 gas shells (diphosgene, Green Cross)'),
        unit('germany', 'infantry', [5.4155, 49.2010], 2600, 1000, S, 'german-june-attack', 'German attack of 23 June, a salient about 3 by 2 km, stopped by Knobelsdorf on 25 June', { bow: 300 }),
        unit('france', 'infantry', [5.428, 49.1880], 2800, 500, N, 'french-souville-line', 'French troops before Fort Souville, who retake Chapelle Sainte-Fine'),
      ],
      arrows: [
        arrow('germany', [[5.428, 49.2225], [5.405, 49.200], batteries], 110, 'gas-shells', '22 June: gas shells on the French batteries', 'fire'),
        arrow('germany', [[5.410, 49.2185], [5.408, 49.210], [5.410, 49.2035]], 150, 'june-attack-thiaumont', '23 June: the Germans take the Ouvrage de Thiaumont and Froideterre'),
        arrow('germany', [[5.4345, 49.2155], [5.437, 49.205], T.sainteFine], 150, 'june-attack-sainte-fine', '23 June: the Germans overrun Fleury and reach Chapelle Sainte-Fine'),
        arrow('france', [off(T.sainteFine, 900, -900), off(T.sainteFine, 600, -350), off(T.sainteFine, 150, -50)], 120, 'french-sainte-fine', 'The French retake Chapelle Sainte-Fine'),
      ],
      clashes: [{ at: off(T.sainteFine, 0, 150), size: 200 }],
    },
    markers: {
      [`${id}-thiaumont`]: mark(off(T.thiaumont, -1600, 600), 'Ouvrage de Thiaumont', 'Taken 23 June', 'germany', 'castle'),
      [`${id}-fleury`]: mark(off(T.fleury, -1800, -350), 'Fleury', 'Overrun 23 June', 'germany', 'house'),
      [`${id}-sainte-fine`]: mark(off(T.sainteFine, 1400, 250), 'Chapelle Sainte-Fine', 'Retaken by the French', 'france', 'map-pin'),
      [`${id}-souville`]: mark(off(T.fortSouville, 1200, -900), 'Fort Souville', 'Holds', 'france', 'castle'),
      [`${id}-knobelsdorf`]: mark([5.452, 49.2195], 'Knobelsdorf', 'Stops the attack 25 June', 'germany'),
      [`${id}-nivelle`]: mark([5.395, 49.178], 'Nivelle', 'French Second Army', 'france'),
    },
  });
}

console.log('verdun-left-bank-1916: five phase pages written in', SECTION);
