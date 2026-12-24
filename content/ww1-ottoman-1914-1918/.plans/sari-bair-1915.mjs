// Writes the two phase pages of the Battle of Sari Bair, 6 to 10 August 1915: page.yaml, markers.yaml. Change them
// here and run it again: `node content/ww1-ottoman-1914-1918/.plans/sari-bair-1915.mjs` from the repo root.
//
// The plan is .plan/040-the-summer-of-1915/battles/sari-bair-1915.yaml. The hills, the Nek, the Apex, the Farm and
// Bauchop's Hill stand where OpenStreetMap has them. The coast the map draws lies about 600 m west of the real shore,
// so the sea is filled up to the real one, simplified from OpenStreetMap's coastline, as on the Anzac Cove pages.
//
// Frame: origin on the top of Chunuk Bair, u along the ridge north-east towards Hill Q, w inland. The Ottoman troops
// on the ridge face -w, the sea. Lone Pine, the Nek and the foothills are written in [lon, lat].
//
// Widths the sources do not give are chosen to read on the map, and no text gives them. A block stands where its unit
// ends the phase; arrows show how it came there. Reconstructions, which no name, note or text tells as known:
//   phase 1  the Indian brigade as one block (Aspinall-Oglander, pp. 195, 208); the 4th Division north of Hill Q
//            (Bean, p. 642); the foothill battalions as a broken remnant going back to Battleship Hill (Bean, p. 636)
//   phase 2  the places of the 4th, 9th and 19th Divisions and the 24th Regiment on 10 August, which are those of the
//            8th; the Gurkhas' places below Hill Q; the relief by the Loyal North Lancashire
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const SECTION = 'pages/040-the-summer-of-1915';
const writePlan = planWriter(STORY);
const BR = 'britain', OT = 'ottoman';

const f = frame([26.3085, 40.2520], 41), P = f.p, SEA = f.face(270);
const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (at, label, note, color, icon = 'user') => ({ lnglat: at, icon, color, label, note });

const at = {
  chunuk: [26.3085, 40.2520], hillQ: [26.3133, 40.2569],
  farm: [26.3049, 40.2542], bauchop: [26.2909, 40.2575],
};
const SHORE = [[26.2486, 40.2795], [26.2555, 40.2751], [26.263, 40.2699], [26.2692, 40.2646], [26.2743, 40.2593], [26.2774, 40.2554],
  [26.2802, 40.2514], [26.2811, 40.2497], [26.2818, 40.2472], [26.282, 40.2437], [26.2813, 40.2416], [26.2792, 40.2397], [26.2785, 40.2394],
  [26.2777, 40.2395], [26.2769, 40.2394], [26.2766, 40.239], [26.2773, 40.2362], [26.2773, 40.2351], [26.2763, 40.2339], [26.276, 40.2331],
  [26.2759, 40.2323], [26.2764, 40.2313], [26.2765, 40.2295], [26.2788, 40.223], [26.2789, 40.2193], [26.2785, 40.2158], [26.2768, 40.2137],
  [26.2743, 40.2111], [26.273, 40.2089], [26.268, 40.2071], [26.2687, 40.2044], [26.2712, 40.1992], [26.2714, 40.1963], [26.2705, 40.1928],
  [26.2671, 40.1907], [26.2629, 40.1847], [26.2614, 40.1815], [26.2524, 40.1731], [26.2422, 40.16]];
const water = [{ area: [...SHORE, [26.18, 40.16], [26.18, 40.2795]], id: 'aegean', name: 'The Aegean Sea' }];

