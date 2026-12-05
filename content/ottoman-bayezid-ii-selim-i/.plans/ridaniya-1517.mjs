// Writes the three phase pages of the battle of Ridaniya, 22 January 1517: page.yaml, markers.yaml. Change them
// here and run it again: `node content/ottoman-bayezid-ii-selim-i/.plans/ridaniya-1517.mjs` from the repo root.
//
// The plan is .plan/100-cairo/battles/ridaniya-1517.yaml. The Mamluk line ran behind its ditch from Jebel Ahmar,
// the north end of the Muqattam hills, to the fields of Matariyya (Ibn Iyas, 100.19), some 6.5 km: Jebel Ahmar is
// put at about [31.300, 30.062] and the line's other end near Matariyya at about [31.272, 30.115]. The plan's facing
// is a reconstruction: the Mamluks face north-east towards the road from Birkat al-Hajj, the Ottomans south-west.
// The line here runs along bearing 335 and faces 65, the nearest to Birkat al-Hajj that keeps both ends on their
// places. The camp at Ridaniya (today's Abbasiya) stands behind the right-centre of the line. The Nile is drawn
// from battles/ridaniya-1517-ground.geojson (Natural Earth); it lies west of the field. The widths of the ditch,
// of the units and of the guns' row are unknown and chosen to read on the map; no text gives them.
//
// Reconstructions, which no text tells: the flank column's place before it moves; the Ottoman right coming on
// along the road as the Mamluks expected; the Mamluk vanguard falling back behind the ditch; the Janissaries
// crossing the ditch in the rout. The places of every unit on the plain are a reconstruction from the order the
// sources give (100.18, 100.19), the hills and the line's two ends.
//
// Frame: origin at the middle of the Mamluk line, u along it towards Matariyya (bearing 335), w towards the
// Ottomans (bearing 65). The Mamluk right is at u = -3250 (Jebel Ahmar), their left at u = +3250. The Ottoman left,
// on the side of the hills, is at negative u too.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/100-cairo';

const f = frame([31.286, 30.0885], 335), P = f.p;
const MAM = f.face(90), OTT = f.face(270), TURNED = f.face(225), FACING_PLAIN = f.face(250), ALONG = f.face(0);
// Up the Nile is south: the flight goes towards -u and -w, south-south-west, towards the Nile above Cairo.
const FLIGHT = f.face(240);
const bbox = f.box([[-4600, -2700], [3000, 2900]], 0);

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/100-cairo/battles/ridaniya-1517-ground.geojson'), 'utf8'));
const nile = ground.features.find(x => x.properties.name === 'Nile').geometry.coordinates;
const water = [{ path: nile, width: 500, id: 'nile', name: 'The Nile' }];
const works = [
  { side: 'mamluks', path: f.path([[-3250, 0], [-1600, 40], [0, 0], [1600, -40], [3250, 0]]), width: 40, style: 'trench', id: 'ditch', name: "Tumanbay's ditch, with its shields and wooden screens, from Jebel Ahmar to the fields of Matariyya" },
];

// Units that stand still from phase to phase.
const NAMES = {
  guns: 'Mamluk guns from Alexandria and the Citadel, behind the ditch and its shields, some heavy ones buried in the sand; 200 in some Ottoman sources, a figure in doubt',
  camels: 'About a thousand camel loads of forage, with white and red banners, behind the guns',
  camp: "Tumanbay's camp at Ridaniya",
};
const mamlukGuns = (name = NAMES.guns) => unit('mamluks', 'artillery', 0, -100, 5600, 220, MAM, 'mamluk-guns', name, { count: 14 });
const camp = (name = NAMES.camp) => unit('mamluks', 'camp', -1200, -1500, 500, 500, MAM, 'mamluk-camp', name);

const jebelAhmar = (page, note) => ({ [`${page}-jebel-ahmar`]: mark(-3500, 350, 'Jebel Ahmar', note, 'mamluks', 'mountain') });

