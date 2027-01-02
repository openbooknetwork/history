// The zones of korea-hills-and-talks-1951-1952: the Communist side as one outline of mainland Korea, and the land of the
// UN side as one whole zone for each stage of the front, from July 1951 to October 1952. From the repo root:
//   node content/korea-hills-and-talks-1951-1952/.plans/zones.mjs
// It writes shared/zones/<id>.geojson and .plan/ground.yaml.
//
// How the zones fit. un-side has priority 2 and communist-side 3, so the build cuts the Communist side along the edge of
// the UN side: the front is drawn once. agreed-line (0) and guerrillas (1) lie over both. Zones overrun the sea and the
// Chinese border, and the clip cuts them. Each piece of the front is one line, used by every stage that has it.
//
// What the lines rest on. The claims give the front by hills and towns and never by a line, so every line is an
// estimate that says which places it goes between. Natural Earth lacks the Imjin and the Samicheon and no
// OpenStreetMap server answered: both are drawn by hand along the valley floor of the relief.
//
// Where the hills stand. The coordinates in .wikipedia/ (Maryang-san, Kelly, Old Baldy, Pork Chop Hill, White Horse Hill,
// the hills of Heartbreak Ridge, the rim of the Punchbowl and Kanmubong Ridge) were held against the relief (AWS Terrain
// Tiles, zoom 12): they fall on peaks of the height each hill is named for, or close to them. The other hills are the peak of
// that height at the distance and bearing Hermes or Wood gives: 728, 867, 1024 and 1142 from Hill 894; 418, 334, 347
// and 287 from each other; 355 and 227 south of Maryang-san. Hills 187, 159, 208, 210, 272, 292, 351 and 261 have more than one
// such peak near, and the lines keep each candidate that was found on the same side where they can.
// Geonbongsan, Hyangnobong and Songhyeon-ri stand where OpenStreetMap has them. Hill 124 is the peak of 130 m southwest of Bunker
// Hill; Hills 1050 and 974 are the peaks of 1,045 and 972 m west and northwest of Hill 636.
// The "about" points of the plans (map.yaml) differ for some of them: Maryang-san and Hills 355, 217 and 199 stand there
// some 3 km too far south, and Hills 894, 931 and 851 some 1.5 to 2 km too far north. The lines follow the real sites.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('korea-hills-and-talks-1951-1952');
const clip = ['North Korea', 'South Korea'];

// ---------------------------------------------------------------------------------------------------------------
// The points where lines meet, from west to east
const SEA = [126.0, 37.75], HAN = [126.672, 37.775], NW = [126.735, 37.89], SGR = [126.845, 37.984];   // Sanggorangpo
const B1 = [126.9025, 37.991], B2 = [126.969, 38.0025], CHG = [127.017, 38.068], BEND = [127.025, 38.122], FWD = [126.935, 38.036];
const SMC = [126.872, 38.009], SAM = [126.857, 38.055], C0 = [126.888, 38.095], C1 = [126.891, 38.108], C3 = [126.935, 38.124], IMJ = [126.965, 38.137];
const M1 = [126.728, 37.953], M2 = [126.758, 37.969], M3 = [126.764, 37.984], M4 = [126.782, 37.995];
const Q = [127.01, 38.15], J1 = [127.05, 38.162], J2 = [127.14, 38.225], J3 = [127.2, 38.275], V1 = [127.03, 38.183], V3 = [127.0165, 38.2225];
const V2 = [127.033, 38.246], P2 = [127.083, 38.28], P3 = [127.135, 38.2925], O1 = [127.035, 38.252], O2 = [127.071, 38.266];
const T = [127.265, 38.315], G1 = [127.46, 38.315], G2 = [127.85, 38.255], F1 = [127.68, 38.392], FC = [127.718, 38.387], F2 = [127.75, 38.383];
const H1 = [127.94, 38.277], H2 = [127.956, 38.258], BW = [127.985, 38.245], HE = [128.004, 38.305], HF = [127.98, 38.325];
const X1 = [127.97, 38.228], X2 = [128.06, 38.238], XB = [128.0, 38.262], XA = [128.03, 38.266], XC = [128.04, 38.29], XE = [128.043, 38.306];
const X4 = [128.105, 38.247], X5 = [128.185, 38.28], X6 = [128.32, 38.37], X7 = [128.205, 38.34], X9 = [128.11, 38.334];
const Y0 = [128.15, 38.337], Y1 = [128.17, 38.341], Y2 = [128.193, 38.3685], XF = [128.37, 38.47], XG = [128.335, 38.445];
const E1 = [128.5, 38.53], E2 = [128.45, 38.603], E3 = [128.44, 38.638], YALU = [124.1, 39.8], TUMEN = [131.0, 42.3];

