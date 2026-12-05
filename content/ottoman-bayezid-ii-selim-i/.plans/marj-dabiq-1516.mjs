// Writes the three phase pages of the battle of Marj Dabiq, 24 August 1516: page.yaml, markers.yaml. Change them
// here and run it again: `node content/ottoman-bayezid-ii-selim-i/.plans/marj-dabiq-1516.mjs` from the repo root.
//
// The plan is .plan/090-marj-dabiq/battles/marj-dabiq-1516.yaml. The field is the plain of Dabiq, about 38 km north
// of Aleppo by the Quwayq (090.16), open ground for horse. The plan has no ground file: the ground tool found no
// river there, so no water is drawn. The place of the lines on the plain is a reconstruction: the frame stands on the
// card's site. Which way the armies face is a reconstruction too (the plan's `facing`): Selim comes down from the
// north, al-Ghawri up from Aleppo in the south, so the Ottomans face south and the Mamluks north, and each wing
// faces the one across from it (Khayr Bey against the Anatolian wing, Sibay against the Rumelian). No source gives
// the width of either line: every width and depth here is chosen to read on the map, and no text gives one.
// The qaranisa stand before the Mamluk centre at the start, a reconstruction from Hammer's "at the head" (090.23).
// In the rout the household's march on the sultan is a reconstruction (Emecen's passage, which no claim holds):
// it is drawn, and no text tells it.
//
// Frame: origin at the card's site, u due east along the lines, w due south from the Ottoman line towards the
// Mamluk. The Ottomans face south (face 180), the Mamluks north (face 0).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/090-marj-dabiq';

const f = frame([37.27, 36.54], 90), P = f.p, OTT = f.face(90), MAM = f.face(270);
const bbox = f.box([[-5600, -3300], [5600, 4200]], 0);

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });

// --- the names of the units, as the plan gives them ---
const N = {
  anatolian: 'Ottoman right, the army of Anatolia under Zeynel Pasha, with Hüsrev Pasha, Şehsuvaroğlu Ali Bey and Mahmud Bey Ramazanoğlu; 20,000 (Emecen)',
  guns: 'Ottoman guns, chained carriage to carriage: about 300 carriages (Emecen), 50 (a Venetian report in Hammer) or 500 (Ibn Zunbul and Suheili)',
  janissaries: 'Janissaries with their muskets: 12,000 (Emecen) or 8,000 (a Venetian report in Hammer)',
  household: 'Selim and the grand vizier Hadım Sinan Pasha with the household troops; 30,000 (Emecen)',
  rumelian: 'Ottoman left under Bıyıklı Mehmed Pasha and Mehmed Pasha of Rum, with Yusuf Pasha of Rumelia and Saadet Giray in Emecen; 20,000 (Emecen)',
  khayr: 'Mamluk left under Khayr Bey, governor of Aleppo',
  qaranisa: 'The qaranisa, the older mamluks, under the atabek Sudun al-Ajami',
  julban: 'Al-Ghawri under his standard, with the caliph al-Mutawakkil III, Prince Kasım and his own mamluks, the julban; 5,000 to 14,000 horsemen (Lane-Poole)',
  sibay: 'Mamluk right under Sibay, governor of Damascus',
};

// The Ottoman centre stands still on every phase: the guns in front, the Janissaries behind them.
const guns = unit('ottomans', 'artillery', 0, -1150, 1800, 250, OTT, 'guns', N.guns);
const janissaries = unit('ottomans', 'infantry', 0, -1500, 1600, 250, OTT, 'janissaries', N.janissaries);
// The Ottoman wings after they have fallen back, and where they hold once reinforced.
const anatolian = unit('ottomans', 'cavalry', -3300, -2600, 2400, 400, OTT, 'anatolian-wing', N.anatolian);
const rumelian = unit('ottomans', 'cavalry', 3300, -2600, 2400, 400, OTT, 'rumelian-wing', N.rumelian);
const householdHome = unit('ottomans', 'cavalry', 0, -2200, 2000, 500, OTT, 'household', N.household);
// Khayr Bey's wing pressing the Anatolian wing, 80 m off its front.
const khayrPress = unit('mamluks', 'cavalry', -3300, -2120, 2400, 400, MAM, 'khayr-bey-wing', N.khayr);
const julbanHome = unit('mamluks', 'cavalry', 0, 2400, 1400, 400, MAM, 'julban', N.julban);