// The page keys the generator owns besides the plan: title, date, when, no zones (a close battle view shows
// none), and the sources of the phase.
const SOURCES = {
  emecen: "F. Emecen, 'Ridâniye Savaşı', TDV İslâm Ansiklopedisi, 2008",
  emecenYunus: "F. Emecen, 'Yûnus Paşa', TDV İslâm Ansiklopedisi, 2013",
  ibnIyas: 'Ibn Iyas, An Account of the Ottoman Conquest of Egypt, tr. W. H. Salmon, 1921',
  hammer: 'J. von Hammer-Purgstall, Geschichte des osmanischen Reiches, vol. 2, 1828',
  muir: 'W. Muir, The Mameluke or Slave Dynasty of Egypt, 1896',
  kanat: "C. Kanat, 'Tomanbay', TDV İslâm Ansiklopedisi, 2012",
  turan: "Ş. Turan, 'Hadım Sinan Paşa', TDV İslâm Ansiklopedisi, 1997",
  creasy: 'E. S. Creasy, History of the Ottoman Turks, 1878',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ottoman-bayezid-ii-selim-i/.plans/ridaniya-1517.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, 'when: 1517-01-22', 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the turn: the Ottomans come on in order, wheel towards the Muqattam short of gun range, and a column goes
// around by Jebel Ahmar onto the Mamluk right ---
writePlan(page('021-ridaniya-the-turn', 'Ridaniya: the march around the guns', 'Morning, 22 January 1517', ['emecen', 'ibnIyas', 'hammer', 'muir', 'kanat']), {
  bbox,
  emblem: {
    water, works,
    units: [
      mamlukGuns(), camp(),
      unit('mamluks', 'irregular', 0, -340, 2000, 220, MAM, 'camel-train', NAMES.camels),
      unit('mamluks', 'cavalry', -1700, -650, 2600, 260, MAM, 'mamluk-right', 'Mamluk horse of the right, by Jebel Ahmar'),
      unit('mamluks', 'cavalry', -150, -1000, 900, 260, MAM, 'mamluk-vanguard', 'The Mamluk vanguard, back behind the ditch'),
      unit('mamluks', 'knights', 500, -650, 700, 260, MAM, 'tumanbay', "Tumanbay's armoured squadron, with Alan Bay and Kurt Bay"),
      unit('mamluks', 'cavalry', 2050, -650, 2000, 260, MAM, 'mamluk-left', 'Mamluk horse of the left, towards the fields of Matariyya'),
      unit('ottomans', 'handguns', -3950, -650, 500, 260, ALONG, 'flank-column', 'Ottoman infantry with light guns and muskets, come around by Jebel Ahmar onto the Mamluk flank'),
      unit('ottomans', 'cavalry', -3000, 1650, 900, 260, TURNED, 'rumeli', 'The army of Rumelia under Küçük Sinan Pasha, on the Ottoman left'),
      unit('ottomans', 'cavalry', -2150, 1650, 600, 260, TURNED, 'yunus', 'Yunus Pasha, at the left of the centre'),
      unit('ottomans', 'handguns', -1500, 1750, 500, 260, TURNED, 'janissaries', 'The Janissary musketeers under their agha, Ayas Agha, on the sultan’s left'),
      unit('ottomans', 'artillery', -1250, 1350, 450, 220, TURNED, 'ottoman-guns', 'Ottoman guns, going with the infantry', { count: 5 }),
      unit('ottomans', 'cavalry', -800, 1800, 500, 260, TURNED, 'selim', 'Selim I with the household troops, in the centre'),
      unit('ottomans', 'cavalry', -150, 1750, 600, 260, TURNED, 'sinan', 'The grand vizier Hadım Sinan Pasha, on the sultan’s right'),
      unit('ottomans', 'cavalry', 650, 1750, 600, 260, TURNED, 'vassals', 'Troops of Dulkadir and Adana under Şehsuvaroğlu Ali Bey, Mahmud Bey Ramazanoğlu and Ferruhşad Bey'),
      unit('ottomans', 'cavalry', 1900, 1500, 900, 260, OTT, 'anatolia', 'The Anatolian troops under Mustafa Pasha, on the Ottoman right'),
    ],
    arrows: [
      arrow('mamluks', [[-150, 1150], [-350, 400], [-150, -850]], 110, 'mamluk-vanguard-sortie', 'The Mamluk vanguard rides out to draw the Ottomans onto the guns, then falls back', 'dashed'),
      arrow('ottomans', [[-300, 4200], [-600, 2700], [-1500, 2250], [-2400, 2150]], 140, 'ottoman-turn', 'The Ottoman left and centre advance in order and, short of gun range, turn towards the Muqattam hills'),
      arrow('ottomans', [[1900, 4100], [1900, 2900], [1900, 1700]], 120, 'anatolia-advance', 'The Ottoman right comes on towards the line'),
      arrow('ottomans', [[-2500, 3900], [-3900, 2700], [-4450, 900], [-4150, -550]], 110, 'flank-column-march', 'An Ottoman column goes around by Jebel Ahmar, outside the reach of the hidden guns'),
    ],
  },
  markers: {
    ...jebelAhmar('ridaniya-the-turn', 'North end of the Muqattam hills'),
    'ridaniya-the-turn-kucuk-sinan': mark(-3150, 2350, 'Küçük Sinan Pasha', 'The army of Rumelia', 'ottomans'),
    'ridaniya-the-turn-selim': mark(-900, 2500, 'Selim I', 'Sinan Pasha, Yunus Pasha, Ayas Agha', 'ottomans'),
    'ridaniya-the-turn-mustafa': mark(2000, 2250, 'Mustafa Pasha', 'The Anatolian troops', 'ottomans'),
    'ridaniya-the-turn-vassals': mark(800, 2400, 'Şehsuvaroğlu Ali Bey', 'Dulkadir and Adana', 'ottomans'),
    'ridaniya-the-turn-tumanbay': mark(550, -1150, 'Tumanbay', 'His armoured squadron', 'mamluks'),
  },
});

// --- 2. the charge: the Mamluks leave the ditch, their left breaks, and Tumanbay strikes Sinan Pasha's column ---
writePlan(page('022-ridaniya-the-charge', "Ridaniya: Tumanbay's charge", '22 January 1517', ['emecen', 'emecenYunus', 'kanat', 'turan', 'hammer', 'creasy', 'ibnIyas']), {
  bbox,
  emblem: {
    water, works,
    units: [
      mamlukGuns('Mamluk guns along the ditch, facing empty ground'), camp(),
      unit('mamluks', 'irregular', -1000, 130, 1200, 220, MAM, 'camel-train', 'Camels driven at the Ottoman guns, bolting back into the Mamluk horse'),
      unit('mamluks', 'cavalry', -2700, 350, 1300, 260, MAM, 'mamluk-right', 'Mamluk horse of the right, formed again on the plain'),
      unit('mamluks', 'cavalry', -1000, 420, 1400, 260, MAM, 'mamluk-left', 'Mamluk horse of the left, breaking under the fire'),
      unit('mamluks', 'knights', -150, 1290, 500, 260, MAM, 'tumanbay', "Tumanbay's armoured squadron, with Alan Bay and Kurt Bay, in among Sinan Pasha's column"),
      unit('ottomans', 'handguns', -3850, 100, 500, 260, ALONG, 'flank-column', 'Ottoman infantry with light guns and muskets, firing into the Mamluk flank'),
      unit('ottomans', 'cavalry', -3000, 1650, 900, 260, FACING_PLAIN, 'rumeli', 'The army of Rumelia under Küçük Sinan Pasha'),
      unit('ottomans', 'cavalry', -700, 1360, 300, 260, ALONG, 'yunus', 'Yunus Pasha, falling on the Mamluks who struck Sinan Pasha'),
      unit('ottomans', 'handguns', -1650, 1000, 500, 260, FACING_PLAIN, 'janissaries', 'The Janissary musketeers under Ayas Agha, advancing and firing'),
      unit('ottomans', 'artillery', -1300, 1350, 450, 220, FACING_PLAIN, 'ottoman-guns', 'Ottoman guns, firing on the plain', { count: 5 }),
      unit('ottomans', 'cavalry', -850, 1850, 500, 260, FACING_PLAIN, 'selim', 'Selim I with the household troops, under his banner'),
      unit('ottomans', 'cavalry', -150, 1720, 600, 260, FACING_PLAIN, 'sinan', 'The grand vizier Hadım Sinan Pasha, struck by Tumanbay’s charge'),
      unit('ottomans', 'cavalry', 700, 1750, 600, 260, FACING_PLAIN, 'vassals', 'Troops of Dulkadir and Adana under Şehsuvaroğlu Ali Bey, Mahmud Bey Ramazanoğlu and Ferruhşad Bey'),
      unit('ottomans', 'cavalry', 1900, 1500, 900, 260, FACING_PLAIN, 'anatolia', 'The Anatolian troops under Mustafa Pasha'),
    ],
    arrows: [
      arrow('ottomans', [[-3650, 100], [-3450, 250]], 90, 'flank-column-fire', 'Light guns and muskets fire into the Mamluk flank', 'fire'),
      arrow('ottomans', [[-1650, 880], [-1200, 560]], 90, 'janissaries-fire', 'The Janissaries and the guns fire on the Mamluk left', 'fire'),
      arrow('mamluks', [[-1000, 1050], [-950, 650], [-1000, 200]], 100, 'camel-train-bolt', 'The camels bolt back and trample Mamluk horsemen', 'dashed'),
      arrow('mamluks', [[700, -200], [500, 600], [-100, 1150]], 130, 'tumanbay-charge', "Tumanbay charges from the Mamluk left at Selim's banner"),
      arrow('ottomans', [[-2150, 2050], [-1500, 2250], [-950, 1500], [-800, 1360]], 110, 'yunus-march', 'Yunus Pasha marches fast on the Mamluks who struck Sinan Pasha'),
    ],
    clashes: [{ at: P(-150, 1500), size: 200 }, { at: P(-470, 1330), size: 180 }],
  },
  markers: {
    'ridaniya-the-charge-ayas': mark(-2000, 600, 'Ayas Agha', 'The Janissaries advance firing', 'ottomans'),
    'ridaniya-the-charge-selim': mark(-950, 2300, 'Selim I', 'The target of the charge', 'ottomans'),
    'ridaniya-the-charge-sinan': mark(-50, 2200, 'Sinan Pasha', 'Speared; dies in his tent', 'ottomans', 'skull'),
    'ridaniya-the-charge-yunus': mark(-1400, 2650, 'Yunus Pasha', "Scatters Tumanbay's horsemen", 'ottomans'),
    'ridaniya-the-charge-tumanbay': mark(400, 900, 'Tumanbay', 'With Alan Bay and Kurt Bay', 'mamluks'),
  },
});

// --- 3. the rout: the column from Jebel Ahmar takes the camp, the Mamluks flee up the Nile, Tumanbay withdraws ---
writePlan(page('023-ridaniya-the-rout', 'Ridaniya: the rout', '22 January 1517', ['emecen', 'ibnIyas', 'muir', 'hammer', 'creasy']), {
  bbox,
  emblem: {
    water, works,
    units: [
      mamlukGuns('Mamluk guns along the ditch, taken by the Ottomans'),
      camp("Tumanbay's camp at Ridaniya, with his guns, shields and wagons, taken"),
      unit('mamluks', 'cavalry', -3950, -1650, 800, 260, FLIGHT, 'mamluk-right', 'Mamluk horse of the right, fleeing up the Nile'),
      unit('mamluks', 'cavalry', -3250, -2250, 800, 260, FLIGHT, 'mamluk-left', 'Mamluk horse of the left, fleeing up the Nile'),
      unit('mamluks', 'knights', -2550, -2300, 300, 260, OTT, 'tumanbay', 'Tumanbay with a handful of emirs, withdrawing towards Cairo'),
      unit('ottomans', 'handguns', -1800, -1500, 400, 260, ALONG, 'flank-column', 'Ottoman infantry come down from Jebel Ahmar, in the Mamluk camp'),
      unit('ottomans', 'handguns', -200, -420, 500, 260, OTT, 'janissaries', 'The Janissaries on the line of the Mamluk guns'),
      unit('ottomans', 'cavalry', -3000, 1650, 900, 260, FACING_PLAIN, 'rumeli', 'The army of Rumelia under Küçük Sinan Pasha'),
      unit('ottomans', 'cavalry', -700, 1360, 300, 260, ALONG, 'yunus', 'Yunus Pasha'),
      unit('ottomans', 'artillery', -1300, 1350, 450, 220, FACING_PLAIN, 'ottoman-guns', 'Ottoman guns', { count: 5 }),
      unit('ottomans', 'cavalry', -850, 1850, 500, 260, FACING_PLAIN, 'selim', 'Selim I with the household troops, holding the field'),
      unit('ottomans', 'cavalry', 700, 1750, 600, 260, FACING_PLAIN, 'vassals', 'Troops of Dulkadir and Adana under Şehsuvaroğlu Ali Bey, Mahmud Bey Ramazanoğlu and Ferruhşad Bey'),
      unit('ottomans', 'cavalry', 1900, 1500, 900, 260, FACING_PLAIN, 'anatolia', 'The Anatolian troops under Mustafa Pasha'),
    ],
    arrows: [
      arrow('ottomans', [[-3650, -300], [-3000, -1350], [-2000, -1500]], 120, 'flank-column-descent', "The column comes down from Jebel Ahmar on Tumanbay's camp"),
      arrow('mamluks', [[-2500, 100], [-3100, -700], [-3850, -1450]], 130, 'mamluk-right-flight', 'The Mamluk right flees up the Nile', 'dashed'),
      arrow('mamluks', [[-900, 300], [-2300, -800], [-3150, -2050]], 130, 'mamluk-left-flight', 'The Mamluk left flees up the Nile', 'dashed'),
      arrow('mamluks', [[-600, 950], [-750, -250], [-1900, -1900], [-2450, -2150]], 90, 'tumanbay-withdrawal', 'Tumanbay folds up the royal standard and withdraws towards Cairo', 'dashed'),
      arrow('ottomans', [[-1650, 950], [-900, 350], [-250, -280]], 110, 'janissaries-cross', 'The Janissaries cross the ditch'),
    ],
    clashes: [{ at: P(-1580, -1500), size: 200 }],
  },
  markers: {
    ...jebelAhmar('ridaniya-the-rout', 'The column comes down from here'),
    'ridaniya-the-rout-camp': mark(-800, -1900, 'Ridaniya', 'Tumanbay’s camp, taken', 'mamluks', 'flag'),
    'ridaniya-the-rout-tumanbay': mark(-2150, -2500, 'Tumanbay', 'Folds up the royal standard', 'mamluks'),
    'ridaniya-the-rout-selim': mark(-950, 2300, 'Selim I', 'Holds the field', 'ottomans'),
  },
});

console.log('ridaniya-1517: bbox', JSON.stringify(bbox), 'Jebel Ahmar end', JSON.stringify(P(-3250, 0)), 'Matariyya end', JSON.stringify(P(3250, 0)), 'camp', JSON.stringify(P(-1200, -1500)));
