// Writes the three phase pages of the battle of the Chongchon, 25 – 28 November 1950: page.yaml and markers.yaml.
// Change them here and run it again: `node content/korea-chosin-and-the-chinese/.plans/chongchon-1950.mjs` from the
// repo root.
//
// The plan is .plan/030-the-great-attack/battles/chongchon-1950.yaml, and the claims are those of research/030.yaml.
// A block stands where its unit is at the end of the phase, and an arrow shows how it came there or whom it struck.
//
// The ground: the Chongchon, the Kuryong and the Taeryong from battles/chongchon-1950-ground.geojson. The Paengnyong
// was found in no data: its line is an estimate, from the Chongchon north of Chinaman's Hat to the east.
//
// Places: Kujang-dong, Somin-dong, Chinaman's Hat, Yongsan-dong and Ipsok at the coordinates of Wikipedia's article on
// the battle. Mossman puts Yongsan-dong midway between the Taeryong and the Kuryong, which fits them and not the place
// east of the Kuryong that section 020 uses. His four miles from the 25th Division's old line to Ipsok fit as well.
// Yongbyon, Pakchon, Kunu-ri and Pugwon are as in pages020.mjs, pages030.mjs and zones.mjs.
//
// Reconstructions: each point of a unit within the ground the sources give it, and every width and depth, which are
// chosen to read on the map. The South Korean 3rd Regiment's place under Colonel Peploe on 26 November is given by no
// source. The Chinese units whose names the plan infers for a move are marked there.
//
// Frames: the first phase closes on the US 2nd Division, so that battalions can be read. The US 25th Division is
// drawn from the second phase, where its line moves, and the US 24th Division on the third, in the bridgehead: at
// Chongju it is far outside the second phase's field and hardly fought. The texts carry what a frame leaves out.
//
// Markers left out, because on a phone they hide the blocks that stand on their places: Chinaman's Hat, where the
// Chinese block is on the hill itself, and on the third phase Pugwon and Kunu-ri, where the 2nd Division gathers, and
// Kujang-dong, beside the Chinese block that follows the rear guard.
//
// The third phase: the 2nd Division's way is the valley road on the east bank, by Pugwon to Kunu-ri. It is drawn in two
// parts, since the Chinese who follow and the rear battalion stand on the road between them.
//
// The second phase: an attack ends on the line it struck. The old line of the 25th Division lies four miles north of
// Ipsok, and that of the 38th Infantry is the arc round Somin-dong of the first phase. The divisions of the 39th Army
// stand before the old line, since no source says how far they had followed by dusk.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/030-the-great-attack';

const COLOR = { us: 'usa', sk: 'south-korea', cn: 'china' };
const unit = (side, type, at, width, depth, facing, id, name) => ({ side: COLOR[side], type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side: COLOR[side], path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'map-pin', rank) => ({ lnglat, icon, color, label, note, ...(rank ? { rank } : {}) });

const P = {
  hat: [126.08, 39.9093], kujang: [126.032, 39.865], somin: [126.169, 39.88], ipsok: [125.8156, 39.8866],
  yongsan: [125.69, 39.8266], pakchon: [125.582, 39.723], pugwon: [125.917, 39.758], kunuri: [125.89, 39.702],
};

// --- the water ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/030-the-great-attack/battles/chongchon-1950-ground.geojson'), 'utf8'));
// Whole rivers put the page over kitap's budget of 250 KB. So a river is cut outside what any screen shows as the phase
// opens, and its points are thinned by less than a pixel. A tall phone shows far more than the bbox: a cut at the bbox
// leaves the rivers ending in mid-map.
const SCREENS = [[792, 818, 40, 40], [1116, 987, 40, 40], [356, 571, 40, 156]]; // pane and padding, as story/validators/view.py
const reach = ([w, s, e, n]) => {
  const flat = Math.cos((s + n) / 2 * Math.PI / 180); // a degree of latitude is 1 / flat degrees of longitude on the screen
  const half = SCREENS.map(([pw, ph, px, py]) => {
    const k = Math.min((pw - 2 * px) / (e - w), (ph - 2 * py) * flat / (n - s));
    return [pw / k / 2, ph * flat / k / 2];
  });
  const [dx, dy] = [0, 1].map(i => 1.05 * Math.max(...half.map(h => h[i])));
  return [(w + e) / 2 - dx, (s + n) / 2 - dy, (w + e) / 2 + dx, (s + n) / 2 + dy];
};
// Douglas and Peucker: a point goes where the line without it passes within `by` degrees
const thin = (pts, by) => {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], len = dx * dx + dy * dy;
  let far = 0, at = 0;
  pts.slice(1, -1).forEach((p, i) => {
    const t = len ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len)) : 0;
    const d = Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
    if (d > far) [far, at] = [d, i + 1];
  });
  return far <= by ? [a, b] : [...thin(pts.slice(0, at + 1), by).slice(0, -1), ...thin(pts.slice(at), by)];
};
const cut = (pts, bbox) => {
  const [w, s, e, n] = reach(bbox);
  const near = ([x, y]) => x > w && x < e && y > s && y < n;
  const runs = [];
  let run = null;
  pts.forEach((p, i) => {
    if (near(p) || (i && near(pts[i - 1])) || (i + 1 < pts.length && near(pts[i + 1]))) {
      if (!run) runs.push(run = []);
      run.push(p);
    } else run = null;
  });
  return runs.filter(r => r.length > 1).map(r => thin(r, (bbox[2] - bbox[0]) / 2500));
};
const river = (name, id, label, width, box) => ground.features
  .filter(f => f.properties.names.includes(name) && f.geometry.coordinates.length > 2)
  .flatMap(f => cut(f.geometry.coordinates, box).map(pts => ({ path: pts, width, id, name: label })));
