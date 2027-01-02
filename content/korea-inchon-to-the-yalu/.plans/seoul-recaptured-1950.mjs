// Writes the three phase pages of the street fighting in Seoul, 25 to 28 September 1950: page.yaml and markers.yaml.
// Change them here and run it again, from the repo root:
//   node content/korea-inchon-to-the-yalu/.plans/seoul-recaptured-1950.mjs
//
// The plan is .plan/030-seoul-and-the-parallel/battles/seoul-recaptured-1950.yaml; the title, the days and the opening
// day of each page come from pages.yaml. Places are written as [lon, lat].
//
// The streets are OpenStreetMap's main roads of today on the lines the sources name (read on 1 January 2027), thinned.
// So are the tops of Hill 296, Hill 338 and the hill of 134 metres by the Uijeongbu road, which stands for Hill 133.
// The station, the prison and Government House stand where pages030.mjs has them. No source read gives coordinates
// for the rest, and these are reconstructions:
//   Hill 97, Hill 82  the high ground east of the boulevard, some 2,000 yards in from the railway crossing
//   Hill 105 North    where pages020.mjs has it; Hills 88 and 72 on the way to it from the west
//   the spur          from Hill 296 south-east to the boulevard, its tip some 100 yards west of the place the
//                     2nd Battalion of the 1st Marines reached on the 26th
//   the road cut      on the Kaesong road between Hills 296 and 338, 1,000 yards back from the prison
//   Hill 132          beside Hill 133, on the other side of the road
//   Hill 224          a mile north of them, west of the road
//   the barricades    the one at Gwanghwamun is sourced; the eight before it stand 264 yards apart along the boulevard,
//                     the first of them that far ahead of the marines' roadblock of the night
//   the 18th Division in the north-east of the city, as on the battle's own page
// The place of each North Korean block but that at Gwanghwamun is inferred from where the fighting is told. The widths
// of all units are unknown and chosen to read on the map; no text gives them.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const SECTION = 'pages/030-seoul-and-the-parallel';
const writePlan = planWriter(STORY);
const planPages = yaml.load(fs.readFileSync(path.join(STORY, '.plan/030-seoul-and-the-parallel/pages.yaml'), 'utf8'),
  { schema: yaml.JSON_SCHEMA });

