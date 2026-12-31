// Writes the three phase pages of the second battle of the Nakdong bulge, 31 August to 5 September 1950: page.yaml,
// markers.yaml. Change them here and run it again from the repo root:
//   node content/korea-pusan-perimeter/.plans/second-nakdong-bulge-1950.mjs
//
// The plan is .plan/030-the-great-offensive/battles/second-nakdong-bulge-1950.yaml. Every unit stands where the plan
// puts it when its phase opens, under the plan's id, and the arrows give the moves of the phase. In the second phase
// the blocks stand in the morning of 2 September, with the northern troops in the town.
//
// Places, from OpenStreetMap and set against Appleman and the Marine Corps history:
// - Yeongsan at the town's office. The hill of the engineers is the one at the southern edge of the town, with the
//   road to Miryang round its western tip and along its southern foot.
// - Hill 209 is the peak of 210 m a mile north-east of the bridge of today at Bakjin.
// - The road to the river is today's: by Hwayong-ri, half a mile on to the bend, a thousand yards south, then west
//   through the cut between Hill 125 and Observation Hill, as the Marine Corps history has it.
// - Obong-ri ridge and Cloverleaf Hill stand where .plans/zones.mjs has them; Dugok lies between them.
// - The ferry of Gihang is put where the Nam meets the Nakdong and Agok beside it; that is inferred.
//
// Reconstructions, which no text speaks of:
// - which northern regiment crossed at Bakjin and which by Gihang, and which took Cloverleaf Hill and Obong-ri ridge;
// - the 9th Infantry behind the engineers in the night of 1 September;
// - the places of the two northern regiments on 3 September, and that the 2nd made the attack at dawn;
// - the places of C Company and of the northern 4th Division, and every block's width.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/030-the-great-offensive';
const GROUND = path.join(STORY, '.plan/030-the-great-offensive/battles/second-nakdong-bulge-1950-ground.geojson');
const US = 'usa', NK = 'north-korea';

const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

const water = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features
  .map(f => ({ path: f.geometry.coordinates, width: 280, id: 'nakdong', name: 'The Nakdong' }));
const road = width => [{ side: 'neutral', width, id: 'road', name: 'The road from the river by Yeongsan to Miryang', path: [
  [128.383, 35.44], [128.3884, 35.4354], [128.3985, 35.4271], [128.4107, 35.424], [128.4188, 35.4316], [128.4203, 35.4359],
  [128.4302, 35.4418], [128.4355, 35.4454], [128.4407, 35.4448], [128.4489, 35.4492], [128.4495, 35.4584], [128.4594, 35.4578],
  [128.4701, 35.4571], [128.4811, 35.4587], [128.4891, 35.4605], [128.4983, 35.4573], [128.5089, 35.4589], [128.5189, 35.4595],
  [128.5265, 35.4567], [128.5272, 35.4523], [128.5277, 35.4508], [128.5326, 35.4483], [128.5372, 35.4456], [128.5493, 35.4447],
  [128.5577, 35.4436]] }];

