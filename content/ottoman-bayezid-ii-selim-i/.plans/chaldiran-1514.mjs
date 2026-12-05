// Writes the three phase pages of the battle of Chaldiran, 23 August 1514: page.yaml, markers.yaml. Change them
// here and run it again: `node content/ottoman-bayezid-ii-selim-i/.plans/chaldiran-1514.mjs` from the repo root.
//
// The plan is .plan/070-chaldiran/battles/chaldiran-1514.yaml. The plain of Chaldiran north-west of Khoy is open
// ground; no source puts a river, a hill or a road on the field, so the plans draw no water and no ground. The
// frame stands on the card's point. The facing is a reconstruction (the plan's `facing`): the Ottomans come from
// Eleşkirt to the west and face east, the shah comes from Khoy and faces west. The width of each line is unknown
// (the plan's `front`), so the widths here are chosen to read on the map, about six kilometres a line, and no
// text gives them. The order of the units along each line is the plan's: from the Ottoman right (south) to the
// left (north) the Anatolian azabs with the chained guns behind them, the Anatolian and Karaman horse, the
// Janissaries behind the barrier of wagons and camels with the sultan's household behind them, the Rumelian horse,
// and the Rumelian azabs with their guns. Where the guns stood is told two ways (070.20); the plans follow Hammer
// and Varlık, at the two ends behind the azabs. The shah's camp behind his line is a reconstruction from Hammer,
// and its marker on the last phase stands on no point a source gives.
//
// Frame: origin at the card's point, u due north along the lines, w east from the Ottoman line to the Safavid.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/070-chaldiran';

const f = frame([44.33, 39.07], 0), P = f.p, OTT = f.face(90), SAF = f.face(270);
const bbox = f.box([[-4200, -3300], [4200, 3700]], 0);

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });

// --- the barrier of wagons and camels before the Janissaries ---
const BARRIER = 'The Janissaries’ barrier of wagons and camels';
const barrier = [{ side: 'ottomans', path: f.path([[-850, -1250], [0, -1200], [850, -1250]]), width: 40, id: 'wagon-barrier', name: BARRIER }];
const barrierOpen = [
  { side: 'ottomans', path: f.path([[-850, -1250], [-150, -1205]]), width: 40, id: 'wagon-barrier', name: `${BARRIER}, opened` },
  { side: 'ottomans', path: f.path([[450, -1220], [850, -1250]]), width: 40, id: 'wagon-barrier', name: `${BARRIER}, opened` },
];

// The Ottoman units that stand still from phase to phase.
const janissaries = (facing = OTT, name = 'Janissaries with their muskets, behind the barrier; 10,000 to 15,000, or only 2,000 to 4,000, by the account') =>
  unit('ottomans', 'infantry', 0, -1420, 1500, 200, facing, 'janissaries', name);
const household = (u, w, name) => unit('ottomans', 'cavalry', u, w, 1000, 300, OTT, 'sultan-household', name);
const rightGuns = unit('ottomans', 'artillery', -2900, -1600, 1000, 220, OTT, 'right-guns', 'Guns of the right, chained together behind the azabs');
const leftGuns = (name = 'Guns of the left, chained together behind the azabs') => unit('ottomans', 'artillery', 2900, -1600, 1000, 220, OTT, 'left-guns', name);
const anatolianAzabs = (w, name) => unit('ottomans', 'infantry', -2900, w, 1000, 200, OTT, 'anatolian-azabs', name);