const A = 'usa', S = 'south-korea', N = 'north-korea';
const unit = (side, at, width, depth, facing, id, name, type = 'infantry') => ({ side, type, at, width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, icon, color, label, note) => ({ lnglat, icon, ...(color ? { color } : {}), label, ...(note ? { note } : {}) });
const clash = (at, size) => ({ at, size });

const HILL_296 = [126.9462, 37.5769], STATION = [126.971, 37.555];
const PRISON = [126.956, 37.574];

// --- the streets, the same on every phase ---
const street = (pts, id, name, width) => ({ side: 'neutral', path: pts, width, id, name });
const streets = width => [
  street([[126.941, 37.5362], [126.9454, 37.5393], [126.9491, 37.5419], [126.951, 37.544], [126.9535, 37.547], [126.9553, 37.5509],
    [126.9574, 37.5546], [126.9597, 37.5576], [126.963, 37.5605], [126.9655, 37.5641], [126.9679, 37.5671], [126.9701, 37.5691],
    [126.9721, 37.57], [126.9772, 37.5703]], 'mapo-boulevard', 'Mapo Boulevard, the street with the streetcar line', width),
  street([[126.9772, 37.5703], [126.9857, 37.5703], [126.9938, 37.5706], [127.0021, 37.571], [127.0022, 37.5786], [127.0014, 37.585],
    [127.0061, 37.5884], [127.0123, 37.5913], [127.0173, 37.593], [127.0217, 37.5974], [127.0223, 37.6024], [127.0278, 37.6063],
    [127.0303, 37.6088], [127.0298, 37.6165], [127.0265, 37.6253]], 'uijeongbu-road', 'The way out to Uijeongbu', width),
  street([[126.9666, 37.5658], [126.9597, 37.5728], [126.9524, 37.58], [126.9493, 37.5839], [126.9453, 37.5878], [126.9413, 37.5921],
    [126.9397, 37.5958], [126.935, 37.6039]], 'kaesong-road', 'The road from Kaesong', width),
  street([[126.9772, 37.5703], [126.9771, 37.5753]], 'gwanghwamun-avenue', 'The avenue to Government House', width),
  street([[126.9744, 37.5365], [126.9726, 37.5434], [126.9717, 37.5474], [126.9724, 37.5549], [126.9745, 37.5596], [126.9764, 37.5624],
    [126.9772, 37.5703]], 'station-street', 'The street from the railway station to Gwanghwamun', width),
];
// a wall across a street: its middle, the bearing of the street, the length of the wall
const wall = ([lon, lat], bearing, length, width, name, side = N, id = 'barricades') => {
  const r = (bearing + 90) * Math.PI / 180, x = Math.sin(r) * length / 2 / 88200, y = Math.cos(r) * length / 2 / 111000;
  const at = k => [+(lon + k * x).toFixed(5), +(lat + k * y).toFixed(5)];
  return { side, path: [at(-1), at(1)], width, id, name };
};

const SOURCES = {
  appleman: 'Roy E. Appleman, South to the Naktong, North to the Yalu (Washington, 1961), chapter XXVI.',
  montross: 'Lynn Montross and Nicholas A. Canzona, U.S. Marine Operations in Korea, volume 2, The Inchon-Seoul Operation, chapter XIII.',
  montrossLast: 'Lynn Montross and Nicholas A. Canzona, U.S. Marine Operations in Korea, volume 2, The Inchon-Seoul Operation, chapters XIII and XIV, and the tables of losses.',
  alexander: 'Joseph H. Alexander, Battle of the Barricades, US Marine Corps history.',
  yi: 'Yi Sang-ho, "The recapture of Seoul", Encyclopedia of Korean Culture, in Korean.',
  north: 'The official North Korean history of the war, 1981.',
};
const q = s => JSON.stringify(s);
function page(nnn, id, sources) {
  const p = planPages.find(x => x.id === id), dir = `${SECTION}/${nnn}-${id}`;
  fs.mkdirSync(path.join(STORY, dir), { recursive: true });
  fs.writeFileSync(path.join(STORY, dir, 'page.yaml'), [
    '# Written by content/korea-inchon-to-the-yalu/.plans/seoul-recaptured-1950.mjs. Change it there and run it again.',
    `title: ${q(p.title)}`, `date: ${q(p.date)}`, `when: ${p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when}`,
    'zones: []', 'routes: []',
    'map_sources:', '  - text: "Roads: © OpenStreetMap contributors, ODbL"', '    url: https://www.openstreetmap.org/copyright',
    'sources:', ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return dir;
}

// --- 1. 25 September and the night: into the streets, and the North Korean attack ---
writePlan(page('030', 'seoul-into-the-streets', ['appleman', 'montross', 'alexander']), {
  bbox: [126.932, 37.537, 127.02, 37.6],
  emblem: {
    works: [...streets(35),
      wall([126.9592, 37.5571], 40, 260, 60, 'The roadblock of the 3rd Battalion of the 1st Marines', A, 'roadblock')],
    units: [
      unit(A, [126.9405, 37.5932], 650, 300, 140, '7th-marines', 'American 7th Marines under Homer Litzenberg, astride the road from Kaesong'),
      unit(A, [126.9512, 37.5748], 300, 260, 125, '3rd-battalion-5th-marines', '3rd Battalion of the 5th Marines under Robert Taplett, on the two spurs of Hill 296'),
      unit(A, [126.9485, 37.5713], 300, 260, 110, '2nd-battalion-5th-marines', "2nd Battalion of Raymond Murray's 5th Marines, on Hill 105 North"),
      unit(A, [126.9573, 37.5544], 480, 260, 30, '3rd-battalion-1st-marines', '3rd Battalion of the 1st Marines under Thomas Ridge, across Mapo Boulevard at Hill 97'),
      unit(A, [126.962, 37.5498], 480, 260, 25, '1st-battalion-1st-marines', '1st Battalion of the 1st Marines under Jack Hawkins, on Hill 82'),
      unit(A, [126.9652, 37.543], 480, 260, 25, '2nd-battalion-1st-marines', "2nd Battalion of Lewis Puller's 1st Marines, in reserve"),
      unit(N, [126.9578, 37.5705], 480, 260, 305, 'hill-296-attackers', 'North Korean infantry, about 200 men'),
      unit(N, [126.9638, 37.5613], 300, 260, 215, 'night-attack-force', 'The tanks of the North Korean 25th Brigade, about twelve', 'armour'),
      unit(N, [126.9678, 37.5665], 500, 280, 215, 'night-attack-force', 'Infantry of the North Korean 25th Brigade, about 700 men'),
      unit(N, [127.0025, 37.577], 800, 400, 0, '18th-division', 'North Korean 18th Division, about 5,000 men, leaving the city'),
    ],
    arrows: [
      arrow(A, [[126.9454, 37.5393], [126.951, 37.544], [126.9535, 37.547], [126.9558, 37.5522]], 110, '3rd-battalion-1st-marines', 'The 3rd Battalion goes almost 2 km up the boulevard'),
      arrow(A, [[126.9545, 37.5398], [126.9575, 37.5443], [126.9615, 37.5479]], 110, '1st-battalion-1st-marines', 'The 1st Battalion goes forward to Hill 82'),
      arrow(A, [[126.9365, 37.5655], [126.9415, 37.5672], [126.9462, 37.5702]], 110, '2nd-battalion-5th-marines', 'The 2nd Battalion takes Hills 88, 72 and 105 North'),
      arrow(A, [[126.9475, 37.5783], [126.9487, 37.5776], [126.9499, 37.5765]], 110, '3rd-battalion-5th-marines', 'The 3rd Battalion comes down the spurs of Hill 296'),
      arrow(N, [[126.9638, 37.5662], [126.9592, 37.5697]], 110, 'hill-296-attackers', 'About 200 North Koreans strike up the spur'),
      arrow(N, [[126.9772, 37.5703], [126.9721, 37.57], [126.9693, 37.5683]], 130, 'night-attack-force', 'The night attack comes down the boulevard, shortly before 02:00 on the 26th'),
      arrow(N, [[127.0019, 37.5793], [127.0014, 37.585], [127.0061, 37.5884], [127.0123, 37.5913], [127.0173, 37.593], [127.0217, 37.5974]], 150, '18th-division', 'The 18th Division starts north for Uijeongbu in the evening', 'dashed'),
    ],
    clashes: [clash([126.9546, 37.5726], 260), clash([126.9607, 37.5586], 260)],
  },
  markers: {
    'seoul-into-the-streets-mapo-boulevard': mark([126.9491, 37.5419], 'route', null, 'Mapo Boulevard', 'The streetcar line into Seoul'),
    'seoul-into-the-streets-station': mark(STATION, 'train-front', N, 'Railway station', 'Still North Korean'),
    'seoul-into-the-streets-murray': mark([126.942, 37.5625], 'user', A, 'Raymond Murray', 'Leads the 5th Marines'),
    'seoul-into-the-streets-ridge': mark([126.9455, 37.555], 'user', A, 'Thomas Ridge', '3rd Battalion, 1st Marines'),
    'seoul-into-the-streets-puller': mark([126.9755, 37.5435], 'user', A, 'Lewis Puller', 'Leads the 1st Marines'),
  },
});

// --- 2. 26 September: the boulevard, the station, the spur and the prison ---
const along = 'A barricade of earth-filled bags';
// nine walls, 241 metres (264 yards) apart along the boulevard: from the roadblock of the night to Gwanghwamun
const barricades = [[126.961, 37.5587, 41], [126.9628, 37.5604, 41], [126.9642, 37.5622, 29], [126.9655, 37.5641, 31],
  [126.967, 37.566, 32], [126.9686, 37.5677, 41], [126.9705, 37.5693, 55], [126.973, 37.57, 88], [126.9757, 37.5702, 88]];
writePlan(page('040', 'seoul-barricade-by-barricade', ['appleman', 'montross', 'alexander', 'yi']), {
  bbox: [126.9445, 37.5502, 126.9795, 37.585],
  emblem: {
    works: [...streets(25), ...barricades.map(([lon, lat, bearing]) => wall([lon, lat], bearing, 190, 35, along))],
    units: [
      unit(A, [126.9503, 37.5815], 230, 160, 140, 'd-company-7th-marines', "D Company of Homer Litzenberg's 7th Marines, cut off in the road cut"),
      unit(A, [126.9589, 37.5689], 320, 180, 130, '3rd-battalion-5th-marines', '3rd Battalion of the 5th Marines under Robert Taplett, stopped on the spur'),
      unit(A, [126.9663, 37.565], 360, 170, 32, '2nd-battalion-1st-marines', "2nd Battalion of Lewis Puller's 1st Marines, across the boulevard at dark"),
      unit(A, [126.9572, 37.5541], 360, 180, 30, '3rd-battalion-1st-marines', '3rd Battalion of the 1st Marines under Thomas Ridge, at Hill 97'),
      unit(A, [126.9708, 37.5573], 320, 180, 60, '1st-battalion-1st-marines', '1st Battalion of the 1st Marines under Jack Hawkins, at the railway station'),
      unit(N, [126.9567, 37.58], 300, 170, 235, 'hill-338-force', 'North Koreans on the slopes of Hill 338'),
      unit(N, [126.9468, 37.5808], 300, 170, 40, 'hill-338-force', 'North Koreans on the slopes of Hill 296'),
      unit(N, [126.9603, 37.5758], 260, 170, 310, 'prison-force', 'North Koreans with machine guns at Sodaemun Prison'),
      unit(N, [126.9627, 37.5665], 280, 160, 310, 'hill-296-defenders', 'About 200 North Koreans, driven from their trenches to the end of the spur'),
      unit(N, [126.9695, 37.5685], 340, 170, 221, 'boulevard-defenders', 'North Korean infantry and guns behind the barricades'),
      unit(N, [126.9775, 37.5597], 320, 180, 210, 'station-defenders', 'North Korean infantry and guns, driven from the railway station'),
    ],
    arrows: [
      arrow(A, [[126.9585, 37.5561], [126.9612, 37.5589], [126.963, 37.5605], [126.9651, 37.5635]], 70, '2nd-battalion-1st-marines', 'The 2nd Battalion fights from barricade to barricade for about 1,100 metres'),
      arrow(A, [[126.9625, 37.5505], [126.9652, 37.5538], [126.9696, 37.5553]], 70, '1st-battalion-1st-marines', 'The 1st Battalion comes off Hill 82 to the railway station'),
      arrow(N, [[126.973, 37.5577], [126.9756, 37.5591]], 60, 'station-defenders', 'The North Koreans are driven from the station', 'dashed'),
      arrow(A, [[126.952, 37.5713], [126.955, 37.5704], [126.9577, 37.5695]], 70, '3rd-battalion-5th-marines', 'The 3rd Battalion fights down the spur of Hill 296'),
      arrow(A, [[126.9485, 37.586], [126.9519, 37.5842], [126.954, 37.5803], [126.9557, 37.5768]], 60, 'd-company-7th-marines', 'D Company comes down the road from Kaesong to the prison'),
      arrow(A, [[126.9544, 37.5757], [126.9523, 37.5779], [126.9509, 37.5801]], 60, 'd-company-7th-marines', 'D Company draws back about 900 metres to the road cut', 'dashed'),
    ],
    clashes: [clash([126.9678, 37.5669], 130), clash([126.9608, 37.5677], 130), clash([126.9572, 37.5763], 130)],
  },
  markers: {
    'seoul-barricade-by-barricade-hill-296': mark(HILL_296, 'mountain', A, 'Hill 296', 'Its spur ends at the boulevard'),
    'seoul-barricade-by-barricade-prison': mark(PRISON, 'lock', N, 'Sodaemun Prison'),
    'seoul-barricade-by-barricade-station': mark(STATION, 'train-front', A, 'Railway station', 'Cleared by dark, or next morning'),
    'seoul-barricade-by-barricade-taplett': mark([126.9485, 37.5655], 'user', A, 'Robert Taplett', '3rd Battalion, 5th Marines'),
    'seoul-barricade-by-barricade-puller': mark([126.953, 37.5603], 'user', A, 'Lewis Puller', 'Leads the 1st Marines'),
  },
});

// --- 3. 27 and 28 September: Government House, the collapse, and the heights over the Uijeongbu road ---
writePlan(page('050', 'seoul-to-government-house', ['appleman', 'montrossLast', 'yi', 'north']), {
  bbox: [126.9385, 37.554, 127.0325, 37.6155],
  emblem: {
    works: [...streets(35), wall([126.9757, 37.5702], 88, 280, 60, 'The last barricade, at Gwanghwamun'),
      { side: 'neutral', path: [[126.9755, 37.5773], [126.9785, 37.5773], [126.9785, 37.5788], [126.9755, 37.5788], [126.9755, 37.5773]], width: 35, id: 'government-house', name: 'Government House' }],
    units: [
      unit(A, [127.0005, 37.6068], 650, 300, 45, '7th-marines', '7th Marines under Homer Litzenberg, held short of Hill 224 on the 28th'),
      unit(A, [126.9425, 37.5905], 330, 270, 320, 'd-company-7th-marines', "D Company of Homer Litzenberg's 7th Marines, going back up the road"),
      unit(A, [126.9578, 37.5842], 480, 270, 0, '1st-battalion-5th-marines', "1st Battalion of Raymond Murray's 5th Marines, on Hill 338 from about 19:00 on the 27th"),
      unit(A, [126.977, 37.5804], 450, 270, 0, '3rd-battalion-5th-marines', '3rd Battalion of the 5th Marines under Robert Taplett, at Government House from 15:08 on the 27th'),
      unit(S, [126.9713, 37.5785], 330, 270, 60, 'south-korean-marines', 'South Korean marines under Park Jeong-mo, on the roof of Government House at dawn on the 27th'),
      unit(A, [127.0155, 37.5985], 550, 280, 20, '2nd-battalion-1st-marines', "2nd Battalion of Lewis Puller's 1st Marines, on the heights over the Uijeongbu road on the 28th"),
      unit(A, [127.0282, 37.5962], 550, 280, 20, '1st-battalion-1st-marines', '1st Battalion of the 1st Marines under Jack Hawkins, on the heights over the Uijeongbu road on the 28th'),
      unit(N, [127.0095, 37.6125], 550, 280, 225, 'hill-224-force', 'North Koreans on Hill 224'),
      unit(N, [126.9592, 37.5888], 400, 270, 180, 'hill-338-force', 'North Koreans on Hill 338'),
      unit(N, [126.9808, 37.5704], 330, 270, 270, 'gwanghwamun-defenders', 'North Koreans behind the last barricade in the centre'),
      unit(N, [126.9885, 37.5695], 450, 270, 265, 'boulevard-defenders', 'The last North Korean defenders of the streets'),
      unit(N, [126.9787, 37.5585], 400, 260, 265, 'station-defenders', 'North Korean guns near the railway station'),
    ],
    arrows: [
      arrow(A, [[126.9395, 37.5955], [126.9462, 37.5925], [126.949, 37.587], [126.9512, 37.5825]], 90, '7th-marines', 'Tanks and infantry of the 7th Marines relieve D Company, morning of the 27th'),
      arrow(A, [[126.9502, 37.581], [126.9465, 37.5845], [126.9435, 37.5885]], 80, 'd-company-7th-marines', 'D Company goes back up the road', 'dashed'),
      arrow(A, [[126.9589, 37.5689], [126.9632, 37.5692], [126.968, 37.5707], [126.9751, 37.5702]], 90, '3rd-battalion-5th-marines', 'The 3rd Battalion goes by the Seoul Middle School to the barricade at Gwanghwamun'),
      arrow(A, [[126.977, 37.5708], [126.977, 37.5735], [126.977, 37.5782]], 90, '3rd-battalion-5th-marines', 'The 3rd Battalion goes up the avenue to Government House'),
      arrow(A, [[126.9655, 37.5725], [126.9645, 37.577], [126.9605, 37.5815]], 100, '1st-battalion-5th-marines', 'The 1st Battalion turns north to Hill 338'),
      arrow(A, [[126.9655, 37.5641], [126.9701, 37.5686], [126.9745, 37.568], [126.984, 37.5675]], 100, '2nd-battalion-1st-marines', 'The 2nd Battalion drives into the heart of the city on the 27th, and raises the American flag over three consulates'),
      arrow(A, [[126.9895, 37.5735], [126.9938, 37.581], [126.999, 37.589], [127.0065, 37.5945], [127.0115, 37.597]], 110, '2nd-battalion-1st-marines', 'The 2nd Battalion sweeps the north-east of the city on the 28th'),
      arrow(A, [[126.969, 37.5562], [126.972, 37.5575], [126.9746, 37.5581]], 100, '1st-battalion-1st-marines', 'The 1st Battalion is stopped near the railway station on the morning of the 27th'),
      arrow(A, [[126.98, 37.5625], [127.0, 37.5655], [127.016, 37.5735], [127.0245, 37.5855], [127.0275, 37.5935]], 110, '1st-battalion-1st-marines', 'The 1st Battalion goes forward beside the 2nd on the 28th'),
      arrow(N, [[126.9908, 37.5705], [126.9938, 37.5706], [127.0015, 37.571], [127.0021, 37.5716], [127.0022, 37.5786], [127.0014, 37.585], [127.0061, 37.5884], [127.0123, 37.5913], [127.0173, 37.593], [127.0217, 37.5974], [127.0223, 37.6024]], 110, 'boulevard-defenders', 'The last defenders leave the city in the night of the 27th', 'dashed'),
    ],
    clashes: [clash([126.9783, 37.5704], 150), clash([126.9588, 37.5866], 200), clash([126.9757, 37.5582], 180)],
  },
  markers: {
    'seoul-to-government-house-station': mark(STATION, 'train-front', A, 'Railway station', 'Guns hold up the 1st Battalion'),
    'seoul-to-government-house-uijeongbu-road': mark([127.0303, 37.6088], 'signpost', N, 'Uijeongbu road', 'The North Korean way out'),
    'seoul-to-government-house-taplett': mark([126.951, 37.5665], 'user', A, 'Robert Taplett', 'Takes Government House, 15:08'),
    'seoul-to-government-house-park': mark([126.9745, 37.592], 'user', S, 'Park Jeong-mo'),
  },
});
console.log('seoul-recaptured-1950: wrote 3 pages');
