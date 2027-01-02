// Writes the three phase pages of the landing at Inchon, 15 and 16 September 1950: page.yaml and markers.yaml of 040,
// 050 and 060 in section 010. Change them here and run it again from the repo root:
//   node content/korea-inchon-to-the-yalu/.plans/inchon-1950.mjs
//
// The plan is .plan/010-landing-at-inchon/battles/inchon-1950.yaml. Its ground is a reconstruction, and so is every
// position here: the claims give directions, distances and sizes, and no coordinates.
//
// The harbour of 1950. The map's coast is today's, filled out over the harbour, so the plan lays the sea over it up to a
// shore of 1950: Red Beach just north of the causeway, Blue Beach nearly three miles south-east of it (010.49), both on
// the edges that rough-zones.yaml gives red-beach-evening and blue-beach-evening. Wolmi-do is a round hill of some 1,000
// yards with a spit to the north; a causeway of some 800 m runs north-east from the base of the spit to the city, and
// one as long south to Sowolmi-do (010.29). The ground file holds basins of today's port alone, so it gives no shore:
// its inner basin shows where the water between the island and the city lay. The sea is two sheets of water: the whole
// of it at high water, and over it the channel that is left at low water. Where the channel's edge ran is not known.
//
// The hills, from the same directions: Cemetery Hill behind the left of Red Beach, Observatory Hill in the middle of the
// city, Hill 117 by the Seoul road under 3,000 yards inland from Blue Beach and under two miles from Kansong-ni, the
// west end of Hill 233 and Hill 94 south of the beach. The road bends north for about a mile beyond Kansong-ni and
// goes on to Ascom City (Montross and Canzona, ch. VII); Ascom City is where pages010.mjs has it.
//
// Each block stands where the unit is at the end of the phase, and the arrows are the moves. The widths are unknown:
// each is picked to read on the map. Reconstructions by the plan, which no text tells: the guns on Wolmi-do, the 3rd
// Battalion of the 5th Marines and the tanks over the causeway on the 15th, the 1st Battalion of the 1st Marines
// landing last, and on the 16th the 1st and 3rd Battalions of both regiments. The plan gives the 22nd
// Regiment no place, and the check of the task asks for its block: it stands in a broken outline at the edge of the frame,
// on the road it goes back by, and its name says that its place is not known.
import fs from 'node:fs';
import path from 'node:path';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = 'content/korea-inchon-to-the-yalu';
const SECTION = 'pages/010-landing-at-inchon';
const writePlan = planWriter(STORY);
const q = s => JSON.stringify(s);
const US = 'usa', S = 'south-korea', N = 'north-korea';

const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, points, width, id, name, style) => ({ side, path: points, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, ...(color ? { color } : {}), label, ...(note ? { note } : {}) });
// shared points would come out as YAML anchors, so each page gets its own copy
const copy = x => JSON.parse(JSON.stringify(x));

// --- the ground, the same on every phase ---
const CITY_END = [126.6122, 37.4795], ISLAND_END = [126.6034, 37.4780];      // the causeway to the city
const SOUTH_TIP = [126.5985, 37.4699], ISLET_END = [126.6024, 37.4633];      // the causeway to Sowolmi-do
const SPIT = [[126.6022, 37.4795], [126.6018, 37.4812], [126.6008, 37.4818], [126.5998, 37.4806], [126.5994, 37.4790]];
const WEST = [[126.5978, 37.4778], [126.5957, 37.4762], [126.5948, 37.4742], [126.5958, 37.4722], [126.5970, 37.4706]];
const ISLET = [[126.6016, 37.4621], [126.6024, 37.4611], [126.6038, 37.4611], [126.6045, 37.4620], [126.6038, 37.4630]];
const EAST = [[126.6000, 37.4695], [126.6018, 37.4698], [126.6036, 37.4712], [126.6041, 37.4735], [126.6040, 37.4760]];
const SHORE_N = [[126.601, 37.580], [126.604, 37.549], [126.601, 37.526], [126.601, 37.507], [126.608, 37.497], [126.626, 37.499],
  [126.629, 37.507], [126.644, 37.504], [126.640, 37.495], [126.633, 37.492], [126.621, 37.4886], [126.6142, 37.4855], [126.6130, 37.4825]];
