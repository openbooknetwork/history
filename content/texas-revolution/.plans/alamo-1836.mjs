// Writes the five phase pages of the storm of the Alamo, 6 March 1836: page.yaml, markers.yaml. Change them here
// and run it again: `node content/texas-revolution/.plans/alamo-1836.mjs` from the repo root.
//
// The plan is .plan/030-the-alamo/battles/alamo-1836.yaml. The ground is the walled enclosure of the old mission,
// across the San Antonio River from Béxar (030.45): a west wall, a north wall with a repaired breach and a gun at
// its north-west corner (030.39, 030.42), an east wall, and on the south the low barrack, the stockade and the
// church (030.39, 030.43), with the 18-pounder at the south-west corner (030.43); inside, the long barrack and the
// church (030.44). No claim gives the size of the enclosure or the length of a wall (the plan's front is
// `unknown`): the walls are laid out round today's site of the church and drawn K = 1.6 times the size of the old
// plaza, so that a block on a wall still reads on a phone; the north wall stands about 210 m north of the church.
// The local points below are written at the old plaza's size and scaled by K. No text gives a size.
// Reconstructions, which no text speaks of: the reserve's place before it is sent in (phase 1, standing back from
// the north side); where the cavalry pieces stand round the fort (030.37 says only that it was posted to cut off
// escape); the place of each column inside the walls after the break-in. The river comes from
// battles/alamo-1836-ground.geojson (OpenStreetMap); no line of either side rests on it.
//
// Frame: origin at the church, u due north, w east. The columns face the walls from outside; the garrison faces
// out from each wall.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/030-the-alamo';

const f = frame([-98.4861, 29.4260], 0), P = f.p;
const N = 0, E = 90, S = 180, W = 270;
const bbox = f.box([[-360, -680], [480, 380]], 0);   // in metres on the ground, unscaled: the river sets its west edge
const K = 1.6, L = (u, w) => P(u * K, w * K), Lp = pts => f.path(pts.map(([u, w]) => [u * K, w * K]));

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: L(u, w), width: width * K, depth: depth * K, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: Lp(pts), width: width * K, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: L(u, w), icon, color, label, note });
const clash = (u, w, size) => ({ at: L(u, w), size: size * K });

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/030-the-alamo/battles/alamo-1836-ground.geojson'), 'utf8'));
const river = ground.features.find(x => x.properties.kind === 'river');
const water = [{ path: river.geometry.coordinates, width: 25, id: 'san-antonio-river', name: 'The San Antonio River' }];

const wall = (pts, id, name, width = 5) => ({ side: 'neutral', path: Lp(pts), width: width * K, id, name });
const works = [
  wall([[-55, -110], [130, -110]], 'west-wall-works', 'The west wall'),
  wall([[130, -110], [130, 55]], 'north-wall-works', 'The north wall, with its repaired breach'),
  wall([[130, 55], [15, 55], [12, 32]], 'east-wall-works', 'The east wall'),
  wall([[-55, -110], [-55, -75]], 'low-barrack', 'The low barrack on the south side'),
  wall([[-55, -75], [-15, -22]], 'stockade-works', 'The stockade and the low parapet by the church', 3),
  wall([[20, -32], [115, -32]], 'long-barrack', 'The long barrack', 16),
  wall([[0, -22], [0, 32]], 'church-building', 'The church of the mission', 30),
];

// --- the garrison at its posts (phases 1 and 2) ---
const TX = {
  southwestBattery: unit('texas', 'artillery', -38, -92, 30, 24, 225, 'southwest-battery', 'The great 18-pounder at the south-west corner'),
  westWall: unit('texas', 'infantry', 40, -96, 110, 24, W, 'west-wall', 'Texians on the west wall'),
  northBattery: unit('texas', 'artillery', 114, -84, 44, 24, N, 'north-battery', 'The north battery, with William B. Travis at the gun of the north-west corner'),
  eastWall: unit('texas', 'infantry', 75, 41, 90, 24, E, 'east-wall', 'Texians on the east wall'),
  stockade: unit('texas', 'infantry', -24, -57, 45, 24, 143, 'stockade', 'Texians at the stockade and the low parapet by the church'),
  church: unit('texas', 'infantry', 0, 8, 26, 26, W, 'church', 'Texians in the church'),
};
const garrison = Object.values(TX);

