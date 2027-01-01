// Writes the two phase pages of the battle of Seoul, 27 and 28 June 1950: page.yaml and markers.yaml. Change them
// here and run it again: `node content/korea-invasion-1950/.plans/seoul-1950.mjs` from the repo root.
//
// The plan is .plan/020-seoul-and-the-han/battles/seoul-1950.yaml. Its claims give heights and quarters and no
// coordinates, so the place of each hill is a reconstruction from the quarter of today that names it. Hill 103 has no
// quarter: the 5th Division's post stands in the western half, which that division held (020.12). These are
// reconstructions too:
//   - which side of the road each northern division took: the 3rd is west, the 4th east;
//   - the way of the tanks to Cheongnyangni: they come over the Jungnang south of the hill at its bridge;
//   - where the two southern battalions go when they leave the hills, and where the groups in the streets stand;
//   - where the two divisions stand in the city at the end, beyond the 3rd in the centre (020.23).
// The Miari pass and Hoegi-dong carry no marker: at the scale of a phase their icons hide the tanks' way over the pass
// and the units that stand there. The names of those units and arrows give both places.
// The widths of all units are unknown and chosen to read on the map; no text gives them.
//
// Frame: origin at the Miari pass, u due east along the southern line, w due south into the city. The southern army
// faces north, the northern army south. The Jungnang and the Han come from the ground file beside the plan.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/020-seoul-and-the-han';
const N = 'north-korea', S = 'south-korea';
const f = frame([127.019, 37.5985], 90), P = f.p;

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon) => ({ lnglat, icon, color, label, note });

// --- the ground, the same on both phases ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/020-seoul-and-the-han/battles/seoul-1950-ground.geojson'), 'utf8')).features;
const course = name => ground.find(g => g.properties.name === name).geometry.coordinates;
const water = [
  { path: course('중랑천'), width: 100, id: 'jungnang', name: 'The Jungnang' },
  { path: course('한강'), width: 900, id: 'han', name: 'The Han' },
];

// Places, at their sites of today.
const HONGNEUNG = [127.0437, 37.5893], PALACE = [126.991, 37.5794];
const NAMSAN = [126.988, 37.5512], CENTRE = [126.978, 37.566];

// The units that stand where the first phase leaves them.
const reserve = unit(S, 'infantry', -1000, 950, 700, 280, 0, 'sixteenth-regiment', 'The southern 16th Regiment, in reserve at Donam');
const miariTanks = unit(N, 'armour', 80, 1080, 500, 280, 200, 'miari-tanks', 'Northern tanks with infantry, over the Miari pass');
const hongneungTanks = unit(N, 'armour', 1350, 1250, 500, 280, 270, 'hongneung-tanks', 'Northern tanks that break in at Hongneung');

