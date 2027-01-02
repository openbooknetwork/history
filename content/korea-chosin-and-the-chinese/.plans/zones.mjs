// The zones of korea-chosin-and-the-chinese: China, the two Koreas on either side of the 38th parallel, and the ground
// north of it that the United Nations command holds, one whole zone a stage. Run from the repo root:
//   node content/korea-chosin-and-the-chinese/.plans/zones.mjs
// It writes shared/zones/<id>.geojson and .plan/ground.yaml.
//
// How the zones fit. un-held (priority 0) lies on top and the build cuts north-korea-1950 along its edge, so each front
// is drawn once. Every stage is cut to the outline of North Korea here, so none of it passes the parallel or the Yalu,
// where it would cut a hole into the south or China. China and North Korea share the line of the border of today point
// for point. Zones overrun the sea, and the coast cuts them. The clip is both Koreas, since the parallel is not the
// border of today. China and North Korea are clipped to each other's country too: at Chunggang-jin their line is the
// river itself and not the map's rougher border, which a clip to the one country would put back.
//
// What the lines rest on. The claims give places and hardly ever a line, so most fronts are estimates between places.
// Sourced are the parallel, the Yalu, the Chongchon where a claim makes it the front, and the lines
// Walker ordered through named towns on 29 November and 8 December, with line A. The sourced lines through towns pass a
// mile or so beyond each town, so that the town lies inside, as the map design has it. Rivers and the sites of towns
// are those of OpenStreetMap, today's; the sites of hills and villages it lacks are those of the plans (map.yaml, the
// battle plans) and of the Wikipedia articles. A camp cut off is a ring larger than it was, so that it can be seen.
//
// Where no claim carries what a file says, the reason names the file and its lines: APPLEMAN and MOSSMAN below.
//
// The fetched files that OpenStreetMap gave have a hash for a name:
//   40c21f23 the Chongchon, c53cccf4 the Taedong, a4f90900 the Kuryong, 19a8619e the Taeryong, 6f45941c the reservoir,
//   d99ab5e0 the Yalu round Chunggang-jin.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('korea-chosin-and-the-chinese');
const { src, est, back, town } = z;
const end = l => l.points.at(-1), start = l => l.points[0];
const CHONGCHON = z.feature('40c21f23'), TAEDONG = z.feature('c53cccf4');
const NOLINE = '; no claim gives a line';
const APPLEMAN = 'Appleman (govinfo PURL-gpo93269 .txt)', MOSSMAN = 'Mossman (DTIC-ADA232745 .txt)';
// the points of a fetched river between two places on its longest piece, for an estimate that follows the river
const along = (feature, from, to) => {
  const t = z.turf, piece = feature.list.map(f => f.geometry.coordinates).sort((a, b) => b.length - a.length)[0];
  return t.simplify(t.lineSlice(from, to, t.lineString(piece)), { tolerance: 0.002, highQuality: true }).geometry.coordinates;
};

// ---------------------------------------------------------------------------------------------------------------
// The states
const PAR = src('010.6', [[124.0, 38], [131.5, 38]]);                            // the 38th parallel, crossed on 30 September
const BORDER = z.border('China', 'North Korea')[0];                              // from the Tumen to the mouth of the Yalu
const PAEKTU = BORDER.reduce((best, p, i) => Math.hypot(p[0] - 128.04, p[1] - 41.9) < Math.hypot(BORDER[best][0] - 128.04, BORDER[best][1] - 41.9) ? i : best, 0);
const TUMEN = est('the border of today from the Tumen to Mount Paektu: no claim gives a change since 1950', BORDER.slice(0, PAEKTU + 1));
// The Yalu, crossed at Jian and Linjiang, and at Antung by 010.14. The border of the map is rougher than the river and
// leaves Chunggang-jin, on the Korean bank, in China: between the two points where the lines cross, above the town and
// below it, the river of OpenStreetMap is taken.
const YALU_TOWN = src('020.88', z.feature('d99ab5e0'), [126.9391, 41.7859], [126.848, 41.7424]);
const vertex = (lng, lat) => { const i = BORDER.findIndex(p => Math.hypot(p[0] - lng, p[1] - lat) < 0.0005); if (i < 0) throw new Error(`the border has no point ${lng}, ${lat}`); return i; };
const YALU_UP = src('020.88', [...BORDER.slice(PAEKTU, vertex(126.9391, 41.7726) + 1), start(YALU_TOWN)]);
const YALU_DOWN = src('020.88', [end(YALU_TOWN), ...BORDER.slice(vertex(126.8095, 41.7304))]);
const YALU = [YALU_UP, YALU_TOWN, YALU_DOWN];
const RUSSIA = est('the border of today on the lower Tumen: no claim gives a change since 1950', z.border('North Korea', 'Russia')[0]);
const SEA = 'the open sea: the coast cuts it';
// between the islands of the two banks in the mouth of the river, each left with its own state
const MOUTH = est('the sea at the mouth of the Yalu, between the islands of its two banks as the border of today has them', [end(YALU_DOWN), [124.366, 40.085], [124.370, 40.05], [124.374, 40.01], [124.362, 39.97], [124.34, 39.95], [124.31, 39.925], [124.27, 39.90], [124.14, 39.78]]);
const NORTH = z.region(PAR,
  est(SEA, [[131.5, 38], [130.6, 40.0], [130.9, 42.1], end(RUSSIA)]), back(RUSSIA), TUMEN, ...YALU, MOUTH,
  est(SEA, [end(MOUTH), [124.0, 39.5], [124.0, 38]]));
const SOUTH = z.region(PAR, est('the open sea round South Korea and its islands, Baengnyeong, Heuksan, Jeju and Ulleung inside: the coast cuts it', [
  [131.5, 38], [132.2, 37.6], [132.0, 37.0], [130.2, 36.8], [129.9, 35.6], [129.1, 34.8], [128.6, 34.3], [127.6, 33.7], [127.2, 33.0], [125.9, 33.0], [124.8, 34.0], [124.9, 35.5], [125.7, 36.8], [125.2, 37.4], [124.0, 37.6], [124.0, 38]]));
const CHINA = z.region(TUMEN, ...YALU, MOUTH,
  est('the open sea off China, clear of Korea: the coast cuts it', [end(MOUTH), [123.9, 39.4], [123.4, 38.0], [123.2, 35.0], [123.2, 27.0]]),
  est('well beyond the edge of the box of the story, since the first page shows far more of China on a tall phone, and the border of China with Russia: the clip to China cuts it, and no claim gives a change of that border since 1950', [[123.2, 27.0], [105.0, 27.0], [105.0, 50.0], [136.0, 50.0], [136.0, 44.5], [131.6, 42.8], start(TUMEN)]));