const SHORE_S = [[126.6125, 37.4765], [126.6150, 37.4735], [126.6190, 37.4702], [126.6240, 37.4668], [126.6280, 37.4620],
  [126.6315, 37.4560], [126.6318, 37.4385], [126.6345, 37.4325], [126.6370, 37.4272], [126.6430, 37.4250], [126.6440, 37.4200],
  [126.640, 37.414], [126.626, 37.397], [126.615, 37.379], [126.640, 37.364], [126.665, 37.389], [126.716, 37.384], [126.719, 37.377],
  [126.705, 37.367], [126.687, 37.343]];
const OFFSHORE = [[126.545, 37.343], [126.545, 37.477], [126.565, 37.480], [126.568, 37.484], [126.579, 37.489],
  [126.583, 37.490], [126.579, 37.495], [126.575, 37.502], [126.568, 37.511], [126.560, 37.580]];
const land = [{ area: [...SHORE_N, CITY_END, ...SHORE_S, ...OFFSHORE] }];
const water = [
  { area: [...SHORE_N, CITY_END, ISLAND_END, ...SPIT, ...WEST, SOUTH_TIP, ISLET_END, ...ISLET, ISLET_END, SOUTH_TIP, ...EAST, ISLAND_END, CITY_END, ...SHORE_S, ...OFFSHORE],
    id: 'tide-flats', name: 'The harbour at high water; at low water the flats near the shore are bare mud' },
  { area: [[126.594, 37.580], [126.592, 37.505], [126.5930, 37.4880], [126.5915, 37.4740], [126.5930, 37.4650], [126.6000, 37.4570], [126.6110, 37.4470],
    [126.6180, 37.4350], [126.6200, 37.4200], [126.6100, 37.3970], [126.5980, 37.3800], [126.6050, 37.3430], ...OFFSHORE],
    id: 'channel', name: 'The channel, where the water stays when the tide is out' },
];
const causeways = [
  { side: 'neutral', path: [CITY_END, ISLAND_END], width: 34, id: 'causeway', name: 'The causeway from the city to Wolmi-do' },
  { side: 'neutral', path: [SOUTH_TIP, ISLET_END], width: 28, id: 'south-causeway', name: 'The causeway to Sowolmi-do' },
];
const seaWalls = [
  { side: 'neutral', path: [CITY_END, [126.6130, 37.4825], [126.6142, 37.4855]], width: 45, id: 'red-beach-wall', name: 'The sea wall at Red Beach' },
  { side: 'neutral', path: [[126.6316, 37.4490], [126.6318, 37.4400]], width: 45, id: 'blue-beach-wall', name: 'The sea wall at Blue Beach' },
];
const road = width => ({ side: 'neutral', path: [[126.6270, 37.4740], [126.6380, 37.4690], [126.6500, 37.4655], [126.6620, 37.4636], [126.6800, 37.4640],
  [126.6935, 37.4650], [126.7010, 37.4668], [126.7045, 37.4715], [126.7075, 37.4790], [126.7150, 37.4850], [126.7244, 37.4897], [126.7450, 37.4890]],
  width, id: 'seoul-road', name: 'The road from Inchon to Seoul' });

const HILL = { h117: [126.6640, 37.4605] };
const KANSONG = [126.6935, 37.4650], ASCOM = [126.7244, 37.4905];