const SOURCES = {
  appleman: 'Roy E. Appleman, South to the Naktong, North to the Yalu, chapter 3',
  encyclopedia: 'Encyclopedia of Korean Culture, "한강철교"',
  history: 'South Korean Institute for Military History, 6·25 War History, volume 3 (2006), chapters 1 and 3',
  north: 'The official North Korean history (1981)',
  wiki: 'Wikipedia, "First Battle of Seoul"',
  wikiMiari: 'Korean Wikipedia, "미아리 전투"',
};
const q = s => JSON.stringify(s);
function page(dir, title, dates, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-invasion-1950/.plans/seoul-1950.mjs. Change it there and run it again.',
    `title: ${q(title)}`, ...dates, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the evening and the night: the first attack is thrown back, then tanks get past the hills ---
writePlan(page('020-seoul-hills-of-miari', 'The Hills of Miari', ['date: "27–28 June 1950"', 'when: { from: 1950-06-27, to: 1950-06-28 }'],
  ['appleman', 'encyclopedia', 'wiki', 'wikiMiari']), {
  bbox: f.box([[-2850, -3150], [5250, 2800]], 0),
  emblem: {
    water,
    units: [
      unit(S, 'camp', -1050, 0, 320, 320, 0, 'fifth-division-post', 'Command post of the southern 5th Division, on Hill 103'),
      unit(S, 'infantry', 620, 0, 700, 280, 0, 'fifteenth-regiment-battalion', 'A battalion of the southern 15th Regiment, on Hill 132 at the Miari pass'),
      unit(S, 'camp', 1500, 0, 320, 320, 0, 'seventh-division-post', 'Command post of the southern 7th Division under Yu Jae-hung, on Hill 164'),
      unit(S, 'infantry', 2910, 0, 700, 280, 15, 'eighth-regiment-battalion', 'A battalion of the southern 8th Regiment, on Hill 154 at Hoegi-dong and a hill south of the Jungnang bridge'),
      unit(S, 'infantry', 3880, 1500, 500, 280, 60, 'eighth-regiment-battalion', 'A battalion of the southern 8th Regiment, on Hill 154 at Hoegi-dong and a hill south of the Jungnang bridge'),
      reserve, miariTanks, hongneungTanks,
      unit(N, 'infantry', 1150, -1900, 900, 300, 180, 'lead-troops', 'The first northern troops, with cavalry and 10 tanks by one account'),
      unit(N, 'infantry', -700, -2850, 1500, 420, 180, 'third-division', 'The northern 3rd Division under Lee Yong-ho'),
      unit(N, 'infantry', 2300, -2850, 1500, 420, 180, 'fourth-division', 'The northern 4th Division under Lee Kwon-mu'),
      unit(N, 'armour', -2470, 1720, 280, 280, 180, 'palace-tank', 'One northern tank and a platoon of infantry, in the gardens of the Changdeok palace'),
    ],
    arrows: [
      arrow(S, [[480, -190], [640, -850]], 160, 'fifteenth-regiment-battalion', 'Heavy fire stops the first attack', 'fire'),
      arrow(N, [[1000, -1700], [960, -1000], [780, -330]], 110, 'lead-troops', 'The first attack, at about seven or half past seven in the evening'),
      arrow(N, [[1060, -350], [1330, -950], [1350, -1650]], 100, 'lead-troops', 'The first northern troops fall back', 'dashed'),
      arrow(N, [[350, -2500], [330, -1400], [180, -500], [0, 100], [60, 850]], 120, 'miari-tanks', 'Tanks with infantry cross the Miari pass at about one in the morning'),
      arrow(N, [[5150, 500], [5200, 1500], [4450, 2450], [2700, 2350], [1700, 2250], [1340, 1950], [1330, 1600]], 120, 'hongneung-tanks', 'Tanks go round by Cheongnyangni, at about two in the morning'),
    ],
  },
  markers: {
    'yu-jae-hung-0627': mark(P(2180, 20), 'Yu Jae-hung', 'Leads the 7th Division', S, 'user'),
    'hongneung-0628': mark(HONGNEUNG, 'Hongneung', 'Tanks, about 2.00', N, 'map-pin'),
    'changdeok-palace-0627': mark(PALACE, 'Changdeok palace', 'A lone tank, about 23.00', N, 'landmark'),
  },
});

// --- 2. the day: the line gives way, the streets and Namsan, the two divisions take the city ---
writePlan(page('030-seoul-falls', 'Seoul Falls', ['date: "28 June 1950"', 'when: 1950-06-28'],
  ['appleman', 'history', 'north', 'wiki', 'wikiMiari']), {
  bbox: f.box([[-4800, -1750], [3210, 5700]], 0),
  emblem: {
    water,
    units: [
      reserve, miariTanks, hongneungTanks,
      unit(S, 'infantry', 500, 1850, 700, 280, 0, 'fifteenth-regiment-battalion', 'The battalion of the southern 15th Regiment, driven from the Miari pass'),
      unit(S, 'infantry', 2850, 2450, 700, 280, 0, 'eighth-regiment-battalion', 'The battalion of the southern 8th Regiment, back from the hills at Hoegi-dong'),
      ...[[-4600, 3500], [-2050, 3750], [-500, 3950]].map(([u, w]) =>
        unit(S, 'irregular', u, w, 380, 280, 0, 'street-groups', 'Small southern groups, each fighting on its own in the streets')),
      unit(S, 'infantry', -2150, 5150, 420, 280, 0, 'namsan-company', 'About a company of southern soldiers, dug in on Namsan'),
      unit(N, 'infantry', -3500, 2800, 1300, 420, 200, 'third-division', 'The northern 3rd Division under Lee Yong-ho, in the centre of Seoul'),
      unit(N, 'infantry', -500, 3050, 1300, 420, 200, 'fourth-division', 'The northern 4th Division under Lee Kwon-mu, in the city'),
    ],
    arrows: [
      arrow(S, [[750, 200], [950, 900], [650, 1650]], 100, 'fifteenth-regiment-battalion', 'The southern line leaves the Miari hills', 'dashed'),
      arrow(S, [[2900, 300], [2750, 1300], [2820, 2250]], 100, 'eighth-regiment-battalion', 'The southern line leaves the hills at Hoegi-dong', 'dashed'),
      arrow(N, [[450, -1700], [250, -600], [-150, 200], [-330, 1000], [-1300, 1900], [-2750, 2450]], 140, 'third-division', 'The 3rd Division breaks the line and enters the centre'),
      arrow(N, [[2100, -1700], [2050, -300], [2150, 1200], [1500, 2350], [250, 2850]], 140, 'fourth-division', 'The 4th Division attacks beside it and enters the city'),
    ],
    clashes: [{ at: P(350, -150), size: 260 }, { at: P(-2050, 3420), size: 220 }],
  },
  markers: {
    'namsan-0628': mark(NAMSAN, 'Namsan', 'A company holds out all day', S, 'shield'),
    'seoul-centre-0628': mark(CENTRE, 'Centre of Seoul', 'Falls on 28 June', N, 'flag'),
    'lee-yong-ho-0628': mark(P(-3700, 1420), 'Lee Yong-ho', 'Leads the 3rd Division', N, 'user'),
    'lee-kwon-mu-0628': mark(P(-1870, 2350), 'Lee Kwon-mu', 'Leads the 4th Division', N, 'user'),
  },
});

console.log('seoul-1950: wrote 2 phase pages');
