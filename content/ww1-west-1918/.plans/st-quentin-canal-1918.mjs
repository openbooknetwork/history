// Writes the two phase pages of the battle of the St Quentin Canal, 29 September – 5 October 1918: page.yaml and
// markers.yaml. Change them here and run it again: `node content/ww1-west-1918/.plans/st-quentin-canal-1918.mjs`
// from the repo root.
//
// The plan is .plan/060-the-hindenburg-line/battles/st-quentin-canal-1918.yaml. The canal and the Bellicourt Tunnel
// (today the Souterrain de Riqueval) are drawn from battles/st-quentin-canal-1918-ground.geojson beside it: the canal
// as water, the tunnel as a grey line, since no water shows there. The plan gives the order of the units from north
// to south and the villages they reach; the blocks stand by those villages, and their widths and depths, which no
// source gives, are chosen to read on the map. Two places are reconstructions and no text speaks of them: the
// Australian 32nd Battalion put with the 5th Division (its meeting with the 46th Division is sourced and told), and
// the British 25th Division north of the Australian 2nd.
// The Australian 2nd Division's place in reserve on 29 September is not given either; it stands west of the tunnel.
//
// Frame: origin at Bellicourt over the tunnel, u due north, w due east. The allies face east (about 80°, square to
// the tunnel), the Germans west.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/060-the-hindenburg-line';
const GROUND = path.join(STORY, '.plan/060-the-hindenburg-line/battles/st-quentin-canal-1918-ground.geojson');

const f = frame([3.235, 49.958], 0), P = f.p;
const AL = 80, DE = 260;                       // allied and German facings
const bbox = f.box([[-13200, -5000], [7000, 10000]]);

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });

// --- the ground, the same on both phases ---
const ground = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features;
const water = ground.filter(g => g.properties.name !== 'Souterrain de Riqueval')
  .map(g => ({ path: g.geometry.coordinates, width: 60, id: 'st-quentin-canal', name: 'The St Quentin Canal' }));
const tunnel = ground.find(g => g.properties.name === 'Souterrain de Riqueval');
const works = [
  { side: 'neutral', path: tunnel.geometry.coordinates, width: 70, id: 'bellicourt-tunnel',
    name: 'The Bellicourt Tunnel: the canal runs underground for about 5.5 km, the one place tanks can cross' },
  // the main Hindenburg Line: west of the canal over the tunnel, on its east bank along the cutting
  { side: 'german', style: 'trench', path: f.path([[6000, -1500], [3700, -1050], [1000, -700], [-900, -350], [-2100, 850], [-3200, 1050], [-4300, 1000], [-4500, 1450], [-4450, 2300]]), width: 60,
    id: 'hindenburg-line-trenches', name: 'The main Hindenburg Line' },
  { side: 'german', style: 'trench', path: f.path([[4900, 650], [2100, 1250], [-500, 1850], [-2600, 2400]]), width: 60,
    id: 'le-catelet-nauroy-line-trenches', name: 'The Le Catelet-Nauroy Line' },
  { side: 'german', style: 'trench', path: f.path([[6200, 4500], [4500, 4800], [1500, 5050], [-1500, 5300], [-3600, 6000]]), width: 60,
    id: 'beaurevoir-line-trenches', name: 'The Beaurevoir Line, the last fortified line' },
];

const nauroy = [3.258, 49.953], montbrehain = [3.3547, 49.9667];