const SOURCES = {
  ibnIyas: 'Ibn Iyas, Badāʾiʿ al-zuhūr, the year 922 (1516-1517), tr. W. H. Salmon, An Account of the Ottoman Conquest of Egypt, Royal Asiatic Society, Oriental Translation Fund 1921.',
  emecen: "F. Emecen, 'Mercidâbık Muharebesi', TDV İslâm Ansiklopedisi, 2004 (Turkish).",
  hammer: 'J. von Hammer-Purgstall, Geschichte des osmanischen Reiches, vol. 2, 1453-1520, Pest 1828 (German).',
  lane: 'S. Lane-Poole, A History of Egypt in the Middle Ages, London, Methuen 1901.',
  muir: 'W. Muir, The Mameluke or Slave Dynasty of Egypt, 1260-1517, London, Smith, Elder 1896.',
  iorga: 'N. Iorga, Geschichte des osmanischen Reiches, vols. 1-2, Gotha, F. A. Perthes 1908-1909 (German).',
  hayirBey: "S. M. es-Seyyid, 'Hayır Bey', TDV İslâm Ansiklopedisi, 1998 (Turkish).",
  kansu: "S. M. es-Seyyid, 'Kansu Gavri', TDV İslâm Ansiklopedisi, 2001 (Turkish).",
  selim: "F. Emecen, 'Selim I', TDV İslâm Ansiklopedisi, 2009 (Turkish).",
};
const q = s => JSON.stringify(s);
function page(dir, title, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ottoman-bayezid-ii-selim-i/.plans/marj-dabiq-1516.mjs. Change it there and run it again.',
    `title: ${q(title)}`, 'date: "24 August 1516"', 'when: 1516-08-24', 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the Mamluk charge: the qaranisa go in, fan out on both wings, and both Ottoman wings fall back ---
writePlan(page('040-marj-dabiq-the-charge', 'Marj Dabiq: the Mamluk charge', ['ibnIyas', 'emecen', 'hammer', 'muir']), {
  bbox,
  emblem: {
    units: [guns, janissaries, householdHome, anatolian, rumelian, khayrPress, julbanHome,
      // the qaranisa fanned out against the inner flank of each wing: two pieces of one unit
      unit('mamluks', 'cavalry', -1600, -2050, 700, 300, 330, 'qaranisa', N.qaranisa),
      unit('mamluks', 'cavalry', 1600, -2050, 700, 300, 30, 'qaranisa', N.qaranisa),
      unit('mamluks', 'cavalry', 3300, -2120, 2400, 400, MAM, 'sibay-wing', N.sibay),
    ],
    arrows: [
      arrow('mamluks', [[-150, 1500], [-250, 200], [-900, -800], [-1450, -1800]], 150, 'qaranisa-charge', 'The qaranisa charge first, then fan out against both Ottoman wings'),
      arrow('mamluks', [[150, 1500], [250, 200], [900, -800], [1450, -1800]], 150, 'qaranisa-charge', 'The qaranisa charge first, then fan out against both Ottoman wings'),
      arrow('mamluks', [[-3300, 1600], [-3200, 0], [-3300, -1850]], 160, 'khayr-bey-charge', 'Khayr Bey’s horse strike the Anatolian wing'),
      arrow('mamluks', [[3300, 1600], [3200, 0], [3300, -1850]], 160, 'sibay-charge', 'Sibay’s horse strike the Rumelian wing'),
      arrow('ottomans', [[0, -1100], [0, -100]], 120, 'centre-fire', 'The guns and the muskets fire into the charging horse', 'fire'),
    ],
    clashes: [{ at: P(-3300, -2360), size: 300 }, { at: P(3300, -2360), size: 300 }],
  },
  markers: {
    'marj-dabiq-the-charge-selim': mark(0, -2750, 'Selim, Hadım Sinan Pasha', 'The household in the centre', 'ottomans'),
    'marj-dabiq-the-charge-ghawri': mark(0, 2950, 'Al-Ghawri', 'Keeps the julban beside him', 'mamluks'),
    'marj-dabiq-the-charge-sudun': mark(-1600, -1550, 'Sudun al-Ajami', 'Leads the qaranisa in', 'mamluks'),
    'marj-dabiq-the-charge-sibay': mark(3300, -1600, 'Sibay', 'Strikes the Rumelian wing', 'mamluks'),
    'marj-dabiq-the-charge-khayr-bey': mark(-3300, -1600, 'Khayr Bey', 'Strikes the Anatolian wing', 'mamluks'),
  },
});

// --- 2. the centre holds: men go out to the wings, the muskets and the guns stop the charge, the right breaks ---
writePlan(page('050-marj-dabiq-the-centre-holds', 'Marj Dabiq: the centre holds', ['emecen', 'hammer', 'ibnIyas', 'lane', 'iorga']), {
  bbox,
  emblem: {
    units: [guns, janissaries, householdHome, anatolian, rumelian, khayrPress, julbanHome,
      unit('mamluks', 'cavalry', 1400, 800, 900, 300, OTT, 'qaranisa', 'The qaranisa, broken: the atabek Sudun al-Ajami has fallen'),
      unit('mamluks', 'cavalry', 3500, 900, 2400, 400, OTT, 'sibay-wing', 'Mamluk right, broken: Sibay, governor of Damascus, has fallen'),
    ],
    arrows: [
      arrow('ottomans', [[-700, -2500], [-1600, -2950], [-2600, -2900]], 130, 'household-to-right', 'Troops from the centre go out to the Anatolian wing'),
      arrow('ottomans', [[700, -2500], [1600, -2950], [2600, -2900]], 130, 'household-to-left', 'Troops from the centre go out to the Rumelian wing'),
      arrow('ottomans', [[-400, -1350], [-1700, -1750]], 120, 'janissaries-fire', 'The Janissaries’ muskets stop the Mamluk charge', 'fire'),
      arrow('ottomans', [[400, -1100], [1300, -200]], 120, 'guns-fire', 'The guns fire on the Mamluk horse', 'fire'),
      arrow('mamluks', [[2900, -1800], [2650, -400], [2600, 600]], 150, 'mamluk-right-breaks', 'Sibay’s wing and the qaranisa break and fall back', 'dashed'),
    ],
    clashes: [{ at: P(-3300, -2360), size: 300 }],
  },
  markers: {
    'marj-dabiq-the-centre-holds-selim': mark(0, -2750, 'Selim, Hadım Sinan Pasha', 'Send men to both wings', 'ottomans'),
    'marj-dabiq-the-centre-holds-ghawri': mark(0, 2950, 'Al-Ghawri', 'The julban stay out of the fight', 'mamluks'),
    'marj-dabiq-the-centre-holds-sudun': mark(1400, 1250, 'Sudun al-Ajami', 'Killed', 'mamluks', 'skull'),
    'marj-dabiq-the-centre-holds-sibay': mark(3300, -1700, 'Sibay', 'Thrown from his horse and killed', 'mamluks', 'skull'),
    'marj-dabiq-the-centre-holds-khayr-bey': mark(-3300, -1600, 'Khayr Bey', 'Still presses the Anatolian wing', 'mamluks'),
  },
});

// --- 3. the rout: Khayr Bey leaves the field, the centre scatters, al-Ghawri dies ---
writePlan(page('060-marj-dabiq-the-rout', 'Marj Dabiq: the rout', ['ibnIyas', 'emecen', 'hayirBey', 'hammer', 'lane', 'muir', 'kansu', 'selim']), {
  bbox,
  emblem: {
    units: [guns, janissaries, anatolian, rumelian,
      // reconstruction: the household's march on the sultan, from Emecen's passage, which no claim holds
      unit('ottomans', 'cavalry', 0, 1400, 2000, 500, OTT, 'household', N.household),
      unit('mamluks', 'cavalry', -4300, 3300, 1600, 400, OTT, 'khayr-bey-wing', 'Mamluk left under Khayr Bey, governor of Aleppo, leaving the field'),
      unit('mamluks', 'cavalry', 300, 3650, 1200, 350, OTT, 'julban', 'The julban, broken and scattering'),
    ],
    arrows: [
      arrow('mamluks', [[-3300, -1850], [-3700, 500], [-4250, 3050]], 160, 'khayr-bey-leaves', 'Khayr Bey leaves the field with his wing', 'dashed'),
      arrow('ottomans', [[-1300, -2300], [-1500, -800], [-800, 1100]], 150, 'household-advance', 'The Ottoman centre goes forward'),
      arrow('mamluks', [[0, 2300], [400, 2900], [350, 3400]], 140, 'julban-flight', 'The julban and the rest of the army scatter', 'dashed'),
    ],
    clashes: [{ at: P(0, 1950), size: 300 }],
  },
  markers: {
    'marj-dabiq-the-rout-khayr-bey': mark(-4300, 3800, 'Khayr Bey', 'Leaves the field', 'mamluks'),
    'marj-dabiq-the-rout-selim': mark(1550, 1100, 'Selim, Hadım Sinan Pasha', 'Hold the field', 'ottomans'),
    'marj-dabiq-the-rout-ghawri': mark(1400, 2700, 'Al-Ghawri', 'Dies as he turns to flee', 'mamluks', 'skull'),
  },
});

console.log('marj-dabiq-1516: bbox', JSON.stringify(bbox), 'origin', JSON.stringify(P(0, 0)));
