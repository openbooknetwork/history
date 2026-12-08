// Writes the three phase pages of the battle of Mohács, 29 August 1526: page.yaml, markers.yaml. Change them here
// and run it again: `node content/ottoman-suleyman-i/.plans/mohacs-1526.mjs` from the repo root.
//
// The plan is .plan/020-mohacs/battles/mohacs-1526.yaml. The Hungarians face south across the plain south of
// Mohács, with the marsh and the Danube on their left (east) and the valley under the hills on their right (west);
// the Ottomans come over the curving hill to the south and face north. The facing is a reconstruction from the
// ground (020.25, 020.35). The place of Földvár is disputed: the guns and the Janissaries stand at the foot of the
// hill straight before the Hungarian centre, a reconstruction from 020.35 and 020.42. The Hungarian camp behind the
// lines toward Mohács (020.44), the Anatolians on the Ottoman right by the Danube side (020.43, 020.38) and the
// Rumelian cavalry as the Ottoman left wing the king's horse turns on (020.42, 020.40) are reconstructions too. The
// Danube is drawn from battles/mohacs-1526-ground.geojson (Natural Earth); the marsh between the Hungarian left and
// the river has no shape in the ground file and is a reconstruction from 020.35. The front is unknown: Brodarics
// says only that the line was stretched as wide as it could be (020.34); about 4.4 km is chosen to read on the
// map, and no text gives it. No other width is in the sources.
//
// Frame: origin at the centre of the Hungarian first line, u due east along the line, w due south toward the
// Ottomans. The Hungarians face south (face 90), the Ottomans north (face 270).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/020-mohacs';

const f = frame([18.69, 45.945], 90), P = f.p, HU = f.face(90), OT = f.face(270);
const bbox = f.box([[-5000, -3700], [7200, 3800]], 0);

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/020-mohacs/battles/mohacs-1526-ground.geojson'), 'utf8'));
const danube = ground.features.find(x => x.properties.name === 'Danube').geometry.coordinates;
const water = [
  { path: danube, width: 400, id: 'danube', name: 'The Danube' },
  { area: f.path([[2700, 800], [4300, 1200], [5600, 300], [5200, -800], [4300, -2000], [3200, -2300], [2600, -1200], [2500, 0]]), id: 'marsh', name: 'Marshy water full of reeds, between the Hungarian left and the Danube' },
];
const chain = { side: 'ottomans', path: f.path([[-520, 2230], [0, 2210], [520, 2230]]), width: 30, style: 'chain', id: 'ot-guns', name: 'The Ottoman guns, chained together, in a hollow at the foot of the hill by Földvár' };

// The units that stand still from phase to phase.
const guns = unit('ottomans', 'artillery', 0, 2400, 1000, 300, OT, 'ot-guns', 'The Ottoman guns, chained together, in a hollow at the foot of the hill by Földvár');
const janissaries = unit('ottomans', 'infantry', 0, 2900, 1200, 300, OT, 'ot-janissaries', 'Janissary musketeers along the hill beyond Földvár, behind the guns');
const sultan = unit('ottomans', 'cavalry', 0, 3450, 600, 300, OT, 'ot-sultan', 'Süleyman with his household troops');
const anatolia = unit('ottomans', 'cavalry', 3000, 2300, 1000, 300, OT, 'ot-anatolia', 'Anatolian troops under Behram Pasha, beylerbey of Anatolia');
const camp = unit('hungary', 'camp', 0, -3000, 700, 500, HU, 'hu-camp', 'The Hungarian camp, toward Mohács');
const KING = 'The king’s line: Louis II among his household, with about 1,000 heavy horse round him (Brodarics), in a line mostly of horse';
const RIGHT = 'Hungarian right wing: horse under Ferenc Batthyány, ban of Croatia, and János Tahy';
const LEFT = 'Hungarian left wing: horse under Péter Perényi, with Pál Tomori, in the place kept for John Zápolya';
const CENTRE = 'Hungarian infantry in the centre of the first line';
const RUMELIA = 'Rumelian troops under İbrahim Pasha, grand vizier and beylerbey of Rumelia';
const AKINCI = 'Akıncı raiders under Bali Bey and Hüsrev Bey, possibly 10,000 to 20,000 in the whole army (Merriman)';
const RASKAY = 'Hungarian horse under Gáspár Ráskay';