// The page keys the generator owns besides the plan; the title and the date are the plan's.
const q = s => JSON.stringify(s);
const SOURCES = [
  'C. F. Aspinall-Oglander, Military Operations: Gallipoli, vol. 2 (1932)',
  'C. E. W. Bean, The Story of ANZAC, vol. 2 (1924)',
  'Hans Kannengiesser, The Campaign in Gallipoli',
];
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-ottoman-1914-1918/.plans/sari-bair-1915.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the night march: the feint, the two columns, the Nek; blocks as they stand on the afternoon of 7 August ---
// Lone Pine, Chunuk Bair and the Nek have no marker here: on a phone it would cover the block that stands beside it.
const M = 'sari-bair-the-night-march';
writePlan(page(`040-${M}`, 'Sari Bair: the Night March', '6 – 7 August 1915', '1915-08-06', SOURCES), {
  bbox: [26.279, 40.2255, 26.329, 40.2695],
  emblem: {
    water,
    units: [
      unit(BR, 'infantry', [26.2852, 40.2299], 600, 160, 95, '1st-australian-division', '1st Australian Division, in the front trenches of Lone Pine'),
      unit(BR, 'cavalry', [26.2866, 40.2408], 300, 150, 50, '3rd-light-horse-brigade', '3rd Australian Light Horse Brigade, on foot, back in its trenches opposite the Nek'),
      unit(BR, 'infantry', P(-300, -270), 340, 160, 85, 'new-zealand-infantry-brigade', 'New Zealand Infantry Brigade under Johnston, at the Apex'),
      unit(BR, 'infantry', [26.2965, 40.2670], 520, 170, 60, '4th-australian-brigade', '4th Australian Brigade under Monash, on Damakjelik Spur'),
      unit(BR, 'infantry', [26.3015, 40.2597], 460, 170, 100, '29th-indian-brigade', '29th Indian Brigade under Cox', { type: 'irregular' }),
      unit(OT, 'infantry', [26.2920, 40.2278], 650, 160, 275, '16th-division', 'Ottoman 16th Division, facing the Australians at Lone Pine'),
      unit(OT, 'infantry', [26.2966, 40.2312], 420, 160, 268, '5th-division-reserve', 'Two regiments of the Ottoman 5th Division, sent to Lone Pine'),
      unit(OT, 'infantry', [26.2948, 40.2398], 900, 170, 270, '19th-division', 'Ottoman 19th Division under Mustafa Kemal, from the Nek southward'),
      unit(OT, 'irregular', [26.2998, 40.2470], 260, 150, 300, 'foothill-battalions', 'What is left of the two Ottoman battalions of the foothills'),
      unit(OT, 'infantry', P(-150, 330), 420, 160, SEA, '9th-division', 'Two regiments of the Ottoman 9th Division under Kannengiesser, on Chunuk Bair'),
      unit(OT, 'infantry', P(390, 130), 260, 150, SEA, '19th-division-reserve', 'Mustafa Kemal’s reserve: one battalion and two companies, a thin line'),
      unit(OT, 'infantry', P(960, 230), 560, 160, f.face(285), '4th-division', 'Ottoman 4th Division under Cemil Bey'),
    ],
    arrows: [
      arrow(OT, [[26.3290, 40.2365], [26.3180, 40.2348], [26.3060, 40.2322], [26.2990, 40.2315]], 90, '5th-division-reserve', 'The Ottoman reserve goes from near Boghali to Lone Pine, evening of 6 August'),
      arrow(OT, [[26.3205, 40.2250], [26.3228, 40.2330], [26.3205, 40.2430], P(-150, 460)], 100, '9th-division', 'Two regiments of the 9th Division come from the south, morning of 7 August'),
      arrow(BR, [[26.2806, 40.2282], [26.2835, 40.2296], [26.2874, 40.2288], [26.2902, 40.2288]], 80, '1st-australian-division', 'The Australians attack Lone Pine, 5.30 p.m. on 6 August'),
      arrow(BR, [[26.2838, 40.2452], [26.2853, 40.2500], [26.2935, 40.2515], [26.3020, 40.2510]], 90, 'new-zealand-infantry-brigade', 'Johnston’s column climbs Rhododendron Spur in the night of 6 to 7 August'),
      arrow(BR, [[26.2826, 40.2470], [26.2822, 40.2545], [26.2835, 40.2610], [26.2895, 40.2636], [26.2938, 40.2655]], 90, '4th-australian-brigade', 'Cox’s column goes north through a narrow gap, then inland, in the same night'),
      arrow(BR, [[26.2877, 40.2413], [26.2930, 40.2426]], 60, '3rd-light-horse-brigade', 'The light horse charge at the Nek, 4.30 a.m. on 7 August'),
    ],
    clashes: [{ at: P(-190, -120), size: 150 }],
  },
  markers: {
    [`${M}-johnston`]: mark([26.2978, 40.2566], 'Francis Johnston', 'Waits for a lost battalion', BR),
    [`${M}-cox`]: mark([26.2968, 40.2628], 'Herbert Cox', 'Leads the left column', BR),
    [`${M}-foothills`]: mark(at.bauchop, 'Foothill posts', 'Two Ottoman battalions, driven out', OT, 'skull'),
    [`${M}-mustafa-kemal`]: mark([26.3040, 40.2402], 'Mustafa Kemal', 'Sends his reserve to the ridge', OT),
  },
});

