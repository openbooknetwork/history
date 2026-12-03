// Writes the three phase pages of the battle of Ichi-no-Tani, 20 or 21 March 1184: page.yaml, markers.yaml. Change
// them here and run it again: `node content/genpei-war/.plans/ichi-no-tani-1184.mjs` from the repo root.
//
// The plan is .plan/050-ichi-no-tani/battles/ichi-no-tani-1184.yaml. The field is the strip of shore between the
// mountains and the sea from the Ichi-no-Tani wall in the west to the works of the Ikuta wood in the east (050.2),
// about 9 km apart, both at the places the section's markers give them: Ichi-no-Tani [135.108, 34.648] and the Ikuta
// wood [135.191, 34.696]. The wall runs from the foot of the cliffs into the shallows and the ships lie beyond it
// where the sea deepens (050.3); the Ikuta works run from the hills to the sea (050.2). No river or lake bounds the
// field: the water is the sea, and the coast is the one the map draws (`harita coast Japan`). The widths of the two
// gates are unknown and chosen to read on the map; no text gives them.
//
// Reconstruction: the place of the descent. The tale names the Hiyodori-goe; Tyler's notes put it at a hill near
// Tekkaiyama just above the coast (050.18). The plan sets it on the slope just above the camp, and so does this
// script: Yoshitsune waits on the heights about 2.4 km north of the shore and rides down onto the camp behind the
// wall. No text speaks of where it is drawn.
//
// Frame: origin on the shore behind the Ichi-no-Tani wall, u due north, w due east. The coast runs from about
// u -1890, w -2650 through u -555, w 275 to u 780, w 6870, and turns north to about u 3350 at the Ikuta wood. The
// Taira face west at the wall (face 270) and east at the Ikuta wood (face 90); Noriyori faces west, Doi Sanehira east.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/050-ichi-no-tani';

const f = frame([135.108, 34.645], 0), P = f.p;
const E = f.face(90), W = f.face(270), N = f.face(0), S = f.face(180);
const bbox = f.box([[-2700, -3300], [7300, 10000]], 0);

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });

// --- the ground, the same on every phase ---
const works = [
  { side: 'taira', path: f.path([[650, -420], [100, -400], [-450, -390], [-950, -400]]), width: 60, id: 'ichi-no-tani-wall',
    name: 'The wall of boulders and felled trees at Ichi-no-Tani, from the foot of the cliffs into the shallows' },
  { side: 'taira', path: f.path([[3450, 7620], [4600, 7600], [5800, 7620], [6900, 7600]]), width: 60, id: 'ikuta-works',
    name: 'The works through the Ikuta wood, from the hills to the sea' },
];

// The bodies that hold their place from phase to phase.
const NAMES = {
  yoshitsune: 'Minamoto no Yoshitsune and his riders: 3,000 by one account; at the descent seventy to a hundred by others',
  doi: 'Doi Sanehira’s riders, 7,000 by one account',
  noriyori: 'The main Minamoto army under Minamoto no Noriyori: some 50,000 to 56,000 horsemen',
  tadanori: 'The Taira western army under Taira no Tadanori',
  noritsune: 'Taira no Noritsune and his brother Michimori, holding the hills behind Ichi-no-Tani',
  fleet: 'The Taira ships, a rampart beyond the wall where the sea deepens',
  tomomori: 'Taira no Tomomori, with Shigehira second, holding the Ikuta wood',
};
const fleet = unit('taira', 'ships', -1750, -400, 1200, 300, W, 'taira-fleet', NAMES.fleet, { rows: 2 });
const noritsune = unit('taira', 'cavalry', 1300, 1300, 600, 320, N, 'noritsune', NAMES.noritsune);
const tomomori = unit('taira', 'infantry', 5100, 7350, 2400, 300, E, 'tomomori', NAMES.tomomori);
const noriyori = unit('minamoto', 'cavalry', 5100, 7950, 2400, 400, W, 'noriyori', NAMES.noriyori);
const doiBefore = unit('minamoto', 'cavalry', -150, -650, 1000, 300, E, 'doi-sanehira', NAMES.doi);