// ---------------------------------------------------------------------------------------------------------------
// The sea off North Korea, cut where a front of some day reaches the coast
const chainOf = pts => pts.map((p, i) => i ? est(SEA, [pts[i - 1].at(-1), ...p]) : null).slice(1);
// the west coast from the parallel up: to south of Chinnampo, north of it, off Sukchon, the mouth of the Chongchon, Kasan, Chongju, beyond Chonggo-dong
const WS = chainOf([[[124.2, 38]], [[124.3, 38.45], [124.8, 38.66]], [[125.02, 38.86], [125.12, 39.15]], [[125.28, 39.42]], [[125.40, 39.555]], [[125.28, 39.48]], [[125.11, 39.50]], [[125.00, 39.60]], [[124.94, 39.635], [124.86, 39.67], [124.80, 39.70]]]);
// the east coast from the parallel up: beyond Yangyang, short of Wonsan, Wonsan, Yonpo, Hungnam, north-east of Hamhung, beyond Songjin, beyond Kilchu, short of Chongjin, beyond it
const ES = chainOf([[[128.90, 38]], [[128.74, 38.19]], [[128.50, 38.65], [128.15, 38.90], [127.95, 39.08]], [[127.65, 39.22]], [[127.70, 39.50], [127.62, 39.67]], [[127.70, 39.77]], [[127.95, 39.87]], [[128.50, 40.05], [128.85, 40.25], [129.20, 40.45], [129.33, 40.67]], [[129.62, 40.73]], [[129.90, 40.85], [129.88, 41.30], [129.90, 41.66]], [[130.02, 41.82]]]);
const west = n => WS.slice(0, n).reverse().map(back);                            // down the west coast to the parallel
const east = n => ES.slice(0, n);                                                // up the east coast from it
const P = (a, b) => src('010.6', [[a, 38], [b, 38]]);
const BASE = P(124.2, 128.90);
// a stage whose two halves are joined behind the front: the front runs from the east coast to the west coast
const main = (e, front, w) => z.region(BASE, ...east(e), ...front, ...west(w));

// ---------------------------------------------------------------------------------------------------------------
// The east, from the coast round to the mountains west of Hamhung. Lines run from north-east to south-west
const HN = [127.47, 40.03], HW = [127.27, 40.02], W = [127.24, 39.80], M = [126.95, 39.25];
const HAM_SEA = est('from the coast north-east of Hamhung, taken on 17 October (010.76), into the hills north of the city' + NOLINE, [end(ES[5]), [127.84, 39.97], [127.70, 40.04]]);
const HAM_N = est('the hills north of Hamhung, held since 17 October (010.76)' + NOLINE, [[127.70, 40.04], HN]);
const HAM_19 = est('just north of Hamhung, the day after next of its fall (010.76)' + NOLINE, [HN, HW]);
const HAM_W = est('the plain west of Hamhung, held with the city (010.76)' + NOLINE, [HW, W]);
const FLANK = est('the edge of the mountains inland of Wonsan and Hamhung, behind which no claim names troops of either side' + NOLINE, [W, [127.12, 39.48], M]);
const SUD_25 = est('just north of Sudong, near which South Koreans fought until 30 October (020.117, 020.118); that the village was held is inferred' + NOLINE, [HN, [127.38, 40.10], [127.355, 40.145], [127.30, 40.145], [127.285, 40.10], HW]);
const JUNCTION = est('the road past Majon-dong to the valley junction about four miles south of Sudong (020.118): the width is the drawer\'s', [HN, [127.43, 40.055], [127.39, 40.085], [127.33, 40.08], [127.295, 40.06], HW]);
const SUD_02 = est('less than a mile south of Sudong, where the marines dug in on 2 November (020.45): the width is the drawer\'s', [HN, [127.43, 40.06], [127.38, 40.10], [127.345, 40.12], [127.315, 40.118], [127.285, 40.07], HW]);
const CHIN_05 = est('the road by Sudong to Chinhung-ni, reached on 4 November (020.50), the two hills beyond it outside (020.51): the width is the drawer\'s', [HN, [127.41, 40.07], [127.36, 40.13], [127.33, 40.18], [127.30, 40.185], [127.275, 40.17], [127.265, 40.11], HW]);
const CHIN_07 = est('the road to Chinhung-ni and the southern ends of Hills 891 and 987, taken on 7 November (020.52), the pass outside: the width is the drawer\'s', [HN, [127.41, 40.07], [127.37, 40.12], [127.34, 40.175], [127.32, 40.196], [127.285, 40.196], [127.265, 40.175], [127.26, 40.11], HW]);
const STRIP_W = est('the coast strip north-east of Hamhung, inferred from the places held at its ends, Hamhung and Iwon (010.76, 020.104)' + NOLINE, [[128.20, 40.27], [128.12, 40.15], [127.95, 40.07], [127.70, 40.04]]);
const STRIP_P = est('the coast strip inland of Pukchong, inferred from the landing at Iwon (020.104)' + NOLINE, [[128.45, 40.37], [128.32, 40.33], [128.20, 40.27]]);
const STRIP_I = est('the coast strip from Songjin, taken on 28 October (010.77), to Iwon, where the Americans landed (020.104)' + NOLINE, [[129.20, 40.79], [129.05, 40.72], [128.85, 40.55], [128.62, 40.42], [128.45, 40.37]]);
const SONGJIN = est('just beyond Songjin, taken on 28 October (010.77)' + NOLINE, [end(ES[6]), [129.29, 40.76], [129.20, 40.79]]);
const COAST = [SONGJIN, STRIP_I, STRIP_P, STRIP_W, HAM_N];
const PUNGSAN = est(`the road from the coast to two miles north of Pungsan, where South Koreans were near on 28 October and an American battalion from 31 October: ${APPLEMAN}, lines 59055-59063 and 59255-59313. The width is the drawer's. The South Korean regiment that reached the south end of the Pujon Reservoir on the 30th is left out, as no file says that it stayed`, [[128.45, 40.37], [128.30, 40.62], [128.25, 40.82], [128.20, 40.85], [128.11, 40.85], [128.06, 40.81], [128.10, 40.58], [128.20, 40.27]]);
const COAST_P = [SONGJIN, STRIP_I, PUNGSAN, STRIP_W, HAM_N];
const KILCHU_05 = est(`round Kilchu, which two South Korean regiments took before noon on 5 November: ${APPLEMAN}, lines 59096-59100` + NOLINE, [end(ES[7]), [129.45, 40.90], [129.41, 40.98], [129.32, 41.01], [129.25, 40.95], [129.20, 40.79]]);
const COAST_K = [KILCHU_05, STRIP_I, PUNGSAN, STRIP_W, HAM_N];
const KILCHU = est('round Kilchu, where the rearmost South Koreans were on 5 December (050.115)' + NOLINE, [end(ES[7]), [129.45, 40.90], [129.41, 40.98], [129.32, 41.01], [129.25, 40.95], [129.20, 40.79]]);
const HAPSU = est(`the roads inland from Kilchu and Songjin to Hapsu, held by the South Korean 3rd Division by 23 November: ${MOSSMAN}, lines 3732-3747 and 7415-7428. It had started inland from Songjin by 17 November and started from Kilchu on the 18th: ${APPLEMAN}, lines 59201-59210. The width is the drawer's, and the regiments sent on north and west of the town are left out`, [[129.48, 41.30], [129.36, 41.10], [129.05, 41.20], [128.87, 41.29], [128.78, 41.27], [128.77, 41.18], [128.95, 41.09], [129.22, 40.93], [129.20, 40.79]]);
const SHORT = est(`the coast road by Kilchu to the south edge of Chongjin, the city out: South Koreans were at its outskirts by 23 November (${MOSSMAN}, lines 3732-3747) and closed round it on the 25th (030.63; ${APPLEMAN}, lines 59215-59233)` + NOLINE, [end(ES[8]), [129.77, 41.735], [129.66, 41.755], [129.56, 41.65], start(HAPSU)]);
const CHONGJIN = est('the coast road from Kilchu to five miles beyond Chongjin, taken on 26 November (030.63)' + NOLINE, [end(ES[9]), [129.86, 41.87], [129.68, 41.84], [129.54, 41.65], start(HAPSU)]);
const TO_SHORT = [SHORT, HAPSU], TO_CHONGJIN = [CHONGJIN, HAPSU];
// the road to Hyesanjin: it overruns the Yalu and is cut by the outline of North Korea
const KAPSAN = `and the Kapsan-Samsu region below it, Samsu entered on 22 November: ${APPLEMAN}, lines 59582-59588, and ${MOSSMAN}, lines 7436-7439`;
const HYESAN = est(`the road from the coast at Pukchong by Pungsan to Hyesanjin on the Yalu, entered on 21 November (020.103), ${KAPSAN}. The width is the drawer's`, [[128.45, 40.37], [128.28, 40.75], [128.40, 41.08], [128.25, 41.38], [128.24, 41.52], [128.09, 41.47], [128.09, 41.37], [128.00, 41.345], [127.95, 41.30], [128.00, 41.25], [128.15, 41.19], [128.17, 41.08], [128.05, 40.80], [128.20, 40.27]]);
const SINGAL = est(`the road from the coast at Pukchong by Pungsan to Hyesanjin on the Yalu, entered on 21 November (020.103), ${KAPSAN}; with the road from Samsu to Singalpajin on the Yalu, reached on 28 November: ${APPLEMAN}, lines 59624-59626. The width is the drawer's. That the ground was held to 1 December is inferred: the order to leave it is of 30 November (050.114)`, [[128.45, 40.37], [128.28, 40.75], [128.40, 41.08], [128.25, 41.38], [128.24, 41.52], [128.09, 41.47], [128.09, 41.37], [128.00, 41.345], [127.86, 41.42], [127.84, 41.50], [127.70, 41.50], [127.72, 41.39], [127.95, 41.27], [128.15, 41.19], [128.17, 41.08], [128.05, 40.80], [128.20, 40.27]]);
const NE = (first, inland) => [...first, STRIP_I, inland, STRIP_W, HAM_N];
// the road to the reservoir
const KE = [127.36, 40.30], KW = [127.24, 40.30];
const ROAD_E = est('the east side of the road from Hamhung by Sudong and Funchilin Pass to Koto-ri, held since 10 November (020.98): the width is the drawer\'s', [KE, [127.37, 40.13], [127.41, 40.07], HN]);
const ROAD_W = est('the west side of the road from Hamhung by Sudong and Funchilin Pass to Koto-ri, held since 10 November (020.98): the width is the drawer\'s', [HW, [127.25, 40.12], KW]);
const road = head => [back(ROAD_E), head, back(ROAD_W), HAM_W];
const HAG_24 = est('Hagaru-ri, held since 15 November (020.97), and the lower east side of the reservoir, the marines\' by inference until they were relieved there on 25 November (030.93)' + NOLINE, [KE, [127.33, 40.36], [127.31, 40.42], [127.30, 40.48], [127.245, 40.48], [127.235, 40.42], [127.20, 40.40], [127.20, 40.36], KW]);
const WEST_ARM = 'the road over Toktong Pass to Yudam-ni, taken on 25 November (030.64)';
const YUD_25 = est('the east side of the reservoir to beyond the inlet, and ' + WEST_ARM + NOLINE, [KE, [127.33, 40.36], [127.31, 40.43], [127.33, 40.52], [127.30, 40.58], [127.24, 40.57], [127.245, 40.48], [127.235, 40.42], [127.19, 40.44], [127.16, 40.50], [127.10, 40.52], [127.05, 40.50], [127.06, 40.45], [127.13, 40.39], [127.20, 40.355], KW]);
const YUD_27 = est('the three camps east of the reservoir (030.95), Hill 1221 left out, which the Chinese took that evening (030.101), and the ring of the marines\' posts at Yudam-ni (030.73), Hills 1167 and 1384 left out, with the road between' + NOLINE, [KE, [127.33, 40.36], [127.31, 40.42], [127.30, 40.44], [127.262, 40.44], [127.255, 40.449], [127.262, 40.458], [127.30, 40.465], [127.32, 40.50], [127.31, 40.58], [127.24, 40.57], [127.235, 40.42], [127.19, 40.44], [127.14, 40.47], [127.145, 40.495], [127.13, 40.512], [127.10, 40.52], [127.055, 40.515], [127.05, 40.475], [127.065, 40.44], [127.13, 40.39], [127.20, 40.355], KW]);
const KOTO = est('just north of Koto-ri, the end of the road once the Chinese held the heights along it above the village (040.44)' + NOLINE, [KE, [127.33, 40.31], [127.27, 40.31], KW]);

