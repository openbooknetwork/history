// Writes the three phase pages of the battle of Chuncheon, 25 to 30 June 1950: page.yaml and markers.yaml. Change them
// here and run it again: `node content/korea-invasion-1950/.plans/chuncheon-1950.mjs` from the repo root.
//
// The plan is .plan/010-across-the-parallel/battles/chuncheon-1950.yaml, the rivers its ground file. The places are
// OpenStreetMap's of 31 December 2026, but the town, which stands where the page of the card has it: Oksanpo by the street named after it, the peaks of Udusan and Bonguisan, the
// saddle of Wonchang, the Malgogae junction on the road from Inje, the old Soyang bridge by its bus stop. The two
// roads to Hongcheon follow the roads 5 and 44 of today, thinned.
//
// No source places a unit but by a river, a hill, a pass or a town, so these are reconstructions:
//   - the place of each regiment in its line, and of the guns of both sides;
//   - where the southern battalions cross the Soyang on 26 June, and where they stand behind it;
//   - where the 19th Regiment stands at Chuncheon, and its way from there to the Malgogae pass;
//   - the way of the part of the 12th Division to Chuncheon, and that it is this part that attacks the Wonchang pass;
//   - on the second phase, that the troops of the bridge enter the town and those of the ford turn west;
//   - on the third phase, where the southern regiments stand south of Hongcheon.
// The widths of all units and of the rivers are unknown or chosen to read on the map; no text gives them.
//
// Frame: origin at the Soyang bridge, in kilometres east and north of it. A block stands where its unit is at the end
// of the phase; an arrow shows how it came there.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/010-across-the-parallel';
const N = 'north-korea', S = 'south-korea';
const f = frame([127.7325, 37.8955], 90);
const L = ([e, n]) => [e * 1000, -n * 1000];
const P = (e, n) => f.p(...L([e, n]));
const line = pts => f.path(pts.map(L));
const box = (w, s, e, n) => f.box([L([w, s]), L([e, n])], 0);

