// Writes the three phase pages of the storming of Béxar, 5 to 10 December 1835: page.yaml, markers.yaml. Change
// them here and run it again: `node content/texas-revolution/.plans/bexar-1835.mjs` from the repo root.
//
// The plan is .plan/020-come-and-take-it/battles/bexar-1835.yaml. The field is the town of Béxar on the west bank
// of the San Antonio River, drawn from battles/bexar-1835-ground.geojson. The main plaza stands where the card and
// the storming page put it, [-98.4937, 29.4245]; its north side about 50 m north of that. Acequia street enters it
// at the north-west corner and Soledad street at the north-east one (020.45); the de la Garza and Veramendi houses
// stand on the east side of each, about a hundred yards north of the plaza (020.58). The military plaza lies west
// of the main plaza (020.46), the priest's house on the main plaza's north side (020.50, 020.58), the Navarro house
// and the Zambrano Row between the two plazas (020.48), the Alamo across the river to the north-east (020.58), and
// the Old Mill north of the town on the river (020.58), here on the west bank where the river bends east, about 720 m north of the
// plaza. Reconstructions, which no text speaks of: Burleson's camp staying at the Old Mill; the presidial cavalry
// at the Alamo before the last night; the Alamo's fire facing west at the town; the south-west side by which
// Ugartechea's column comes in. The front is unknown: the blocks are sized to read on a phone, not to scale.
//
// Frame: origin at the centre of the main plaza, u due north up the two streets, w east. The Texians face south
// (face 180), the garrison north (face 0), and the Alamo west over the river (face 270).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/020-come-and-take-it';

const f = frame([-98.4937, 29.4245], 0), P = f.p;
const TX = f.face(180), MX = f.face(0), WEST = f.face(270);
const bbox = f.box([[-520, -520], [900, 900]], 60);

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });

// --- the ground, the same on every phase: the San Antonio River from the ground file ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/020-come-and-take-it/battles/bexar-1835-ground.geojson'), 'utf8'));
const water = ground.features.filter(x => x.properties.kind === 'river')
  .map(x => ({ path: x.geometry.coordinates, width: 30, id: 'san-antonio-river', name: 'The San Antonio River' }));

// Units that stand still from phase to phase.
const camp = unit('texas', 'infantry', 720, 60, 130, 90, TX, 'burleson-camp', 'Burleson’s camp at the Old Mill: the rest of an army of about 700 on 3 December (Cooke, in Barker)');
const alamo = unit('mexico', 'infantry', 167, 736, 120, 80, WEST, 'alamo-garrison', 'The Alamo, held by Cos’s garrison: about 800 in all before Ugartechea came (Yoakum), some 300 defenders (Sánchez Navarro)');
const presidial = unit('mexico', 'cavalry', 300, 760, 100, 60, WEST, 'presidial-cavalry', 'Presidial cavalry companies under Captains Galán and Barragán, with Inspector Elguezábal');
const breastworks = [
  unit('mexico', 'artillery', 60, -55, 50, 40, MX, 'plaza-breastworks', 'Breastworks and guns at the street entrances of the main plaza'),
  unit('mexico', 'artillery', 60, 55, 50, 40, MX, 'plaza-breastworks', 'Breastworks and guns at the street entrances of the main plaza'),
];
const johnsonVeramendi = unit('texas', 'infantry', 165, 62, 80, 50, TX, 'johnson-division', 'Johnson’s division in the Veramendi house: the second of two divisions of 301 men (Yoakum), with Benavides’s Tejano company');

