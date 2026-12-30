// Writes the three phase pages of the fall of Singapore, 8–15 February 1942: page.yaml and markers.yaml of
// 031-singapore-the-landings, 032-singapore-bukit-timah and 033-singapore-the-last-perimeter in
// pages/030-war-and-self-rule. Change them here and run it again from the repo root:
//   node content/singapore/.plans/singapore-1942.mjs
//
// The plan is .plan/030-war-and-self-rule/battles/singapore-1942.yaml, and each unit takes the id the plan gives it.
// The rivers and the reservoirs come from battles/singapore-1942-ground.geojson. The Kranji is drawn as a line and
// its reservoir left out: the mouth was dammed after the war. Places are at their coordinates of today.
//
// One moment a page: the evening of 8 February, with the brigade's line at Bulim of the next day; the evening of 10
// February, before the attack down the road; the morning of 13 February on the perimeter, with the Japanese where
// they stand on the 12th. The arrows give what moves into those places or out of them.
//
// Reconstructions, which no text tells: the place of the 44th Brigade and of the reserve on 8 February, the Guards'
// start from the Skudai, the ways of single battalions; on the 10th every place on and behind the Jurong Line but
// that of the 12th Brigade at Bukit Panjang; on the 12th the Japanese places, and the 44th, 22nd and 1st Malaya
// Brigades between Bukit Timah and the sea. The width and depth of every block are unknown and chosen to read on the
// map, and so are the widths of the rivers: no text gives one.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/030-war-and-self-rule';
const GROUND = path.join(STORY, '.plan/030-war-and-self-rule/battles/singapore-1942-ground.geojson');

const block = (side, type) => (id, at, width, depth, facing, name) => ({ side, type, at, width, depth, facing, id, name });
const jp = block('japan', 'infantry'), tanks = block('japan', 'armour'), br = block('britain', 'infantry');
const arrow = (side, id, width, name, path, style) => ({ side, path, width, id, name, ...(style ? { style } : {}) });
const go = (...a) => arrow('japan', ...a), hit = (...a) => arrow('britain', ...a);
const back = (...a) => arrow('britain', ...a, 'dashed');
const mark = (lnglat, icon, label, note, color) => ({ lnglat, icon, ...(color ? { color } : {}), label, ...(note ? { note } : {}) });

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features;
const lines = name => ground.filter(x => x.properties.name === name && x.geometry.type === 'LineString').map(x => x.geometry.coordinates);
const river = (name, id, label, width) => lines(name).map(p => ({ path: p, width, id, name: label }));
const lake = (name, id) => ({ area: ground.find(x => x.properties.name === name && x.geometry.type === 'Polygon').geometry.coordinates[0], id, name });
const water = [
  { path: [...lines('Sungei Peng Siang')[0], ...lines('Kranji Reservoir')[0]], width: 160, id: 'kranji', name: 'Kranji River' },
  ...river('Sungei Berih', 'berih', 'Berih River', 160),
  ...river('Sungei Jurong', 'jurong', 'Jurong River', 160),
  ...river('Sungai Skudai', 'skudai', 'Skudai River', 260),
  ...river('Sungai Tebrau', 'tebrau', 'Tebrau River', 260),
  lake('MacRitchie Reservoir', 'macritchie'), lake('Lower Peirce Reservoir', 'peirce'), lake('Upper Seletar Reservoir', 'seletar'),
];

