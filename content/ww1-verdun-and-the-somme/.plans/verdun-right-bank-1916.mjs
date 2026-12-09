// Writes the three phase pages of the battle of Verdun on the right bank, 21–25 February 1916: page.yaml and
// markers.yaml. Change them here and run it again: `node content/ww1-verdun-and-the-somme/.plans/verdun-right-bank-1916.mjs`
// from the repo root.
//
// The plan is .plan/020-verdun-the-right-bank/battles/verdun-right-bank-1916.yaml. The field is 15 to 20 km across, so
// the units are corps and stand at their real places, given in [lon, lat] and not in a local frame: the French arc
// from Brabant on the Meuse through the Bois des Caures and the Bois de l'Herbebois to Ornes (020.5), the forts behind
// it with Fort Douaumont at [5.438, 49.217] (020.17), the left bank west of the river. The places of the villages and
// woods are those of .plans/zones.mjs, which draws the zones of the same days from them. The Meuse is the Natural Earth
// course of the plan's ground file.
//
// Reconstructions of the plan, which no text speaks of: the batteries of the left-bank guns and of the German
// artillery; the areas B and C of XVIII and III Corps, taken from the order of the letters (020.7); which corps took
// Haumont, the Bois des Caures, Beaumont and the woods of phase two; the split of XXX Corps into west, Driant and east;
// XXX Corps' counter-attack of the 23rd; its fall back to Bras along the Meuse; the unit on the line from Vaux to Eix.
// The widths of every corps are unknown and chosen to read on a phone; no text gives them.
//
// Each block stands where the unit is at the end of its phase; an arrow is the move during the phase.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/020-verdun-the-right-bank';
const GROUND = path.join(STORY, '.plan/020-verdun-the-right-bank/battles/verdun-right-bank-1916-ground.geojson');

// The same bbox on every phase, so the camera holds still: from the left bank to the Woëvre, from the German
// reserve north of Flabas to I Corps behind Verdun.
const bbox = [5.26, 49.13, 5.64, 49.33];

const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the ground, the same on every phase: the Meuse ---
const meuse = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features.find(f => f.properties.kind === 'river');
const water = [{ path: meuse.geometry.coordinates, width: 120, id: 'meuse', name: 'The Meuse' }];

// --- the units that stand still from phase to phase ---
const leftBankGuns = unit('french', 'artillery', [5.296, 49.252], 2000, 700, 60, 'left-bank-guns', 'French guns on the left bank of the Meuse, in range of the right bank');
const viiCorps = unit('french', 'infantry', [5.272, 49.287], 2400, 700, 0, 'vii-corps', 'French VII Corps, holding the north face of the left bank');
const iiCorps = unit('french', 'infantry', [5.545, 49.205], 4000, 700, 70, 'ii-corps', 'French II Corps on the eastern face of the Meuse Heights');
const fortFrench = unit('french', 'fort', [5.438, 49.217], 650, 650, 0, 'douaumont-garrison', 'Fort Douaumont, held by Warrant Officer Chenot’s small maintenance crew');
const artillery = unit('german', 'artillery', [5.40, 49.307], 4000, 700, 195, 'german-artillery', 'German artillery: some 1,200 guns massed against Verdun');
const viiReserve = unit('german', 'infantry', [5.362, 49.281], 2600, 700, 190, 'vii-reserve-corps', 'German VII Reserve Corps, by the Meuse, in Haumont');
const xvCorps = unit('german', 'infantry', [5.607, 49.215], 4000, 700, 250, 'xv-corps', 'German XV Corps on the Woëvre plain');
const vCorps = unit('german', 'infantry', [5.47, 49.316], 2500, 700, 200, 'v-corps', 'German V Corps, behind the front line');
const xxxWest = unit('french', 'infantry', [5.332, 49.265], 2600, 700, 58, 'xxx-corps-west', 'French XXX Corps: Brabant and Samogneux');
const xviiiBeaumont = unit('german', 'infantry', [5.40, 49.259], 2000, 700, 185, 'xviii-corps', 'German XVIII Corps, in Beaumont');
const xxCorps = unit('french', 'infantry', [5.415, 49.195], 2200, 700, 15, 'xx-corps', 'French XX Corps under Balfourier, two divisions');

