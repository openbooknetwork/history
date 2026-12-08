// Writes the two phase pages of the siege of Vienna, 27 September – 15 October 1529: page.yaml and markers.yaml of
// 021-vienna-the-ring-closes and 022-vienna-the-gate, after the battle's page 020-vienna. Change them here and run
// it again: `node content/ottoman-suleyman-i/.plans/vienna-1529.mjs` from the repo root.
//
// The plan is .plan/030-vienna/battles/vienna-1529.yaml. Every camp and post stands where Hammer (1834) sets it
// (030.20, 030.22): the places are today's (names.yaml), and the walled city is drawn as the line of the old wall
// inside today's Ring, through the Red Tower, the Stubentor, the Carinthian gate (Kärntnertor), the Augustinian
// church, the Hofburg, the Burgtor, the Schottentor and the Werder. The camps are drawn as blocks over the ground
// each source names; their widths are unknown (the plan's front is unknown for the ring) and chosen to read.
//
// Water. The Danube is the main stream of battles/vienna-1529-ground.geojson (Natural Earth). The Danube canal,
// the arm the city rests on, and the Wien river are estimates drawn here along their courses of today: the ground
// tool with --osm got no answer from any Overpass server (three runs, the last on 8 Dec 2026). Their widths are
// chosen to read.
//
// At the gate: the mines of 9 October went up to right and left of the Carinthian gate, the wide breach on the
// left side of the Carinthian tower towards Reischach's bastion, and a small one on the right side towards the
// Burgtor (Hammer 1829, p. 29). So Reischach's post is drawn east of the gate (towards the Stubentor) and Salm's
// west of it, as the last assault of 14 October has them on the left and the right. The breach of 44 or 45 fathoms
// (030.50), some 80 m, is the gap in the wall east of the gate.
//
// Reconstructions (no text speaks of them): the sortie of 28 September coming back in by the Carinthian gate; the
// grand vizier's camp as the one that dug the mines and stormed the breach from 9 to 12 October; the janissaries'
// march from their camp to the gate, and the place they formed for the assault, south of the Wien.
//
// Frame: origin at St Stephen's, u due north, w due east.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/030-vienna';

const f = frame([16.3725, 48.2085], 0), P = f.p;

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });

// --- the ground ---
// The old wall, clockwise from the Red Tower on the canal.
const W = {
  redTower: [367, 333], stubentor: [-145, 556], southEast: [-430, 380], gate: [-645, -148],
  augustinians: [-445, -370], burg: [-222, -556], burgtor: [33, -719], schottentor: [590, -815], werder: [867, -259],
};
const wallAll = { side: 'neutral', path: f.path([W.redTower, W.stubentor, W.southEast, W.gate, W.augustinians, W.burg, W.burgtor, W.schottentor, W.werder, W.redTower]), width: 30, id: 'city-wall', name: 'The wall of Vienna' };
// After 9 October: the breach east of the gate, some 80 m, from the gate towards Reischach's bastion.
const breachEnd = [-615, -74];
const wallBreached = [
  { side: 'neutral', path: f.path([W.burgtor, W.burg, W.augustinians, W.gate]), width: 30, id: 'city-wall', name: 'The wall of Vienna' },
  { side: 'neutral', path: f.path([breachEnd, W.southEast, W.stubentor, W.redTower]), width: 30, id: 'city-wall', name: 'The wall of Vienna' },
];
const mines = { side: 'ottomans', path: f.path([[-790, -420], [-760, -150], [-730, 120]]), width: 30, style: 'trench', id: 'mines', name: 'The Ottoman mines and siege works before the Carinthian gate' };

const danube = { path: [[16.38663, 48.26], [16.39332, 48.25076], [16.41871, 48.22732], [16.47, 48.1953]], width: 300, id: 'danube', name: 'The Danube' };
const canal = { path: f.path([[5282, -260], [4058, -519], [2613, -630], [1612, -481], [1056, -185], [800, 80], [450, 500], [300, 896], [-390, 1670], [-1280, 2410], [-2060, 3520], [-3170, 5000], [-3600, 6200]]), width: 70, id: 'danube-arm', name: 'The southern arm of the Danube, the Danube canal of today' };
const wien = { path: f.path([[-1700, -2600], [-1500, -1700], [-1134, -778], [-945, -185], [-834, 222], [-667, 556], [-278, 704], [300, 896]]), width: 30, id: 'wien', name: 'The Wien river' };