// --- the page keys the generator owns besides the plan. No zones: a close view of a battle shows none ---
const SOURCES = {
  appleman: 'Roy E. Appleman, South to the Naktong, North to the Yalu, ch. XXV',
  montross: 'Lynn Montross and Nicholas A. Canzona, The Inchon-Seoul Operation',
  simmons: 'Edwin H. Simmons, Over the Seawall: U.S. Marines at Inchon',
  kim: 'Kim Dae-seong, on the landing at Inchon, Gunsa 106 (2018), in Korean',
  north: 'History of the Just Fatherland Liberation War of the Korean People',
};
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    `# Written by ${STORY}/.plans/inchon-1950.mjs. Change it there and run it again.`,
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the island: the morning tide, 06:33 to about noon ---
writePlan(page('040-inchon-the-island', 'Inchon: The Island', '15 September 1950', '1950-09-15', ['appleman', 'montross', 'simmons']), copy({
  bbox: [126.5905, 37.4598, 126.6195, 37.4850],
  emblem: {
    land, water, works: causeways,
    units: [
      unit(US, 'infantry', [126.6000, 37.4796], 170, 85, 90, 'bn-3-5th', '3rd Battalion of the American 5th Marines under Robert Taplett, ashore at Green Beach'),
      unit(US, 'armour', [126.6006, 37.4774], 150, 85, 180, 'marine-tanks', 'Nine or ten American tanks, ashore at 06:46'),
      unit(US, 'infantry', [126.5990, 37.4752], 200, 90, 180, 'g-company', 'G Company of the American 3rd Battalion under Robert Taplett, on Radio Hill'),
      unit(US, 'infantry', [126.6030, 37.4768], 170, 85, 90, 'h-company', 'H Company of the American 3rd Battalion under Robert Taplett, closing the end of the causeway'),
      // the grenades came on the northern arm, before the company closed on the causeway (Montross and Canzona, ch. V)
      unit(US, 'infantry', [126.6014, 37.4800], 180, 85, 90, 'i-company', 'I Company of the American 3rd Battalion under Robert Taplett, up from the reserve, on the shore that faces the city'),
      unit(N, 'infantry', [126.6005, 37.4716], 260, 95, 0, 'island-garrison', 'North Korean garrison of Wolmi-do, about 400 men with the gunners'),
      unit(N, 'artillery', [126.5964, 37.4738], 150, 85, 290, 'island-guns', 'North Korean coast guns, silent since the 14th'),
      unit(N, 'infantry', [126.6031, 37.4620], 140, 80, 340, 'islet-platoon', 'About a platoon of North Koreans on Sowolmi-do'),
      unit(N, 'infantry', [126.6178, 37.4765], 420, 110, 270, 'city-garrison', 'The North Korean garrison in the city: the rest of about 2,000 men, or about 3,000'),
    ],
    arrows: [
      arrow(US, [[126.5912, 37.4838], [126.5950, 37.4824], [126.5994, 37.4803]], 55, 'bn-3-5th', 'The battalion lands at Green Beach at 06:33'),
      arrow(US, [[126.5910, 37.4806], [126.5948, 37.4793], [126.5993, 37.4778]], 45, 'marine-tanks', 'Landing ships bring the tanks in behind the first companies'),
      arrow(US, [[126.5990, 37.4745], [126.5982, 37.4705], [126.5998, 37.4668], [126.6023, 37.4631]], 40, 'g-company', 'A squad of G Company and tanks go over to Sowolmi-do, which they reach at 10:48'),
    ],
    clashes: [{ at: [126.6026, 37.4800], size: 110 }, { at: [126.6025, 37.4630], size: 100 }],
  },
  markers: {
    'inchon-the-island-taplett': mark([126.6064, 37.4827], 'Taplett', '3rd Battalion, 5th Marines', US),
    'inchon-the-island-green-beach': mark([126.5978, 37.4795], 'Green Beach', '', US, 'anchor'),
    // no marker on Radio Hill: on a phone it covers the end of the garrison's block
    'inchon-the-island-sowolmi-do': mark([126.6031, 37.4610], 'Sowolmi-do', 'Taken by 11:15', US, 'map-pin'),
    'inchon-the-island-causeway': mark([126.6078, 37.47875], 'the causeway', 'Closed by H Company', US, 'link'),
  },
}));