// The camps cut off
const RING = ', drawn larger than it was, so that it can be seen';
const YUDAM_28 = z.region(est('the ring at Yudam-ni with Hills 1426, 1294, 1276 and 1282 and the near side of 1240 (030.73, 030.78), Hill 1403 left out, which was given up at 4.00 on 28 November (030.75)' + RING, [[127.060, 40.472], [127.068, 40.455], [127.105, 40.438], [127.130, 40.448], [127.140, 40.475], [127.134, 40.500], [127.115, 40.510], [127.085, 40.497], [127.060, 40.472]]));
const YUDAM_30 = z.region(est('the smaller ring at Yudam-ni without Hill 1426, from Hill 1294 to 1282 and by 1240 east to 1167, with Hill 1276 and the road about 4,000 yards south of the village (030.122)' + RING, [[127.085, 40.465], [127.095, 40.435], [127.115, 40.424], [127.132, 40.430], [127.140, 40.465], [127.165, 40.498], [127.155, 40.508], [127.120, 40.510], [127.098, 40.490], [127.085, 40.465]]));
const YUDAM_01 = z.region(est('Yudam-ni and the ground south of it with Hills 1276 and 1419 and the eastern slopes of Hill 1542 (030.122, 050.4), the hills north of the village left' + RING, [[127.100, 40.486], [127.096, 40.450], [127.109, 40.422], [127.135, 40.416], [127.144, 40.428], [127.138, 40.455], [127.124, 40.486], [127.100, 40.486]]));
const FOX = town('the company on Fox Hill below its top (040.2, 040.3), the pass and the top left outside' + RING, [127.172, 40.409], 0.95);
const HAGARU = town('the ring of Hagaru-ri with its airstrip (030.91, 040.12) and East Hill, held until 1.30 on 29 November (040.18) and won back on 6 December (050.32)' + RING, [127.252, 40.383], 2.2);
const HAGARU_SLOPE = z.region(est('the ring of Hagaru-ri with its airstrip and the slope of East Hill, its crest in Chinese hands since 1.30 on 29 November (040.18, 040.20)' + RING, [[127.252, 40.403], [127.235, 40.400], [127.225, 40.386], [127.229, 40.371], [127.245, 40.363], [127.263, 40.366], [127.268, 40.374], [127.2565, 40.380], [127.2560, 40.392], [127.264, 40.399], [127.252, 40.403]]));
const HUDONG = town('the tanks and the command post at Hudong-ni (030.95), Hill 1221 left outside' + RING, [127.280, 40.430], 1.2);
const INLET = town('the camp at the Pungnyuri inlet (030.95, 030.96)' + RING, [127.284, 40.491], 1.7);
const FAITH = town('the camp of Faith\'s battalion, ten miles north of Hagaru-ri (030.95)' + RING, [127.274, 40.555], 1.5);
const KOTORI = town('Koto-ri, cut off while the Chinese held the road on both sides (050.29, 050.46)' + RING, [127.300, 40.285], 1.9);
const CAMEL = town('the ring of the 3rd Battalion, 200 yards wide, just north of the Nammyon at the Camel\'s Head Bend (020.4, 020.17)' + RING, [125.792, 39.946], 1.5);