const q = s => JSON.stringify(s);
function page(dir, title, date, from, to) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/singapore/.plans/singapore-1942.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: { from: ${from}, to: ${to} }`,
    'zones: []', 'routes: []', 'tally: { population: 767700 }', 'tally_year: 1939', 'sources:',
    '  - "S. Woodburn Kirby, The War Against Japan, vol. 1: The Loss of Singapore, HMSO, 1957"',
    `  - ${q('A. E. Percival, "Operations of Malaya Command, from 8th December 1941 to 15th February 1942", Supplement to the London Gazette, 26 February 1948')}`,
    'map_sources:', '  - text: "Rivers and reservoirs: © OpenStreetMap contributors, ODbL"',
    '    url: https://www.openstreetmap.org/copyright', '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

const N18 = '18th Division under Mutaguchi Renya', N5 = '5th Division under Matsui Takuro';
const NG = 'Imperial Guards Division under Nishimura Takuma';
const WEST = 'Western Area under Gordon Bennett', NORTH = 'Northern Area under Lewis Heath', SOUTH = 'Southern Area under Keith Simmons';

// --- 1. the landings, 8 to 10 February ---
{
  const id = 'singapore-the-landings';
  writePlan(page(`031-${id}`, 'The Landings', '8 – 10 February 1942', '1942-02-08', '1942-02-10'), {
    bbox: [103.64, 1.328, 103.819, 1.487],
    emblem: {
      water,
      units: [
        jp('jp-18th-division', [103.659, 1.446], 3000, 900, 130, `${N18}, on the right`),
        jp('jp-5th-division', [103.692, 1.467], 3000, 900, 155, `${N5}, on the left`),
        jp('jp-imperial-guards', [103.783, 1.479], 3000, 900, 190, NG),
        br('au-2-20th-battalion', [103.718, 1.422], 3300, 600, 350, `2/20th Australian Battalion, on the right; ${WEST}`),
        br('au-2-18th-battalion', [103.692, 1.4105], 1900, 600, 315, `2/18th Australian Battalion, in the centre; ${WEST}`),
        br('au-2-19th-battalion', [103.683, 1.3915], 1900, 600, 280, `2/19th Australian Battalion, on the left; ${WEST}`),
        br('au-22nd-brigade', [103.7178, 1.363], 2400, 500, 290, `What is left of the three battalions of the 22nd Australian Brigade, at Bulim, 9 February; ${WEST}`),
        br('in-44th-brigade', [103.662, 1.352], 2200, 600, 280, `44th Indian Brigade; ${WEST}`),
        br('in-12th-brigade', [103.7295, 1.3728], 1300, 500, 275, '12th Indian Brigade under Archibald Paris, the reserve'),
        br('au-27th-brigade', [103.755, 1.427], 2600, 600, 345, `27th Australian Brigade; ${WEST}`),
        br('in-11th-division', [103.802, 1.441], 3000, 700, 0, `11th Indian Division; ${NORTH}`),
      ],
      arrows: [
        back('in-44th-brigade', 170, 'The 44th Indian Brigade leaves the coast, evening of 9 February', [[103.668, 1.346], [103.695, 1.336], [103.722, 1.338]]),
        hit('in-12th-brigade', 170, 'The 12th Indian Brigade comes up from the reserve, 9 February', [[103.772, 1.357], [103.757, 1.3715], [103.7345, 1.3738]]),
        back('au-2-20th-battalion', 170, 'The 2/20th Battalion breaks up on the way south; parties reach Bulim', [[103.727, 1.416], [103.7285, 1.397], [103.7235, 1.379]]),
        back('au-2-18th-battalion', 170, 'The 2/18th Battalion falls back by Ama Keng to Tengah airfield', [[103.697, 1.407], [103.7015, 1.398], [103.706, 1.389]]),
        back('au-2-19th-battalion', 170, 'The 2/19th Battalion cuts its way out; scattered parties reach Tengah airfield', [[103.688, 1.388], [103.697, 1.383], [103.705, 1.3845]]),
        back('au-27th-brigade', 200, 'The 27th Australian Brigade withdraws before dawn, 10 February', [[103.761, 1.422], [103.769, 1.41], [103.774, 1.393]]),
        go('jp-18th-division', 300, 'The 18th Division crosses the strait, night of 8 to 9 February', [[103.664, 1.438], [103.672, 1.42], [103.685, 1.4], [103.694, 1.391]]),
        go('jp-5th-division', 300, 'The 5th Division crosses the strait, night of 8 to 9 February, and goes on to Tengah airfield', [[103.697, 1.459], [103.703, 1.44], [103.707, 1.415], [103.709, 1.393]]),
        go('jp-imperial-guards', 300, 'The Imperial Guards land west of the causeway, night of 9 to 10 February', [[103.712, 1.4495], [103.725, 1.4455], [103.74, 1.441], [103.752, 1.434]]),
      ],
      clashes: [{ at: [103.7045, 1.4255], size: 500 }, { at: [103.679, 1.405], size: 500 }],
    },
    markers: {
      [`${id}-mutaguchi`]: mark([103.645, 1.462], 'user', 'Mutaguchi', '18th Division', 'japan'),
      [`${id}-matsui`]: mark([103.681, 1.484], 'user', 'Matsui', '5th Division', 'japan'),
      [`${id}-nishimura`]: mark([103.807, 1.483], 'user', 'Nishimura', 'Imperial Guards Division', 'japan'),
      [`${id}-ama-keng`]: mark([103.703, 1.4], 'map-pin', 'Ama Keng', null, 'britain'),
      [`${id}-tengah`]: mark([103.709, 1.387], 'plane', 'Tengah', 'Airfield', 'britain'),
      [`${id}-causeway`]: mark([103.769, 1.4527], 'unlink', 'The causeway', 'The Guards land west of it', 'japan'),
    },
  });
}

// --- 2. the Jurong Line and Bukit Timah, 10 to 11 February ---
{
  const id = 'singapore-bukit-timah';
  writePlan(page(`032-${id}`, 'The Road to Bukit Timah', '10 – 11 February 1942', '1942-02-10', '1942-02-11'), {
    bbox: [103.69, 1.294, 103.833, 1.446],
    emblem: {
      water,
      works: [{ side: 'britain', path: [[103.731, 1.3775], [103.7315, 1.369], [103.73, 1.359], [103.728, 1.3475]], width: 170, id: 'jurong-line', name: 'The Jurong Line, given up on 10 February' }],
      units: [
        jp('jp-5th-division', [103.714, 1.384], 2400, 800, 90, N5),
        tanks('jp-tanks', [103.7245, 1.3815], 1000, 550, 90, `Japanese tanks, 40 or 50, with the ${N5}`),
        jp('jp-18th-division', [103.707, 1.347], 2400, 800, 90, N18),
        jp('jp-imperial-guards', [103.756, 1.4225], 2400, 800, 165, NG),
        br('in-12th-brigade', [103.7495, 1.377], 1400, 550, 275, '12th Indian Brigade under Archibald Paris, on the road at Bukit Panjang'),
        br('in-15th-brigade', [103.752, 1.35], 1500, 550, 270, `15th Indian Brigade, about 1,500 men; ${WEST}`),
        br('au-22nd-brigade', [103.768, 1.3215], 1500, 550, 285, `22nd Australian Brigade, what is left of its three battalions; ${WEST}`),
        br('in-44th-brigade', [103.7675, 1.303], 1700, 550, 280, `44th Indian Brigade; ${WEST}`),
        br('br-counter-attack-force', [103.8, 1.332], 1500, 550, 300, `Force of the counter-attack, three battalions; ${WEST}`),
        br('au-27th-brigade', [103.7735, 1.399], 2200, 600, 275, `27th Australian Brigade; ${WEST}`),
        br('in-11th-division', [103.807, 1.432], 2800, 700, 290, `11th Indian Division; ${NORTH}`),
      ],
      arrows: [
        back('in-12th-brigade', 150, 'The 12th Indian Brigade leaves the north end of the Jurong Line, 10 February', [[103.735, 1.3745], [103.7405, 1.3752], [103.7462, 1.3762]]),
        back('au-22nd-brigade', 150, 'The 22nd Australian Brigade goes back to a line south of Bukit Timah, 10 February', [[103.733, 1.356], [103.742, 1.338], [103.761, 1.325]]),
        back('in-44th-brigade', 150, 'The 44th Indian Brigade goes back to Pasir Panjang, 10 February', [[103.731, 1.338], [103.74, 1.318], [103.76, 1.304]]),
        back('in-15th-brigade', 150, 'The 15th Indian Brigade is driven off the road, 11 February', [[103.756, 1.344], [103.763, 1.337], [103.768, 1.329]]),
        back('au-27th-brigade', 150, 'The 27th Australian Brigade goes back in its battalions, 11 February', [[103.779, 1.389], [103.794, 1.37], [103.806, 1.35]]),
        back('in-11th-division', 180, 'The 11th Indian Division gives up the naval base, 11 February', [[103.813, 1.426], [103.819, 1.416], [103.829, 1.408]]),
        go('jp-5th-division', 330, 'The 5th Division comes down the road, night of 10 to 11 February', [[103.72, 1.39], [103.742, 1.386], [103.761, 1.379], [103.766, 1.367], [103.769, 1.354]]),
        go('jp-tanks', 160, 'The tanks lead the way and halt at Bukit Timah about midnight', [[103.728, 1.382], [103.745, 1.3825], [103.7605, 1.3785], [103.766, 1.367], [103.7705, 1.352], [103.7752, 1.3435]]),
        go('jp-18th-division', 330, 'The 18th Division attacks along the Jurong Road in the same night', [[103.712, 1.347], [103.735, 1.351], [103.752, 1.3495], [103.768, 1.3435]]),
        hit('br-counter-attack-force', 220, 'The counter-attack towards Bukit Timah fails, 11 February', [[103.795, 1.334], [103.787, 1.3375], [103.7785, 1.3405]]),
      ],
      clashes: [{ at: [103.7455, 1.3838], size: 450 }, { at: [103.7455, 1.351], size: 450 }],
    },
    markers: {
      [`${id}-mutaguchi`]: mark([103.698, 1.36], 'user', 'Mutaguchi', '18th Division', 'japan'),
      [`${id}-matsui`]: mark([103.704, 1.398], 'user', 'Matsui', '5th Division, with tanks', 'japan'),
      [`${id}-paris`]: mark([103.737, 1.405], 'user', 'Paris', '12th Indian Brigade', 'britain'),
      [`${id}-jurong-line`]: mark([103.7192, 1.3725], 'shield', 'Jurong Line', null, 'britain'),
      [`${id}-bukit-panjang`]: mark([103.7625, 1.3785], 'map-pin', 'Bukit Panjang', null, 'britain'),
      [`${id}-bukit-timah`]: mark([103.776, 1.3415], 'map-pin', 'Bukit Timah', null, 'britain'),
    },
  });
}

// --- 3. the last perimeter, 12 to 15 February ---
{
  const id = 'singapore-the-last-perimeter';
  writePlan(page(`033-${id}`, 'The Last Perimeter', '12 – 15 February 1942', '1942-02-12', '1942-02-15'), {
    bbox: [103.751, 1.268, 103.914, 1.416],
    emblem: {
      water,
      units: [
        jp('jp-5th-division', [103.7815, 1.3345], 1800, 700, 120, N5),
        tanks('jp-tanks', [103.7975, 1.335], 1000, 550, 95, `Japanese tanks, with the ${N5}`),
        jp('jp-18th-division', [103.763, 1.317], 2000, 700, 145, N18),
        jp('jp-imperial-guards', [103.8135, 1.404], 2000, 700, 100, NG),
        br('my-1st-malaya-brigade', [103.7785, 1.292], 1300, 500, 285, `1st Malaya Brigade, on the Pasir Panjang ridge; ${SOUTH}`),
        br('in-44th-brigade', [103.793, 1.297], 1200, 500, 280, `44th Indian Brigade; ${SOUTH}`),
        br('au-22nd-brigade', [103.8045, 1.311], 1700, 500, 285, `22nd Australian Brigade, with the Australians at Tanglin; ${WEST}`),
        br('br-counter-attack-force', [103.8145, 1.3265], 1400, 500, 300, `Force of the counter-attack, three battalions, now in the 18th British Division; ${NORTH}`),
        br('br-18th-division', [103.845, 1.3465], 2600, 550, 345, `18th British Division; ${NORTH}`),
        br('in-11th-division', [103.87, 1.35], 2500, 550, 15, `11th Indian Division; ${NORTH}`),
        br('my-2nd-malaya-brigade', [103.888, 1.323], 2700, 550, 80, `2nd Malaya Brigade, from Kallang to Paya Lebar; ${SOUTH}`),
      ],
      arrows: [
        back('in-11th-division', 170, 'The 11th Indian Division draws back, night of 12 to 13 February', [[103.827, 1.402], [103.848, 1.386], [103.866, 1.358]]),
        back('br-18th-division', 170, 'The 18th British Division draws back from the north-east coast', [[103.905, 1.402], [103.878, 1.385], [103.847, 1.352]]),
        back('my-2nd-malaya-brigade', 170, 'The 2nd Malaya Brigade draws back, night of 12 to 13 February', [[103.914, 1.329], [103.904, 1.327], [103.892, 1.324]]),
        back('br-counter-attack-force', 150, 'The force of the counter-attack falls back to Adam Road, 12 February', [[103.7985, 1.326], [103.804, 1.3245], [103.81, 1.325]]),
        back('au-22nd-brigade', 150, 'The 22nd Australian Brigade draws back to Tanglin', [[103.777, 1.321], [103.787, 1.318], [103.8, 1.313]]),
        back('in-44th-brigade', 150, 'The 44th Indian Brigade draws back to the south-west of the perimeter', [[103.775, 1.304], [103.782, 1.302], [103.79, 1.298]]),
        go('jp-imperial-guards', 230, 'Two battalions of the Imperial Guards go south through the forest by the reservoirs', [[103.813, 1.397], [103.806, 1.377], [103.812, 1.358], [103.829, 1.3545]]),
        go('jp-5th-division', 260, 'The Japanese attack along the road from Bukit Timah, 12 February', [[103.785, 1.3315], [103.796, 1.329], [103.8095, 1.3285]]),
        go('jp-tanks', 200, 'Japanese tanks reach Mount Pleasant Road, 14 February', [[103.801, 1.336], [103.814, 1.337], [103.831, 1.3325]]),
        go('jp-18th-division', 260, 'The 18th Division attacks along the Pasir Panjang ridge and takes The Gap, 13 February', [[103.764, 1.31], [103.767, 1.302], [103.773, 1.2945]]),
        go('jp-18th-division', 200, 'The 18th Division pushes on to Alexandra, 14 February', [[103.783, 1.2888], [103.788, 1.2888], [103.7925, 1.2878]]),
        back('my-1st-malaya-brigade', 170, 'The 1st Malaya Brigade is driven back to Alexandra', [[103.7805, 1.2858], [103.785, 1.2808], [103.7912, 1.2792]]),
      ],
      clashes: [{ at: [103.7725, 1.294], size: 400 }],
    },
    markers: {
      [`${id}-mutaguchi`]: mark([103.754, 1.307], 'user', 'Mutaguchi', '18th Division', 'japan'),
      [`${id}-nishimura`]: mark([103.794, 1.409], 'user', 'Nishimura', 'Imperial Guards', 'japan'),
      [`${id}-ford-factory`]: mark([103.768, 1.353], 'file-signature', 'Ford factory', 'Surrender, 15 February', 'japan'),
      [`${id}-alexandra`]: mark([103.801, 1.2866], 'hospital', 'Alexandra', null, 'britain'),
      [`${id}-mount-pleasant`]: mark([103.834, 1.3315], 'map-pin', 'Mount Pleasant Road', null, 'japan'),
      [`${id}-singapore`]: mark([103.8517, 1.2867], 'users', 'Singapore', 'Nearly a million civilians', 'britain'),
    },
  });
}

console.log('singapore-1942: three phase pages written');