// --- 2. the sea walls: the evening tide, 17:30 to midnight ---
writePlan(page('050-inchon-the-sea-walls', 'Inchon: The Sea Walls', '15 September 1950', '1950-09-15', ['appleman', 'montross', 'simmons']), copy({
  bbox: [126.6025, 37.4290, 126.6685, 37.4895],
  emblem: {
    land, water, works: [...causeways, ...seaWalls, road(45)],
    units: [
      unit(US, 'infantry', [126.6212, 37.4800], 360, 175, 120, 'bn-1-5th', '1st Battalion of the American 5th Marines under Raymond Murray, on the north of Observatory Hill'),
      unit(US, 'infantry', [126.6219, 37.4721], 360, 175, 90, 'bn-2-5th', '2nd Battalion of the American 5th Marines under Raymond Murray, on the south of Observatory Hill'),
      unit(US, 'infantry', [126.6156, 37.4758], 300, 175, 90, 'bn-3-5th', '3rd Battalion of the American 5th Marines under Robert Taplett, over from Wolmi-do'),
      unit(US, 'armour', [126.6181, 37.4754], 260, 175, 90, 'marine-tanks', 'American tanks, over from Wolmi-do'),
      unit(US, 'ships', [126.6090, 37.4843], 560, 320, 90, 'supply-ships', 'Eight American supply ships, run in to Red Beach about 18:30', { count: 8, rows: 2 }),
      unit(N, 'infantry', [126.6160, 37.4851], 240, 175, 300, 'wall-trenches', 'North Koreans in trenches and a bunker behind the sea wall'),
      unit(N, 'artillery', [126.6210, 37.4866], 260, 175, 240, 'mortar-company', 'North Korean mortar company on Cemetery Hill, which gives up'),
      unit(N, 'infantry', [126.6262, 37.4778], 280, 175, 270, 'observatory-guns', 'North Koreans with machine guns, driven off Observatory Hill'),
      unit(US, 'infantry', [126.6592, 37.4582], 460, 200, 40, 'bn-2-1st', '2nd Battalion of the American 1st Marines under Lewis Puller, on Hill 117 by about 22:00'),
      unit(US, 'infantry', [126.6525, 37.4388], 460, 200, 135, 'bn-3-1st', '3rd Battalion of the American 1st Marines under Lewis Puller, on the west end of Hill 233'),
      unit(US, 'infantry', [126.6400, 37.4470], 400, 190, 90, 'bn-1-1st', '1st Battalion of the American 1st Marines under Lewis Puller, ashore behind the other two'),
    ],
    arrows: [
      arrow(US, [[126.6020, 37.4872], [126.6080, 37.4868], [126.6140, 37.4842], [126.6184, 37.4817]], 75, 'bn-1-5th', 'The 1st Battalion climbs the sea wall on the left at 17:33'),
      arrow(US, [[126.6030, 37.4829], [126.6090, 37.4814], [126.6168, 37.4797], [126.6207, 37.4757]], 75, 'bn-2-5th', 'The 2nd Battalion lands on the right'),
      arrow(US, [[126.6030, 37.4768], [126.6080, 37.47875], [126.6130, 37.4788]], 60, 'bn-3-5th', 'Tanks come over the causeway at dusk, and the 3rd Battalion at 20:00'),
      arrow(US, [[126.6130, 37.4490], [126.6300, 37.4478], [126.6430, 37.4510], [126.6560, 37.4570]], 90, 'bn-2-1st', 'The 2nd Battalion goes inland from Blue Beach in the dark'),
      arrow(US, [[126.6140, 37.4415], [126.6300, 37.4412], [126.6420, 37.4405], [126.6495, 37.4393]], 90, 'bn-3-1st', 'The 3rd Battalion lands and turns south for the hills'),
      arrow(US, [[126.6430, 37.4395], [126.6408, 37.4350], [126.6398, 37.4310]], 60, 'bn-3-1st', 'A part of the 3rd Battalion takes Hill 94'),
      arrow(US, [[126.6130, 37.4452], [126.6250, 37.4447], [126.6370, 37.4465]], 65, 'bn-1-1st', 'The 1st Battalion lands last'),
    ],
    clashes: [{ at: [126.6145, 37.4860], size: 170 }, { at: [126.6242, 37.4778], size: 190 }],
  },
  markers: {
    // no marker on Red Beach, Cemetery Hill, Observatory Hill or Hill 117: on a phone they cover the blocks that stand there
    'inchon-the-sea-walls-murray': mark([126.6090, 37.4728], 'Murray', '5th Marines, at Red Beach', US),
    'inchon-the-sea-walls-blue-beach': mark([126.6318, 37.4430], 'Blue Beach', 'The 1st Marines land about 17:30', US, 'anchor'),
    'inchon-the-sea-walls-puller': mark([126.6462, 37.4478], 'Puller', '1st Marines', US),
  },
}));

