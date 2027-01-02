// Writes the three phase pages of the battle of the Kumsong bulge, 13 to 16 July 1953: page.yaml and markers.yaml.
// Change them here and run it again: `node content/korea-last-battles-and-armistice/.plans/kumsong-1953.mjs` from the
// repo root.
//
// The plan is .plan/050-kumsong-and-the-armistice/battles/kumsong-1953.yaml, the rivers its ground file, in their course
// of today. The lines of the front are those of the story's zones of 13 and 15 July (shared/zones/), thinned.
//
// The sources give the order of the divisions from west to east and who attacks whom, and no point for any of them, so
// these are reconstructions:
//   - the place of every block along the front, and the way it faces;
//   - on the first phase, the places of the 130th and 74th Divisions, the centre group and the east group;
//   - on the second phase, that the loss of up to a kilometre runs along the whole front, the ways of the raid and of
//     the troops that come in behind the 23rd Regiment, and the ways back to the south;
//   - on the third phase, the front south of the river, the place of every Chinese unit, and who pushes on south.
// The widths of all units, lines and rivers are unknown or chosen to read on the map; no text gives them.
//
// Frame: origin at [127.655, 38.36], the point of the card, in kilometres east and north of it. A block stands where its
// unit is when the phase opens, as the plan gives it; an arrow shows where it goes. On the third phase the blocks are
// the front of 15 July, and the arrows behind it show who comes up and who leaves.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/050-kumsong-and-the-armistice';
const K = 'south-korea', A = 'usa', C = 'china';
const f = frame([127.655, 38.36], 90);
const L = ([e, n]) => [e * 1000, -n * 1000];
const P = (e, n) => f.p(...L([e, n]));
const line = pts => f.path(pts.map(L));
const box = (w, s, e, n) => f.box([L([w, s]), L([e, n])], 0);