const L = {
  // the frame of the land
  north: z.est('the land border with China and Russia, run on purpose some way beyond the Yalu and the Tumen: the clip to North Korea cuts it there', [YALU, [124.1, 40.3], [126.0, 41.4], [126.8, 42.1], [128.6, 42.4], [129.5, 43.2], [130.5, 43.2], TUMEN]),
  eastNorth: z.est('the open sea off the east coast, from south of Kosong to the Tumen: the coast cuts it', [E3, [128.45, 38.8], [128.0, 39.2], [128.0, 39.6], [129.3, 40.3], [130.1, 40.8], [130.2, 41.8], TUMEN]),
  seaWolbisan: z.est('the open sea off the east coast between Hill 148 and Wolbisan: the coast cuts it', [E2, E3]),
  sea148: z.est('the open sea off the east coast from north of Ganseong to Hill 148: the coast cuts it', [E1, E2]),
  south: z.est('the open sea round the south, with Ganghwa, Jindo and Geoje inside: the coast cuts it', [E1, [128.8, 38.2], [129.4, 37.4], [129.8, 36.6], [129.8, 35.6], [129.3, 34.9], [128.7, 34.45], [127.6, 33.95], [126.4, 33.9], [125.2, 34.1], [125.2, 34.9], [125.8, 35.7], [125.7, 36.7], [125.9, 37.3], SEA]),
  westNorth: z.est('the sea off the west coast from the Yalu to the mouth of the Han, close to the shore: the islands off it have no claim and stay outside', [YALU, [124.5, 39.62], [124.85, 39.5], [125.15, 39.4], [125.0, 39.1], [125.0, 38.8], [124.8, 38.6], [124.75, 38.35], [124.55, 38.1], [124.9, 38.0], [124.95, 37.85], [125.15, 37.66], [125.45, 37.62], [125.72, 37.72], SEA]),
  jeju: z.est('the sea round the island of Jeju, which the land of the UN side holds by inference: the coast cuts it', [[126.05, 33.1], [127.05, 33.1], [127.05, 33.65], [126.05, 33.65], [126.05, 33.1]]),
  ulleungdo: z.est('the sea round the island of Ulleungdo, which the land of the UN side holds by inference: the coast cuts it', [[130.75, 37.4], [131.0, 37.4], [131.0, 37.6], [130.75, 37.6], [130.75, 37.4]]),

  // the mouth of the Han to the Samicheon
  han: z.est('the channel of the Han north of Gyodong and Ganghwa, to where the Imjin comes in: 030.48 begins the line there', [SEA, [126.15, 37.80], [126.25, 37.83], [126.33, 37.82], [126.40, 37.837], [126.47, 37.835], [126.53, 37.79], [126.58, 37.77], HAN]),
  imjinMouth: z.est('the lowest Imjin, along its valley floor in the relief: the edge at every stage, as no claim gives a UN post on its far bank here', [HAN, [126.666, 37.815], [126.68, 37.84], [126.72, 37.85], [126.76, 37.86], [126.745, 37.872], NW]),
  imjinMunsan: z.est('the Imjin from Munsan to Sanggorangpo: the South Korean line west of Sanggorangpo ran south of the river (020.109), and in July the Communist side claimed the land west of it', [NW, [126.742, 37.905], [126.773, 37.914], [126.79, 37.916], [126.792, 37.901], [126.806, 37.891], [126.821, 37.907], [126.828, 37.927], [126.833, 37.95], [126.838, 37.975], SGR]),
  imjinKorangpo: z.est('the Imjin below Jeokseong, along its valley floor in the relief: no UN post beyond it before 8 September 1951', [SGR, [126.861, 37.989], [126.871, 37.984], [126.875, 37.968], [126.888, 37.966], [126.893, 37.978], B1]),
  imjinChoksong: z.est('the Imjin at the two crossings of 8 September 1951 (020.108): the edge until that day', [B1, [126.919, 37.985], [126.94, 37.982], [126.959, 37.991], B2]),
  imjinHantan: z.est('the Imjin past the mouth of the Hantan, north to the height of Chung-gol', [B2, [126.966, 38.014], [126.98, 38.024], [126.988, 38.009], [127.011, 38.004], [127.02, 38.03], [127.024, 38.042], CHG]),
  wyomingSamicheon: z.est('the Wyoming line from Sanggorangpo to the Samicheon (020.109): the South Koreans took over the land west of the stream on 1 October 1951 (020.110), and no claim has it lost', [SGR, [126.86, 38.0], SMC]),
  imjinKyeho: z.est('the Imjin west of Yeoncheon, up to its double bend', [CHG, [127.015, 38.088], [127.023, 38.106], BEND]),
  bridgehead: z.est('the bridgehead of 8 September 1951 over the two crossings near Jeokseong (020.108): its depth, some 2 km, is in no claim', [B1, [126.905, 38.003], [126.925, 38.012], [126.95, 38.01], B2]),
  wyomingWest: z.est('the Wyoming line from the Samicheon on (020.109), set 6,000 to 8,000 yards southeast of the Jamestown line (020.111)', [SMC, [126.88, 38.015], [126.905, 38.025], FWD]),
  wyomingEast: z.est('the Wyoming line on to Chung-gol and the Imjin (020.109): the site of Chung-gol is inferred', [FWD, [126.965, 38.05], [126.985, 38.062], CHG]),
  canadianForward: z.est('the forward positions of the Canadians, some 2,000 yards before Wyoming and east of the Samicheon (020.110): no claim names a hill there', [SMC, [126.874, 38.015], [126.88, 38.03], [126.89, 38.042], [126.92, 38.045], FWD]),
  canadians187: z.est('up the Samicheon to the ground of the Royal Ulster Rifles, who had all their goals, Hill 179, Hill 127 and their part of the Jamestown line, by the evening of 4 October 1951 (Strange Battleground, the Canadian history), then behind Hill 159, which stays outside, and round Hill 187 to Hill 210 (020.78): where the ground of the Ulsters ended in the north is inferred', [SMC, [126.872, 38.012], [126.861, 38.035], [126.861, 38.045], [126.874, 38.0495], [126.8835, 38.055], [126.884, 38.075], C0]),
  samicheon: z.est('the Samicheon below the Jamestown line, along its valley floor in the relief: the left of the Canadians', [SMC, [126.872, 38.012], [126.859, 38.035], SAM]),
  jamestownCanadians: z.est('the Jamestown line from the Samicheon round Hill 159 to Hill 210 (020.112)', [SAM, [126.868, 38.066], [126.88, 38.08], C0]),
  marineWest: z.est('the Jamestown line from the Imjin past Panmunjom, which stays outside: no claim gives its course', [NW, [126.72, 37.905], [126.712, 37.925], [126.717, 37.942], M1]),
  marineBunker: z.est('the main line behind Bunker Hill, some 700 yards from its crest and a little more than 200 from Hill 124 (050.35), measured from the sites used here', [M1, [126.7347, 37.9581], [126.7432, 37.9635], [126.748, 37.9635], M2]),
  siberia: z.est('round Siberia, Hill 58A, a little over a quarter of a mile before the main line (050.21)', [M1, [126.7347, 37.9581], [126.7432, 37.9635], [126.7445, 37.969], [126.748, 37.9705], [126.752, 37.969], [126.753, 37.9665], M2]),
  bunkerNear: z.est('Hill 124 and the near slope of Bunker Hill, up to the crest: the edge on the crest is inferred (050.34)', [M1, [126.729, 37.9595], [126.7325, 37.963], [126.7345, 37.9655], [126.738, 37.9667], [126.7405, 37.968], [126.7435, 37.967], [126.745, 37.9635], [126.748, 37.9635], M2]),
  bunkerWhole: z.est('round the whole of Bunker Hill and Hill 124: the northern slope is inferred from the Chinese leaving the hill (050.39)', [M1, [126.729, 37.9595], [126.7315, 37.9635], [126.734, 37.9685], [126.738, 37.9705], [126.742, 37.9705], [126.7435, 37.967], [126.745, 37.9635], [126.748, 37.9635], M2]),
  marineMiddle: z.est('the main line between Bunker Hill and Stromboli, with Hills 110 and 120 outside', [M2, [126.761, 37.977], M3]),
  marineStromboli: z.est('the main line behind Stromboli, 250 yards from it (050.37)', [M3, [126.773, 37.9895], M4]),
  stromboli: z.est('round Stromboli, Hill 48A, some 4,500 yards northeast of Bunker Hill (050.36), with Hill 104 outside', [M3, [126.767, 37.9905], [126.771, 37.9935], [126.775, 37.9935], [126.778, 37.992], M4]),
  hook: z.est('the Jamestown line from the marines to the Samicheon: no claim gives its course', [M4, [126.80, 38.005], [126.825, 38.025], [126.84, 38.042], SAM]),

  // the Commonwealth Division, from Hill 210 to the double bend of the Imjin
  hill227: z.est('the west side of Hill 227, taken on 4 October 1951 (020.75)', [C0, C1]),
  hills227and355: z.est('north of Hills 227 and 355, along the valley between them and Maryang-san (020.69)', [C1, [126.896, 38.1125], [126.905, 38.1135], [126.92, 38.1145], C3]),
  sierra: z.est('round the top of Maryang-san and Sierra, with the Hinge and Hill 217 outside (020.83)', [C1, [126.896, 38.1125], [126.905, 38.1135], [126.911, 38.12], [126.9095, 38.13], [126.91, 38.138], [126.92, 38.1415], [126.93, 38.136], C3]),
  hinge: z.est('round Maryang-san with the Hinge and Hill 217 (020.84, 020.86)', [C1, [126.895, 38.115], [126.8945, 38.127], [126.895, 38.1365], [126.901, 38.1415], [126.92, 38.1425], [126.93, 38.136], C3]),
  saddle355: z.est('Hill 355 with the saddle west of it, and Hill 227 outside (030.27)', [C0, [126.899, 38.1], [126.9035, 38.106], [126.904, 38.1115], [126.92, 38.1145], C3]),
  hill199: z.est('round Hill 199 to the double bend of the Imjin (020.74)', [C3, [126.945, 38.128], [126.957, 38.129], IMJ]),
  kelly: z.est('round Outpost Kelly, a mile west of the double bend of the Imjin (050.59), and Hill 105 beside it', [C3, [126.937, 38.136], [126.94, 38.1445], [126.95, 38.1455], [126.958, 38.142], IMJ]),

  // the US 1st Cavalry and 3rd Divisions, from the Imjin to Cheorwon
  julyImjin: z.est('the line of July from the Imjin toward Cheorwon (010.10), short of Hill 222', [BEND, [127.035, 38.14], J1]),
  hill222: z.est('from the Imjin round Hill 222 (020.61)', [IMJ, [126.985, 38.144], [126.9966, 38.1455], Q]),
  hill222Back: z.est('from Hill 222 back to the line of July', [Q, J1]),
  julyYeoncheon: z.est('the line of July northwest of Yeoncheon (010.10), short of Hills 272, 418 and 477', [J1, [127.075, 38.19], [127.10, 38.205], J2]),
  julyCheorwon: z.est('the line of July to just north of Cheorwon (010.10, 050.3)', [J2, [127.17, 38.25], J3]),
  cavalryQ: z.est('the east side of the ground before Hills 272 and 346, which were still Chinese (020.64)', [Q, V1]),
  cavalry7: z.est('before Hills 287 and 347, still Chinese at the start of 7 October (020.63), to Hill 334 west of Hill 418', [V1, [127.037, 38.195], [127.04, 38.215], [127.037, 38.232], V2]),
  cavalry10: z.est('round Hill 287 to Hill 347, with Hills 272, 346 and 230 outside (020.63)', [V1, [127.0262, 38.193], [127.0245, 38.203], [127.022, 38.215], V3]),
  jamestownCavalry: z.est('round Hills 230 and 346, north of the double bend of the Imjin (020.65)', [IMJ, [126.962, 38.152], [126.963, 38.168], [126.972, 38.182], [126.985, 38.19], [126.998, 38.198], [127.006, 38.212], V3]),
  hill347: z.est('round Hill 347, with Old Baldy and Pork Chop Hill outside (020.63)', [V3, [127.0165, 38.2315], [127.023, 38.238], V2]),
  hill418: z.est('north of Hills 334, 313 and 418 (020.62)', [V2, [127.042, 38.2485], [127.063, 38.249], [127.075, 38.262], P2]),
  flank292: z.est('the west side of the ground won on 4 October 1951, with Hill 477 outside (020.115)', [J2, [127.135, 38.245], [127.12, 38.256], [127.095, 38.262], [127.083, 38.27], P2]),
  hills292and281: z.est('round Hills 292 and 281 (020.115)', [P2, [127.1, 38.29], [127.113, 38.2925], P3]),
  thirdRight: z.est('the ground of the US 65th Regiment up to the Jamestown line, with Hill 395 outside (020.116): how far it reached is inferred', [P3, [127.15, 38.284], [127.175, 38.288], J3]),
  hill395: z.est('round Hill 395 to five miles northeast of Cheorwon, where the Jamestown line ended (050.3)', [P3, [127.137, 38.304], [127.146, 38.307], [127.16, 38.303], [127.18, 38.3], [127.22, 38.31], T]),
  outposts: z.est('round Old Baldy and Pork Chop Hill, before the main line (050.1, 050.2)', [V3, [127.003, 38.222], [126.999, 38.226], [126.9995, 38.232], [127.01, 38.238], [127.013, 38.2455], [127.022, 38.247], O1]),
  outpostStrip: z.est('a narrow strip for the other outposts of June 1952, whose places are in no claim (040.38), with Outpost Eerie outside', [O1, [127.058, 38.257], O2]),
  eerie: z.est('round Outpost Eerie, eight miles west and a little north of Cheorwon (040.38)', [O1, [127.036, 38.268], [127.042, 38.277], [127.061, 38.278], [127.067, 38.268], O2]),
  outpostEnd: z.est('from the strip of outposts back to the main line before Hill 292', [O2, P2]),

  // the Iron Triangle to the Pukhan
  julyTriangle: z.est('the base of the Iron Triangle, from Cheorwon to north of Gimhwa (010.10)', [J3, [127.265, 38.283], [127.35, 38.29], G1]),
  jamestownKumhwa: z.est('from the end of the Jamestown line to north of Gimhwa: no claim gives its course', [T, [127.33, 38.312], [127.4, 38.313], G1]),
  julyKumsong: z.est('the line of July southeast from Gimhwa toward the Punchbowl (010.10)', [G1, [127.53, 38.32], [127.68, 38.295], G2]),
  bulge: z.est('the bulge to the heights just south of Kumsong, with the town outside (020.105, 050.15)', [G1, [127.49, 38.33], [127.53, 38.365], [127.56, 38.395], [127.6, 38.41], [127.64, 38.403], F1]),
  fingerBehind: z.est('the main line behind Finger Ridge', [F1, [127.7, 38.388], FC]),
  finger: z.est('round the outpost on Finger Ridge, two miles west of Capitol Hill (050.55)', [F1, [127.69, 38.396], [127.694, 38.405], [127.701, 38.408], [127.708, 38.403], [127.711, 38.393], FC]),
  capitolBehind: z.est('the main line behind Capitol Hill, which overlooked it (050.16)', [FC, [127.735, 38.386], F2]),
  capitol: z.est('round Capitol Hill, seven miles east of Kumsong (050.16)', [FC, [127.726, 38.395], [127.729, 38.404], [127.736, 38.408], [127.743, 38.403], [127.745, 38.392], F2]),
  hill1220: z.est('from Capitol Hill over the Pukhan to Hill 1220 and the valley of Mundeung-ri, with the town outside (020.50)', [F2, [127.79, 38.37], [127.85, 38.362], [127.9, 38.362], [127.92, 38.366], [127.935, 38.36], [127.95, 38.346], [127.972, 38.338], HF]),

  // the US X Corps: west of the valley of Mundeung-ri, Heartbreak Ridge and Bloody Ridge
  julyXCorps: z.est('the line of July west of Bloody Ridge, with Hills 1142, 1024 and 867 outside', [G2, [127.91, 38.245], X1]),
  bloodyJuly: z.est('the line south of Bloody Ridge and of Hills 710 and 731, some two miles south of Hill 983', [X1, [128.01, 38.228], [128.04, 38.232], X2]),
  hills710and731: z.est('round Hills 710 and 731, with Bloody Ridge outside (010.38)', [X1, [128.0, 38.236], [128.01, 38.246], [128.03, 38.2465], [128.045, 38.24], X2]),
  hills940and773: z.est('round Hills 940 and 773, with Hill 983 outside (010.43, 010.44)', [X1, [128.0, 38.236], [128.01, 38.246], [128.0165, 38.247], [128.0175, 38.26], [128.03, 38.262], [128.042, 38.26], [128.046, 38.245], X2]),
  bloodySouthwest: z.est('the southwest end of Bloody Ridge, behind the line of July', [X1, BW]),
  bloodyWest: z.est('the west end of Bloody Ridge (010.54)', [BW, XB]),
  bloodyNorth: z.est('the north side of Bloody Ridge: no claim gives the line between it and Heartbreak Ridge', [XB, XA]),
  bloodyToRim: z.est('from Bloody Ridge round the northwest rim of the Punchbowl (010.75): no claim gives the line', [XA, [128.055, 38.27], [128.068, 38.279], [128.08, 38.305], [128.095, 38.325], X9]),
  sataeRi: z.est('the south of the valley of Satae-ri, with Hill 702 (020.27)', [XA, [128.035, 38.28], XC]),
  hill868South: z.est('between Heartbreak Ridge and Hill 868', [XC, XE]),
  hill868: z.est('round Hill 868, a little over two miles east of Hill 931 (020.25), to the northwest rim of the Punchbowl', [XE, [128.055, 38.315], [128.07, 38.317], [128.085, 38.32], [128.1, 38.33], X9]),
  hill894: z.est('round Hill 894, the southern peak, with Hill 931 outside (020.28)', [XB, [128.004, 38.28], [128.005, 38.2935], [128.018, 38.2955], XC]),
  hill1142: z.est('forward to Hills 1142 and 1024 (020.34)', [G2, [127.89, 38.268], [127.915, 38.28], [127.93, 38.281], H1]),
  hill1024: z.est('the east side of Hill 1024, with Hill 867 outside (020.34)', [H1, [127.955, 38.27], H2]),
  hill1024East: z.est('from Hill 1024 back to Bloody Ridge, with Hills 867 and 728 outside', [H2, BW]),
  hill728: z.est('round Hill 728, 2,000 yards west of Hill 894, and over to Hill 931 (020.44)', [H2, [127.975, 38.262], [127.985, 38.28], [127.992, 38.293], HE]),
  hill931: z.est('round Hill 931, with Hill 851 outside (020.43)', [HE, [128.015, 38.3085], [128.03, 38.309], XE]),
  hill867: z.est('round Hills 867 and 636, with Hill 1005 outside (020.44)', [H1, [127.94, 38.3], [127.95, 38.325], [127.957, 38.333], [127.97, 38.333], HF]),
  hill1005: z.est('over Hill 1050 and the Kim Il Sung range, which the South Korean 8th Division gained on 11 October 1951, and round Hill 1005 (020.44) and Hill 974, taken on 12 October, with Hill 1220 outside (020.50): Hermes names the two other hills in Truce Tent and Fighting Front, and how far along the range the South Koreans stood is inferred', [G2, [127.885, 38.27], [127.903, 38.288], [127.908, 38.305], [127.912, 38.325], [127.92, 38.343], [127.932, 38.347], [127.945, 38.343], [127.957, 38.336], [127.97, 38.333], HF]),
  mundeungValley: z.est('over the valley of Mundeung-ri from Hill 636 to Hill 931', [HF, [127.985, 38.31], HE]),
  hill851: z.est('over the valley of Mundeung-ri, south of the town, and round Hill 851, the northern peak of Heartbreak Ridge (020.49)', [HF, [127.99, 38.327], [128.005, 38.323], [128.017, 38.322], [128.03, 38.316], XE]),

  // the Punchbowl, Kanmubong Ridge and the J Ridge
  outside1179: z.est('the southwest edge of the Punchbowl, with Hill 1179 outside (010.29)', [X2, [128.085, 38.245], X4]),
  hill1179: z.est('round Hill 1179, at the southwest edge of the Punchbowl (010.29)', [X2, [128.061, 38.262], [128.068, 38.276], [128.082, 38.277], [128.092, 38.262], X4]),
  southRim: z.est('the southern rim of the Punchbowl (010.10, 010.28)', [X4, [128.135, 38.243], [128.165, 38.255], X5]),
  julyJRidge: z.est('the line of July south of the J Ridge, from which it was attacked (010.20)', [X5, [128.21, 38.3], [128.25, 38.32], [128.29, 38.34], X6]),
  jRidgeWest: z.est('between the east rim of the Punchbowl and the J Ridge: the ground there is inferred', [X5, [128.2, 38.305], X7]),
  jRidge: z.est('round the J Ridge with Hills 1031 and 965 (010.17, 010.22)', [X7, [128.225, 38.36], [128.245, 38.378], [128.27, 38.385], [128.29, 38.382], X6]),
  yokeWest: z.est('the northern rim of the Punchbowl by Hills 930 and 1026 (010.74)', [X9, [128.125, 38.335], [128.14, 38.334], Y0]),
  yokeMiddle: z.est('the northern rim of the Punchbowl by Hill 924 (010.74)', [Y0, Y1]),
  yokeEast: z.est('the northern rim of the Punchbowl by Hills 702 and 602 (010.74), with Hill 673 outside', [Y1, [128.185, 38.3435], X7]),
  hill673: z.est('round Hill 673, with Hills 749 and 751 outside (020.5)', [Y1, [128.178, 38.3545], [128.188, 38.3565], [128.2, 38.355], X7]),
  hills749and751: z.est('round Hills 751 and 749, with Hill 812 outside (020.113, 020.7, 020.13)', [Y0, [128.149, 38.354], [128.155, 38.359], [128.175, 38.361], [128.185, 38.3645], Y2]),
  hill812: z.est('round Hill 812, with Hills 980 and 1052 outside (020.19)', [Y0, [128.149, 38.354], [128.155, 38.359], [128.163, 38.366], [128.167, 38.376], [128.18, 38.3765], Y2]),
  kanmubongEast: z.est('the east end of Kanmubong Ridge, behind Hill 749', [Y2, [128.203, 38.362], [128.207, 38.35], X7]),

  // the east coast
  julyGanseong: z.est('the line of July northeast from the J Ridge, behind Ganseong (010.10)', [X6, [128.35, 38.42], XF]),
  julyChodo: z.est('to the coast north of Ganseong, by Chodo-ri (010.10)', [XF, [128.4, 38.51], E1]),
  geonbongsan: z.est('the line of 6 September 1951 from Hyangnobong to Geonbongsan, which the Korean encyclopedia gives by these places (its article on the battle of Wolbisan and Hill 351): the edge runs just before the top of Geonbongsan', [X6, [128.327, 38.4], [128.332, 38.43], XG]),
  songhyeon: z.est('the same line of 6 September 1951 on from Geonbongsan to Songhyeon-ri and the coast, with the village inside', [XG, [128.352, 38.51], [128.364, 38.572], [128.41, 38.576], E1]),
  hills351and148: z.est('round Hills 351 and 148, with Hills 261 and 350 outside (020.96)', [XG, [128.34, 38.53], [128.325, 38.575], [128.319, 38.597], [128.33, 38.603], E2]),
  wolbisan: z.est('round Wolbisan with Hills 350 and 261, south of Kosong (020.97, 020.98)', [XG, [128.333, 38.53], [128.305, 38.58], [128.293, 38.61], [128.288, 38.632], [128.297, 38.639], [128.315, 38.639], E3]),
  hill148: z.est('round Hill 148, which no claim has lost, with Hill 351 and Wolbisan outside (030.25). The Korean encyclopedia has Hill 351 lost and also names it on the new line of the South Korean 11th Division, Hills 339, 351, 208 and 37, without saying how: the edge runs just short of it. Two peaks near 340 m stand side by side there, which may be Hills 339 and 351, and both stay outside; peaks of some 208 m and 37 m behind Hill 148 and by the coast are inside, and which peaks the source means is inferred', [XG, [128.342, 38.53], [128.336, 38.565], [128.343, 38.5845], [128.347, 38.5905], [128.36, 38.599], E2]),

  jiri: z.est('the mountain mass round Cheonwangbong and Nogodan, twenty miles northwest of Jinju (030.69), with the towns outside: no claim gives a line', [[127.48, 35.3], [127.53, 35.375], [127.62, 35.405], [127.71, 35.41], [127.79, 35.375], [127.815, 35.33], [127.785, 35.275], [127.69, 35.25], [127.54, 35.25], [127.48, 35.3]]),
};

