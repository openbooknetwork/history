// Writes the three phase pages of the Somme: the Ridge, 14 July – September 1916: page.yaml, markers.yaml. Change
// them here and run it again: `node content/ww1-verdun-and-the-somme/.plans/somme-ridge-1916.mjs` from the repo root.
//
// The plan is .plan/050-the-summer/battles/somme-ridge-1916.yaml. No river, stream or lake runs through the field,
// so it has no water and no ground file. Every strength in the plan is unknown, so no unit's name gives one, and
// every width is chosen to read on the map: a division's front of about 1 km, a brigade's of a few hundred metres.
//
// Places. Longueval, Delville Wood, High Wood, Bazentin-le-Petit and Pozières are the points of the lead page's
// markers (pages050.mjs, from zones.mjs). No source of the story gives coordinates for the others, so they are
// placed from the ground as it is today, in metres east (x) and north (y) of the origin:
//   Bazentin-le-Grand about [-2400, 500] of Longueval, Bazentin-le-Petit Wood about [-3900, 850], the north edge of
//   Mametz Wood about [-4000, 200], Marlboro' Wood about [-2000, -500], the north-west corner of Bernafay Wood about
//   [-1300, -1100], Trônes Wood about [-150, -1800]; Mouquet Farm about [-1400, 1330] of Pozières, the O.G. Lines
//   about 700 and 950 m east of it, and the Albert–Bapaume road through Pozières on a bearing of about 52°.
// The German second position is drawn from Delville Wood west to Bazentin-le-Petit Wood (050.7) along the south
// edge of Longueval and of the Bazentins; the Switch Line across the north of High Wood (050.17, 050.22). Their
// course between those points is a reconstruction.
//
// Reconstructions (the plan's, or chosen here where the plan gives no place), which no text speaks of:
// - the 2nd Indian Cavalry Division's waiting place behind the line (the plan: reconstruction); its arrow starts
//   south of the line;
// - the 1st Division's place on the left flank, west of Mametz Wood (050.14 gives "the left flank" only);
// - where the German divisions stand round Delville Wood, but for the 24th Reserve Division's south-east and the
//   8th Division's north and north-east (050.20);
// - the 117th Division falling back to the north edge of Pozières and the O.G. Lines, IX Corps making the
//   counter-attack of 7 August, and the 2nd Australian Division pushing towards Mouquet Farm (the plan: each a
//   reconstruction); the Canadian Corps' place, on the way to Mouquet Farm.
//
// The first two phases share one bbox on the ground of 14 July; the third lies about 6 km west, on the road at
// Pozières, and has its own.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/050-the-summer';
const BR = 'britain', DE = 'germany';
const N = 0, S = 180;

// A frame whose points are given as [east, north] in metres.
function field(origin) {
  const f = frame(origin, 0);
  const P = (x, y) => f.p(y, x);
  return {
    P,
    path: pts => pts.map(([x, y]) => P(x, y)),
    box: (sw, ne) => f.box([[sw[1], sw[0]], [ne[1], ne[0]]]),
    unit: (side, type, x, y, width, depth, facing, id, name, extra = {}) =>
      ({ side, type, at: P(x, y), width, depth, facing, id, name, ...extra }),
    arrow: (side, pts, width, id, name, style) =>
      ({ side, path: pts.map(([x, y]) => P(x, y)), width, id, name, ...(style ? { style } : {}) }),
    mark: (x, y, label, note, color, icon = 'user') => ({ lnglat: P(x, y), icon, color, label, note }),
  };
}

