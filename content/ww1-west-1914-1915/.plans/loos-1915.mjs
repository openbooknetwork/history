// Writes the two phase pages of the battle of Loos, 25 September – 13 October 1915: page.yaml, markers.yaml. Change
// them here and run it again: `node content/ww1-west-1914-1915/.plans/loos-1915.mjs` from the repo root.
//
// The plan is .plan/090-autumn-1915/battles/loos-1915.yaml, its water loos-1915-ground.geojson beside it: the La
// Bassée canal (OSM "Canal D'Aire" and "Canal d'Aire à La Bassée") on the north flank and the Haute Deûle canal (OSM
// "Canal de la Deûle"), the objective in the east. Places are laid out in lon/lat from OpenStreetMap: Loos
// [2.7942, 50.4583], Hulluch [2.8134, 50.4868], Haisnes [2.8009, 50.5082], Cité Saint-Élie [2.8074, 50.4943], Cité
// Saint-Laurent [2.8151, 50.4442], Auchy [2.7855, 50.5115], Grenay [2.7397, 50.4483], Vermelles [2.7465, 50.4885],
// the Double Crassier spoil heaps [2.7826, 50.4455], Hill 70 by its memorial [2.8166, 50.4617]. The Hohenzollern
// Redoubt, Fosse 8, the Quarries, Bois Hugo, Chalk Pit Wood and Puits 14 bis stand where Edmonds' ch. VIII puts them
// against those places, to a few hundred metres. The front lines and the second position follow Edmonds' ch. VIII:
// the British line north from the Double Crassier along the Grenay spur past the Vermelles – Hulluch road and the
// Hohenzollern Redoubt to the canal; the German second position along the Lens – La Bassée road from Cité
// Saint-Laurent past Bois Hugo and Hulluch to Haisnes, about two miles behind the front.
//
// Reconstructions, which no text speaks of: the place of the 2nd Guard Reserve Division, drawn north of the canal at
// the east edge towards Allennes, which lies beyond it; the German troops that retake Fosse 8 and the Dump on 27 September, drawn
// as the 14th Division's (the plan: Edmonds' German note has the battalions come from north of the canal and from
// Douai); the attack of 8 October, drawn as the 8th Division's (Edmonds names battalions of the 7th and 8th
// Divisions and of two regiments); the place of the Guard Corps behind the second position. Every width is unknown
// and chosen to read on the map; no text gives one.
//
// A phase page draws where each unit stands at the end of its phase; the second phase runs from 26 September to
// 13 October, so some of its units are drawn where their part of it leaves them.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/090-autumn-1915';

const BR = 'british', GE = 'german', FR = 'french', GAS = '#9aa83a';
const EAST = 90, WEST = 270;
const bbox = [2.728, 50.433, 2.862, 50.540];

const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/090-autumn-1915/battles/loos-1915-ground.geojson'), 'utf8'));
const course = name => ground.features.filter(ft => ft.properties.name === name).map(ft => ft.geometry.coordinates);
const [deule] = course('Canal de la Deûle');
const water = [
  { path: [...course("Canal d'Aire à La Bassée")[0].slice().reverse(), ...course("Canal D'Aire")[0].slice().reverse().slice(1)], width: 40, id: 'la-bassee-canal', name: 'The La Bassée canal, the north flank of the attack' },
  { path: deule, width: 40, id: 'haute-deule-canal', name: 'The Haute Deûle canal, the objective of the First Army' },
];
const britishLine = { side: BR, style: 'trench', width: 30, id: 'british-front-line', name: 'The British front line of 25 September',
  path: [[2.7795, 50.4425], [2.7725, 50.4515], [2.7680, 50.4620], [2.7740, 50.4750], [2.7800, 50.4860], [2.7725, 50.4970], [2.7700, 50.5060], [2.7665, 50.5150], [2.7650, 50.5215]] };
const germanFront = { side: GE, style: 'trench', width: 30, id: 'german-front-line', name: 'The German front position, the 117th and 14th Divisions',
  path: [[2.7840, 50.4425], [2.7770, 50.4515], [2.7725, 50.4620], [2.7785, 50.4750], [2.7845, 50.4860], [2.7770, 50.4970], [2.7745, 50.5060], [2.7710, 50.5150], [2.7695, 50.5215]] };
