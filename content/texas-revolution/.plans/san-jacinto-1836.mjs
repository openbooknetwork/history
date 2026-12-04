// Writes the three phase pages of the battle of San Jacinto, 21 April 1836: page.yaml, markers.yaml. Change them
// here and run it again: `node content/texas-revolution/.plans/san-jacinto-1836.mjs` from the repo root.
//
// The plan is .plan/060-san-jacinto/battles/san-jacinto-1836.yaml. The two camps stand where the lead page's
// markers put them: the Texian grove on Buffalo Bayou about [-95.088, 29.755], the Mexican camp on its rise by the
// bay about [-95.078, 29.747], some 1.3 km apart, inside the range the sources give (060.6). The line between them
// runs south-east, so the frame's w runs from the Texians (face 133) to the Mexicans (face 313); the compass
// bearing is a reconstruction, as the plan says. No source gives the width of either line: the widths here are
// chosen to read on the map and no text gives them. The island of timber on the Texian left front, the skirt of
// timber on the Mexican right, the breastwork on the Mexican left with its gap for the gun, and the places of Cos's
// men, of Luelmo's reserve and of Almonte's column are drawn from the sources' words; their exact places are a
// reconstruction. Peggy Lake no longer exists (060.24): it is drawn as an estimate, behind the camp to its rear
// and right, south-east of the breastwork. The San Jacinto River and Buffalo Bayou come from the ground file, as
// the ship channel of today. San Jacinto Bay was asked of the ground tool and not found, and no move of the plan
// reaches it, so it is not drawn.
//
// Frame: origin midway between the camps, u along bearing 43 (the Texian left and the Mexican right at +u), w
// along 133, from the Texian grove (w about -650) to the Mexican camp (w about +650).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/060-san-jacinto';

const f = frame([-95.083, 29.751], 43), P = f.p, TX = f.face(90), MX = f.face(270);
// HELD is what moves: the Texian start, the Mexican horsemen fleeing west, Peggy Lake and Almonte. The water is cut
// to a box around it; the bbox itself is drawn tight round the camp, the Texian line and Peggy Lake, so the blocks
// read on a phone.
const HELD = [[-650, -480], [480, -480], [-1250, 120], [-1200, 420], [-800, 760], [-250, 1100], [350, 2160], [950, 1500], [900, 600]];
const bbox = [-95.091, 29.738, -95.062, 29.758];

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/060-san-jacinto/battles/san-jacinto-1836-ground.geojson'), 'utf8'));
// The ground file's lines run far past the field: each is cut to a box some 1.5 km wider than the bbox, so the
// water runs to the edge of the frame, keeping its one run inside it.
const clip = (pts, [w, s, e, n]) => {
  const inside = ([x, y]) => x >= w && x <= e && y >= s && y <= n;
  const cut = (a, b) => {   // the point where a (inside) to b (outside) leaves the box
    let t = 1;
    for (const [d, lo, hi, v] of [[b[0] - a[0], w, e, a[0]], [b[1] - a[1], s, n, a[1]]]) {
      if (d > 0) t = Math.min(t, (hi - v) / d);
      if (d < 0) t = Math.min(t, (lo - v) / d);
    }
    return [+(a[0] + t * (b[0] - a[0])).toFixed(5), +(a[1] + t * (b[1] - a[1])).toFixed(5)];
  };
  const out = [];
  pts.forEach((p, i) => {
    if (!inside(p)) return;
    if (i > 0 && !inside(pts[i - 1])) out.push(cut(p, pts[i - 1]));
    out.push(p);
    if (i < pts.length - 1 && !inside(pts[i + 1])) out.push(cut(p, pts[i + 1]));
  });
  return out;
};
const line = name => clip(ground.features.find(x => x.properties.names.includes(name)).geometry.coordinates, f.box(HELD, 1500));
const ellipse = (cu, cw, ru, rw, n = 24) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (2 * Math.PI * i) / n;
  return P(cu + ru * Math.cos(a), cw + rw * Math.sin(a));
});
const water = [
  { path: line('San Jacinto River'), width: 150, id: 'san-jacinto-river', name: 'The San Jacinto River' },
  { path: line('Buffalo Bayou'), width: 90, id: 'buffalo-bayou', name: 'Buffalo Bayou' },
  { area: ellipse(350, 1500, 450, 220), id: 'peggy-lake', name: 'Peggy Lake, the lagoon and marsh behind the Mexican camp' },
];
const works = [
  { side: 'mexico', path: f.path([[-560, 450], [-280, 450]]), width: 30, id: 'breastwork', name: 'The Mexican breastwork of pack saddles, baggage and brush, about five feet high' },
  { side: 'mexico', path: f.path([[-220, 450], [-60, 450]]), width: 30, id: 'breastwork', name: 'The Mexican breastwork of pack saddles, baggage and brush, about five feet high' },
];
const island = unit('neutral', 'irregular', 520, -50, 300, 250, TX, 'island-of-timber', 'The island of timber on the Texian left front');
const skirt = unit('neutral', 'irregular', 650, 430, 350, 220, MX, 'skirt-of-timber', 'The skirt of timber on the Mexican right');

