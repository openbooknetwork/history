// Writes the three phase pages of the battle of the Volturno, 1 October 1860: page.yaml, markers.yaml. Change
// them here and run it again: `node content/expedition-of-the-thousand/.plans/volturno-1860.mjs` from the repo root.
//
// The plan is .plan/060-the-volturno/battles/volturno-1860.yaml. The field is the plain of Capua and the hills east
// of it, from the fortress of Capua to the Arches of the Valley beyond Maddaloni, some 20 km: one bbox holds the
// whole line on every phase. The places stand where they are today, as the plan gives them. The Volturno is drawn
// from the plan's ground file (OpenStreetMap, by scripts/ground.mjs), thinned to every second point.
//
// Every width and depth is unknown: none of the sources gives a front. Each is chosen to read on a phone at this
// scale, so the blocks are larger than the men would stand, and no text gives a width. Positions the plan marks a
// reconstruction, and no text speaks of: Von Mechel's and Ruiz's columns on the first phase, drawn at the east and
// north edges; Milbitz's men on the embankment and Medici's in the lower village on the last phase. The place of
// each block inside its village (the guns at the arch, the Sicilians at the amphitheatre, the gap columns by the
// lanes) is set near the place the sources name, apart enough to read.
//
// Frame: origin at Santa Maria Capua Vetere [14.255, 41.083]; u due north, w due east, in metres. The Garibaldini
// at Santa Maria and Sant'Angelo face Capua, north-west (306); Bixio faces north-east toward Von Mechel's road
// from Dugenta; Bronzetti faces north toward Ruiz. The Bourbons out of Capua face south-east (126).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/060-the-volturno';

const f = frame([14.255, 41.083], 0), P = f.p;
const TO_CAPUA = 306, FROM_CAPUA = 126;
const bbox = f.box([[-6000, -5000], [6800, 16000]], 0);

const G = 'garibaldi', B = 'two-sicilies';
// At this scale a phone shows about 76 m a pixel, so no block is less than 500 m deep: it reads as a block, not a line.
const MIN_DEPTH = 500;
const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width: Math.max(width, MIN_DEPTH), depth: Math.max(depth, MIN_DEPTH), facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });

// --- the ground, the same on every phase: the Volturno round Capua and under Monte Tifata ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/060-the-volturno/battles/volturno-1860-ground.geojson'), 'utf8'));
const course = ground.features[0].geometry.coordinates.filter((_, i, a) => i % 2 === 0 || i === a.length - 1);
const water = [{ path: course, width: 90, id: 'volturno', name: 'The Volturno' }];

// --- the units that stand still from phase to phase ---
const archGuns = unit(G, 'artillery', 350, -900, 500, 300, TO_CAPUA, 'arch-guns', 'Two guns under the Roman arch at the entrance of Santa Maria');
const sicilians = unit(G, 'infantry', 1150, -150, 700, 300, TO_CAPUA, 'sicilians', 'Sicilians holding the amphitheatre of ancient Capua, outside Santa Maria');
const milbitzHome = unit(G, 'infantry', -350, 350, 1100, 450, TO_CAPUA, 'milbitz', 'Garibaldini under General Milbitz, holding Santa Maria; Garibaldi with them from early morning');
const bixio = unit(G, 'infantry', -3900, 12100, 2400, 500, 45, 'bixio', 'Garibaldini under Nino Bixio at Maddaloni, 5,653 (Trevelyan) or 5,000 (King)');
const bronzetti = unit(G, 'infantry', 4000, 8400, 700, 400, 0, 'bronzetti', 'Pilade Bronzetti in the castle of Castel Morrone, 283 (Trevelyan) or 300 (King)');
const batteries = unit(B, 'artillery', 1900, -2300, 700, 300, FROM_CAPUA, 'bourbon-batteries', 'Bourbon batteries in the plain before Santa Maria');
const tabacchiFront = unit(B, 'infantry', 1300, -1350, 1100, 400, FROM_CAPUA, 'tabacchi', 'Bourbon columns under General Tabacchi, on the railway embankment and at Sant’Agostino');
const gapColumns = unit(B, 'infantry', 2100, 900, 900, 400, 110, 'gap-columns', 'Bourbon columns in the sunken lanes between Santa Maria and Sant’Angelo; Ritucci commands the attack from Capua');
const turrCaserta = (name) => unit(G, 'infantry', -1000, 6500, 1300, 450, TO_CAPUA, 'turr-reserve', name);