const SOURCES = {
  yoakum: 'H. Yoakum, History of Texas, vol. 2 (1855), ch. I.',
  filisola: 'V. Filisola, Memorias para la historia de la guerra de Tejas, vol. 2 (1849).',
  sanchez: 'J. J. Sánchez Navarro, La guerra de Tejas: memorias de un soldado, 1960 edition.',
  garrison: 'G. P. Garrison, Texas: A Contest of Civilizations (1903), ch. XVII.',
  bancroft: 'H. H. Bancroft, History of the North Mexican States and Texas, vol. 2 (1889), ch. IX.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/texas-revolution/.plans/bexar-1835.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. into the town, 5 December: Neill's feint, the two divisions down the streets to the two houses ---
writePlan(page('051-bexar-into-the-town', 'Béxar: into the town', '5 December 1835', '1835-12-05', ['yoakum', 'filisola', 'bancroft']), {
  bbox,
  emblem: {
    water,
    units: [camp, alamo, presidial, ...breastworks,
      unit('mexico', 'infantry', 0, 0, 90, 40, MX, 'morelos-battalion', 'The Morelos battalion under Colonel Nicolás Condelle, holding the main plaza'),
      unit('texas', 'infantry', 165, -50, 80, 50, TX, 'milam-division', 'Milam’s division in the de la Garza house: the first of two divisions of 301 men (Yoakum)'),
      johnsonVeramendi,
      unit('texas', 'light', 430, 590, 100, 50, f.face(150), 'neill-detachment', 'Neill’s detachment east of the river, facing the Alamo'),
    ],
    arrows: [
      arrow('texas', [[520, 560], [400, 650], [270, 700]], 30, 'neill-feint', 'Neill makes a feint on the Alamo before dawn'),
      arrow('texas', [[670, 20], [450, -55], [205, -50]], 35, 'milam-advance', 'Milam’s division comes down Acequia street to the de la Garza house'),
      arrow('texas', [[670, 90], [560, 40], [380, 62], [205, 62]], 35, 'johnson-advance', 'Johnson’s division comes down Soledad street to the Veramendi house'),
      arrow('mexico', [[85, -55], [130, -50]], 30, 'plaza-breastworks-fire', 'The breastworks open fire up the two streets', 'fire'),
      arrow('mexico', [[85, 55], [130, 62]], 30, 'plaza-breastworks-fire', 'The breastworks open fire up the two streets', 'fire'),
    ],
  },
  markers: {
    'bexar-into-the-town-milam': mark(250, -150, 'Milam', 'Takes the de la Garza house', 'texas'),
    'bexar-into-the-town-johnson': mark(250, 140, 'Johnson', 'Takes the Veramendi house', 'texas'),
    'bexar-into-the-town-neill': mark(520, 680, 'Neill', 'Feint on the Alamo', 'texas'),
    'bexar-into-the-town-burleson': mark(800, -110, 'Burleson', 'Camp at the Old Mill', 'texas', 'tent'),
    'bexar-into-the-town-condelle': mark(-80, 0, 'Condelle', 'Holds the main plaza', 'mexico'),
    'bexar-into-the-town-cos': mark(60, 736, 'Cos', 'Holds the town and the Alamo', 'mexico'),
  },
});

// --- 2. house by house, 6 to 8 December: the roofs, the push west, Milam's death, the Zambrano Row ---
writePlan(page('052-bexar-house-by-house', 'Béxar: house by house', '6 to 8 December 1835', '1835-12-06', ['yoakum', 'filisola', 'garrison']), {
  bbox,
  emblem: {
    water,
    units: [camp, alamo, presidial, ...breastworks, johnsonVeramendi,
      unit('mexico', 'infantry', 15, -125, 100, 40, MX, 'morelos-battalion', 'The Morelos battalion under Condelle, on the roofs and in the Zambrano Row'),
      unit('texas', 'infantry', 130, -110, 170, 50, TX, 'milam-division', 'Milam’s division, under Johnson after Milam falls: from the de la Garza house west to the Navarro house and the Zambrano Row'),
    ],
    arrows: [
      arrow('texas', [[175, -40], [190, -120], [165, -185]], 30, 'milam-push-west', 'The Texians take house after house west of the de la Garza house'),
      arrow('mexico', [[40, -90], [80, -40], [125, 20]], 30, 'morelos-roof-fire', 'Soldiers on the roofs fire through loopholes', 'fire'),
      arrow('mexico', [[170, 690], [180, 400], [170, 120]], 20, 'alamo-trench-fire', 'Fire from a new trench across the river, 7 December', 'fire'),
    ],
    clashes: [{ at: P(70, -175), size: 40 }],
  },
  markers: {
    'bexar-house-by-house-milam': mark(420, 10, 'Milam', 'Killed crossing to the Veramendi house', 'texas', 'skull'),
    'bexar-house-by-house-johnson': mark(165, 260, 'Johnson', 'Takes the command', 'texas'),
    'bexar-house-by-house-karnes': mark(130, -360, 'Karnes', 'Breaks in with a crowbar', 'texas'),
    'bexar-house-by-house-burleson': mark(800, -110, 'Burleson', 'Camp at the Old Mill', 'texas', 'tent'),
    'bexar-house-by-house-condelle': mark(-140, -125, 'Condelle', 'Holds the Zambrano Row', 'mexico'),
    'bexar-house-by-house-cos': mark(60, 736, 'Cos', 'Fire from across the river', 'mexico'),
  },
});

// --- 3. the priest's house, 8 to 10 December: Ugartechea in, the priest's house, the fall back to the Alamo ---
writePlan(page('053-bexar-the-priests-house', 'Béxar: the priest’s house', '8 to 10 December 1835', '1835-12-08', ['yoakum', 'filisola', 'sanchez', 'garrison', 'bancroft']), {
  bbox,
  emblem: {
    water,
    units: [camp, alamo, johnsonVeramendi,
      unit('texas', 'infantry', 130, -110, 170, 50, TX, 'milam-division', 'Milam’s old division, now under Johnson, holding the houses from the de la Garza house to the Zambrano Row'),
      unit('texas', 'infantry', 65, 10, 70, 40, TX, 'johnson-division', 'A party of about a hundred Texians from the de la Garza house, in the priest’s house on the north side of the plaza'),
      unit('mexico', 'infantry', 167, 610, 90, 50, WEST, 'morelos-battalion', 'The Morelos battalion under Condelle, fallen back into the Alamo'),
      unit('mexico', 'infantry', 300, 736, 90, 60, WEST, 'ugartechea-column', 'Ugartechea’s column from Laredo, crowded into the Alamo: 500 convicts and 100 regulars (Yoakum), or some 600 by Filisola'),
      unit('mexico', 'cavalry', -430, 520, 100, 60, f.face(200), 'presidial-cavalry', 'Four presidial companies, about 175 mounted men under Galán and Barragán, riding off for the Rio Grande'),
    ],
    arrows: [
      arrow('mexico', [[-500, -480], [-250, -330], [-40, -200]], 35, 'ugartechea-entry', 'Ugartechea’s column slips into the town from the road to Laredo'),
      arrow('texas', [[140, -30], [110, 0], [88, 10]], 30, 'priests-house-attack', 'About a hundred Texians seize the priest’s house'),
      arrow('mexico', [[0, 0], [60, 300], [150, 560]], 35, 'morelos-fall-back', 'The garrison falls back from the town across the river into the Alamo', 'dashed'),
      arrow('mexico', [[130, 760], [-150, 680], [-380, 540]], 35, 'presidial-ride-off', 'The presidial companies ride off for the Rio Grande', 'dashed'),
      arrow('mexico', [[230, 680], [290, 400], [245, 70]], 25, 'flag-of-truce', 'Sánchez Navarro goes under a white flag to treat with Burleson'),
      arrow('texas', [[670, 40], [480, 30], [300, 10]], 25, 'burleson-to-town', 'Burleson comes into the town to treat'),
    ],
    clashes: [{ at: P(25, 10), size: 60 }],
  },
  markers: {
    'bexar-the-priests-house-johnson': mark(50, 110, 'Johnson', 'Takes the priest’s house', 'texas'),
    'bexar-the-priests-house-burleson': mark(800, -110, 'Burleson', 'Agrees the terms', 'texas', 'tent'),
    'bexar-the-priests-house-condelle': mark(60, 590, 'Condelle', 'Holds the plaza, then falls back', 'mexico'),
    'bexar-the-priests-house-cos': mark(167, 860, 'Cos', 'Asks for terms in the Alamo', 'mexico'),
    'bexar-the-priests-house-ugartechea': mark(400, 736, 'Ugartechea', 'Brings convicts and no food', 'mexico'),
    'bexar-the-priests-house-galan': mark(-470, 650, 'Galán, Barragán', 'Ride off for the Rio Grande', 'mexico'),
  },
});

console.log('bexar-1835: bbox', JSON.stringify(bbox), 'plaza at', JSON.stringify(P(0, 0)), 'Alamo at', JSON.stringify(P(167, 736)), 'Old Mill at', JSON.stringify(P(720, 60)));
