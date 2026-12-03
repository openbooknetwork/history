// Writes the three phase pages of the battle of Dan-no-ura, 25 April 1185: page.yaml and markers.yaml. Change them
// here and run it again: `node content/genpei-war/.plans/dan-no-ura-1185.mjs` from the repo root.
//
// The plan is .plan/060-yashima-and-dan-no-ura/battles/dan-no-ura-1185.yaml. The field is open water at the eastern
// mouth of the Straits of Shimonoseki, off Dan-no-ura, where the straits begin to widen into the Inland Sea
// (060.21). No river or lake lies on it, so the plan has no water and no land: the coasts are the base map's.
// `harita coast Japan 130.85 33.88 131.10 34.05` gives them: the Nagato shore runs from [130.932, 33.946] by
// [130.968, 33.971] to [131.014, 34.015], the Kyushu shore from [130.950, 33.938] by [130.978, 33.958] to
// [131.007, 33.966]. Between them the channel is about 1.7 km wide, and its axis runs about bearing 50.
//
// Positions, reconstruction as the plan gives them: the Taira van's front about [130.975, 33.967] on the axis of
// the channel, a little north of the plan's [130.975, 33.962] so that the line stands mid-channel on the base map;
// the Minamoto line some 350 yards (about 320 m) east of it (060.21). The Taira face east-north-east along the
// axis, out of the straits toward the Inland Sea, the Minamoto the other way (060.16 for the compass, inferred).
// The Taira three fleets stand van to rear (060.20); Taguchi's squadron beside the Matsuura, and the allies of the
// Minamoto on its wings, are reconstructions; so is the Matsuura going over in the third phase. The front's width
// is unknown: the lines fill the channel, and no text gives a width.
//
// Frame: origin at the van's front, u along bearing 320 across the channel toward the Nagato shore, w along bearing
// 50 from the Taira toward the Minamoto. The Taira face f.face(90) = 50, the Minamoto f.face(270) = 230.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/060-yashima-and-dan-no-ura';

const f = frame([130.975, 33.967], 320), P = f.p, TA = f.face(90), MI = f.face(270);
const bbox = f.box([[-1500, -1250], [2000, 1250]], 0);

const unit = (side, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type: 'ships', at: P(u, w), width, depth, facing, id, name, rows: 2, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });

// --- the units, as each phase places them ---
const N = {
  van: 'Taira van under Yamaga Hidetō, 500 ships by one account, his best archers in the bows',
  matsuura: 'The Matsuura band, 300 ships by one account',
  taguchi: 'Taguchi Shigeyoshi’s squadron of Shikoku men',
  nobles: 'The Taira nobles under Tomomori, 200 ships by one account; Munemori and the emperor Antoku on board',
  main: 'Minamoto fleet under Yoshitsune',
  tanzo: 'Tanzō of Kumano, 200 ships by one account',
  kono: 'Kōno Michinobu of Iyo, 150 ships by one account',
};
const van = w => unit('taira', 0, w, 1200, 250, TA, 'yamaga-van', N.van, { rows: 3 });
const nobles = (facing = TA, name = N.nobles) => unit('taira', 0, -1000, 700, 250, facing, 'taira-nobles', name);
const wings = w => [
  unit('minamoto', 610, w, 300, 250, MI, 'tanzo', N.tanzo),
  unit('minamoto', -620, w, 300, 250, MI, 'kono', N.kono),
];
const main = (w, name = N.main) => unit('minamoto', 0, w, 800, 250, MI, 'minamoto-main', name, { rows: 3 });
const taguchiInLine = unit('taira', -450, -550, 350, 200, TA, 'taguchi', N.taguchi);