// The units, under the plan's ids.
const T = {
  second: (u, w, name) => unit('texas', 'infantry', u, w, 240, 120, TX, 'second-regiment', name ?? 'Texian 2nd Regiment under Sherman, the left wing'),
  seguin: (u, w, name) => unit('texas', 'infantry', u, w, 120, 110, TX, 'seguin-company', name ?? 'Juan Seguín’s company of Tejanos, in the left wing'),
  first: (u, w, name) => unit('texas', 'infantry', u, w, 320, 120, TX, 'first-regiment', name ?? 'Texian 1st Regiment under Burleson, the centre'),
  guns: (u, w, name) => unit('texas', 'artillery', u, w, 110, 110, TX, 'twin-sisters', name ?? 'The Twin Sisters, two guns under Hockley'),
  regulars: (u, w, name) => unit('texas', 'infantry', u, w, 160, 120, TX, 'regulars', name ?? 'Four companies of regulars under Millard, beside the guns'),
  cavalry: (u, w, name) => unit('texas', 'cavalry', u, w, 180, 120, TX, 'texian-cavalry', name ?? 'Texian cavalry under Lamar, 61 men'),
};
const M = {
  chosen: (u, w, name, facing = MX) => unit('mexico', 'infantry', u, w, 160, 120, facing, 'chosen-companies', name ?? 'Three chosen companies, holding the wood on the Mexican right'),
  matamoros: (u, w, name, facing = MX) => unit('mexico', 'infantry', u, w, 380, 120, facing, 'matamoros-battalion', name ?? 'The Matamoros battalion, the Mexican centre'),
  gun: (u, w, name) => unit('mexico', 'artillery', u, w, 110, 110, MX, 'mexican-gun', name ?? 'The one Mexican gun, in the gap of the breastwork'),
  cavalry: (u, w, name, facing = MX) => unit('mexico', 'cavalry', u, w, 180, 120, facing, 'mexican-cavalry', name ?? 'Mexican cavalry, covering the gun on the left'),
  luelmo: (u, w, name) => unit('mexico', 'infantry', u, w, 160, 120, MX, 'luelmo-reserve', name ?? 'The reserve column under Luelmo'),
  cos: (u, w, name) => unit('mexico', 'infantry', u, w, 300, 120, MX, 'cos-reinforcement', name ?? 'Cos’s men, 400 to 540 strong, resting with arms stacked'),
  almonte: (u, w, name) => unit('mexico', 'infantry', u, w, 300, 120, MX, 'almonte-column', name ?? 'Almonte’s column, 400 or 500 men'),
};

