// Writes the three phase pages of the battle of Kapyong, 23 to 25 April 1951: page.yaml and markers.yaml. Change them
// here and run it again: `node content/korea-war-of-movement-1951/.plans/kapyong-1951.mjs` from the repo root.
//
// The plan is .plan/040-the-april-offensive/battles/kapyong-1951.yaml. The two rivers are its ground file, as they run
// today. Hill 504 and Hill 677 stand where pages040.mjs has them. No source gives coordinates, so these are
// reconstructions from the distances of O'Neill, Mossman and Wood:
//   - the two fords, and the course of the road: east of the low ridge, over the first ford, down to the Middlesex;
//   - the exact place of each company, of the headquarters, the tanks and the guns;
//   - the way of the Chinese column west of the low ridge, and where the two columns stand beside the road;
//   - the places the Chinese came from in the night of 24 April;
//   - who took the low ridge, and the tanks' way forward again on 24 April.
// The widths of all units are unknown and chosen to read on the map; no text gives them.
//
// Frame: origin in the valley between the two hills, e metres to the east and n metres to the north.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/040-the-april-offensive';
const C = 'commonwealth', A = 'usa', X = 'china';
const f = frame([127.53, 37.8767], 90), P = (e, n) => f.p(e, -n);
const box = (w, s, e, n) => f.box([[w, -s], [e, -n]], 0);

const unit = (side, type, e, n, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(e, n), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts.map(([e, n]) => P(e, n)), width, id, name, ...(style ? { style } : {}) });
const clash = (e, n, size = 240) => ({ at: P(e, n), size });
const mark = (e, n, label, note, color, icon = 'user') => ({ lnglat: P(e, n), icon, color, label, note });
const place = (lnglat, label, note, icon) => ({ lnglat, icon, color: 'south-korea', label, note });

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/040-the-april-offensive/battles/kapyong-1951-ground.geojson'), 'utf8'));
// Points closer than about 90 m to the one before are left out: two bends so near each other fill in as a wedge.
const apart = ([a, b], [c, d]) => Math.hypot((a - c) * 87700, (b - d) * 111000);
const course = i => ground.features[i].geometry.coordinates.reduce((kept, p) => (kept.length && apart(kept.at(-1), p) < 90 ? kept : [...kept, p]), []);
const water = [
  { path: course(0), width: 80, id: 'kapyong-river', name: 'The Kapyong' },
  { path: course(1), width: 50, id: 'kapyong-stream', name: 'The stream from the north-east' },
];
const works = [
  { side: 'neutral', path: [[3650, 5300], [3330, 4300], [3250, 3300], [2780, 2500], [2420, 1900], [2330, 1200], [2260, 600], [2030, 150], [1750, -130], [1400, -190], [1050, -500], [600, -800], [200, -1080], [-130, -1290], [-380, -1650], [-800, -1900], [-1500, -2100], [-2100, -2700], [-2200, -3600]].map(([e, n]) => P(e, n)), width: 35, id: 'valley-road', name: 'The road down the valley to Kapyong' },
];
const HILL_504 = [127.5662, 37.8841], HILL_677 = [127.5, 37.888];
const FORD = [127.546, 37.875], FORD_2 = P(118, -1718);

// Units that stand in the same place on more than one phase.
const middlesex = unit(C, 'infantry', -380, -1650, 600, 200, 40, 'middlesex-battalion', 'The British Middlesex battalion, across the road');
const guns = unit(C, 'artillery', -1250, -2750, 560, 220, 30, 'new-zealand-guns', 'The guns of the 16th New Zealand Field Regiment');
const headquarters = unit(C, 'camp', -800, -2020, 220, 200, 40, 'australian-headquarters', 'Australian headquarters under Bruce Ferguson');