L.sea148Back = z.back(L.sea148); L.seaWolbisanBack = z.back(L.seaWolbisan);   // the same sea lines, run from north to south

// ---------------------------------------------------------------------------------------------------------------
// The sites the tests use: the peaks and towns of the head of this file
const AT = {
  kaesong: [126.55, 37.97], panmunjom: [126.6645, 37.9611], kumsong: [127.60, 38.43], kosong: [128.317, 38.667], 'mundeung-ri': [127.99, 38.35],
  cheorwon: [127.205, 38.252], ganseong: [128.467, 38.378], yeoncheon: [127.075, 38.096], seoul: [126.98, 37.56], geoje: [128.62, 34.88], busan: [129.04, 35.11],
  jinju: [128.085, 35.19], namwon: [127.39, 35.41], jeonju: [127.15, 35.82], gwangju: [126.85, 35.155], jeju: [126.55, 33.4], ulleungdo: [130.865, 37.5], soyang: [128.25, 38.25],
  1179: [128.0767, 38.2693], 983: [128.0105, 38.2513], 940: [128.0228, 38.254], 773: [128.034, 38.254], 710: [128.0266, 38.2424], 731: [128.019, 38.2421],
  1031: [128.2649, 38.352], 965: [128.2683, 38.3765], 930: [128.1141, 38.3275], 1026: [128.1354, 38.3248], 924: [128.1553, 38.3291], '702-punchbowl': [128.185, 38.325], 602: [128.1842, 38.338],
  673: [128.1945, 38.3496], 749: [128.1935, 38.3623], 751: [128.157, 38.3535], 812: [128.1718, 38.3722], 980: [128.1526, 38.3682], 1052: [128.1461, 38.3693],
  868: [128.06, 38.31], '702-satae-ri': [128.05, 38.28], 894: [128.0163, 38.2893], 931: [128.0153, 38.2998], 851: [128.0156, 38.3157],
  1024: [127.9473, 38.2653], 1142: [127.9277, 38.2734], 728: [127.9974, 38.2858], 867: [127.9645, 38.2682], 636: [127.9631, 38.3262], 1005: [127.9349, 38.3402], 1050: [127.9164, 38.2933], 974: [127.9404, 38.338], 1220: [127.9215, 38.3571],
  355: [126.9142, 38.1061], 'saddle-355': [126.907, 38.107], 227: [126.8981, 38.1058], 217: [126.9015, 38.1293], 317: [126.9208, 38.1342], sierra: [126.9125, 38.1355], hinge: [126.9046, 38.1379],
  199: [126.9489, 38.1228], 210: [126.9029, 38.0923], 208: [126.9218, 38.092], 187: [126.8885, 38.0669], 159: [126.8802, 38.059],
  222: [126.9966, 38.139], 272: [127.0224, 38.1925], 346: [127.0028, 38.1849], 230: [126.9702, 38.1655], 287: [127.0286, 38.1995], 347: [127.0251, 38.2302], 418: [127.0629, 38.2405], 313: [127.052, 38.2335],
  477: [127.1099, 38.2442], 292: [127.0924, 38.2739], 281: [127.1309, 38.2879], 395: [127.146, 38.299],
  'old-baldy': [127.0036, 38.2286], 'pork-chop': [127.0194, 38.2414], eerie: [127.05, 38.27], kelly: [126.944, 38.14], 105: [126.952, 38.14],
  148: [128.3528, 38.5835], 351: [128.328, 38.5958], '351-east': [128.3397, 38.5861], '208-coast': [128.3538, 38.5754], '37-coast': [128.3661, 38.5867], geonbongsan: [128.3385, 38.43], 'songhyeon-ri': [128.3713, 38.567], hyangnobong: [128.3184, 38.3337], 350: [128.3061, 38.6326], 261: [128.3239, 38.6082], wolbisan: [128.3054, 38.6221],
  siberia: [126.748, 37.968], bunker: [126.738, 37.9675], 'bunker-near-slope': [126.739, 37.965], 124: [126.7333, 37.9595], 120: [126.749, 37.975], 110: [126.755, 37.974], 123: [126.73, 37.969], stromboli: [126.772, 37.9915], 104: [126.772, 37.999],
  capitol: [127.7372, 38.4018], finger: [127.7, 38.401],
};
const ALWAYS = ['cheorwon', 'ganseong', 'yeoncheon', 'seoul', 'geoje', 'busan', 'jinju', 'namwon', 'jeonju', 'gwangju', 'jeju', 'ulleungdo', 'soyang', 'hyangnobong'];
const NEVER = ['kaesong', 'panmunjom', 'kumsong', 'kosong', 'mundeung-ri'];
const held = new Set();          // the hills the UN side holds, changed from stage to stage
const pick = ids => Object.fromEntries(ids.map(id => [id, AT[id]]));