const secondPosition = { side: GE, style: 'trench', width: 30, id: 'german-second-position', name: 'The German second position, from Cité Saint-Laurent past Bois Hugo and Hulluch to Haisnes',
  path: [[2.8150, 50.4410], [2.8200, 50.4520], [2.8215, 50.4600], [2.8180, 50.4720], [2.8150, 50.4830], [2.8090, 50.4950], [2.8040, 50.5060], [2.8010, 50.5150]] };
const works = [britishLine, germanFront, secondPosition];
const lensRoad = { side: 'neutral', width: 20, id: 'lens-la-bassee-road', name: 'The Lens – La Bassée road',
  path: [[2.8300, 50.4340], [2.8195, 50.4470], [2.8150, 50.4600], [2.8120, 50.4720], [2.8090, 50.4840], [2.8045, 50.4960], [2.7995, 50.5080], [2.7985, 50.5240]] };

const SOURCES = {
  edmonds: 'J. E. Edmonds, Military Operations, France and Belgium, 1915, vol. II, Macmillan 1928',
  wikipedia: 'Wikipedia, Battle of Loos',
  nam: 'National Army Museum, Battle of Loos',
  falkenhayn: 'E. von Falkenhayn, General Headquarters 1914-1916 and its Critical Decisions, Hutchinson 1919',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1914-1915/.plans/loos-1915.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the gas, 25 September: the six divisions attack behind the chlorine; by night they stand short of the
// second position, and the reserve comes up into the Loos valley ---
const P1 = 'loos-the-gas';
writePlan(page(`031-${P1}`, 'Loos: the gas', '25 September 1915', '1915-09-25', ['edmonds', 'nam', 'wikipedia', 'falkenhayn']), {
  bbox,
  emblem: {
    water, works: [...works, lensRoad],
    units: [
      unit(BR, 'light', [2.7655, 50.4560], 1300, 290, EAST, 'special-companies', 'Royal Engineers Special Companies, releasing chlorine from cylinders in the front line at 5.50 a.m.'),
      unit(BR, 'light', [2.7715, 50.4790], 1300, 290, EAST, 'special-companies', 'Royal Engineers Special Companies, releasing chlorine from cylinders in the front line at 5.50 a.m.'),
      unit(BR, 'light', [2.7650, 50.5040], 1000, 290, EAST, 'special-companies', 'Royal Engineers Special Companies, releasing chlorine from cylinders in the front line at 5.50 a.m.'),
      unit(BR, 'infantry', [2.7895, 50.4465], 1300, 300, 150, '47th-division', '47th Division (IV Corps, Rawlinson): the flank facing Lens by the Double Crassier'),
      unit(BR, 'infantry', [2.8040, 50.4560], 1200, 400, EAST, '15th-division', '15th Division (IV Corps, Rawlinson): through Loos and over Hill 70, held below the Hill 70 redoubt'),
      unit(BR, 'infantry', [2.8085, 50.4690], 900, 350, EAST, '1st-division', '1st Division (IV Corps, Rawlinson): up to the Lens – La Bassée road north of Loos'),
      unit(BR, 'infantry', [2.7975, 50.4910], 1000, 350, EAST, '7th-division', '7th Division (I Corps, Gough): reached the road at the Quarries, lost them in the night'),
      unit(BR, 'infantry', [2.7855, 50.5040], 1300, 400, EAST, '9th-division', '9th Division (I Corps, Gough) under George Thesiger: the Hohenzollern Redoubt, Fosse 8 and the Dump'),
      unit(BR, 'infantry', [2.7605, 50.5150], 1100, 300, EAST, '2nd-division', '2nd Division (I Corps, Gough): back in its own trenches by the canal'),
      unit(BR, 'infantry', [2.7925, 50.4720], 1000, 400, EAST, '21st-division', '21st Division (XI Corps, New Army): up into the Loos valley in the night, wet and tired'),
      unit(BR, 'infantry', [2.7905, 50.4815], 900, 400, EAST, '24th-division', '24th Division (XI Corps, New Army): up beside the 21st in the night'),
      unit(GE, 'infantry', [2.8265, 50.4470], 1200, 300, 290, '117th-division', '117th Division (IV Corps, Sixt von Armin): three regiments, driven from the front between the Double Crassier and Loos'),
      unit(GE, 'infantry', [2.8235, 50.4655], 1300, 300, WEST, 'local-reserves', 'Local reserve battalions manning the second position: the Hill 70 redoubt retaken in the afternoon'),
      unit(GE, 'infantry', [2.8165, 50.4885], 1300, 300, WEST, 'local-reserves', 'Local reserve battalions manning the second position at Hulluch and before Cité Saint-Élie'),
      unit(GE, 'infantry', [2.7985, 50.5055], 900, 300, WEST, '14th-division', '14th Division (VII Corps): its 16th Regiment and 11th Jäger Battalion, from the Vermelles – Hulluch road to the canal'),
      unit(GE, 'infantry', [2.7790, 50.5185], 800, 300, WEST, '14th-division', '14th Division (VII Corps): its 16th Regiment and 11th Jäger Battalion, from the Vermelles – Hulluch road to the canal'),
      unit(GE, 'infantry', [2.8500, 50.5335], 700, 300, WEST, '2nd-guard-reserve-division', '2nd Guard Reserve Division, the near reserve, from about Allennes north of the canal'),
    ],
    arrows: [
      arrow(GAS, [[2.7720, 50.4530], [2.7790, 50.4560], [2.7870, 50.4580]], 300, 'gas-cloud', 'Chlorine carries over the German trenches before Loos'),
      arrow(GAS, [[2.7860, 50.4810], [2.7810, 50.4805], [2.7720, 50.4800]], 260, 'gas-blowback', 'In the centre the gas floats back onto the British trenches', 'dashed'),
      arrow(BR, [[2.7760, 50.4600], [2.7930, 50.4590], [2.8090, 50.4520], [2.8140, 50.4450]], 140, '15th-division-attack', 'The 15th Division takes Loos and crosses Hill 70, drifting south-east towards Cité Saint-Laurent'),
      arrow(BR, [[2.7300, 50.4790], [2.7550, 50.4770], [2.7820, 50.4760]], 140, 'xi-corps-march', 'The 21st and 24th Divisions come up from Nœux-les-Mines and Beuvry'),
      arrow(GE, [[2.8160, 50.4930], [2.8080, 50.4930], [2.8010, 50.4915]], 120, 'quarries-counter-attack', 'In the night a German counter-attack takes the Quarries back'),
    ],
    clashes: [{ at: [2.8150, 50.4570], size: 250 }, { at: [2.8030, 50.4915], size: 220 }, { at: [2.7920, 50.5050], size: 220 }],
  },
  markers: {
    [`${P1}-rawlinson`]: mark([2.7980, 50.4640], 'Rawlinson', 'IV Corps: 47th, 15th, 1st Divisions', BR),
    [`${P1}-gough`]: mark([2.7880, 50.4950], 'Gough', 'I Corps: 7th, 9th, 2nd Divisions', BR),
    [`${P1}-sixt-von-armin`]: mark([2.8400, 50.4560], 'Sixt von Armin', 'German IV Corps', GE),
    [`${P1}-loos`]: mark([2.7942, 50.4583], 'Loos', 'Taken shortly after 8 a.m.', BR, 'map-pin'),
    [`${P1}-hill-70`]: mark([2.8166, 50.4617], 'Hill 70', 'Redoubt retaken by the Germans', GE, 'mountain'),
    [`${P1}-hohenzollern`]: mark([2.7770, 50.5020], 'Hohenzollern Redoubt', 'Taken by the 9th Division', BR, 'crosshair'),
  },
});

// --- 2. the reserves, 26 September – 13 October: the 21st and 24th thrown back from the wire, Fosse 8 lost, the
// French take over Loos, the attack of 8 October beaten off, the last fight for the Hohenzollern Redoubt ---
const P2 = 'loos-the-reserves';
writePlan(page(`032-${P2}`, 'Loos: the reserves', '26 September – 13 October 1915', '1915-09-26', ['edmonds', 'wikipedia', 'nam']), {
  bbox,
  emblem: {
    water, works: [...works, lensRoad],
    units: [
      unit(FR, 'infantry', [2.8030, 50.4520], 1500, 400, 110, 'french-ix-corps', 'French IX Corps (Tenth Army): takes over Loos and Hill 70 from 30 September to 3 October'),
      unit(BR, 'infantry', [2.8110, 50.4655], 700, 300, EAST, '1st-division', '1st Division: beats off the German attack of 8 October beside the French'),
      unit(BR, 'infantry', [2.8060, 50.4765], 900, 300, EAST, 'guards-division', 'Guards Division (XI Corps): relieves the 21st and 24th; takes the Chalk Pit on 27 September'),
      unit(BR, 'infantry', [2.7860, 50.4560], 900, 300, EAST, '15th-division', '15th Division with the 62nd Brigade: fails to retake the Hill 70 redoubt on 26 September'),
      unit(BR, 'infantry', [2.7860, 50.4690], 1000, 350, EAST, '21st-division', '21st Division (New Army): thrown back from the wire to Lone Tree ridge'),
      unit(BR, 'infantry', [2.7880, 50.4800], 900, 350, EAST, '24th-division', '24th Division (New Army): thrown back from the wire before Hulluch'),
      unit(BR, 'infantry', [2.7970, 50.4895], 800, 300, EAST, 'october-attack', 'British infantry of the attack of 13 October on the Quarries'),
      unit(BR, 'infantry', [2.7655, 50.4985], 800, 300, EAST, 'october-attack', 'British infantry of the attack of 13 October on the Hohenzollern Redoubt'),
      unit(GE, 'infantry', [2.8240, 50.4700], 1500, 300, WEST, 'local-reserves', 'Local reserves in the second position: counter-attack through Bois Hugo'),
      unit(GE, 'infantry', [2.7830, 50.5045], 700, 300, WEST, 'local-reserves', 'Local reserves: retake the rest of the Hohenzollern Redoubt on 3 October'),
      unit(GE, 'infantry', [2.7920, 50.5090], 800, 300, WEST, '14th-division', 'German troops of the north flank: retake Fosse 8 and the Dump on 27 September'),
      unit(GE, 'infantry', [2.8235, 50.4545], 1300, 300, 290, '8th-division', 'German counter-attack of 8 October to retake Loos: some four hundred yards gained by the Double Crassier'),
      unit(GE, 'infantry', [2.8420, 50.4840], 1200, 450, WEST, 'guard-corps', 'Guard Corps, two divisions from the East: sent in piecemeal, most of it drawn to Vimy'),
    ],
    arrows: [
      arrow(BR, [[2.7905, 50.4740], [2.8030, 50.4760], [2.8150, 50.4780]], 160, 'xi-corps-attack', 'The 21st and 24th Divisions cross the Lens – La Bassée road to the uncut wire, 26 September'),
      arrow(BR, [[2.8120, 50.4720], [2.8010, 50.4700], [2.7920, 50.4700]], 140, 'xi-corps-retreat', 'The 21st and 24th Divisions fall back under fire from both flanks', 'dashed'),
      arrow(GE, [[2.8020, 50.5130], [2.7960, 50.5080], [2.7880, 50.5060]], 120, 'fosse-8-counter-attack', 'German counter-attacks retake Fosse 8 and the Dump, 27 September'),
      arrow(GE, [[2.8200, 50.4510], [2.8080, 50.4470], [2.7950, 50.4440]], 140, 'october-8-attack', 'The German attack of 8 October between the Double Crassier, Hill 70 and Chalk Pit Wood'),
      arrow(BR, [[2.7680, 50.4990], [2.7715, 50.4998], [2.7745, 50.5005]], 120, 'october-13-attack', 'The British attack the Hohenzollern Redoubt again, 13 October'),
    ],
    clashes: [{ at: [2.8165, 50.4775], size: 230 }, { at: [2.7895, 50.5065], size: 200 }, { at: [2.7990, 50.4460], size: 230 }, { at: [2.7745, 50.4995], size: 160 }],
  },
  markers: {
    [`${P2}-thesiger`]: mark([2.7860, 50.5120], 'Thesiger', 'Killed, 27 September', BR, 'skull'),
    [`${P2}-haig`]: mark([2.7780, 50.4900], 'Haig', 'First Army', BR),
    [`${P2}-sixt-von-armin`]: mark([2.8390, 50.4600], 'Sixt von Armin', 'German IV Corps', GE),
    [`${P2}-loos`]: mark([2.7942, 50.4583], 'Loos', 'Held by the French from 3 October', FR, 'map-pin'),
    [`${P2}-hohenzollern`]: mark([2.7770, 50.5020], 'Hohenzollern Redoubt', 'Retaken by the Germans, 3 October', GE, 'crosshair'),
  },
});

console.log('loos-1915: bbox', JSON.stringify(bbox), 'phase pages', `031-${P1}`, `032-${P2}`);
