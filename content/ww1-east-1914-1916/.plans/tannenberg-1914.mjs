// Writes the three phase pages of the battle of Tannenberg, 26–30 August 1914: page.yaml and markers.yaml. Change
// them here and run it again: `node content/ww1-east-1914-1916/.plans/tannenberg-1914.mjs` from the repo root.
//
// The plan is .plan/020-tannenberg-and-rawa/battles/tannenberg-1914.yaml. The field is some 80 km across, so the
// units are drawn at the scale of corps and divisions, and placed by the places the plan's claims name. No line
// rests on a river or a lake the claims name, so the field has no water.
//
// Places, [lng, lat], from the coordinates of each place's English Wikipedia article under its name of today,
// fetched 18 December 2026 (.cache/battle-implementor-020-tannenberg-1914/coords.txt); the six towns the section
// shares are those of pages020.mjs. Jedwabno takes the coordinates of its gmina, whose seat it is.
//
// Reconstructions, which no text speaks of: the width and depth of every unit (all unknown); the 41st Infantry
// Division's place on 27–28 August, east of Gilgenburg, since Gross Gardienen has no coordinates in the sources;
// the place of the Russian XV and XIII Corps in the cauldron, drawn east of Frogenau between Tannenberg and
// Hohenstein; and the courses of all arrows, drawn straight between the places the claims name.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/020-tannenberg-and-rawa';

const P = {
  soldau: [20.1833, 53.2333], usdau: [20.1, 53.3333], seeben: [19.9833, 53.35], gilgenburg: [20.0333, 53.4333],
  tannenberg: [20.1358, 53.4961], frogenau: [20.0833, 53.5167], muhlen: [20.1939, 53.5119],
  hohenstein: [20.2833, 53.5833], osterode: [19.9667, 53.7], allenstein: [20.4942, 53.78],
  neidenburg: [20.425, 53.3583], muschaken: [20.6, 53.3667], willenberg: [20.9461, 53.3978],
  jedwabno: [20.7297, 53.5297], passenheim: [20.7908, 53.6478], ortelsburg: [21.0, 53.5667],
  bischofsburg: [20.9569, 53.8647], mlawa: [20.3667, 53.1167],
};
// A point `e` km east and `n` km north of a place.
const KM_LAT = 1 / 110.6, KM_LNG = 1 / (111.32 * Math.cos(53.5 * Math.PI / 180));
const at = (p, e = 0, n = 0) => [+(p[0] + e * KM_LNG).toFixed(4), +(p[1] + n * KM_LAT).toFixed(4)];

const unit = (side, type, lnglat, width, depth, facing, id, name, extra = {}) => ({ side, type, at: lnglat, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, ...(note ? { note } : {}) });
const town = (p, label, color = 'germany', icon = 'map-pin') => ({ lnglat: p, icon, color, label });

// The names of the units, the same on every phase.
const N = {
  // the plan gives Mlawa and Myszaniec as the columns' start (020.16); the texts name neither
  deI: "German I Corps under Hermann von François",
  de41: "German 41st Infantry Division, of Scholtz's XX Corps",
  de37: "German 37th Infantry Division, of Scholtz's XX Corps",
  de3r: 'German 3rd Reserve Division',
  deLw: 'German Landwehr division',
  deIR: 'German I Reserve Corps under Otto von Below',
  deXVII: 'German XVII Corps under August von Mackensen',
  ruI: 'Russian I Corps',
  ru2: 'Russian 2nd Infantry Division',
  ruXV: 'Russian XV Corps under Martos',
  ruXIII: 'Russian XIII Corps under Klyuev',
  ruVI: 'Russian VI Corps',
  ruRelief: 'Russian columns from the south, from Mlawa and Myszaniec',
};

