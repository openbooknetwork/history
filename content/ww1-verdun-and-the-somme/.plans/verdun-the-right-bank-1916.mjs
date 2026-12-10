// Writes the three phase pages of Verdun: the Right Bank, 21–26 February 1916: page.yaml and markers.yaml of
// 011 to 013 in pages/020-verdun-the-right-bank. Change them here and run it again:
// `node content/ww1-verdun-and-the-somme/.plans/verdun-the-right-bank-1916.mjs` from the repo root.
//
// The plan is .plan/020-verdun-the-right-bank/battles/verdun-the-right-bank-1916.yaml. Each unit takes the id the
// plan gives it. The places stand where OpenStreetMap (Nominatim, December 2026) puts them: Flabas, Haumont,
// Samogneux, Beaumont-en-Verdunois, Ornes, Bras, Eix, Vaux, Douaumont village, the Bois des Caures, the Herbebois
// wood, the Bois des Fosses and the Hassoule locality; Verdun, the forts, Brabant and Ornes are the shared markers of
// pages020.mjs. Samogneux, the Meuse, Brabant and the Bois des Fosses get no marker on some phases, to keep
// each page to seven icons. The Bois des Caurières, the Bois de Wavrille and Côte 347 have no place in OpenStreetMap that can be
// trusted, so no marker stands for them. The Meuse is drawn from battles/verdun-the-right-bank-1916-ground.geojson.
//
// The sources give the areas A to D of the German corps and the sectors of the French corps, not their lines, so the
// blocks are placed on those areas and sectors: west to east the VII Reserve, XVIII and III Corps north of the French
// arc Brabant–Ornes, the XV Corps on the Woëvre, the V Corps and the guns behind. Which corps takes the Bois des
// Caures, Haumont, Beaumont and the woods toward the ravine is the plan's reconstruction; no text says it. The I and
// XX Corps stand in reserve at the south edge of the field, far behind the front: a reconstruction. The widths of all
// units are unknown, chosen to read on the map, and no text gives them. Fort Douaumont's crew is drawn as a `fort`:
// the plan's type `garrison` is no type of the battle-plan emblem.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/020-verdun-the-right-bank';
const GROUND = path.join(STORY, '.plan/020-verdun-the-right-bank/battles/verdun-the-right-bank-1916-ground.geojson');

// A frame for each phase, tight enough that each unit stands apart on a phone: the first two hold the whole front
// from the Meuse to the Woëvre, the second the arc Brabant–Ornes and the third closes in on Douaumont. The XV Corps
// and the eastern guns, which do nothing in the last two phases, are left off them.
const bboxFront = [5.30, 49.17, 5.54, 49.335];
const bboxLine = [5.32, 49.20, 5.51, 49.30];
const bboxFort = [5.36, 49.172, 5.51, 49.262];
const S = 180, N = 0;   // the Germans face south, the French north

// Places, [lon, lat], from OpenStreetMap.
const PL = {
  flabas: [5.4002, 49.2941], haumont: [5.3515, 49.2725], samogneux: [5.3378, 49.2544], beaumont: [5.4067, 49.2584],
  caures: [5.3943, 49.271], herbebois: [5.4505, 49.2653], fosses: [5.4302, 49.2426], hassoule: [5.4547, 49.2293],
  bras: [5.3756, 49.2096], eix: [5.4961, 49.1789], vaux: [5.4649, 49.2054], douaumontVillage: [5.4304, 49.2221],
  fortDouaumont: [5.4383, 49.2169],
};

const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'map-pin') => ({ lnglat, icon, ...(color ? { color } : {}), label, note });

const meuse = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features.find(f => f.properties.name === 'Maas').geometry.coordinates;
const water = [{ path: meuse, width: 110, id: 'meuse', name: 'The Meuse' }];

// --- units that stand still from phase to phase ---
const xvCorps = unit('germany', 'infantry', [5.527, 49.228], 3000, 800, 270, 'xv-corps', 'German XV Corps, two divisions, on the Woëvre plain (area D)');
const iiCorps = unit('france', 'infantry', [5.497, 49.215], 2000, 800, 90, 'ii-corps', 'French II Corps, holding the eastern face of the heights');
const gunsNorth = unit('germany', 'artillery', [5.40, 49.322], 8000, 750, S, 'german-artillery', 'German guns under Schmidt von Knobelsdorf, about 1,200, two thirds of them heavy');
const gunsEast = unit('germany', 'artillery', [5.535, 49.268], 3500, 750, 240, 'german-artillery', 'German guns under Schmidt von Knobelsdorf, about 1,200, two thirds of them heavy');