// ---------------------------------------------------------------------------------------------------------------
// The stages. Each names the pieces of the front that change, and the hills won and lost since the one before.
const W0 = ['imjinMunsan', 'imjinKorangpo', 'imjinChoksong', 'imjinHantan', 'imjinKyeho'], JULY_C = ['julyImjin', 'julyYeoncheon', 'julyCheorwon'];
const front = { west: W0, cavalry: JULY_C, centre: ['julyTriangle', 'julyKumsong'], corps: ['julyXCorps', 'bloodyJuly'], bowl: ['outside1179', 'southRim', 'julyJRidge'], coast: ['julyGanseong', 'julyChodo'], sea: ['south'] };
let front1123;
const islands = [z.region(L.jeju), z.region(L.ulleungdo)];
function stage(day, change, won = [], lost = []) {
  Object.assign(front, change);
  for (const h of won) { if (!(h in AT)) throw new Error(`no site for ${h}`); held.add(String(h)); }
  for (const h of lost) { if (!held.delete(String(h))) throw new Error(`${day}: ${h} was not held`); }
  const names = ['imjinMouth', ...front.west, ...front.cavalry, ...front.centre, ...front.corps, ...front.bowl, ...front.coast];
  const all = ['han', ...names, ...front.sea];
  all.forEach((n, i) => { const a = L[n], b = L[all[(i + 1) % all.length]]; if (!a || !b || String(a.points.at(-1)) !== String(b.points[0])) throw new Error(`${day}: ${n} does not meet ${all[(i + 1) % all.length]}`); });
  if (day === '1951-11-23') front1123 = names.flatMap(n => L[n].points);
  const out = Object.keys(AT).filter(id => !ALWAYS.includes(id) && !held.has(id));
  z.zone(`un-side-${day}`, { family: 'un-side', name: 'The UN side', clip }, z.union(z.region(...all.map(n => L[n])), ...islands), { inside: pick([...ALWAYS, ...held]), outside: pick(out) });
}

