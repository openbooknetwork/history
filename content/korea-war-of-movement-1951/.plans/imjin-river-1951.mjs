// Writes the two phase pages of the Battle of the Imjin River, 22–25 April 1951: page.yaml, markers.yaml. Change them
// here and run it again: `node content/korea-war-of-movement-1951/.plans/imjin-river-1951.mjs` from the repo root.
//
// The plan is .plan/040-the-april-offensive/battles/imjin-river-1951.yaml, and the water its ground file, by
// OpenStreetMap, with the courses of today. Titles and dates come from the section's pages.yaml.
//
// Every point is [lon, lat]. By Wikipedia's coordinates: Castle Hill, Hills 235, 152, 257 and 194; Gamak-san and
// Seolma-ri are those of pages040.mjs. All other places are a reconstruction, by Mossman's distances and the relief:
// Hills 182, 144 and 314, the ford and the underwater bridge, the two pontoon bridges, the new line on Route 11 two
// miles below Hill 257, the pass two miles below Hill 235, the saddle a mile southwest of it, the South Koreans, the
// brigade's command post. Where a hill has a marker, the unit on it stands on the north slope, so both can be read.
//
// A block stands where its unit is when the phase opens or where it fights; the arrows take it on from there. Widths
// of units and of the water are chosen to read on the map: no source gives them.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { planWriter } from '@openbooknetwork/harita/plans';
const yaml = createRequire(path.resolve('package.json'))('js-yaml');

const STORY = 'content/korea-war-of-movement-1951';
const PLAN = `${STORY}/.plan/040-the-april-offensive`;
const SECTION = 'pages/040-the-april-offensive';
const writePlan = planWriter(STORY);
const PAGES = yaml.load(fs.readFileSync(`${PLAN}/pages.yaml`, 'utf8'), { schema: yaml.JSON_SCHEMA });
const q = s => JSON.stringify(s);

const UK = 'commonwealth', UN = 'un-battalions', US = 'usa', ROK = 'south-korea', CN = 'china';
const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, path, width, id, name, style) => ({ side, path, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, icon, color, label, note) => ({ lnglat, icon, color, label, note });
const D = 'dashed';

// --- the water, the same on both pages ---
const ground = JSON.parse(fs.readFileSync(`${PLAN}/battles/imjin-river-1951-ground.geojson`, 'utf8')).features;
const round6 = n => Math.round(n * 1e5) / 1e5;
// The corners of the course are rounded, and it is drawn in short pieces: drawn whole, the sharp turn by Hill 152 fills
// into a false lake.
// A point less than 8 m off the line between its neighbours is left out: it shows at no zoom, and a phone loads it.
const OFF = 8;
function thin(pts) {
  if (pts.length < 3) return pts;
  const m = ([x, y]) => [x * 87700, y * 111000], a = m(pts[0]), b = m(pts.at(-1));
  const d = [b[0] - a[0], b[1] - a[1]], len2 = d[0] ** 2 + d[1] ** 2 || 1;
  let far = 0, at = 0;
  pts.slice(1, -1).forEach((p, i) => {
    const q = m(p), s = Math.max(0, Math.min(1, ((q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1]) / len2));
    const off = Math.hypot(q[0] - a[0] - s * d[0], q[1] - a[1] - s * d[1]);
    if (off > far) { far = off; at = i + 1; }
  });
  return far < OFF ? [pts[0], pts.at(-1)] : [...thin(pts.slice(0, at + 1)).slice(0, -1), ...thin(pts.slice(at))];
}
function course(i) {
  let pts = ground[i].geometry.coordinates;
  for (let n = 0; n < 2; n++) pts = [pts[0], ...pts.slice(1).flatMap((b, k) => {
    const a = pts[k];
    return [0.25, 0.75].map(s => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]);
  }), pts.at(-1)];
  pts = thin(pts.map(p => p.map(round6)).filter(([x, y]) => x > 126.80 && x < 127.11 && y > 37.87 && y < 38.07));
  const pieces = [];
  for (let k = 0; k < pts.length - 1; k += 12) pieces.push(pts.slice(k, k + 14));
  return pieces.filter(x => x.length > 1);
}
const river = (i, width, id, name) => course(i).map(path => ({ path, width, id, name }));
const water = [
  ...river(0, 150, 'imjin', 'The Imjin'),
  ...river(1, 90, 'hantan', 'The Hantan'),
  ...river(2, 25, 'seolma-stream', 'The stream in the valley of Seolma-ri'),
];