// ---------------------------------------------------------------------------------------------------------------
// The west. Lines run from east to west
const GAP = 'the south end of the gap in the mountains between the two armies, at least twenty air miles wide (020.111)';
const GAP_24 = est(GAP + ', near the latitude of Hamhung: where it closes is inferred', [W, [126.95, 39.76], [126.64, 39.80]]);
const PE = [126.55, 39.36];
const GAP_26 = est(GAP + ', wider since the South Korean corps is gone (030.8): where it closes is inferred', [W, [126.95, 39.48], PE]);
const C0 = end(WS[3]);                                                           // off the mouth of the Chongchon
const UNSAN_N = [125.90, 39.995];

// October
const F19 = est('from the mountains by the north edge of Pyongyang, entered on 19 October (010.10), to the coast' + NOLINE, [M, [126.45, 39.05], [126.10, 39.07], [125.85, 39.11], [125.45, 39.13], end(WS[1])]);
const HUICHON = est('round Huichon, entered in the night of 23 October (010.23), and Yongwon and Tokchon, reached at midnight on that day (010.79): how deep the ground was is inferred' + NOLINE, [M, [126.72, 39.38], [126.62, 39.58], [126.64, 39.78], [126.60, 39.90], [126.45, 39.96], [126.40, 40.12], [126.33, 40.22], [126.20, 40.23]]);
const KOJANG = est('round Onjong, passed in the night of 24 October, with a narrow strip up the road to Kojang, where the South Koreans stopped on the 25th (010.23): its width is the drawer\'s', [end(HUICHON), [126.07, 40.15], [125.97, 40.27], [125.90, 40.42], [125.89, 40.585], [125.81, 40.57], [125.82, 40.40], [125.87, 40.25], [125.86, 40.10], UNSAN_N]);
const ONJONG = est('south and east of Onjong, lost in the early morning of 26 October (010.27), Huichon behind the line (010.34)' + NOLINE, [end(HUICHON), [126.13, 40.15], [126.08, 40.06], [126.00, 40.02], UNSAN_N]);
const UNSAN_OCT = est('the hills just north of Unsan, where the South Koreans were stopped on 25 October (010.43), and back to the mouth of the Chongchon west of Pakchon: the country behind the front is inferred' + NOLINE, [UNSAN_N, [125.83, 40.00], [125.74, 39.985], [125.62, 39.93], [125.50, 39.80], [125.46, 39.66], C0]);
const POCKET = z.region(est('the road from Kojang to Chosan, where South Koreans reached the Yalu on 26 October (010.30): a thin pocket, its width the drawer\'s, cut by the river', [[125.77, 40.95], [125.76, 40.77], [125.80, 40.63], [125.81, 40.56], [125.85, 40.535], [125.89, 40.56], [125.87, 40.70], [125.85, 40.80], [125.86, 40.95], [125.77, 40.95]]));

// 31 October to 2 November
const F_SUN = est('the east flank of the Eighth Army, from the mountains to south-east of Kunu-ri, Tokchon left out (010.79)' + NOLINE, [M, [126.50, 39.28], [126.25, 39.42], [126.15, 39.55]]);
const BE = [125.94, 39.90];
const KUN_31 = est('east of Kunu-ri and over the Chongchon to the Kuryong, the South Korean corps broken through north of it (010.42)' + NOLINE, [end(F_SUN), [126.12, 39.66], [126.06, 39.76], [125.98, 39.82], BE]);
const KUN_01 = est('the vicinity of Won-ni, about four miles north-east of Kunu-ri, where the South Koreans were pushed back to (010.78)' + NOLINE, [end(F_SUN), [126.08, 39.65], [126.03, 39.73], [125.98, 39.78], [125.95, 39.83], BE]);
const BULGE = est('the bulge at Unsan: the South Koreans east of the Samtan, the 8th Cavalry round the town to the river approaches north of it and to the Camel\'s Head Bend (020.3, 020.4, 020.5), the hills round about left out' + NOLINE, [BE, [125.90, 39.96], [125.86, 39.985], [125.82, 39.998], [125.79, 39.990], [125.775, 39.955], [125.755, 39.925]]);
const TAE_31 = est('back across the gap of fifteen air miles to the Americans in the west (010.54), to north of Taechon, left only on 3 November (020.60)' + NOLINE, [end(BULGE), [125.70, 39.905], [125.62, 39.925], [125.50, 39.97], [125.40, 39.98]]);
const KUS_31 = est('round Kusong, taken just after noon on 31 October (020.113), to the coast west of Chongju, passed the evening before (020.112): how far west is inferred' + NOLINE, [end(TAE_31), [125.29, 40.04], [125.18, 40.03], [125.11, 39.85], [125.02, 39.75], end(WS[6])]);
const KUS_01 = est('the road about ten miles north of Kusong (020.113), and the coastal road to the outskirts of Chonggo-dong (020.114): the edge between the two roads is inferred' + NOLINE, [end(TAE_31), [125.32, 40.03], [125.28, 40.13], [125.19, 40.13], [125.12, 39.97], [125.05, 39.88], [124.95, 39.86], [124.78, 39.935], [124.72, 39.92], [124.735, 39.80], [124.79, 39.74], end(WS[7])]);
const TURTLE = est('south of the ridge at the Turtle Head Bend, which the Chinese held on 2 November (020.19), Ipsok and Yongsan-dong inside (020.15, 020.42), and west to Taechon' + NOLINE, [BE, [125.91, 39.935], [125.87, 39.918], [125.82, 39.890], [125.76, 39.882], [125.69, 39.890], [125.60, 39.93], [125.50, 39.97], [125.42, 39.95]]);
const CHONGJU_02 = est('the road from Pakchon to Chongju, which the Australians left on 2 November (020.116), Kusong left out (020.115)' + NOLINE, [end(TURTLE), [125.38, 39.84], [125.26, 39.77], [125.14, 39.74], end(WS[5])]);

// 3 to 9 November
const BRIDGE_E = est('the hills just north-east of Kunu-ri with Hill 622 (020.61), and the American regiment north of the river and north-east of Anju (020.59)' + NOLINE, [end(F_SUN), [126.05, 39.66], [126.00, 39.74], [125.95, 39.76], [125.88, 39.75], [125.78, 39.735], [125.67, 39.727]]);
const PAKCHON = est('round Pakchon, the corner the Commonwealth brigade held (020.59), and west of the Taeryong to the mouth of the Chongchon' + NOLINE, [end(BRIDGE_E), [125.62, 39.755], [125.56, 39.76], [125.52, 39.72], [125.49, 39.64], C0]);
const BRIDGE_W = est('the left end of the bridgehead at Hill 123, Pakchon left out, which the brigade gave up on 5 November (020.76)' + NOLINE, [end(BRIDGE_E), [125.64, 39.69], [125.6027, 39.6254]]);
const RIVER_07 = src('020.58', CHONGCHON, end(BRIDGE_W), [125.4604, 39.5763]);   // the army is back behind the Chongchon