// --- the garrison's posts, each inside the wall, facing out ---
const palatineRing = unit('habsburgs', 'infantry', -101, 392, 450, 320, 105, 'palatine', 'Philipp, Count Palatine, with 100 horse and fourteen companies of the Empire’s troops, at the Stubentor');
const reischachRing = unit('habsburgs', 'infantry', -470, -40, 400, 320, 165, 'reischach', 'Eck von Reischach with the Lower Austrians, from the Carinthian gate to the Augustinian monastery');
const holneckRing = unit('habsburgs', 'infantry', -300, -330, 320, 320, 230, 'holneck', 'Abel von Holneck with the Styrians, from the Augustinian monastery to the Burg');
const leisser = unit('habsburgs', 'infantry', 40, -470, 320, 320, 237, 'leisser', 'Ulrich Leisser in the Burg');
const fels = unit('habsburgs', 'infantry', 360, -600, 380, 320, 260, 'fels', 'Leonhard von Fels with Austrians and the burghers of Vienna, from the Burgtor to the Schottentor');
const ebersdorf = unit('habsburgs', 'infantry', 660, -400, 400, 320, 333, 'ebersdorf', 'Rempercht von Ebersdorf with the Spaniards, from the Schottentor to the Werder');
const landenstein = unit('habsburgs', 'infantry', 420, 60, 440, 320, 40, 'landenstein', 'Ernst von Landenstein with Bohemian foot, from the Werder to the Red Tower');

