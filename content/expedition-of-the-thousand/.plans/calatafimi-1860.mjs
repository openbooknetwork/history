// Writes the four phase pages of the battle of Calatafimi, 15 May 1860: page.yaml, markers.yaml. Change them here
// and run it again: `node content/expedition-of-the-thousand/.plans/calatafimi-1860.mjs` from the repo root.
//
// The plan is .plan/020-the-thousand/battles/calatafimi-1860.yaml. The two hills stand where map.yaml puts them:
// the Pianto Romano at its ossuary [12.85, 37.89] (sourced), the Pietralunga south-west of it at [12.84, 37.88]
// (a reconstruction from 020.23), about 1.4 km apart across a short, deep valley. Calatafimi is at
// [12.864, 37.914], some 3 km beyond the Pianto Romano. No ground file: no river or lake was found for the field,
// and the small stream in the valley is carried by no claim, so the field has no water. The high road runs on the
// Thousand's left, west of the Pietralunga; its line is not drawn. The front is unknown: every width and depth is
// chosen to read on the map, and no text gives one. The Bourbon front line's place in the first phase is a
// reconstruction (inferred from 020.26), and so is Bixio's battalion in the last charge (020.3).
//
// Frame: origin on the top of the Pietralunga, u along bearing 38 toward the top of the Pianto Romano (u = 1420),
// w 90 degrees clockwise, toward the south-east: the Thousand's right. The Thousand face north-east (face 0), the
// Bourbon troops south-west (face 180). Calatafimi is at about u = 4270, w = -660, with Landi's companies on either side of its marker.
// The bbox holds the two hills and the valley alone, so the field reads on a phone; Calatafimi, Landi's companies in
// it and Landi's marker stand at their real place beyond its north-east edge, and a link to them pans there. The
// units stand apart across w, and each marker some 300 m from every unit, so no marker hides a unit.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/020-the-thousand';

const f = frame([12.84, 37.88], 38), P = f.p, GAR = f.face(0), BOU = f.face(180);
const bbox = f.box([[-550, -900], [2050, 950]], 0);

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });
// The story's Calatafimi marker shows on every phase. The two hills get markers of the page's own, at the places of
// map.yaml, since the story's Pianto Romano marker carries a photo that would hide the units on the hill.
const SHOW = ['calatafimi'];
// A phase whose text does not name the Pietralunga leaves its marker out, to keep the small field clear on a phone.
const hills = (page, pietralunga, pianto) => ({
  ...(pietralunga ? { [`${page}-pietralunga`]: { lnglat: [12.84, 37.88], icon: 'mountain', color: 'garibaldi', label: 'Pietralunga', note: pietralunga } } : {}),
  [`${page}-pianto-romano`]: { lnglat: [12.85, 37.89], icon: 'mountain', color: 'two-sicilies', label: 'Pianto Romano', note: pianto },
});

// The names of the units, the same on every phase.
const N = {
  orsini: "The few old guns of the Thousand under Giordano Orsini, on the high road",
  bixio: "Nino Bixio's battalion, the 1st to 4th companies",
  thousand: 'The companies of the Thousand under Giuseppe Garibaldi',
  carabineers: 'The carabineers from Genoa under Mosto, skirmishing in front',
  santanna: "Sicilian squadre under Baron Sant'Anna, about 150 or 200",
  sforzaFront: "The front line of the 8th Cacciatori under Major Sforza",
  sforza: "The 8th Cacciatori under Major Sforza",
  guns: 'Two Bourbon cannon on the east end of the Pianto Romano',
  landiSupports: "Francesco Landi's supports, sent out from Calatafimi",
  landiReserve: 'At least six companies Landi keeps in Calatafimi',
};

// The units that stand still from phase to phase.
const orsini = unit('garibaldi', 'artillery', -250, -650, 180, 150, GAR, 'orsini-guns', N.orsini);
// Landi's reserve stands for the town: drawn at the bbox's north-east edge, on the line from the Pianto Romano to
// Calatafimi, since the town lies 2 km beyond it. Its name says so. The first two phases leave Landi's companies
// out: the plan moves none of them there, and the Calatafimi and Landi markers carry the town.
const landiReserve = unit('two-sicilies', 'infantry', 2300, -330, 260, 150, BOU, 'landi-reserve', `${N.landiReserve}, some 2 km beyond the edge of the map`);
const santannaBank = unit('garibaldi', 'light', 1100, 750, 200, 150, GAR, 'santanna-squadre', N.santanna);