const water = (w, box) => [
  ...river('Cheongcheon River', 'chongchon-river', 'The Chongchon', w, box),
  ...river('Guryong River', 'kuryong-river-water', 'The Kuryong', w * 0.7, box),
  ...river('Taeryong', 'taeryong-river', 'The Taeryong', w * 0.7, box),
  { path: [[126.087, 39.931], [126.12, 39.926], [126.155, 39.922], [126.20, 39.924], [126.25, 39.93], [126.32, 39.94]],
    width: w * 0.6, id: 'paengnyong-river', name: 'The Paengnyong; its course is approximate' },
];

const SOURCES = {
  mossman: 'Billy C. Mossman, Ebb and Flow, November 1950 – July 1951 (US Army Center of Military History, 1990), ch. IV.',
  gugeler: 'Russell A. Gugeler, Combat Actions in Korea (US Army Center of Military History), Artillery at Kunu-ri.',
  sina: '第二次战役 (The Second Campaign), Sina, 20 June 2000, a Chinese account with no author named.',
  wikipedia: '"Battle of the Ch\'ongch\'on River", Wikipedia.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, from, to, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-chosin-and-the-chinese/.plans/chongchon-1950.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: { from: ${from}, to: ${to} }`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the first night and the day after: to 18.00 on 26 November ---
writePlan(page('030-chongchon-the-first-night', 'The Chongchon: The First Night', '25 – 26 November 1950',
  '1950-11-25', '1950-11-26', ['mossman', 'gugeler', 'wikipedia']), {
  bbox: [125.94, 39.845, 126.27, 40.005],
  emblem: {
    kind: 'battle-plan',
    water: water(260, [125.94, 39.845, 126.27, 40.005]),
    units: [
      unit('us', 'infantry', [126.052, 39.934], 2200, 850, 315, 'us-9th-2nd-battalion', 'US 9th Infantry under Charles Sloane, 2nd Battalion: drawn in from the far north by day'),
      unit('us', 'infantry', [126.024, 39.917], 2200, 850, 315, 'us-9th-3rd-battalion', 'US 9th Infantry under Charles Sloane, 3rd Battalion: pressed back towards the river in the night'),
      unit('us', 'infantry', [125.996, 39.900], 2200, 850, 315, 'us-9th-1st-battalion', 'US 9th Infantry under Charles Sloane, 1st Battalion: hit east of the river in the night, then placed with its regiment'),
      unit('us', 'artillery', [126.055, 39.9035], 1100, 750, 0, 'us-61st-artillery', 'US 61st Field Artillery Battalion: driven from its guns here in the night; they are got back by day, and it moves south'),
      unit('us', 'infantry', [126.067, 39.886], 2300, 850, 20, 'us-23rd-infantry', 'US 23rd Infantry under Paul Freeman: two battalions below Chinaman\'s Hat'),
      unit('us', 'infantry', [126.055, 39.865], 1100, 800, 90, 'us-23rd-infantry', 'US 23rd Infantry under Paul Freeman: its last battalion, about 1.6 km east of Kujang-dong'),
      unit('us', 'infantry', [126.126, 39.906], 2200, 850, 10, 'us-38th-infantry', 'US 38th Infantry under George Peploe: the 2nd Battalion, above the road to Kujang-dong'),
      unit('us', 'infantry', [126.157, 39.900], 2000, 850, 30, 'us-38th-infantry', 'US 38th Infantry under George Peploe: the line bent back on Somin-dong'),
      unit('us', 'infantry', [126.196, 39.870], 2400, 850, 65, 'us-38th-infantry', 'US 38th Infantry under George Peploe: the new flank, facing east'),
      unit('us', 'irregular', [126.196, 39.951], 1000, 800, 0, 'us-38th-company-a', 'US 38th Infantry under George Peploe, Company A: surrounded; only a handful of its men come back'),
      unit('sk', 'infantry', [126.134, 39.869], 1600, 800, 45, 'south-korean-3rd-regiment', 'South Korean 3rd Regiment, come west from the broken corps and now under Peploe'),
      unit('cn', 'infantry', [126.003, 39.966], 2400, 900, 150, 'chinese-120th-west', 'Chinese 120th Division of the 40th Army: one regiment, west of the river'),
      unit('cn', 'infantry', P.hat, 1900, 850, 205, 'chinese-120th-east', 'Chinese 120th Division of the 40th Army: one regiment, on Chinaman\'s Hat with men from west of the river'),
      unit('cn', 'infantry', [126.155, 39.949], 2300, 900, 180, 'chinese-119th-division', 'Chinese 119th Division of the 40th Army: one regiment'),
    ],
    arrows: [
      arrow('us', [[126.066, 39.978], [126.066, 39.962], [126.058, 39.943]], 300, 'us-9th-2nd-battalion', 'The 2nd Battalion is drawn in by day, 26 November', 'dashed'),
      arrow('cn', [[125.995, 39.957], [125.998, 39.94], [126.014, 39.926]], 330, 'chinese-120th-west', 'The Chinese press the 3rd Battalion towards the river'),
      arrow('cn', [[126.018, 39.957], [126.037, 39.928], [126.049, 39.911]], 330, 'chinese-120th-west', 'Others wade the river and strike the guns'),
      arrow('cn', [[126.135, 39.992], [126.118, 39.955], [126.104, 39.926], [126.091, 39.916]], 330, 'chinese-120th-east', 'A second regiment comes down the east bank and through the gap to Chinaman\'s Hat'),
      arrow('cn', [P.hat, [126.079, 39.901], [126.073, 39.892]], 330, 'chinese-120th-east', 'From Chinaman\'s Hat the Chinese strike the 23rd Infantry again'),
      arrow('cn', [[126.158, 39.939], [126.162, 39.923], [126.160, 39.909]], 330, 'chinese-119th-division', 'A third regiment crosses the Paengnyong against the 38th Infantry'),
      arrow('us', [[126.240, 39.918], [126.232, 39.896], [126.208, 39.877]], 300, 'us-38th-infantry', 'The 38th Infantry swings its right back on Somin-dong, 26 November', 'dashed'),
      arrow('sk', [[126.262, 39.885], [126.210, 39.850], [126.147, 39.864]], 300, 'south-korean-3rd-regiment', 'The South Korean 3rd Regiment comes west', 'dashed'),
    ],
    clashes: [{ at: [126.180, 39.951], size: 900 }],
  },
  // pages.yaml gives the ids kujang-dong and somin-dong, which are the lead page's: a page needs ids of its own
  markers: {
    'kujang-dong-26-november': mark(P.kujang, 'Kujang-dong', 'On the valley road, 26 November 1950', 'un-held', 'signpost', 1),
    'somin-dong-26-november': mark(P.somin, 'Somin-dong', 'The line turns here, 26 November 1950', 'un-held', 'shield'),
    'chongchon-the-first-night-sloane': mark([125.973, 39.916], 'Sloane', 'The US 9th Infantry', 'usa', 'user'),
    'chongchon-the-first-night-freeman': mark([126.101, 39.886], 'Freeman', 'The US 23rd Infantry', 'usa', 'user'),
    'chongchon-the-first-night-peploe': mark([126.187, 39.912], 'Peploe', 'The US 38th Infantry', 'usa', 'user'),
  },
});

// --- 2. from dark on 26 November to dusk on the 27th ---
writePlan(page('040-chongchon-pressed-from-two-sides', 'The Chongchon: Pressed from Two Sides', '26 – 27 November 1950',
  '1950-11-26', '1950-11-27', ['mossman', 'wikipedia']), {
  bbox: [125.53, 39.79, 126.27, 39.995],
  emblem: {
    kind: 'battle-plan',
    water: water(380, [125.53, 39.79, 126.27, 39.995]),
    units: [
      unit('sk', 'infantry', [125.640, 39.846], 3200, 1400, 330, 'south-korean-1st-division', 'South Korean 1st Division under Paik Sun-yup, about 8 km behind its old line'),
      unit('us', 'infantry', [125.735, 39.886], 2600, 1400, 0, 'us-35th-infantry', 'US 25th Division: the 35th Infantry, west of the Kuryong'),
      unit('us', 'armour', [125.866, 39.886], 2600, 1400, 0, 'task-force-wilson', 'US 25th Division: Task Force Wilson, on the line through Ipsok'),
      unit('us', 'infantry', [125.915, 39.886], 2600, 1400, 0, 'us-24th-infantry', 'US 25th Division: the 24th Infantry, on the right of the Ipsok line'),
      unit('us', 'infantry', [126.040, 39.925], 2200, 1400, 315, 'us-9th-3rd-battalion', 'US 9th Infantry under Charles Sloane, 3rd Battalion'),
      unit('us', 'infantry', [126.010, 39.907], 2200, 1400, 315, 'us-9th-1st-battalion', 'US 9th Infantry under Charles Sloane, 1st Battalion'),
      unit('us', 'infantry', [125.981, 39.888], 2200, 1400, 315, 'us-2nd-engineers', 'US 2nd Engineers, fighting as infantry beside the 9th'),
      unit('us', 'infantry', [125.975, 39.862], 2200, 1400, 300, 'us-9th-2nd-battalion', 'US 9th Infantry under Charles Sloane, 2nd Battalion: back over the river by evening, on the far left'),
      unit('us', 'infantry', [126.070, 39.885], 2200, 1400, 20, 'us-23rd-infantry', 'US 23rd Infantry under Paul Freeman, back on its ground since dawn'),
      unit('us', 'infantry', [126.101, 39.880], 2200, 1400, 20, 'us-38th-infantry', 'US 38th Infantry under George Peploe, in a ring about 3 km across'),
      unit('sk', 'infantry', [126.108, 39.862], 2200, 1400, 110, 'south-korean-3rd-regiment', 'South Korean 3rd Regiment under George Peploe, in the ring with the 38th Infantry'),
      unit('cn', 'infantry', [125.580, 39.904], 3600, 1500, 150, 'chinese-66th-army', 'Chinese 66th Army, coming down the east side of the Taeryong'),
      unit('cn', 'infantry', [125.722, 39.975], 2800, 1400, 180, 'chinese-117th-division', 'Chinese 117th Division of the 39th Army, held by the 35th Infantry on its old line'),
      unit('cn', 'infantry', [125.845, 39.975], 2600, 1400, 180, 'chinese-115th-division', 'Chinese 115th Division of the 39th Army, east of the Kuryong'),
      unit('cn', 'infantry', [125.895, 39.975], 2600, 1400, 180, 'chinese-116th-division', 'Chinese 116th Division of the 39th Army, east of the Kuryong'),
      unit('cn', 'infantry', [126.004, 39.950], 2600, 1400, 150, 'chinese-120th-west', 'Chinese 40th Army, west of the river'),
      unit('cn', 'infantry', P.hat, 2200, 1400, 205, 'chinese-120th-east', 'Chinese 40th Army, on Chinaman\'s Hat'),
      unit('cn', 'infantry', [126.152, 39.936], 2400, 1400, 180, 'chinese-119th-division', 'Chinese 40th Army, north of the 38th Infantry'),
      unit('cn', 'infantry', [126.246, 39.880], 3200, 1500, 265, 'chinese-38th-army', 'Chinese 38th Army, come from the east'),
    ],
    arrows: [
      arrow('cn', [[125.545, 39.945], [125.560, 39.928], [125.574, 39.913]], 650, 'chinese-66th-army', 'The Chinese 66th Army drives south along the Taeryong'),
      arrow('sk', [[125.598, 39.885], [125.612, 39.869], [125.628, 39.856]], 550, 'south-korean-1st-division', 'The South Koreans fall back about 8 km', 'dashed'),
      arrow('cn', [[125.723, 39.966], [125.727, 39.947]], 600, 'chinese-117th-division', 'The 117th Division attacks the 35th Infantry early on 27 November'),
      arrow('us', [[125.729, 39.942], [125.732, 39.920], [125.735, 39.896]], 550, 'us-35th-infantry', 'The 35th Infantry holds, then goes back with its division', 'dashed'),
      arrow('us', [[125.852, 39.942], [125.858, 39.920], [125.864, 39.896]], 550, 'task-force-wilson', 'Task Force Wilson goes back about 6 km, 27 November', 'dashed'),
      arrow('us', [[125.905, 39.942], [125.910, 39.920], [125.914, 39.896]], 550, 'us-24th-infantry', 'The 24th Infantry goes back with its division', 'dashed'),
      arrow('cn', [[125.846, 39.966], [125.849, 39.947]], 550, 'chinese-115th-division', 'The 115th Division attacks Task Force Wilson, 27 November'),
      arrow('cn', [[125.889, 39.966], [125.866, 39.947]], 550, 'chinese-116th-division', 'The 116th Division attacks beside it'),
      arrow('cn', [[126.014, 39.956], [126.042, 39.950], [126.059, 39.935]], 500, 'chinese-120th-west', 'The Chinese push the 2nd Battalion against the river before midnight'),
      arrow('us', [[126.073, 39.926], [126.048, 39.898], [126.014, 39.872], [125.989, 39.865]], 450, 'us-9th-2nd-battalion', 'The 2nd Battalion fords the river, gathers near Kujang-dong and goes back to the far left', 'dashed'),
      arrow('cn', [P.hat, [126.079, 39.901], [126.074, 39.893]], 500, 'chinese-120th-east', 'The Chinese come off Chinaman\'s Hat after dark on 26 November'),
      arrow('cn', [[126.153, 39.928], [126.155, 39.916], [126.157, 39.905]], 500, 'chinese-119th-division', 'Attacks on the line round Somin-dong from the north through the night and the day'),
      arrow('cn', [[126.236, 39.878], [126.218, 39.875], [126.201, 39.872]], 500, 'chinese-38th-army', 'Attacks on the line round Somin-dong from the east'),
      arrow('us', [P.somin, [126.145, 39.874], [126.118, 39.872]], 450, 'us-38th-infantry', 'The 38th Infantry and the South Korean 3rd Regiment withdraw from Somin-dong into the ring, 27 November', 'dashed'),
    ],
  },
  markers: {
    'kujang-dong-27-november': mark(P.kujang, 'Kujang-dong', 'American, 27 November 1950', 'un-held', 'signpost', 1),
    'somin-dong-27-november': mark(P.somin, 'Somin-dong', 'Lost, 27 November 1950', 'china', 'flag'),
    'ipsok-27-november': mark(P.ipsok, 'Ipsok', 'The new American line, 27 November 1950', 'un-held', 'shield'),
  },
});

// --- 3. from midnight on 27 November to midnight on the 28th ---
writePlan(page('050-chongchon-back-down-the-valley', 'The Chongchon: Back down the Valley', '27 – 28 November 1950',
  '1950-11-27', '1950-11-28', ['mossman', 'sina', 'wikipedia']), {
  bbox: [125.5, 39.665, 126.12, 39.92],
  emblem: {
    kind: 'battle-plan',
    water: water(360, [125.5, 39.665, 126.12, 39.92]),
    units: [
      unit('us', 'infantry', [125.532, 39.746], 3000, 1200, 330, 'us-24th-division', 'US 24th Division, in the bridgehead west of the Taeryong and by Pakchon'),
      unit('sk', 'infantry', [125.624, 39.820], 2200, 1170, 0, 'south-korean-1st-division', 'South Korean 1st Division under Paik Sun-yup, covering the withdrawal'),
      unit('us', 'infantry', [125.712, 39.772], 2200, 1170, 0, 'us-35th-infantry', 'US 25th Division: the 35th Infantry, in the bridgehead west of the Kuryong'),
      unit('us', 'infantry', [125.797, 39.789], 2600, 1170, 0, 'us-27th-infantry', 'US 25th Division: the 27th Infantry, in the bridgehead'),
      unit('us', 'infantry', [125.852, 39.789], 2600, 1170, 0, 'us-24th-infantry', 'US 25th Division: the 24th Infantry, at the right end of the bridgehead'),
      unit('us', 'infantry', [125.900, 39.786], 1900, 1170, 0, 'us-9th-1st-battalion', 'US 9th Infantry under Charles Sloane, 1st Battalion, west of the river opposite Pugwon'),
      unit('us', 'infantry', [125.943, 39.772], 1900, 1170, 45, 'us-9th-2nd-battalion', 'US 9th Infantry under Charles Sloane, 2nd Battalion: the rear battalion, about 1.6 km above Pugwon, pushed back from about midnight'),
      unit('us', 'infantry', [125.906, 39.738], 1900, 1170, 30, 'us-9th-3rd-battalion', 'US 9th Infantry under Charles Sloane, 3rd Battalion, below Pugwon'),
      unit('us', 'infantry', [125.938, 39.727], 1900, 1170, 30, 'us-23rd-infantry', 'US 23rd Infantry under Paul Freeman: the rear guard, through the 9th Infantry by 23.30'),
      unit('us', 'infantry', [125.912, 39.697], 2000, 1170, 30, 'us-38th-infantry', 'US 38th Infantry under George Peploe, near Kunu-ri since 20.00'),
      unit('sk', 'infantry', [125.945, 39.690], 1900, 1170, 30, 'south-korean-3rd-regiment', 'South Korean 3rd Regiment under George Peploe, come down with the 38th Infantry'),
      unit('cn', 'infantry', [125.640, 39.856], 3400, 1250, 160, 'chinese-66th-army', 'Chinese 66th Army, between the Taeryong and the Kuryong'),
      unit('cn', 'infantry', [125.735, 39.858], 2800, 1200, 190, 'chinese-117th-division', 'Chinese 39th Army, west of the Kuryong'),
      unit('cn', 'infantry', [125.972, 39.858], 2600, 1170, 120, 'chinese-120th-west', 'Chinese troops west of the Chongchon'),
      unit('cn', 'infantry', [126.014, 39.826], 2200, 1170, 215, 'chinese-120th-east', 'Chinese 40th Army, close behind the American rear guard'),
      unit('cn', 'infantry', [126.046, 39.893], 2400, 1170, 200, 'chinese-119th-division', 'Chinese troops coming on Kujang-dong from the north'),
      unit('cn', 'infantry', [126.084, 39.862], 2800, 1200, 270, 'chinese-38th-army', 'Chinese troops coming on Kujang-dong from the east'),
    ],
    arrows: [
      arrow('cn', [[125.652, 39.848], [125.668, 39.840], [125.681, 39.832]], 550, 'chinese-66th-army', 'The Chinese 66th Army takes Yongsan-dong by dawn on 28 November'),
      arrow('us', [[125.765, 39.880], [125.712, 39.850], [125.700, 39.824], [125.745, 39.815], [125.795, 39.818], [125.775, 39.800], [125.727, 39.780]], 450, 'us-35th-infantry', 'The 35th Infantry fights its way out through Yongsan-dong, gathers at Yongbyon and goes back to the bridgehead', 'dashed'),
      arrow('sk', [[125.639, 39.820], [125.658, 39.822], [125.677, 39.825]], 450, 'south-korean-1st-division', 'The South Koreans win back the crossroads at Yongsan-dong by day, 28 November'),
      arrow('us', [[125.880, 39.880], [125.868, 39.840], [125.855, 39.799]], 450, 'us-24th-infantry', 'The US 25th Division goes back to the bridgehead, 28 November', 'dashed'),
      arrow('cn', [[125.985, 39.855], [125.998, 39.851]], 450, 'chinese-120th-west', 'Two Chinese regiments push the Americans off the west bank'),
      arrow('us', [[125.988, 39.874], [126.006, 39.876], [126.022, 39.872]], 400, 'us-2nd-engineers', 'The 2nd Engineers and a battalion of the 9th Infantry go back over the river in the night', 'dashed'),
      arrow('us', [[126.036, 39.861], [126.031, 39.849], [126.024, 39.8385]], 450, 'us-38th-infantry', 'The US 2nd Division leaves Kujang-dong down the valley road, 28 November', 'dashed'),
      arrow('us', [[125.932, 39.7645], [125.917, 39.758], [125.900, 39.752], [125.888, 39.743], [125.886, 39.725], [125.891, 39.708]], 450, 'us-38th-infantry', 'The US 2nd Division comes down the valley road by Pugwon to Kunu-ri, 28 November', 'dashed'),
      arrow('cn', [[126.002, 39.817], [125.975, 39.800], [125.953, 39.781]], 500, 'chinese-120th-east', 'The Chinese follow down the valley road and strike the rear battalion about midnight'),
    ],
  },
  markers: {
    'yongsan-dong-28-november': mark(P.yongsan, 'Yongsan-dong', 'Lost near dawn, won back 28 November', 'un-held', 'shield', 1),
    'pakchon-28-november': mark(P.pakchon, 'Pakchon', 'American, 28 November 1950', 'un-held', 'shield'),
  },
});
