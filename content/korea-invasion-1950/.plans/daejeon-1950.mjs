// Writes the three phase pages of the battle of Daejeon, 19 and 20 July 1950: page.yaml and markers.yaml. Change them
// here and run it again: `node content/korea-invasion-1950/.plans/daejeon-1950.mjs` from the repo root.
//
// The plan is .plan/040-the-geum-and-daejeon/battles/daejeon-1950.yaml. Its claims give roads, distances and
// directions from the city and no coordinates, so each block stands where those put it on the ground of today. These
// are reconstructions:
//   - the northern column on the Nonsan road on 20 July, and its place at the end of the second phase;
//   - the 3rd Division's way into the city from the north, and the 3rd Battalion's way down from its ridge;
//   - where in the hills south of the city the two battalions stop, and where Dean leaves his party;
//   - the school yard of the wrong turn, placed north of the Okcheon road, over the railway;
//   - the places inside the city of the command post, the guns, the scouts, the tanks and the rocket teams.
// The way of the night march is not known (040.81), so it has blocks and no arrow. The widths of all units are unknown
// and chosen to read on the map; no text gives them.
//
// The Yudeungcheon leaves out three points of a sharp bend, which the map drew as a solid wedge when zoomed out.
//
// Places are written as [lon, lat]. The Gapcheon, the Yudeungcheon and the Daejeoncheon come from the ground file.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/040-the-geum-and-daejeon';
const N = 'north-korea', A = 'usa';

const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon) => ({ lnglat, icon, color, label, note });

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/040-the-geum-and-daejeon/battles/daejeon-1950-ground.geojson'), 'utf8')).features;
const course = name => ground.filter(g => g.properties.name === name).sort((a, b) => b.properties.km - a.properties.km)[0].geometry.coordinates;
const water = [
  { path: course('갑천'), width: 110, id: 'gapcheon', name: 'The Gapcheon' },
  { path: course('유등천').filter((_, i) => ![50, 53, 54].includes(i)), width: 100, id: 'yudeungcheon', name: 'The Yudeungcheon' },
  { path: course('대전천'), width: 70, id: 'daejeoncheon', name: 'The Daejeoncheon' },
];

// Places. Yuseong, the airfield and the city stand where the battle's own page has them.
const CITY = [127.43, 36.33], YUSEONG = [127.345, 36.36], AIRFIELD = [127.39, 36.35];
const CROSSROADS = [127.406, 36.3295], TUNNELS = [127.4935, 36.3195];

// The units that stand in one place on more than one phase.
const third34 = unit(A, 'infantry', [127.4065, 36.3475], 1200, 420, 290, 'third-battalion-34th', 'The 3rd Battalion of the 34th Infantry, on the ridge between the airfield and the city');
const okcheonBlock = unit(N, 'infantry', [127.483, 36.3245], 1500, 420, 180, 'night-march', 'Northern infantry of the 16th and 18th Regiments, on the road to Okcheon');
const geumsanBlock = unit(N, 'infantry', [127.4665, 36.277], 700, 420, 340, 'night-march', 'Northern infantry of the 16th and 18th Regiments, on the road to Geumsan');
const twentyFirst = unit(A, 'infantry', [127.53, 36.309], 1500, 450, 285, 'twenty-first-infantry', 'The 21st Infantry under Richard W. Stephens, across the road in front of Okcheon');
const guns = unit(A, 'artillery', [127.4265, 36.3075], 700, 420, 300, 'american-guns', 'The American guns, on the south edge of the city');
const commandPost = unit(A, 'camp', [127.4155, 36.3255], 530, 530, 0, 'command-post', 'Command post of the 34th Infantry under Charles E. Beauchamp, in the city');
const firstInHills = unit(A, 'infantry', [127.416, 36.2975], 900, 420, 330, 'first-battalion-34th', 'The 1st Battalion of the 34th Infantry under Harold B. Ayres, in the hills south of the city');
const secondInHills = unit(A, 'infantry', [127.399, 36.2855], 900, 420, 330, 'second-battalion-19th', 'The 2nd Battalion of the 19th Infantry, in the hills south of the city');