const SOURCES = {
  trevelyan: 'G. M. Trevelyan, Garibaldi and the Thousand (May 1860), Longmans 1909, ch. XIV.',
  abba: "G. C. Abba, Da Quarto al Faro: noterelle d'uno dei Mille, Bologna 1882, 15 and 16 May.",
  garibaldi: 'G. Garibaldi, Autobiography, tr. A. Werner, vol. 2, Smith and Innes 1889, ch. IV.',
  landi: 'P. Crociani, "Landi, Francesco", Dizionario Biografico degli Italiani 63 (2004).',
  bixio: 'F. Bartoccini, "Bixio, Nino", Dizionario Biografico degli Italiani 10 (1968).',
  king: 'Bolton King, A History of Italian Unity 1814-1871, vol. 2, Nisbet 1899, ch. XXXI.',
  dumas: 'A. Dumas, The Garibaldians in Sicily, Routledge 1861, ch. V.',
};
const q = s => JSON.stringify(s);
function page(dir, title, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/expedition-of-the-thousand/.plans/calatafimi-1860.mjs. Change it there and run it again.',
    `title: ${q(title)}`, 'date: "15 May 1860"', 'when: 1860-05-15', 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the two hills: the Thousand draw up on the Pietralunga, the 8th Cacciatori stand on the Pianto Romano ---
writePlan(page('041-calatafimi-the-two-hills', 'Calatafimi: the two hills', ['trevelyan', 'garibaldi', 'abba', 'landi', 'dumas']), {
  bbox,
  emblem: {
    units: [orsini,
      unit('garibaldi', 'infantry', -300, -250, 280, 150, GAR, 'bixio-battalion', `${N.bixio}, in reserve`),
      unit('garibaldi', 'infantry', 200, 250, 450, 150, GAR, 'thousand-companies', N.thousand),
      unit('garibaldi', 'light', 480, -80, 380, 150, GAR, 'genoese-carabineers', N.carabineers),
      unit('garibaldi', 'light', 250, 700, 200, 150, GAR, 'santanna-squadre', N.santanna),
      unit('two-sicilies', 'light', 1050, 250, 450, 150, BOU, 'sforza-front', N.sforzaFront),
      unit('two-sicilies', 'infantry', 1600, 300, 420, 150, BOU, 'sforza-supports', `${N.sforza}, on the top of the hill`),
    ],
    arrows: [
      arrow('garibaldi', [[-600, -500], [-420, -520], [-80, -300], [80, 120]], 70, 'thousand-climb', 'The Thousand leave the high road and climb a foot-track to the top of the Pietralunga'),
      arrow('garibaldi', [[230, 80], [330, -10], [390, -50]], 50, 'carabineers-down', 'The carabineers from Genoa go half way down toward the valley'),
    ],
  },
  markers: {
    ...hills('calatafimi-the-two-hills', 'The Thousand draw up', 'The 8th Cacciatori on top'),
    'calatafimi-the-two-hills-garibaldi': mark(-200, 480, 'Garibaldi', 'Watches from the top', 'garibaldi'),
    'calatafimi-the-two-hills-bixio': mark(-350, 100, 'Bixio', 'His battalion in reserve', 'garibaldi'),
    'calatafimi-the-two-hills-sforza': mark(1750, 650, 'Sforza', 'The 8th Cacciatori on the hill', 'two-sicilies'),
    'calatafimi-the-two-hills-landi': mark(4270, -400, 'Landi', 'Stays in Calatafimi', 'two-sicilies'),
  },
  show: SHOW,
});

// --- 2. the valley: the Cacciatori come down, the Thousand charge and throw them back across the valley ---
writePlan(page('042-calatafimi-the-valley', 'Calatafimi: the valley', ['trevelyan', 'garibaldi', 'abba', 'landi']), {
  bbox,
  emblem: {
    units: [orsini,
      unit('garibaldi', 'infantry', -300, -250, 280, 150, GAR, 'bixio-battalion', `${N.bixio}, in reserve`),
      unit('garibaldi', 'infantry', 900, 250, 400, 150, GAR, 'thousand-companies', `${N.thousand}: the leading companies at the foot of the Pianto Romano`),
      unit('garibaldi', 'light', 480, -80, 380, 150, GAR, 'genoese-carabineers', N.carabineers),
      unit('garibaldi', 'light', 250, 700, 200, 150, GAR, 'santanna-squadre', N.santanna),
      unit('two-sicilies', 'light', 1150, -300, 400, 150, BOU, 'sforza-front', `${N.sforzaFront}, thrown back`),
      unit('two-sicilies', 'infantry', 1200, 250, 420, 150, BOU, 'sforza-supports', `${N.sforza}, on the lower slopes`),
    ],
    arrows: [
      arrow('two-sicilies', [[1000, 150], [830, -60], [620, -200]], 70, 'sforza-advance', 'The Cacciatori come down into the valley and climb toward the Pietralunga'),
      arrow('garibaldi', [[560, -150], [580, -190], [600, -210]], 60, 'carabineers-fire', 'The carabineers from Genoa open fire', 'fire'),
      arrow('garibaldi', [[300, 250], [550, 260], [800, 250]], 90, 'thousand-charge', 'The leading companies charge down the slope without orders'),
      arrow('two-sicilies', [[620, -230], [850, -330], [1060, -300]], 70, 'sforza-front-back', 'The Bourbon front line breaks and falls back across the valley', 'dashed'),
    ],
    clashes: [{ at: P(1050, 250), size: 140 }],
  },
  markers: {
    ...hills('calatafimi-the-valley', 'Bixio still in reserve', 'The Cacciatori rally below'),
    'calatafimi-the-valley-garibaldi': mark(-200, 480, 'Garibaldi', 'The charge goes without him', 'garibaldi'),
    'calatafimi-the-valley-bixio': mark(-350, 100, 'Bixio', 'Still in reserve', 'garibaldi'),
    'calatafimi-the-valley-sforza': mark(1350, -650, 'Sforza', 'Rallies on the lower slopes', 'two-sicilies'),
    'calatafimi-the-valley-landi': mark(4270, -400, 'Landi', 'Stays in Calatafimi', 'two-sicilies'),
  },
  show: SHOW,
});

// --- 3. the terraces: two hours or more up the hill with the bayonet; Landi feeds in supports ---
writePlan(page('043-calatafimi-the-terraces', 'Calatafimi: the terraces', ['trevelyan', 'garibaldi', 'abba', 'king', 'landi']), {
  bbox,
  emblem: {
    units: [orsini,
      unit('garibaldi', 'infantry', 1150, -320, 250, 150, GAR, 'bixio-battalion', `${N.bixio}, the left wing of the attack`),
      unit('garibaldi', 'infantry', 1150, 250, 360, 150, GAR, 'thousand-companies', `${N.thousand}, under the last bank`),
      santannaBank,
      unit('two-sicilies', 'infantry', 1550, 280, 420, 150, BOU, 'sforza-supports', `${N.sforza}, front line and supports together, pressed up to the top`),
      unit('two-sicilies', 'artillery', 1700, 650, 150, 150, BOU, 'bourbon-guns', N.guns),
      unit('two-sicilies', 'infantry', 1550, -350, 300, 150, BOU, 'landi-supports', `${N.landiSupports}, until fourteen of twenty companies are engaged`),
      landiReserve,
    ],
    arrows: [
      arrow('garibaldi', [[650, 250], [880, 260], [1060, 250]], 100, 'thousand-terraces', 'The Thousand climb the hill terrace by terrace with the bayonet'),
      arrow('garibaldi', [[-250, -350], [400, -520], [880, -440], [1060, -340]], 80, 'bixio-up', "Bixio's battalion comes down from the reserve and up as the left wing"),
      arrow('garibaldi', [[350, 820], [750, 810], [1000, 770]], 60, 'santanna-up', "Sant'Anna's band goes in on the right"),
      arrow('two-sicilies', [[3960, -660], [2800, -650], [1650, -400]], 90, 'landi-supports-out', 'Supports march out from Calatafimi to the hill'),
      arrow('two-sicilies', [[1640, 590], [1450, 460], [1260, 340]], 60, 'bourbon-guns-fire', 'The two Bourbon cannon fire on the attackers', 'fire'),
    ],
    clashes: [{ at: P(1350, 270), size: 140 }],
  },
  markers: {
    ...hills('calatafimi-the-terraces', null, 'Taken terrace by terrace'),
    'calatafimi-the-terraces-garibaldi': mark(880, 520, 'Garibaldi', 'On foot among his men', 'garibaldi'),
    'calatafimi-the-terraces-bixio': mark(880, -720, 'Bixio', 'Leads the left wing', 'garibaldi'),
    'calatafimi-the-terraces-santanna': mark(720, 900, "Sant'Anna", 'His band on the right', 'garibaldi'),
    'calatafimi-the-terraces-landi': mark(4270, -400, 'Landi', 'Sends supports, stays in town', 'two-sicilies'),
  },
  show: SHOW,
});

// --- 4. the summit: stones from the top, the last charge, the flight toward Calatafimi ---
writePlan(page('044-calatafimi-the-summit', 'Calatafimi: the summit', ['trevelyan', 'garibaldi', 'abba', 'bixio', 'landi']), {
  bbox,
  emblem: {
    units: [orsini,
      unit('garibaldi', 'infantry', 1600, -300, 250, 150, GAR, 'bixio-battalion', `${N.bixio}, on the left`),
      unit('garibaldi', 'infantry', 1600, 250, 400, 150, GAR, 'thousand-companies', `${N.thousand}, over the summit`),
      santannaBank,
      unit('two-sicilies', 'infantry', 2080, 120, 380, 150, GAR, 'sforza-supports', `${N.sforza}, in flight toward Calatafimi`),
      unit('two-sicilies', 'infantry', 2040, -560, 300, 150, GAR, 'landi-supports', `${N.landiSupports}, in flight with the rest`),
      landiReserve,
    ],
    arrows: [
      arrow('garibaldi', [[1250, 250], [1400, 260], [1510, 250]], 100, 'last-charge', 'Garibaldi leads the last charge up the bank and over the summit'),
      arrow('garibaldi', [[1250, -300], [1400, -310], [1510, -300]], 80, 'bixio-charge', "Bixio's battalion on the left"),
      arrow('garibaldi', [[-200, -550], [500, -500], [1150, -150]], 60, 'orsini-fire', 'A gun of the Thousand fires from the road on to the hill', 'fire'),
      arrow('two-sicilies', [[1720, 420], [1880, 300], [2000, 180]], 90, 'sforza-flight', 'The Bourbon troops flee across the summit and down toward Calatafimi', 'dashed'),
      arrow('two-sicilies', [[1720, -540], [1840, -550], [1960, -555]], 80, 'landi-supports-flight', "Landi's supports flee with the rest", 'dashed'),
      // Landi's retreat, told on this page (020.30): a short arrow from his companies at the bbox's north-east edge,
      // on a bearing of about 70 toward Palermo, ending inside the bbox so a phone shows it. Its line is a
      // reconstruction, since no source draws the road.
      arrow('two-sicilies', [[2320, -160], [2560, 30], [2800, 190]], 80, 'landi-retreat', "That night Landi's column leaves Calatafimi for Palermo", 'dashed'),
    ],
  },
  markers: {
    ...hills('calatafimi-the-summit', null, 'Taken by the last charge'),
    'calatafimi-the-summit-garibaldi': mark(1450, 600, 'Garibaldi', 'Leads the last charge', 'garibaldi'),
    'calatafimi-the-summit-orsini': mark(-150, -820, 'Orsini', 'One gun fires from the road', 'garibaldi'),
    'calatafimi-the-summit-landi': mark(4270, -400, 'Landi', 'Leaves for Palermo that night', 'two-sicilies'),
  },
  show: SHOW,
});

console.log('calatafimi-1860: bbox', JSON.stringify(bbox), 'Pietralunga', JSON.stringify(P(0, 0)), 'Pianto Romano', JSON.stringify(P(1420, 0)), 'Calatafimi', JSON.stringify(P(4270, -660)));
