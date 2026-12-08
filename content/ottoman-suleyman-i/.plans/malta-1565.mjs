// Writes the three phase pages of the siege of Malta, 24 May – 13 September 1565: page.yaml and markers.yaml of
// 021-malta-st-elmo, 022-malta-birgu-and-senglea and 023-malta-the-relief, after the battle's page
// 020-the-siege-of-malta. Change them here and run it again: `node content/ottoman-suleyman-i/.plans/malta-1565.mjs`
// from the repo root.
//
// The plan is .plan/080-malta-and-szigetvar/battles/malta-1565.yaml. Fort St Elmo stands on the tip of Mount
// Sciberras, the point later called Tigné across Marsamxett, Birgu with Fort St Angelo and Senglea with Fort St
// Michael on their peninsulas across the Grand Harbour, the camp at Marsa at its head (080.27-080.29, 080.33).
// Mdina inland to the west, St Paul's Bay and Mellieħa on the north-west coast (080.38, 080.41).
//
// Water. The plan has no ground file: the ground tool finds no river or lake on the island, only the sea. The base
// map's coast of Malta is coarse (`harita coast Malta`): it has no Grand Harbour, no Marsamxett and no St Paul's
// Bay, and it leaves the tip of Mount Sciberras, Tigné and the point of Ricasoli in the sea. So the generator fills
// those three points as `land` and draws the Grand Harbour with its creeks (Kalkara, Dockyard and French creeks),
// Marsamxett and St Paul's Bay as `water`, estimated from their shores of today: the ground tool with --osm got no
// answer from any Overpass server (8 Dec 2026). Manoel Island in Marsamxett is left out.
//
// Reconstructions (no text speaks of them): in the second phase the Ottoman lines on the heights behind the land
// fronts of Birgu and Senglea, and the guns kept on Mount Sciberras (the plan's reconstruction). Widths are unknown
// throughout and chosen to read; no text gives them. Robles' men are drawn at the tip of Birgu, inside the town.
//
// Frames. The harbour phases: origin at Fort St Elmo, u south-west down the ridge of Mount Sciberras (bearing 225),
// w north-west across it towards Marsamxett; Birgu and Senglea lie at negative w. The relief: origin at Mdina, u
// north, w east.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/080-malta-and-szigetvar';

const f = frame([14.5186, 35.9025], 225);
const TO_ELMO = f.face(180), TO_HARBOUR_SE = f.face(270), TO_NW = f.face(90), DOWN_RIDGE = f.face(0);

const unitIn = fr => (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: fr.p(u, w), width, depth, facing, id, name, ...extra });
const arrowIn = fr => (side, pts, width, id, name, style) => ({ side, path: fr.path(pts), width, id, name, ...(style ? { style } : {}) });
const markIn = fr => (u, w, label, note, color, icon = 'user') => ({ lnglat: fr.p(u, w), icon, color, label, note });
const unit = unitIn(f), arrow = arrowIn(f), mark = markIn(f);

// --- the ground, in the harbour frame ---
const land = [
  { area: f.path([[-110, -170], [-130, 0], [-100, 170], [0, 300], [650, 310], [650, -320], [0, -310]]) },     // tip of Mount Sciberras
  { area: f.path([[-330, 500], [-240, 1050], [250, 1150], [700, 760], [250, 560]]) },                          // Tigné
  { area: f.path([[-330, -700], [-330, -1150], [100, -1150], [100, -700]]) },                                   // Ricasoli
];
const grandHarbour = { area: f.path([
  [-170, -240], [0, -275], [600, -280], [1200, -300], [2000, -360], [2800, -450], [3500, -560],    // Mount Sciberras
  [3720, -650], [3650, -820],                                                                      // Marsa, the head
  [3000, -860], [2200, -890], [1500, -870],                                                        // Corradino
  [1460, -910], [1450, -1260], [1340, -1280],                                                      // French creek
  [1305, -1000], [1290, -800], [1200, -740], [1095, -790],                                         // Senglea
  [1080, -1000], [1065, -1330], [965, -1345],                                                      // Dockyard creek
  [950, -1050], [930, -800], [850, -730], [700, -740],                                             // Birgu, Fort St Angelo
  [655, -850], [640, -1150], [620, -1360], [520, -1370],                                           // Kalkara creek
  [500, -1000], [450, -860], [200, -860], [-100, -880], [-250, -860], [-360, -800],                // Kalkara to Ricasoli
]), id: 'grand-harbour', name: 'The Grand Harbour' };
const marsamxett = { area: f.path([
  [-380, 330], [-60, 255], [600, 265], [1100, 285], [1600, 420], [2050, 640], [2150, 850],        // Mount Sciberras
  [2100, 1150], [1950, 1150], [1800, 900], [1500, 790], [1000, 720], [500, 690],                  // Msida, Ta' Xbiex
  [100, 620], [-150, 590], [-280, 560], [-440, 480],                                               // Tigné
]), id: 'marsamxett', name: 'Marsamxett' };

