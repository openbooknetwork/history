// Writes the two phase pages of the Battle of the St Quentin Canal, 29 September - 5 October 1918: page.yaml and
// markers.yaml of 041 and 042 in section 060. Change them here and run it again:
// `node content/ww1-west-1918/.plans/st-quentin-canal-1918.mjs` from the repo root.
//
// The plan is .plan/060-the-hindenburg-line/battles/st-quentin-canal-1918.yaml. The water is its ground file, from
// OpenStreetMap: the open canal from Bellenglise to the Riqueval entrance, the Bellicourt (Riqueval) Tunnel from
// there to Vendhuile, drawn thin and grey as the canal under the ground, and the open canal north of Vendhuile.
// The villages stand where OpenStreetMap puts them. The German lines are drawn as trenches and as blocks under the
// plan's ids. The course of the main line follows the ground of 060.44 and 060.45: west of the tunnel, east of the
// cutting. The Le Catelet-Nauroy line runs through its two villages (060.46). The course of the Beaurevoir line
// between Beaurevoir and Joncourt is a reconstruction: 060.46 names only the line and Beaurevoir. Every block's
// place inside its sector is a reconstruction: the sources give the order from north to south (060.47, 060.51,
// 060.53) and the villages each division took, not the ground each stood on. The French First Army's block only
// marks its front south of the Fourth Army (060.43). The tanks' crossing on the tunnel mound is a reconstruction
// (the plan's own `why`), as is the Australian 2nd Division's way up from reserve. No width is sourced; each is
// picked to read on the map, and no text gives one.
//
// The card has two sides, the Allies and the German army, so every Allied unit, arrow and marker takes the
// family britain, as the card does.
//
// Frame: origin at Bellicourt, u due north, w due east. The Allies face east (face 90), the Germans west (270).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/060-the-hindenburg-line';
const GROUND = path.join(STORY, '.plan/060-the-hindenburg-line/battles/st-quentin-canal-1918-ground.geojson');

const f = frame([3.2343, 49.9611], 0), P = f.p, AL = f.face(90), DE = f.face(270);
const bbox = f.box([[-9300, -5200], [6000, 9000]], 0);

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });
const at = (lnglat, label, note, color, icon) => ({ lnglat, icon, color, label, note });

// --- the ground, the same on both phases ---
const ground = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features.filter(x => (x.properties.km || 0) >= 1);
const water = ground.map(x => {
  const tunnel = /^Souterrain/.test(x.properties.name);
  return {
    path: x.geometry.coordinates, width: tunnel ? 30 : 60,
    id: tunnel ? 'bellicourt-tunnel-water' : 'st-quentin-canal',
    name: tunnel ? 'The Bellicourt Tunnel: the canal runs under the ground for about 5.5 km' : 'The St Quentin Canal',
  };
});
// The tunnel's water is drawn as a grey work over it, so it reads as the canal under a mound and not open water.
const tunnelMound = ground.filter(x => x.properties.name === 'Souterrain de Riqueval')
  .map(x => ({ side: 'neutral', path: x.geometry.coordinates, width: 120, id: 'tunnel-mound', name: 'The mound over the Bellicourt Tunnel, where tanks could cross' }));
const mainLineName = 'The main Hindenburg Line: west of the canal over the tunnel, on its east bank along the cutting';
const lines = [
  { side: 'germany', path: f.path([[5300, -1400], [3000, -900], [800, -500], [-1100, -150]]), width: 40, style: 'trench', id: 'de-main-line', name: mainLineName },
  { side: 'germany', path: f.path([[-1100, 350], [-1800, 600], [-3000, 750], [-4300, 800]]), width: 40, style: 'trench', id: 'de-main-line', name: mainLineName },
  { side: 'germany', path: f.path([[5200, 800], [3200, 900], [1000, 1200], [-900, 1550], [-2500, 1900]]), width: 40, style: 'trench', id: 'de-catelet-nauroy-line', name: 'The Le Catelet-Nauroy line, behind the main line' },
  { side: 'germany', path: f.path([[5700, 4400], [3800, 4800], [1500, 5000], [-700, 4800], [-3200, 4100]]), width: 40, style: 'trench', id: 'de-beaurevoir-line', name: 'The Beaurevoir line, the last fortified line' },
];
const french = unit('britain', 'infantry', -8000, -800, 2400, 600, AL, 'fr-first-army', 'French First Army, attacking on 9.5 km south of the British Fourth Army');