const SOURCES = [
  'Billy C. Mossman, Ebb and Flow, November 1950–July 1951',
  'National Army Museum, Battle of the Imjin River',
  "Robert O'Neill, Australia in the Korean War, vol. 2",
];
function page(nnn, id) {
  const p = PAGES.find(x => x.id === id), dir = `${SECTION}/${nnn}-${id}`;
  fs.mkdirSync(`${STORY}/${dir}`, { recursive: true });
  fs.writeFileSync(`${STORY}/${dir}/page.yaml`, [
    `# Written by ${STORY}/.plans/imjin-river-1951.mjs. Change it there and run it again.`,
    `title: ${q(p.title)}`, `date: ${q(p.date)}`, `when: ${p.when}`, 'zones: []', 'routes: []',
    'sources:', ...SOURCES.map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  return dir;
}

// --- 1. the night crossing: the posts of the evening of 22 April, and the moves to the evening of the 23rd ---
writePlan(page('040', 'imjin-river-the-crossing'), {
  bbox: [126.886, 37.910, 127.044, 38.038],
  emblem: {
    kind: 'battle-plan',
    water,
    units: [
      unit(UK, 'infantry', [126.9200, 37.9676], 600, 350, 0, 'gloucesters-a-company', 'A Company of the Gloucesters on Castle Hill, down to 58 fit men near dawn'),
      unit(UK, 'infantry', [126.9340, 37.9605], 600, 350, 0, 'gloucesters-d-company', 'D Company of the Gloucesters, east of the road'),
      unit(UK, 'infantry', [126.9480, 37.9625], 600, 350, 0, 'gloucesters-b-company', 'B Company of the Gloucesters, on the right'),
      unit(UK, 'infantry', [126.9490, 37.9480], 650, 350, 0, 'gloucesters-main-body', 'C Company and the headquarters of the Gloucesters under Carne, whose battalion has 28 officers and 671 men'),
      unit(UK, 'infantry', [126.9755, 37.9935], 600, 350, 315, 'fusiliers-x-company', 'X Company of the Fusiliers, on a hill by the river'),
      unit(UK, 'infantry', [126.9910, 38.0015], 650, 350, 0, 'fusiliers', 'The rest of the Fusiliers'),
      unit(UK, 'infantry', [127.0056, 37.9986], 600, 350, 0, 'fusiliers-z-company', 'Z Company of the Fusiliers on Hill 257'),
      unit(UK, 'infantry', [127.0240, 37.9440], 900, 350, 0, 'ulster-rifles', 'The Ulster Rifles, in reserve on Route 11'),
      unit(UK, 'armour', [127.0110, 37.9440], 650, 350, 0, 'hussars-centurions', 'Centurion tanks of the Hussars, in reserve on Route 11'),
      unit(UN, 'infantry', [126.9463, 38.0035], 800, 350, 315, 'belgian-battalion', 'The Belgian battalion under Crahay on Hill 194'),
      unit(US, 'infantry', [127.0170, 37.9775], 800, 350, 340, 'american-battalion', 'An American battalion under Fred Weyand, sent in on the evening of 23 April'),
      unit(CN, 'infantry', [126.9200, 37.9935], 900, 350, 180, 'chinese-559th-regiment', 'The Chinese 559th Regiment, of the 187th Division'),
      unit(CN, 'infantry', [126.9600, 37.9800], 900, 350, 165, 'chinese-188th-division', 'Troops of the Chinese 187th and 188th Divisions, over the river in the gap on 23 April'),
      unit(CN, 'infantry', [126.9605, 38.0075], 900, 350, 150, 'chinese-187th-division', 'The Chinese 187th Division'),
      unit(CN, 'infantry', [126.9510, 37.9170], 800, 350, 0, 'chinese-at-the-pass', "Chinese on the road behind the Gloucesters, from the afternoon of 23 April"),
    ],
    arrows: [
      arrow(CN, [[126.9235, 37.9905], [126.9255, 37.9830], [126.9230, 37.9715]], 130, 'chinese-559th-regiment', 'The Chinese ford the Imjin, where 16 or 17 Gloucesters lie in ambush, and climb toward Castle Hill'),
      arrow(CN, [[126.9110, 37.9975], [126.8995, 37.9965], [126.9010, 37.9840], [126.9160, 37.9715]], 130, 'chinese-559th-regiment', 'Others cross to the west by a hidden underwater bridge'),
      arrow(CN, [[126.9640, 38.0045], [126.9680, 38.0005], [126.9725, 37.9965]], 130, 'chinese-187th-division', 'Chinese ford the river and drive X Company from its hill'),
      arrow(CN, [[126.9600, 38.0110], [126.9640, 38.0240], [126.9780, 38.0300], [126.9960, 38.0200], [127.0030, 38.0090], [127.0055, 38.0030]], 130, 'chinese-187th-division', 'Chinese pass the Belgians, cross by the bridge and attack Hill 257'),
      arrow(CN, [[126.9610, 37.9775], [126.9660, 37.9620], [126.9695, 37.9480]], 150, 'chinese-188th-division', 'Through 23 April Chinese go into the gap and onto Gamak-san'),
      arrow(CN, [[126.8960, 37.9560], [126.9050, 37.9370], [126.9250, 37.9230], [126.9450, 37.9185]], 130, 'chinese-at-the-pass', 'Chinese come round from the west to the road, 23 April'),
      arrow(UK, [[126.9335, 37.9575], [126.9330, 37.9530], [126.9305, 37.9470]], 90, 'gloucesters-a-company', 'A and D Companies go back to the heights west of the road', D),
      arrow(UK, [[126.9500, 37.9600], [126.9570, 37.9550], [126.9590, 37.9490]], 90, 'gloucesters-b-company', 'B Company goes back beside C Company', D),
      arrow(UK, [[126.9890, 37.9980], [126.9900, 37.9860], [127.0000, 37.9690]], 100, 'fusiliers', 'The Fusiliers draw back to a ridge west of Route 11', D),
      arrow(UK, [[127.0250, 37.9470], [127.0265, 37.9560], [127.0250, 37.9660]], 100, 'ulster-rifles', 'The Ulster Rifles come up east of Route 11'),
      arrow(US, [[127.0165, 37.9805], [127.0150, 37.9880], [127.0095, 37.9930]], 110, 'american-battalion', 'The Americans attack Hill 257 from the south'),
      arrow(UN, [[126.9450, 38.0065], [126.9540, 38.0270], [126.9750, 38.0345], [126.9980, 38.0260], [127.0060, 38.0090], [127.0165, 38.0100], [127.0230, 38.0190], [127.0370, 38.0230]], 90, 'belgian-battalion', 'The Belgians come back over the Imjin and go away to the east', D),
    ],
    clashes: [
      { at: [126.9255, 37.9840], size: 320 },
      { at: [126.9197, 37.9718], size: 320 },
      { at: [126.9735, 37.9955], size: 320 },
      { at: [127.0056, 38.0027], size: 320 },
    ],
  },
  markers: {
    'imjin-river-the-crossing-castle-hill': mark([126.920, 37.964], 'castle', UK, 'Castle Hill', 'Lost near dawn'),
    'imjin-river-the-crossing-seolma-ri': mark([126.9453, 37.9392], 'house', UK, 'Seolma-ri', "Carne's headquarters"),
    'imjin-river-the-crossing-gamak-san': mark([126.9701, 37.9412], 'mountain', CN, 'Gamak-san', 'Empty at first, then Chinese'),
    'imjin-river-the-crossing-hill-194': mark([126.9463, 37.9997], 'flag', UN, 'Hill 194', 'The Belgians'),
    'imjin-river-the-crossing-hill-257': mark([127.0056, 37.995], 'mountain', UK, 'Hill 257', 'Held by Z Company'),
  },
});

// --- 2. Hill 235 and Route 11: from the night of 23 April to the afternoon of the 25th ---
writePlan(page('050', 'imjin-river-hill-235'), {
  bbox: [126.886, 37.900, 127.046, 37.983],
  emblem: {
    kind: 'battle-plan',
    water,
    units: [
      unit(UK, 'infantry', [126.9293, 37.9487], 600, 350, 330, 'gloucesters-main-body', 'The Gloucesters under Carne on Hill 235, about 350 fit men on the evening of 24 April'),
      unit(UK, 'infantry', [126.9382, 37.9462], 550, 350, 0, 'gloucesters-d-company', 'D Company of the Gloucesters, led by Harvey on 25 April, about 100 men'),
      unit(UK, 'infantry', [126.9595, 37.9470], 550, 350, 0, 'gloucesters-b-company', 'B Company of the Gloucesters, alone until morning'),
      unit(UK, 'infantry', [127.0010, 37.9670], 800, 350, 0, 'fusiliers', 'The Fusiliers, west of Route 11'),
      unit(UK, 'infantry', [127.0240, 37.9670], 800, 350, 0, 'ulster-rifles', 'The Ulster Rifles, east of Route 11'),
      unit(UK, 'armour', [127.0130, 37.9530], 600, 350, 0, 'hussars-centurions', 'Centurion tanks of the Hussars on Route 11'),
      unit(UN, 'infantry', [127.0180, 37.9300], 800, 350, 330, 'belgian-battalion', 'The Belgian battalion under Crahay, which covers the withdrawal'),
      unit(UN, 'infantry', [126.9510, 37.9065], 650, 350, 0, 'philippine-battalion', 'The Philippine battalion under Dionisio Ojeda with its light tanks, 24 April'),
      unit(ROK, 'infantry', [126.8980, 37.9165], 800, 350, 20, 'south-korean-12th-regiment', 'The South Korean 12th Regiment, with American tanks'),
      unit(CN, 'infantry', [126.9540, 37.9570], 900, 350, 180, 'chinese-559th-regiment', 'The Chinese 559th Regiment, of the 187th Division'),
      unit(CN, 'infantry', [127.0125, 37.9775], 1100, 350, 180, 'chinese-188th-division', 'The Chinese 188th Division, pressing down Route 11'),
      unit(CN, 'infantry', [126.9860, 37.9450], 900, 350, 90, 'chinese-188th-division', 'Chinese who come down from Gamak-san on 25 April'),
      unit(CN, 'infantry', [126.9420, 37.9180], 550, 350, 110, 'chinese-at-the-pass', 'Chinese on the hills over the pass'),
      unit(CN, 'infantry', [126.9600, 37.9180], 550, 350, 250, 'chinese-at-the-pass', 'Chinese on the hills over the pass'),
      unit(CN, 'infantry', [126.9110, 37.9310], 650, 350, 45, 'chinese-at-the-saddle', 'Chinese machine guns round the saddle'),
    ],
    arrows: [
      arrow(CN, [[126.9530, 37.9545], [126.9515, 37.9520], [126.9500, 37.9485]], 110, 'chinese-559th-regiment', "The Chinese take the top of C Company's hill in the night"),
      arrow(UK, [[126.9490, 37.9455], [126.9420, 37.9430], [126.9335, 37.9440]], 80, 'gloucesters-main-body', 'C Company and the headquarters cross the road to Hill 235', D),
      arrow(UK, [[126.9590, 37.9440], [126.9540, 37.9400], [126.9440, 37.9385], [126.9345, 37.9425]], 80, 'gloucesters-b-company', 'About 20 men of B Company come through to Hill 235', D),
      arrow(UK, [[126.9255, 37.9395], [126.9210, 37.9365], [126.9160, 37.9345]], 80, 'gloucesters-main-body', 'Most of the Gloucesters leave by the valley to the southwest', D),
      arrow(UK, [[126.9380, 37.9485], [126.9330, 37.9565], [126.9220, 37.9590], [126.9110, 37.9560], [126.9050, 37.9440], [126.9020, 37.9320], [126.8995, 37.9200]], 80, 'gloucesters-d-company', 'D Company goes round by the north to the South Koreans', D),
      arrow(UN, [[126.9510, 37.9085], [126.9510, 37.9125], [126.9512, 37.9170]], 100, 'philippine-battalion', 'The relief column, with British Centurions in it, enters the pass and turns back, 24 April'),
      arrow(CN, [[127.0125, 37.9755], [127.0125, 37.9720], [127.0125, 37.9660]], 130, 'chinese-188th-division', 'The Chinese press down Route 11'),
      arrow(CN, [[126.9890, 37.9450], [126.9990, 37.9440], [127.0100, 37.9445]], 130, 'chinese-188th-division', 'Chinese come down on Route 11 from Gamak-san, 25 April'),
      arrow(UK, [[127.0040, 37.9645], [127.0170, 37.9600], [127.0400, 37.9480]], 90, 'fusiliers', 'Most of the Fusiliers turn east over the hills', D),
      arrow(UK, [[127.0270, 37.9645], [127.0330, 37.9620], [127.0420, 37.9560]], 90, 'ulster-rifles', 'Most of the Ulster Rifles turn east over the hills', D),
      arrow(UK, [[127.0135, 37.9505], [127.0140, 37.9440], [127.0155, 37.9340]], 90, 'hussars-centurions', 'Eight tanks carry the wounded down Route 11', D),
      arrow(UN, [[127.0430, 37.9380], [127.0360, 37.9320], [127.0240, 37.9300]], 90, 'belgian-battalion', 'The Belgians come round from the east in the night of 23 April'),
    ],
    clashes: [
      { at: [126.9500, 37.9480], size: 280 },
      { at: [126.9512, 37.9180], size: 280 },
      { at: [126.9150, 37.9340], size: 280 },
      { at: [127.0135, 37.9445], size: 280 },
    ],
  },
  markers: {
    'imjin-river-hill-235-hill-235': mark([126.930, 37.945], 'mountain', UK, 'Hill 235', 'Carne stands here'),
    'imjin-river-hill-235-harvey': mark([126.9150, 37.9515], 'user', UK, 'Harvey', 'Leads D Company out'),
    'imjin-river-hill-235-gamak-san': mark([126.9701, 37.9412], 'mountain', CN, 'Gamak-san', 'In Chinese hands since 23 April'),
  },
});
