// Writes the two phase pages of the landing at Anzac Cove, 25 April 1915: page.yaml, markers.yaml. Change them here
// and run it again: `node content/ww1-ottoman-1914-1918/.plans/anzac-cove-1915.mjs` from the repo root.
//
// The plan is .plan/030-van-and-the-landings/battles/anzac-cove-1915.yaml. Every position is written as the real
// ground, in [lon, lat]. The hills, the Nek, the Hut and the cemeteries that carry the names of the posts are from
// OpenStreetMap, and the gullies from the plan's ground file. The coast the map draws lies about 600 m west of the
// real shore, so the sea is filled up to the real one, simplified from OpenStreetMap's coastline.
//
// Widths the sources do not give are chosen to read on the map, and no text gives them. A block stands where its unit
// ends the phase; arrows show how it came there. Reconstruction: that the company north of Ari Burnu fires on the
// four boats (030.69 names no unit), so its name tells only the watch it kept.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const SECTION = 'pages/030-van-and-the-landings';
const PLAN = path.join(STORY, '.plan/030-van-and-the-landings');
const writePlan = planWriter(STORY);
const AZ = 'britain', OT = 'ottoman';
const bbox = [26.264, 40.2215, 26.311, 40.2545];
// The counter-attack has no boats at sea, and its blocks stand close, so its frame is closer. Even so a marker on
// Baby 700 would cover the blocks of the 57th Regiment on a phone: the hill has none, and the clash star shows the fight.
const closer = [26.2772, 40.2235, 26.3088, 40.2535];

const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (at, label, note, color, icon = 'mountain') => ({ lnglat: at, icon, color, label, note });

// --- the ground, the same on both phases ---
const at = {
  ariBurnu: [26.2769, 40.2389], hut: [26.2834, 40.2482], plateau: [26.2925, 40.2290], scrubby: [26.3076, 40.2381],
  battleship: [26.3011, 40.2461], chunuk: [26.3085, 40.2521], cove: [26.2775, 40.2361],
};
const SHORE = [[26.2486, 40.2795], [26.2555, 40.2751], [26.263, 40.2699], [26.2692, 40.2646], [26.2743, 40.2593], [26.2774, 40.2554],
  [26.2802, 40.2514], [26.2811, 40.2497], [26.2818, 40.2472], [26.282, 40.2437], [26.2813, 40.2416], [26.2792, 40.2397], [26.2785, 40.2394],
  [26.2777, 40.2395], [26.2769, 40.2394], [26.2766, 40.239], [26.2773, 40.2362], [26.2773, 40.2351], [26.2763, 40.2339], [26.276, 40.2331],
  [26.2759, 40.2323], [26.2764, 40.2313], [26.2765, 40.2295], [26.2788, 40.223], [26.2789, 40.2193], [26.2785, 40.2158], [26.2768, 40.2137],
  [26.2743, 40.2111], [26.273, 40.2089], [26.268, 40.2071], [26.2687, 40.2044], [26.2712, 40.1992], [26.2714, 40.1963], [26.2705, 40.1928],
  [26.2671, 40.1907], [26.2629, 40.1847], [26.2614, 40.1815], [26.2524, 40.1731], [26.2422, 40.16]];
const ground = JSON.parse(fs.readFileSync(path.join(PLAN, 'battles/anzac-cove-1915-ground.geojson'), 'utf8')).features;
const gully = (name, id) => ({ path: ground.find(g => g.properties.name === name).geometry.coordinates, width: 25, id, name });
const water = [
  { area: [...SHORE, [26.18, 40.16], [26.18, 40.2795]], id: 'aegean', name: 'The Aegean Sea' },
  gully('Monash Gully', 'monash-gully'),
  gully("Owen's Gully", 'owens-gully'),
];

// The page keys the generator owns besides the plan; the title and the date are the plan's.
const q = s => JSON.stringify(s);
const ASPINALL = 'Aspinall-Oglander, Military Operations: Gallipoli, vol. 1', BEAN = 'Bean, The Story of ANZAC, vol. 1';
function page(dir, title, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-ottoman-1914-1918/.plans/anzac-cove-1915.mjs. Change it there and run it again.',
    `title: ${q(title)}`, 'date: "25 April 1915"', 'when: 1915-04-25', 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(s)}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the landing: ashore round Ari Burnu, over First Ridge, and a halt on Second Ridge ---