// The page keys the generator owns besides the plan.
const SOURCES = [
  '"Battle of St Quentin Canal", Wikipedia',
  'Nick Lloyd, "Hundred Days Offensive", 1914-1918-online',
  'Andrew Pegram, "Monash, John", 1914-1918-online',
  '"Hundred Days Offensive", Wikipedia',
];
const q = s => JSON.stringify(s);
function page(dir, title, date, when) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1918/.plans/st-quentin-canal-1918.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...SOURCES.map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. 29 September: the main line is broken south of the tunnel, and holds over its northern part ---
writePlan(page('041-st-quentin-canal-29-september', 'St Quentin Canal: 29 September', '29 September 1918', '1918-09-29'), {
  bbox,
  emblem: {
    kind: 'battle-plan',
    water,
    works: [...tunnelMound, ...lines],
    units: [
      unit('germany', 'infantry', 3900, -800, 2000, 400, DE, 'de-main-line', 'German garrison of the main line over the northern part of the tunnel, still holding'),
      unit('germany', 'infantry', 3200, 850, 2600, 400, DE, 'de-catelet-nauroy-line', 'German garrison of the Le Catelet-Nauroy line, holding in the north'),
      unit('britain', 'infantry', 3700, -1500, 2000, 450, AL, 'us-27th', 'US 27th Division under Monash: none of its objectives taken, with heavy losses'),
      unit('britain', 'infantry', 2000, -300, 1300, 400, AL, 'aus-3rd', 'Australian 3rd Division under Monash, fighting for the ground the Americans should have taken'),
      unit('britain', 'armour', 650, -250, 800, 400, AL, 'tanks', 'About 150 tanks of the 4th and 5th Tank Brigades, crossing on the tunnel mound'),
      unit('britain', 'infantry', 650, 650, 1300, 450, AL, 'us-30th', 'US 30th Division under Monash: Bellicourt, the southern tunnel entrance, and on to Nauroy'),
      unit('britain', 'infantry', -1000, 1350, 900, 400, AL, 'aus-5th', 'Australian 5th Division under Monash, joining the Americans at Nauroy'),
      unit('britain', 'infantry', -200, -3300, 1400, 450, AL, 'aus-2nd', 'Australian 2nd Division under Monash, in reserve'),
      unit('britain', 'infantry', -3200, 1500, 2200, 450, AL, 'br-46th', 'British 46th Division under Braithwaite: across the cutting, Bellenglise taken, about 4,200 prisoners and 70 guns'),
      unit('britain', 'infantry', -3000, 2500, 2200, 400, AL, 'br-32nd', 'British 32nd Division under Braithwaite, through the 46th and east of the canal by nightfall'),
      unit('britain', 'artillery', -1000, -4600, 5600, 400, AL, 'artillery', 'British Fourth Army artillery under Rawlinson, about 1,600 guns: 1,044 field, 593 heavy'),
      french,
    ],
    arrows: [
      arrow('britain', [[-1000, -4300], [-500, -2600], [0, -900]], 160, 'artillery-fire', 'The bombardment, almost a million shells, mustard gas among them', 'fire'),
      arrow('britain', [[3700, -2700], [3700, -1950], [3700, -1100]], 110, 'us-27th-attack', 'The US 27th Division attacks over the northern part of the tunnel, in fog'),
      arrow('britain', [[500, -1900], [500, -400], [650, 350]], 110, 'us-30th-attack', 'The US 30th Division breaks the main line and takes Bellicourt'),
      arrow('britain', [[-3600, -900], [-3600, 500], [-3500, 1200]], 110, 'br-46th-crossing', 'The 46th Division crosses the canal cutting with lifebelts, floating piers and ladders'),
      arrow('britain', [[-2200, -900], [-2300, 1000], [-2600, 2250]], 100, 'br-32nd-through', 'The 32nd Division passes through the 46th'),
    ],
    clashes: [{ at: P(3700, -1050), size: 260 }, { at: P(2850, -550), size: 220 }],
  },
  markers: {
    'riqueval-bridge': at([3.2389, 49.9455], 'Riqueval Bridge', 'Seized whole by the 1/6th North Staffords, 29 Sept', 'britain', 'map-pin'),
    bellenglise: at([3.2452, 49.9213], 'Bellenglise', 'Taken by the 46th Division, 29 September 1918', 'britain', 'map-pin'),
    'st-quentin-canal-29-september-monash': mark(1300, -2100, 'Monash', 'Americans and Australians', 'britain'),
    'st-quentin-canal-29-september-braithwaite': mark(-4800, 2000, 'Braithwaite', 'IX Corps: 46th and 32nd', 'britain'),
    'st-quentin-canal-29-september-rawlinson': mark(-3200, -4200, 'Rawlinson', 'British Fourth Army', 'britain'),
  },
});