const SOURCES = {
  jankowski: 'Paul Jankowski, "Verdun: the endless battle", The Historian (Historical Association), Summer 2016',
  verdun: 'Wikipedia, "Battle of Verdun"',
  driant: 'Wikipedia, "Émile Driant"',
  douaumont: 'Wikipedia, "Fort Douaumont"',
};
const q = s => JSON.stringify(s);
// The page keys the generator owns besides the plan: title, date, when, no zones (a close battle view shows none),
// no routes, and the sources of the phase.
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-verdun-and-the-somme/.plans/verdun-right-bank-1916.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the Bois des Caures, 21–23 February: the bombardment, the first attacks, Driant's stand ---
const P1 = 'verdun-the-bois-des-caures';
writePlan(page(`011-${P1}`, 'Verdun: the Bois des Caures', '21 – 23 February 1916', '1916-02-21', ['jankowski', 'verdun', 'driant']), {
  bbox,
  emblem: {
    water,
    units: [leftBankGuns, viiCorps, iiCorps, fortFrench, artillery, viiReserve, xvCorps, vCorps, xxxWest,
      unit('french', 'infantry', [5.396, 49.249], 800, 650, 0, 'driant-chasseurs', 'What is left of Driant’s 56th and 59th chasseurs: 118 get away'),
      unit('french', 'infantry', [5.458, 49.252], 2200, 700, 35, 'xxx-corps-east', 'French XXX Corps: the Bois de l’Herbebois to Ornes'),
      unit('german', 'infantry', [5.402, 49.268], 2200, 700, 185, 'xviii-corps', 'German XVIII Corps, in the Bois des Caures'),
      unit('german', 'infantry', [5.466, 49.279], 3000, 700, 210, 'iii-corps', 'German III Corps, facing the Bois de l’Herbebois and Ornes'),
    ],
    arrows: [
      // The bombardment falls on the whole arc, from Brabant to Ornes (020.12): three fire arrows, west, centre, east.
      arrow('german', [[5.382, 49.302], [5.362, 49.292], [5.338, 49.273]], 400, 'german-bombardment-west', 'The German guns shell the French lines by Brabant and Samogneux', 'fire'),
      arrow('german', [[5.40, 49.302], [5.40, 49.276]], 400, 'german-bombardment', 'The German guns shell the French lines from morning to late afternoon', 'fire'),
      arrow('german', [[5.418, 49.302], [5.45, 49.29], [5.474, 49.259]], 400, 'german-bombardment-east', 'The German guns shell the French lines from the Bois de l’Herbebois to Ornes', 'fire'),
      arrow('german', [[5.352, 49.294], [5.356, 49.288], [5.362, 49.2845]], 300, 'vii-reserve-corps-haumont', 'VII Reserve Corps takes Haumont'),
      arrow('german', [[5.41, 49.292], [5.409, 49.282], [5.408, 49.267]], 300, 'xviii-corps-caures', 'XVIII Corps takes the Bois des Caures and moves south through it'),
      arrow('french', [[5.391, 49.272], [5.392, 49.262], [5.395, 49.2515]], 250, 'driant-chasseurs-retreat', 'Driant’s chasseurs, after two days, fall back out of the wood', 'dashed'),
      arrow('german', [[5.462, 49.2745], [5.456, 49.269]], 300, 'iii-corps-herbebois', 'III Corps attacks the Bois de l’Herbebois and is thrown back'),
      arrow('french', [[5.358, 49.255], [5.372, 49.258], [5.385, 49.2635]], 250, 'xxx-corps-west-counter-attack', 'The French counter-attack at the Bois des Caures, 23 February, and are beaten'),
    ],
    clashes: [{ at: [5.453, 49.2665], size: 500 }, { at: [5.387, 49.2645], size: 500 }],
  },
  markers: {
    [`${P1}-haumont`]: mark([5.37, 49.276], 'Haumont', 'Taken by the Germans', 'german', 'house'),
    [`${P1}-samogneux`]: mark([5.343, 49.252], 'Samogneux', 'Still French', 'french', 'house'),
    [`${P1}-beaumont`]: mark([5.41, 49.252], 'Beaumont-en-Verdunois', 'Still French', 'french', 'house'),
    [`${P1}-herbebois`]: mark([5.45, 49.262], 'Bois de l’Herbebois', 'The French hold the wood', 'french', 'trees'),
    [`${P1}-ornes`]: mark([5.476, 49.25], 'Ornes', 'Still French', 'french', 'house'),
    [`${P1}-caures`]: mark([5.40, 49.2745], 'Bois des Caures', 'Held two days, then lost', 'german', 'trees'),
    [`${P1}-driant`]: mark([5.384, 49.278], 'Driant', 'Killed in the Bois des Caures', 'french', 'skull'),
  },
});