writePlan(page('041-anzac-cove-the-landing', 'Anzac Cove: Ashore at Ari Burnu', [ASPINALL, BEAN, 'Williams, Z Beach: The Landing of the ANZAC Corps']), {
  bbox,
  emblem: {
    water,
    units: [
      unit(AZ, 'infantry', [26.2843, 40.2283], 900, 140, 118, 'aus-2-bde', 'Australian 2nd Brigade of William Birdwood’s corps, sent to the right, on 400 Plateau and Bolton’s Ridge'),
      unit(AZ, 'infantry', [26.2884, 40.2348], 480, 140, 100, 'aus-3-bde', 'Australian 3rd Brigade of William Birdwood’s corps, the main part of the covering force of 4,000 men, digging in on Second Ridge'),
      unit(AZ, 'ships', [26.2796, 40.2486], 330, 130, 95, 'boats-7-bn', 'Four boats of the Australian 7th Battalion of William Birdwood’s corps, 140 men', { count: 4 }),
      unit(OT, 'infantry', [26.2856, 40.2499], 300, 120, 245, 'coast-north', 'A company of the Ottoman 27th Regiment, watching the shore north of Ari Burnu'),
      unit(OT, 'infantry', [26.3032, 40.2335], 300, 120, 275, 'coast-south', 'A company of the 2nd Battalion, Ottoman 27th Regiment, driven back from Ari Burnu'),
    ],
    arrows: [
      arrow(AZ, [[26.2688, 40.2392], [26.2768, 40.2384], [26.2820, 40.2368], [26.2866, 40.2352]], 110, 'aus-3-bde', 'The 3rd Brigade lands round Ari Burnu and climbs over First Ridge to Second Ridge'),
      arrow(AZ, [[26.2688, 40.2345], [26.2765, 40.2345], [26.2800, 40.2320], [26.2826, 40.2298]], 110, 'aus-2-bde', 'The 2nd Brigade lands and turns to the right'),
      arrow(AZ, [[26.2912, 40.2358], [26.2990, 40.2374], [26.3062, 40.2381]], 50, 'party-scrubby-knoll', 'A small party gets as far as Scrubby Knoll'),
      arrow(AZ, [[26.2828, 40.2408], [26.2905, 40.2424], [26.2955, 40.2442], [26.2998, 40.2458]], 50, 'party-battleship-hill', 'A small party gets as far as Battleship Hill'),
      arrow(OT, [[26.2915, 40.2338], [26.2965, 40.2328], [26.3010, 40.2333]], 80, 'coast-south', 'The Ottoman company falls back inland', 'dashed'),
      arrow(OT, [[26.2838, 40.2494], [26.2814, 40.2488]], 60, 'fire-at-the-hut', 'Heavy fire on the boats', 'fire'),
    ],
  },
  markers: {
    'anzac-cove-the-landing-ari-burnu': mark(at.ariBurnu, 'Ari Burnu', 'The boats come in here at dawn', AZ, 'anchor'),
    'anzac-cove-the-landing-fishermans-hut': mark(at.hut, "Fisherman's Hut", 'Four boats under fire', OT, 'house'),
    'anzac-cove-the-landing-400-plateau': mark(at.plateau, '400 Plateau', 'The 2nd Brigade comes up here', AZ),
    'anzac-cove-the-landing-scrubby-knoll': mark(at.scrubby, 'Scrubby Knoll', 'On Gun Ridge, the aim', OT),
    'anzac-cove-the-landing-battleship-hill': mark(at.battleship, 'Battleship Hill', 'On the way to the heights', OT),
  },
});