const SOURCES = {
  jankowski: 'Paul Jankowski, “Verdun”, Teaching History (Historical Association), 2016',
  philpott: 'William Philpott, “Warfare 1914-1918”, 1914-1918-online',
  panoryia: 'Mathieu Panoryia, “Joffre, Joseph Jacques Césaire”, 1914-1918-online',
  wikiDriant: 'Wikipedia, “Battle of Verdun”; “Émile Driant”',
  wiki: 'Wikipedia, “Battle of Verdun”',
  wikiFort: 'Wikipedia, “Battle of Verdun”; “Fort Douaumont”',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-verdun-and-the-somme/.plans/verdun-the-right-bank-1916.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the bombardment, 21–22 February: the guns, the attack at 4 p.m., the Bois des Caures and Haumont ---
{
  const id = 'verdun-the-bombardment';
  writePlan(page(`011-${id}`, 'Verdun: the Bombardment', '21–22 February 1916', '1916-02-21', ['jankowski', 'philpott', 'wikiDriant']), {
    bbox: bboxFront,
    emblem: {
      water,
      units: [gunsNorth, gunsEast, xvCorps,
        unit('germany', 'infantry', [5.505, 49.318], 2200, 750, S, 'v-corps', 'German V Corps, behind the front'),
        unit('germany', 'infantry', [5.352, 49.300], 2600, 750, S, 'vii-reserve-corps', 'German VII Reserve Corps (area A), in Haumont'),
        unit('germany', 'infantry', [5.397, 49.300], 2600, 750, S, 'xviii-corps', 'German XVIII Corps (area B), through the Bois des Caures'),
        unit('germany', 'infantry', [5.457, 49.300], 2600, 750, S, 'iii-corps', 'German III Corps (area C), held off at the Bois de l’Herbebois'),
        unit('france', 'infantry', [5.352, 49.248], 2400, 750, N, 'xxx-corps', 'French XXX Corps under Chrétien, holding Samogneux'),
        unit('france', 'infantry', [5.43, 49.240], 1800, 750, N, 'xxx-corps', 'French XXX Corps under Chrétien, holding the Herbebois toward Ornes'),
        unit('france', 'light', [5.373, 49.2685], 800, 750, N, 'driant-chasseurs', 'Driant’s two battalions of chasseurs, about 1,200: about 118 get away'),
        unit('france', 'infantry', [5.313, 49.232], 1800, 750, 45, 'vii-corps', 'French VII Corps, holding the left bank'),
        unit('france', 'artillery', [5.33, 49.20], 1800, 750, 30, 'french-guns-left-bank', 'French guns on the left bank, out of the attack'),
        unit('france', 'infantry', [5.33, 49.18], 2200, 750, N, 'i-corps', 'French I Corps, two divisions, in reserve far behind the front'),
        unit('france', 'infantry', [5.45, 49.18], 2200, 750, N, 'xx-corps', 'French XX Corps under Balfourier, two divisions, in reserve far behind the front'),
        iiCorps,
      ],
      arrows: [
        arrow('germany', [[5.42, 49.318], [5.423, 49.275]], 400, 'german-bombardment', 'About ten hours of shelling on the French lines north of Verdun', 'fire'),
        arrow('germany', [[5.352, 49.296], [5.352, 49.279]], 250, 'vii-reserve-corps-attack', 'The attack on Haumont'),
        arrow('germany', [[5.397, 49.296], [5.397, 49.278]], 250, 'xviii-corps-attack', 'The attack through the Bois des Caures, from 4 p.m. on 21 February'),
        arrow('germany', [[5.457, 49.296], [5.457, 49.284]], 250, 'iii-corps-attack', 'The attack on the Bois de l’Herbebois, thrown back'),
        arrow('france', [[5.377, 49.266], [5.392, 49.261]], 150, 'driant-chasseurs-retreat', 'Driant’s survivors fall back, afternoon of 22 February', 'dashed'),
      ],
      clashes: [{ at: [5.457, 49.281], size: 450 }],
    },
    markers: {
      [`${id}-bois-des-caures`]: mark(PL.caures, 'Bois des Caures', 'Lost on 22 February', 'germany', 'trees'),
      [`${id}-haumont`]: mark(PL.haumont, 'Haumont', 'Taken by the Germans', 'germany'),
      [`${id}-herbebois`]: mark(PL.herbebois, 'Bois de l’Herbebois', 'The attack thrown back', 'france', 'trees'),
      [`${id}-driant`]: mark([5.385, 49.253], 'Driant', 'Killed; about 118 get away', 'france', 'skull'),
    },
    show: ['ornes-1916', 'verdun-1916'],
  });
}

// --- 2. the second line, 23–24 February: the failed counter-attack, the second line lost, XX Corps comes up ---
{
  const id = 'verdun-the-second-line';
  writePlan(page(`012-${id}`, 'Verdun: the Second Line', '23–24 February 1916', '1916-02-23', ['jankowski', 'wiki']), {
    bbox: bboxLine,
    emblem: {
      water,
      units: [
        unit('germany', 'artillery', [5.40, 49.300], 6000, 750, S, 'german-artillery', 'German guns under Schmidt von Knobelsdorf, about 1,200, two thirds of them heavy'),
        unit('germany', 'infantry', [5.35, 49.282], 2000, 750, S, 'vii-reserve-corps', 'German VII Reserve Corps (area A)'),
        unit('germany', 'infantry', [5.40, 49.285], 2000, 750, S, 'xviii-corps', 'German XVIII Corps (area B), in Beaumont'),
        unit('germany', 'infantry', [5.465, 49.243], 1800, 750, 200, 'iii-corps', 'German III Corps (area C), through the woods and up the Hassoule ravine'),
        unit('france', 'infantry', [5.36, 49.243], 3000, 750, N, 'xxx-corps', 'French XXX Corps under Chrétien, forced out of its second line'),
        unit('france', 'infantry', [5.41, 49.232], 2400, 750, N, 'xx-corps', 'French XX Corps under Balfourier, two divisions, rushed forward'),
        iiCorps,
      ],
      arrows: [
        arrow('france', [[5.378, 49.249], [5.385, 49.262]], 200, 'xxx-corps-counter-attack', 'The French counter-attack at the Bois des Caures, 23 February, beaten'),
        arrow('france', [[5.358, 49.258], [5.359, 49.248]], 200, 'xxx-corps-retreat', 'XXX Corps falls back from its second line, 24 February', 'dashed'),
        arrow('germany', [[5.405, 49.281], [5.406, 49.264]], 220, 'xviii-corps-beaumont', 'The Germans take Beaumont, 24 February'),
        arrow('germany', [[5.462, 49.285], [5.437, 49.262], [5.447, 49.248]], 220, 'iii-corps-ravine', 'Round the Herbebois, through the Bois des Fosses and the Bois des Caurières into the Hassoule ravine'),
        arrow('france', [[5.40, 49.195], [5.406, 49.212], [5.41, 49.228]], 220, 'xx-corps-forward', 'XX Corps arrives at the last minute and is rushed forward'),
      ],
      clashes: [{ at: [5.384, 49.265], size: 400 }],
    },
    markers: {
      [`${id}-bois-des-caures`]: mark(PL.caures, 'Bois des Caures', 'French counter-attack beaten, 23 February', 'germany', 'trees'),
      [`${id}-herbebois`]: mark(PL.herbebois, 'Bois de l’Herbebois', 'Outflanked and lost', 'germany', 'trees'),
      [`${id}-beaumont`]: mark(PL.beaumont, 'Beaumont-en-Verdunois', 'Taken by the evening of 24 February', 'germany'),
      [`${id}-hassoule`]: mark(PL.hassoule, 'Hassoule ravine', 'Leads up to Fort Douaumont', 'germany'),
      [`${id}-chretien`]: mark([5.34, 49.225], 'Chrétien', 'XXX Corps leaves its second line', 'france', 'user'),
      [`${id}-balfourier`]: mark([5.39, 49.212], 'Balfourier', 'XX Corps comes up', 'france', 'user'),
    },
    show: ['fort-douaumont-1916'],
  });
}

// --- 3. Fort Douaumont, 25 February: the line ordered held, Regiment 24 on Côte 347, the fort taken ---
{
  const id = 'verdun-fort-douaumont';
  writePlan(page(`013-${id}`, 'Verdun: Fort Douaumont', '25 February 1916', '1916-02-25', ['jankowski', 'philpott', 'panoryia', 'wikiFort']), {
    bbox: bboxFort,
    emblem: {
      water,
      works: [
        { side: 'france', path: [PL.bras, [5.405, 49.218], PL.douaumontVillage, [5.452, 49.214], PL.vaux, [5.482, 49.192], PL.eix],
          width: 90, style: 'trench', id: 'bras-eix-line', name: 'The line XXX Corps is ordered to hold: Bras, the villages of Douaumont and Vaux, Eix' },
      ],
      units: [
        unit('germany', 'artillery', [5.395, 49.257], 2500, 750, S, 'german-artillery', 'German guns under Schmidt von Knobelsdorf: shells fall short among their own infantry'),
        unit('germany', 'infantry', [5.378, 49.243], 1800, 750, S, 'xviii-corps', 'German XVIII Corps (area B)'),
        unit('germany', 'infantry', [5.462, 49.240], 1600, 750, 200, 'iii-corps', 'German III Corps (area C), in the Hassoule ravine'),
        unit('germany', 'infantry', [5.422, 49.236], 1000, 750, S, 'infantry-regiment-24', 'Brandenburg Regiment 24, II and III Battalions, on Côte 347'),
        unit('france', 'infantry', [5.39, 49.225], 1800, 750, N, 'xxx-corps', 'French XXX Corps under Chrétien, holding the line from Bras'),
        unit('france', 'infantry', [5.418, 49.2115], 600, 750, N, 'xxx-corps', 'French XXX Corps under Chrétien: the men from Côte 347, back in Douaumont village'),
        unit('france', 'infantry', [5.472, 49.226], 1600, 750, N, 'xx-corps', 'French XX Corps under Balfourier, on the right bank'),
        unit('france', 'fort', PL.fortDouaumont, 800, 800, N, 'douaumont-crew', 'Fort Douaumont: Chenot’s maintenance crew, 56 men and a few gunners or 68 technicians'),
        iiCorps,
      ],
      arrows: [
        arrow('germany', [[5.422, 49.248], [5.422, 49.2395]], 200, 'infantry-regiment-24-attack', 'Regiment 24 attacks at 3 p.m. and takes Côte 347 in under twenty minutes'),
        arrow('germany', [[5.40, 49.254], [5.412, 49.2445]], 300, 'german-short-shells', 'German shells fall short among their own infantry', 'fire'),
        arrow('france', [[5.42, 49.2315], [5.418, 49.215]], 120, 'xxx-corps-fall-back', 'The French on Côte 347 fall back to Douaumont village', 'dashed'),
        arrow('germany', [[5.427, 49.2325], [5.434, 49.2265], [5.4375, 49.2226]], 120, 'infantry-regiment-24-fort', 'Two German parties make for the fort, cut the wire and get inside'),
      ],
    },
    markers: {
      [`${id}-chenot`]: mark(PL.fortDouaumont, 'Chenot', 'His crew taken with the fort', 'france', 'user'),
      [`${id}-regiment-24`]: mark([5.43, 49.247], 'Brandenburgers', '24th regiment: Côte 347 taken', 'germany', 'swords'),
      [`${id}-douaumont-village`]: mark([5.4262, 49.2236], 'Douaumont village', 'Still French', 'france'),
      [`${id}-bras`]: mark(PL.bras, 'Bras', 'West end of the line', 'france'),
      [`${id}-vaux`]: mark(PL.vaux, 'Vaux village', 'On the line', 'france'),
      [`${id}-eix`]: mark(PL.eix, 'Eix', 'East end of the line', 'france'),
    },
  });
}

console.log('verdun-the-right-bank-1916: bbox', JSON.stringify(bboxFront), JSON.stringify(bboxFort));