// --- 2. the second line, 24 February: the French lines between Brabant and Ornes overrun, XX Corps comes up ---
const P2 = 'verdun-the-second-line';
const iiiCorps2 = unit('german', 'infantry', [5.447, 49.238], 2800, 700, 200, 'iii-corps', 'German III Corps, in the woods south of the Bois de l’Herbebois');
writePlan(page(`012-${P2}`, 'Verdun: the second line', '24 February 1916', '1916-02-24', ['jankowski', 'verdun']), {
  bbox,
  emblem: {
    water,
    units: [leftBankGuns, viiCorps, iiCorps, fortFrench, artillery, viiReserve, xvCorps, vCorps, xxxWest, xviiiBeaumont, iiiCorps2, xxCorps,
      unit('french', 'infantry', [5.485, 49.222], 2500, 700, 20, 'xxx-corps-east', 'French XXX Corps, forced out of its second line'),
    ],
    arrows: [
      arrow('german', [[5.476, 49.276], [5.47, 49.258], [5.457, 49.2435]], 300, 'iii-corps-herbebois', 'III Corps outflanks the Bois de l’Herbebois and takes the woods south of it'),
      arrow('german', [[5.405, 49.2725], [5.402, 49.262]], 300, 'xviii-corps-beaumont', 'XVIII Corps takes Beaumont'),
      arrow('french', [[5.468, 49.254], [5.479, 49.24], [5.484, 49.2255]], 250, 'xxx-corps-east-retreat', 'XXX Corps falls back from Ornes and the Bois de l’Herbebois', 'dashed'),
      arrow('french', [[5.372, 49.166], [5.392, 49.18], [5.41, 49.1915]], 300, 'xx-corps-arrives', 'XX Corps arrives at the last minute and is rushed forward'),
      arrow('german', [[5.44, 49.2335], [5.439, 49.2265], [5.4385, 49.2215]], 250, 'iii-corps-hassoule', 'The Germans move up the ravine that leads to Fort Douaumont'),
    ],
  },
  markers: {
    [`${P2}-samogneux`]: mark([5.343, 49.252], 'Samogneux', 'The French hold it', 'french', 'house'),
    [`${P2}-beaumont`]: mark([5.41, 49.252], 'Beaumont-en-Verdunois', 'Taken by the Germans', 'german', 'house'),
    [`${P2}-herbebois`]: mark([5.45, 49.262], 'Bois de l’Herbebois', 'Outflanked and lost', 'german', 'trees'),
    [`${P2}-ornes`]: mark([5.476, 49.25], 'Ornes', 'Overrun', 'german', 'house'),
    [`${P2}-balfourier`]: mark([5.395, 49.188], 'Balfourier', 'XX Corps, rushed forward', 'french'),
    [`${P2}-verdun`]: mark([5.383, 49.16], 'Verdun', 'The town', 'french', 'house'),
  },
});