const unit = (side, type, e, n, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(e, n), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: line(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon) => ({ lnglat, icon, color, label, note });

// --- the places ---
const OKSANPO = [127.7225, 37.925], UDUSAN = [127.7425, 37.9164], BONGUISAN = [127.7339, 37.8884];
const CHUNCHEON = [127.733, 37.867], WONCHANG = [127.7685, 37.812], MALGOGAE = [127.981, 37.786], HONGCHEON = [127.88, 37.693];

// --- the ground ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/010-across-the-parallel/battles/chuncheon-1950-ground.geojson'), 'utf8')).features;
const river = (match, id, name, width) => ground.filter(g => g.properties.names.includes(match)).map(g => ({ path: g.geometry.coordinates, width, id, name }));
const soyang = river('소양강', 'soyang', 'The Soyang', 180);
const bukhan = river('북한강', 'bukhan', 'The Bukhan', 220);
const hongcheonRiver = river('홍천강', 'hongcheon-river', 'The Hongcheon river', 160);
const road = (path, id, name, width) => ({ side: 'neutral', path, id, name, width });
const chuncheonRoad = width => road([CHUNCHEON, [127.746, 37.86], [127.7591, 37.8385], [127.7612, 37.8278], [127.7574, 37.8196], [127.7633, 37.8119], [127.7722, 37.8062], [127.7745, 37.8012], [127.7719, 37.793], [127.7639, 37.789], [127.7648, 37.7775], [127.7666, 37.7638], [127.781, 37.7568], [127.82, 37.7561], [127.8376, 37.7323], [127.8435, 37.7138], [127.8532, 37.7044], [127.8511, 37.7], HONGCHEON], 'chuncheon-road', 'The road from Chuncheon to Hongcheon', width);
const injeRoad = road([[128.0591, 37.9237], [128.0404, 37.9052], [128.023, 37.884], [128.0231, 37.8688], [128.0131, 37.8562], [128.0167, 37.8377], [128.004, 37.8227], [127.9915, 37.8055], MALGOGAE, [127.9714, 37.778], [127.9559, 37.7641], [127.9494, 37.7448], [127.932, 37.7251], [127.9209, 37.7115], [127.9147, 37.6996], [127.8988, 37.6904], HONGCHEON], 'inje-road', 'The road from Inje to Hongcheon', 90);

const SOURCES = {
  aks: '"The battle of the Chuncheon district", Encyclopedia of Korean Culture (E0058023).',
  appleman: 'Roy E. Appleman, South to the Naktong, North to the Yalu (US Army official history, 1961), ch. III.',
  sawyer: 'Robert K. Sawyer, Military Advisors in Korea: KMAG in Peace and War (US Army, 1962), ch. VI.',
  mpva: 'South Korean Ministry of Patriots and Veterans Affairs, on the battle of Chuncheon.',
  imhc: 'South Korean Institute for Military History, 6·25 War History, volume 3 (2006).',
  north: 'History of the Just Fatherland Liberation War of the Korean People (Pyongyang, 1981).',
  wiki: 'Korean Wikipedia, "춘천 전투" (the battle of Chuncheon).',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, until, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-invasion-1950/.plans/chuncheon-1950.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: { from: ${when}, to: ${until} }`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`),
    'map_sources:', '  - text: "Rivers and roads: © OpenStreetMap contributors, ODbL"', '    url: https://www.openstreetmap.org/copyright', '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the open fields: the attack is stopped north of the Soyang, and the south goes back behind the river ---
writePlan(page('060-chuncheon-the-open-fields', 'Chuncheon: The Open Fields', '25–26 June 1950', '1950-06-25', '1950-06-26', ['aks', 'appleman', 'sawyer', 'mpva', 'wiki']), {
  bbox: box(-4, -4.5, 5, 8.6),
  emblem: {
    water: [...soyang, ...bukhan],
    units: [
      unit(N, 'infantry', -0.5, 4.8, 1000, 340, 180, 'northern-6th-regiment', 'The 6th Regiment of the northern 2nd Division'),
      unit(N, 'armour', -0.5, 4.25, 600, 300, 180, 'northern-self-propelled-guns', 'Self-propelled guns with the 6th Regiment, ten at the start'),
      unit(N, 'infantry', 1.75, 4.9, 1000, 340, 190, 'northern-4th-regiment', 'The 4th Regiment of the northern 2nd Division'),
      unit(N, 'infantry', 0.6, 4.95, 900, 340, 180, 'northern-17th-regiment', 'The 17th Regiment of the northern 2nd Division, in reserve until it joins on 25 June'),
      unit(N, 'artillery', -2.0, 6.3, 800, 300, 165, 'northern-artillery', 'Northern guns, which open fire at 5.00 on 25 June'),
      unit(N, 'infantry', 3.4, 5.1, 1000, 340, 210, 'northern-12th-division-part', 'Troops of the northern 12th Division, turned from the Hongcheon road'),
      unit(S, 'infantry', -0.72, -0.5, 600, 300, 0, 'southern-7th-regiment-1st-battalion', 'The 1st Battalion of the southern 7th Regiment, back behind the river'),
      unit(S, 'infantry', 0.25, -0.55, 1000, 300, 0, 'southern-7th-regiment', 'The rest of the southern 7th Regiment, which had 2,411 men on 1 June'),
      unit(S, 'infantry', 2.55, 1.5, 600, 300, 280, 'southern-19th-regiment-battalion', 'A battalion of the southern 19th Regiment, back behind the river'),
      unit(S, 'artillery', 1.4, -0.9, 500, 300, 340, 'southern-artillery', 'Southern artillery'),
      unit(S, 'infantry', 1.4, -2.3, 1000, 320, 0, 'southern-19th-regiment', 'The rest of the southern 19th Regiment, from Wonju; the regiment had 2,168 men on 1 June'),
    ],
    arrows: [
      arrow(N, [[0.1, 8.3], [-0.75, 7.3], [-1.05, 6.2], [-0.75, 5.1]], 130, 'northern-6th-regiment', 'The 6th Regiment comes down the river road'),
      arrow(N, [[0.95, 7.6], [0.8, 6.5], [0.63, 5.3]], 130, 'northern-17th-regiment', 'The 17th Regiment joins the attack before the end of 25 June'),
      arrow(N, [[2.9, 8.2], [2.6, 6.8], [1.95, 5.25]], 130, 'northern-4th-regiment', 'The 4th Regiment comes over the mountains'),
      arrow(N, [[4.95, 6.5], [4.4, 6.1], [3.75, 5.45]], 130, 'northern-12th-division-part', 'Troops of the 12th Division turn to Chuncheon'),
      arrow(S, [[2.3, -4.2], [2.1, -3.4], [1.65, -2.6]], 110, 'southern-19th-regiment', 'The 19th Regiment comes up from Wonju'),
      arrow(S, [[1.2, -0.6], [0.5, 1.2], [-0.3, 2.8]], 100, 'southern-artillery', 'Southern artillery hits the infantry in the open fields', 'fire'),
      arrow(S, [[0.6, 2.6], [-0.2, 3.55]], 80, 'southern-19th-regiment-battalion', 'A battalion fires from Udusan into the northern flank, 26 June', 'fire'),
      arrow(S, [[-0.6, 2.2], [-0.55, 3.0], [-0.5, 3.95]], 110, 'southern-7th-regiment-1st-battalion', 'The 1st Battalion strikes back, at 19.00 on 25 June and again on 26 June'),
      arrow(S, [[-0.85, 2.4], [-0.75, 1.2], [-0.72, -0.25]], 90, 'southern-7th-regiment-1st-battalion', 'Back behind the Soyang at 15.00 on 26 June', 'dashed'),
      arrow(S, [[0.95, 2.4], [1.7, 2.35], [2.4, 1.85]], 90, 'southern-19th-regiment-battalion', 'Back behind the Soyang', 'dashed'),
    ],
    clashes: [{ at: P(-0.5, 3.95), size: 260 }],
  },
  markers: {
    'chuncheon-the-open-fields-oksanpo': mark(OKSANPO, 'Oksanpo', 'Attacked over open fields', S, 'map-pin'),
    'chuncheon-the-open-fields-udusan': mark(UDUSAN, 'Udusan', 'Covers the flank at Oksanpo', S, 'mountain'),
    'chuncheon-the-open-fields-chuncheon': mark(CHUNCHEON, 'Chuncheon', 'Still southern on 26 June', S, 'map-pin'),
    'chuncheon-the-open-fields-2nd-division': mark(P(-2.1, 8.2), '2nd Division', 'To take Chuncheon on 25 June', N, 'swords'),
    'chuncheon-the-open-fields-12th-division': mark(P(3.5, 4.35), '12th Division', 'Turned from the Hongcheon road', N, 'swords'),
    'chuncheon-the-open-fields-kim-jong-oh': mark(P(3.4, -1.6), 'Kim Jong-oh', 'Commands the southern 6th Division', S, 'user'),
  },
});

// --- 2. the Soyang crossed: the hill and the town are lost, and one battalion blocks the road to Hongcheon ---
// Bonguisan has no marker: on a phone it would hide the blocks on the hill and in the town. The block on it names it.
writePlan(page('070-chuncheon-the-soyang-crossed', 'Chuncheon: The Soyang Crossed', '27–28 June 1950', '1950-06-27', '1950-06-28', ['aks', 'appleman', 'imhc', 'wiki']), {
  bbox: box(-5.6, -12.9, 7.4, 2.9),
  emblem: {
    water: [...soyang, ...bukhan],
    works: [chuncheonRoad(60), road(line([[0, 0.25], [0, -0.2]]), 'soyang-bridge', 'The bridge over the Soyang', 70)],
    units: [
      unit(N, 'artillery', 0.05, 2.5, 800, 410, 180, 'northern-artillery', 'Northern guns, which fire over the Soyang from 5.00 on 27 June'),
      unit(N, 'infantry', 0, 0, 650, 410, 200, 'northern-hill-infantry', 'Northern infantry on Bonguisan', { at: BONGUISAN }),
      unit(N, 'infantry', 0, -2.62, 900, 400, 180, 'northern-bridge-troops', 'Northern troops in Chuncheon'),
      unit(N, 'infantry', -3.1, -6.3, 1000, 410, 225, 'northern-wading-troops', 'Northern 2nd Division, on the way west by Gapyeong'),
      unit(N, 'infantry', 1.15, -5.35, 1000, 410, 155, 'northern-12th-division-part', 'Troops of the northern 12th Division, on the way to Hongcheon'),
      unit(S, 'infantry', 2.55, -8.5, 800, 410, 340, 'southern-7th-regiment-2nd-battalion', 'The 2nd Battalion of the southern 7th Regiment, across the road'),
      unit(S, 'infantry', 3.06, -11.65, 650, 410, 180, 'southern-7th-regiment-1st-battalion', 'The 1st Battalion of the southern 7th Regiment, on the way to Hongcheon'),
      unit(S, 'infantry', 2.8, -12.5, 1000, 410, 180, 'southern-7th-regiment', 'The main force of the southern 7th Regiment, on the way to Hongcheon; the regiment had 2,411 men on 1 June'),
    ],
    arrows: [
      arrow(N, [[-0.9, 1.6], [-0.95, 0.2], [-1.7, -1.5]], 130, 'northern-wading-troops', 'Northern troops wade the Soyang, 27 June'),
      arrow(N, [[0, 1.6], [-0.05, 0], [-0.42, -0.8], [-0.42, -1.6], [-0.15, -2.35]], 130, 'northern-bridge-troops', 'Northern troops attack over the bridge and enter the town'),
      arrow(N, [[0.75, 1.6], [0.7, 0.3], [0.2, -0.6]], 130, 'northern-hill-infantry', 'Northern infantry takes Bonguisan at about 11.30 on 27 June'),
      arrow(N, [[-1.9, -2.2], [-2.4, -4.2], [-2.9, -5.8]], 130, 'northern-wading-troops', 'The 2nd Division turns west by Gapyeong'),
      arrow(N, [[1.1, -3.5], [1.3, -4.3], [1.25, -5.0]], 130, 'northern-12th-division-part', 'Troops of the 12th Division go on south towards Hongcheon'),
      arrow(S, [[-0.75, -0.55], [-0.85, -1.4], [-0.75, -2.35]], 110, 'southern-7th-regiment-1st-battalion', 'The 1st Battalion falls back into the town', 'dashed'),
      arrow(S, [[0.65, -0.6], [0.7, -1.6], [0.78, -2.5], [1.5, -3.2], [2.15, -4.3], [2.5, -6.0], [2.9, -7.2], [3.35, -8.4], [3.3, -9.4], [3.9, -10.4], [3.9, -11.6], [3.45, -12.4]], 130, 'southern-7th-regiment', 'The 7th Regiment falls back into the town, then leaves it for Hongcheon', 'dashed'),
    ],
    clashes: [{ at: P(0, -0.1), size: 300 }],
  },
  markers: {
    'chuncheon-the-soyang-crossed-chuncheon': mark(CHUNCHEON, 'Chuncheon', 'Lost on 27 or 28 June', N, 'map-pin'),
    'chuncheon-the-soyang-crossed-wonchang': mark(WONCHANG, 'Wonchang pass', 'Blocked by one southern battalion', S, 'mountain'),
    'chuncheon-the-soyang-crossed-kim-jong-oh': mark(P(5.7, -11.2), 'Kim Jong-oh', 'Commands the southern 6th Division', S, 'user'),
    'chuncheon-the-soyang-crossed-2nd-division': mark(P(-4.3, -6.0), '2nd Division', 'Turns west by Gapyeong', N, 'swords'),
    'chuncheon-the-soyang-crossed-12th-division': mark(P(-0.6, -5.6), '12th Division', 'Goes on towards Hongcheon', N, 'swords'),
  },
});

// --- 3. the passes: the two roads to Hongcheon are held for days, then the south withdraws ---
writePlan(page('080-chuncheon-the-passes-to-hongcheon', 'Chuncheon: The Passes to Hongcheon', '27–30 June 1950', '1950-06-27', '1950-06-30', ['aks', 'appleman', 'sawyer', 'imhc', 'north', 'wiki']), {
  bbox: box(-1, -29.8, 27, -3.7),
  emblem: {
    water: [...bukhan, ...hongcheonRiver],
    works: [chuncheonRoad(90), injeRoad],
    units: [
      unit(N, 'infantry', 2.1, -6.5, 1600, 640, 165, 'northern-12th-division-part', 'Troops of the northern 12th Division, from Chuncheon'),
      unit(N, 'infantry', 14.3, -20.7, 2200, 700, 205, 'northern-12th-division', 'The main force of the northern 12th Division, at Hongcheon on 30 June'),
      unit(S, 'infantry', 8.3, -26.2, 1300, 640, 0, 'southern-7th-regiment-2nd-battalion', 'The 2nd Battalion of the southern 7th Regiment, back with its regiment'),
      unit(S, 'infantry', 11.1, -26.2, 2000, 640, 0, 'southern-7th-regiment', 'The southern 7th Regiment, which had 2,411 men on 1 June'),
      unit(S, 'infantry', 16.2, -26.2, 2000, 640, 0, 'southern-2nd-regiment', 'The southern 2nd Regiment'),
      unit(S, 'infantry', 19.6, -26.1, 2000, 640, 0, 'southern-19th-regiment', 'The southern 19th Regiment, which had 2,168 men on 1 June'),
    ],
    arrows: [
      arrow(N, [[24.8, -4.6], [24.7, -7.0], [23.2, -9.6], [22.4, -11.2]], 260, 'northern-12th-division', 'The 12th Division attacks down the road from Inje, 27 to 29 June'),
      arrow(N, [[20.7, -13.4], [19.0, -15.4], [17.7, -17.8], [15.1, -20.2]], 260, 'northern-12th-division', 'The 12th Division takes Hongcheon on 30 June'),
      arrow(N, [[2.3, -7.0], [2.85, -8.7]], 220, 'northern-12th-division-part', 'Attacks on the Wonchang pass'),
      arrow(S, [[3.6, -4.6], [11, -7.2], [17.5, -10.2], [21.0, -11.9]], 220, 'southern-19th-regiment', 'The 19th Regiment is moved from Chuncheon to the Malgogae pass'),
      arrow(S, [[22.4, -13.2], [20.8, -15.2], [19.6, -17.2], [18.1, -19.4], [16.6, -21.9], [15.0, -23.2], [14.8, -24.4], [15.6, -25.75]], 220, 'southern-2nd-regiment', 'The 2nd Regiment strikes back and then falls back on Hongcheon', 'dashed'),
      arrow(S, [[3.7, -10.2], [3.2, -13.2], [7.2, -15.9], [9.0, -18.8], [9.6, -21.8], [8.6, -25.6]], 200, 'southern-7th-regiment-2nd-battalion', 'The 2nd Battalion goes back at about noon on 29 June', 'dashed'),
      arrow(S, [[13.4, -26.3], [13.8, -27.6], [14.0, -29.4]], 220, 'southern-7th-regiment', 'The southern 6th Division withdraws in good order', 'dashed'),
    ],
    clashes: [{ at: P(22.55, -10.95), size: 550 }],
  },
  markers: {
    'chuncheon-the-passes-to-hongcheon-hongcheon': mark(HONGCHEON, 'Hongcheon', 'Taken on 30 June', N, 'map-pin'),
    'chuncheon-the-passes-to-hongcheon-malgogae': mark(MALGOGAE, 'Malgogae pass', 'Holds on 29 June', S, 'mountain'),
    'chuncheon-the-passes-to-hongcheon-wonchang': mark(WONCHANG, 'Wonchang pass', 'Holds until noon on 29 June', S, 'mountain'),
    'chuncheon-the-passes-to-hongcheon-12th-division': mark(P(10.9, -19.0), '12th Division', 'Takes Hongcheon, days late', N, 'swords'),
    'chuncheon-the-passes-to-hongcheon-kim-jong-oh': mark(P(10.6, -27.7), 'Kim Jong-oh', 'His division comes away whole', S, 'user'),
  },
});

console.log('chuncheon-1950: wrote 3 phase pages');
