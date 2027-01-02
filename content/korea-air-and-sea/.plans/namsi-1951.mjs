// Writes the three phase pages of the air battle of Namsi, 23 October 1951: page.yaml, markers.yaml. Change them here
// and run it again: `node content/korea-air-and-sea/.plans/namsi-1951.mjs` from the repo root.
//
// The plan is .plan/050-roads-rails-and-the-talks/battles/namsi-1951.yaml. The fight is in the air: no work, no river
// and no front is drawn. No source gives a height, a course or a clock hour, so the place of every block is a
// reconstruction that keeps what the sources do give: the Sabres fight south of the Yalu and north of the bombers, by
// one account near Namsi; Charlie leads; the MiGs are round the bombers on the run; the bombers break left past the
// target; the leading one comes down at the coast, at a point no source names. The run is drawn from the south, so left
// is west. The sizes of the blocks are chosen to read on a phone: no text gives them.
//
// A flight of bombers is one silhouette, since the number of B-29s in each flight is not known, only the eight of all.
// The fighters stand in two or more groups under one id: how they were divided is not known either, and each name gives
// the strength of the whole.
//
// The icon of a marker hangs under its point, and its name and note under the icon: on a phone the icon covers about 5 km
// on the second and the third page and 10 km on the first. Namsi's own covers more, so no arrow ends at the airfield.
//
// Frame: origin at the airfield of Namsi, u due north, w east. All distances below are kilometres.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';
import { fileURLToPath } from 'node:url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const SECTION = 'pages/050-roads-rails-and-the-talks';
const writePlan = planWriter(STORY);
const load = file => yaml.load(fs.readFileSync(path.join(STORY, file), 'utf8'), { schema: yaml.JSON_SCHEMA });
const planned = load('.plan/050-roads-rails-and-the-talks/pages.yaml');
// The northern land and the border on the Yalu, as the battle's own page shows them.
const ZONES = load(`${SECTION}/060-namsi/page.yaml`).zones.filter(id => id.startsWith('north-korea'));

const f = frame([125.21, 39.92], 0);
const P = (u, w) => f.p(u * 1000, w * 1000);
const line = pts => pts.map(([u, w]) => P(u, w));
const box = (south, west, north, east) => f.box([[south * 1000, west * 1000], [north * 1000, east * 1000]], 0);

const unit = (side, type, id, name, [u, w], facing, width, depth, count) =>
  ({ side, type, at: P(u, w), width: width * 1000, depth: depth * 1000, facing, count, id, name });
const arrow = (side, id, name, pts, width, style) =>
  ({ side, path: line(pts), width: width * 1000, id, name, ...(style ? { style } : {}) });
const clash = (u, w, size) => ({ at: P(u, w), size: size * 1000 });
const mark = (u, w, icon, color, label, note) => ({ lnglat: P(u, w), icon, color, label, note });

const sabres = (...at) => unit('usa', 'fighter', 'sabres', '34 F-86 Sabres of the 4th Wing, the screen ahead of the bombers', ...at);
const f84s = (...at) => unit('usa', 'fighter', 'f84s', '55 F-84s of the 49th and 136th Wings, in all: the close escort', ...at);
const flight = (id, name, ...at) => unit('usa', 'heavy-bomber', id, `${name}; the three flights have eight B-29s together`, ...at, 1);
const migsNorth = (...at) => unit('soviet', 'fighter', 'migs-north', 'About 100 MiGs in all, by the American accounts, round the Sabres', ...at);
const migsNamsi = (...at) => unit('soviet', 'fighter', 'migs-namsi', 'About 50 MiGs in all, by the American accounts, round the bombers', ...at);