// 24 to 28 November
const K0 = [125.95, 39.95];
const TOK_24 = est('round Yongwon and Yongdong-ni in the east (020.119, 030.4), north of Tokchon, and across the Chongchon valley, where the 2nd Division stood twenty miles north of Kunu-ri (030.21)' + NOLINE, [end(GAP_24), [126.60, 39.87], [126.50, 39.90], [126.36, 39.90], [126.17, 39.97], [126.08, 39.975], K0]);
const SOMIN_26 = est('the front bent back to face east: from Pukchang-ni, where the corps commander meant to stand (030.13), by the high ground west of the road to Tokchon to Somin-dong (030.30)' + NOLINE, [PE, [126.45, 39.44], [126.37, 39.54], [126.34, 39.63], [126.25, 39.67], [126.19, 39.73], [126.21, 39.85], [126.15, 39.90], [126.05, 39.94], K0]);
const KURYONG = est('astride the Kuryong, within a day\'s advance of Unsan (030.23)' + NOLINE, [K0, [125.85, 39.935], [125.73, 39.935], [125.62, 39.90]]);
const HALFWAY = est('four miles short of Taechon and more than halfway from Kasan to Chongju on the evening of 24 November (020.102)' + NOLINE, [end(KURYONG), [125.50, 39.858], [125.38, 39.77], [125.30, 39.70], end(WS[4])]);
const CHONGJU_25 = est('three miles short of Taechon, and round Chongju, entered on the afternoon of 25 November (030.24)' + NOLINE, [end(KURYONG), [125.50, 39.873], [125.40, 39.80], [125.30, 39.76], [125.17, 39.74], [125.12, 39.68], end(WS[5])]);
const WAWON_27 = est('from Pukchang-ni (030.20) to the Turks just east of Wawon (030.53), and the ring of the 38th Infantry midway between Kujang-dong and Somin-dong (030.34)' + NOLINE, [PE, [126.45, 39.44], [126.37, 39.54], [126.33, 39.63], [126.16, 39.68], [126.11, 39.73], [126.08, 39.78], [126.125, 39.83], [126.12, 39.88], [126.06, 39.905], [125.97, 39.925]]);
const IPSOK_27 = est('the 25th Division on a line through Ipsok (030.36), the South Koreans driven back about five miles along the Taeryong, and the Americans back from Chongju (030.37), Kasan inside' + NOLINE, [end(WAWON_27), [125.90, 39.925], [125.86, 39.905], [125.75, 39.905], [125.66, 39.885], [125.58, 39.84], [125.48, 39.80], [125.38, 39.74], [125.32, 39.66], end(WS[4])]);
const SE_28 = est('east of Sunchon into the mountains, the road the Chinese came down by Pukchang-ni left out (030.20)' + NOLINE, [PE, [126.40, 39.37], [126.25, 39.40], [126.10, 39.46]]);
const SAMSO_28 = est('round the Chinese at Samso-ri, reached on the morning of 28 November (040.28), and the hills about it; Yongwon on the other road, Kaechon and Sinnim-ni inside' + NOLINE, [end(SE_28), [126.01, 39.505], [125.92, 39.535], [125.895, 39.575], [125.91, 39.612], [125.94, 39.635], [126.02, 39.655]]);
const WAWON_28 = est('round Wawon and Pugwon, lost only soon after midnight (030.43)' + NOLINE, [end(SAMSO_28), [126.10, 39.68], [126.12, 39.715], [126.07, 39.75], [126.00, 39.785], [125.93, 39.805]]);
const BRIDGE_28 = est(`the bridgehead of the I Corps from opposite Pugwon by Yongbyon and Pakchon to west of the Taeryong (030.41). The South Korean sector ended four miles due south of Yongsan-dong, and the 25th Division barred the road south from Yongbyon, seven miles above Kunu-ri: ${MOSSMAN}, lines 6794-6799 and 6834-6842. Yongbyon lies on the line and is kept just inside, as an American regiment gathered near it that day (lines 6693-6707); the South Koreans still forward towards Yongsan-dong were a covering force and are left out` + NOLINE, [end(WAWON_28), [125.88, 39.800], [125.82, 39.792], [125.785, 39.797], [125.755, 39.802], [125.72, 39.797], [125.66, 39.79], [125.56, 39.78], [125.49, 39.73], [125.46, 39.64], C0]);

// 29 November to 1 December
const PASS = est('the pass on the road to Sunchon, Yongwon just below it and Samso-ri in Chinese hands (040.34, 040.28), the road held to just beyond the command post of the 2nd Division (040.60)' + NOLINE, [end(SE_28), [126.00, 39.505], [125.90, 39.540], [125.85, 39.560], [125.835, 39.580], [125.845, 39.603], [125.875, 39.603], [125.905, 39.617]]);
const KUNU_29 = est('round Kaechon and Kunu-ri, given up in the afternoon and in the night of 29 November (040.59, 040.57), Sinnim-ni and Pugwon left out' + NOLINE, [end(PASS), [125.94, 39.645], [125.985, 39.660], [125.990, 39.690], [125.95, 39.725], [125.915, 39.745], [125.885, 39.750]]);
const RIVER_29 = src('040.78', CHONGCHON, [125.862, 39.757], [125.826, 39.718]); // the first line: from the mouth of the Kuryong along the river
const PAK_29 = est('the bridgehead at Pakchon, ordered given up late in the afternoon (040.78) and kept for the day by inference, from the mouth of the Kuryong to the mouth of the Chongchon' + NOLINE, [end(RIVER_29), [125.81, 39.730], [125.72, 39.738], [125.64, 39.755], [125.56, 39.765], [125.49, 39.73], [125.46, 39.64], C0]);
const RIDGE_30 = est('the road from the command post north to the low ridge just south of Kunu-ri, where two American regiments stood (040.59), and west to the Chongchon' + NOLINE, [end(PASS), [125.925, 39.640], [125.925, 39.675], [125.905, 39.693], [125.865, 39.694], [125.818, 39.691]]);
const RIVER_30 = src('040.79', CHONGCHON, [125.775, 39.688], [125.4604, 39.5763]); // all troops of the I Corps are below the river
const WALKER = src('040.63', [[126.255, 39.245], [126.225, 39.275], [125.955, 39.445], [125.621, 39.438], end(WS[2])]);   // Songchon, Sunchon, Sukchon
const WALKER_E = est('from the east end of the ordered line at Songchon into the mountains' + NOLINE, [M, [126.60, 39.16], [126.35, 39.19], start(WALKER)]);