// The page keys the generator owns besides the plan: title, date, when, no zones (a close battle view shows none),
// and the sources of the phase.
const SOURCES = {
  merriman: 'Roger Bigelow Merriman, Suleiman the Magnificent 1520–1566 (1944)',
  hammer34: 'Joseph von Hammer-Purgstall, Geschichte des osmanischen Reiches, vol. 2 (1834)',
  hammer29: "Joseph von Hammer-Purgstall, Wien's erste aufgehobene türkische Belagerung (1829)",
  zinkeisen: 'Johann Wilhelm Zinkeisen, Geschichte des osmanischen Reiches in Europa, vol. 2 (1854)',
  beydilli: 'Kemal Beydilli, "Viyana", TDV İslâm Ansiklopedisi',
  wikipedia: 'Wikipedia, "Siege of Vienna (1529)"',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ottoman-suleyman-i/.plans/vienna-1529.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the ring closes: the camps round the city, the boats on the river, the posts on the wall, the sorties ---
const ring = 'vienna-the-ring-closes';
writePlan(page(`021-${ring}`, 'Vienna: the ring closes', '27 September – early October 1529', '1529-09-27',
  ['hammer34', 'hammer29', 'zinkeisen', 'merriman', 'beydilli', 'wikipedia']), {
  bbox: f.box([[-6900, -2900], [5800, 7400]], 300),
  emblem: {
    water: [danube, canal, wien],
    works: [wallAll, mines],
    units: [
      unit('ottomans', 'ships', 4250, 1860, 2000, 320, 234, 'flotilla', 'Kasım Voivode with some 800 nassads manned by martolos (Hammer), along the Danube up to Nussdorf'),
      unit('ottomans', 'cavalry', -6200, 6500, 1400, 400, 315, 'anatolians', 'The Anatolian troops under Behram Pasha, down to the Schwechat'),
      unit('ottomans', 'infantry', -4950, 5250, 900, 400, 315, 'janissaries', 'The janissaries, 12,000 (Hammer), round Süleyman’s tent at Simmering'),
      unit('ottomans', 'infantry', -1500, 1200, 1200, 400, 320, 'grand-vizier', 'The grand vizier İbrahim Pasha’s camp, from St Marx along the Landstraße to the Stubentor and across to the Wienerberg'),
      unit('ottomans', 'infantry', -2200, -500, 1400, 400, 0, 'grand-vizier', 'The grand vizier İbrahim Pasha’s camp, from St Marx along the Landstraße to the Stubentor and across to the Wienerberg'),
      unit('ottomans', 'artillery', -2900, 600, 700, 330, 345, 'artillery-park', 'The park of guns between St Marx and the Wienerberg: 300 guns (Hammer, Merriman, Zinkeisen), almost all light pieces (Merriman)'),
      unit('ottomans', 'cavalry', -3900, -1300, 1200, 400, 20, 'bosnia-serbia', 'The begs of Bosnia and Serbia, on and before the Wienerberg'),
      unit('ottomans', 'cavalry', 100, -2200, 1300, 400, 90, 'rumelians', 'The Rumelian troops under the beylerbey of Rumelia, before the Burgtor'),
      unit('ottomans', 'cavalry', 2000, -2000, 1800, 400, 110, 'mostar', 'The pasha of Mostar, before the Schottentor and out towards Döbling'),
      palatineRing, reischachRing, holneckRing, leisser, fels, ebersdorf, landenstein,
      unit('habsburgs', 'infantry', -900, -450, 320, 320, 200, 'sortie', 'The sortie of 28 September, some 2,500 men (Hammer), out of the Carinthian gate'),
    ],
    arrows: [
      arrow('ottomans', [[-1000, 6700], [1000, 4300], [3100, 2750]], 140, 'flotilla-up', 'Kasım’s boats come up the Danube on 27 September and burn the Danube bridges'),
      arrow('habsburgs', [[-640, -230], [-760, -330], [-860, -380]], 70, 'sortie-out', 'Some 2,500 men sally out of the Carinthian gate on 28 September'),
      arrow('ottomans', [[-980, -620], [-1450, -560], [-1950, -380]], 80, 'ibrahim-escape', 'İbrahim, riding round the walls, is nearly taken by the sortie and gets away', 'dashed'),
      arrow('habsburgs', [[-830, -300], [-700, -200], [-610, -170]], 60, 'sortie-back', 'The sortie falls back into the city', 'dashed'),
      // Hammer (1834): out 'vom Salzthurme aus', the Salt Tower on the canal between the Werder and the Red Tower,
      // to come on the enemy before the Burgtor and the Carinthian gate from the rear.
      arrow('habsburgs', [[640, 30], [980, -200], [1050, -750], [600, -1120], [-150, -1080], [-620, -820], [-820, -600]], 80, 'reischach-sortie', 'Reischach leads 8,000 men out from the Salt Tower, round to take the enemy before the Burgtor and the Carinthian gate in the rear, against the mines and siege works; first week of October'),
    ],
    clashes: [{ at: P(-930, -520), size: 160 }],
  },
  markers: {
    [`${ring}-suleyman`]: mark(-4950, 4300, 'Süleyman', 'His tent at Simmering, 27 September', 'ottomans'),
    [`${ring}-ibrahim`]: mark(-2200, -1650, 'İbrahim Pasha', 'Nearly taken by a sortie, 28 September', 'ottomans'),
    [`${ring}-behram`]: mark(-6200, 5300, 'Behram Pasha', 'The Anatolians, down to the Schwechat', 'ottomans'),
    [`${ring}-kasim`]: mark(4500, 3100, 'Kasım Voivode', 'Burns the Danube bridges, 27 September', 'ottomans'),
    [`${ring}-palatine`]: mark(250, 1250, 'Philipp, Count Palatine', 'Holds the Stubentor', 'habsburgs'),
    [`${ring}-reischach`]: mark(-1300, -1300, 'Reischach', 'Leads 8,000 out, first week of October', 'habsburgs'),
  },
});

// --- 2. the gate: the guns, the mines, the breach, the last assault of 14 October and the leaving ---
const gate = 'vienna-the-gate';
writePlan(page(`022-${gate}`, 'Vienna: the gate', '3 – 15 October 1529', '1529-10-03',
  ['merriman', 'hammer34', 'hammer29', 'zinkeisen', 'beydilli', 'wikipedia']), {
  bbox: f.box([[-1650, -1050], [250, 1050]], 150),
  emblem: {
    water: [wien, canal],
    works: [...wallBreached, mines],
    units: [
      unit('habsburgs', 'infantry', -236, 434, 300, 70, 148, 'palatine', 'Philipp, Count Palatine, with 100 horse and fourteen companies of the Empire’s troops, towards the Stubentor'),
      unit('habsburgs', 'infantry', -503, 41, 330, 70, 158, 'reischach', 'Eck von Reischach with the Lower Austrians, at his bastion on the left of the Carinthian tower'),
      unit('habsburgs', 'infantry', -540, -190, 200, 70, 228, 'salm-katzianer', 'Niklas Salm, with Johann Katzianer, in the breach; Salm’s post on the right of the gate'),
      unit('habsburgs', 'infantry', -290, -410, 250, 70, 230, 'holneck', 'Abel von Holneck with the Styrians, from the Augustinian monastery to the Burg'),
      unit('ottomans', 'infantry', -1250, 450, 600, 220, 330, 'grand-vizier', 'The grand vizier İbrahim Pasha’s camp, before the wall'),
      unit('ottomans', 'artillery', -1450, -760, 380, 130, 30, 'artillery-park', 'The Ottoman guns, almost all light pieces (Merriman), playing on the Carinthian tower from 3 October'),
      unit('ottomans', 'infantry', -1180, -330, 420, 180, 5, 'janissaries', 'The janissaries, for the last assault of 14 October; 1,000 aspers a man offered (Zinkeisen)'),
    ],
    arrows: [
      arrow('ottomans', [[-1380, -690], [-1000, -420], [-690, -170]], 60, 'guns-fire', 'The guns play mainly on the Carinthian tower from 3 October', 'fire'),
      arrow('ottomans', [[-1100, 330], [-850, 130], [-640, -20]], 90, 'breach-assaults', 'The assaults on the breach of 9 October and the days after are beaten off'),
      arrow('ottomans', [[-1090, -180], [-850, -40], [-590, 30]], 80, 'janissary-assault', 'The janissaries storm in three columns on 14 October: at Reischach’s post on the left of the gate'),
      arrow('ottomans', [[-1100, -300], [-850, -230], [-660, -150]], 80, 'janissary-assault', 'The janissaries storm in three columns on 14 October: at the gate'),
      arrow('ottomans', [[-1130, -440], [-850, -380], [-590, -250]], 80, 'janissary-assault', 'The janissaries storm in three columns on 14 October: at Salm’s post on the right of the gate'),
      arrow('ottomans', [[-1300, -150], [-1450, 300], [-1580, 900]], 90, 'janissary-retreat', 'Ordered to give up, the janissaries fall back from the breach; that night the camp is burnt', 'dashed'),
    ],
    clashes: [{ at: P(-600, -20), size: 120 }, { at: P(-610, -230), size: 110 }],
  },
  markers: {
    [`${gate}-carinthian-gate`]: mark(-700, -120, 'Carinthian gate', 'Two mines open a breach, 9 October', 'habsburgs', 'map-pin'),
    [`${gate}-reischach`]: mark(-330, 200, 'Reischach', 'His post holds, 14 October', 'habsburgs'),
    [`${gate}-salm`]: mark(-560, -330, 'Salm, Katzianer', 'Hold the breach; Salm’s leg shattered', 'habsburgs'),
    [`${gate}-ibrahim`]: mark(-1450, 700, 'İbrahim Pasha', 'His camp before the wall', 'ottomans'),
    [`${gate}-janissaries`]: mark(-1400, -150, 'Janissaries', 'Storm in three columns, 14 October', 'ottomans', 'swords'),
  },
});

console.log('vienna-1529: gate at', JSON.stringify(P(...W.gate)), 'tent at', JSON.stringify(P(-4950, 5250)));