// The page keys the generator owns besides the plan: title, date, when, no zones (a close battle view shows
// none), and the sources of the phase.
const SOURCES = {
  barker: 'Eugene C. Barker, "The San Jacinto Campaign", Quarterly of the Texas State Historical Association 4 (1901)',
  kemp: 'L. W. Kemp and Ed Kilman, The Battle of San Jacinto and the San Jacinto Campaign (1947)',
  santaAnna: 'Antonio López de Santa Anna, Manifesto (1837), in Carlos E. Castañeda, ed., The Mexican Side of the Texan Revolution (1928)',
  bancroft: 'Hubert Howe Bancroft, History of the North Mexican States and Texas, vol. 2 (1889)',
  seguin: 'Juan N. Seguín, Personal Memoirs (1858)',
  winters: 'J. W. Winters, "An Account of the Battle of San Jacinto", Quarterly of the Texas State Historical Association 6 (1902)',
  rives: 'G. L. Rives, The United States and Mexico, 1821–1848, vol. 1 (1913)',
};
const q = s => JSON.stringify(s);
function page(dir, title, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/texas-revolution/.plans/san-jacinto-1836.mjs. Change it there and run it again.',
    `title: ${q(title)}`, 'date: "21 April 1836"', 'when: 1836-04-21', 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the charge: the line crosses the prairie unseen, and Sherman takes the wood on the Mexican right ---
writePlan(page('011-san-jacinto-the-charge', 'San Jacinto: the charge', ['kemp', 'barker', 'santaAnna', 'bancroft', 'seguin']), {
  bbox,
  emblem: {
    water, works,
    units: [island, skirt,
      T.second(420, 680, 'Texian 2nd Regiment under Sherman: takes the wood and breaks into the camp first'),
      T.seguin(290, 360), T.first(-10, 280), T.guns(-250, 250), T.regulars(-400, 270),
      T.cavalry(-650, 310),
      M.chosen(720, 800, 'The three chosen companies, driven from the wood on the Mexican right'),
      M.matamoros(80, 540), M.gun(-250, 470), M.cavalry(-470, 700), M.luelmo(-230, 700),
      M.cos(250, 1000, 'Cos’s men, 400 to 540 strong, resting with arms stacked; much of the camp asleep'),
    ],
    arrows: [
      arrow('texas', [[-600, -450], [-660, -100], [-640, 260]], 70, 'texian-cavalry-out', 'The Texian cavalry rides out first, before the Mexican left'),
      arrow('texas', [[430, -400], [330, -80], [380, 250], [420, 560]], 80, 'second-regiment-advance', 'Sherman’s regiment advances under cover of the island of timber and takes the wood'),
      arrow('texas', [[-10, -400], [-10, 240]], 80, 'first-regiment-advance', 'The 1st Regiment crosses the open prairie toward the Mexican centre'),
      arrow('texas', [[-250, 310], [-250, 440]], 60, 'twin-sisters-fire', 'The Twin Sisters fire on the breastwork from 200 yards', 'fire'),
      arrow('mexico', [[640, 560], [690, 660], [720, 730]], 60, 'chosen-companies-driven', 'The chosen companies are driven from the wood', 'dashed'),
    ],
    clashes: [{ at: P(600, 690), size: 160 }],
  },
  markers: {
    'san-jacinto-the-charge-sherman': mark(230, 690, 'Sherman', 'The left wing; first into the camp', 'texas'),
    'san-jacinto-the-charge-seguin': mark(300, 220, 'Seguín', 'His Tejano company, in the left wing', 'texas'),
    'san-jacinto-the-charge-burleson': mark(-10, 140, 'Burleson', 'The 1st Regiment, the centre', 'texas'),
    'san-jacinto-the-charge-hockley': mark(-320, 110, 'Hockley, Millard', 'The guns and the regulars', 'texas'),
    'san-jacinto-the-charge-lamar': mark(-650, 160, 'Lamar', 'The cavalry, on the right', 'texas'),
    'san-jacinto-the-charge-santa-anna': mark(-150, 1000, 'Santa Anna', 'Asleep in the camp', 'mexico'),
  },
});

// --- 2. the rout: the line goes over the breastwork, the camp breaks, the horsemen flee for Vince's Bridge ---
writePlan(page('012-san-jacinto-the-rout', 'San Jacinto: the rout', ['kemp', 'barker', 'santaAnna', 'bancroft']), {
  bbox,
  emblem: {
    water, works,
    units: [island, skirt,
      T.second(480, 780, 'Texian 2nd Regiment under Sherman, in the camp from its right'),
      T.seguin(250, 640, 'Juan Seguín’s company of Tejanos, with the left wing in the camp'),
      T.first(0, 660, 'Texian 1st Regiment under Burleson, over the breastwork in the camp centre'),
      T.guns(-250, 340), T.regulars(-400, 360),
      T.cavalry(-640, 620, 'Texian cavalry under Lamar, 61 men, charging the Mexican left'),
      M.matamoros(20, 900, 'The Matamoros battalion, breaking and fleeing through the camp'),
      M.gun(-250, 470, 'The one Mexican gun, firing from the gap of the breastwork'),
      M.cavalry(-1150, 150, 'Mexican cavalry, fleeing for Vince’s Bridge', 251),
      M.luelmo(-420, 560, 'The reserve under Luelmo, gone forward and dispersed'),
      M.cos(300, 1060, 'Cos’s men; their Aldama battalion is sent up to the Matamoros battalion'),
    ],
    arrows: [
      arrow('mexico', [[250, 1000], [180, 960], [130, 960]], 60, 'aldama-sent-up', 'The Aldama battalion is sent up to the Matamoros battalion'),
      arrow('texas', [[0, 360], [0, 600]], 80, 'first-regiment-over', 'The 1st Regiment goes over the breastwork into the camp centre'),
      arrow('texas', [[-650, 370], [-660, 470], [-640, 560]], 70, 'texian-cavalry-charge', 'The Texian cavalry charges the Mexican left'),
      arrow('mexico', [[40, 960], [120, 1080], [220, 1170]], 70, 'matamoros-flight', 'The Matamoros battalion breaks and flees through the camp', 'dashed'),
      arrow('mexico', [[-470, 700], [-800, 760], [-1050, 450], [-1110, 220]], 70, 'mexican-cavalry-flight', 'The Mexican horsemen flee by the road for Vince’s Bridge, eight miles off', 'dashed'),
    ],
    clashes: [{ at: P(0, 780), size: 160 }, { at: P(-420, 460), size: 120 }, { at: P(-250, 560), size: 120 }],
  },
  markers: {
    'san-jacinto-the-rout-burleson': mark(80, 545, 'Burleson', 'Over the breastwork', 'texas'),
    'san-jacinto-the-rout-lamar': mark(-800, 620, 'Lamar', 'Charges the Mexican left', 'texas'),
    'san-jacinto-the-rout-castrillon': mark(280, 900, 'Castrillón', 'Killed rallying the men', 'mexico', 'skull'),
    'san-jacinto-the-rout-luelmo': mark(-420, 680, 'Luelmo', 'The reserve, dispersed', 'mexico'),
    'san-jacinto-the-rout-cos': mark(520, 1120, 'Cos', 'Sends the Aldama battalion up', 'mexico'),
    'san-jacinto-the-rout-santa-anna': mark(-1150, 300, 'Santa Anna', 'Flees with the horsemen', 'mexico'),
  },
});

// --- 3. Peggy Lake: the killing in the marsh and the lake, and Almonte's surrender ---
writePlan(page('013-san-jacinto-peggy-lake', 'San Jacinto: Peggy Lake', ['kemp', 'barker', 'santaAnna', 'bancroft', 'winters', 'rives']), {
  bbox,
  emblem: {
    water, works,
    units: [island, skirt,
      T.second(620, 1170, 'Texian 2nd Regiment under Sherman'),
      T.seguin(400, 1040, 'Juan Seguín’s company of Tejanos'),
      T.first(0, 1040, 'Texian 1st Regiment under Burleson'),
      M.matamoros(250, 1220, 'Mexican infantry, fleeing down the gully into the marsh and the lake', f.face(90)),
      M.almonte(350, 1950, 'Almonte’s column, 400 or 500 men gathered from the fugitives beyond the morass; it surrenders at the close of day'),
    ],
    arrows: [
      arrow('mexico', [[40, 900], [150, 1060], [240, 1150]], 70, 'flight-to-the-lake', 'The Mexicans flee down the gully toward the lagoon and the marsh', 'dashed'),
      arrow('texas', [[0, 680], [0, 970]], 80, 'first-regiment-follows', 'The Texians follow through the camp'),
      arrow('texas', [[480, 800], [560, 960], [620, 1100]], 80, 'second-regiment-follows', 'The Texians follow to the edge of the marsh'),
      arrow('texas', [[580, 1240], [480, 1400]], 60, 'fire-on-the-lake', 'The Texians fire on the men in the water', 'fire'),
    ],
  },
  markers: {
    'san-jacinto-peggy-lake-lake': mark(880, 1500, 'Peggy Lake', 'The bodies bridge the water', 'mexico', 'skull'),
    'san-jacinto-peggy-lake-houston': mark(-200, 820, 'Houston', 'Cannot stop the killing', 'texas'),
    'san-jacinto-peggy-lake-almonte': mark(350, 2120, 'Almonte', 'Surrenders at the close of day', 'mexico', 'flag'),
  },
});

console.log('san-jacinto-1836: bbox', JSON.stringify(bbox), 'Texian camp at', JSON.stringify(P(0, -650)), 'Mexican camp at', JSON.stringify(P(0, 650)));
