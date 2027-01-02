// Writes the three phase pages of the battle of Hyeon-ri, 16-21 May 1951: page.yaml, markers.yaml. Change them here
// and run it again: `node content/korea-war-of-movement-1951/.plans/hyon-ni-1951.mjs` from the repo root.
//
// The plan is .plan/050-the-may-offensive-and-the-counterstroke/battles/hyon-ni-1951.yaml. The towns stand at the
// points pages050.mjs gives them, and the rivers follow the plan's ground file, as they run today. No source gives the
// width of a unit's front, or a point for a unit: widths are chosen to read on the map, and each block is placed
// from the towns and the order of the divisions, west to east. No block, label or arrow names the Chinese unit that
// closed the road (050.15).
//
// Frame: origin at Hyeon-ri, u due north, w east, in metres. A block stands where its unit is when the phase ends.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const SECTION = '050-the-may-offensive-and-the-counterstroke';
const writePlan = planWriter(STORY);
const SK = 'south-korea', CN = 'china', NK = 'north-korea';

const f = frame([128.316, 37.943], 0), P = f.p;
const INJE = [128.1724, 38.0703], HYEONRI = [128.316, 37.943], HAJINBU = [128.5472, 37.6313];
// The Omachi pass, [128.2641, 37.8804], is P(-6960, -4550). The Chinese block stands on it in phases 1 and 2, so the
// pass has no marker there. Soksa-ri, [128.495, 37.638], is P(-33900, 15700): in phase 3 its marker would cover the
// attack of 21 May, and it has none. Hajinbu-ri has no note there, for the same reason.
const PASS = [-6960, -4550];