// --- 3. Fort Douaumont, 25 February: IR 24 takes Côte 347 and the fort; Herr's line from Bras to Eix ---
const P3 = 'verdun-fort-douaumont';
writePlan(page(`013-${P3}`, 'Verdun: Fort Douaumont', '25 February 1916', '1916-02-25', ['jankowski', 'verdun', 'douaumont']), {
  bbox,
  emblem: {
    water,
    units: [leftBankGuns, viiCorps, iiCorps, artillery, viiReserve, xvCorps, vCorps, xviiiBeaumont, xxCorps,
      unit('german', 'fort', [5.438, 49.217], 650, 650, 0, 'douaumont-garrison', 'Fort Douaumont, taken by Brandenburg Regiment 24 without a shot; Chenot’s crew taken in it'),
      unit('german', 'infantry', [5.452, 49.240], 2500, 700, 200, 'iii-corps', 'German III Corps'),
      unit('german', 'infantry', [5.425, 49.226], 1200, 650, 190, 'ir-24', 'Brandenburg Infantry Regiment 24 of III Corps, its II and III battalions, on Côte 347'),
      unit('french', 'infantry', [5.438, 49.205], 900, 650, 10, 'cote-347-defenders', 'The French driven off Côte 347, in Douaumont village'),
      unit('french', 'infantry', [5.385, 49.217], 1600, 650, 20, 'xxx-corps-west', 'French XXX Corps at Bras, on the line Herr orders held'),
      unit('french', 'infantry', [5.483, 49.1896], 2000, 700, 58, 'xxx-corps-east', 'French XXX Corps on the line from Vaux to Eix'),
      unit('french', 'infantry', [5.405, 49.150], 2000, 700, 20, 'i-corps', 'French I Corps, two divisions, arriving behind Verdun'),
    ],
    arrows: [
      arrow('german', [[5.428, 49.2385], [5.426, 49.232], [5.425, 49.2285]], 300, 'ir-24-cote-347', 'IR 24 attacks at 3 p.m. and takes the woods and Côte 347'),
      arrow('german', [[5.431, 49.2245], [5.436, 49.222], [5.4375, 49.2195]], 200, 'ir-24-fort', 'Two parties of IR 24 make for the fort in the twilight and snow and get in by its empty ditch'),
      arrow('french', [[5.428, 49.2205], [5.433, 49.214], [5.437, 49.2075]], 200, 'cote-347-defenders-retreat', 'The French on Côte 347, outflanked, fall back to Douaumont village', 'dashed'),
      arrow('french', [[5.345, 49.256], [5.358, 49.238], [5.372, 49.226], [5.381, 49.2195]], 300, 'xxx-corps-west-retreat', 'XXX Corps falls back from Samogneux and Brabant to Bras', 'dashed'),
      arrow('french', [[5.487, 49.2195], [5.488, 49.205], [5.485, 49.1935]], 300, 'xxx-corps-east-vaux', 'XXX Corps takes post on the line from Vaux to Eix'),
      arrow('french', [[5.33, 49.138], [5.36, 49.145], [5.39, 49.149]], 300, 'i-corps-arrives', 'I Corps arrives behind Verdun'),
    ],
    clashes: [{ at: [5.425, 49.2295], size: 400 }],
  },
  markers: {
    [`${P3}-cote-347`]: mark([5.425, 49.222], 'Côte 347', 'Taken by IR 24 at 3 p.m.', 'german', 'map-pin'),
    [`${P3}-douaumont`]: mark([5.43, 49.208], 'Douaumont', 'Village held by the French', 'french', 'house'),
    [`${P3}-chenot`]: mark([5.447, 49.212], 'Chenot', 'His crew is taken in the fort', 'french'),
    [`${P3}-herr`]: mark([5.362, 49.222], 'Herr', 'Orders a line from Bras to Eix', 'french'),
    [`${P3}-bras`]: mark([5.378, 49.21], 'Bras', 'West end of Herr’s line', 'french', 'house'),
    [`${P3}-vaux`]: mark([5.474, 49.205], 'Vaux', 'On Herr’s line', 'french', 'house'),
    [`${P3}-eix`]: mark([5.499, 49.18], 'Eix', 'East end of Herr’s line', 'french', 'house'),
  },
});

console.log('verdun-right-bank-1916: bbox', JSON.stringify(bbox), 'Meuse points', meuse.geometry.coordinates.length);