const SOURCES = {
  brodarics: 'S. Brodarics, De conflictu Hungarorum cum Solymano Turcarum imperatore ad Mohach historia verissima, ed. P. Kulcsár, Budapest 1985',
  kemal: 'Kemalpaşazade, Histoire de la campagne de Mohacz, ed. and tr. A. Pavet de Courteille, Paris 1859',
  emecen: 'F. Emecen, "Mohaç Muharebesi", TDV İslâm Ansiklopedisi',
  merriman: 'R. B. Merriman, Suleiman the Magnificent 1520-1566, Harvard University Press 1944',
};
const q = s => JSON.stringify(s);
function page(dir, title, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ottoman-suleyman-i/.plans/mohacs-1526.mjs. Change it there and run it again.',
    `title: ${q(title)}`, 'date: "29 August 1526"', 'when: 1526-08-29', 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the lines: the Hungarians wait in two lines; the Ottomans come over the hill; the akıncı slip round ---
writePlan(page('041-mohacs-the-lines', 'Mohács: the lines', ['brodarics', 'kemal', 'emecen', 'merriman']), {
  bbox,
  emblem: {
    water, works: [chain],
    units: [camp, guns, janissaries, sultan, anatolia,
      unit('hungary', 'knights', -1500, 0, 1200, 300, HU, 'hu-right', RIGHT),
      unit('hungary', 'infantry', 0, 0, 1400, 300, HU, 'hu-centre', CENTRE),
      unit('hungary', 'artillery', 0, -350, 900, 300, HU, 'hu-guns', 'Hungarian guns just behind the front, about 80 (Brodarics)'),
      unit('hungary', 'knights', 1500, 0, 1200, 300, HU, 'hu-left', LEFT),
      unit('hungary', 'knights', 0, -950, 1200, 300, HU, 'hu-king', KING),
      unit('hungary', 'cavalry', -2500, -650, 400, 300, f.face(180), 'hu-raskay', RASKAY + ', riding out against the column in the valley'),
      unit('ottomans', 'cavalry', 0, 1900, 2400, 300, OT, 'ot-rumelia', RUMELIA + ', coming down from the heights'),
      unit('ottomans', 'cavalry', -3800, 900, 400, 900, OT, 'ot-akinci', AKINCI + ', moving quietly through the valley on the Hungarian right'),
    ],
    arrows: [
      arrow('ottomans', [[-300, 3700], [-200, 2900], [0, 2100]], 140, 'ot-rumelia-advance', 'The Rumelians come over the heights and down toward the plain'),
      arrow('ottomans', [[-3300, 3700], [-3800, 2500], [-3850, 1450]], 110, 'ot-akinci-march', 'The akıncı move through the valley toward the Hungarian rear'),
      arrow('hungary', [[-700, -1000], [-1600, -800], [-2250, -660]], 90, 'hu-raskay-out', 'Ráskay rides out from the king’s line against the column in the valley'),
    ],
  },
  markers: {
    'mohacs-the-lines-louis': mark(950, -1150, 'Louis II', 'The king’s line; Tomori urges attack', 'hungary'),
    'mohacs-the-lines-batthyany': mark(-1500, -400, 'Batthyány, Tahy', 'The Hungarian right', 'hungary'),
    'mohacs-the-lines-perenyi': mark(1500, -400, 'Perényi', 'The Hungarian left, by the marsh', 'hungary'),
    'mohacs-the-lines-raskay': mark(-2500, -1050, 'Ráskay', 'Rides against the valley column', 'hungary'),
    'mohacs-the-lines-ibrahim': mark(1700, 1550, 'İbrahim Pasha', 'The Rumelians come down', 'ottomans'),
    'mohacs-the-lines-bali-bey': mark(-4400, 400, 'Bali Bey, Hüsrev Bey', 'The akıncı in the valley', 'ottomans'),
    'mohacs-the-lines-suleyman': mark(800, 3450, 'Süleyman', 'Comes up behind the guns', 'ottomans'),
  },
});

// --- 2. the charge: the first line charges, the Rumelians open and close on its flanks, the king rides forward ---
writePlan(page('042-mohacs-the-charge', 'Mohács: the charge', ['brodarics', 'kemal', 'merriman']), {
  bbox,
  emblem: {
    water, works: [chain],
    units: [camp, guns, janissaries, sultan, anatolia,
      unit('hungary', 'infantry', 0, 0, 1400, 300, HU, 'hu-centre', CENTRE),
      unit('hungary', 'artillery', 0, -350, 900, 300, HU, 'hu-guns', 'Hungarian guns, about 80 (Brodarics)'),
      unit('hungary', 'knights', -1300, 1500, 1000, 300, HU, 'hu-right', RIGHT + ', charging'),
      unit('hungary', 'knights', 1200, 1500, 1000, 300, HU, 'hu-left', LEFT + ', charging'),
      unit('hungary', 'knights', -300, 950, 1000, 300, HU, 'hu-king', KING + ', riding forward over the ground of the first clash'),
      unit('hungary', 'cavalry', -3200, -500, 400, 300, f.face(180), 'hu-raskay', RASKAY + ', in the valley on the right'),
      unit('ottomans', 'cavalry', -2400, 1900, 900, 300, OT, 'ot-rumelia', RUMELIA + ', re-formed on the flank of the Hungarian charge'),
      unit('ottomans', 'cavalry', 1900, 1900, 600, 300, OT, 'ot-rumelia', RUMELIA + ', re-formed on the flank of the Hungarian charge'),
      unit('ottomans', 'cavalry', -3900, 300, 400, 900, OT, 'ot-akinci', AKINCI + ', in the valley on the Hungarian right'),
    ],
    arrows: [
      arrow('hungary', [[-1500, 150], [-1450, 800], [-1300, 1350]], 140, 'hu-right-charge', 'The Hungarian right charges the Ottoman front'),
      arrow('hungary', [[1500, 150], [1400, 800], [1200, 1350]], 140, 'hu-left-charge', 'The Hungarian left charges the Ottoman front'),
      arrow('hungary', [[-200, -800], [-950, -250], [-900, 450], [-400, 800]], 130, 'hu-king-forward', 'The king’s line rides forward when András Báthory cries that the enemy is in flight'),
      arrow('ottomans', [[-500, 1950], [-1200, 2100], [-1900, 2000]], 90, 'ot-rumelia-open', 'The Rumelians open their ranks and re-form on both flanks'),
      arrow('ottomans', [[500, 1950], [1100, 2100], [1550, 2000]], 90, 'ot-rumelia-open', 'The Rumelians open their ranks and re-form on both flanks'),
    ],
    clashes: [{ at: P(1650, 1690), size: 200 }],
  },
  markers: {
    'mohacs-the-charge-louis': mark(-300, 600, 'Louis II', 'Rides at İbrahim’s standard', 'hungary'),
    'mohacs-the-charge-batthyany': mark(-1350, 1150, 'Batthyány, Tahy', 'The right charges', 'hungary'),
    'mohacs-the-charge-perenyi': mark(1150, 1100, 'Perényi, Tomori', 'The left charges', 'hungary'),
    'mohacs-the-charge-raskay': mark(-2600, -650, 'Ráskay', 'In the valley on the right', 'hungary'),
    'mohacs-the-charge-ibrahim': mark(-2400, 2350, 'İbrahim Pasha', 'The Rumelians open their ranks', 'ottomans'),
    'mohacs-the-charge-bali-bey': mark(-4500, 0, 'Bali Bey, Hüsrev Bey', 'The akıncı wait in the valley', 'ottomans'),
  },
});

// --- 3. the guns and the rout: volleys at the batteries, the wings break, the akıncı burn the camp, the flight ---
writePlan(page('043-mohacs-the-guns', 'Mohács: the guns and the rout', ['brodarics', 'kemal', 'emecen', 'merriman']), {
  bbox,
  emblem: {
    water, works: [chain],
    units: [guns, janissaries, sultan, anatolia,
      unit('hungary', 'camp', 0, -3000, 700, 500, HU, 'hu-camp', 'The Hungarian camp, sacked and burned by the akıncı'),
      unit('hungary', 'infantry', 900, -600, 1100, 300, f.face(315), 'hu-centre', CENTRE + ', fleeing north and east with the whole army'),
      unit('hungary', 'artillery', -300, -350, 700, 300, HU, 'hu-guns', 'Hungarian guns, about 80 (Brodarics)'),
      unit('hungary', 'knights', -1600, 300, 900, 300, f.face(270), 'hu-right', RIGHT + ', fleeing when the Ottoman guns open'),
      unit('hungary', 'knights', -1500, 1900, 900, 300, f.face(180), 'hu-king', KING + ', driven from the guns and turning on the Ottoman cavalry of the left wing'),
      unit('hungary', 'knights', 2900, 1900, 900, 300, HU, 'hu-left', LEFT + ', broken on the Anatolians'),
      unit('hungary', 'cavalry', -3500, -1300, 400, 300, f.face(270), 'hu-raskay', RASKAY + ', scattered by the akıncı'),
      unit('ottomans', 'cavalry', -2000, 2100, 900, 300, f.face(0), 'ot-rumelia', 'Ottoman cavalry of the left wing, which the king’s horse turns on'),
      unit('ottomans', 'cavalry', 1700, 1900, 600, 300, OT, 'ot-rumelia', RUMELIA),
      unit('ottomans', 'cavalry', -1000, -2950, 600, 300, f.face(0), 'ot-akinci', AKINCI + ', sacking and burning the Hungarian camp'),
    ],
    arrows: [
      arrow('ottomans', [[0, 2800], [-800, 2350], [-1300, 2000]], 120, 'ot-janissaries-fire', 'The Janissaries fire in ranks by turns, with the guns, at ten paces', 'fire'),
      arrow('ottomans', [[500, 2800], [1700, 2400], [2700, 2050]], 120, 'ot-janissaries-fire-left', 'The Janissaries fire on the Hungarian left at the sultan’s order', 'fire'),
      arrow('ottomans', [[-3900, 300], [-3300, -1700], [-1350, -2950]], 110, 'ot-akinci-raid', 'The akıncı scatter Ráskay and fall on the Hungarian camp'),
      arrow('hungary', [[-1500, 1300], [-1650, 900], [-1600, 450]], 100, 'hu-right-flight', 'The Hungarian right wing begins to flee', 'dashed'),
      arrow('hungary', [[900, -800], [1800, -1500], [3100, -1300]], 120, 'hu-flight', 'The Hungarian army flees north and east, many into the marsh', 'dashed'),
      arrow('hungary', [[-1500, 1700], [-700, 400], [-500, -1700], [-650, -3000], [-550, -4400]], 100, 'hu-king-flight', 'Louis II flees north past Mohács toward the Csele stream, beyond the map', 'dashed'),
    ],
    clashes: [{ at: P(-1750, 1950), size: 220 }, { at: P(2900, 2100), size: 200 }, { at: P(-950, -2650), size: 200 }, { at: P(0, 3280), size: 160 }],
  },
  markers: {
    // The Csele lies north of Mohács (020.46; names.yaml), off the top of the box: the marker stands at its north
    // edge on the king's way there.
    'mohacs-the-guns-louis': mark(-1000, -3550, 'Louis II', 'Flees north past Mohács, to drown at the Csele', 'hungary'),
    'mohacs-the-guns-tomori': mark(2900, 1550, 'Tomori', 'Falls on the field', 'hungary', 'skull'),
    'mohacs-the-guns-raskay': mark(-3500, -1700, 'Ráskay', 'Scattered by the akıncı', 'hungary'),
    'mohacs-the-guns-behram': mark(3600, 2750, 'Behram Pasha', 'The Anatolians hold', 'ottomans'),
    'mohacs-the-guns-suleyman': mark(800, 3500, 'Süleyman', 'Hungarian knights reach his guard', 'ottomans'),
    'mohacs-the-guns-bali-bey': mark(-1700, -3400, 'Bali Bey, Hüsrev Bey', 'The akıncı burn the camp', 'ottomans'),
  },
});

console.log('mohacs-1526: bbox', JSON.stringify(bbox), 'origin', JSON.stringify(P(0, 0)), 'guns at', JSON.stringify(P(0, 2400)));