const SOURCES = {
  wiki: 'Wikipedia, "Battle of Tannenberg".',
  ludendorff: 'Erich Ludendorff, My War Memories, 1914–1918, vol. 1 (1919).',
  hindenburg: 'Paul von Hindenburg, Out of My Life, tr. F. A. Holt (1920), ch. V.',
  knox: 'Alfred Knox, With the Russian Army 1914–1917, vol. 1 (1921), ch. II.',
  walsh: 'Stephen Walsh, "The Russian Army and the Conduct of Operations in 1914", British Journal for Military History 2:2 (2016).',
  nagornaja: 'Oxana Nagornaja, "Tannenberg, Battle of", in 1914-1918-online. International Encyclopedia of the First World War.',
  dowling: 'Timothy C. Dowling, "Eastern Front", in 1914-1918-online. International Encyclopedia of the First World War.',
  dhm: 'Deutsches Historisches Museum, LeMO, "Tannenberg 1914".',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-east-1914-1916/.plans/tannenberg-1914.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. Usdau, 26 August: François stands before Usdau, the XX Corps holds, the Russian right is broken ---
writePlan(page('020-tannenberg-usdau', 'Tannenberg: Usdau', '26 August 1914', '1914-08-26',
  ['wiki', 'ludendorff', 'hindenburg', 'walsh']), {
  bbox: [19.8, 53.2, 21.2, 53.97],
  emblem: {
    units: [
      unit('germany', 'infantry', at(P.usdau, -5.5, 1), 6000, 2600, 90, 'de-i-corps', `${N.deI}, only part of it come by train, west of Usdau`),
      unit('germany', 'infantry', at(P.gilgenburg, 5, -0.5), 5000, 2400, 135, 'de-41st-division', `${N.de41}, on the heights east of Gilgenburg`),
      unit('germany', 'infantry', at(P.gilgenburg, 8.5, 4.5), 5000, 2400, 135, 'de-37th-division', `${N.de37}, beside the 41st`),
      unit('germany', 'infantry', at(P.hohenstein, -6.5, -1.5), 5000, 2400, 135, 'de-3rd-reserve-division', `${N.de3r} under Curt von Morgen, west of Hohenstein`),
      unit('germany', 'infantry', at(P.osterode, 4, -3), 5000, 2400, 135, 'de-landwehr', `${N.deLw}, coming up near Osterode`),
      unit('germany', 'infantry', at(P.bischofsburg, -2, -9), 9000, 2500, 210, 'de-xvii-corps', `${N.deXVII}, driving south-west`),
      unit('germany', 'infantry', at(P.bischofsburg, -14, -6), 7000, 2500, 120, 'de-i-reserve-corps', `${N.deIR}, striking the VI Corps in flank and rear`),
      unit('russia', 'infantry', at(P.usdau, 4, -2.5), 6000, 2600, 300, 'ru-i-corps', `${N.ruI}, holding Usdau strongly`),
      unit('russia', 'infantry', at(P.gilgenburg, 10, -6), 5000, 2400, 315, 'ru-2nd-division', `${N.ru2}, falling back with heavy losses`),
      unit('russia', 'infantry', at(P.hohenstein, 0.5, -10), 8000, 2500, 315, 'ru-xv-corps', `${N.ruXV}, pressing north-west`),
      unit('russia', 'infantry', at(P.allenstein, 2, -18), 8000, 2500, 330, 'ru-xiii-corps', `${N.ruXIII}, marching on Allenstein`),
      unit('russia', 'infantry', at(P.ortelsburg, -1, 9), 7000, 2500, 0, 'ru-vi-corps', `${N.ruVI}, falling back towards Ortelsburg`),
    ],
    arrows: [
      arrow('germany', [at(P.usdau, -9, 2), at(P.usdau, -5.5, 1.5), at(P.usdau, -2, 0.5)], 900, 'de-i-corps-push', 'The German I Corps pushes forward against Usdau'),
      arrow('germany', [at(P.bischofsburg, 12, 9), at(P.bischofsburg, 5, 0), at(P.bischofsburg, -1, -6)], 1100, 'de-xvii-corps-drive', 'The German XVII Corps smashes through the VI Corps and drives south-west'),
      arrow('germany', [at(P.bischofsburg, -22, 2), at(P.bischofsburg, -17, -3), at(P.bischofsburg, -11, -7)], 1000, 'de-i-reserve-corps-strike', 'The German I Reserve Corps strikes the VI Corps in flank and rear'),
      arrow('russia', [at(P.bischofsburg, 1, -6), at(P.ortelsburg, 0, 16), at(P.ortelsburg, -1, 11)], 1000, 'ru-vi-corps-retreat', 'The Russian VI Corps falls back towards Ortelsburg', 'dashed'),
      arrow('russia', [at(P.allenstein, 4, -26), at(P.allenstein, 2.5, -21)], 1000, 'ru-xiii-corps-march', 'The Russian XIII Corps marches north-west on Allenstein'),
    ],
    clashes: [{ at: at(P.usdau, -1.5, 0.5), size: 1500 }, { at: at(P.gilgenburg, 7.5, -3.5), size: 1500 }, { at: at(P.bischofsburg, -6, -9), size: 1800 }],
  },
  markers: {
    usdau: town(P.usdau, 'Usdau', 'russia'),
    gilgenburg: town(P.gilgenburg, 'Gilgenburg'),
    hohenstein: town(P.hohenstein, 'Hohenstein'),
    'tannenberg-usdau-francois': mark(at(P.usdau, -5.5, 4), 'François', 'German I Corps', 'germany'),
    'tannenberg-usdau-mackensen': mark(at(P.bischofsburg, 4, -13), 'Mackensen', 'German XVII Corps', 'germany'),
  },
  show: ['bischofsburg', 'ortelsburg'],
});

// --- 2. the ring closes, 27–28 August: Usdau and Soldau fall, the centre is held, Hohenstein is reached ---
writePlan(page('030-tannenberg-the-ring-closes', 'Tannenberg: the ring closes', '27 – 28 August 1914', '1914-08-27',
  ['wiki', 'ludendorff', 'knox', 'walsh']), {
  bbox: [19.8, 53.12, 21.05, 53.92],
  emblem: {
    units: [
      unit('germany', 'infantry', at(P.soldau, 9, 5), 6000, 2600, 60, 'de-i-corps', `${N.deI}, marching on Neidenburg`),
      unit('germany', 'infantry', at(P.gilgenburg, 6, -1), 5000, 2400, 120, 'de-41st-division', `${N.de41}, mauled by the XV Corps but holding`),
      unit('germany', 'infantry', at(P.hohenstein, -2, 3.5), 5000, 2400, 135, 'de-37th-division', `${N.de37}, at Hohenstein`),
      unit('germany', 'infantry', at(P.muhlen, -1, 3), 5000, 2400, 120, 'de-3rd-reserve-division', `${N.de3r}, advancing on the XV Corps`),
      unit('germany', 'infantry', at(P.hohenstein, -10, 8), 5000, 2400, 135, 'de-landwehr', `${N.deLw} under von der Goltz, closing in on Hohenstein`),
      unit('germany', 'infantry', at(P.allenstein, -9, -2), 7000, 2500, 120, 'de-i-reserve-corps', `${N.deIR}, south-west of Allenstein`),
      unit('germany', 'infantry', at(P.passenheim, 1, 4), 8000, 2500, 210, 'de-xvii-corps', `${N.deXVII}, at Passenheim`),
      unit('russia', 'infantry', at(P.soldau, 2, -9), 6000, 2600, 0, 'ru-i-corps', `${N.ruI}, thrown back beyond Soldau`),
      unit('russia', 'infantry', at(P.tannenberg, 7, -4), 8000, 2500, 300, 'ru-xv-corps', `${N.ruXV}, attacking the XX Corps`),
      unit('russia', 'infantry', at(P.allenstein, -5, -11), 8000, 2500, 260, 'ru-xiii-corps', `${N.ruXIII}, turning back on Hohenstein`),
    ],
    arrows: [
      arrow('germany', [at(P.usdau, -2, 1), at(P.soldau, -1, 1.5), at(P.soldau, 6, 3.5)], 900, 'de-i-corps-advance', 'The German I Corps takes Usdau and Soldau and marches on Neidenburg'),
      arrow('russia', [at(P.usdau, 3, -2), at(P.soldau, 1.5, -3), at(P.soldau, 2, -7)], 900, 'ru-i-corps-retreat', 'The Russian I Corps falls back through Soldau', 'dashed'),
      arrow('russia', [at(P.allenstein, 1, -4), at(P.allenstein, -1, -9), at(P.allenstein, -3, -11)], 1000, 'ru-xiii-corps-turn', 'The Russian XIII Corps reaches Allenstein and turns back on Hohenstein'),
      arrow('germany', [at(P.passenheim, 12, 18), at(P.passenheim, 6, 9), at(P.passenheim, 2, 6)], 1000, 'de-xvii-corps-pursuit', 'The German XVII Corps pursues the VI Corps to Passenheim'),
      arrow('germany', [at(P.hohenstein, -6, 14), at(P.hohenstein, -2.5, 7)], 900, 'de-37th-division-advance', 'The German 37th Infantry Division reaches Hohenstein'),
    ],
    clashes: [{ at: at(P.tannenberg, 2.5, -2.5), size: 1500 }, { at: at(P.muhlen, 1.5, -0.5), size: 1500 }, { at: at(P.allenstein, -8, -6.5), size: 1500 }],
  },
  markers: {
    'tannenberg-the-ring-closes-usdau': town(P.usdau, 'Usdau'),
    'tannenberg-the-ring-closes-hohenstein': town(P.hohenstein, 'Hohenstein'),
    'tannenberg-the-ring-closes-francois': mark(at(P.soldau, 9, 9), 'François', 'Takes Usdau and Soldau', 'germany'),
    'tannenberg-the-ring-closes-martos': mark(at(P.tannenberg, 12, -9), 'Martos', 'Russian XV Corps', 'russia'),
  },
  show: ['soldau', 'neidenburg', 'allenstein'],
});

// --- 3. the cauldron, 29–30 August: the ring closes at Willenberg and Jedwabno, the centre surrenders ---
writePlan(page('040-tannenberg-the-cauldron', 'Tannenberg: the cauldron', '29 – 30 August 1914', '1914-08-29',
  ['wiki', 'ludendorff', 'hindenburg', 'knox', 'walsh', 'nagornaja', 'dowling', 'dhm']), {
  bbox: [19.85, 53.05, 21.1, 53.75],
  emblem: {
    units: [
      unit('germany', 'infantry', at(P.willenberg, -10, -0.5), 12000, 2600, 0, 'de-i-corps', `${N.deI}, holding the road from Neidenburg to Willenberg`),
      unit('germany', 'infantry', at(P.jedwabno, 5, -1), 7000, 2500, 240, 'de-xvii-corps', `${N.deXVII}, at Jedwabno`),
      unit('germany', 'infantry', at(P.hohenstein, 8, 4), 7000, 2500, 190, 'de-i-reserve-corps', `${N.deIR}, closing the ring from the north`),
      unit('germany', 'infantry', at(P.hohenstein, -3, 4), 5000, 2400, 180, 'de-37th-division', `${N.de37}, at Hohenstein`),
      unit('germany', 'infantry', at(P.hohenstein, -11, 2), 5000, 2400, 150, 'de-landwehr', `${N.deLw}, at Hohenstein`),
      unit('germany', 'infantry', at(P.muschaken, -2, 3), 5000, 2400, 300, 'de-3rd-reserve-division', `${N.de3r}, through the Russian lines to Muschaken`),
      unit('russia', 'infantry', at(P.tannenberg, 4, -4), 7000, 3000, 180, 'ru-xv-corps', `${N.ruXV}, caught in the cauldron; it surrenders`),
      unit('russia', 'infantry', at(P.hohenstein, 1, -9), 7000, 3000, 180, 'ru-xiii-corps', `${N.ruXIII}, caught in the cauldron; it surrenders`),
      unit('russia', 'infantry', at(P.neidenburg, -1, -14), 6000, 2600, 0, 'ru-relief-columns', `${N.ruRelief}, striking at Neidenburg and Ortelsburg`),
    ],
    arrows: [
      arrow('germany', [at(P.neidenburg, 3, -2), at(P.willenberg, -20, -3), at(P.willenberg, -2, -2)], 900, 'de-i-corps-willenberg', 'German I Corps troops go on through Neidenburg to Willenberg'),
      arrow('germany', [at(P.passenheim, 3, -3), at(P.jedwabno, 6, 3)], 1000, 'de-xvii-corps-jedwabno', 'The German XVII Corps advances to Jedwabno'),
      arrow('germany', [at(P.hohenstein, 6, -7), at(P.neidenburg, 4, 7), at(P.muschaken, -3, 5)], 900, 'de-3rd-reserve-breakthrough', 'The German 3rd Reserve Division breaks through to Muschaken'),
      arrow('russia', [at(P.mlawa, 0, 1), at(P.neidenburg, -1, -17)], 1000, 'ru-relief-columns-strike', 'Russian columns come up from the south and strike at Neidenburg on the 30th'),
    ],
    clashes: [{ at: at(P.frogenau, 3, -1), size: 1800 }, { at: at(P.hohenstein, 1, -4), size: 1500 }, { at: at(P.neidenburg, -1, -9.5), size: 1500 }, { at: at(P.muschaken, 1, 6.5), size: 1500 }],
  },
  markers: {
    willenberg: town(P.willenberg, 'Willenberg'),
    jedwabno: town(P.jedwabno, 'Jedwabno'),
    frogenau: town(P.frogenau, 'Frogenau', 'germany', 'flag'),
    muschaken: town(P.muschaken, 'Muschaken'),
    'tannenberg-the-cauldron-francois': mark(at(P.willenberg, -10, -4), 'François', 'German I Corps', 'germany'),
    'tannenberg-the-cauldron-mackensen': mark(at(P.jedwabno, 9, 3), 'Mackensen', 'German XVII Corps', 'germany'),
  },
  show: ['neidenburg'],
});

console.log('tannenberg-1914: wrote three phase pages');