const SOURCES = {
  a23: 'R. E. Appleman, South to the Naktong, North to the Yalu, US Army official history, ch. 23',
  a24: 'R. E. Appleman, South to the Naktong, North to the Yalu, US Army official history, ch. 24',
  marines: 'L. Montross and N. A. Canzona, U.S. Marine Operations in Korea, vol. 1, The Pusan Perimeter',
  chapin: 'J. C. Chapin, Fire Brigade: U.S. Marines in the Pusan Perimeter',
  jang: 'Jang Seong-jin, on the northern river crossings in the battle of Yeongsan, Gunsa 78 (2011), in Korean',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-pusan-perimeter/.plans/second-nakdong-bulge-1950.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`),
    'map_sources:', '  - text: "River, road and places: © OpenStreetMap contributors, ODbL"',
    '    url: https://www.openstreetmap.org/copyright', '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

const YEONGSAN = [128.5279, 35.4536];

// --- 1. across the river: the evening of 31 August, with the moves of the night and of 1 September ---
const P1 = 'yeongsan-across-the-river';
writePlan(page(`070-${P1}`, 'Across the River in the Night', '31 August – 1 September 1950', '{ from: 1950-08-31, to: 1950-09-01 }', ['a23', 'a24', 'jang']), {
  bbox: [128.335, 35.38, 128.54, 35.48],
  emblem: {
    water, works: road(70),
    units: [
      unit(US, 'infantry', [128.4355, 35.4055], 800, 420, 250, 'agok-post', 'American infantry and tanks of the 9th Infantry, at the ferry of Gihang'),
      unit(US, 'infantry', [128.433, 35.4172], 800, 420, 230, 'c-company', 'C Company, 9th Infantry: overrun in the night'),
      unit(US, 'infantry', [128.3933, 35.4508], 800, 420, 250, 'b-company', 'B Company, 9th Infantry, on Hill 209: driven off after 02:00'),
      unit(US, 'infantry', [128.488, 35.4565], 800, 420, 270, 'e-company', 'E Company, the only reserve of the 9th Infantry'),
      unit(NK, 'infantry', [128.364, 35.44], 1300, 500, 85, 'first-regiment', '1st Regiment, northern 9th Division, under Pak Kyo-sam'),
      unit(NK, 'infantry', [128.419, 35.4], 1300, 500, 80, 'second-regiment', '2nd Regiment, northern 9th Division, under Pak Kyo-sam'),
      unit(NK, 'infantry', [128.349, 35.449], 1100, 450, 95, 'northern-fourth-division', 'Northern 4th Division, worn down, about 5,500 men'),
    ],
    arrows: [
      arrow(NK, [[128.353, 35.451], [128.366, 35.4545], [128.383, 35.4585], [128.399, 35.4625]], 150, 'northern-fourth-division', 'The northern 4th Division comes over the river behind the 9th'),
      arrow(NK, [[128.369, 35.4405], [128.385, 35.4425], [128.41, 35.4485], [128.434, 35.4565], [128.468, 35.4655], [128.504, 35.4655]], 220, 'first-regiment', 'The 1st Regiment crosses, and is on the hills west of Yeongsan in the afternoon of 1 September'),
      arrow(NK, [[128.424, 35.4015], [128.4345, 35.4122], [128.4475, 35.4235], [128.4475, 35.4365], [128.471, 35.446], [128.505, 35.449]], 220, 'second-regiment', 'The 2nd Regiment crosses, and is on the hills west of Yeongsan in the afternoon of 1 September'),
      arrow(US, [[128.4375, 35.416], [128.4475, 35.4085], [128.453, 35.396]], 110, 'c-company', 'Most of C Company escapes to the south', 'dashed'),
      arrow(US, [[128.483, 35.4568], [128.47, 35.4572], [128.4585, 35.458]], 140, 'e-company', 'E Company is sent to block the pass, and is stopped on the road'),
    ],
    clashes: [{ at: [128.3885, 35.4475], size: 420 }, { at: [128.4275, 35.4145], size: 420 }, { at: [128.4325, 35.3985], size: 420 }, { at: [128.4545, 35.4582], size: 420 }],
  },
  markers: {
    [`${P1}-pak`]: mark([128.3565, 35.4285], 'Pak Kyo-sam', 'Commands the northern 9th Division', NK),
    [`${P1}-bakjin`]: mark([128.3795, 35.4385], 'Bakjin', 'Ferry', NK, 'map-pin'),
    [`${P1}-agok`]: mark([128.4415, 35.3955], 'Agok', 'Village by the ferry of Gihang', US, 'map-pin'),
    [`${P1}-cloverleaf-hill`]: mark([128.438, 35.46], 'Cloverleaf Hill', 'Lost before dawn', NK, 'mountain'),
    [`${P1}-obong-ri-ridge`]: mark([128.441, 35.438], 'Obong-ri ridge', 'Lost before dawn', NK, 'mountain'),
    [`${P1}-yeongsan`]: mark(YEONGSAN, 'Yeongsan', 'On the road to Miryang', US, 'map-pin'),
  },
});

// --- 2. the fight for the town: the morning of 2 September, with the moves of the night and of the afternoon ---
const P2 = 'yeongsan-the-fight-for-the-town';
writePlan(page(`080-${P2}`, 'The Fight for Yeongsan', '2 September 1950', '1950-09-02', ['a24', 'marines']), {
  bbox: [128.494, 35.434, 128.566, 35.471],
  emblem: {
    water, works: road(35),
    units: [
      unit(US, 'infantry', [128.5355, 35.4512], 520, 260, 325, 'engineers', 'American engineers of the 2nd Engineer Battalion, fighting as infantry on the hill'),
      unit(US, 'armour', [128.5215, 35.4475], 380, 240, 10, 'american-tanks', 'American tanks at the edge of the town'),
      unit(US, 'infantry', [128.5435, 35.4478], 560, 280, 290, 'ninth-infantry', '9th Infantry under John Hill, with its 2nd Battalion in front'),
      unit(US, 'infantry', [128.5555, 35.4458], 560, 280, 280, 'marines-second-battalion', '2nd Battalion, 5th Marines, under Raymond Murray, covering the road'),
      unit(NK, 'infantry', [128.505, 35.4655], 800, 300, 110, 'first-regiment', '1st Regiment, northern 9th Division, under Pak Kyo-sam'),
      unit(NK, 'infantry', [128.503, 35.4495], 800, 300, 85, 'second-regiment', '2nd Regiment, northern 9th Division, under Pak Kyo-sam'),
      unit(NK, 'infantry', [128.523, 35.4562], 480, 260, 140, 'town-battalion', 'Northern infantry in Yeongsan, about a battalion'),
      unit(NK, 'armour', [128.5297, 35.458], 340, 240, 165, 'northern-tanks', 'Four northern tanks in Yeongsan'),
    ],
    arrows: [
      arrow(NK, [[128.5065, 35.446], [128.511, 35.4437], [128.516, 35.446], [128.5175, 35.4505], [128.5205, 35.4545]], 90, 'town-battalion', 'Northern troops enter the town from the south in the night'),
      arrow(NK, [[128.5205, 35.4582], [128.516, 35.4615], [128.51, 35.462]], 70, 'town-battalion', 'The northern troops are driven into the hills by evening', 'dashed'),
      arrow(US, [[128.54, 35.4468], [128.5345, 35.447], [128.529, 35.4495], [128.5245, 35.4522], [128.5175, 35.4545], [128.512, 35.4565]], 90, 'ninth-infantry', 'The 9th Infantry and tanks win the town back at 15:00 and go on to the first low hills'),
      arrow(US, [[128.565, 35.4432], [128.562, 35.4442], [128.5592, 35.4452]], 80, 'marines-second-battalion', 'The Marines come up the road'),
    ],
    clashes: [{ at: [128.532, 35.4545], size: 150 }],
  },
  markers: {
    [`${P2}-yeongsan`]: mark(YEONGSAN, 'Yeongsan', 'Retaken at 15:00', US, 'map-pin'),
    [`${P2}-hill`]: mark([128.5435, 35.4415], 'John Hill', 'Gathers the 9th Infantry', US),
    [`${P2}-murray`]: mark([128.5555, 35.4385], 'Raymond Murray', 'Commands the 5th Marines', US),
    [`${P2}-pak`]: mark([128.503, 35.4425], 'Pak Kyo-sam', 'Commands the northern 9th Division', NK),
  },
});

// --- 3. the Marines attack west: dawn on 3 September, with the moves of three days ---
const P3 = 'yeongsan-the-marines-attack';
writePlan(page(`090-${P3}`, 'The Marines Attack West', '3 – 5 September 1950', '{ from: 1950-09-03, to: 1950-09-05 }', ['a24', 'marines', 'chapin']), {
  bbox: [128.426, 35.428, 128.535, 35.482],
  emblem: {
    water, works: road(45),
    units: [
      unit(US, 'infantry', [128.5085, 35.466], 600, 300, 270, 'ninth-infantry', '9th Infantry under John Hill, on the right of the Marines'),
      unit(US, 'infantry', [128.51, 35.4535], 500, 280, 265, 'engineers', 'American engineers, on the ridge west of the town'),
      unit(US, 'infantry', [128.5195, 35.459], 600, 300, 275, 'marines-second-battalion', '2nd Battalion, 5th Marines, under Raymond Murray, coming through the town'),
      unit(US, 'infantry', [128.5205, 35.4445], 600, 300, 280, 'marines-first-battalion', '1st Battalion, 5th Marines, under Raymond Murray, south of the town'),
      unit(NK, 'infantry', [128.4955, 35.4665], 700, 300, 95, 'first-regiment', '1st Regiment, northern 9th Division, under Pak Kyo-sam'),
      unit(NK, 'infantry', [128.4965, 35.453], 700, 300, 85, 'second-regiment', '2nd Regiment, northern 9th Division, under Pak Kyo-sam'),
      unit(NK, 'infantry', [128.4395, 35.4405], 900, 300, 65, 'northern-fourth-division', 'Part of the northern 4th Division, about 5,500 men in all, on Obong-ri ridge'),
      unit(NK, 'infantry', [128.4335, 35.4635], 700, 300, 95, 'northern-fourth-division', 'Part of the northern 4th Division, about 5,500 men in all, on Cloverleaf Hill'),
      unit(NK, 'armour', [128.4425, 35.4478], 350, 260, 60, 'northern-tanks', 'Two northern tanks at Dugok, 5 September'),
    ],
    arrows: [
      arrow(NK, [[128.4995, 35.4532], [128.5025, 35.4533], [128.5055, 35.4534]], 110, 'second-regiment', 'The northern 9th Division strikes first, at dawn on 3 September'),
      arrow(US, [[128.504, 35.4695], [128.488, 35.4725], [128.46, 35.4675], [128.4455, 35.463]], 110, 'ninth-infantry', 'The 9th Infantry nears Cloverleaf Hill by 5 September'),
      arrow(US, [[128.5155, 35.4598], [128.503, 35.4605], [128.489, 35.4625]], 110, 'marines-second-battalion', 'The 2nd Battalion attacks north of the road on 3 September'),
      arrow(US, [[128.5165, 35.4448], [128.503, 35.4455], [128.49, 35.4475], [128.47, 35.4525], [128.4515, 35.4495]], 110, 'marines-first-battalion', 'The 1st Battalion attacks south of the road, and takes the hills at the pass on 5 September'),
      arrow(US, [[128.5105, 35.4498], [128.5135, 35.4508], [128.517, 35.4522]], 80, 'ninth-infantry', 'American troops are driven off the ridge at dawn', 'dashed'),
      arrow(NK, [[128.444, 35.4488], [128.4455, 35.4505], [128.447, 35.4525]], 80, 'northern-tanks', 'Northern infantry and two tanks attack from Dugok on 5 September'),
    ],
    clashes: [{ at: [128.4483, 35.4535], size: 220 }],
  },
  markers: {
    [`${P3}-yeongsan`]: mark(YEONGSAN, 'Yeongsan', 'American', US, 'map-pin'),
    [`${P3}-murray`]: mark([128.5215, 35.4365], 'Raymond Murray', 'Commands the 5th Marines', US),
    [`${P3}-hill`]: mark([128.5085, 35.479], 'John Hill', 'Commands the 9th Infantry', US),
    [`${P3}-pak`]: mark([128.485, 35.4395], 'Pak Kyo-sam', 'Commands the northern 9th Division', NK),
    [`${P3}-cloverleaf-hill`]: mark([128.4395, 35.4595], 'Cloverleaf Hill', 'Stays northern', NK, 'mountain'),
    [`${P3}-obong-ri-ridge`]: mark([128.4455, 35.432], 'Obong-ri ridge', 'Stays northern', NK, 'mountain'),
  },
});