// The page keys the generator owns besides the plan: title, date, when, no zones (a close battle view shows none),
// and the sources of the phase.
const SOURCES = {
  trevelyan: 'G. M. Trevelyan, Garibaldi and the Making of Italy (1911), ch. XII and XIII and appendix L.',
  king: 'Bolton King, A History of Italian Unity, vol. 2 (1899), ch. XXXII.',
  britannica: 'Encyclopaedia Britannica, 11th ed. (1911), "Garibaldi, Giuseppe".',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/expedition-of-the-thousand/.plans/volturno-1860.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, 'when: 1860-10-01', 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the fog: the columns come out of Capua; Santa Maria holds ---
writePlan(page('021-volturno-the-fog', 'The Volturno: the fog', '1 October 1860, before dawn', ['trevelyan']), {
  bbox,
  emblem: {
    water,
    units: [archGuns, sicilians, milbitzHome, batteries, tabacchiFront, gapColumns, bixio, bronzetti,
      unit(G, 'infantry', 3500, 1500, 1800, 500, 290, 'medici', 'Garibaldini under Giacomo Medici in Sant’Angelo and on Monte Tifata, 4,000 (Trevelyan)'),
      turrCaserta('The reserve under István Türr at Caserta, sending parts of it to Santa Maria'),
      unit(B, 'infantry', 5200, 8900, 1000, 400, 180, 'ruiz', 'Bourbon column under General Ruiz in the hills, 5,000 (Trevelyan) or 4,000 (King)'),
      unit(B, 'infantry', 1900, 14700, 1100, 400, 225, 'von-mechel', 'Swiss column under Johann Lukas von Mechel on the road from Dugenta: 3,000 in the attack (Trevelyan), 8,000 (King)'),
    ],
    arrows: [
      arrow(B, [[2600, -3500], [2500, -1200], [2150, 350]], 200, 'gap-columns-advance', 'Bourbon columns climb the sunken lanes into the gap between Santa Maria and Sant’Angelo'),
      arrow(B, [[2300, -3600], [1900, -2700], [1450, -1600]], 200, 'tabacchi-advance', 'Tabacchi’s columns rout the posts at the cemetery and San Tammaro and seize the embankment'),
      arrow(G, [[-1000, 5700], [-900, 3200], [-500, 1000]], 200, 'turr-feeds', 'Türr sends parts of the reserve from Caserta to Milbitz by rail and road'),
      arrow(G, [[450, -1200], [1300, -1900]], 120, 'arch-guns-fire', 'The guns under the arch begin their ten hours’ duel with the Bourbon batteries', 'fire'),
    ],
    clashes: [{ at: P(1250, -800), size: 450 }],
  },
  markers: {
    'volturno-the-fog-milbitz': mark(-1000, -600, 'Milbitz, Garibaldi', 'Hold Santa Maria', G),
    'volturno-the-fog-tabacchi': mark(1000, -2700, 'Tabacchi', 'Seizes the embankment', B),
    'volturno-the-fog-medici': mark(4500, 300, 'Medici', 'Sant’Angelo and Monte Tifata', G),
    'volturno-the-fog-turr': mark(-1900, 6500, 'Türr', 'The reserve at Caserta', G),
    'volturno-the-fog-bronzetti': mark(3000, 8400, 'Bronzetti', 'In the castle', G),
    'volturno-the-fog-bixio': mark(-5000, 12100, 'Bixio', 'At Maddaloni', G),
  },
});

// --- 2. the hills: Sant'Angelo, Castel Morrone and Maddaloni ---
writePlan(page('022-volturno-the-hills', 'The Volturno: Sant\'Angelo, Castel Morrone and Maddaloni', '1 October 1860, morning', ['trevelyan', 'king']), {
  bbox,
  emblem: {
    water,
    units: [archGuns, sicilians, milbitzHome, batteries, tabacchiFront, gapColumns, bixio, bronzetti,
      unit(G, 'infantry', 3600, 1700, 1800, 500, 290, 'medici', 'Garibaldini under Giacomo Medici, 4,000 (Trevelyan), holding the upper village of Sant’Angelo and charging with the bayonet; Garibaldi leads them'),
      unit(B, 'infantry', 3500, -700, 1000, 400, 100, 'sant-angelo-columns', 'Bourbon columns in the lower part of Sant’Angelo, after storming the battery on the Capua road'),
      unit(B, 'infantry', 4500, 2600, 1100, 400, 180, 'tifata-column', 'Bourbon column climbing the wooded slopes of Monte Tifata'),
      unit(B, 'infantry', 5000, 8400, 1000, 400, 180, 'ruiz', 'Bourbon column under General Ruiz, held before Castel Morrone: 5,000 (Trevelyan) or 4,000 (King)'),
      unit(B, 'infantry', 900, 15200, 1100, 400, 225, 'von-mechel', 'Swiss column under Johann Lukas von Mechel, beaten off from the Arches of the Valley: 3,000 in the attack (Trevelyan), 8,000 (King)'),
    ],
    arrows: [
      arrow(B, [[3300, -3200], [3500, -2300], [3500, -1250]], 200, 'sant-angelo-assault', 'Bourbon columns storm the forward battery on the Capua road and pour into the lower village'),
      arrow(B, [[5900, 2300], [5400, 2500], [4800, 2600]], 200, 'tifata-climb', 'A Bourbon column crosses the Volturno by the ferries and climbs Monte Tifata'),
      arrow(B, [[6300, 9300], [5800, 8800], [5250, 8450]], 200, 'ruiz-attack', 'Ruiz’s column comes on through the hills against Castel Morrone'),
      arrow(B, [[1200, 15000], [-600, 14500], [-2100, 13700]], 220, 'von-mechel-attack', 'At six in the morning the Swiss climb Monte Longano and storm the Mills at the end of the aqueduct'),
      arrow(B, [[-2500, 14300], [-1300, 15100], [500, 15400]], 220, 'von-mechel-retreat', 'Von Mechel’s column, beaten off by Bixio, falls back', 'dashed'),
    ],
    clashes: [
      { at: P(3550, 0), size: 450 },
      { at: P(4100, 2550), size: 400 },
      { at: P(4500, 8400), size: 400 },
      { at: P(1250, -800), size: 400 },
    ],
  },
  markers: {
    'volturno-the-hills-medici': mark(2600, 2400, 'Garibaldi, Medici', 'Charge after charge', G),
    'volturno-the-hills-bronzetti': mark(3000, 8400, 'Bronzetti', 'Holds the castle', G),
    'volturno-the-hills-ruiz': mark(5500, 10000, 'Ruiz', 'Held at Castel Morrone', B),
    'volturno-the-hills-bixio': mark(-5000, 12100, 'Bixio', 'Beats off the Swiss', G),
    'volturno-the-hills-von-mechel': mark(1900, 16000, 'von Mechel', 'Falls back', B),
    'volturno-the-hills-milbitz': mark(-1000, -600, 'Milbitz', 'Holds Santa Maria', G),
  },
});

// --- 3. the counterstroke: the last reserves go in, and the Bourbons fall back into Capua ---
writePlan(page('023-volturno-the-counterstroke', 'The Volturno: the counterstroke', '1 October 1860, afternoon', ['trevelyan', 'king', 'britannica']), {
  bbox,
  emblem: {
    water,
    units: [archGuns, sicilians, bixio,
      unit(G, 'infantry', 1400, -1200, 1100, 450, TO_CAPUA, 'milbitz', 'Garibaldini under General Milbitz, forward on the ground before Santa Maria'),
      unit(G, 'infantry', 2300, 900, 1300, 450, 340, 'turr-reserve', 'The last reserves under István Türr, led out of Santa Maria by Garibaldi up the road to Sant’Angelo'),
      unit(G, 'infantry', 3550, -150, 1600, 500, 290, 'medici', 'Garibaldini under Giacomo Medici, out of the upper village and through the lower one'),
      unit(B, 'infantry', 2350, -3200, 900, 400, FROM_CAPUA, 'tabacchi', 'Tabacchi’s columns falling back into Capua'),
      unit(B, 'infantry', 3100, -2600, 900, 400, FROM_CAPUA, 'gap-columns', 'The Bourbon columns of the gap falling back into Capua'),
      unit(B, 'infantry', 3700, -1950, 900, 400, FROM_CAPUA, 'sant-angelo-columns', 'The Bourbon columns of Sant’Angelo falling back into Capua'),
    ],
    arrows: [
      arrow(G, [[-1000, 5700], [-800, 3000], [-300, 1000]], 220, 'turr-to-santa-maria', 'Türr brings the last reserves from Caserta to Santa Maria in the afternoon'),
      arrow(G, [[300, 600], [1000, 800], [1700, 900]], 200, 'turr-out', 'Garibaldi leads the reserves north out of Santa Maria and clears the road to Sant’Angelo'),
      arrow(B, [[1500, -1900], [1900, -2600], [2350, -3300]], 200, 'tabacchi-back', 'Tabacchi’s columns fall back across the plain into Capua', 'dashed'),
      arrow(B, [[2300, 300], [2700, -1100], [3100, -2600]], 200, 'gap-columns-back', 'The columns of the gap fall back across the plain into Capua', 'dashed'),
      arrow(B, [[3400, -1100], [3600, -1500], [3800, -2000]], 180, 'sant-angelo-back', 'The columns of Sant’Angelo fall back into Capua', 'dashed'),
    ],
  },
  markers: {
    'volturno-the-counterstroke-turr': mark(2400, 2300, 'Garibaldi, Türr', 'The last reserves go in', G),
    'volturno-the-counterstroke-milbitz': mark(500, -2200, 'Milbitz', 'Santa Maria holds', G),
    'volturno-the-counterstroke-medici': mark(4700, 800, 'Medici', 'Sant’Angelo', G),
    'volturno-the-counterstroke-tabacchi': mark(1600, -4300, 'Tabacchi', 'Back into Capua', B),
    'volturno-the-counterstroke-bixio': mark(-5000, 12100, 'Bixio', 'Holds Maddaloni', G),
  },
});

console.log('volturno-1860: bbox', JSON.stringify(bbox), 'Santa Maria at', JSON.stringify(P(0, 0)));