// --- 2. the counter-attack: the 27th from Gun Ridge, the 57th down the range; blocks as they stand at nightfall ---
writePlan(page('042-anzac-cove-the-counter-attack', 'Anzac Cove: The Counter-Attack', [ASPINALL, BEAN, 'Williams, Z Beach: The Landing of the ANZAC Corps', 'Piccirilli, Mustafa Kemal at Gallipoli: A Leadership Analysis']), {
  bbox: closer,
  emblem: {
    water,
    units: [
      unit(AZ, 'infantry', [26.2843, 40.2283], 900, 140, 118, 'aus-2-bde', 'Australian 2nd Brigade of William Birdwood’s corps, holding 400 Plateau and Bolton’s Ridge'),
      unit(AZ, 'infantry', [26.2884, 40.2348], 480, 140, 100, 'aus-3-bde', 'Australian 3rd Brigade of William Birdwood’s corps, holding MacLaurin’s Hill'),
      unit(AZ, 'infantry', [26.2862, 40.2418], 520, 130, 45, 'anzac-left', 'Australians and New Zealanders of William Birdwood’s corps on Walker’s Ridge and Pope’s Hill, driven off Baby 700'),
      unit(OT, 'infantry', [26.2965, 40.2293], 700, 150, 280, 'reg-27-reserve', 'Two battalions of the Ottoman 27th Regiment, facing 400 Plateau'),
      unit(OT, 'infantry', [26.3066, 40.2366], 400, 140, 270, 'reg-77', 'Ottoman 77th Regiment of Mustafa Kemal’s 19th Division, sent in at dusk, broken in the dark and back on Gun Ridge'),
      unit(OT, 'infantry', [26.2952, 40.2398], 260, 110, 245, 'reg-57-bn-1', '1st Battalion, Ottoman 57th Regiment, of Mustafa Kemal’s 19th Division, on Mortar Ridge'),
      unit(OT, 'infantry', [26.2912, 40.2428], 280, 120, 225, 'reg-57-bn-3', '3rd Battalion, Ottoman 57th Regiment, of Mustafa Kemal’s 19th Division, on the Nek'),
      unit(OT, 'infantry', [26.2900, 40.2465], 320, 130, 205, 'reg-57-bn-2', '2nd Battalion, Ottoman 57th Regiment, of Mustafa Kemal’s 19th Division, on the seaward slope'),
    ],
    arrows: [
      arrow(OT, [[26.3055, 40.2318], [26.3030, 40.2303], [26.2982, 40.2295]], 100, 'reg-27-reserve', 'The 27th Regiment attacks from Gun Ridge, from about 9.30 a.m.'),
      arrow(OT, [[26.2965, 40.2256], [26.2925, 40.2240], [26.2872, 40.2262]], 60, 'bolton-attack', 'Men of the 27th Regiment attack Bolton’s Ridge in the evening and are driven off'),
      arrow(OT, [[26.3078, 40.2508], [26.3050, 40.2450], [26.2972, 40.2404]], 90, 'reg-57-bn-1', 'The 1st Battalion comes down the inland side of the range'),
      arrow(OT, [[26.3068, 40.2526], [26.2995, 40.2512], [26.2918, 40.2478]], 90, 'reg-57-bn-2', 'The 2nd Battalion crosses to the seaward slope'),
      arrow(OT, [[26.2952, 40.2350], [26.3005, 40.2362], [26.3052, 40.2366]], 70, 'reg-77', 'The 77th Regiment breaks in the dark and flees to Gun Ridge', 'dashed'),
    ],
    clashes: [{ at: [26.2934, 40.2442], size: 170 }, { at: [26.2902, 40.2300], size: 170 }],
  },
  markers: {
    'anzac-cove-the-counter-attack-birdwood': mark(at.cove, 'William Birdwood', 'The corps holds a small beachhead', AZ, 'user'),
    'anzac-cove-the-counter-attack-kemal': mark([26.3022, 40.2418], 'Mustafa Kemal', 'Throws in the 57th Regiment', OT, 'user'),
    'anzac-cove-the-counter-attack-400-plateau': mark(at.plateau, '400 Plateau', 'Fought over all day', AZ),
    'anzac-cove-the-counter-attack-chunuk-bair': mark(at.chunuk, 'Chunuk Bair', 'The heights stay Ottoman', OT),
  },
});

console.log('anzac-cove-1915: 2 phase pages');