// The first phase has the widest frame, so its blocks are deeper there, to read on a phone.
const deep = u => ({ ...u, depth: 530 });

const SOURCES = {
  appleman: 'Roy E. Appleman, South to the Naktong, North to the Yalu, US Army official history, ch. XI.',
  encyclopedia: 'Encyclopedia of Korean Culture, article on the battle of Daejeon.',
  north: 'The official North Korean history of the war (1981).',
  wiersema: 'Study of the 24th Infantry Division in the first weeks of the war, US Defense Technical Information Center, ADA612249.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-invasion-1950/.plans/daejeon-1950.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. 19 July: Yuseong is lost, the line behind the Gapcheon stands, the night march gets behind the city ---
writePlan(page('070-daejeon-the-first-day', 'Daejeon: The First Day', '19 July 1950', '1950-07-19',
  ['appleman', 'encyclopedia', 'north']), {
  bbox: [127.309, 36.226, 127.533, 36.395],
  emblem: {
    water,
    units: [
      unit(N, 'infantry', [127.334, 36.3805], 1300, 530, 150, 'third-division', 'The northern 3rd Division under Lee Yong-ho'),
      unit(N, 'infantry', [127.327, 36.3585], 1000, 530, 90, 'fifth-regiment', 'The northern 5th Regiment of the 4th Division'),
      unit(N, 'artillery', [127.3115, 36.3725], 900, 530, 115, 'northern-guns', 'Northern guns, northwest of Yuseong'),
      unit(N, 'infantry', [127.341, 36.3025], 1300, 530, 85, 'nonsan-column', 'The northern 16th and 18th Regiments of the 4th Division under Lee Kwon-mu, with guns and tanks'),
      unit(N, 'infantry', [127.477, 36.25], 700, 530, 340, 'night-march', 'Northern infantry of the 16th and 18th Regiments, on the road to Geumsan'),
      deep(okcheonBlock),
      unit(A, 'infantry', [127.366, 36.3455], 2000, 530, 285, 'first-battalion-34th', 'The 1st Battalion of the 34th Infantry under Harold B. Ayres, across the Seoul road'),
      unit(A, 'infantry', [127.3745, 36.3585], 550, 530, 285, 'b-company', 'B Company of the 34th Infantry, back from Yuseong'),
      unit(A, 'infantry', [127.368, 36.3135], 1700, 530, 265, 'second-battalion-19th', 'The 2nd Battalion of the 19th Infantry, at the Nonsan road'),
      unit(A, 'infantry', [127.3685, 36.3005], 550, 530, 265, 'l-company', 'L Company of the 34th Infantry, at the bridge over the Gapcheon'),
      deep(third34), deep(guns), deep(commandPost), deep(twentyFirst),
      unit(A, 'light', [127.4465, 36.3245], 550, 530, 180, 'scouts', 'The scouts of the division, called in from Geumsan'),
    ],
    arrows: [
      arrow(N, [[127.303, 36.399], [127.316, 36.394], [127.328, 36.386]], 150, 'third-division', 'The 3rd Division comes up to Yuseong from the northwest'),
      arrow(N, [[127.299, 36.357], [127.308, 36.3565], [127.32, 36.358]], 150, 'fifth-regiment', 'The 5th Regiment comes by the hill road from Gongju'),
      arrow(N, [[127.299, 36.2955], [127.313, 36.3], [127.333, 36.3015]], 150, 'nonsan-column', 'Most of the 4th Division comes from Nonsan'),
      arrow(N, [[127.32, 36.3685], [127.383, 36.3515]], 110, 'northern-guns', 'Northern guns shell the airfield from just before noon', 'fire'),
      arrow(A, [[127.343, 36.3565], [127.357, 36.3595], [127.3695, 36.359]], 90, 'b-company', 'B Company gives up Yuseong in the evening', 'dashed'),
      arrow(A, [[127.424, 36.333], [127.4, 36.324], [127.374, 36.315]], 110, 'second-battalion-19th', 'The 2nd Battalion of the 19th Infantry goes up to the bridge after 13.00'),
      arrow(A, [[127.393, 36.3465], [127.4035, 36.337], [127.4125, 36.3295]], 80, 'command-post', 'The command post moves into the city after dark'),
      arrow(A, [[127.3905, 36.3455], [127.401, 36.326], [127.421, 36.3095]], 80, 'american-guns', 'The guns move to the south edge of the city after dark'),
      arrow(A, [[127.488, 36.238], [127.468, 36.27], [127.458, 36.299], [127.4485, 36.32]], 80, 'scouts', 'The scouts come in from Geumsan'),
    ],
    clashes: [{ at: [127.3595, 36.3025], size: 380 }],
  },
  markers: {
    'yuseong-0719': mark(YUSEONG, 'Yuseong', 'Lost at evening', N, 'map-pin'),
    'daejeon-airfield-0719': mark(AIRFIELD, 'Daejeon airfield', 'Shelled by northern guns', A, 'plane'),
    'daejeon-city-0719': mark(CITY, 'Daejeon', 'Command post, after dark', A, 'landmark'),
    'lee-yong-ho-0719': mark([127.361, 36.394], 'Lee Yong-ho', 'Leads the 3rd Division', N, 'user'),
    'lee-kwon-mu-0719': mark([127.318, 36.285], 'Lee Kwon-mu', 'Leads the 4th Division', N, 'user'),
    'geumsan-road-0719': mark([127.488, 36.2395], 'Geumsan road', 'Blocked in the night', N, 'ban'),
  },
});

// --- 2. 20 July to the early afternoon: the line breaks, and tanks come into the city alone ---
writePlan(page('080-daejeon-tanks-in-the-city', 'Daejeon: Tanks in the City', '20 July 1950', '1950-07-20',
  ['appleman', 'encyclopedia']), {
  bbox: [127.355, 36.268, 127.49, 36.368],
  emblem: {
    water,
    units: [
      unit(N, 'infantry', [127.3755, 36.349], 800, 420, 110, 'fifth-regiment', 'The northern 5th Regiment of the 4th Division, at the airfield'),
      unit(N, 'armour', [127.4215, 36.3345], 460, 340, 120, 'northern-tanks', 'Northern tanks, coming into the city singly or in small groups'),
      unit(N, 'armour', [127.4375, 36.3355], 460, 340, 120, 'northern-tanks', 'Northern tanks, coming into the city singly or in small groups'),
      unit(N, 'infantry', [127.3715, 36.3105], 900, 450, 70, 'nonsan-column', 'Northern infantry of the 4th Division under Lee Kwon-mu, on the Nonsan road'),
      geumsanBlock, okcheonBlock, firstInHills, secondInHills, third34, guns, commandPost,
      unit(A, 'light', [127.4035, 36.3255], 460, 340, 300, 'rocket-teams', 'The team with the new rocket launcher that hits a tank at the crossroads before dawn'),
      unit(A, 'light', [127.4275, 36.3385], 460, 340, 300, 'rocket-teams', 'Infantry and engineers with the new rocket launcher'),
      unit(A, 'infantry', [127.4385, 36.3265], 360, 340, 0, 'dean', 'William Dean and the men who hunt a tank with him'),
    ],
    arrows: [
      arrow(N, [[127.3485, 36.3605], [127.357, 36.3535], [127.372, 36.3425], [127.39, 36.3355], [127.4165, 36.3335]], 130, 'northern-tanks', 'Tanks come down the Seoul road from about 3.00 and enter the city from daybreak'),
      arrow(N, [[127.351, 36.368], [127.36, 36.361], [127.37, 36.3535]], 120, 'fifth-regiment', 'The 5th Regiment attacks along the Seoul road and takes the airfield'),
      arrow(N, [[127.3485, 36.3035], [127.357, 36.3055], [127.366, 36.309]], 120, 'nonsan-column', 'Northern infantry comes on along the Nonsan road'),
      arrow(A, [[127.3695, 36.3405], [127.386, 36.323], [127.4, 36.31], [127.411, 36.301]], 100, 'first-battalion-34th', 'The 1st Battalion of the 34th Infantry goes off into the hills', 'dashed'),
      arrow(A, [[127.3705, 36.318], [127.3835, 36.306], [127.394, 36.2895]], 100, 'second-battalion-19th', 'The 2nd Battalion of the 19th Infantry goes off into the hills', 'dashed'),
    ],
    clashes: [{ at: [127.3655, 36.3495], size: 320 }, { at: CROSSROADS, size: 220 }, { at: [127.4375, 36.331], size: 220 }],
  },
  markers: {
    'daejeon-airfield-0720': mark(AIRFIELD, 'Daejeon airfield', 'Claimed by 4.00', N, 'plane'),
    'beauchamp-0720': mark([127.4275, 36.3265], 'Charles E. Beauchamp', 'Leads the 34th Infantry', A, 'user'),
    'dean-0720': mark([127.453, 36.3305], 'William Dean', 'Hunts a tank, about 14.00', A, 'user'),
  },
});

// --- 3. 20 July from the afternoon into the night: the road out is blocked ---
writePlan(page('090-daejeon-the-road-to-okcheon', 'Daejeon: The Road to Okcheon', '20 July 1950', '1950-07-20',
  ['appleman', 'encyclopedia', 'north', 'wiersema']), {
  bbox: [127.385, 36.258, 127.545, 36.37],
  emblem: {
    water,
    units: [
      unit(N, 'infantry', [127.427, 36.3455], 1200, 450, 180, 'third-division', 'The northern 3rd Division under Lee Yong-ho'),
      geumsanBlock, okcheonBlock, firstInHills, secondInHills, twentyFirst,
      unit(A, 'infantry', [127.4195, 36.331], 600, 400, 110, 'third-battalion-34th', 'The 3rd Battalion of the 34th Infantry, in the city'),
      unit(A, 'infantry', [127.4565, 36.3175], 420, 800, 95, 'main-column', 'The main column: lorries and guns with the troops left in the city'),
      unit(A, 'infantry', [127.4505, 36.3305], 400, 400, 45, 'main-column', 'The part of the main column that takes a wrong turn into a school yard'),
      unit(A, 'infantry', [127.4525, 36.2705], 380, 380, 180, 'dean', 'William Dean and the men with him, in the hills'),
    ],
    arrows: [
      arrow(N, [[127.4215, 36.369], [127.4235, 36.359], [127.426, 36.3495]], 130, 'third-division', 'The 3rd Division closes on the city from the north'),
      arrow(A, [[127.4035, 36.347], [127.4075, 36.339], [127.4145, 36.3325]], 80, 'third-battalion-34th', 'The 3rd Battalion comes down from its ridge into the city'),
      arrow(A, [[127.429, 36.3265], [127.44, 36.3235], [127.4505, 36.3185]], 100, 'main-column', 'The main column leaves just after 18.00', 'dashed'),
      arrow(A, [[127.4385, 36.3245], [127.443, 36.327], [127.447, 36.329]], 70, 'main-column', 'Part of the column takes a wrong turn', 'dashed'),
      arrow(A, [[127.436, 36.3225], [127.445, 36.311], [127.457, 36.299], [127.462, 36.285]], 80, 'dean', 'Dean misses the turn to Okcheon and drives south', 'dashed'),
      arrow(A, [[127.4615, 36.2835], [127.457, 36.279], [127.454, 36.2745]], 60, 'dean', 'Dean and his party go into the hills on foot', 'dashed'),
      arrow(N, [[127.4735, 36.3225], [127.462, 36.319]], 90, 'night-march', 'Mortar fire stops the column just outside the city', 'fire'),
    ],
    clashes: [{ at: [127.463, 36.2825], size: 260 }],
  },
  markers: {
    'daejeon-city-0720': mark(CITY, 'Daejeon', 'Northern by evening', N, 'flag'),
    'okcheon-road-0720': mark(TUNNELS, 'First tunnels', 'The end of the northern block', N, 'ban'),
    'geumsan-road-0720': mark([127.4715, 36.2695], 'Geumsan road', 'Blocked since the night before', N, 'ban'),
    'dean-missing-0720': mark([127.4435, 36.2705], 'William Dean', 'Missing in the night', A, 'user'),
    'stephens-0720': mark([127.5285, 36.2985], 'Richard W. Stephens', 'Leads the 21st Infantry', A, 'user'),
  },
});

console.log('daejeon-1950: wrote 3 phase pages');