// ---------------------------------------------------------------------------------------------------------------
// December
const GE = [127.53, 38.27];                                                     // beyond Gimhwa
const TO_PAR = est('the end of the held ground in the east, from Gimhwa back to the parallel: no claim says who held the ground between it and Hwacheon', [[127.45, 38], [127.52, 38.12], GE]);
const SIN_E = est(`from Singye east by Ichon to Gimhwa. ${MOSSMAN}, lines 13493-13499, has the defences end in a flank from Yul-li south-east to Singye, so no front stood east of it. The ground is kept because nothing has it lost: South Korean divisions had occupied Sibyon-ni and Yonchon south and east of Singye (lines 13186-13190), and the army's next line, on 8 December, still ran by Singye and Ichon and on to Gimhwa (050.108), the line drawn here`, [GE, [127.42, 38.275], [126.89, 38.515], [126.60, 38.535]]);
const FLANK_05 = est(`the east flank, from a point short of Koksan (050.107) south-east to Singye: ${MOSSMAN}, lines 13181-13183 and 13493-13499, has it run from Yul-li, twenty-five miles south-east of Pyongyang, to Singye. How it joins the point short of Koksan is inferred`, [end(SIN_E), [126.56, 38.61], [126.50, 38.74]]);
const KOKSAN = src('050.107', [end(FLANK_05), [126.25, 38.82], [125.95, 38.82], [125.72, 38.80], [125.62, 38.79]]);   // from a point short of Koksan, curving to Kyomipo
const TAE_LOW = est(`the lower bank of the Taedong below Kyomipo. The line ordered begins at Kyomipo (050.107), and no source makes the river below it a front: ${MOSSMAN}, lines 13320-13326, has the army's flank open on the Hwanghae peninsula south-west of the town, and lines 13549-13554 have enemy troops cross to it by ferry on 6 December. The river is taken as the edge because no file has the peninsula lost by then`, along(TAEDONG, [125.575, 38.79], [125.1809, 38.6742]));
const TAE_SEA = est('the mouth of the Taedong: the coast cuts it', [end(TAE_LOW), [125.05, 38.66], end(WS[0])]);
// the coast of the map has the river wider than its line here: a sliver of 2 km2 between the two is left with the north bank
const WEST_06 = z.diff(z.region(P(124.2, 127.45), TO_PAR, SIN_E, FLANK_05, KOKSAN, TAE_LOW, TAE_SEA, ...west(1)), z.mask([[125.540, 38.705], [125.580, 38.667], [125.586, 38.667], [125.586, 38.72], [125.540, 38.72]]));
const CHINNAMPO = z.region(est('round Chinnampo on the north bank of the Taedong, whose last ships left on the evening of 5 December (050.23)' + NOLINE, [[125.50, 38.66], [125.51, 38.74], [125.47, 38.775], [125.36, 38.775], [125.31, 38.74], [125.31, 38.64], [125.50, 38.66]]));
const WEST_08 = z.region(P(125.60, 127.45), TO_PAR, src('050.108', [GE, [127.42, 38.275], [126.89, 38.515], [126.53, 38.530], [125.72, 38.065], [125.60, 38.055]]),   // Gimhwa, Ichon, Singye, Haeju
  est('the bay of Haeju: the coast cuts it', [[125.60, 38.055], [125.60, 38]]));
const HWACHEON = z.region(P(127.60, 127.81), est('the ground from the parallel up to Hwacheon, entered on 8 October (010.80): the width is inferred', [[127.81, 38], [127.80, 38.09], [127.76, 38.145], [127.70, 38.157], [127.64, 38.14], [127.61, 38.09], [127.60, 38]]));
const YANGYANG = z.region(P(128.49, 128.90), ES[0], est('the ground round Yangyang, with the command posts there on 2 October (010.6) and not lost when the campaign ended (050.102): how much was held is inferred', [end(ES[0]), [128.58, 38.18], [128.51, 38.13], [128.48, 38.07], [128.49, 38]]));
const WONSAN = est('round Wonsan, emptied by sea until 10 December (050.69), and up inland of the coast to west of Hamhung' + NOLINE, [W, [127.33, 39.40], [127.32, 39.18], [127.38, 39.08], [127.50, 39.07], end(ES[2])]);
const eastBeach = (e, front) => z.region(...ES.slice(3, e), ...front, WONSAN);    // Hamhung, Hungnam and Wonsan as a piece of their own
const SONGJIN_08 = town('the port of Songjin, where the South Korean division was aboard by noon on 9 December (050.71)' + RING, [129.200, 40.672], 4.5);

const LINE_A = src('050.109', [[128.74, 38.13], [128.62, 38.125], [128.17, 38.125], [127.71, 38.130], [127.215, 38.290], [126.695, 38.335], [126.50, 38.16], [126.45, 38]]);   // Yangyang, Hwacheon, Cheorwon, Sibyon-ni, the Yesong
const STRIP_11 = z.region(P(126.45, 128.83), est(SEA, [[128.83, 38], start(LINE_A)]), LINE_A);
const BEACH_11 = z.region(ES[4], ES[5], est('the strongpoints twelve to fifteen miles outside Hungnam, from the coast north-east of the port round Hamhung to Oro-ri and to below Yonpo airfield (050.116): the edge between them is inferred', [end(ES[5]), [127.83, 39.92], [127.75, 39.97], [127.62, 40.03], [127.45, 40.058], [127.39, 40.045], [127.34, 39.97], [127.33, 39.85], [127.39, 39.75], [127.48, 39.69], start(ES[4])]));
const HUNGNAM_23 = z.region(est('the last line, a tight arc about a mile outside Hungnam, held from 23 December (050.72, 050.75), the coast cutting it. That Sohojin, the suburb to the south-east where the refugees were gathered (050.95), lay inside is inferred' + NOLINE, [[127.59, 39.77], [127.577, 39.815], [127.583, 39.840], [127.605, 39.857], [127.635, 39.861], [127.662, 39.850], [127.680, 39.830], [127.690, 39.77], [127.59, 39.77]]));