// The page keys the generator owns besides the plan: title, date, when, no zones (a close battle view shows
// none), and the sources of the phase.
const SOURCES = {
  sadler: 'A. L. Sadler (tr.), The Heike Monogatari, vol. IX',
  tyler: 'Royall Tyler (tr.), The Tale of the Heike, ch. 9 (excerpt, Foreign Policy Research Institute)',
  murdoch: 'James Murdoch, A History of Japan, vol. I, ch. XII',
  brinkley: 'Frank Brinkley, A History of the Japanese People, ch. XXV',
  jaanus: 'JAANUS, Japanese Architecture and Art Net Users System, entry on Kumagai Naozane and Atsumori',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/genpei-war/.plans/ichi-no-tani-1184.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, 'when: 1184-03-20', 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the two gates: Noriyori strikes the Ikuta wood, Doi Sanehira the western wall, Yoshitsune goes round ---
writePlan(page('021-ichi-no-tani-the-two-gates', 'Ichi-no-Tani: the two gates', '20 or 21 March 1184, morning',
  ['sadler', 'tyler', 'murdoch', 'brinkley']), {
  bbox,
  emblem: {
    works,
    units: [fleet, noritsune, tomomori, noriyori, doiBefore,
      unit('taira', 'infantry', -100, -150, 1100, 300, W, 'tadanori', NAMES.tadanori),
      unit('minamoto', 'cavalry', 2450, -150, 450, 320, f.face(160), 'yoshitsune', NAMES.yoshitsune),
    ],
    arrows: [
      arrow('minamoto', [[6900, -3000], [5600, -2000], [3900, -900], [2700, -250]], 150, 'yoshitsune-hill-road',
        'Yoshitsune goes round by the hill road to the heights behind the stronghold'),
      arrow('minamoto', [[-150, -2200], [-200, -1500], [-150, -850]], 150, 'doi-sanehira-attack',
        'Doi Sanehira attacks the western gate'),
      arrow('minamoto', [[5100, 9900], [5000, 9000], [5100, 8200]], 180, 'noriyori-attack',
        'Noriyori attacks the works of the Ikuta wood at six in the morning'),
    ],
    clashes: [{ at: P(-150, -400), size: 300 }, { at: P(5100, 7650), size: 400 }],
  },
  markers: {
    'ichi-no-tani-the-two-gates-yoshitsune': mark(3000, -900, 'Yoshitsune', 'Goes round by the hill road', 'minamoto'),
    'ichi-no-tani-the-two-gates-doi-sanehira': mark(600, -1300, 'Doi Sanehira', 'Attacks the western gate', 'minamoto'),
    'ichi-no-tani-the-two-gates-tadanori': mark(-900, 450, 'Tadanori', 'The western army, behind the wall', 'taira'),
    'ichi-no-tani-the-two-gates-noritsune': mark(1900, 1700, 'Noritsune, Michimori', 'Hold the hills behind', 'taira'),
    'ichi-no-tani-the-two-gates-tomomori': mark(6800, 6700, 'Tomomori, Shigehira', 'Hold the Ikuta wood', 'taira'),
    'ichi-no-tani-the-two-gates-noriyori': mark(6800, 8800, 'Noriyori', 'Attacks the Ikuta wood', 'minamoto'),
  },
});

// --- 2. the cliff: Yoshitsune rides down onto the camp behind the wall and fires it; the western army breaks ---
writePlan(page('022-ichi-no-tani-the-cliff', 'Ichi-no-Tani: the cliff', '20 or 21 March 1184',
  ['sadler', 'tyler', 'murdoch', 'brinkley']), {
  bbox,
  emblem: {
    works,
    units: [fleet, noritsune, tomomori, noriyori, doiBefore,
      unit('taira', 'infantry', -150, 1000, 900, 320, S, 'tadanori', NAMES.tadanori + ', breaking for the sea'),
      unit('minamoto', 'cavalry', 450, 350, 450, 320, S, 'yoshitsune', NAMES.yoshitsune),
    ],
    arrows: [
      arrow('minamoto', [[2300, -150], [1700, -50], [1050, 150], [650, 330]], 150, 'yoshitsune-descent',
        'Yoshitsune rides down the cliff onto the rear of the camp'),
      arrow('taira', [[-100, 100], [50, 450], [-50, 750]], 130, 'tadanori-flight',
        'The western army breaks in panic toward the sea', 'dashed'),
    ],
    clashes: [{ at: P(5100, 7650), size: 400 }],
  },
  markers: {
    'ichi-no-tani-the-cliff-yoshitsune': mark(1500, -700, 'Yoshitsune', 'Rides down the cliff', 'minamoto'),
    'ichi-no-tani-the-cliff-camp': mark(150, -50, 'Ichi-no-Tani camp', 'Set on fire; the wind spreads it', 'taira', 'flame'),
    'ichi-no-tani-the-cliff-tadanori': mark(-750, 1700, 'Tadanori', 'The western army breaks', 'taira'),
    'ichi-no-tani-the-cliff-doi-sanehira': mark(600, -1300, 'Doi Sanehira', 'Before the western gate', 'minamoto'),
    'ichi-no-tani-the-cliff-noriyori': mark(6800, 8800, 'Noriyori', 'Before the Ikuta wood', 'minamoto'),
  },
});

// --- 3. the shore: the Ikuta wood breaks, both gates are swept, the Taira take to the ships ---
writePlan(page('023-ichi-no-tani-the-shore', 'Ichi-no-Tani: the shore', '20 or 21 March 1184',
  ['sadler', 'tyler', 'murdoch', 'brinkley', 'jaanus']), {
  bbox,
  emblem: {
    works,
    units: [
      unit('minamoto', 'cavalry', 700, 600, 450, 320, S, 'yoshitsune', NAMES.yoshitsune),
      unit('minamoto', 'cavalry', 150, -50, 700, 320, E, 'doi-sanehira', NAMES.doi + ', over the wall'),
      unit('taira', 'infantry', -200, 700, 700, 320, S, 'tadanori', NAMES.tadanori + ', crowding into the boats'),
      unit('taira', 'cavalry', -1350, -2450, 300, 320, W, 'noritsune', 'Taira no Noritsune, riding west along the coast to take ship for Yashima'),
      unit('taira', 'ships', -2300, -1600, 900, 320, f.face(240), 'taira-fleet', 'The Taira ships, sailing for Yashima with Munemori, Antoku and the regalia', { rows: 2 }),
      unit('taira', 'infantry', 1600, 5300, 900, 300, f.face(250), 'tomomori', 'Taira no Tomomori’s army, fleeing from the Ikuta wood'),
      unit('minamoto', 'cavalry', 5100, 6700, 2400, 400, W, 'noriyori', NAMES.noriyori + ', over the works'),
    ],
    arrows: [
      arrow('minamoto', [[5100, 8300], [5000, 7700], [5100, 7000]], 180, 'noriyori-sweep', 'Noriyori sweeps over the works of the Ikuta wood'),
      arrow('taira', [[4900, 7100], [3800, 6600], [2500, 5900], [1850, 5450]], 150, 'tomomori-flight',
        'Tomomori’s army sees the smoke behind it and breaks', 'dashed'),
      arrow('minamoto', [[-150, -900], [-100, -550], [100, -300]], 150, 'doi-sanehira-sweep', 'Doi Sanehira sweeps over the western wall'),
      arrow('taira', [[1150, 1050], [300, 200], [-500, -1000], [-1250, -2250]], 130, 'noritsune-ride',
        'Noritsune rides west along the coast to take ship for Yashima', 'dashed'),
      arrow('taira', [[-1900, -500], [-2200, -900], [-2400, -1900], [-2600, -3200]], 150, 'taira-fleet-sails',
        'The ships sail for Yashima', 'dashed'),
    ],
  },
  markers: {
    'ichi-no-tani-the-shore-tomomori': mark(2400, 4400, 'Tomomori, Shigehira', 'Flee; Shigehira taken alive', 'taira'),
    'ichi-no-tani-the-shore-noriyori': mark(6800, 6000, 'Noriyori', 'Sweeps over the Ikuta works', 'minamoto'),
    'ichi-no-tani-the-shore-doi-sanehira': mark(700, -900, 'Doi Sanehira', 'Sweeps over the western wall', 'minamoto'),
    'ichi-no-tani-the-shore-tadanori': mark(-700, 1500, 'Tadanori', 'Killed by Okabe Tadazumi', 'taira', 'skull'),
    'ichi-no-tani-the-shore-noritsune': mark(-800, -2700, 'Noritsune', 'Rides west to take ship', 'taira'),
    'ichi-no-tani-the-shore-munemori': mark(-2300, -700, 'Munemori, Antoku', 'Sail for Yashima', 'taira', 'ship'),
    // The flight's end, off the battle's frame: the text links it where it names Yashima.
    'yashima-march-1184': { lnglat: [134.100, 34.360], icon: 'anchor', color: 'taira', label: 'Yashima',
      note: 'Munemori escapes here with Antoku, March 1184' },
  },
  // Moved here from the lead page, which stops where the fighting starts. Sourced ends, the course not traced:
  // out from the beach, through the Akashi strait and straight across the Inland Sea west of Awaji, south of
  // Shōdoshima, to Yashima.
  routes: {
    'taira-1184-ichi-no-tani-yashima': { color: 'taira',
      name: 'Taira no Munemori takes ship with Antoku from Ichi-no-Tani to Yashima, March 1184',
      path: [[135.108, 34.648], [135.10, 34.632], [135.06, 34.622], [135.01, 34.617], [134.93, 34.60],
        [134.85, 34.54], [134.60, 34.44], [134.35, 34.42], [134.20, 34.41], [134.095, 34.395], [134.100, 34.360]] },
  },
});

console.log('ichi-no-tani-1184: bbox', JSON.stringify(bbox), 'wall at', JSON.stringify(P(-150, -400)), 'Ikuta works at', JSON.stringify(P(5100, 7610)));