// --- 2. Chunuk Bair: 8, 9 and 10 August; blocks as they stand after the counter-attack ---
const C = 'sari-bair-chunuk-bair';
writePlan(page(`050-${C}`, 'Sari Bair: Chunuk Bair', '8 – 10 August 1915', '1915-08-08', [...SOURCES,
  'Sean P. Piccirilli, Mustafa Kemal at Gallipoli: A Leadership Analysis and Terrain Walk (2016)']), {
  bbox: [26.2960, 40.2435, 26.3230, 40.2620],
  emblem: {
    water,
    units: [
      unit(BR, 'infantry', P(-300, -270), 210, 110, 85, 'new-zealand-infantry-brigade', 'New Zealand Infantry Brigade with its machine guns, holding the Apex'),
      unit(BR, 'infantry', P(-420, -430), 160, 100, 85, 'wellington-battalion', 'What is left of the Wellington Battalion, at the Apex'),
      unit(BR, 'irregular', P(-500, -40), 190, 100, f.face(90), '5th-wiltshire', '5th Wiltshire, overrun on 10 August and scattered in the gully'),
      unit(BR, 'irregular', P(-10, -125), 200, 90, f.face(90), '6th-loyal-north-lancashire', '6th Loyal North Lancashire, destroyed below the crest on 10 August'),
      unit(BR, 'infantry', P(-290, -850), 280, 120, f.face(90), 'baldwins-column', 'What is left of Baldwin’s column, below the Farm'),
      unit(BR, 'infantry', P(250, -930), 220, 120, f.face(90), '6th-gurkhas', '6th Gurkhas under Allanson'),
      unit(OT, 'infantry', P(20, 160), 420, 130, SEA, 'counter-attack-force', 'Mustafa Kemal’s force of 10 August, on the crest: six or 16 battalions, or three or four regiments'),
      unit(OT, 'infantry', P(-880, 40), 420, 140, SEA, '19th-division', 'Ottoman 19th Division'),
      unit(OT, 'infantry', P(-190, 400), 340, 130, SEA, '9th-division', 'Ottoman 9th Division'),
      unit(OT, 'infantry', P(230, 400), 260, 130, SEA, '24th-regiment', 'Ottoman 24th Regiment, 8th Division, up from the south on 8 August'),
      unit(OT, 'infantry', P(960, 190), 560, 140, f.face(285), '4th-division', 'Ottoman 4th Division under Cemil Bey'),
    ],
    arrows: [
      arrow(BR, [P(-275, -190), P(-230, -90), P(-150, 25)], 55, 'wellington-battalion', 'The Wellington Battalion takes the southern top, before dawn on 8 August'),
      arrow(BR, [P(330, -600), P(370, -330), P(420, -50)], 60, '6th-gurkhas', 'The Gurkhas reach the saddle by Hill Q, about 5.20 a.m. on 9 August'),
      arrow(BR, [P(530, -60), P(540, -400), P(400, -800)], 50, '6th-gurkhas', 'The Gurkhas go down again under heavy shells, 9 August', 'dashed'),
      arrow(BR, [P(-60, -1020), P(-30, -800), P(-60, -500)], 60, 'baldwins-column', 'Baldwin’s column gets as far as the Farm, late, on 9 August'),
      arrow(OT, [P(150, 90), P(150, -100), P(60, -310)], 75, 'counter-attack-force', 'Mustafa Kemal’s attack comes over the crest, 4.45 a.m. on 10 August'),
    ],
  },
  markers: {
    [`${C}-chunuk-bair`]: mark(at.chunuk, 'Chunuk Bair', 'Taken and lost', OT, 'mountain'),
    [`${C}-hill-q`]: mark(at.hillQ, 'Hill Q', 'Goal of the Gurkhas', OT, 'mountain'),
    [`${C}-the-farm`]: mark(at.farm, 'the Farm', 'A small shelf', BR, 'map-pin'),
    [`${C}-malone`]: mark(P(-520, -560), 'William Malone', 'Killed on 8 August', BR, 'skull'),
    [`${C}-allanson`]: mark(P(170, -1150), 'Cecil Allanson', 'Leads the 6th Gurkhas', BR),
    [`${C}-baldwin`]: mark(P(-480, -900), 'Anthony Baldwin', 'Killed at the Farm, 10 August', BR, 'skull'),
    [`${C}-mustafa-kemal`]: mark(P(20, 540), 'Mustafa Kemal', 'Leads the attack of 10 August', OT),
  },
});

console.log('sari-bair-1915: 2 phase pages');