z.zone('communist-side-1951', { family: 'communist-side', name: 'The Communist side', clip },
  z.region(L.north, z.back(L.eastNorth), z.back(L.seaWolbisan), z.back(L.sea148), L.south, z.back(L.westNorth)),
  { inside: { ...pick(['kaesong', 'kumsong', 'kosong', 'mundeung-ri', '1220', 'seoul', 'geoje']), pyongyang: [125.75, 39.03], wonsan: [127.44, 39.15], sinuiju: [124.4, 40.1], najin: [130.3, 42.25] }, outside: pick(['jeju', 'ulleungdo']) });

stage('1951-07-10', {});
stage('1951-08-18', { bowl: ['hill1179', 'southRim', 'julyJRidge'] }, [1179]);
stage('1951-08-26', { corps: ['julyXCorps', 'hills940and773'] }, [710, 731, 940, 773]);
stage('1951-08-31', { corps: ['julyXCorps', 'hills710and731'], bowl: ['hill1179', 'southRim', 'jRidgeWest', 'jRidge'] }, [1031, 965], [940, 773]);
stage('1951-09-11', { west: ['imjinMunsan', 'imjinKorangpo', 'bridgehead', 'imjinHantan', 'imjinKyeho'],
  corps: ['julyXCorps', 'bloodySouthwest', 'bloodyWest', 'bloodyNorth', 'bloodyToRim'], bowl: ['yokeWest', 'yokeMiddle', 'yokeEast', 'jRidge'], coast: ['geonbongsan', 'songhyeon'] }, ['geonbongsan', 'songhyeon-ri', 983, 940, 773, 930, 1026, 924, '702-punchbowl', 602]);