const cavalry = (note) => [
  unit('mexico', 'cavalry', 30, -270, 120, 40, E, 'cavalry', `Mexican cavalry, about 500 by one count, ${note}`),
  unit('mexico', 'cavalry', 60, 200, 120, 40, W, 'cavalry', `Mexican cavalry, about 500 by one count, ${note}`),
];
const reserveName = 'The Mexican reserve under Antonio López de Santa Anna, about 400 by one count';
const morales0 = unit('mexico', 'infantry', -75, -18, 60, 30, 323, 'morales', 'Mexican column under Colonel Juan Morales, before the stockade');

const SOURCES = {
  caro: 'R. Martínez Caro, A True Account of the First Texas Campaign, in C. E. Castañeda, ed., The Mexican Side of the Texan Revolution (1928)',
  santaAnna: 'A. López de Santa Anna, Manifesto (1837), in C. E. Castañeda, ed., The Mexican Side of the Texan Revolution (1928)',
  filisola: 'V. Filisola, Memorias para la historia de la guerra de Tejas, vol. 2 (1849)',
  navarro: 'J. J. Sánchez Navarro, La guerra de Tejas: memorias de un soldado (1960)',
  bancroft: 'H. H. Bancroft, History of the North Mexican States and Texas, vol. 2 (1889), ch. X',
  rives: 'G. L. Rives, The United States and Mexico, 1821–1848, vol. 1 (1913), ch. XIII',
  trust: 'The Alamo Trust, Remember: Battle and Revolution (thealamo.org)',
};
const q = s => JSON.stringify(s);
function page(dir, title, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/texas-revolution/.plans/alamo-1836.mjs. Change it there and run it again.',
    `title: ${q(title)}`, 'date: "6 March 1836"', 'when: 1836-03-06', 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the first rush: the columns close in silence, a shout wakes the garrison, the guns stop them ---
writePlan(page('051-alamo-the-first-rush', 'The Alamo: the first rush', ['caro', 'santaAnna', 'filisola', 'bancroft', 'rives']), {
  bbox,
  emblem: {
    water, works,
    units: [...garrison, ...cavalry('posted round the fort to cut off escape'),
      unit('mexico', 'infantry', 100, -155, 70, 35, E, 'cos', 'Mexican column under General Martín Perfecto de Cos, against the north-west corner and the west wall'),
      unit('mexico', 'infantry', 172, -40, 80, 35, S, 'duque', 'Mexican column under Colonel Francisco Duque, against the north wall'),
      unit('mexico', 'infantry', 80, 100, 70, 35, W, 'romero', 'Mexican column under Colonel José María Romero, against the east wall'),
      morales0,
      unit('mexico', 'infantry', 270, -170, 100, 45, S, 'reserve', `${reserveName}, standing back from the north side`),
    ],
    arrows: [
      arrow('mexico', [[250, -280], [190, -235], [130, -185]], 22, 'cos-advance', 'Cos closes in silence on the north-west corner'),
      arrow('mexico', [[280, -110], [235, -70], [196, -45]], 22, 'duque-advance', 'Duque closes in silence on the breach of the north wall'),
      arrow('mexico', [[200, 220], [140, 175], [100, 125]], 22, 'romero-advance', 'Romero closes in silence on the east wall'),
      arrow('mexico', [[-220, -130], [-150, -75], [-95, -35]], 22, 'morales-advance', 'Morales closes in silence on the stockade'),
      arrow('texas', [[132, -70], [158, -48]], 18, 'north-battery-fire', 'The guns of the north wall fire into the columns', 'fire'),
    ],
    clashes: [clash(148, -40, 30)],
  },
  markers: {
    'alamo-the-first-rush-cos': mark(150, -215, 'Cos', 'Against the north-west corner', 'mexico'),
    'alamo-the-first-rush-duque': mark(215, 20, 'Duque', 'Falls wounded below the north wall', 'mexico'),
    'alamo-the-first-rush-romero': mark(140, 130, 'Romero', 'Against the east wall', 'mexico'),
    'alamo-the-first-rush-morales': mark(-125, -5, 'Morales', 'Against the stockade', 'mexico'),
    'alamo-the-first-rush-santa-anna': mark(270, -235, 'Santa Anna', 'With the reserve', 'mexico'),
    'alamo-the-first-rush-travis': mark(95, -70, 'Travis', 'At the north-west gun', 'texas'),
  },
});

// --- 2. the columns mass: Cos and Romero swing north to Duque's men, and Santa Anna sends in the reserve ---
writePlan(page('052-alamo-the-columns-mass', 'The Alamo: the columns mass', ['caro', 'filisola', 'bancroft']), {
  bbox,
  emblem: {
    water, works,
    units: [...garrison, ...cavalry('posted round the fort to cut off escape'),
      unit('mexico', 'infantry', 165, -75, 55, 30, S, 'cos', 'Mexican column under General Martín Perfecto de Cos, swung north below the north wall'),
      unit('mexico', 'infantry', 165, -10, 55, 30, S, 'duque', 'Mexican column of Colonel Francisco Duque, wavering below the north wall'),
      unit('mexico', 'infantry', 165, 52, 55, 30, S, 'romero', 'Mexican column under Colonel José María Romero, swung north below the north wall'),
      morales0,
      unit('mexico', 'infantry', 235, -15, 90, 35, S, 'reserve', `${reserveName}, sent in against the north side`),
    ],
    arrows: [
      arrow('texas', [[60, -116], [95, -140]], 18, 'west-wall-fire', 'The west wall fires on Cos’s column', 'fire'),
      arrow('mexico', [[85, -160], [125, -150], [148, -95]], 22, 'cos-north', 'Cos’s column swings north to Duque’s'),
      arrow('mexico', [[80, 110], [125, 100], [148, 70]], 22, 'romero-north', 'Romero’s column swings north to Duque’s'),
      arrow('mexico', [[270, -170], [275, -100], [258, -40]], 22, 'reserve-in', 'Santa Anna sends in the reserve'),
    ],
    clashes: [clash(145, -10, 30)],
  },
  markers: {
    'alamo-the-columns-mass-cos': mark(170, -140, 'Cos', 'Swings north under fire', 'mexico'),
    'alamo-the-columns-mass-duque': mark(200, 40, 'Duque’s column', 'Wavers below the north wall', 'mexico'),
    'alamo-the-columns-mass-romero': mark(165, 120, 'Romero', 'Swings north to Duque’s men', 'mexico'),
    'alamo-the-columns-mass-santa-anna': mark(260, -110, 'Santa Anna', 'Sends in the reserve', 'mexico'),
  },
});

// --- 3. over the north wall: Amador leads the mass over the wall, Travis is killed, Morales takes the 18-pounder ---
writePlan(page('053-alamo-over-the-north-wall', 'The Alamo: over the north wall', ['caro', 'bancroft', 'rives']), {
  bbox,
  emblem: {
    water, works,
    units: [TX.westWall, TX.eastWall, TX.stockade, TX.church, ...cavalry('posted round the fort to cut off escape'),
      unit('mexico', 'infantry', 100, -62, 50, 30, S, 'duque', 'The massed columns and the reserve, led over the north wall by General Juan Valentín Amador'),
      unit('mexico', 'infantry', 150, -78, 50, 25, S, 'cos', 'Mexican column under General Martín Perfecto de Cos, pouring over the north wall'),
      unit('mexico', 'infantry', 100, 5, 40, 30, S, 'romero', 'Mexican column under Colonel José María Romero, over the north wall'),
      unit('mexico', 'infantry', 190, -20, 80, 30, S, 'reserve', `${reserveName}, following the columns over the wall`),
      unit('mexico', 'infantry', -41, -90, 26, 26, N, 'morales', 'Mexican column under Colonel Juan Morales, in through the stockade, with the 18-pounder taken'),
    ],
    arrows: [
      arrow('mexico', [[175, -40], [140, -50], [118, -60]], 22, 'duque-over', 'The massed columns go over the north wall'),
      arrow('mexico', [[160, 45], [135, 25], [118, 10]], 20, 'romero-over', 'Romero’s men go over the wall'),
      arrow('mexico', [[-80, -30], [-60, -50], [-45, -72]], 20, 'morales-in', 'Morales’s column breaks in through the stockade'),
    ],
    clashes: [clash(128, -62, 30), clash(-44, -72, 25)],
  },
  markers: {
    'alamo-over-the-north-wall-amador': mark(65, -62, 'Amador', 'Leads the mass over the wall', 'mexico'),
    'alamo-over-the-north-wall-travis': mark(118, -98, 'Travis', 'Killed at his gun', 'texas', 'skull'),
    'alamo-over-the-north-wall-morales': mark(-15, -125, 'Morales', 'Breaks in by the stockade', 'mexico'),
    'alamo-over-the-north-wall-18-pounder': mark(-75, -96, 'The 18-pounder', 'Taken by Morales’s men', 'texas', 'skull'),
  },
});

// --- 4. the barracks: the defenders leave the walls for the buildings, the captured guns turn on the doors, and the
// men in the open are cut down by the cavalry ---
writePlan(page('054-alamo-the-barracks', 'The Alamo: the barracks', ['caro', 'bancroft', 'rives']), {
  bbox,
  emblem: {
    water, works,
    units: [
      unit('texas', 'infantry', 88, -32, 50, 24, W, 'west-wall', 'Defenders of the west wall, in the rooms of the long barrack'),
      unit('texas', 'infantry', 38, -32, 34, 24, E, 'east-wall', 'Defenders of the east wall, in the rooms of the long barrack'),
      unit('texas', 'infantry', 0, -8, 24, 24, W, 'stockade', 'Defenders of the stockade, fallen back into the church'),
      unit('texas', 'infantry', 0, 18, 24, 24, W, 'church', 'Texians in the church'),
      ...cavalry('cutting down the men who run'),
      unit('mexico', 'infantry', 80, -78, 40, 26, E, 'duque', 'The columns under General Juan Valentín Amador, turning the captured guns on the barrack'),
      unit('mexico', 'infantry', 30, -80, 35, 26, E, 'cos', 'Mexican column under General Martín Perfecto de Cos, inside the walls'),
      unit('mexico', 'infantry', 90, 20, 40, 25, W, 'romero', 'Mexican column under Colonel José María Romero, inside the walls'),
      unit('mexico', 'infantry', -25, -80, 30, 26, E, 'morales', 'Mexican column under Colonel Juan Morales, inside the walls'),
    ],
    arrows: [
      arrow('mexico', [[80, -62], [82, -42]], 16, 'guns-on-barrack', 'The captured guns fire on the doors of the long barrack', 'fire'),
      arrow('texas', [[55, -115], [60, -190], [40, -250]], 18, 'west-wall-flight', 'Men who cannot reach the buildings run west towards the river', 'dashed'),
      arrow('texas', [[90, 60], [95, 120], [70, 170]], 18, 'east-wall-flight', 'Men who cannot reach the buildings run east across the prairie', 'dashed'),
    ],
    clashes: [clash(40, -253, 30), clash(70, 175, 30)],
  },
  markers: {
    'alamo-the-barracks-amador': mark(80, -125, 'Amador', 'Turns the guns on the barrack', 'mexico'),
    'alamo-the-barracks-long-barrack': mark(130, -10, 'The long barrack', 'Taken room by room', 'texas', 'map-pin'),
    'alamo-the-barracks-cavalry': mark(-65, -270, 'Cavalry', 'Cuts down the men who run', 'mexico', 'swords'),
  },
});

// --- 5. the church: the last rooms of the long barrack fall, Bowie is killed in his bed, the church is taken last ---
writePlan(page('055-alamo-the-church', 'The Alamo: the church', ['bancroft', 'rives', 'navarro', 'trust']), {
  bbox,
  emblem: {
    water, works,
    units: [
      unit('texas', 'infantry', 0, 5, 26, 26, W, 'church', 'The last defenders, in the church'),
      ...cavalry('round the fort'),
      unit('mexico', 'infantry', 45, -70, 40, 25, E, 'duque', 'The columns under General Juan Valentín Amador, taking the last rooms of the long barrack'),
      unit('mexico', 'infantry', 100, -75, 35, 26, E, 'cos', 'Mexican column under General Martín Perfecto de Cos, inside the walls'),
      unit('mexico', 'infantry', 90, 20, 40, 25, W, 'romero', 'Mexican column under Colonel José María Romero, inside the walls'),
      unit('mexico', 'infantry', -15, -60, 35, 26, E, 'morales', 'Mexican column under Colonel Juan Morales, inside the walls by the church'),
    ],
    arrows: [
      arrow('mexico', [[45, -55], [38, -42]], 16, 'last-rooms', 'The last rooms of the long barrack are taken'),
      arrow('mexico', [[-15, -46], [-8, -36], [0, -28]], 18, 'church-storm', 'The church is stormed last'),
    ],
    clashes: [clash(0, -25, 25)],
  },
  markers: {
    'alamo-the-church-bowie': mark(30, -10, 'Bowie', 'Killed in his bed', 'texas', 'skull'),
    'alamo-the-church-church': mark(-25, 40, 'The church', 'Its defenders killed to a man', 'texas', 'skull'),
    'alamo-the-church-amador': mark(45, -115, 'Amador', 'Takes the last rooms', 'mexico'),
  },
});

console.log('alamo-1836: bbox', JSON.stringify(bbox), 'church at', JSON.stringify(P(0, 0)), 'north wall at', JSON.stringify(L(130, 0)));