// The page keys the generator owns besides the plan: title, date, when, no zones (a close battle view shows none),
// and the sources of the phase.
const SOURCES = {
  bostan: "Tuncel, Metin, and İdris Bostan. 'Malta.' TDV İslâm Ansiklopedisi.",
  bostanTurgut: "Bostan, İdris. 'Turgut Reis.' TDV İslâm Ansiklopedisi.",
  mallia: "Mallia-Milanes, Victor. 'The Siege of Malta, 1565, Revisited.'",
  prescott: 'Prescott, William H. History of the Reign of Philip the Second, King of Spain. Vol. II. Boston, 1856.',
  merriman: 'Merriman, Roger Bigelow. Suleiman the Magnificent, 1520–1566. Cambridge, Mass., 1944.',
  lane: 'Lane-Poole, Stanley. The Story of the Barbary Corsairs. London, 1890.',
  currey: 'Currey, E. Hamilton. Sea-Wolves of the Mediterranean. London, 1910.',
  zinkeisen: 'Zinkeisen, Johann Wilhelm. Geschichte des osmanischen Reiches in Europa. Vol. 2. Gotha, 1854.',
  wikipedia: "Wikipedia, 'Great Siege of Malta'.",
  wikiElmo: "Wikipedia, 'Fort St. Elmo'.",
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ottoman-suleyman-i/.plans/malta-1565.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

const harbourBox = f.box([[-700, -2300], [4100, 1300]], 0);
const show = ['fort-st-elmo', 'birgu'];

// The knights' garrisons, the same on both harbour phases.
const birgu = unit('knights', 'fort', 830, -1110, 260, 260, TO_HARBOUR_SE, 'birgu-garrison', 'Birgu and Fort St Angelo, held by La Valette; the post of Castile on the land front');
const senglea = unit('knights', 'fort', 1195, -1060, 190, 190, TO_HARBOUR_SE, 'senglea-garrison', 'Senglea, with Fort St Michael at its landward end');

// --- 1. St Elmo: the trenches and batteries on Mount Sciberras, Turgut's guns at Tigné, the boats from Birgu ---
const elmo = 'malta-st-elmo';
writePlan(page(`021-${elmo}`, 'St Elmo', '24 May – 23 June 1565', '1565-06-23',
  ['prescott', 'bostan', 'bostanTurgut', 'mallia', 'merriman', 'currey', 'zinkeisen', 'wikipedia', 'wikiElmo']), {
  bbox: harbourBox,
  show,
  emblem: {
    land,
    water: [grandHarbour, marsamxett],
    works: [{ side: 'ottomans', path: f.path([[330, -220], [320, 0], [330, 220]]), width: 30, style: 'trench', id: 'elmo-trenches', name: 'The Ottoman trenches before St Elmo, opened on 24 May' }],
    units: [
      unit('knights', 'fort', 120, 0, 170, 170, DOWN_RIDGE, 'st-elmo-garrison', 'Fort St Elmo and its garrison, fed by boat from Birgu; over 1,500 fall there, 123 of them knights (Prescott)'),
      birgu, senglea,
      unit('ottomans', 'artillery', 480, 0, 300, 150, TO_ELMO, 'sciberras-batteries', 'The Ottoman batteries on the high ground of Mount Sciberras, firing on St Elmo from 24–27 May'),
      unit('ottomans', 'infantry', 820, 0, 420, 200, TO_ELMO, 'ottoman-army', 'The Ottoman army under Mustafa Pasha: about 30,000 (Bosio, Prescott, Merriman), about 35,000 (Bostan)'),
      unit('ottomans', 'artillery', -170, 650, 200, 150, f.face(160), 'tigne-battery', 'Turgut Reis’s four guns on the point across Marsamxett, later Tigné (Currey), firing on the flank of St Elmo'),
      unit('ottomans', 'ships', 750, 470, 650, 140, f.face(180), 'ottoman-fleet', 'The Ottoman fleet under Piyale Pasha, in Marsamxett after the fall of St Elmo: about 240 ships (Bostan), 180 (Lane-Poole)', { rows: 2 }),
      unit('ottomans', 'ships', 1450, 600, 300, 150, f.face(180), 'turgut-galleys', 'Turgut Reis’s galleys from Tripoli, come in early in June'),
    ],
    arrows: [
      arrow('ottomans', [[3700, -150], [2500, 30], [1400, 0], [960, 0]], 110, 'army-up-sciberras', 'The Ottoman army marches from the camp at Marsa up Mount Sciberras, 24 May'),
      arrow('ottomans', [[-160, 580], [-80, 360], [40, 120]], 50, 'tigne-fire', 'Turgut’s guns fire on the flank of St Elmo', 'fire'),
      arrow('knights', [[730, -760], [480, -480], [200, -200]], 60, 'elmo-boats', 'Boats from Birgu bring men and supplies into St Elmo and take off the wounded'),
      arrow('ottomans', [[-650, -700], [-700, 50], [-420, 420], [350, 450]], 100, 'fleet-into-marsamxett', 'After the fall of St Elmo the fleet rounds the point from the open sea into Marsamxett'),
    ],
    clashes: [{ at: f.p(230, 0), size: 120 }],
  },
  markers: {
    [`${elmo}-marsa`]: mark(3900, -350, 'Marsa', 'The Ottoman camp', 'ottomans', 'flag'),
    [`${elmo}-mustafa`]: mark(900, 420, 'Mustafa Pasha', 'Storms St Elmo, 23 June', 'ottomans'),
    [`${elmo}-turgut`]: mark(-300, 900, 'Turgut Reis', 'Struck 18 June; dies 23 June', 'ottomans', 'skull'),
    [`${elmo}-piyale`]: mark(1100, 900, 'Piyale Pasha', 'The fleet into Marsamxett', 'ottomans', 'ship'),
    [`${elmo}-la-valette`]: mark(450, -1250, 'La Valette', 'Feeds St Elmo by boat', 'knights'),
  },
});

// --- 2. Birgu and Senglea: Robles' men and Hasan's, the boats of 15 July, the assaults of August ---
const bs = 'malta-birgu-and-senglea';
writePlan(page(`022-${bs}`, 'Birgu and Senglea', 'June – August 1565', '1565-07-15',
  ['mallia', 'bostan', 'prescott', 'lane', 'zinkeisen', 'merriman', 'wikipedia']), {
  bbox: harbourBox,
  show,
  emblem: {
    land,
    water: [grandHarbour, marsamxett],
    units: [
      birgu, senglea,
      unit('spain', 'infantry', 820, -850, 160, 140, TO_HARBOUR_SE, 'robles-relief', 'Melchor de Robles with some 600 men from Sicily, in Birgu early in July'),
      unit('ottomans', 'infantry', 700, -1800, 650, 200, TO_NW, 'ottoman-army', 'The Ottoman army under Mustafa Pasha, before Birgu'),
      unit('ottomans', 'infantry', 1150, -1750, 230, 180, TO_NW, 'ottoman-army', 'The Ottoman army under Mustafa Pasha, before Fort St Michael'),
      unit('ottomans', 'infantry', 1650, -1600, 420, 180, f.face(70), 'algiers-force', 'Hasan Pasha of Algiers with 25 galleys (Bostan) and 4,000 fresh troops (Zinkeisen), before Senglea'),
      unit('ottomans', 'ships', 1850, -620, 300, 150, f.face(250), 'assault-boats', 'The boats full of troops that cross the harbour against Senglea on 15 July'),
      unit('ottomans', 'artillery', 1300, -100, 400, 150, TO_HARBOUR_SE, 'sciberras-batteries', 'The Ottoman guns on Mount Sciberras'),
      unit('ottomans', 'ships', 750, 470, 650, 140, f.face(180), 'ottoman-fleet', 'The Ottoman fleet under Piyale Pasha in Marsamxett', { rows: 2 }),
    ],
    arrows: [
      arrow('spain', [[200, -1950], [450, -1600], [700, -1000], [780, -900]], 60, 'robles-in', 'Robles’ men slip into Birgu early in July'),
      arrow('ottomans', [[2100, -450], [1700, -700], [1360, -870]], 80, 'boats-assault', 'The boats put off from the opposite shore against Senglea on 15 July, and are beaten off'),
      arrow('ottomans', [[1600, -1480], [1450, -1320], [1300, -1180]], 90, 'hasan-assault', 'Hasan attacks Fort St Michael from the land side on 15 July, and is beaten off'),
      arrow('ottomans', [[700, -1680], [760, -1450], [810, -1270]], 90, 'august-assaults', 'The assaults of 7 August and about 20 August on Birgu fail'),
      arrow('ottomans', [[1150, -1640], [1180, -1400], [1195, -1190]], 70, 'august-assaults', 'The assaults of 7 August and about 20 August on Fort St Michael fail'),
    ],
    clashes: [{ at: f.p(1330, -900), size: 110 }, { at: f.p(1270, -1170), size: 110 }, { at: f.p(820, -1260), size: 110 }],
  },
  markers: {
    [`${bs}-la-valette`]: mark(470, -1250, 'La Valette', 'Holds Birgu', 'knights'),
    [`${bs}-robles`]: mark(400, -650, 'Robles', 'Slips in, early July', 'spain'),
    [`${bs}-hasan`]: mark(2050, -1850, 'Hasan Pasha', 'Attacks St Michael, 15 July', 'ottomans'),
    [`${bs}-mustafa`]: mark(400, -2150, 'Mustafa Pasha', 'Assaults of 7 and 20 August', 'ottomans'),
  },
});

// --- 3. The relief and the leaving: the landing in the north-west, the raising of the siege, the rout ---
const g = frame([14.4025, 35.8857], 0);
const gUnit = unitIn(g), gArrow = arrowIn(g), gMark = markIn(g);
const stPaulsBay = { area: g.path([[9100, 2400], [8000, 1900], [7200, 900], [6800, 0], [6650, -1500], [7300, -1450], [8000, -650], [8700, -250], [9400, 0], [9700, 1500]]), id: 'st-pauls-bay', name: 'St Paul’s Bay' };
const rel = 'malta-the-relief';
writePlan(page(`023-${rel}`, 'The Relief and the Leaving', '6 – 13 September 1565', '1565-09-08',
  ['prescott', 'bostan', 'mallia', 'merriman', 'currey', 'wikipedia']), {
  bbox: g.box([[-2500, -6200], [11000, 12000]], 0),
  show,
  emblem: {
    land,
    water: [grandHarbour, marsamxett, stPaulsBay],
    units: [
      gUnit('spain', 'infantry', 5100, -600, 1000, 420, 0, 'great-relief', 'The relief from Sicily under García de Toledo: 8,000 (Bostan, Wikipedia), 9,600 (Merriman) or 11,000 on 28 galleys (Prescott)'),
      gUnit('ottomans', 'infantry', 6250, 300, 1000, 420, 180, 'ottoman-army', 'The Ottoman army under Mustafa Pasha, routed and driven to St Paul’s Bay'),
      gUnit('ottomans', 'ships', 7900, 900, 1500, 450, 225, 'ottoman-fleet', 'The Ottoman fleet under Piyale Pasha at anchor in St Paul’s Bay; it leaves Malta on 11–13 September', { rows: 2 }),
    ],
    arrows: [
      gArrow('spain', [[9500, -4400], [7000, -3600], [3500, -1700], [700, -350]], 200, 'relief-landing', 'The relief lands on the north-west coast on 6–7 September and marches inland to Mdina'),
      gArrow('ottomans', [[-500, 10500], [1300, 11400], [2400, 10700], [1600, 9100]], 200, 'army-embarks', 'The army raises the siege on 8 September and embarks, and moves round to Marsamxett'),
      gArrow('ottomans', [[1700, 8300], [2700, 5500], [2600, 2600]], 200, 'army-inland', 'The army lands again and marches inland against the relief'),
      gArrow('ottomans', [[2900, 1700], [4000, 1300], [5900, 500]], 200, 'army-rout', 'Routed near Mdina, the army is driven north to St Paul’s Bay', 'dashed'),
      gArrow('spain', [[1100, -900], [2800, -1100], [4800, -800]], 200, 'relief-pursuit', 'The relief drives the Ottomans north to St Paul’s Bay'),
    ],
    clashes: [{ at: g.p(2300, 1300), size: 450 }, { at: g.p(5680, -150), size: 450 }],
  },
  markers: {
    [`${rel}-mdina`]: gMark(-300, -700, 'Mdina', 'The relief comes in, 7 September', 'spain', 'map-pin'),
    [`${rel}-mellieha`]: gMark(9700, -5200, 'Mellieħa', 'The relief lands, 6–7 September', 'spain', 'anchor'),
    [`${rel}-toledo`]: gMark(4300, -2700, 'García de Toledo', 'His relief lands', 'spain'),
    [`${rel}-mustafa`]: gMark(4500, 2600, 'Mustafa Pasha', 'Raises the siege, 8 September', 'ottomans'),
    [`${rel}-piyale`]: gMark(9300, 3300, 'Piyale Pasha', 'Takes the army off', 'ottomans', 'ship'),
  },
});

console.log('malta-1565: harbour bbox', JSON.stringify(harbourBox), 'St Angelo at', JSON.stringify(f.p(785, -785)), 'Mdina at', JSON.stringify(g.p(0, 0)));
