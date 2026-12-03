// Writes the four phase pages of the taking of Palermo, 27 to 30 May 1860: page.yaml, markers.yaml. Change them
// here and run it again: `node content/expedition-of-the-thousand/.plans/palermo-1860.mjs` from the repo root.
//
// The plan is .plan/030-palermo/battles/palermo-1860.yaml. The sources place the fight by named places, not by
// metres, so every unit stands at the real place the plan names for it, taken from the city of today: the bridges
// on the Oreto, the gates, the piazzas, the Cathedral, the Royal Palace, the Castellammare and the Mint (the
// Palazzo delle Finanze, which Garibaldi calls the Palazzo di Finanze). What within such a place is a
// reconstruction: the order of the column at the Scaffa and its length on the road; the places of the Garibaldini
// round the Fiera Vecchia after the break-in; the spread of the insurgents and of the squadre in the streets; the
// places of Landi's, Cataldo's and the Palace troops on the night before the attack (the plan sets them back from
// 27 and 28 May); Bonanno's battalions just below Monreale; Cataldo's troops between the Quattro Venti and the
// Vicaria; the Ponte delle Teste a little downstream of the Ponte dell'Ammiraglio, towards the gate; the place of
// the men of Bergamo and of Sirtori's party before their attacks; and every arrow's line between its two ends.
// No text speaks of any of them. The Oreto is drawn from the ground file; its width is unknown and chosen to read.
// The map's coast here runs some hundreds of metres east of the real shore, so the fleet lies east of the map's
// coast and the city stands on its land as it is.
//
// Frames: the descent needs the pass of Gibilrossa and Monreale, so its bbox takes in the whole plain; each page
// in the city has its own close bbox on its fight, so that each unit stands apart on a phone.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/030-palermo';

const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/030-palermo/battles/palermo-1860-ground.geojson'), 'utf8'));
const ORETO_PATH = ground.features.find(f => f.properties.name === 'Fiume Oreto').geometry.coordinates;
const water = [{ path: ORETO_PATH, width: 40, id: 'oreto', name: 'The Oreto' }];

// Places, [lon, lat].
const PL = {
  gibilrossa: [13.415, 38.066], ciaculli: [13.405, 38.085], favara: [13.389, 38.098], scaffa: [13.383, 38.104],
  ammiraglio: [13.3772, 38.1084], teste: [13.3808, 38.1105], portaTermini: [13.370, 38.114],
  botanical: [13.3730, 38.1112], santAntonino: [13.3632, 38.1097], fiera: [13.367, 38.114],
  pretoria: [13.3622, 38.1158], bologni: [13.3590, 38.1149], cathedral: [13.3561, 38.1144],
  portaNuova: [13.3527, 38.1120], palace: [13.3536, 38.1106], montalto: [13.3562, 38.1085],
  mint: [13.3692, 38.1171], castellammare: [13.3670, 38.1240], quattroVenti: [13.3550, 38.1390],
  englishGarden: [13.3525, 38.1300], monreale: [13.292, 38.081],
};

const GAR = 'garibaldi', BOU = 'two-sicilies';
const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

const bboxPlain = [13.288, 38.058, 13.425, 38.145];
const bboxGate = [13.358, 38.103, 13.386, 38.127];
const bboxRises = [13.345, 38.105, 13.386, 38.128];
const bboxTruce = [13.345, 38.104, 13.386, 38.128];