// The page keys the generator owns besides the plan: title, date, when, no zones and no routes (a close battle view
// shows none), and the sources of the phase.
const SOURCES = [
  'A. L. Sadler (tr.), The Heike Monogatari, vol. XI (1921)',
  'James Murdoch, A History of Japan, vol. 1 (1925), ch. XII',
  'F. Brinkley and Dairoku Kikuchi, A History of the Japanese People (1915), ch. XXV',
  'Wikipedia, Battle of Dan-no-ura',
];
const q = s => JSON.stringify(s);
function page(dir, title, date) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/genpei-war/.plans/dan-no-ura-1185.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, 'when: 1185-04', 'zones: []', 'routes: []', 'sources:',
    ...SOURCES.map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the duel of bows: the Minamoto come up and fall into position about 350 yards off; arrows at range ---
writePlan(page('021-dan-no-ura-the-bow-duel', 'Dan-no-ura: the Duel of Bows', '25 April 1185, morning'), {
  bbox,
  emblem: {
    units: [van(-125),
      unit('taira', 300, -550, 700, 200, TA, 'matsuura', N.matsuura),
      taguchiInLine, nobles(), main(445), ...wings(445),
    ],
    arrows: [
      arrow('minamoto', [[0, 1900], [60, 1300], [0, 640]], 110, 'minamoto-main-up', 'The Minamoto fleet comes up from the east'),
      arrow('minamoto', [[700, 1900], [740, 1300], [640, 640]], 70, 'tanzo-up', 'Tanzō takes station on the northern wing'),
      arrow('minamoto', [[-700, 1900], [-740, 1300], [-640, 640]], 70, 'kono-up', 'Kōno takes station on the southern wing'),
      arrow('taira', [[250, 20], [250, 280]], 60, 'taira-volleys', 'Volleys from the archers in the Taira bows', 'fire'),
      arrow('minamoto', [[-250, 290], [-250, 30]], 60, 'minamoto-volleys', 'The Minamoto shoot back at long range', 'fire'),
    ],
  },
  markers: {
    'dan-no-ura-the-bow-duel-hideto': mark(-900, -200, 'Yamaga Hidetō', 'The van, archers in the bows', 'taira'),
    'dan-no-ura-the-bow-duel-taguchi': mark(-900, -650, 'Taguchi Shigeyoshi', 'Doubted, but left in line', 'taira'),
    'dan-no-ura-the-bow-duel-tomomori': mark(-600, -1150, 'Tomomori, Munemori', 'The nobles, with the emperor', 'taira'),
    'dan-no-ura-the-bow-duel-yoshitsune': mark(0, 800, 'Yoshitsune', 'About 350 yards off', 'minamoto'),
    'dan-no-ura-the-bow-duel-tanzo': mark(900, 600, 'Tanzō', 'Kumano ships on the wing', 'minamoto'),
    'dan-no-ura-the-bow-duel-kono': mark(-900, 450, 'Kōno Michinobu', 'Iyo ships on the wing', 'minamoto'),
  },
});

// --- 2. the fleets close: the Taira van boards, the Matsuura press on, the Minamoto are driven back until noon ---
writePlan(page('022-dan-no-ura-the-fleets-close', 'Dan-no-ura: the Fleets Close', '25 April 1185, until about noon'), {
  bbox,
  emblem: {
    units: [van(640),
      unit('taira', 300, 300, 700, 200, TA, 'matsuura', N.matsuura + ', pressing on behind the van'),
      taguchiInLine,
      nobles(TA, N.nobles + ', held back in the rear'),
      main(950, N.main + ', driven back again and again'), ...wings(950),
    ],
    arrows: [
      arrow('taira', [[-250, -100], [-200, 300], [-250, 870]], 110, 'yamaga-van-attack', 'The Taira van closes and boards'),
      arrow('taira', [[300, -430], [330, -100], [300, 170]], 80, 'matsuura-on', 'The Matsuura press on behind the van'),
      arrow('minamoto', [[150, 440], [180, 700], [150, 1060]], 90, 'minamoto-main-back', 'The Minamoto are driven back', 'dashed'),
    ],
    clashes: [{ at: P(0, 795), size: 260 }],
  },
  markers: {
    'dan-no-ura-the-fleets-close-hideto': mark(-850, 600, 'Yamaga Hidetō', 'The van boards', 'taira'),
    'dan-no-ura-the-fleets-close-taguchi': mark(-900, -650, 'Taguchi Shigeyoshi', 'Still in the Taira line', 'taira'),
    'dan-no-ura-the-fleets-close-tomomori': mark(-600, -1150, 'Tomomori, Munemori', 'Held back with the emperor', 'taira'),
    'dan-no-ura-the-fleets-close-yoshitsune': mark(0, 1250, 'Yoshitsune', 'Driven back until about noon', 'minamoto'),
    'dan-no-ura-the-fleets-close-tanzo': mark(900, 1100, 'Tanzō', 'The northern wing', 'minamoto'),
    'dan-no-ura-the-fleets-close-kono': mark(-900, 1100, 'Kōno Michinobu', 'The southern wing', 'minamoto'),
  },
});