// ---------------------------------------------------------------------------------------------------------------
// The zones, with the places each land names inside it and outside it
// The border of the map is rougher than the river. By the site of OpenStreetMap, Hyesanjin [128.169, 41.397] stands
// 300 m over it, in China: its test takes a point just inside Korea. Chunggang-jin is tested at its own site.
const T = {
  beijing: [116.40, 39.91], antung: [124.382, 40.124], jian: [126.18, 41.12], linjiang: [126.913, 41.809],                     // China
  sinuiju: [124.402, 40.107], manpo: [126.282, 41.152], chunggang: [126.873, 41.777], chosan: [125.805, 40.831], hyesanjin: [128.18, 41.40], kojang: [125.85, 40.565],
  kaesong: [126.555, 37.970], seoul: [126.978, 37.566], samcheok: [129.165, 37.450], busan: [129.04, 35.10], geoje: [128.62, 34.88], jeju: [126.53, 33.50],
  baengnyeong: [124.68, 37.96], ulleung: [130.87, 37.50], chuncheon: [127.730, 37.879],
  pyongyang: [125.75, 39.03], chinnampo: [125.413, 38.734], kyomipo: [125.646, 38.754], koksan: [126.671, 38.781], haeju: [125.719, 38.034], singye: [126.531, 38.506], ichon: [126.885, 38.490],
  gimhwa: [127.420, 38.253], cheorwon: [127.216, 38.211], 'sibyon-ni': [126.695, 38.309], hwacheon: [127.707, 38.104], inje: [128.172, 38.070], yangyang: [128.624, 38.081],
  wonsan: [127.435, 39.160], hamhung: [127.546, 39.911], hungnam: [127.636, 39.843], sohojin: [127.655, 39.826], yonpo: [127.519, 39.791], 'oro-ri': [127.424, 40.038],
  iwon: [128.652, 40.324], songjin: [129.196, 40.667], kilchu: [129.334, 40.964], chongjin: [129.795, 41.780], kyongsong: [129.609, 41.585], hapsu: [128.848, 41.222],
  pungsan: [128.156, 40.819], kapsan: [128.292, 41.094], samsu: [128.021, 41.296], singalpajin: [127.775, 41.420],
  'majon-dong': [127.38, 40.05], sudong: [127.33, 40.13], 'chinhung-ni': [127.30, 40.17], funchilin: [127.295, 40.215], 'funchilin-bridge': [127.296, 40.232], 'hill-1081': [127.326, 40.233],
  'koto-ri': [127.30, 40.284], 'hell-fire-valley': [127.275, 40.337], 'hagaru-ri': [127.249, 40.384], 'east-hill-crest': [127.259, 40.387], toktong: [127.161, 40.394], 'fox-hill-top': [127.172, 40.4185],
  'yudam-ni': [127.112, 40.480], 'hill-1276': [127.112, 40.459], 'hill-1542-slope': [127.110, 40.435],   // Hill 1276 by 030.122, about 2,500 yards south of the village
  'hill-1419': [127.135, 40.428], 'hill-1520': [127.155, 40.425], 'hudong-ni': [127.28, 40.43], 'hill-1221': [127.268, 40.449],
  inlet: [127.280, 40.486], 'inlet-camp': [127.288, 40.495], faith: [127.27, 40.557], reservoir: [127.25, 40.40], 'reservoir-middle': [127.20, 40.50],
  onjong: [125.896, 40.109], 'west-of-onjong': [125.75, 40.12], pukchin: [125.748, 40.202], huichon: [126.276, 40.171], unsan: [125.803, 39.972], 'camels-head': [125.782, 39.935], 'turtle-head': [125.751, 39.907],
  ipsok: [125.90, 39.91], 'yongsan-dong': [125.82, 39.85], yongbyon: [125.755, 39.797], kusong: [125.252, 39.979], taechon: [125.492, 39.919], chongju: [125.21, 39.693], 'chonggo-dong': [124.68, 39.93], kasan: [125.475, 39.702],
  pakchon: [125.582, 39.723], 'pakchon-battery': [125.59, 39.695], 'hill-123': [125.68, 39.70], 'hill-622': [125.94, 39.73], anju: [125.655, 39.622], 'kunu-ri': [125.89, 39.702], kaechon: [125.970, 39.675],
  'kujang-dong': [126.032, 39.865], 'somin-dong': [126.169, 39.880], tokchon: [126.31, 39.76], yongwon: [126.543, 39.823], 'yongdong-ni': [126.535, 39.706], maengsan: [126.507, 39.657], 'pukchang-ni': [126.301, 39.572],
  wawon: [126.06, 39.705], 'sinnim-ni': [126.010, 39.690], pugwon: [125.917, 39.758], 'samso-ri': [125.947, 39.588], 'yongwon-south': [125.863, 39.582], pass: [125.869, 39.589], 'command-post': [125.897, 39.629],
  sunchon: [125.948, 39.420], sukchon: [125.621, 39.414], songchon: [126.218, 39.251], yongyu: [125.604, 39.305],
};
const at = names => Object.fromEntries(names.trim().split(/\s+/).map(n => { if (!T[n]) throw new Error(`no place ${n}`); return [n, T[n]]; }));
const KOREAS = ['North Korea', 'South Korea'];
z.zone('china-1950', { family: 'china', name: 'China', clip: ['China', 'North Korea'] }, CHINA, { inside: at('beijing antung jian linjiang'), outside: at('sinuiju manpo chunggang chosan hyesanjin') });
z.zone('north-korea-1950', { family: 'north-korea', name: 'North Korea', clip: [...KOREAS, 'China'] }, NORTH, { inside: at('sinuiju manpo chunggang chosan hyesanjin chongjin pyongyang wonsan haeju hwacheon inje yangyang'), outside: at('antung jian linjiang kaesong chuncheon baengnyeong') });
z.zone('south-korea-1950', { family: 'south-korea', name: 'South Korea', clip: KOREAS }, SOUTH, { inside: at('kaesong seoul samcheok busan geoje jeju baengnyeong ulleung chuncheon'), outside: at('haeju hwacheon inje yangyang') });

const ALWAYS_OUT = ' kaesong seoul sinuiju manpo antung';
const stage = (day, shape, inside, outside) => z.zone(`un-held-1950-${day}`, { family: 'un-held', name: 'Held by the United Nations command', clip: KOREAS }, z.inter(shape, NORTH), { inside: at(inside), outside: at(outside + ALWAYS_OUT) });
const REAR = 'pyongyang chinnampo yangyang wonsan hungnam hamhung ';
const NORTH_EAST = 'iwon songjin ', INLAND = 'pungsan kapsan samsu kilchu hapsu kyongsong ', ROAD = 'majon-dong sudong chinhung-ni funchilin koto-ri ';

stage('10-08', z.union(
  z.region(P(128.40, 128.90), ES[0], ES[1], est('the inland edge of the strip of coast on which the South Koreans marched from Yangyang (010.6) to the south edge of Wonsan, reached on 9 October (010.7): its width and its end are inferred', [end(ES[1]), [127.78, 38.94], [127.86, 38.84], [128.17, 38.60], [128.37, 38.32], [128.41, 38.17], [128.40, 38]])),
  HWACHEON), 'yangyang hwacheon', 'wonsan pyongyang inje haeju');