stage('1951-09-13', { west: ['imjinMunsan', 'wyomingSamicheon', 'wyomingWest', 'wyomingEast', 'imjinKyeho'],
  corps: ['julyXCorps', 'bloodySouthwest', 'bloodyWest', 'bloodyNorth', 'sataeRi', 'hill868South', 'hill868'], bowl: ['yokeWest', 'yokeMiddle', 'hill673', 'jRidge'] }, [673, 868, '702-satae-ri']);
stage('1951-09-16', { corps: ['julyXCorps', 'bloodySouthwest', 'bloodyWest', 'hill894', 'hill868South', 'hill868'], bowl: ['yokeWest', 'hills749and751', 'kanmubongEast', 'jRidge'] }, [894, 749, 751]);
stage('1951-09-23', { bowl: ['yokeWest', 'hill812', 'kanmubongEast', 'jRidge'] }, [812]);
stage('1951-10-03', { west: ['imjinMunsan', 'wyomingSamicheon', 'canadianForward', 'wyomingEast', 'imjinKyeho'],
  corps: ['hill1142', 'hill1024', 'hill1024East', 'bloodyWest', 'hill894', 'hill868South', 'hill868'] }, [1142, 1024]);
stage('1951-10-05', { west: ['imjinMunsan', 'wyomingSamicheon', 'canadians187', 'hill227', 'hills227and355', 'hill199'],
  cavalry: ['hill222', 'hill222Back', 'julyYeoncheon', 'flank292', 'hills292and281', 'thirdRight'] }, [199, 355, 'saddle-355', 210, 208, 227, 187, 222, 292, 281]);