// --- 3. Taguchi goes over: he turns on the Taira from the rear, the Matsuura follow, the crews are shot down ---
writePlan(page('023-dan-no-ura-taguchi-goes-over', 'Dan-no-ura: Taguchi Goes Over', '25 April 1185, about noon'), {
  bbox,
  emblem: {
    units: [van(640),
      unit('minamoto', -350, 350, 350, 200, TA, 'taguchi', 'Taguchi Shigeyoshi’s squadron, gone over to the Minamoto'),
      unit('minamoto', 350, -450, 600, 250, MI, 'matsuura', 'The Matsuura band, gone over to the Minamoto with the men of Kyushu'),
      nobles(f.face(150), 'The Taira nobles under Tomomori, drifting as their helmsmen and rowers fall; Munemori and the emperor Antoku on board'),
      main(950, N.main + ', closing on the ships Taguchi points out'), ...wings(950),
    ],
    arrows: [
      arrow('minamoto', [[-450, -430], [-500, 0], [-350, 430]], 90, 'taguchi-over', 'Taguchi hauls down the red flag and turns on the Taira from the rear'),
      arrow('minamoto', [[300, 170], [600, -150], [350, -320]], 80, 'matsuura-over', 'The Matsuura go over to the Minamoto'),
      arrow('minamoto', [[350, 820], [720, 300], [650, -600], [150, -860]], 100, 'minamoto-main-on', 'The Minamoto close on the Taira nobles and shoot down their helmsmen and rowers'),
    ],
    clashes: [{ at: P(0, 795), size: 260 }, { at: P(-300, 482), size: 200 }, { at: P(150, -900), size: 220 }],
  },
  markers: {
    'dan-no-ura-taguchi-goes-over-hideto': mark(-850, 750, 'Yamaga Hidetō', 'Caught front and rear', 'taira'),
    'dan-no-ura-taguchi-goes-over-taguchi': mark(-850, 250, 'Taguchi Shigeyoshi', 'Goes over to the Minamoto', 'minamoto'),
    'dan-no-ura-taguchi-goes-over-tomomori': mark(-600, -1150, 'Tomomori, Munemori', 'Their ships drift helpless', 'taira'),
    'dan-no-ura-taguchi-goes-over-yoshitsune': mark(0, 1250, 'Yoshitsune', 'Strikes at helmsmen and rowers', 'minamoto'),
    'dan-no-ura-taguchi-goes-over-tanzo': mark(900, 1100, 'Tanzō', 'The northern wing', 'minamoto'),
    'dan-no-ura-taguchi-goes-over-kono': mark(-900, 1100, 'Kōno Michinobu', 'The southern wing', 'minamoto'),
  },
});

console.log('dan-no-ura-1185: bbox', JSON.stringify(bbox), 'van front at', JSON.stringify(P(0, 0)), 'Minamoto front at', JSON.stringify(P(0, 320)));