const SOURCES = {
  bazentin: 'Battle of Bazentin Ridge, Wikipedia: https://en.wikipedia.org/wiki/Battle_of_Bazentin_Ridge',
  delville: 'Battle of Delville Wood, Wikipedia: https://en.wikipedia.org/wiki/Battle_of_Delville_Wood',
  pozieres: 'Battle of Pozières, Wikipedia: https://en.wikipedia.org/wiki/Battle_of_Pozi%C3%A8res',
  somme: 'Battle of the Somme, Wikipedia: https://en.wikipedia.org/wiki/Battle_of_the_Somme',
  philpott: 'William Philpott, Somme, Battles of, 1914-1918-online: https://encyclopedia.1914-1918-online.net/article/somme-battles-of/',
  warfare: 'Warfare 1914-1918, 1914-1918-online: https://encyclopedia.1914-1918-online.net/article/warfare-1914-1918-1-1/',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-verdun-and-the-somme/.plans/somme-ridge-1916.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// ---------- the ground of 14 July: origin at Longueval ----------
const E = field([2.804, 50.0262]);
const eastBox = E.box([-6000, -2400], [2600, 2700]);
const secondPosition = {
  side: DE, style: 'trench', width: 40, id: 'second-position',
  path: E.path([[900, -150], [300, -300], [-1000, -250], [-2400, 150], [-3300, 450], [-4400, 500]]),
  name: 'The German second position, from Delville Wood west to Bazentin-le-Petit Wood',
};
const switchLine = {
  side: DE, style: 'trench', width: 40, id: 'switch-line',
  path: E.path([[-3600, 2300], [-2300, 2050], [-1350, 1800], [-300, 1750], [700, 1950]]),
  name: 'The Switch Line, through the north of High Wood',
};

// --- 1. Bazentin, 14 July ---
writePlan(page('021-the-ridge-bazentin', 'The Ridge: Bazentin', '14 July 1916', '1916-07-14',
  ['bazentin', 'somme', 'philpott', 'warfare']), {
  bbox: eastBox,
  emblem: {
    kind: 'battle-plan',
    works: [secondPosition, switchLine],
    units: [
      E.unit(BR, 'infantry', 300, -1750, 800, 220, 90, '18th-division', '18th (Eastern) Division under Ivor Maxse, the right flank on the east face of Trônes Wood'),
      E.unit(BR, 'infantry', -300, -160, 800, 220, N, '9th-division', '9th (Scottish) Division under William Furse, in the south end of Longueval'),
      E.unit(BR, 'infantry', -1750, -150, 1200, 250, N, '3rd-division', '3rd Division under Aylmer Haldane, on the second position towards Bazentin-le-Grand'),
      E.unit(BR, 'infantry', -3000, 800, 1000, 250, N, 'gb-7th-division', '7th Division under Herbert Watts, in Bazentin-le-Petit'),
      E.unit(BR, 'infantry', -1450, 1390, 450, 240, N, 'gb-7th-division', 'Infantry of the 7th Division, dug in across the middle of High Wood'),
      E.unit(BR, 'infantry', -4150, 850, 900, 250, N, '21st-division', '21st Division under David Campbell, at Bazentin-le-Petit Wood'),
      E.unit(BR, 'infantry', -5300, 300, 800, 250, 315, '1st-division', '1st Division, the left flank'),
      E.unit(BR, 'cavalry', -650, 1150, 600, 240, N, '2nd-indian-cavalry-division', '2nd Indian Cavalry Division under Henry Macandrew, come up to High Wood late in the day'),
      E.unit(DE, 'infantry', 50, 500, 500, 240, S, 'bir-16', 'A Bavarian infantry regiment, the 16th, holding the north of Longueval'),
    ],
    arrows: [
      E.arrow(BR, [[-400, -1500], [-350, -900], [-300, -320]], 120, '9th-division-attack', 'The 9th (Scottish) Division attacks into Longueval behind the creeping barrage'),
      E.arrow(BR, [[-1950, -1150], [-1850, -650], [-1750, -320]], 120, '3rd-division-attack', 'The 3rd Division attacks up the slope onto the second position'),
      E.arrow(BR, [[-3300, -250], [-3150, 250], [-3000, 630]], 120, 'gb-7th-division-attack', 'The 7th Division takes the second position and Bazentin-le-Petit'),
      E.arrow(BR, [[-1500, -2200], [-1100, -900], [-750, 400], [-650, 1000]], 110, 'cavalry-advance', 'The 2nd Indian Cavalry Division comes up to High Wood in the evening'),
      E.arrow(DE, [[-3000, 1150], [-2900, 1700], [-2700, 2150]], 100, 'bir-16-retreat', 'The Bavarian 16th regiment is driven off the second position and out of Bazentin-le-Petit', 'dashed'),
    ],
    clashes: [{ at: E.P(-50, 250), size: 220 }, { at: E.P(-1450, 1680), size: 200 }],
  },
  markers: {
    'the-ridge-bazentin-longueval': E.mark(150, 60, 'Longueval', 'The 9th Division takes its south end', BR, 'flag'),
    'the-ridge-bazentin-high-wood': E.mark(-1350, 1525, 'High Wood', 'Open in the morning, lost by lateness', DE, 'trees'),
    'the-ridge-bazentin-bazentin-le-petit': E.mark(-3400, 1300, 'Bazentin-le-Petit', 'Taken and held by the 7th Division', BR, 'flag'),
    'the-ridge-bazentin-furse': E.mark(700, -650, 'Furse', '9th (Scottish) Division', BR),
    'the-ridge-bazentin-haldane': E.mark(-1750, -650, 'Haldane', '3rd Division', BR),
    'the-ridge-bazentin-watts': E.mark(-2700, 300, 'Watts', '7th Division', BR),
    'the-ridge-bazentin-macandrew': E.mark(150, 1100, 'Macandrew', '2nd Indian Cavalry Division', BR),
  },
});

// --- 2. the woods, 15 July – early September ---
writePlan(page('022-the-ridge-the-woods', 'The Ridge: the Woods', '15 July – September 1916', '1916-07-15',
  ['delville', 'bazentin', 'somme', 'philpott']), {
  bbox: eastBox,
  emblem: {
    kind: 'battle-plan',
    works: [secondPosition, switchLine],
    units: [
      E.unit(BR, 'infantry', -350, -350, 800, 220, N, '9th-division', '9th (Scottish) Division, in the south of Longueval'),
      E.unit(BR, 'infantry', 450, 150, 550, 350, 45, 'south-african-brigade', 'The South African brigade of the 9th (Scottish) Division, in Delville Wood from 15 to 20 July'),
      E.unit(BR, 'infantry', 900, 600, 320, 240, 45, '43rd-brigade', 'A battalion of the 43rd brigade, which takes the last German foothold in the wood at the end of August'),
      E.unit(BR, 'infantry', 1350, 1000, 500, 240, 45, '55th-division', '55th Division, dug in beyond the north-east edge of the wood on 5 September'),
      E.unit(BR, 'infantry', -1450, 700, 700, 220, N, 'gb-7th-division', '7th Division, back from High Wood on the night of 15 July'),
      E.unit(DE, 'infantry', 1700, -900, 700, 220, 315, '24th-reserve-division', '24th Reserve Division, counter-attacking from the south-east from 15 July'),
      E.unit(DE, 'infantry', 2200, 250, 700, 220, 270, '10th-bavarian-division', '10th Bavarian Division, counter-attacking the wood from 15 July'),
      E.unit(DE, 'infantry', 2000, 1500, 600, 220, 225, '12th-reserve-division', '12th Reserve Division, counter-attacking the wood from 15 July'),
      E.unit(DE, 'infantry', 600, 2300, 900, 220, S, 'de-8th-division', '8th Division with part of the 5th, the main attack of 18 July from the north and north-east'),
      E.unit(DE, 'infantry', -500, 1250, 600, 220, S, '3rd-guard-division', '3rd Guard Division, attacking the wood in the night of 17/18 July'),
      E.unit(DE, 'infantry', -1450, 1650, 500, 240, S, 'de-7th-division', 'German 7th Division with a battalion of the 8th, taking High Wood back'),
    ],
    arrows: [
      E.arrow(BR, [[-200, -100], [100, 0], [250, 100]], 100, 'south-african-entry', 'The South African brigade enters Delville Wood on 15 July'),
      E.arrow(DE, [[1450, -650], [1100, -350], [820, -80]], 110, '24th-reserve-attack', 'The 24th Reserve Division counter-attacks from the south-east'),
      E.arrow(DE, [[600, 2100], [600, 1300], [520, 450]], 120, 'de-8th-attack', 'The main German attack of 18 July, from the north'),
      E.arrow(BR, [[-1550, 850], [-1550, 1200], [-1450, 1550]], 100, 'gb-7th-high-wood', 'A brigade of the 7th Division attacks High Wood on 15 July and is stopped by the Switch Line'),
      E.arrow(DE, [[-1300, 2400], [-1350, 2100], [-1400, 1800]], 100, 'de-7th-retake', 'German battalions follow up and take High Wood back'),
    ],
    clashes: [{ at: E.P(500, 420), size: 240 }, { at: E.P(-1450, 1480), size: 200 }],
  },
  markers: {
    'the-ridge-the-woods-longueval': E.mark(-500, 50, 'Longueval', 'British by early September', BR, 'flag'),
    'the-ridge-the-woods-delville-wood': E.mark(430, -130, 'Delville Wood', 'Taken 15 July, held to 20 July', BR, 'trees'),
    'the-ridge-the-woods-high-wood': E.mark(-1350, 1525, 'High Wood', 'Retaken by the Germans, 15 July', DE, 'trees'),
    'the-ridge-the-woods-thackeray': E.mark(-150, 450, 'Thackeray', 'Leads the last South Africans out', BR),
  },
});

// ---------- Pozières: origin at the village, on the Albert–Bapaume road ----------
const W = field([2.7248, 50.04]);
const westBox = W.box([-3200, -1900], [2700, 2100]);
const ROAD = 52, rd = t => [t * Math.sin(ROAD * Math.PI / 180), t * Math.cos(ROAD * Math.PI / 180)];
const ogLines = [
  { side: DE, style: 'trench', width: 40, id: 'og-lines', path: W.path([[650, -700], [700, 0], [620, 800]]), name: 'The O.G. Lines, east of Pozières' },
  { side: DE, style: 'trench', width: 40, id: 'og-lines', path: W.path([[950, -650], [1000, 0], [900, 850]]), name: 'The O.G. Lines, east of Pozières' },
];
const road = { side: 'neutral', width: 30, id: 'albert-bapaume-road', path: W.path([rd(-3000), rd(3000)]), name: 'The Albert–Bapaume road' };

// --- 3. Pozières, 23 July – September ---
writePlan(page('023-the-ridge-pozieres', 'The Ridge: Pozières', '23 July – September 1916', '1916-07-23',
  ['pozieres', 'somme', 'philpott']), {
  bbox: westBox,
  emblem: {
    kind: 'battle-plan',
    works: [road, ...ogLines],
    units: [
      W.unit(BR, 'infantry', 150, -300, 900, 250, 322, '1st-australian-division', '1st Australian Division, in Pozières up to the road'),
      W.unit(BR, 'infantry', -1350, -500, 800, 250, 70, '48th-division', 'British 48th Division of X Corps, north of the road west of the village'),
      W.unit(BR, 'infantry', 850, 250, 300, 900, 70, '2nd-australian-division', '2nd Australian Division, on the O.G. Lines from 4 August'),
      W.unit(BR, 'infantry', -800, 1000, 800, 220, 315, 'canadian-corps', 'The Canadian Corps, relieving the Australians in September'),
      W.unit(DE, 'infantry', -250, 650, 600, 200, 142, '117th-division', 'Parts of the German 117th Division, driven to the north edge of the village'),
      W.unit(DE, 'infantry', 1750, 450, 400, 1000, 250, 'ix-corps', 'German IX Corps, east of the O.G. Lines'),
    ],
    arrows: [
      W.arrow(BR, [[300, -1500], [200, -1000], [150, -470]], 130, '1st-australian-attack', 'The 1st Australian Division attacks north in the night of 22/23 July'),
      W.arrow(BR, [[-1900, -900], [-1600, -700], [-1250, -650]], 100, '48th-attack', 'The 48th Division attacks the German trenches west of the village'),
      W.arrow(DE, [[100, 200], [450, 350], [800, 500]], 90, '117th-retreat', 'The Germans fall back into the O.G. Lines', 'dashed'),
      W.arrow(DE, [[1550, 50], [1300, 100], [1050, 150]], 100, 'ix-corps-counter-attack', 'The last German counter-attack, on 7 August, is beaten off'),
      W.arrow(BR, [[600, 700], [0, 1150], [-800, 1350], [-1250, 1350]], 110, '2nd-australian-push', 'The Australians push north along the ridge towards Mouquet Farm'),
    ],
    clashes: [{ at: W.P(1250, 200), size: 200 }],
  },
  markers: {
    'the-ridge-pozieres-pozieres': W.mark(0, 0, 'Pozières', 'Taken by the Australians, 23 July', BR, 'flag'),
    'the-ridge-pozieres-mouquet-farm': W.mark(-1420, 1600, 'Mouquet Farm', 'German strong point behind Thiepval', DE, 'flag'),
    'the-ridge-pozieres-gough': W.mark(-600, -1300, 'Gough', 'The Reserve Army', BR),
  },
});

console.log('somme-ridge-1916: east bbox', JSON.stringify(eastBox), 'west bbox', JSON.stringify(westBox));