// The names the units carry, where they stay the same from page to page.
const N = {
  vanguard: 'The vanguard of picked men under Lajos Tüköry, with Giuseppe Missori; two or three score (Trevelyan), a small band (Garibaldi)',
  squadre: 'The Sicilian squadre under Giuseppe La Masa, rather more than 3,000 (Trevelyan)',
  carabineers: 'The Genoese Carabineers',
  bixio: 'The leading companies of Nino Bixio',
  main: 'Garibaldi with the rest of the Thousand; the Thousand about 750 in all (Trevelyan, Thayer), the whole column about 3,000 (Garibaldi)',
  posts: 'Captain Giuseppe Follo’s posts at the Oreto bridges: a battalion (Cava, Thayer), 260 Cacciatori (de’ Sivo) or one company (delli Franci)',
  marra: 'General Marra’s riflemen with two guns at the Porta Sant’Antonino',
  landi: 'General Francesco Landi’s troops at the Piazza Bologni',
  palace: 'Lanza’s troops at the Royal Palace; the garrison of Palermo 16,000 to 24,000 in all, by author',
  cataldo: 'General Cataldo’s troops at the Quattro Venti and the Vicaria prison',
  bonanno: 'General Bonanno’s battalions near Parco and Monreale',
  castellammare: 'The garrison and guns of the Castellammare fort',
  fleet: 'The Bourbon warships in the roads, two by delli Franci',
  insurgents: 'The people of Palermo at the barricades, and from 28 May many of the 2,000 freed prisoners of the Vicaria',
};

// The ground and the Bourbons that stay put on the three pages in the city.
const castellammare = unit(BOU, 'artillery', PL.castellammare, 170, 120, 200, 'castellammare-garrison', N.castellammare);
const fleet = unit(BOU, 'ships', [13.3830, 38.1262], 400, 130, 270, 'fleet', N.fleet, { count: 2 });