stage('1951-10-07', { west: ['imjinMunsan', 'wyomingSamicheon', 'samicheon', 'jamestownCanadians', 'hill227', 'sierra', 'hill199'],
  cavalry: ['hill222', 'cavalryQ', 'cavalry7', 'hill418', 'hills292and281', 'thirdRight'],
  corps: ['hill1142', 'hill1024', 'hill728', 'hill931', 'hill868'] }, [317, 'sierra', 159, 418, 313, 477, 931, 728]);
stage('1951-10-10', { west: ['imjinMunsan', 'wyomingSamicheon', 'samicheon', 'jamestownCanadians', 'hill227', 'hinge', 'hill199'],
  cavalry: ['hill222', 'cavalryQ', 'cavalry10', 'hill347', 'hill418', 'hills292and281', 'thirdRight'],
  corps: ['hill1142', 'hill867', 'mundeungValley', 'hill931', 'hill868'] }, ['hinge', 217, 287, 347, 636, 867]);
const MARINES = ['marineWest', 'marineBunker', 'marineMiddle', 'marineStromboli', 'hook', 'jamestownCanadians'];
stage('1951-10-13', { west: [...MARINES, 'hill227', 'hinge', 'hill199'],
  cavalry: ['hill222', 'cavalryQ', 'cavalry10', 'hill347', 'hill418', 'hills292and281', 'hill395'], centre: ['jamestownKumhwa', 'julyKumsong'],
  corps: ['hill1005', 'mundeungValley', 'hill931', 'hill868'], coast: ['geonbongsan', 'hills351and148'], sea: ['sea148Back', 'south'] }, [395, 1005, 1050, 974, 148, 351, '351-east', '208-coast', '37-coast']);