// --- 2. 30 September - 5 October: through the Beaurevoir line, to Montbrehain and Beaurevoir ---
writePlan(page('042-st-quentin-canal-beaurevoir', 'St Quentin Canal: through the Beaurevoir line', '30 September – 5 October 1918', '1918-09-30'), {
  bbox,
  emblem: {
    kind: 'battle-plan',
    water,
    works: [...tunnelMound, ...lines],
    units: [
      unit('germany', 'infantry', -2300, 6700, 2400, 400, DE, 'de-beaurevoir-line', 'German defenders of the Beaurevoir line, on the heights beyond the breach'),
      unit('britain', 'infantry', 3900, 5400, 1500, 400, AL, 'br-25th', 'British 25th Division: Beaurevoir taken on 5 and 6 October'),
      unit('britain', 'infantry', 800, 7800, 1400, 400, AL, 'aus-2nd', 'Australian 2nd Division under Monash: Montbrehain taken on 5 October'),
      unit('britain', 'infantry', -700, 5600, 1200, 400, AL, 'br-46th', 'British 46th Division under Braithwaite, through the Beaurevoir line'),
      unit('britain', 'infantry', -2400, 5300, 1500, 400, AL, 'br-32nd', 'British 32nd Division under Braithwaite, through the Beaurevoir line'),
      french,
    ],
    arrows: [
      arrow('britain', [[-200, -2800], [100, 1800], [400, 4300], [750, 7500]], 110, 'aus-2nd-advance', 'The Australian 2nd Division comes up, attacks the Beaurevoir line and takes Montbrehain'),
      arrow('britain', [[-700, 2600], [-700, 4400], [-700, 5300]], 110, 'br-46th-attack', 'The 46th Division attacks the Beaurevoir line, 2 October'),
      arrow('britain', [[-2400, 2400], [-2400, 4000], [-2400, 5000]], 110, 'br-32nd-attack', 'The 32nd Division attacks the Beaurevoir line, 2 October'),
      arrow('britain', [[2800, 2200], [3500, 4000], [3850, 5100]], 110, 'br-25th-attack', 'The 25th Division takes Beaurevoir, 5 and 6 October'),
    ],
    clashes: [{ at: P(-2350, 6100), size: 240 }],
  },
  markers: {
    'beaurevoir-line': mark(2600, 4900, 'Beaurevoir line', 'Breached on 2 October 1918', 'germany', 'shield'),
    montbrehain: at([3.3508, 49.9677], 'Montbrehain', 'Taken by the Australian 2nd Division, 5 Oct 1918', 'britain', 'map-pin'),
    'st-quentin-canal-beaurevoir-monash': mark(1900, 8300, 'Monash', 'His last attack: Montbrehain', 'britain'),
    'st-quentin-canal-beaurevoir-braithwaite': mark(-4000, 5500, 'Braithwaite', 'IX Corps: 46th and 32nd', 'britain'),
  },
});

console.log('st-quentin-canal-1918: bbox', JSON.stringify(bbox), 'Bellicourt at', JSON.stringify(P(0, 0)));