// The page keys the generator owns besides the plan: title, date, when, the zones of the map design, and the
// sources of the phase.
const SOURCES = {
  sqc: 'Wikipedia: Battle of St Quentin Canal',
  hdo: 'Wikipedia: Hundred Days Offensive',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, zones, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1918/.plans/st-quentin-canal-1918.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, `zones: [${zones.join(', ')}]`, 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. 29 September: over the tunnel and across the cutting ---
const P1 = 'st-quentin-canal-the-tunnel-and-the-cutting';
writePlan(page(`050-${P1}`, 'St Quentin Canal: the tunnel and the cutting', '29 September 1918', '1918-09-29',
  ['german-1918-09-29'], ['sqc', 'hdo']), {
  bbox,
  emblem: {
    water, works,
    units: [
      unit('american', 'infantry', 4300, -3600, 2400, 700, 70, 'us-27th-division', 'US 27th Division: none of its objectives taken, heavy losses'),
      unit('australian', 'infantry', 2600, -2200, 2000, 600, AL, 'aus-3rd-division', 'Australian 3rd Division, fighting for the ground the 27th should have taken'),
      unit('australian', 'infantry', 300, -4000, 2000, 600, AL, 'aus-2nd-division', 'Australian 2nd Division, in reserve'),
      unit('australian', 'infantry', 700, 700, 2000, 600, AL, 'aus-5th-division', 'Australian 5th Division, carrying the attack on from Nauroy'),
      unit('american', 'infantry', -1400, 1100, 1800, 600, AL, 'us-30th-division', 'US 30th Division: Bellicourt, the tunnel’s southern entrance and Nauroy taken'),
      unit('british', 'armour', 2700, 550, 900, 500, AL, 'tank-brigades-4th-5th', 'About 150 tanks of the 4th and 5th Tank Brigades; nine lost to field guns by Cabaret Wood Farm, eight in a minefield'),
      unit('british', 'infantry', -3300, 2000, 2400, 600, AL, 'br-46th-division', '46th Division under Gerald Boyd: the cutting crossed, the Riqueval bridge and Bellenglise taken'),
      unit('british', 'infantry', -3300, 3000, 2400, 600, AL, 'br-32nd-division', '32nd Division, across the canal by nightfall'),
      unit('british', 'infantry', -7300, 300, 2000, 600, AL, 'br-1st-division', '1st Division, clearing the ground east of Pontruet'),
      unit('french', 'infantry', -11000, 0, 4000, 800, 90, 'french-first-army', 'French First Army, attacking the fortifications outside St Quentin'),
      unit('german', 'infantry', 3700, -1050, 3800, 500, 263, 'hindenburg-line', 'German 2nd Army under Adolph von Carlowitz: the Hindenburg Line holds in the north'),
      unit('german', 'infantry', 2100, 1450, 5000, 500, 258, 'le-catelet-nauroy-line', 'German 2nd Army in the Le Catelet-Nauroy Line, which holds'),
    ],
    arrows: [
      arrow('american', [[4300, -3200], [4100, -2300], [3900, -1300]], 160, 'us-27th-division-attack', 'The US 27th Division attacks over the northern part of the tunnel'),
      arrow('american', [[-500, -2200], [-300, -700], [-1000, 750]], 180, 'us-30th-division-attack', 'The US 30th Division breaks through at Bellicourt and reaches Nauroy'),
      arrow('british', [[-3500, -1000], [-3400, 400], [-3300, 1650]], 180, 'br-46th-division-attack', 'The 46th Division crosses the cutting between Riqueval and Bellenglise'),
      arrow('australian', [[-300, 1000], [-700, 1650], [-1900, 1900]], 120, 'aus-32nd-battalion-contact', 'The Australian 32nd Battalion meets a battalion of the 46th Division east of the main line'),
      arrow('british', [[-5200, -800], [-5000, 1500], [-3900, 2650]], 140, 'br-32nd-division-crossing', 'The 32nd Division crosses behind the 46th and passes through it'),
      arrow('british', [[-7600, -1000], [-7400, -400], [-7300, -50]], 140, 'br-1st-division-attack', 'The 1st Division clears the ground east of Pontruet'),
      arrow('french', [[-11300, 450], [-11700, 1600], [-12100, 2700]], 160, 'french-first-army-attack', 'The French First Army attacks towards St Quentin'),
    ],
    clashes: [{ at: P(2600, -1550), size: 400 }, { at: P(2700, 900), size: 350 }],
  },
  markers: {
    [`${P1}-nauroy`]: { lnglat: nauroy, icon: 'map-pin', color: 'american', label: 'Nauroy', note: 'Reached by the US 30th Division' },
    [`${P1}-monash`]: mark(1000, -1300, 'Monash', 'Australian Corps and American II Corps', 'australian'),
    [`${P1}-boyd`]: mark(-3300, 1250, 'Braithwaite, Boyd', 'IX Corps; the 46th Division leads', 'british'),
    [`${P1}-bellicourt`]: { lnglat: [3.24, 49.96], icon: 'landmark', color: 'american', label: 'Bellicourt', note: 'Taken by the US 30th Division' },
    [`${P1}-riqueval`]: { lnglat: [3.247, 49.937], icon: 'bridge', color: 'british', label: 'Riqueval', note: 'Its bridge taken whole' },
    [`${P1}-bellenglise`]: { lnglat: [3.25, 49.915], icon: 'flag', color: 'british', label: 'Bellenglise', note: 'Taken by the 46th Division' },
    [`${P1}-carlowitz`]: mark(4000, 2400, 'Carlowitz', 'German 2nd Army', 'german'),
  },
});

// --- 2. 30 September – 5 October: Beaurevoir and Montbrehain ---
const P2 = 'st-quentin-canal-beaurevoir';
writePlan(page(`060-${P2}`, 'St Quentin Canal: Beaurevoir and Montbrehain', '30 September – 5 October 1918', '1918-09-30',
  ['german-1918-10-05'], ['sqc', 'hdo']), {
  bbox,
  emblem: {
    water, works,
    units: [
      unit('australian', 'infantry', 3500, -800, 2400, 600, AL, 'aus-3rd-division', 'Australian 3rd Division, out of the line with the Australian Corps after 5 October'),
      unit('australian', 'infantry', 300, 1100, 2000, 600, AL, 'aus-5th-division', 'Australian 5th Division, out of the line with the Australian Corps after 5 October'),
      unit('american', 'infantry', 4300, -3600, 2400, 700, 70, 'us-27th-division', 'US 27th Division, still west of the main line in the north'),
      unit('american', 'infantry', -1700, 1000, 1600, 600, AL, 'us-30th-division', 'US 30th Division, holding the ground it won by Bellicourt and Nauroy'),
      unit('british', 'infantry', 1300, 3900, 2000, 600, AL, 'br-46th-division', '46th Division under Gerald Boyd, attacking the Beaurevoir Line on 2 October'),
      unit('british', 'infantry', -1000, 3900, 2000, 600, AL, 'br-32nd-division', '32nd Division, attacking the Beaurevoir Line on 2 October'),
      unit('british', 'infantry', -6000, 3600, 1600, 600, 45, 'br-1st-division', '1st Division, meeting the 32nd on top of the Le Tronquoy tunnel on 30 September'),
      unit('australian', 'infantry', 900, 7900, 2000, 600, AL, 'aus-2nd-division', 'Australian 2nd Division: Montbrehain taken on 5 October'),
      unit('british', 'infantry', 4600, 6200, 2000, 600, AL, 'br-25th-division', '25th Division: Beaurevoir taken on 5/6 October'),
      unit('german', 'infantry', 1600, 5000, 7000, 500, 265, 'beaurevoir-line', 'German 2nd Army in the Beaurevoir Line, breached on 2 October'),
    ],
    arrows: [
      arrow('british', [[-3200, 3100], [-4300, 3700], [-5200, 4200]], 140, 'br-32nd-division-14th-brigade', 'The 32nd Division’s 14th Brigade fights south along the canal to the Le Tronquoy tunnel, 30 September'),
      arrow('british', [[-7800, 1600], [-7000, 2600], [-6300, 3300]], 140, 'br-1st-division-advance', 'The 1st Division advances to the Le Tronquoy tunnel, 30 September'),
      arrow('british', [[1300, 4300], [1400, 4900], [1500, 5500]], 180, 'br-46th-32nd-divisions-attack', 'The 46th and 32nd Divisions attack the Beaurevoir Line, 2 October'),
      arrow('australian', [[300, -3600], [400, 2000], [600, 5000], [850, 7500]], 180, 'aus-2nd-division-advance', 'The Australian 2nd Division comes up from reserve and takes Montbrehain, 5 October'),
      arrow('british', [[5500, 1500], [5200, 3500], [4800, 5800]], 160, 'br-25th-division-advance', 'The 25th Division enters the line and takes Beaurevoir, 5/6 October'),
      arrow('german', [[2500, 5500], [2700, 7000], [3000, 9300]], 160, 'beaurevoir-line-retreat', 'The Germans lose the Beaurevoir Line and the villages behind it', 'dashed'),
    ],
    clashes: [{ at: P(1400, 4450), size: 400 }, { at: P(4600, 5550), size: 350 }, { at: P(-1000, 4450), size: 350 }],
  },
  markers: {
    [`${P2}-montbrehain`]: { lnglat: montbrehain, icon: 'map-pin', color: 'australian', label: 'Montbrehain', note: 'Taken by the Australians, 5 October' },
    [`${P2}-monash`]: mark(2400, 8600, 'Monash', 'Australian Corps', 'australian'),
    [`${P2}-braithwaite`]: mark(-2700, 2200, 'Braithwaite', 'IX Corps', 'british'),
    [`${P2}-beaurevoir`]: { lnglat: [3.31, 50.0], icon: 'flag', color: 'british', label: 'Beaurevoir', note: 'Taken by the 25th Division, 5/6 October' },
  },
});

console.log('st-quentin-canal-1918: bbox', JSON.stringify(bbox), 'Bellicourt at', JSON.stringify(P(0, 0)));