const unit = (side, e, n, width, facing, id, name, extra = {}) => ({ side, type: 'infantry', at: P(e, n), width, depth: 850, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: line(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon) => ({ lnglat, icon, color, label, ...(note ? { note } : {}) });

// --- the places ---
const JIAOYANSHAN = [127.63, 38.393], RIVER = [127.707, 38.335];

// --- the ground ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/050-kumsong-and-the-armistice/battles/kumsong-1953-ground.geojson'), 'utf8')).features;
// A river goes in pieces that share their end points: drawn whole, its hairpin bends fill in at a phone's zoom.
const pieces = pts => Array.from({ length: Math.ceil((pts.length - 1) / 8) }, (_, i) => pts.slice(i * 8, i * 8 + 9));
const river = (match, id, name, width) => ground.filter(g => g.properties.names.includes(match) && g.properties.km > 2).flatMap(g => pieces(g.geometry.coordinates).map(path => ({ path, width, id, name })));
const water = [...river('금성천', 'kumsong-river', 'The Kumsong River', 160), ...river('북한강', 'bukhan', 'The Bukhan', 240)];

const WEST = [[127.38, 38.312], [127.43, 38.314], [127.455, 38.316], [127.466, 38.319], [127.478, 38.318]];
const EAST = [[127.79, 38.335], [127.8, 38.347], [127.815, 38.353], [127.835, 38.355], [127.87, 38.354], [127.89, 38.349]];
const FRONT_13 = [...WEST, [127.484, 38.335], [127.492, 38.335], [127.505, 38.325], [127.53, 38.345], [127.56, 38.375], [127.59, 38.397], [127.615, 38.402], [127.655, 38.402], [127.705, 38.405], [127.715, 38.385], [127.759, 38.373], [127.755, 38.353], [127.771, 38.341], [127.785, 38.348], ...EAST];
const FRONT_15 = [...WEST, [127.505, 38.325], [127.55, 38.316], [127.62, 38.311], [127.7, 38.313], [127.75, 38.324], ...EAST];
const front = (side, path, id, name) => ({ side, path, id, name, width: 130 });

const SOURCES = {
  hermes: 'Walter G. Hermes, Truce Tent and Fighting Front (US Army Center of Military History, 1966).',
  miller: 'John Miller, Owen J. Carroll and Margaret E. Tackley, Korea 1951-1953 (US Army Center of Military History).',
  birtle: 'Andrew J. Birtle, Years of Stalemate (US Army Center of Military History).',
  pla: 'Chu Yang, PLA Daily (Chinese Ministry of Defence), 9 July 2023.',
  paper: 'The Paper (Shanghai), 28 July 2023.',
  chronology: 'Chronology of the war in Korea, news.12371.cn, 23 October 2014.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, until, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-last-battles-and-armistice/.plans/kumsong-1953.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, until ? `when: { from: "${when}", to: "${until}" }` : `when: "${when}"`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`),
    'map_sources:', '  - text: "Rivers: © OpenStreetMap contributors, ODbL"', '    url: https://www.openstreetmap.org/copyright', '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the blow in the night: 13 July from nine in the evening to midnight ---
const p1 = 'kumsong-the-blow-in-the-night';
writePlan(page(`020-${p1}`, 'The Blow in the Night', '13 July 1953', '1953-07-13', null, ['hermes', 'pla', 'paper', 'chronology']), {
  bbox: box(-17.6, -9.5, 17.2, 12),
  emblem: {
    water,
    works: [front(K, FRONT_13, 'main-line', 'The South Korean main line on the evening of 13 July')],
    // Kumsong and Jiaoyanshan have no marker here: at this scale each would cover the blocks beside it.
    units: [
      unit(K, -16.2, -6.3, 2400, 350, 'rok-ninth', 'South Korean 9th Division'),
      unit(K, -8.6, -0.5, 2900, 313, 'rok-capital', 'South Korean Capital Division, on the left shoulder of the bulge'),
      unit(K, -5.0, 2.8, 2300, 335, 'rok-sixth', 'South Korean 6th Division of the II Corps under Chung Il-kwon'),
      unit(K, 0.4, 3.2, 2400, 0, 'rok-eighth', 'South Korean 8th Division of the II Corps under Chung Il-kwon'),
      unit(K, 3.6, 3.0, 2300, 45, 'rok-third', 'South Korean 3rd Division of the II Corps under Chung Il-kwon, on the right shoulder of the bulge'),
      unit(K, 7.3, 0.5, 2200, 20, 'rok-fifth', 'South Korean 5th Division of the II Corps under Chung Il-kwon'),
      unit(K, 15.5, -2.3, 2400, 0, 'rok-seventh', 'South Korean 7th Division'),
      unit(C, -16.2, -0.8, 2200, 175, 'division-72', 'Chinese 72nd Division of the 24th Army, a reinforced regiment in the attack'),
      unit(C, -13.1, -0.2, 2200, 160, 'division-74', 'Chinese 74th Division of the 24th Army'),
      unit(C, -10.2, 2.6, 2400, 133, 'division-203', 'Chinese 203rd Division of the 68th Army, under Yang Yong'),
      unit(C, -10.3, 6.6, 2400, 150, 'division-130', 'Chinese 130th Division of the 54th Army, under Yang Yong'),
      unit(C, -6.8, 5.8, 2200, 160, 'division-204', 'Chinese 204th Division of the 68th Army, four battalions in the first attack, under Yang Yong'),
      unit(C, 0.3, 7.0, 3000, 185, 'centre-group', 'The Chinese centre group: the 67th Army with the 135th and 202nd Divisions, under Yang Yong'),
      unit(C, 5.5, 6.9, 2800, 215, 'east-group', 'Of the Chinese east group: the 60th Army and the 605th Regiment, under Yang Yong'),
      unit(C, 15.5, 2.2, 3000, 180, 'army-21', 'Chinese 21st Army of the east group, east of the Bukhan, under Yang Yong'),
    ],
    arrows: [
      arrow(C, [[-16.0, -1.5], [-15.3, -3.4], [-15.1, -5.3]], 260, 'division-72', 'The 72nd Division strikes the right flank of the 9th Division'),
      arrow(C, [[-12.9, -0.9], [-12.3, -2.2], [-11.6, -3.6]], 260, 'division-74', 'The 74th Division attacks where the 9th and the Capital Division meet'),
      arrow(C, [[-9.9, 2.0], [-9.4, 1.1], [-9.0, 0.2]], 260, 'division-203', 'The 203rd Division strikes the Capital Division'),
      arrow(C, [[-6.5, 5.1], [-6.0, 4.4], [-5.4, 3.5]], 260, 'division-204', 'The 204th Division attacks the 6th Division'),
      arrow(C, [[-0.8, 6.3], [-1.3, 5.3], [-1.9, 4.5]], 260, 'centre-group', 'The centre group goes for Jiaoyanshan'),
      arrow(C, [[0.7, 6.3], [0.7, 5.2], [0.6, 3.9]], 200, 'centre-group', 'Four companies surround an outpost of the 8th Division'),
      arrow(C, [[5.0, 6.2], [4.6, 5.1], [4.1, 3.8]], 200, 'east-group', 'A battalion attacks an outpost of the 3rd Division'),
      arrow(C, [[13.7, 2.2], [11.4, 2.4], [8.5, 1.1]], 200, 'army-21', 'Attacks keep the 5th Division busy'),
      arrow(C, [[15.5, 1.5], [15.6, 0.2], [15.5, -1.6]], 200, 'army-21', 'Attacks keep the 7th Division busy'),
      arrow(K, [[-17.0, -3.6], [-17.1, -4.6], [-16.9, -5.6]], 170, 'rok-ninth', 'The South Koreans pull back at Sniper Ridge', 'dashed'),
    ],
  },
  markers: {
    [`${p1}-capital-division`]: mark(P(-6.8, -2.6), 'Capital Division', 'On the left shoulder', K, 'swords'),
    [`${p1}-3rd-division`]: mark(P(4.4, -2.6), '3rd Division', 'On the right shoulder', K, 'swords'),
    [`${p1}-yang-yong`]: mark(P(2.9, 11.9), 'Yang Yong', 'Commands the 20th Army Group', C, 'user'),
    [`${p1}-24th-army`]: mark(P(-15.0, 4.7), '24th Army', 'Attacks on the west end', C, 'swords'),
  },
});

// --- 2. the shoulders give way: 14 July ---
const p2 = 'kumsong-the-shoulders-give-way';
writePlan(page(`030-${p2}`, 'The Shoulders Give Way', '14 July 1953', '1953-07-14', null, ['hermes', 'miller', 'pla', 'paper', 'chronology']), {
  bbox: box(-17.2, -8.5, 8.4, 8.3),
  emblem: {
    water,
    works: [front('neutral', FRONT_13, 'old-line', 'The main line before the attack')],
    units: [
      unit(K, -15.9, -7.0, 2400, 350, 'rok-ninth', 'South Korean 9th Division'),
      unit(K, -7.9, -1.4, 2800, 313, 'rok-capital', 'South Korean Capital Division, with the White Tiger regiment'),
      unit(K, -4.5, 1.6, 2000, 335, 'rok-sixth', 'South Korean 6th Division of the II Corps under Chung Il-kwon; one battalion is surrounded by morning'),
      unit(K, 0.5, 1.9, 2000, 0, 'rok-eighth', 'South Korean 8th Division of the II Corps under Chung Il-kwon'),
      unit(K, 2.95, 2.85, 1300, 45, 'rok-third', '22nd Regiment of the South Korean 3rd Division of the II Corps under Chung Il-kwon', { depth: 700 }),
      unit(K, 4.1, 1.7, 1300, 45, 'rok-third', '23rd Regiment of the South Korean 3rd Division of the II Corps under Chung Il-kwon', { depth: 700 }),
      unit(K, 2.75, 1.45, 1300, 45, 'rok-third', '18th Regiment of the South Korean 3rd Division of the II Corps under Chung Il-kwon, behind the other two', { depth: 700 }),
      unit(K, 7.2, -0.3, 2100, 20, 'rok-fifth', 'South Korean 5th Division of the II Corps under Chung Il-kwon'),
      unit(C, -14.9, -3.9, 2000, 190, 'division-72', 'Chinese 72nd Division of the 24th Army'),
      unit(C, -11.6, -2.3, 2000, 140, 'division-74', 'Chinese 74th Division of the 24th Army'),
      unit(C, -9.7, 0.6, 2400, 133, 'division-203', 'Chinese 203rd Division of the 68th Army, under Yang Yong'),
      unit(C, -5.6, 4.0, 2200, 155, 'division-204', 'Chinese 204th Division of the 68th Army, under Yang Yong'),
      unit(C, -0.1, 5.0, 2800, 190, 'centre-group', 'The Chinese centre group: the 67th Army with the 135th and 202nd Divisions, under Yang Yong'),
      unit(C, 5.1, 5.2, 2600, 220, 'east-group', 'Of the Chinese east group: the 60th Army and the 605th Regiment, under Yang Yong'),
    ],
    arrows: [
      arrow(C, [[-9.2, 0.1], [-8.0, -1.3], [-7.1, -2.6]], 130, 'division-203', 'A company and a squad dressed as South Koreans go for the White Tiger command post'),
      arrow(C, [[-5.3, 3.3], [-5.1, 2.9], [-4.85, 2.3]], 240, 'division-204', 'The 204th Division breaks into the main line of the 19th Regiment'),
      arrow(C, [[-6.5, 3.2], [-7.2, 2.0], [-7.2, 0.4]], 240, 'division-204', 'Part of the 204th Division swings west against the Capital Division'),
      arrow(C, [[-0.8, 4.3], [-1.1, 3.8], [-1.6, 3.4]], 240, 'centre-group', 'The centre group takes the middle and the east peak of Jiaoyanshan by 00:44'),
      arrow(C, [[4.7, 4.5], [4.3, 3.7], [3.9, 2.7]], 240, 'east-group', 'Attacks break into the main line of the 3rd Division'),
      arrow(C, [[6.3, 4.3], [6.5, 2.2], [5.6, 0.7], [4.2, 0.6]], 130, 'east-group', 'Four companies come through the sector of the 5th Division and behind the 23rd Regiment'),
      arrow(C, [[4.0, 5.2], [2.9, 4.5], [1.7, 3.3]], 200, 'east-group', 'The 181st Division attacks west towards the land north of the Kumsong River'),
      arrow(K, [[-6.6, -0.9], [-5.5, -3.0], [-3.9, -5.4]], 190, 'rok-capital', 'The right and the centre of the Capital Division fall back into the zone of the II Corps', 'dashed'),
      arrow(K, [[-9.2, -2.9], [-9.3, -4.8], [-9.0, -6.8]], 190, 'rok-capital', 'The left of the Capital Division falls back in order', 'dashed'),
      arrow(K, [[-4.2, 0.9], [-2.9, -2.0], [-1.9, -5.4]], 190, 'rok-sixth', 'The 6th Division pulls back', 'dashed'),
      arrow(K, [[0.5, 1.2], [0.6, -1.8], [0.5, -5.4]], 190, 'rok-eighth', 'The 8th Division falls back on Taylor\'s order', 'dashed'),
      arrow(K, [[2.5, 0.7], [2.9, -1.8], [2.9, -5.3]], 190, 'rok-third', 'The 3rd Division pulls back', 'dashed'),
      arrow(K, [[7.0, -1.0], [6.9, -3.0], [6.3, -5.0]], 190, 'rok-fifth', 'The 5th Division falls back on Taylor\'s order', 'dashed'),
    ],
  },
  markers: {
    [`${p2}-capital-division`]: mark(P(-6.3, -5.0), 'Capital Division', 'Gives way in the west', K, 'swords'),
    [`${p2}-3rd-division`]: mark(P(4.9, -6.4), '3rd Division', 'Gives way in the east', K, 'swords'),
    [`${p2}-jiaoyanshan`]: mark(JIAOYANSHAN, 'Jiaoyanshan', undefined, C, 'mountain'),
    [`${p2}-kumsong-river`]: { lnglat: RIVER, icon: 'waves', label: 'the Kumsong River' },
    [`${p2}-taylor`]: mark(P(-1.0, -7.3), 'Maxwell Taylor', 'Commands the US Eighth Army', A, 'user'),
  },
});

// --- 3. a new front: 15 and 16 July ---
const p3 = 'kumsong-a-new-front';
writePlan(page(`040-${p3}`, 'A New Front', '15 – 16 July 1953', '1953-07-15', '1953-07-16', ['hermes', 'miller', 'birtle', 'pla', 'paper', 'chronology']), {
  bbox: box(-20.5, -14.5, 17, 6),
  emblem: {
    water,
    works: [
      front('neutral', FRONT_13, 'old-line', 'The main line before the attack'),
      front(K, FRONT_15, 'new-front', 'The front on 15 July'),
    ],
    units: [
      unit(A, -18.8, -6.8, 1800, 0, 'us-airborne', 'US 187th Airborne Regimental Combat Team, in Maxwell Taylor\'s US Eighth Army'),
      unit(K, -15.7, -6.6, 2400, 0, 'rok-ninth', 'South Korean 9th Division'),
      unit(A, -10.8, -6.3, 2600, 5, 'us-third', 'US 3rd Division, in Maxwell Taylor\'s US Eighth Army'),
      unit(K, -7.5, -6.6, 1800, 5, 'rok-capital', 'What is left of the South Korean Capital Division, under the US 3rd Division'),
      unit(K, -3.6, -7.0, 2300, 0, 'rok-eleventh', 'South Korean 11th Division of the II Corps under Chung Il-kwon'),
      unit(K, 1.1, -7.0, 2300, 0, 'rok-eighth', 'South Korean 8th Division of the II Corps under Chung Il-kwon'),
      unit(K, 6.1, -6.3, 2300, 350, 'rok-fifth', 'South Korean 5th Division of the II Corps under Chung Il-kwon'),
      unit(K, -1.9, -10.0, 2000, 0, 'rok-sixth', 'South Korean 6th Division of the II Corps under Chung Il-kwon, out of the line'),
      unit(K, 2.1, -10.0, 2000, 0, 'rok-third', 'South Korean 3rd Division of the II Corps under Chung Il-kwon, out of the line'),
      unit(C, -15.2, -2.9, 2000, 185, 'division-72', 'Chinese 72nd Division of the 24th Army'),
      unit(C, -12.1, -2.7, 2000, 180, 'division-74', 'Chinese 74th Division of the 24th Army'),
      unit(C, -9.0, -3.1, 2200, 180, 'division-203', 'Chinese 203rd Division of the 68th Army, under Yang Yong'),
      unit(C, -6.2, -3.4, 2200, 180, 'division-130', 'Chinese 130th Division of the 54th Army, under Yang Yong'),
      unit(C, -3.3, -3.6, 2200, 180, 'division-204', 'Chinese 204th Division of the 68th Army, under Yang Yong'),
      unit(C, 0.8, -3.6, 3000, 180, 'centre-group', 'The Chinese centre group: the 67th Army with the 135th and 202nd Divisions, under Yang Yong'),
      unit(C, 5.7, -2.9, 2800, 175, 'east-group', 'Of the Chinese east group: the 60th Army and the 605th Regiment, under Yang Yong'),
      unit(C, 14.5, 1.4, 3000, 180, 'army-21', 'Chinese 21st Army of the east group, at the Bukhan, under Yang Yong'),
    ],
    arrows: [
      arrow(A, [[-19.6, -10.4], [-19.3, -9.0], [-18.9, -7.5]], 220, 'us-airborne', 'The airborne troops take over a part of the line of the 9th Division'),
      arrow(A, [[-10.4, -10.4], [-10.5, -8.8], [-10.7, -7.0]], 220, 'us-third', 'The US 3rd Division moves up into the front of the Capital Division'),
      arrow(K, [[-4.6, -11.0], [-4.3, -9.4], [-3.8, -7.7]], 220, 'rok-eleventh', 'The 11th Division comes up from reserve'),
      arrow(K, [[-1.3, -6.0], [-1.2, -7.6], [-1.6, -9.3]], 170, 'rok-sixth', 'The 6th Division leaves the line', 'dashed'),
      arrow(K, [[3.5, -5.9], [3.6, -7.8], [2.7, -9.3]], 170, 'rok-third', 'The 3rd Division leaves the line', 'dashed'),
      arrow(C, [[-3.3, -4.3], [-3.4, -5.1], [-3.5, -6.2]], 240, 'division-204', 'The Chinese push on south on 15 and 16 July, more slowly'),
      arrow(C, [[0.9, -4.3], [1.0, -5.1], [1.1, -6.2]], 240, 'centre-group', 'The Chinese push on south on 15 and 16 July, more slowly'),
    ],
  },
  markers: {
    [`${p3}-us-3rd-division`]: mark(P(-8.5, -9.1), 'US 3rd Division', 'Takes over the front', A, 'swords'),
    [`${p3}-airborne`]: mark(P(-17.2, -8.9), '187th Airborne', 'Flown in from Japan', A, 'swords'),
    [`${p3}-11th-division`]: mark(P(-3.6, -13.0), '11th Division', 'Comes up from reserve', K, 'swords'),
    [`${p3}-chung-il-kwon`]: mark(P(7.8, -8.9), 'Chung Il-kwon', 'Commands the South Korean II Corps', K, 'user'),
    [`${p3}-yang-yong`]: mark(P(-1.3, 1.6), 'Yang Yong', 'Commands the 20th Army Group', C, 'user'),
  },
});

console.log('kumsong-1953: wrote 3 phase pages');