const unit = (side, type, u, w, width, depth, facing, id, name) => ({ side, type, at: P(u, w), width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, icon, color, label, note) => ({ lnglat, icon, color, label, ...(note ? { note } : {}) });

// --- the rivers of the ground file, wide enough to read at each frame ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan', SECTION, 'battles/hyon-ni-1951-ground.geojson'), 'utf8'));
const rivers = width => ground.features.filter((r, i, all) => r.properties.km > 5
  && all.findIndex(o => JSON.stringify(o.geometry) === JSON.stringify(r.geometry)) === i).map(r => {
  const soyang = r.properties.names.includes('소양강');
  return { path: r.geometry.coordinates, width: soyang ? width * 1.5 : width,
    id: soyang ? 'soyang' : 'hyeon-ri-river', name: soyang ? 'The Soyang' : 'The river that flows through Hyeon-ri to the Soyang' };
});

// --- the keys of page.yaml that the plan writer leaves alone ---
const q = s => JSON.stringify(s);
const SOURCES = [
  'Billy C. Mossman, Ebb and Flow, November 1950 – July 1951, US Army Center of Military History, 1990',
  '"Battle of Hyeon-ri", Encyclopedia of Korean Culture, Academy of Korean Studies (in Korean)',
];
function page(dir, title, date, from, to) {
  const rel = `pages/${SECTION}/${dir}`, file = path.join(STORY, rel, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-war-of-movement-1951/.plans/hyon-ni-1951.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: { from: ${from}, to: ${to} }`, 'zones: []', 'routes: []', 'sources:',
    ...SOURCES.map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  return rel;
}

// --- 1. the pass is lost: from about 16:00 on 16 May to about 07:00 on 17 May ---
writePlan(page('020-hyeon-ri-the-pass-is-lost', 'Hyeon-ri: The Pass Is Lost', '16–17 May 1951', '1951-05-16', '1951-05-17'), {
  bbox: f.box([[-9500, -27000], [17500, 5500]], 0),
  emblem: {
    water: rivers(130),
    units: [
      unit(SK, 'infantry', -2200, -22300, 4000, 1400, 0, 'southern-5th-division', 'South Korean 5th Division, falling back'),
      unit(SK, 'infantry', -1400, -14900, 4000, 1400, 0, 'southern-7th-division', 'South Korean 7th Division, scattered'),
      unit(SK, 'infantry', 7000, -6000, 4000, 1400, 0, 'southern-9th-division', 'South Korean 9th Division, III Corps, under Yu Jae-hung'),
      unit(SK, 'infantry', 8000, 1200, 4000, 1400, 0, 'southern-3rd-division', 'South Korean 3rd Division, III Corps, under Yu Jae-hung'),
      unit(CN, 'infantry', 3600, -20000, 3400, 1400, 180, 'chinese-81st-division', 'Chinese 81st Division, in front of the 27th Army'),
      unit(CN, 'infantry', 5600, -13700, 3800, 1400, 180, 'chinese-assault-infantry', 'Chinese infantry against the South Korean 7th Division'),
      unit(CN, 'infantry', ...PASS, 1900, 1000, 45, 'chinese-pass-battalion', 'Chinese battalion at the Omachi pass'),
      unit(NK, 'infantry', 11700, -6400, 4000, 1400, 180, 'northern-6th-division', 'North Korean 6th Division, V Corps'),
      unit(NK, 'infantry', 12700, 1200, 4000, 1400, 180, 'northern-12th-division', 'North Korean 12th Division, V Corps'),
    ],
    arrows: [
      arrow(CN, [[13800, -21500], [9500, -20700], [4700, -20000]], 420, 'chinese-81st-division-attack', 'The Chinese 81st Division crosses the Soyang and strikes the seam between two divisions'),
      arrow(CN, [[13000, -14800], [10000, -14000], [6600, -13700]], 420, 'chinese-assault-infantry-attack', 'Chinese infantry attacks the 7th Division about an hour after the guns open'),
      arrow(SK, [[2700, -23600], [900, -23100], [-1200, -22500]], 380, 'southern-5th-division-retreat', 'The 5th Division falls back around midnight', 'dashed'),
      arrow(SK, [[4200, -16000], [1900, -15600], [-400, -15000]], 380, 'southern-7th-division-retreat', 'The 7th Division goes back to the south, scattered', 'dashed'),
      arrow(NK, [[11000, -6300], [7900, -6100]], 420, 'northern-6th-division-attack', 'The North Korean 6th Division attacks the III Corps'),
      arrow(NK, [[12000, 1200], [8900, 1200]], 420, 'northern-12th-division-attack', 'The North Korean 12th Division attacks the III Corps'),
      arrow(CN, [[8200, -10300], [3000, -10400], [-2500, -8700], [-6150, -5350]], 300, 'chinese-pass-battalion-march', 'A Chinese battalion slips round the South Koreans to the Omachi pass in the night'),
    ],
    clashes: [{ at: P(5300, -17200), size: 1300 }, { at: P(9300, -4700), size: 1100 }, { at: P(10300, 2500), size: 1100 }],
  },
  markers: {
    'hyeon-ri-the-pass-is-lost-inje': mark(INJE, 'flag', NK, 'Inje', 'The North Koreans attack from here'),
    'hyeon-ri-the-pass-is-lost-hyeon-ri': mark(HYEONRI, 'house', SK, 'Hyeon-ri', 'Behind the front of the III Corps'),
    'hyeon-ri-the-pass-is-lost-yu': mark(P(5000, -2400), 'user', SK, 'Yu Jae-hung', 'His III Corps holds its front'),
  },
});

// --- 2. the road stays shut: from the morning of 17 May to midmorning on 18 May ---
writePlan(page('030-hyeon-ri-the-road-stays-shut', 'Hyeon-ri: The Road Stays Shut', '17–18 May 1951', '1951-05-17', '1951-05-18'), {
  bbox: f.box([[-8900, -9000], [8800, 6000]], 0),
  emblem: {
    water: rivers(80),
    units: [
      unit(SK, 'infantry', -2900, 1000, 2200, 850, 215, 'southern-9th-division', 'South Korean 9th Division under Yu Jae-hung, sent to break the block'),
      unit(SK, 'infantry', 2600, 300, 2600, 850, 0, 'southern-3rd-division', 'South Korean 3rd Division under Yu Jae-hung, covering the rear'),
      unit(SK, 'artillery', -3700, -2200, 1000, 650, 215, 'southern-30th-artillery-battalion', 'South Korean 30th Artillery Battalion, trapped in a defile'),
      unit(SK, 'infantry', -3100, -4700, 1500, 700, 190, 'southern-9th-division-regiment', 'A regiment of the South Korean 9th Division, sent against the block on 17 May'),
      unit(SK, 'infantry', 100, -3200, 1300, 650, 0, 'southern-7th-division-part', 'Part of the South Korean 7th Division, in the crowd at Hyeon-ri'),
      unit(SK, 'infantry', 100, 2600, 1300, 650, 0, 'southern-capital-division-part', 'Part of the South Korean Capital Division, in the crowd at Hyeon-ri'),
      unit(CN, 'infantry', ...PASS, 2300, 850, 35, 'chinese-roadblock-force', 'Chinese force that holds the road round the Omachi pass: some two divisions, or the main body of one'),
      unit(NK, 'infantry', 5100, -1900, 2600, 850, 180, 'northern-6th-division', 'North Korean 6th Division, V Corps'),
      unit(NK, 'infantry', 5100, 2400, 2600, 850, 180, 'northern-12th-division', 'North Korean 12th Division, V Corps'),
    ],
    arrows: [
      arrow(SK, [[7300, -5300], [3600, -4300], [1900, -2200], [600, -900]], 220, 'southern-9th-division-return', 'The 9th Division comes back to Hyeon-ri', 'dashed'),
      arrow(SK, [[7300, 5200], [4500, 4700], [2900, 1900]], 220, 'southern-3rd-division-return', 'The 3rd Division comes back to Hyeon-ri', 'dashed'),
      arrow(SK, [[400, -8300], [500, -6200], [200, -4000]], 200, 'southern-7th-division-part-march', 'Men of the 7th Division come in from the broken front', 'dashed'),
      arrow(SK, [[-900, -1100], [-2100, -1700], [-3250, -2000]], 180, 'southern-30th-artillery-battalion-march', 'The guns move down the road into the trap'),
      arrow(SK, [[-3500, -4900], [-4800, -5150], [-6050, -4850]], 200, 'southern-9th-division-regiment-attack', 'The regiment fails to open the road on 17 May'),
      arrow(SK, [[-3500, 500], [-5300, -900], [-6550, -3550]], 240, 'southern-9th-division-attack', 'The 9th Division tries to break the block on 18 May'),
      arrow(NK, [[8300, -2300], [5600, -1900]], 260, 'northern-6th-division-attack', 'The North Korean 6th Division pushes in from the north'),
      arrow(NK, [[8300, 2400], [5600, 2400]], 260, 'northern-12th-division-attack', 'The North Korean 12th Division pushes in from the north'),
    ],
    clashes: [{ at: P(3900, -300), size: 650 }, { at: P(-5850, -3850), size: 650 }],
  },
  markers: {
    'hyeon-ri-the-road-stays-shut-hyeon-ri': mark(HYEONRI, 'house', SK, 'Hyeon-ri', 'Two divisions crowd together here'),
    'hyeon-ri-the-road-stays-shut-yu': mark(P(-1900, 3900), 'user', SK, 'Yu Jae-hung', 'His corps is shut in'),
  },
});

// --- 3. into the mountains: from 18 May to the evening of 21 May. The marches of the 81st, 6th and 12th Divisions are
// reconstructions, and the 81st starts south of Sangnam-ri so that it does not name the unit of the block ---
writePlan(page('040-hyeon-ri-into-the-mountains', 'Hyeon-ri: Into the Mountains', '18–21 May 1951', '1951-05-18', '1951-05-21'), {
  bbox: f.box([[-41500, -7000], [8000, 34000]], 0),
  emblem: {
    water: rivers(200),
    units: [
      unit(SK, 'infantry', -39800, 17200, 4200, 1700, 0, 'southern-9th-division', 'What is left of the South Korean 9th Division under Yu Jae-hung, below Route 20'),
      unit(SK, 'infantry', -32000, 25600, 4200, 1700, 0, 'southern-3rd-division', 'What is left of the South Korean 3rd Division under Yu Jae-hung, giving way'),
      unit(CN, 'infantry', -28300, 13800, 4200, 1700, 160, 'chinese-81st-division', 'Chinese 81st Division'),
      unit(NK, 'infantry', -27000, 24200, 4200, 1700, 180, 'northern-6th-division', 'North Korean 6th Division, V Corps'),
      unit(NK, 'infantry', -27000, 29600, 4200, 1700, 190, 'northern-12th-division', 'North Korean 12th Division, V Corps'),
    ],
    arrows: [
      arrow(SK, [[300, 1500], [-200, 4300], [-2500, 6800]], 480, 'southern-9th-division-flight', 'The 9th Division breaks away into the heights on 18 May', 'dashed'),
      arrow(SK, [[2000, 1300], [2200, 4600], [200, 8100]], 480, 'southern-3rd-division-flight', 'The 3rd Division breaks away into the heights on 18 May', 'dashed'),
      arrow(SK, [[-3500, 7500], [-14000, 11500], [-24000, 16200], [-30500, 19000]], 480, 'southern-9th-division-walk', 'Men of the 9th Division walk south-east through the mountains', 'dashed'),
      arrow(SK, [[-800, 8900], [-11000, 14500], [-21000, 19200], [-30000, 22000]], 480, 'southern-3rd-division-walk', 'Men of the 3rd Division walk south-east through the mountains', 'dashed'),
      arrow(CN, [[-12500, -4000], [-19000, 2500], [-24000, 8800], [-27400, 12800]], 480, 'chinese-81st-division-march', 'The Chinese 81st Division comes south-east toward Soksa-ri'),
      arrow(NK, [[3900, 2500], [3900, 8000], [-9000, 18300], [-25900, 24000]], 480, 'northern-6th-division-march', 'The North Korean 6th Division follows toward Hajinbu-ri'),
      arrow(NK, [[5900, 2500], [6400, 10000], [-8000, 23000], [-25900, 29400]], 480, 'northern-12th-division-march', 'The North Korean 12th Division follows toward Hajinbu-ri'),
      arrow(CN, [[-29300, 14300], [-32500, 16500], [-35700, 17200]], 480, 'chinese-81st-division-attack', 'The Chinese 81st Division pushes the 9th below Route 20 on 21 May'),
      arrow(NK, [[-28000, 24400], [-31000, 25000]], 480, 'northern-6th-division-attack', 'The North Korean V Corps attacks the 3rd Division on 21 May'),
      arrow(NK, [[-28000, 29400], [-31100, 27200]], 480, 'northern-12th-division-attack', 'The North Korean V Corps attacks the 3rd Division on 21 May'),
      arrow(SK, [[-36300, 17200], [-38800, 17200]], 420, 'southern-9th-division-retreat', 'The 9th Division falls back below Route 20', 'dashed'),
      arrow(SK, [[-32900, 26300], [-36000, 27300]], 420, 'southern-3rd-division-retreat', 'The 3rd Division begins to give way', 'dashed'),
    ],
  },
  markers: {
    'hyeon-ri-into-the-mountains-hyeon-ri': mark(HYEONRI, 'flag', NK, 'Hyeon-ri', 'The guns and vehicles are left behind'),
    'hyeon-ri-into-the-mountains-hajinbu-ri': mark(HAJINBU, 'house', SK, 'Hajinbu-ri'),
    'hyeon-ri-into-the-mountains-yu': mark(P(-32300, 31700), 'user', SK, 'Yu Jae-hung', 'His corps has lost its front'),
  },
});