const q = s => JSON.stringify(s);
const SOURCES = {
  oneill: "Robert O'Neill, Australia in the Korean War, vol. 2",
  mossman: 'Billy C. Mossman, Ebb and Flow, November 1950–July 1951',
  wood: 'Herbert Fairlie Wood, Strange Battleground',
  stairs: 'Denis Stairs, Canada and the Battle of Kapyong, The Canadian Encyclopedia',
  wikipedia: 'Wikipedia, Battle of Kapyong',
};
function page(dir, title, date, when, until, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-war-of-movement-1951/.plans/kapyong-1951.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, until ? `when: { from: ${when}, to: ${until} }` : `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the night at the ford: the blocks stand as at about 07:00 on 24 April ---
writePlan(page('070-kapyong-the-night-at-the-ford', 'Kapyong: The Night at the Ford', 'Night of 23 to 24 April 1951', '1951-04-23', '1951-04-24', ['oneill', 'mossman', 'wood']), {
  bbox: box(-3500, -3150, 4100, 3350),
  emblem: {
    water, works,
    units: [
      unit(C, 'infantry', -2350, 1560, 1500, 260, 20, 'canadian-battalion', 'The Canadian battalion under James Stone, on Hill 677'),
      middlesex, guns, headquarters,
      unit(A, 'armour', -1180, -1900, 260, 180, 40, 'tanks-at-the-ford', 'An American tank platoon and the command tank, by the ford in the night'),
      unit(A, 'armour', -1560, -1800, 260, 180, 40, 'tanks-in-front', 'The platoon of five American tanks that stood in front in the evening'),
      unit(C, 'infantry', 1960, 960, 360, 220, 0, 'australian-b-company', 'B Company of the Australians, on the low ridge'),
      unit(A, 'armour', 1960, 670, 280, 180, 0, 'tanks-on-the-ridge', 'Five American tanks, with B Company'),
      unit(C, 'infantry', 2800, 1330, 380, 200, 340, 'australian-a-company', "A Company of the Australians under Ben O'Dowd: about 50 casualties in the night"),
      unit(C, 'infantry', 2640, 850, 360, 200, 310, 'australian-c-company', 'C Company of the Australians'),
      unit(C, 'infantry', 3470, 980, 380, 200, 10, 'australian-d-company', 'D Company of the Australians, on the summit'),
      unit(X, 'infantry', 620, -520, 460, 200, 200, 'chinese-road-column', 'Chinese troops beside the road, behind the Australian companies'),
      unit(X, 'infantry', 0, -700, 460, 200, 200, 'chinese-river-column', 'Chinese troops beside the road, behind the Australian companies'),
      unit(X, 'infantry', 3450, 2200, 1000, 280, 190, 'chinese-main-body', 'The main body of the Chinese, before Hill 504 and the low ridge'),
    ],
    arrows: [
      arrow(C, [[-1750, 2420], [-600, 2330], [280, 1620], [700, 900], [960, 250], [1120, -230], [650, -950], [30, -1400]], 70, 'middlesex-battalion', 'The Middlesex battalion and the New Zealand guns come back at about 21:00', 'dashed'),
      arrow(X, [[3560, 4300], [3420, 3500], [3000, 2780], [2480, 1900]], 110, 'chinese-road-column', 'The first Chinese come down the road among the last South Koreans, about 21:30 to 22:00'),
      arrow(A, [[2390, 1600], [2340, 900], [2150, 320], [1530, -110]], 80, 'tanks-in-front', 'The tanks in front fall back to the ford', 'dashed'),
      arrow(X, [[2300, 2420], [1400, 2120], [1000, 1380], [1180, 420], [1340, -60]], 100, 'chinese-river-column', 'Chinese troops attack the ford'),
      arrow(X, [[2950, 2130], [2850, 1850], [2820, 1480]], 120, 'chinese-main-body', 'Attacks on A Company through the night'),
      arrow(C, [[1230, -420], [850, -950], [350, -1420], [-60, -1560]], 70, 'australian-headquarters', "Ferguson's headquarters withdraws from about 05:15 to 06:00, covered by the tanks", 'dashed'),
    ],
    clashes: [clash(2420, 1740), clash(1400, -190)],
  },
  markers: {
    'kapyong-the-night-at-the-ford-hill-677': place(HILL_677, 'Hill 677', 'The Canadians hold it', 'mountain'),
    'kapyong-the-night-at-the-ford-ford': place(FORD, 'Ford', 'Tanks and headquarters fight all night', 'flag'),
    'kapyong-the-night-at-the-ford-ferguson': mark(-150, -2480, 'Ferguson', 'Withdraws his headquarters at dawn', C),
    'kapyong-the-night-at-the-ford-odowd': mark(3130, 330, "O'Dowd", 'Leads A Company, on Hill 504', C),
  },
});

// --- 2. Hill 504: the blocks stand as at about 23:30 on 24 April ---
writePlan(page('080-kapyong-hill-504', 'Kapyong: Hill 504', '24 April 1951', '1951-04-24', null, ['oneill', 'mossman', 'wood']), {
  bbox: box(-3500, -3150, 4100, 3000),
  emblem: {
    water, works,
    units: [
      unit(C, 'infantry', -2450, 1560, 1300, 260, 20, 'canadian-battalion', 'Three companies of the Canadian battalion under James Stone'),
      unit(C, 'infantry', -1300, 700, 440, 200, 110, 'canadian-b-company', 'B Company of the Canadians, on the south-eastern slope'),
      middlesex, guns, headquarters,
      unit(A, 'armour', -290, -1400, 230, 170, 40, 'tanks-at-the-ford', 'American tanks that cover the withdrawal'),
      unit(C, 'infantry', -930, -1560, 250, 170, 40, 'australian-b-company', 'B Company of the Australians, the first to leave'),
      unit(C, 'infantry', -1270, -1560, 250, 170, 40, 'australian-c-company', 'C Company of the Australians'),
      unit(C, 'infantry', -1610, -1560, 250, 170, 40, 'australian-a-company', "A Company of the Australians under Ben O'Dowd, who leads the whole withdrawal"),
      unit(C, 'infantry', -1950, -1560, 250, 170, 40, 'australian-d-company', 'D Company of the Australians, the last to leave'),
      unit(X, 'infantry', 330, -630, 900, 220, 200, 'chinese-road-column', 'Chinese troops on the high ground along the road'),
      unit(X, 'infantry', 1960, 950, 420, 220, 180, 'chinese-main-body', 'Chinese troops on the low ridge'),
      unit(X, 'infantry', 3130, 1340, 800, 260, 180, 'chinese-main-body', 'The main body of the Chinese, on Hill 504'),
    ],
    arrows: [
      arrow(X, [[1700, 2450], [1750, 1800], [1900, 1150]], 90, 'chinese-main-body', 'Chinese troops take the low ridge when B Company has left it'),
      arrow(X, [[3350, 2750], [3420, 2000], [3270, 1530]], 130, 'chinese-main-body', 'Attacks on D Company all day'),
      arrow(C, [[2830, 620], [2560, 720], [2300, 850]], 80, 'australian-b-company', 'B Company goes back toward the low ridge and takes two knolls with the bayonet'),
      arrow(C, [[3080, 560], [2560, -150], [1750, -900], [900, -1500], [118, -1760], [-420, -1900]], 110, 'australian-a-company', 'The four Australian companies withdraw one after another, along the ridge and over the second ford', 'dashed'),
      arrow(C, [[-1900, 1380], [-1500, 1230], [-1330, 870]], 70, 'canadian-b-company', 'B Company of the Canadians moves to the south-eastern slope'),
      arrow(A, [[-170, -1260], [200, -1080], [650, -820], [1240, -330]], 70, 'tanks-at-the-ford', 'Tanks drive forward up the road'),
    ],
    clashes: [clash(2300, 1000, 200), clash(3380, 1080, 200)],
  },
  markers: {
    'kapyong-hill-504-hill-504': place(HILL_504, 'Hill 504', 'D Company holds the summit all day', 'mountain'),
    'kapyong-hill-504-hill-677': place(HILL_677, 'Hill 677', 'The Canadians hold it', 'mountain'),
    'kapyong-hill-504-second-ford': place(FORD_2, 'Second ford', 'The Australians cross here', 'flag'),
    'kapyong-hill-504-ferguson': mark(-50, -2780, 'Ferguson', 'Directs the battalion by radio', C),
    'kapyong-hill-504-odowd': mark(-2330, -1700, "O'Dowd", 'Brings the four companies out', C),
  },
});

// --- 3. Hill 677: the Canadians where they stand from first to last, the Chinese where each attack comes from ---
writePlan(page('090-kapyong-hill-677', 'Kapyong: Hill 677', 'Night of 24 April to 25 April 1951', '1951-04-24', '1951-04-25', ['mossman', 'wood', 'oneill', 'stairs', 'wikipedia']), {
  bbox: box(-4700, -3100, 1900, 2850),
  emblem: {
    water, works,
    units: [
      unit(C, 'infantry', -3030, 1180, 480, 220, 250, 'canadian-d-company', 'D Company of the Canadians under J. G. W. Mills, on the crest'),
      unit(C, 'infantry', -2150, 1720, 1000, 220, 20, 'canadian-a-and-c-companies', 'A and C Companies of the Canadians, on the northern slopes'),
      unit(C, 'camp', -1880, 520, 260, 220, 130, 'canadian-headquarters', 'Canadian headquarters under James Stone, with the mortars'),
      unit(C, 'infantry', -1330, 740, 460, 200, 110, 'canadian-b-company', 'B Company of the Canadians, on the south-eastern slope'),
      middlesex, guns,
      unit(C, 'infantry', -1350, -1720, 800, 220, 40, 'australian-battalion', 'The Australian battalion under Bruce Ferguson, with the Middlesex battalion'),
      unit(X, 'infantry', -4150, 850, 700, 260, 75, 'chinese-western-force', 'The Chinese force that attacks D Company'),
      unit(X, 'infantry', -230, 830, 480, 220, 265, 'chinese-before-b-company', 'About 200 Chinese, who attack B Company'),
      unit(X, 'infantry', -950, -260, 360, 200, 310, 'chinese-gully-party', 'The Chinese who come up a gully at the headquarters'),
      unit(X, 'infantry', 1050, 1560, 560, 240, 225, 'chinese-at-the-river', 'The Chinese who ford the Kapyong'),
      unit(X, 'infantry', 330, -630, 900, 220, 200, 'chinese-road-column', 'Chinese troops who hold the road behind the Canadians'),
    ],
    arrows: [
      arrow(X, [[-510, 850], [-750, 840], [-1030, 790]], 100, 'chinese-before-b-company', 'The attack on B Company, about 22:00 on 24 April'),
      arrow(X, [[-1080, -110], [-1350, 130], [-1680, 380]], 90, 'chinese-gully-party', 'Up a gully toward the Canadian headquarters'),
      arrow(X, [[860, 1400], [640, 1180], [380, 1000]], 90, 'chinese-at-the-river', 'Over the Kapyong, into the fire of the guns'),
      arrow(X, [[-3960, 1000], [-3650, 1130], [-3320, 1170]], 120, 'chinese-western-force', 'The attack on D Company from the west, about 01:00 to 02:00 on 25 April'),
      arrow(X, [[-3900, 560], [-3350, 400], [-3040, 1000]], 100, 'chinese-western-force', 'The attack on D Company from the south'),
      arrow(C, [[-1230, 560], [-620, 60], [-380, -500], [-150, -1150]], 60, 'canadian-b-company', 'Canadian patrols find the road open at about 14:00 on 25 April'),
      arrow(X, [[-4200, 1200], [-4050, 1900], [-3450, 2650]], 110, 'chinese-western-force', 'The Chinese go back north by late afternoon on 25 April', 'dashed'),
    ],
    clashes: [clash(-1560, 290, 200), clash(600, 1080, 200)],
  },
  markers: {
    'kapyong-hill-677-stone': mark(-2270, 380, 'Stone', 'Leads the Canadian battalion', C),
    'kapyong-hill-677-mills': mark(-3500, -250, 'Mills', 'Leads D Company, on the crest of Hill 677', C),
  },
});

console.log('kapyong-1951: wrote 3 phase pages');