// The page keys the generator owns besides the plan: title, date, when, no zones (a close battle view shows
// none), no routes, and the sources of the phase.
const SOURCES = {
  varlik: 'Mustafa Çetin Varlık, "Çaldıran Savaşı", TDV İslâm Ansiklopedisi',
  hammer: 'Joseph von Hammer-Purgstall, Geschichte des osmanischen Reiches, vol. 2',
  iorga: 'Nicolae Iorga, Geschichte des osmanischen Reiches, vol. 2 (1909)',
  turan: 'Şerafettin Turan, "Hadım Sinan Paşa", TDV İslâm Ansiklopedisi',
  emecen: 'Feridun Emecen, "Selim I", TDV İslâm Ansiklopedisi',
  tastan: 'Tuna Kaan Taştan, "A Record of the Battle of Chaldiran in Portuguese Governor Afonso de Albuquerque\'s Letter to King Manuel I"',
  ekhtiari: 'Masoumeh Ekhtiari Charoymaghi, "Venedik ve Safevî Kaynaklarına Göre Çaldıran Savaşı", ATAD',
  sykes: 'Percy Sykes, A History of Persia, vol. 2 (1915)',
  grey: 'Charles Grey (ed.), A Narrative of Italian Travels in Persia (Hakluyt Society, 1873)',
};
const q = s => JSON.stringify(s);
function page(dir, title, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ottoman-bayezid-ii-selim-i/.plans/chaldiran-1514.mjs. Change it there and run it again.',
    `title: ${q(title)}`, 'date: "23 August 1514"', 'when: 1514-08-23', 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the two charges: the shah's wings charge both Ottoman flanks; on the right the guns break Ustajlu ---
writePlan(page('041-chaldiran-the-charges', 'Chaldiran: the two charges', ['varlik', 'hammer', 'iorga', 'turan', 'tastan', 'ekhtiari', 'sykes']), {
  bbox,
  emblem: {
    works: barrier,
    units: [
      anatolianAzabs(-1880, 'Anatolian azabs of Hadım Sinan Pasha, 10,000: they fall back over the chains behind the guns'),
      rightGuns,
      unit('ottomans', 'cavalry', -2250, -2300, 1200, 300, OTT, 'anatolian-horse', 'Anatolian and Karaman horse under Hadım Sinan Pasha and Zeynel Pasha, drawn back behind the guns'),
      janissaries(),
      household(0, -2100, 'Selim I with his household troops and the viziers Hersekzade Ahmed, Dukakinzade Ahmed and Mustafa Pasha'),
      unit('ottomans', 'cavalry', 1700, -1550, 1200, 300, OTT, 'rumelian-horse', 'Rumelian horse under Hasan Pasha, beylerbey of Rumelia'),
      leftGuns(),
      unit('ottomans', 'infantry', 2900, -1300, 1000, 200, OTT, 'rumelian-azabs', 'Rumelian azabs of Hasan Pasha, 8,000, in front of the guns'),
      unit('safavids', 'cavalry', -2700, -1050, 1500, 400, SAF, 'ustajlu-wing', 'Safavid left under Muhammad Khan Ustajlu, shattered by the guns'),
      unit('safavids', 'infantry', 0, 1600, 1400, 300, SAF, 'safavid-centre', 'Safavid centre under Mir Abd al-Baqi and Seyyid Haydar'),
      unit('safavids', 'cavalry', 2850, -950, 1500, 400, SAF, 'shah-wing', 'Safavid right with Shah Ismail, by most accounts, charging the Ottoman left'),
    ],
    arrows: [
      arrow('safavids', [[-2300, 2300], [-2500, 800], [-2700, -800]], 160, 'ustajlu-charge', 'Muhammad Khan Ustajlu charges the Anatolian and Karaman troops'),
      arrow('safavids', [[2300, 2300], [2600, 800], [2850, -700]], 160, 'shah-charge', 'The shah’s wing charges the Ottoman left at the same moment'),
      arrow('ottomans', [[-3300, -1250], [-3550, -1600], [-3300, -1880]], 80, 'anatolian-azabs-back', 'The Anatolian azabs fall back behind the guns and jump in over the chains', 'dashed'),
      arrow('ottomans', [[-1750, -1500], [-1700, -1950], [-1900, -2200]], 80, 'anatolian-horse-back', 'Sinan Pasha’s horse falls back with them', 'dashed'),
      arrow('ottomans', [[-2900, -1500], [-2800, -1250]], 200, 'right-guns-fire', 'The guns of the right open fire all together', 'fire'),
    ],
    clashes: [{ at: P(-2900, -1380), size: 260 }, { at: P(2900, -1175), size: 240 }],
  },
  markers: {
    'chaldiran-the-charges-selim': mark(0, -2650, 'Selim I', 'With his household, behind the Janissaries', 'ottomans'),
    'chaldiran-the-charges-sinan': mark(-1400, -2650, 'Hadım Sinan Pasha', 'Draws the Safavid left onto the guns', 'ottomans'),
    'chaldiran-the-charges-hasan': mark(1700, -2100, 'Hasan Pasha', 'The Rumelian horse', 'ottomans'),
    'chaldiran-the-charges-ustajlu': mark(-2700, -400, 'Muhammad Khan Ustajlu', 'Killed in the charge', 'safavids', 'skull'),
    'chaldiran-the-charges-ismail': mark(2850, -300, 'Shah Ismail', 'With his right wing, by most accounts', 'safavids'),
    'chaldiran-the-charges-abd-al-baqi': mark(0, 2250, 'Mir Abd al-Baqi', 'The Safavid centre', 'safavids'),
  },
});

// --- 2. the left breaks: the shah overruns the Rumelian azabs, Hasan falls, Sinan scatters the Safavid centre ---
writePlan(page('042-chaldiran-the-left-breaks', 'Chaldiran: the left breaks', ['varlik', 'hammer', 'iorga', 'ekhtiari', 'sykes']), {
  bbox,
  emblem: {
    works: barrier,
    units: [
      anatolianAzabs(-1880, 'Anatolian azabs of Hadım Sinan Pasha, behind the guns of the right'),
      rightGuns,
      unit('ottomans', 'cavalry', -600, 1050, 1200, 300, OTT, 'anatolian-horse', 'Anatolian and Karaman horse under Hadım Sinan Pasha, scattering the Safavid foot'),
      janissaries(),
      household(0, -2100, 'Selim I with his household troops, the shah’s horse at his rear'),
      unit('ottomans', 'cavalry', 400, -2750, 900, 300, OTT, 'rumelian-horse', 'Rumelian horse, broken when Hasan Pasha falls, driven back on the sultan’s rear'),
      leftGuns('Guns of the left, masked by their own azabs: they do little harm'),
      unit('ottomans', 'infantry', 3500, -2350, 600, 200, f.face(200), 'rumelian-azabs', 'Rumelian azabs of Hasan Pasha, overrun before they can clear the guns'),
      unit('safavids', 'cavalry', -2900, 3000, 1000, 300, SAF, 'ustajlu-wing', 'Safavid left, broken, its commander dead'),
      unit('safavids', 'infantry', 300, 2600, 1000, 300, SAF, 'safavid-centre', 'Safavid foot of Mir Abd al-Baqi, scattered'),
      unit('safavids', 'cavalry', 1900, -2450, 1300, 400, f.face(225), 'shah-wing', 'Safavid right with Shah Ismail, by most accounts, through the Ottoman left and at the sultan’s rear'),
    ],
    arrows: [
      arrow('safavids', [[2900, -800], [3700, -1400], [3200, -2200], [2400, -2450]], 160, 'shah-overruns', 'The shah’s horse overruns the Rumelian azabs and rides round behind the guns'),
      arrow('ottomans', [[1700, -1700], [1200, -2250], [600, -2600]], 90, 'rumelian-horse-back', 'The Rumelian horse is driven back on the sultan’s rear', 'dashed'),
      arrow('ottomans', [[3100, -1450], [3400, -1900], [3450, -2200]], 70, 'rumelian-azabs-flight', 'The Rumelian azabs are cut up and scatter', 'dashed'),
      arrow('ottomans', [[-2300, -2100], [-2100, -700], [-1100, 600], [-700, 850]], 120, 'anatolian-horse-attack', 'Sinan Pasha’s horse rides on against the Safavid centre'),
      arrow('safavids', [[0, 1700], [150, 2100], [300, 2400]], 80, 'safavid-centre-flight', 'The Safavid foot scatters', 'dashed'),
    ],
    clashes: [{ at: P(1100, -2650), size: 240 }, { at: P(-200, 1250), size: 240 }],
  },
  markers: {
    'chaldiran-the-left-breaks-selim': mark(-650, -2700, 'Selim I', 'The shah’s horse at his rear', 'ottomans'),
    'chaldiran-the-left-breaks-sinan': mark(-1300, 1500, 'Hadım Sinan Pasha', 'Scatters the Safavid centre', 'ottomans'),
    'chaldiran-the-left-breaks-hasan': mark(2600, -1250, 'Hasan Pasha', 'Falls at the first onset', 'ottomans', 'skull'),
    'chaldiran-the-left-breaks-ismail': mark(2100, -3000, 'Shah Ismail', 'Breaks the Ottoman left', 'safavids'),
    'chaldiran-the-left-breaks-abd-al-baqi': mark(300, 3150, 'Mir Abd al-Baqi', 'His foot scattered', 'safavids'),
  },
});

// --- 3. the Janissaries: the barrier opens, the muskets and the guns break the shah's horse, the shah flees ---
writePlan(page('043-chaldiran-the-janissaries', 'Chaldiran: the Janissaries', ['varlik', 'hammer', 'iorga', 'emecen', 'tastan', 'ekhtiari', 'sykes', 'grey']), {
  bbox,
  emblem: {
    works: barrierOpen,
    units: [
      anatolianAzabs(-1880, 'Anatolian azabs of Hadım Sinan Pasha, behind the guns of the right'),
      rightGuns,
      unit('ottomans', 'cavalry', -600, 1050, 1200, 300, OTT, 'anatolian-horse', 'Anatolian and Karaman horse under Hadım Sinan Pasha, masters of their side of the field'),
      janissaries(OTT, 'Janissaries, the barrier opened, firing on the shah’s horse: seven volleys in one account'),
      household(1200, -2300, 'Fresh troops of the sultan’s household, sent to the broken left'),
      unit('ottomans', 'cavalry', -300, -2800, 900, 300, OTT, 'rumelian-horse', 'Rumelian horse, broken, at the sultan’s rear'),
      leftGuns('Guns of the left, firing with the Janissaries'),
      unit('ottomans', 'infantry', 3500, -2350, 600, 200, f.face(200), 'rumelian-azabs', 'Rumelian azabs, overrun'),
      unit('safavids', 'cavalry', -2900, 3200, 1000, 300, SAF, 'ustajlu-wing', 'Safavid left, broken'),
      unit('safavids', 'infantry', 300, 2800, 1000, 300, SAF, 'safavid-centre', 'Safavid foot of Mir Abd al-Baqi, scattered'),
      unit('safavids', 'cavalry', 2600, 2800, 1300, 400, f.face(90), 'shah-wing', 'Safavid right, broken by the muskets and the guns; the shah, wounded, flees for Tabriz'),
    ],
    arrows: [
      arrow('ottomans', [[300, -2050], [800, -2200], [1100, -2250]], 100, 'household-to-the-left', 'Selim sends fresh troops to the broken left'),
      arrow('ottomans', [[300, -1300], [900, -1700], [1500, -2100]], 220, 'janissaries-fire', 'The Janissaries fire on the shah’s horse', 'fire'),
      arrow('ottomans', [[2700, -1700], [2400, -2000], [2100, -2200]], 200, 'left-guns-fire', 'The guns of the left open fire', 'fire'),
      arrow('safavids', [[1900, -2450], [3700, -1800], [3700, 600], [2800, 2500]], 160, 'shah-flight', 'The shah’s horse breaks and flees east', 'dashed'),
    ],
    clashes: [{ at: P(1800, -2350), size: 260 }],
  },
  markers: {
    'chaldiran-the-janissaries-selim': mark(-600, -2350, 'Selim I', 'Sends fresh troops to the left', 'ottomans'),
    'chaldiran-the-janissaries-ismail': mark(3300, 3200, 'Shah Ismail', 'Wounded; flees for Tabriz', 'safavids'),
    'chaldiran-the-janissaries-camp': mark(-1300, 3500, 'The shah’s camp', 'Taken with his treasure', 'safavids', 'flag'),
  },
});

console.log('chaldiran-1514: bbox', JSON.stringify(bbox), 'origin', JSON.stringify(P(0, 0)));