stage('1951-10-25', { cavalry: ['jamestownCavalry', 'hill347', 'hill418', 'hills292and281', 'hill395'], centre: ['jamestownKumhwa', 'bulge', 'fingerBehind', 'capitolBehind'],
  corps: ['hill1220', 'hill851', 'hill868'], coast: ['geonbongsan', 'wolbisan'], sea: ['seaWolbisanBack', 'sea148Back', 'south'] }, [272, 346, 230, 851, 1220, 261, 350, 'wolbisan']);
stage('1951-11-23', { west: [...MARINES, 'saddle355', 'hill199'], coast: ['geonbongsan', 'hill148'], sea: ['sea148Back', 'south'] }, [], [317, 'sierra', 'hinge', 217, 227, 'wolbisan', 351, '351-east', 261, 350]);
stage('1952-06-10', { cavalry: ['jamestownCavalry', 'outposts', 'outpostStrip', 'outpostEnd', 'hills292and281', 'hill395'] }, ['old-baldy', 'pork-chop']);
const west52 = (bunker, stromboli, kelly = 'hill199') => ['marineWest', bunker, 'marineMiddle', stromboli, 'hook', 'jamestownCanadians', 'saddle355', kelly];
stage('1952-07-17', { west: west52('siberia', 'marineStromboli'), cavalry: ['jamestownCavalry', 'outposts', 'eerie', 'outpostEnd', 'hills292and281', 'hill395'] }, ['eerie', 'siberia']);
stage('1952-08-11', { west: west52('marineBunker', 'stromboli'), centre: ['jamestownKumhwa', 'bulge', 'fingerBehind', 'capitol'] }, ['stromboli', 'capitol'], ['siberia']);
stage('1952-08-13', { west: west52('bunkerNear', 'stromboli') }, ['bunker-near-slope', 124]);
stage('1952-08-15', { west: west52('bunkerWhole', 'stromboli') }, ['bunker']);
stage('1952-09-06', { centre: ['jamestownKumhwa', 'bulge', 'finger', 'capitol'] }, ['finger']);
stage('1952-09-17', { west: west52('bunkerWhole', 'stromboli', 'kelly'), centre: ['jamestownKumhwa', 'bulge', 'fingerBehind', 'capitol'] }, ['kelly', 105], ['finger']);
stage('1952-10-08', { west: west52('bunkerWhole', 'stromboli') }, [], ['kelly', 105]);

// ---------------------------------------------------------------------------------------------------------------
// The agreed line: two kilometres on each side of the front of 23 November 1951, reckoned from that front itself
const middle = z.turf.simplify(z.turf.lineString(front1123), { tolerance: 0.004, highQuality: true });
const strip = z.turf.simplify(z.turf.buffer(middle, 2, { units: 'kilometers', steps: 4 }), { tolerance: 0.0015, highQuality: true });
const ring = strip.geometry.coordinates[0].map(p => p.map(v => Math.round(v * 1e4) / 1e4));
z.zone('agreed-line-1951-11-27', { family: 'agreed-line', name: 'The line agreed', clip },
  z.region(z.est('two kilometres on each side of the line of contact (030.41, 030.42), which is the front of un-side-1951-11-23: no claim gives the line the staff officers traced', ring)),
  { inside: { 'the front at Hill 355': L.saddle355.points[2], 'the front at Capitol Hill': FC }, outside: pick(['kaesong', 'kumsong', 'kosong', 'seoul', 'cheorwon']) });

z.zone('guerrillas-1951-12-02', { family: 'guerrillas', name: 'The guerrillas', clip }, z.region(L.jiri),
  { inside: { cheonwangbong: [127.7306, 35.3369], nogodan: [127.53, 35.294] }, outside: { ...pick(['namwon', 'jinju', 'jeonju']), hamyang: [127.725, 35.52] } });
z.write();
