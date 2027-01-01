// Writes the three phase pages of the battle of Bloody Ridge, 18 August to 5 September 1951: page.yaml and
// markers.yaml. Change them here and run it again, from the repo root:
//   node content/korea-hills-and-talks-1951-1952/.plans/bloody-ridge-1951.mjs
//
// The plan is .plan/010-talks-and-ridges/battles/bloody-ridge-1951.yaml. The field has no river and no lake.
//
// Frame: origin at Hill 940, u metres north and w metres east of it. The peaks stand where zones.mjs and pages010.mjs
// have them. Hills 710 and 731 share one marker halfway between their two sites, since no source says which is the
// western one. Worun-ri is the village of OpenStreetMap today. Heartbreak Ridge has its marker on its southern peak,
// Hill 894. A block that holds a hill stands just beside the hill's marker, so that neither covers the other.
//
// No source gives a width or a unit by coordinates: every width and depth is chosen to read on the map. The plan marks
// as reconstructions the counterattack from the north and the North Koreans back on Hill 773 (phase 2), and the 38th
// Regiment in the east and the 23rd in the west (phase 3). Ours too: the place of the guns, the course of every arrow,
// and the western way of the South Korean company round Hill 983.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/010-talks-and-ridges';
const S = 'south-korea', N = 'north-korea', A = 'usa';

const f = frame([128.0228, 38.254], 0), P = f.p;
const SITE = {
  983: [128.0105, 38.2513], 940: [128.0228, 38.254], 773: [128.034, 38.254],
  '710-731': [128.0228, 38.24225], worunri: [128.036, 38.2369], heartbreak: [128.0163, 38.2893],
};

const unit = (side, type, u, w, width, depth, facing, id, name) => ({ side, type, at: P(u, w), width, depth, facing, id, name });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, color, icon = 'mountain', note) => ({ lnglat, icon, color, label, ...(note ? { note } : {}) });
const peaks = page => Object.fromEntries([983, 940, 773].map(h => [`${page}-hill-${h}`, mark(SITE[h], `Hill ${h}`, N)]));