// The page keys the generator owns besides the plan: title, date, when, no zones (a close battle view shows
// none), and the sources of the phase.
const SOURCES = {
  trevelyan: 'G. M. Trevelyan, Garibaldi and the Thousand (May 1860) (Longmans, 1909), ch. XVI–XVII and App. P.',
  garibaldi: 'G. Garibaldi, Autobiography, tr. A. Werner, vol. 2, 1849–1872 (Smith and Innes, 1889), ch. VIII.',
  thayer: 'W. R. Thayer, The Life and Times of Cavour, vol. 2 (Houghton Mifflin, 1911), ch. XXX.',
  franci: "G. delli Franci, Cronica della campagna d'autunno del 1860 (Naples, 1870), cap. VII.",
  mundy: 'R. Mundy, H.M.S. Hannibal at Palermo and Naples (Murray, 1863), ch. X–XII.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/expedition-of-the-thousand/.plans/palermo-1860.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the descent: from Gibilrossa down to the plain, and together again at the Scaffa before dawn ---
// The column stands on the road from the Scaffa towards the Ponte dell'Ammiraglio (bearing 314), its head nearest
// the bridge: u runs along the road towards the bridge, w to its right.
const col = frame(PL.scaffa, 314), C = col.p, ROAD = 314;
// The Bourbon first line on the lower Oreto, from the cemetery above Guadagna to the bridges, on the city bank.
const oretoLine = ORETO_PATH.filter(([lon]) => lon >= 13.351 && lon <= 13.3772).map(([lon, lat]) => [lon - 0.00045, lat + 0.00035]);
writePlan(page('021-palermo-the-descent', 'Palermo: the descent', 'Night of 26 to 27 May 1860', '1860-05-27',
  ['trevelyan', 'garibaldi', 'thayer', 'franci', 'mundy']), {
  bbox: bboxPlain,
  emblem: {
    water,
    works: [{ side: BOU, path: oretoLine, width: 40, id: 'oreto-line', name: 'The Bourbon first line on the lower Oreto, from the cemetery above Guadagna to the bridges' }],
    units: [
      unit(GAR, 'infantry', C(350, 0), 270, 270, ROAD, 'vanguard', N.vanguard),
      unit(GAR, 'irregular', C(-150, 0), 420, 450, ROAD, 'squadre', N.squadre),
      unit(GAR, 'infantry', C(-560, 0), 270, 270, ROAD, 'genoese-carabineers', N.carabineers),
      unit(GAR, 'infantry', C(-860, 0), 280, 270, ROAD, 'bixio-companies', N.bixio),
      unit(GAR, 'infantry', C(-1250, 0), 340, 320, ROAD, 'thousand-main-body', N.main),
      unit(BOU, 'infantry', [13.3766, 38.1090], 270, 270, 134, 'oreto-posts', N.posts),
      unit(BOU, 'infantry', [13.3808, 38.1105], 270, 270, 134, 'oreto-posts', N.posts),
      unit(BOU, 'infantry', PL.santAntonino, 270, 270, 135, 'marra-troops', N.marra),
      unit(BOU, 'infantry', PL.bologni, 270, 270, 135, 'landi-troops', N.landi),
      unit(BOU, 'infantry', PL.palace, 360, 270, 90, 'palace-troops', N.palace),
      unit(BOU, 'infantry', PL.quattroVenti, 320, 270, 135, 'cataldo-troops', N.cataldo),
      unit(BOU, 'infantry', [13.3020, 38.0770], 360, 270, 90, 'bonanno-battalions', N.bonanno),
      unit(BOU, 'artillery', PL.castellammare, 270, 270, 180, 'castellammare-garrison', N.castellammare),
      unit(BOU, 'ships', [13.3830, 38.1262], 600, 270, 270, 'fleet', N.fleet, { count: 2 }),
    ],
    arrows: [
      arrow(GAR, [PL.gibilrossa, [13.412, 38.074], PL.ciaculli, [13.399, 38.090], [13.3955, 38.0937]], 110, 'descent',
        'The column goes down the steep track from the pass of Gibilrossa to the plain near Ciaculli'),
      arrow(GAR, [[13.403, 38.088], [13.395, 38.0885], [13.386, 38.0935], [13.3848, 38.0995]], 90, 'squadre-astray',
        'The squadre lose their way near La Favara in the dark, then find the column at the Scaffa'),
    ],
  },
  markers: {
    'palermo-the-descent-gibilrossa': mark(PL.gibilrossa, 'Gibilrossa', 'The column starts down at nightfall, 26 May 1860', GAR, 'mountain'),
    'palermo-the-descent-garibaldi': mark(C(-1200, 520), 'Garibaldi', 'With the Thousand at the tail, 27 May 1860', GAR),
    'palermo-the-descent-la-masa': mark(C(-150, 560), 'La Masa', 'His squadre at the Scaffa, 27 May 1860', GAR),
    'palermo-the-descent-tukory': mark(C(380, -420), 'Tüköry', 'The vanguard at the head, 27 May 1860', GAR),
    'palermo-the-descent-follo': mark([13.3735, 38.1060], 'Follo', 'His posts hold the Oreto bridges, 27 May 1860', BOU),
    'palermo-the-descent-lanza': mark([13.3500, 38.1135], 'Lanza', 'At the Royal Palace, 27 May 1860', BOU),
  },
});

// --- 2. the bridge and the gate: the bridges carried, the barricade pulled down, Garibaldi at the Fiera Vecchia ---
writePlan(page('022-palermo-the-bridge-and-the-gate', 'Palermo: the bridge and the gate', 'Dawn, 27 May 1860', '1860-05-27',
  ['trevelyan', 'garibaldi', 'thayer', 'franci']), {
  bbox: bboxGate,
  emblem: {
    water,
    units: [
      unit(GAR, 'infantry', [13.3688, 38.1142], 120, 120, 270, 'vanguard', `${N.vanguard}: through the barricade at the Porta Termini`),
      unit(GAR, 'infantry', [13.3660, 38.1145], 150, 120, 270, 'thousand-main-body', 'Garibaldi with the rest of the Thousand at the Fiera Vecchia, about four in the morning; the Thousand about 750 in all (Trevelyan, Thayer)'),
      unit(GAR, 'infantry', [13.3682, 38.1165], 120, 120, 270, 'genoese-carabineers', 'The Genoese Carabineers, who carried the two bridges with Bixio'),
      unit(GAR, 'infantry', [13.3684, 38.1120], 120, 120, 270, 'bixio-companies', 'Nino Bixio’s leading companies, who carried the two bridges with the Carabineers'),
      unit(GAR, 'irregular', [13.3643, 38.1120], 200, 130, 270, 'squadre', `${N.squadre}, inside the gate behind the Thousand`),
      unit(BOU, 'infantry', PL.santAntonino, 140, 120, 60, 'marra-troops', N.marra),
      unit(BOU, 'infantry', PL.bologni, 160, 120, 90, 'landi-troops', N.landi),
      // The Palace troops and Cataldo's are not in this phase's plan, and stand outside its close frame.
      castellammare, fleet,
    ],
    arrows: [
      arrow(GAR, [PL.scaffa, [13.3795, 38.1066], PL.ammiraglio, [13.3735, 38.1115], [13.3700, 38.1138]], 70, 'storm-ammiraglio',
        'Tüköry’s vanguard is stopped at the Ponte dell’Ammiraglio; the Carabineers and Bixio carry it, and the column breaks in at the Porta Termini'),
      arrow(GAR, [[13.3815, 38.1062], [13.3815, 38.1088], PL.teste, [13.3752, 38.1124]], 60, 'storm-teste',
        'The Carabineers and Bixio’s companies carry the Ponte delle Teste'),
      arrow(BOU, [[13.3762, 38.1094], [13.3725, 38.1103], [13.3660, 38.1100]], 60, 'oreto-posts-flight',
        'Follo’s posts flee from the bridges towards the city', 'dashed'),
      arrow(BOU, [[13.3642, 38.1102], [13.3692, 38.1133]], 50, 'marra-fire',
        'Marra’s riflemen and two guns fire into the flank of the Thousand at the Porta Termini', 'fire'),
      arrow(BOU, [[13.3850, 38.1250], [13.3712, 38.1148]], 50, 'fleet-fire', 'A warship in the harbour fires on the Porta Termini', 'fire'),
    ],
    clashes: [{ at: PL.ammiraglio, size: 120 }, { at: [13.3710, 38.1133], size: 90 }],
  },
  markers: {
    'palermo-the-bridge-and-the-gate-tukory': mark([13.3724, 38.1142], 'Tüköry', 'Mortally wounded at the Porta Termini, 27 May 1860', GAR, 'skull'),
    'palermo-the-bridge-and-the-gate-garibaldi': mark([13.3638, 38.1182], 'Garibaldi', 'Halts at the Fiera Vecchia, about 4 a.m., 27 May', GAR),
    'palermo-the-bridge-and-the-gate-bixio': mark([13.3740, 38.1110], 'Bixio', 'Carries the two bridges, dawn of 27 May 1860', GAR),
    'palermo-the-bridge-and-the-gate-la-masa': mark([13.3614, 38.1130], 'La Masa', 'His squadre follow into the city, 27 May 1860', GAR),
    'palermo-the-bridge-and-the-gate-marra': mark([13.3620, 38.1086], 'Marra', 'Fires from the Porta Sant’Antonino, 27 May 1860', BOU),
  },
});

// --- 3. the city rises: headquarters at the Piazza Pretoria, the bombardment, Lanza draws in round the Palace ---
writePlan(page('023-palermo-the-city-rises', 'Palermo: the city rises', '27 to 28 May 1860', '1860-05-27',
  ['trevelyan', 'garibaldi', 'thayer', 'franci', 'mundy']), {
  bbox: bboxRises,
  emblem: {
    water,
    units: [
      unit(GAR, 'infantry', PL.pretoria, 140, 120, 270, 'thousand-main-body', 'Garibaldi and the Thousand, with his headquarters at the Piazza Pretoria; the Thousand about 750 in all (Trevelyan, Thayer)'),
      unit(GAR, 'irregular', [13.3655, 38.1185], 200, 130, 270, 'squadre', `${N.squadre}, in the streets`),
      unit(GAR, 'irregular', [13.3610, 38.1205], 280, 150, 270, 'insurgents', N.insurgents),
      unit(GAR, 'irregular', [13.3645, 38.1113], 260, 140, 270, 'insurgents', N.insurgents),
      unit(BOU, 'infantry', [13.3553, 38.1133], 160, 120, 90, 'landi-troops', 'Landi’s troops, driven from the Piazza Bologni to the Royal Palace'),
      unit(BOU, 'infantry', PL.palace, 260, 150, 90, 'palace-troops', 'Lanza’s troops in the Palace district, cut off from the harbour and the fleet; the garrison of Palermo 16,000 to 24,000 in all, by author'),
      unit(BOU, 'infantry', [13.3500, 38.1092], 200, 120, 90, 'bonanno-battalions', 'General Bonanno’s battalions, called back to the Palace'),
      unit(BOU, 'infantry', [13.3503, 38.1124], 200, 120, 90, 'cataldo-troops', 'General Cataldo’s troops, brought round to the Palace at dawn on 28 May'),
      castellammare, fleet,
    ],
    arrows: [
      arrow(BOU, [[13.3584, 38.1151], [13.3570, 38.1146], [13.3560, 38.1139]], 50, 'landi-retreat',
        'Garibaldi drives Landi’s troops from the Piazza Bologni', 'dashed'),
      arrow(BOU, [[13.3360, 38.1060], [13.3430, 38.1080], [13.3480, 38.1090]], 70, 'bonanno-recall',
        'Bonanno’s battalions come down from near Parco and Monreale to the Palace'),
      arrow(BOU, [[13.3540, 38.1375], [13.3500, 38.1300], [13.3478, 38.1200], [13.3492, 38.1138]], 70, 'cataldo-round',
        'Cataldo leaves the Quattro Venti and the Vicaria and goes round to the Palace, dawn of 28 May'),
      arrow(BOU, [[13.3845, 38.1245], [13.3645, 38.1170]], 50, 'fleet-fire', 'The fleet shells the town from shortly after six on 27 May', 'fire'),
      arrow(BOU, [[13.3662, 38.1230], [13.3630, 38.1180]], 50, 'castellammare-fire', 'The Castellammare fort shells the town', 'fire'),
      arrow(BOU, [[13.3556, 38.1110], [13.3602, 38.1150]], 50, 'palace-fire', 'The guns at the Palace shell the centre from the other end', 'fire'),
    ],
  },
  markers: {
    'palermo-the-city-rises-garibaldi': mark([13.3668, 38.1150], 'Garibaldi', 'Headquarters at the Piazza Pretoria, 27 May 1860', GAR),
    'palermo-the-city-rises-landi': mark([13.3588, 38.1120], 'Landi', 'Driven back to the Palace, 27 May 1860', BOU),
    'palermo-the-city-rises-lanza': mark([13.3540, 38.1072], 'Lanza', 'Draws in round the Royal Palace, 27–28 May', BOU),
    'palermo-the-city-rises-bonanno': mark([13.3468, 38.1068], 'Bonanno', 'Called back to the Palace, 27–28 May 1860', BOU),
    'palermo-the-city-rises-cataldo': mark([13.3478, 38.1152], 'Cataldo', 'Comes round to the Palace, dawn of 28 May 1860', BOU),
    'palermo-the-city-rises-mint': mark([13.3700, 38.1174], 'Mint', 'Still held by the Bourbons, 27 May 1860', BOU, 'castle'),
  },
});

// --- 4. the truce: the Cathedral, the Montalto bastion, Buonopane round the town, von Mechel at the Fiera Vecchia ---
writePlan(page('024-palermo-the-truce', 'Palermo: the truce', '29 to 30 May 1860', '1860-05-29',
  ['trevelyan', 'garibaldi', 'thayer', 'franci', 'mundy']), {
  bbox: bboxTruce,
  emblem: {
    water,
    units: [
      unit(GAR, 'infantry', [13.3586, 38.1143], 130, 120, 270, 'thousand-main-body', 'Garibaldi’s party, holding the line at the east end of the Cathedral'),
      unit(GAR, 'infantry', [13.3590, 38.1165], 120, 120, 240, 'bergamo-company', 'The men of Bergamo, driven back from the Cathedral'),
      unit(GAR, 'infantry', PL.montalto, 130, 120, 300, 'sirtori-party', 'Giuseppe Sirtori’s party, holding the Montalto gate and bastion'),
      unit(GAR, 'irregular', [13.3610, 38.1205], 280, 150, 270, 'insurgents', N.insurgents),
      unit(GAR, 'irregular', [13.3632, 38.1110], 220, 130, 270, 'insurgents', N.insurgents),
      unit(BOU, 'infantry', PL.palace, 280, 160, 90, 'palace-troops', 'Lanza’s troops round the Royal Palace, with Landi’s, Bonanno’s and Cataldo’s; the garrison of Palermo 16,000 to 24,000 in all, by author'),
      unit(BOU, 'infantry', [13.3549, 38.1134], 120, 120, 90, 'palace-troops', 'Lanza’s troops round the Royal Palace, with Landi’s, Bonanno’s and Cataldo’s; the garrison of Palermo 16,000 to 24,000 in all, by author'),
      unit(BOU, 'light', [13.3500, 38.1110], 200, 120, 90, 'buonopane-battalions', 'Colonel Buonopane’s two battalions of light infantry, landed from Naples'),
      unit(BOU, 'infantry', [13.3668, 38.1143], 160, 120, 270, 'mechel-column', 'Von Mechel’s column with Major Bosco, holding the Fiera Vecchia under the truce: four battalions, three or four thousand men (Trevelyan); four battalions, four guns and two squadrons (delli Franci); five or six thousand (Garibaldi)'),
      castellammare, fleet,
    ],
    arrows: [
      arrow(GAR, [[13.3603, 38.1168], [13.3582, 38.1158], [13.3566, 38.1149]], 60, 'bergamo-attack',
        'The men of Bergamo take the Cathedral, 29 May'),
      arrow(BOU, [[13.3530, 38.1122], [13.3552, 38.1146], [13.3578, 38.1155]], 60, 'porta-nuova-sortie',
        'Lanza’s troops counter-attack from the Porta Nuova and drive the men of Bergamo back'),
      arrow(GAR, [[13.3598, 38.1093], [13.3574, 38.1087]], 50, 'sirtori-attack', 'Sirtori’s party takes the Montalto gate and bastion'),
      arrow(BOU, [[13.3660, 38.1252], [13.3600, 38.1282], PL.englishGarden, [13.3484, 38.1220], [13.3487, 38.1122]], 70, 'buonopane-march',
        'Buonopane’s battalions land at the Castellammare and march round outside the town by the English Garden to the Palace'),
      arrow(BOU, [PL.botanical, [13.3713, 38.1128], [13.3700, 38.1140], [13.3681, 38.1143]], 70, 'mechel-entry',
        'Von Mechel’s column comes in from the Botanical Garden by the Porta Termini, 30 May'),
    ],
    clashes: [{ at: [13.3573, 38.1147], size: 80 }, { at: [13.3652, 38.1143], size: 90 }],
  },
  markers: {
    'palermo-the-truce-garibaldi': mark([13.3607, 38.1126], 'Garibaldi', 'Holds the Cathedral’s east end, 29 May 1860', GAR),
    'palermo-the-truce-sirtori': mark([13.3588, 38.1068], 'Sirtori', 'Takes the Montalto bastion, 29 May 1860', GAR),
    'palermo-the-truce-lanza': mark([13.3528, 38.1070], 'Lanza', 'Asks for an armistice, morning of 30 May 1860', BOU),
    'palermo-the-truce-buonopane': mark([13.3468, 38.1095], 'Buonopane', 'His two battalions reach the Palace, 29–30 May', BOU),
    'palermo-the-truce-von-mechel': mark([13.3672, 38.1124], 'von Mechel', 'Takes the Fiera Vecchia as the truce begins, 30 May', BOU),
    'palermo-the-truce-mint': mark([13.3700, 38.1174], 'Mint', 'Still held by the Bourbons, 30 May 1860', BOU, 'castle'),
  },
});

console.log('palermo-1860: plain bbox', JSON.stringify(bboxPlain), 'city bboxes', JSON.stringify([bboxGate, bboxRises, bboxTruce]));