// --- 3. the beachhead: 16 September, from the night to the evening ---
writePlan(page('060-inchon-the-beachhead', 'Inchon: The Beachhead', '16 September 1950', '1950-09-16', ['appleman', 'montross', 'simmons', 'kim', 'north']), copy({
  bbox: [126.608, 37.422, 126.737, 37.505],
  emblem: {
    land, water, works: [...causeways, road(70)],
    units: [
      unit(S, 'infantry', [126.6235, 37.4812], 700, 290, 90, 'korean-marines', 'South Korean marines, 2,786 men, searching the city'),
      unit(US, 'infantry', [126.6995, 37.4815], 700, 290, 50, 'bn-2-5th', '2nd Battalion of the American 5th Marines under Raymond Murray, just short of Ascom City by evening'),
      unit(US, 'infantry', [126.6800, 37.4705], 700, 290, 90, 'bn-1-5th', '1st Battalion of the American 5th Marines under Raymond Murray, behind the 2nd'),
      unit(US, 'infantry', [126.6830, 37.4910], 700, 290, 0, 'bn-3-5th', '3rd Battalion of the American 5th Marines under Robert Taplett, on the hills north of the road'),
      unit(US, 'armour', [126.6955, 37.4722], 400, 250, 80, 'marine-tanks', 'American tanks, which destroy three T-34s'),
      unit(N, 'armour', [126.7028, 37.4722], 400, 250, 205, 'road-tanks', 'Six North Korean T-34 tanks, struck from the air and then destroyed on the road'),
      unit(US, 'infantry', [126.7110, 37.4640], 700, 290, 75, 'bn-2-1st', '2nd Battalion of the American 1st Marines under Lewis Puller, on the line south of the road by evening'),
      unit(N, 'irregular', [126.7325, 37.4905], 480, 260, 90, 'regiment-22', 'Units of the North Korean 22nd Regiment, by one account on their way back to Seoul; where they are is not known'),
      unit(US, 'infantry', [126.7150, 37.4434], 700, 290, 90, 'bn-1-1st', '1st Battalion of the American 1st Marines under Lewis Puller, south of the 2nd'),
      unit(US, 'infantry', [126.6960, 37.4450], 700, 290, 90, 'bn-3-1st', '3rd Battalion of the American 1st Marines under Lewis Puller, in reserve'),
    ],
    arrows: [
      arrow(N, [[126.6270, 37.4800], [126.6420, 37.4755], [126.6600, 37.4745], [126.6740, 37.4760]], 130, 'city-garrison', 'The North Korean garrison leaves Inchon in the night', 'dashed'),
      arrow(N, [[126.7150, 37.4870], [126.7220, 37.4935], [126.7300, 37.4920]], 110, 'regiment-22', 'Units of the North Korean 22nd Regiment go back towards Seoul, by one account', 'dashed'),
      arrow(US, [[126.6275, 37.4722], [126.6440, 37.4655], [126.6620, 37.4645], [126.6740, 37.4655]], 150, 'bn-2-5th', 'The 5th Marines march through the city and meet the 1st Marines by Hill 117'),
      arrow(US, [[126.6770, 37.4735], [126.6775, 37.4800], [126.6815, 37.4875]], 120, 'bn-3-5th', 'The 3rd Battalion turns north in the afternoon'),
      arrow(N, [[126.7150, 37.4828], [126.7085, 37.4785], [126.7045, 37.4743]], 100, 'road-tanks', 'The North Korean tanks come down the Seoul road in the morning'),
      arrow(US, [[126.6690, 37.4590], [126.6850, 37.4605], [126.7060, 37.4633]], 150, 'bn-2-1st', 'The 1st Marines go forward along the road'),
    ],
    clashes: [{ at: [126.6998, 37.4712], size: 300 }],
  },
  markers: {
    'inchon-the-beachhead-inchon': mark([126.6180, 37.4740], 'Inchon', 'Searched by South Korean marines', S, 'landmark'),
    'inchon-the-beachhead-hill-117': mark(HILL.h117, 'Hill 117', 'The two regiments meet here', US, 'mountain'),
    'inchon-the-beachhead-kansong-ni': mark(KANSONG, 'Kansong-ni', '', N, 'flame'),
    'inchon-the-beachhead-ascom-city': mark(ASCOM, 'Ascom City', 'Ahead of the marines at evening', N, 'map-pin'),
    'inchon-the-beachhead-murray': mark([126.6960, 37.4965], 'Murray', '5th Marines', US),
    'inchon-the-beachhead-puller': mark([126.7055, 37.4540], 'Puller', '1st Marines', US),
  },
}));