const SOURCES = {
  gibby: 'B. R. Gibby, Fire and Maneuver: the 2nd Infantry Division at the Punchbowl, West Point',
  hermes: 'W. G. Hermes, Truce Tent and Fighting Front, US Army official history, ch. V',
  gugeler: 'R. A. Gugeler, Combat Actions in Korea, US Army, ch. 16',
  miller: 'J. Miller, O. J. Carroll and M. E. Tackley, Korea 1951–1953, US Army, ch. VI',
  park: 'Park Jae-gwang, the battle of Bloody Ridge, Encyclopedia of Korean Culture, in Korean',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, from, to, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-hills-and-talks-1951-1952/.plans/bloody-ridge-1951.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: { from: ${from}, to: ${to} }`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the climb: the North Koreans on their hills, the South Koreans dug in below Hill 983, and the ways they took ---
writePlan(page('040-bloody-ridge-the-climb', 'Bloody Ridge: The Climb', '18 – 25 August 1951', '1951-08-18', '1951-08-25', ['gibby', 'gugeler', 'hermes', 'park']), {
  bbox: f.box([[-3300, -2300], [1750, 2300]], 0),
  emblem: {
    units: [
      unit(N, 'infantry', -40, -1075, 560, 220, 180, 'north-koreans-on-hill-983', 'North Koreans on Hill 983, surprised from behind on 22 August; the hill is lost by 25 August at the latest'),
      unit(N, 'infantry', 260, 0, 560, 220, 180, 'north-koreans-on-hill-940', 'North Koreans on Hill 940, which the South Korean 36th Regiment takes'),
      unit(N, 'infantry', 260, 979, 560, 220, 180, 'north-koreans-on-hill-773', 'North Koreans on Hill 773, which the South Korean 36th Regiment takes'),
      unit(N, 'infantry', 1350, 200, 1100, 280, 180, 'north-korean-reserve', 'North Korean reserves behind the ridge, ready to counterattack'),
      unit(S, 'infantry', -980, -250, 800, 260, 0, 'south-korean-36th-regiment', 'The South Korean 36th Regiment, dug in beyond Hills 710 and 731 after the first day'),
      unit(S, 'infantry', 640, -1075, 320, 180, 180, 'south-korean-company', 'A company of the South Korean 36th Regiment, behind Hill 983 on 22 August'),
      unit(A, 'artillery', -2850, 1500, 900, 260, 0, 'us-artillery', 'American guns: nine battalions behind the attack by one count, seven over the whole battle by another'),
    ],
    arrows: [
      arrow(A, [[-2650, 1500], [-1700, 1450], [-800, 1300]], 200, 'us-artillery', 'American guns fire in support of the attack', 'fire'),
      arrow(S, [[-3000, -500], [-2100, -560], [-1160, -420]], 130, 'south-korean-36th-regiment', 'The South Korean 36th Regiment climbs towards Hill 983 and has Hills 710 and 731, 18 August'),
      arrow(S, [[-960, 180], [-820, 520], [-500, 830], [-130, 950]], 110, 'south-korean-36th-regiment', 'The South Korean 36th Regiment turns to the eastern end of the ridge'),
      arrow(S, [[-190, 800], [-260, 480], [-140, 110]], 90, 'south-korean-36th-regiment', 'The South Korean 36th Regiment takes Hills 773 and 940'),
      arrow(S, [[-830, -670], [-600, -1700], [100, -1950], [560, -1290]], 80, 'south-korean-company', 'A South Korean company comes round behind Hill 983, 22 August'),
    ],
    clashes: [{ at: P(310, -1075), size: 200 }],
  },
  markers: {
    ...peaks('bloody-ridge-the-climb'),
    'bloody-ridge-the-climb-hills-710-and-731': mark(SITE['710-731'], 'Hills 710 and 731', N),
    'bloody-ridge-the-climb-ruffner': mark(P(-2850, 650), 'Clark Ruffner', A, 'user', 'Commands the US 2nd Division'),
  },
});

// --- 2. the counterattack: the blocks stand where each unit attacks or is stopped, 26 to 30 August ---
writePlan(page('050-bloody-ridge-the-counterattack', 'Bloody Ridge: The Counterattack', '26 – 30 August 1951', '1951-08-26', '1951-08-30', ['gugeler', 'gibby', 'hermes', 'miller', 'park']), {
  bbox: f.box([[-2450, -2300], [1400, 2500]], 0),
  emblem: {
    units: [
      unit(N, 'infantry', 560, -1075, 900, 260, 180, 'north-korean-reserve', 'North Korean reserves, who counterattack in strength on 26 August'),
      unit(N, 'infantry', 260, 0, 560, 220, 180, 'north-koreans-on-hill-940', 'North Koreans on Hill 940, whose fire stops two American battalions on 30 August'),
      unit(N, 'infantry', 260, 979, 560, 220, 180, 'north-koreans-on-hill-773', 'North Koreans on Hill 773, by 28 August'),
      unit(S, 'infantry', -1250, -1550, 800, 260, 0, 'south-korean-36th-regiment', 'The South Korean 36th Regiment, driven off Hill 983 on 26 August'),
      unit(A, 'infantry', -680, -270, 440, 220, 0, 'us-9th-regiment-2nd-battalion', 'The 2nd Battalion of the US 9th Regiment, stopped below Hill 940 on 30 August; two of its companies fail against Hill 983 on 26 August'),
      unit(A, 'infantry', -680, 270, 440, 220, 0, 'us-9th-regiment-1st-battalion', 'The 1st Battalion of the US 9th Regiment under Gaylord Bishop, stopped below Hill 940 on 30 August and ordered back'),
      unit(A, 'infantry', -60, 2050, 440, 220, 270, 'us-9th-regiment-3rd-battalion', 'The 3rd Battalion of the US 9th Regiment, which does not reach Hill 773 on 28 August'),
    ],
    arrows: [
      arrow(N, [[400, -1075], [150, -1085], [-170, -1075]], 150, 'north-korean-reserve', 'The North Koreans counterattack Hill 983, 26 August'),
      arrow(S, [[-470, -1180], [-750, -1300], [-1090, -1480]], 110, 'south-korean-36th-regiment', 'The South Koreans are driven off Hill 983, 26 August', 'dashed'),
      arrow(S, [[-1410, -1550], [-1850, -1450], [-2300, -1100]], 110, 'south-korean-36th-regiment', 'Parts of the South Korean 36th Regiment break and run, 27 August or the night after it', 'dashed'),
      arrow(A, [[-120, -150], [-170, -500], [-270, -930]], 90, 'us-9th-regiment-2nd-battalion', 'The 2nd Battalion attacks Hill 983 from Hill 940 and fails, 27 August; that evening it goes back to Worun-ri'),
      arrow(A, [[-1750, -300], [-1300, -300], [-820, -270]], 110, 'us-9th-regiment-2nd-battalion', 'The 2nd Battalion attacks straight north, 30 August'),
      arrow(A, [[-1750, 300], [-1300, 300], [-820, 270]], 110, 'us-9th-regiment-1st-battalion', 'The 1st Battalion attacks straight north, 30 August'),
      arrow(A, [[-50, 1910], [-30, 1650], [-10, 1350]], 110, 'us-9th-regiment-3rd-battalion', 'The 3rd Battalion attacks along the ridge from the east, 28 August'),
      arrow(A, [[-310, 2050], [-1000, 1950], [-1700, 1400]], 90, 'us-9th-regiment-3rd-battalion', 'The 3rd Battalion falls back to Worun-ri after a surprise attack in the night', 'dashed'),
    ],
  },
  markers: {
    ...peaks('bloody-ridge-the-counterattack'),
    'bloody-ridge-the-counterattack-worun-ri': mark(SITE.worunri, 'Worun-ri', A, 'house'),
    'bloody-ridge-the-counterattack-ruffner': mark(P(-2150, 0), 'Clark Ruffner', A, 'user', 'Commands the US 2nd Division'),
  },
});

// --- 3. round both sides: the 1st Battalion before Hill 773, two regiments beside the ridge, and the way north ---
writePlan(page('060-bloody-ridge-round-both-sides', 'Bloody Ridge: Round Both Sides', '31 August – 5 September 1951', '1951-08-31', '1951-09-05', ['gugeler', 'hermes', 'gibby', 'park']), {
  bbox: f.box([[-1400, -2900], [4250, 3100]], 0),
  emblem: {
    units: [
      unit(N, 'infantry', -40, -1075, 560, 220, 180, 'north-koreans-on-hill-983', 'North Koreans on Hill 983, who leave it and go north'),
      unit(N, 'infantry', 260, 0, 560, 220, 180, 'north-koreans-on-hill-940', 'North Koreans on Hill 940, who fire on the Americans before Hill 773, then leave and go north'),
      unit(N, 'infantry', 350, 979, 440, 220, 90, 'north-koreans-on-hill-773', 'North Koreans on Hill 773, which they lose on 3 September'),
      unit(A, 'infantry', 0, 1950, 440, 240, 270, 'us-9th-regiment-1st-battalion', 'The 1st Battalion of the US 9th Regiment under Gaylord Bishop, which attacks Hill 773 from the east'),
      unit(A, 'infantry', 350, 2650, 700, 280, 0, 'us-38th-regiment', 'Parts of the US 38th Regiment, attacking beside the ridge to cut it off'),
      unit(A, 'infantry', 0, -2350, 800, 280, 0, 'us-23rd-regiment', 'Parts of the US 23rd Regiment, attacking beside the ridge to cut it off'),
    ],
    arrows: [
      arrow(A, [[-20, 1800], [20, 1500], [0, 1150]], 110, 'us-9th-regiment-1st-battalion', 'The 1st Battalion takes one bunker after another, and the top of Hill 773 on 3 September'),
      arrow(A, [[0, 979], [0, 490], [0, 0], [-150, -540], [-290, -990]], 110, 'us-9th-regiment-1st-battalion', 'The 1st Battalion walks over Hills 940 and 983 almost without a fight, 5 September'),
      arrow(N, [[330, 320], [780, 850], [330, 1830]], 110, 'north-koreans-on-hill-940', 'The North Koreans fire from Hill 940', 'fire'),
      arrow(A, [[520, 2650], [1200, 2500], [1900, 2100]], 150, 'us-38th-regiment', 'Parts of the US 38th Regiment attack along the hills beside the ridge'),
      arrow(A, [[170, -2350], [900, -2280], [1650, -1950]], 150, 'us-23rd-regiment', 'Parts of the US 23rd Regiment attack along the hills beside the ridge'),
      arrow(N, [[420, 50], [1700, 150], [3350, -250]], 110, 'north-koreans-on-hill-940', 'The North Koreans leave Hill 940 for Heartbreak Ridge', 'dashed'),
      arrow(N, [[120, -1075], [1500, -1050], [3350, -800]], 110, 'north-koreans-on-hill-983', 'The North Koreans leave Hill 983 for Heartbreak Ridge', 'dashed'),
    ],
  },
  markers: {
    ...peaks('bloody-ridge-round-both-sides'),
    'bloody-ridge-round-both-sides-heartbreak-ridge': mark(SITE.heartbreak, 'Heartbreak Ridge', N),
    'bloody-ridge-round-both-sides-deshazo': mark(P(-900, 1900), 'Thomas DeShazo', A, 'user', 'Leads the US 2nd Division from 1 September'),
    'bloody-ridge-round-both-sides-byers': mark(P(-950, -1950), 'Clovis Byers', A, 'user', 'Commands the US X Corps'),
  },
});