stage('10-19', main(6, [HAM_SEA, HAM_N, HAM_19, HAM_W, FLANK, F19], 2), REAR, 'kunu-ri huichon onjong unsan majon-dong');
const VALLEY = 'anju pakchon sunchon kunu-ri yongbyon yongsan-dong ipsok unsan ';
const EAST_OCT = [HAM_SEA, HAM_N, SUD_25, HAM_W, FLANK, HUICHON];
stage('10-25', main(6, [...EAST_OCT, KOJANG, UNSAN_OCT], 4), REAR + VALLEY + 'tokchon yongwon huichon onjong kojang majon-dong sudong', 'west-of-onjong pukchin chosan funchilin reservoir songjin');
stage('10-26', z.union(main(6, [...EAST_OCT, ONJONG, UNSAN_OCT], 4), POCKET), REAR + VALLEY + 'huichon tokchon yongwon kojang chosan majon-dong sudong', 'onjong west-of-onjong pukchin songjin funchilin');
const OUT_NOV = 'onjong kojang chosan huichon tokchon yongwon chonggo-dong funchilin reservoir ';
const E31 = [...COAST_P, JUNCTION, HAM_W, FLANK, F_SUN];
stage('10-31', main(7, [...E31, KUN_31, BULGE, TAE_31, KUS_31], 7), REAR + VALLEY + NORTH_EAST + 'pungsan chongju taechon kusong camels-head majon-dong', OUT_NOV + 'kilchu kapsan sudong');
stage('11-01', main(7, [...E31, KUN_01, BULGE, TAE_31, KUS_01], 8), REAR + VALLEY + NORTH_EAST + 'pungsan chongju taechon kusong camels-head majon-dong', OUT_NOV + 'kilchu kapsan sudong');
const E02 = [...COAST_P, SUD_02, HAM_W, FLANK, F_SUN];
stage('11-02', z.union(main(7, [...E02, KUN_01, TURTLE, CHONGJU_02], 6), CAMEL), REAR + NORTH_EAST + 'pungsan anju pakchon sunchon kunu-ri yongbyon yongsan-dong ipsok taechon chongju majon-dong', OUT_NOV + 'kilchu kapsan sudong unsan kusong turtle-head');
stage('11-03', z.union(main(7, [...E02, BRIDGE_E, PAKCHON], 4), CAMEL), REAR + NORTH_EAST + 'pungsan anju pakchon sunchon kunu-ri hill-622 hill-123 pakchon-battery majon-dong', OUT_NOV + 'kilchu kapsan sudong chinhung-ni unsan chongju taechon yongsan-dong ipsok yongbyon');
stage('11-05', main(8, [...COAST_K, CHIN_05, HAM_W, FLANK, F_SUN, BRIDGE_E, PAKCHON], 4), REAR + NORTH_EAST + 'pungsan kilchu anju pakchon sunchon kunu-ri hill-622 hill-123 pakchon-battery majon-dong sudong chinhung-ni', OUT_NOV + 'kapsan kyongsong camels-head unsan chongju taechon yongbyon');
stage('11-07', main(8, [...COAST_K, CHIN_07, HAM_W, FLANK, F_SUN, BRIDGE_E, BRIDGE_W, RIVER_07], 4), REAR + NORTH_EAST + 'pungsan kilchu anju sunchon kunu-ri hill-123 majon-dong sudong chinhung-ni', OUT_NOV + 'kapsan kyongsong pakchon taechon yongbyon koto-ri reservoir-middle');
const ADV = 'anju kasan pakchon sunchon yongbyon yongsan-dong ipsok kunu-ri kaechon wawon kujang-dong ', OUT_24 = 'taechon kusong unsan onjong huichon ';
stage('11-24', main(9, [...NE(TO_SHORT, HYESAN), ...road(HAG_24), GAP_24, TOK_24, KURYONG, HALFWAY], 5), REAR + NORTH_EAST + INLAND + ROAD + ADV + 'hagaru-ri hudong-ni hyesanjin somin-dong tokchon yongdong-ni yongwon maengsan pukchang-ni', OUT_24 + 'singalpajin chongju yudam-ni chongjin');
const YUD = 'hagaru-ri toktong yudam-ni hudong-ni inlet faith hyesanjin ';
stage('11-25', main(9, [...NE(TO_SHORT, HYESAN), ...road(YUD_25), GAP_24, TOK_24, KURYONG, CHONGJU_25], 6), REAR + NORTH_EAST + INLAND + ROAD + ADV + YUD + 'chongju somin-dong tokchon yongdong-ni yongwon maengsan pukchang-ni', OUT_24 + 'singalpajin chongjin');
stage('11-26', main(10, [...NE(TO_CHONGJIN, HYESAN), ...road(YUD_25), GAP_26, SOMIN_26, KURYONG, CHONGJU_25], 6), REAR + NORTH_EAST + INLAND + ROAD + ADV + YUD + 'chongju somin-dong pukchang-ni chongjin', OUT_24 + 'singalpajin tokchon yongdong-ni yongwon maengsan');
stage('11-27', main(10, [...NE(TO_CHONGJIN, HYESAN), ...road(YUD_27), GAP_26, WAWON_27, IPSOK_27], 5), REAR + NORTH_EAST + INLAND + ROAD + ADV + YUD + 'hill-1276 inlet-camp pugwon sinnim-ni samso-ri yongwon-south pukchang-ni chongjin', OUT_24 + 'singalpajin chongju somin-dong tokchon maengsan hill-1221');
const E28 = [...NE(TO_CHONGJIN, SINGAL), ...road(KOTO), GAP_26, SE_28], EAST_IN = REAR + NORTH_EAST + INLAND + ROAD + 'singalpajin hyesanjin chongjin kilchu yudam-ni hill-1276 hagaru-ri ';
const EAST_CUT = 'toktong fox-hill-top hill-1221 hell-fire-valley ';
stage('11-28', z.union(main(10, [...E28, SAMSO_28, WAWON_28, BRIDGE_28], 4), YUDAM_28, FOX, HAGARU, HUDONG, INLET, FAITH), EAST_IN + 'hudong-ni inlet inlet-camp faith east-hill-crest sunchon anju pakchon yongbyon pugwon kunu-ri kaechon sinnim-ni wawon yongwon-south', EAST_CUT + 'chongju kasan yongsan-dong ipsok kujang-dong pukchang-ni tokchon samso-ri');
stage('11-29', z.union(main(10, [...E28, PASS, KUNU_29, RIVER_29, PAK_29], 4), YUDAM_28, FOX, HAGARU_SLOPE, HUDONG, INLET), EAST_IN + 'hudong-ni inlet inlet-camp sunchon anju pakchon kunu-ri kaechon command-post', EAST_CUT + 'faith east-hill-crest yongbyon pugwon wawon sinnim-ni samso-ri pass yongwon-south tokchon');
stage('11-30', z.union(main(10, [...E28, PASS, RIDGE_30, RIVER_30], 4), YUDAM_30, FOX, HAGARU_SLOPE, INLET), EAST_IN + 'inlet inlet-camp sunchon sukchon songchon anju command-post', EAST_CUT + 'hudong-ni east-hill-crest kunu-ri kaechon pakchon samso-ri pass yongwon-south');
stage('12-01', z.union(main(10, [...NE(TO_CHONGJIN, SINGAL), ...road(KOTO), FLANK, WALKER_E, WALKER], 3), YUDAM_01, FOX, HAGARU_SLOPE), EAST_IN + 'hill-1419 hill-1542-slope sukchon sunchon songchon yongyu', EAST_CUT + 'hudong-ni inlet hill-1520 east-hill-crest anju kunu-ri samso-ri');
const WEST_DEC = 'kyomipo cheorwon gimhwa hwacheon yangyang wonsan hamhung hungnam ';
stage('12-05', z.union(WEST_06, CHINNAMPO, HWACHEON, YANGYANG, HAGARU_SLOPE, eastBeach(8, [KILCHU, STRIP_I, STRIP_P, STRIP_W, HAM_N, ...road(KOTO)])), WEST_DEC + 'singye ichon ' + NORTH_EAST + ROAD + 'chinnampo kilchu hagaru-ri', 'pyongyang koksan sunchon yudam-ni toktong hyesanjin chongjin hapsu pungsan east-hill-crest inje');
stage('12-06', z.union(WEST_06, HWACHEON, YANGYANG, HAGARU, KOTORI, eastBeach(7, [...COAST, CHIN_05, HAM_W])), WEST_DEC + 'singye ichon ' + NORTH_EAST + 'hagaru-ri east-hill-crest koto-ri chinhung-ni sudong majon-dong', 'chinnampo pyongyang koksan kilchu hell-fire-valley hill-1081 funchilin funchilin-bridge');
stage('12-08', z.union(WEST_08, HWACHEON, YANGYANG, KOTORI, SONGJIN_08, eastBeach(6, [HAM_SEA, HAM_N, CHIN_05, HAM_W])), 'haeju singye ichon gimhwa sibyon-ni cheorwon hwacheon yangyang koto-ri chinhung-ni sudong hamhung hungnam wonsan songjin', 'kyomipo koksan iwon hagaru-ri funchilin funchilin-bridge hill-1081 pyongyang');
stage('12-11', z.union(STRIP_11, BEACH_11), 'hungnam sohojin yonpo hamhung oro-ri sibyon-ni cheorwon hwacheon yangyang inje', 'haeju singye ichon gimhwa wonsan songjin koto-ri chinhung-ni chinnampo pyongyang');
stage('12-23', z.union(HUNGNAM_23, YANGYANG), 'hungnam sohojin yangyang', 'hamhung yonpo hwacheon inje pyongyang wonsan');
z.write();