const SOURCES = {
  futrell: 'Robert F. Futrell, The United States Air Force in Korea 1950-1953, chapter 13',
  yblood: "William T. Y'Blood, MiG Alley: The Fight for Air Superiority",
  steadfast: 'Steadfast and Courageous: FEAF Bomber Command and the Air War in Korea, 1950-1953',
  chronology: 'A. Timothy Warnock (ed.), The USAF in Korea: A Chronology 1950-1953',
  pokladov: 'S. I. Pokladov, on the use of the air forces of both sides in the Korean War, Koreevedenie 2023, no. 3 (4), in Russian',
};
const q = s => JSON.stringify(s);
function page(number, id, sources) {
  const { title, date, when } = planned.find(p => p.id === id);
  const dir = `${SECTION}/${number}-${id}`;
  fs.mkdirSync(path.join(STORY, dir), { recursive: true });
  fs.writeFileSync(path.join(STORY, dir, 'page.yaml'), [
    '# Written by content/korea-air-and-sea/.plans/namsi-1951.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, `zones: [${ZONES.join(', ')}]`, 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return dir;
}

// --- 1. the screen: the MiGs box in the Sabres; the bombers fly on farther south ---
writePlan(page('070', 'namsi-the-screen', ['futrell', 'yblood']), {
  bbox: box(-45, -52, 59, 42),
  emblem: {
    units: [
      sabres([20, -14], 315, 11, 7, 5),
      migsNorth([31, -25], 135, 9, 6, 3),
      migsNorth([31, -3], 225, 9, 6, 3),
      migsNorth([9, -25], 45, 9, 6, 3),
      migsNorth([9, -3], 315, 9, 6, 3),
      flight('charlie', 'Charlie, the leading flight of the 307th Wing, with Captain Shields in front', [-22, 0], 0, 7.5, 7.5),
      flight('able', 'Able, a flight of the 307th Wing', [-33, -6], 0, 7.5, 7.5),
      flight('baker', 'Baker, a flight of the 307th Wing', [-33, 6], 0, 7.5, 7.5),
      f84s([-27, -16], 0, 9, 6, 3),
      f84s([-27, 16], 0, 9, 6, 3),
    ],
    arrows: [
      arrow('soviet', 'migs-north', 'The MiGs come at the Sabres', [[50, -44], [44, -33], [36, -27]], 1.8),
      arrow('soviet', 'migs-north', 'The MiGs come at the Sabres', [[56, -38], [47, -20], [37, -7]], 1.8),
      arrow('usa', 'charlie', 'The bombers fly on towards Namsi', [[-28, -8.6], [-22, -8.6], [-16, -8.6]], 1.8),
    ],
    clashes: [clash(26, -20, 3.5), clash(14, -8, 3.5)],
  },
  show: ['namsi-airfield'],
  markers: {
    'namsi-the-screen-sabres': mark(21, 12, 'plane', 'usa', 'Sabres', '34 in the screen, boxed in'),
    'namsi-the-screen-migs': mark(45, 11, 'plane', 'soviet', 'MiGs', 'About 100, by the American accounts'),
    'namsi-the-screen-bombers': mark(-41, 0, 'plane', 'usa', 'B-29s', 'Eight bombers in three flights'),
    'namsi-the-screen-f84s': mark(-27, 26, 'plane', 'usa', 'F-84s', '55, close round the bombers'),
  },
});

// --- 2. the run to the target: the MiGs circle and break through; the leading bomber burns and bombs ---
writePlan(page('080', 'namsi-the-run-to-the-target', ['futrell', 'yblood', 'steadfast']), {
  bbox: box(-36, -25, 13, 25),
  emblem: {
    units: [
      flight('charlie', 'Charlie, the leading flight, with Captain Shields in front', [-11, 0], 0, 6, 6),
      flight('able', 'Able, a flight of the 307th Wing', [-21, -5], 0, 6, 6),
      flight('baker', 'Baker, a flight of the 307th Wing', [-21, 5], 0, 6, 6),
      f84s([-16, -13.5], 0, 7, 4.5, 3),
      f84s([-16, 13.5], 0, 7, 4.5, 3),
      migsNamsi([3, -17], 45, 7, 4.5, 3),
      migsNamsi([3, 17], 135, 7, 4.5, 3),
      migsNamsi([-29, 17], 225, 7, 4.5, 3),
      migsNamsi([-29, -17], 315, 7, 4.5, 3),
    ],
    arrows: [
      arrow('soviet', 'migs-namsi', 'The MiGs circle the formation', [[-24, -20], [-13, -22.5], [-3, -20.5]], 0.9),
      arrow('soviet', 'migs-namsi', 'The MiGs circle the formation', [[-3, 20.5], [-13, 22.5], [-24, 20]], 0.9),
      arrow('usa', 'charlie', 'Charlie leads the bombers over the target', [[-15, -4.8], [-11, -4.8], [-7, -4.8]], 1),
      arrow('soviet', 'migs-namsi', 'MiGs dive down through the bombers', [[2.5, 12], [-8, 7], [-14.8, 3.2], [-17.5, 0.5], [-29, -0.5]], 0.9),
      arrow('soviet', 'migs-namsi', 'One flight of MiGs climbs straight up under the bombers', [[-35, 5], [-30, 5], [-25.3, 5]], 0.9),
    ],
    clashes: [clash(-16.2, 1.2, 2.2)],
  },
  show: ['namsi-airfield'],
  markers: {
    'namsi-the-run-to-the-target-shields': mark(-8.2, -11, 'user', 'usa', 'Shields', 'Bombs from a burning B-29'),
    'namsi-the-run-to-the-target-f84s': mark(-18.5, 13.5, 'plane', 'usa', 'F-84s', '55, too slow for the MiGs'),
    'namsi-the-run-to-the-target-migs': mark(9, -7.5, 'plane', 'soviet', 'MiGs', 'About 50, by the American accounts'),
  },
});

// --- 3. the break to the left: the bombers turn past the target, and the escort loses them ---
writePlan(page('090', 'namsi-the-break-to-the-left', ['futrell', 'chronology', 'steadfast', 'pokladov']), {
  bbox: box(-33, -38, 27, 18),
  emblem: {
    units: [
      flight('charlie', 'Charlie, its leading bomber on fire', [7, -23], 255, 6, 6),
      flight('able', 'Able, which loses a bomber', [14, -11], 270, 6, 6),
      flight('baker', 'Baker, which loses a bomber', [3, -11], 270, 6, 6),
      f84s([14, 7], 200, 7, 4.5, 3),
      f84s([-7, 9], 330, 7, 4.5, 3),
      migsNamsi([22, -22], 150, 7, 4.5, 3),
      migsNamsi([23, 0], 230, 7, 4.5, 3),
      migsNamsi([-7, -20], 35, 7, 4.5, 3),
    ],
    arrows: [
      arrow('usa', 'break-left', 'The bombers break left after their bombs', [[3, 0], [7.5, -2], [8.5, -8], [8.5, -17]], 1),
      arrow('soviet', 'migs-namsi', 'The MiGs go on attacking as the bombers gather', [[20.5, -4], [18.5, -6.5], [16.5, -8.5]], 0.9),
      arrow('soviet', 'migs-namsi', 'The MiGs go on attacking as the bombers gather', [[-4.5, -18], [-2, -16], [0.5, -14]], 0.9),
      arrow('usa', 'charlie', 'The burning bomber of Captain Shields reaches the coast', [[4, -26.5], [-8, -30], [-21.5, -29.8]], 0.9, 'dashed'),
      arrow('usa', 'bombers-leave', 'The five bombers that are left make for landings in Korea and Japan', [[-1, -9.5], [-14, -9], [-30, -6]], 0.9, 'dashed'),
    ],
    clashes: [clash(17, -9, 2.2), clash(0.5, -14, 2.2)],
  },
  show: ['namsi-airfield'],
  markers: {
    'namsi-the-break-to-the-left-shields': mark(-22.9, -29.4, 'skull', 'usa', 'Shields', 'His crew jumps; he dies'),
    'namsi-the-break-to-the-left-able': mark(18.5, -17.5, 'plane', 'usa', 'Able', 'Loses one B-29'),
    'namsi-the-break-to-the-left-baker': mark(-3.5, -13.4, 'plane', 'usa', 'Baker', 'Loses one B-29'),
    'namsi-the-break-to-the-left-f84s': mark(8, 11, 'plane', 'usa', 'F-84s', 'In confusion at the turn'),
    'namsi-the-break-to-the-left-migs': mark(26.8, -11, 'plane', 'soviet', 'MiGs', 'Attack as the bombers gather'),
  },
});
