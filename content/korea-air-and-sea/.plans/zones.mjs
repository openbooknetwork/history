// The zones of korea-air-and-sea: the north as one outline of mainland Korea with the islands off the northern coasts,
// the land the south and its allies hold as one whole zone for each stage of the front, from 25 June 1950 to the
// armistice, and MiG Alley over the northwest. From the repo root:
//   node content/korea-air-and-sea/.plans/zones.mjs
// It writes shared/zones/<id>.geojson and .plan/ground.yaml.
//
// How the zones fit. mig-alley has priority 0, south-korea 1 and north-korea 2, so the build cuts the north along the
// edge of the south: the front is drawn once, and the north runs under it. Every zone overruns the sea, the Yalu and the
// Tumen: the clip to the two Koreas cuts it. Only MiG Alley follows the Yalu itself, by the border of the map's own data.
//
// A stage is a ring: the front from west to east, the open sea down the east coast and round the south, and the open sea
// up the west coast. The islands that lie apart are shapes of their own, added to the stages that hold them.
//
// What the lines rest on. The sources give towns, rivers and islands by the day and hardly a line. A line is sourced
// along the Han (010.49), the Nakdong (020.30), the Chongchon of early November 1950 and of MiG Alley (030.44, 040.85), the Yalu (040.85) and the 38th parallel
// of December 1950 (030.93). Every other line is an estimate. The stages of June, July and September 1950 and of 16
// August follow the zones of korea-invasion-1950 and korea-pusan-perimeter, as the map design asks: their lines are
// written out here in the same points, so the front is one in the three stories.
//
// Kosong is the town of 1951, today's Kuup-ri; the county town that bears the name today lies nine miles north-west of it.
//
// The rivers are today's, from OpenStreetMap. Han, Imjin, Geum, Soyang and Nakdong are the files those two stories had
// fetched, since the servers gave no answer for them here. The sites of the islands are OpenStreetMap's too. The
// coastline of the map has no Sok-to, no Sohwa-do, no Yang-do and none of the islands of Wonsan harbour: they are drawn
// for their markers, and the clip takes them away.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('korea-air-and-sea');
const { src, est, back } = z;
const end = l => l.points.at(-1), start = l => l.points[0];
const HAN = z.feature('han'), IMJIN = z.feature('imjin'), GEUM = z.feature('geum'), SOYANG = z.feature('soyang');
const NAKDONG = z.feature('nakdong'), CHONGCHON = z.feature('chongchon');
const INV = 'korea-invasion-1950', PUS = 'korea-pusan-perimeter';
const NOLINE = '; no claim gives the line';

// A reach of a fetched river as points, for an estimate that follows a river no claim makes the front on that day
const reach = (f, a, b) => {
  const longest = f.list.flatMap(x => x.geometry.type === 'LineString' ? [x.geometry.coordinates] : x.geometry.coordinates).sort((p, q) => q.length - p.length)[0];
  const p = z.turf.simplify(z.turf.lineSlice(z.turf.point(a), z.turf.point(b), z.turf.lineString(longest)), { tolerance: 0.002, highQuality: true }).geometry.coordinates;
  return z.turf.distance(p[0], a) <= z.turf.distance(p.at(-1), a) ? p : p.slice().reverse();
};

// ---------------------------------------------------------------------------------------------------------------
// The open sea
const SEA = 'the open sea: the coast cuts it';
// Down the east coast from the end of a front, round the south with Jeju, Geoje, Geomun, Chuja and Heuksan, to off the Geum
const SOUTH_SEA = est(SEA + '. Round the south with Geoje, Jeju, Geomun, Chuja and Heuksan, which no claim gives as lost', [[129.90, 36.20], [129.90, 35.60], [129.10, 34.80], [128.60, 34.30], [127.60, 33.70], [127.20, 33.00], [125.90, 33.00], [124.80, 34.00], [124.90, 35.50], [125.60, 35.98]]);
const east = (at, more = []) => est(SEA + ', east of Korea', [at, ...more, start(SOUTH_SEA)]);
const LOWEAST = [[129.60, 37.20]];                                                   // off the coast from Samcheok down
const HIGHEAST = [[129.25, 38.00], ...LOWEAST];
// Up the west coast: from off the Geum to the estuary of the Han, Deokjeok inside, and on to the parallel
const WEST_MID = est(SEA + ', west of Korea from the Geum to the estuary of the Han, with Deokjeok, Yeongjong and Ganghwa', [end(SOUTH_SEA), [125.60, 36.80], [125.90, 37.30], [126.03, 37.58], [126.13, 37.73]]);
const WEST_PAR = est(SEA + ', west of Korea from the Geum to the 38th parallel, with Yeonpyeong, Daecheong, Baengnyeong and the islands off Ongjin', [end(SOUTH_SEA), [125.20, 37.00], [124.40, 37.60], [124.30, 38.00]]);

// ---------------------------------------------------------------------------------------------------------------
// The islands that lie apart. The sites are those of OpenStreetMap
const isle = (why, points) => z.region(est(why, [...points, points[0]]));
const box = (why, w, s, e, n) => isle(why, [[w, s], [e, s], [e, n], [w, n]]);
const OFF = 'the open water round the island, which the coast of the map cuts: ';
const ULLEUNG = box(OFF + 'Ulleungdo and Dokdo, which no claim gives as lost', 130.70, 37.15, 132.00, 37.65);
const BAENGNYEONG = isle(OFF + 'Baengnyeong-do and Daecheong-do, under United Nations naval control in January 1951 (040.25); that they are southern on the other days is inferred, since no claim gives them as lost, and Field has Baengnyeong among the islands the United Nations side keeps at the armistice', [[124.55, 37.88], [124.62, 37.74], [124.80, 37.74], [124.80, 37.95], [124.76, 38.02], [124.58, 38.02]]);
const YEONPYEONG = box(OFF + 'Yeonpyeong-do, which no claim names: that it is southern on every stage is inferred from Field, who has it among the islands the United Nations side keeps at the armistice', 125.64, 37.625, 125.75, 37.70);
const CHODO = box(OFF + 'Cho-do, in United Nations hands from the advance of 1950 (060.70) and through the winter of 1951 (060.37)', 124.75, 38.48, 124.92, 38.585);
const SOKTO = z.town(OFF + 'Sok-to, which goes with Cho-do (060.70, 060.37)', [125.000, 38.650], 1.6);
const TAEHWA = box(OFF + 'Taehwa-do, held by guerrillas until the night of 30 November 1951 (060.18, 060.69)', 124.575, 39.410, 124.640, 39.462);
const SOHWA = box(OFF + 'Sohwa-do, the small island north-east of Taehwa-do (060.6), held with it until November 1951 by inference', 124.600, 39.462, 124.645, 39.485);
const KADO = box(OFF + 'Ka-do, held by guerrillas until the night of 5 or 6 November 1951 (060.1)', 124.580, 39.535, 124.715, 39.585);
const TANDO = box(OFF + 'T\'an-do, next to Ka-do and lost with it (060.1)', 124.670, 39.495, 124.720, 39.537);
const SINMI = isle(OFF + 'Sinmi-do, held by guerrillas until 12 October 1951 (060.71)', [[124.805, 39.480], [124.950, 39.480], [124.950, 39.600], [124.915, 39.622], [124.850, 39.622], [124.805, 39.590]]);
const GULF = [TAEHWA, SOHWA, KADO, TANDO, SINMI];
const H = 'open water in Wonsan harbour round the island, which the coastline of the map does not have: ';
const SINDO = z.town(H + 'Sin-do, taken on 24 February 1951 (040.40, 070.36)', [127.528, 39.220], 0.95);
const TAEDO = z.town(H + 'Tae-do, off the end of Kalma Pando, held by the spring of 1951 by inference (040.89)', [127.5071, 39.214], 0.6);
const YODO = z.town(H + 'Yo-do, the largest, next after Sin-do (040.43, 070.36)', [127.627, 39.2325], 1.5);
const UNGDO = z.town(H + 'Ung-do, north of Yo-do (030.11); the map of today has it at 39.272 N and the plan of the phases at 39.285 N, and the circle holds both; held by inference (040.90)', [127.628, 39.2785], 1.4);
const HWANGTO = z.town(H + 'Hwangto-do, in the south of the harbour (030.12), occupied on 4 March 1951 (040.44); the map of today has it at 127.532 E and the plan of the phases at 127.555 E, and the circle holds both', [127.5435, 39.1695], 1.15);
const MODO = z.town(H + 'Mo-do, held by 13 June 1951 (040.88)', [127.5149, 39.2673], 0.9);
const SADO = z.town(H + 'Sa-do, held by 13 June 1951 (040.88)', [127.5429, 39.269], 0.9);
const YANGDO = isle('the open water round the Yang-do islands, two or three miles off the coast north-east of Songjin, held from March 1951 (060.57); the coastline of the map does not have them', [[129.500, 40.740], [129.540, 40.715], [129.575, 40.725], [129.570, 40.765], [129.510, 40.775]]);
const HARBOUR = [SINDO, TAEDO, YODO, UNGDO, HWANGTO, MODO, SADO];
const FAR_WEST = [BAENGNYEONG, YEONPYEONG];

// ---------------------------------------------------------------------------------------------------------------
// The estuary of the Han, with Gyodong and Ganghwa to its south
const ESTUARY = est('the middle of the Han estuary between the north bank by Yonan and the islands of Gyodong and Ganghwa: on the north bank is the enemy from whom the frigates draw fire in 1951 (050.33, 050.34), and who held that land was in dispute (050.27); the same water is the edge in June 1950 after the zones of ' + INV, [[126.13, 37.73], [126.19, 37.80], [126.27, 37.828], [126.36, 37.834], [126.43, 37.834], [126.51, 37.800], [126.56, 37.776], [126.60, 37.765], [126.64, 37.779], [126.657, 37.785]]);
const EST_W = est('the mouth of the Han estuary, as far as the strait between Ganghwa and the land of Gimpo: Ganghwa and Gyodong southern, after the zones of ' + INV, [...ESTUARY.points.slice(0, 6), [126.530, 37.780]]);

// ---------------------------------------------------------------------------------------------------------------
// The 38th parallel, by what it is on each stage
const PAR_DEC = src('030.93', [[124.30, 38], [129.25, 38]]);                          // the Eighth Army is south of it by 15 December 1950
const PAR_JUNE = est('the 38th parallel, over which the north comes on 25 June 1950: the line between the two states until that day', [[124.30, 38], [129.25, 38]]);

// Everything south of the parallel, from which the first two stages are cut
const SOUTH_JUNE = z.region(PAR_JUNE, est(SEA + ', east of Korea', [[129.25, 38], ...LOWEAST, start(SOUTH_SEA)]), SOUTH_SEA, WEST_PAR);

// 25 June 1950
const JUN25 = ', after north-occupied-1950-06-25 of ' + INV + NOLINE;
const over = (a, b) => est('above the 38th parallel: it only closes the land the north has taken', [[a, 38.05], [b, 38.05]]);
const ONGJIN25 = z.region(over(124.85, 125.72), est('the northern part of the Ongjin peninsula, lost on the first day' + JUN25, [[125.72, 38.05], [125.72, 37.89], [125.45, 37.88], [125.20, 37.89], [124.92, 37.89], [124.85, 38.05]]));
const IMJ25 = est('the Imjin from Gorangpo to its mouth: Kaesong and Yonan lost' + JUN25, [[126.835, 38.05], [126.832, 37.955], ...reach(IMJIN, [126.832, 37.955], [126.6915, 37.8394]), end(ESTUARY)]);
const WSEA25 = est(SEA + ' between Yonan and Ongjin', [start(ESTUARY), [125.95, 37.75], [125.72, 37.80], [125.72, 38.05]]);
const KAESONG = z.region(over(125.72, 126.835), IMJ25, back(ESTUARY), WSEA25);
const DONGDUCHEON = z.region(over(127.00, 127.11), est('the road by Dongducheon to just south of the town' + JUN25, [[127.11, 38.05], [127.11, 38.00], [127.105, 37.93], [127.085, 37.87], [127.035, 37.87], [127.01, 37.93], [127.00, 38.00], [127.00, 38.05]]));
const POCHEON = z.region(over(127.15, 127.27), est('the road by Pocheon to just south of the town' + JUN25, [[127.27, 38.05], [127.27, 38.00], [127.25, 37.92], [127.225, 37.86], [127.17, 37.86], [127.155, 37.92], [127.15, 38.00], [127.15, 38.05]]));

// 27 June 1950
const JUN27 = ', after north-occupied-1950-06-27 of ' + INV + NOLINE;
const ONGJIN = z.region(over(124.85, 125.72), est('the whole Ongjin peninsula with the islands close to it, lost' + JUN27, [[125.72, 38.05], [125.72, 37.80], [125.60, 37.72], [125.35, 37.67], [125.17, 37.67], [124.93, 37.78], [124.85, 38.05]]));
const SOYR = est('the Soyang above Chuncheon, its north bank lost' + JUN27, [[127.93, 38.05], [127.93, 38.00], ...reach(SOYANG, [127.929, 37.998], [127.760, 37.912])]);
const HILLS27 = est('round the north of Chuncheon, the town southern, then the mountains north of Gapyeong to Pocheon, Uijeongbu and the hills north of Seoul, and up the west side of that road; the broken divisions fall back toward the Han on this day (010.35)' + JUN27, [end(SOYR), [127.755, 37.893], [127.738, 37.887], [127.720, 37.889], [127.705, 37.899], [127.65, 37.925], [127.55, 37.95], [127.38, 37.92], [127.28, 37.85], [127.17, 37.78], [127.12, 37.70], [127.095, 37.64], [127.06, 37.622], [127.02, 37.615], [126.99, 37.635], [126.98, 37.72], [126.97, 37.85], [126.955, 38.05]]);
const CORRIDOR = z.region(over(126.955, 127.93), SOYR, HILLS27);
const COAST27 = z.region(over(128.45, 129.35), est(SEA + ' off Gangneung', [[129.35, 38.05], [129.35, 37.71]]),
  est('the coast road by Jumunjin to just south of Gangneung, the pass of Daegwallyeong southern' + JUN27, [[129.35, 37.71], [128.88, 37.715], [128.80, 37.735], [128.68, 37.80], [128.617, 37.85], [128.55, 37.90], [128.45, 38.05]]));

// 29 June and 2 July 1950
const YEOMHA = est('the strait between Ganghwa and the land of Gimpo, and south of Gimpo and of its airfield, occupied on 28 June (010.36): Yeongdeungpo and Incheon southern, after north-occupied-1950-06-30 of ' + INV + NOLINE, [end(EST_W), [126.535, 37.750], [126.540, 37.70], [126.548, 37.64], [126.565, 37.60], [126.62, 37.58], [126.70, 37.545], [126.78, 37.535], [126.845, 37.543], [126.870, 37.567]]);
const HAN_SEOUL = src('010.49', HAN, end(YEOMHA), [127.150, 37.573]);                 // the north masses on the north bank, 29 June
const F0629 = est('the ragged line from Jumunjin through Chuncheon and Gapyeong to Seoul (010.67), with both towns behind it: south of Gapyeong and Chuncheon, north of Hongcheon, to the coast between Mukho, taken on 28 June (010.67), and Samcheok, reached by 30 June; the course between the towns is inferred' + NOLINE, [end(HAN_SEOUL), [127.25, 37.62], [127.40, 37.70], [127.52, 37.765], [127.67, 37.80], [127.80, 37.84], [128.00, 37.85], [128.25, 37.77], [128.50, 37.60], [128.80, 37.53], [129.05, 37.495], [129.30, 37.495]]);
const F0702 = est('the ground over the Han south-east of Seoul, to which the north ferried tanks and troops on 30 June (010.49), and Hongcheon, after north-occupied-1950-06-30 of ' + INV + '; then to the coast just south of Samcheok, reached by 30 June (010.67), by inference' + NOLINE, [end(HAN_SEOUL), [127.175, 37.56], [127.18, 37.47], [127.21, 37.385], [127.29, 37.385], [127.33, 37.46], [127.38, 37.53], [127.45, 37.62], [127.60, 37.64], [127.75, 37.63], [127.89, 37.62], [128.05, 37.59], [128.40, 37.50], [128.80, 37.42], [129.05, 37.395], [129.35, 37.395]]);

// 16 July 1950
const JUL16 = ', after north-occupied-1950-07-17 of ' + INV + NOLINE;
const GEUM_LOW = est('the lower Geum, Gunsan southern' + JUL16, [end(SOUTH_SEA), [126.45, 35.99], ...reach(GEUM, [126.615, 35.985], [126.985, 36.163])]);
const F0716 = est('Nonsan and the crossings of the Geum lost, Daejeon, Boeun, Hamchang, Sangju and Andong southern, Mungyeong lost, then the mountains to behind Uljin and the coast road, and to just south of Yeongdeok; the north was still coming up to it in places on 16 July' + JUL16, [end(GEUM_LOW), [127.13, 36.15], [127.20, 36.20], [127.24, 36.28], [127.30, 36.39], [127.35, 36.415], [127.402, 36.457], [127.45, 36.50], [127.58, 36.62], [127.72, 36.62], [127.85, 36.585], [127.95, 36.585], [128.11, 36.69], [128.20, 36.72], [128.25, 36.80], [128.40, 36.93], [128.46, 37.00], [128.60, 37.20], [128.80, 37.30], [129.00, 37.29], [129.15, 37.25], [129.30, 36.95], [129.315, 36.45], [129.34, 36.385], [129.70, 36.385]]);

// ---------------------------------------------------------------------------------------------------------------
// The south-east corner, August and September 1950
const AUG = ', after south-korea-1950-08-14 of ' + PUS + NOLINE, SEP = ', after south-korea-1950-09-09 of ' + PUS + NOLINE;
const BUSAN_SEA = est(SEA + ', round Geoje and the peninsula of Tongyeong, which is southern in the zones of ' + PUS, [[129.56, 36.12], [129.75, 35.95], [129.70, 35.40], [129.20, 34.90], [128.80, 34.50], [128.50, 34.50], [128.33, 34.60], [128.315, 34.825], [128.365, 34.842]]);
const MASAN = est('across the neck of Tongyeong, along the shore of Goseong, which is northern, and into the hills west of Jindong, Masan and Haman southern, then to the Nam' + AUG, [end(BUSAN_SEA), [128.395, 34.858], [128.418, 34.874], [128.437, 34.900], [128.480, 34.935], [128.515, 34.97], [128.525, 35.03], [128.495, 35.067], [128.465, 35.080], [128.437, 35.120], [128.434, 35.168], [128.410, 35.183], [128.386, 35.188], [128.360, 35.218], [128.353, 35.250], [128.345, 35.285], [128.342, 35.320], [128.350, 35.344]]);
const NAM = est('the Nam to its mouth on the Nakdong' + AUG, [end(MASAN), [128.375, 35.355], [128.400, 35.375], [128.437, 35.392]]);
const nakdong = (from, to) => src('020.30', NAKDONG, from, to);                       // the Americans on the east bank
const N_LOW = nakdong(end(NAM), [128.420, 35.417]);
const BEND_AUG = est('the ground in the bend of the Nakdong west of Yeongsan, held by the north on the near side; how much of the force was over the river is told in two ways (020.27)' + AUG, [end(N_LOW), [128.446, 35.426], [128.450, 35.442], [128.449, 35.465], [128.436, 35.482], [128.423, 35.487]]);
const BEND_SEP = est('the foot of the ridges in the bend of the Nakdong west of Yeongsan, both northern, and west of Changnyeong to the river' + SEP, [end(N_LOW), [128.450, 35.422], [128.454, 35.442], [128.452, 35.468], [128.440, 35.490], [128.432, 35.510], [128.405, 35.526], [128.363, 35.530]]);
const N_JEOKPO = nakdong(end(BEND_AUG), [128.363, 35.530]);
const N_MID = nakdong([128.363, 35.530], [128.397, 35.646]);
const HILL409 = est('the fold of the river at Hill 409, a northern foothold, Hyeonpung to the east southern' + AUG, [end(N_MID), [128.416, 35.662], [128.424, 35.680], [128.424, 35.697], [128.430, 35.722]]);
const HYEONPUNG = est('round Hyeonpung, given up on 2 September' + SEP, [end(N_MID), [128.440, 35.660], [128.468, 35.688], [128.462, 35.714], [128.430, 35.722]]);
const N_DAEGU = nakdong([128.430, 35.722], [128.394, 35.957]);
const N_WAEGWAN = nakdong(end(N_DAEGU), [128.389, 36.066]);                            // by Waegwan, the town on the east bank
const F0816 = est('from the Nakdong above Waegwan by the mountains north of Dabu-dong and south of Gunwi to west of Gigye, then south of Gigye and Pohang, both northern, to the mouth of the Hyeongsan; Angang, Yeongcheon and Gyeongju southern. The southern division cut off at Cheongha is a pocket of its own' + AUG, [end(N_WAEGWAN), [128.420, 36.070], [128.455, 36.070], [128.482, 36.053], [128.518, 36.060], [128.530, 36.0775], [128.516, 36.113], [128.535, 36.116], [128.558, 36.103], [128.600, 36.100], [128.660, 36.160], [128.800, 36.190], [128.970, 36.187], [129.050, 36.150], [129.100, 36.100], [129.150, 36.050], [129.220, 36.035], [129.300, 36.020], [129.342, 36.003], [129.384, 36.029], [129.42, 36.05], [129.50, 36.10], start(BUSAN_SEA)]);
const F0910 = est('below Waegwan, which is northern, by the road three miles below Dabu-dong, the walls of Gasan and the north side of Palgong to north-west of Sinnyeong; then round Yeongcheon, the town southern and the ground along the road to Gyeongju northern' + SEP, [end(N_DAEGU), [128.430, 35.970], [128.480, 35.995], [128.545, 36.000], [128.570, 36.000], [128.600, 36.012], [128.620, 36.035], [128.645, 36.070], [128.750, 36.100], [128.830, 36.070], [128.880, 36.020], [128.905, 35.996], [128.945, 35.987], [128.955, 35.972], [128.945, 35.9645], [128.925, 35.9635], [128.915, 35.950], [128.930, 35.935], [128.995, 35.907], [129.045, 35.877], [129.070, 35.882], [129.068, 35.903], [129.025, 35.940], [129.005, 35.970], [129.050, 36.010]]);
const F0910E = est('the mountains between Yeongcheon and Angang, then south of Angang and of the airfield of Yeonil hills, Angang and Pohang northern and Gyeongju southern, to the mouth of the Hyeongsan' + SEP, [end(F0910), [129.120, 35.990], [129.185, 35.965], [129.195, 35.893], [129.255, 35.900], [129.275, 35.930], [129.320, 35.910], [129.365, 35.915], [129.372, 35.935], [129.358, 35.965], [129.342, 36.003], [129.384, 36.029], [129.42, 36.05], [129.50, 36.10], start(BUSAN_SEA)]);
const JEJU = isle('the open sea round Jeju, which no claim gives as lost: the coast cuts it', [[126.00, 33.35], [126.25, 33.00], [126.70, 33.10], [127.10, 33.45], [126.90, 33.65], [126.40, 33.62]]);
const CORNER = [JEJU, ULLEUNG];
const CHEONGHA = z.region(est('the pocket of the southern 3rd Division, surrounded at Cheongha, ten miles north of Pohang, from 10 August and taken off by sea only in the night of 16 August, by Field and by Cagle and Manson (The Sea Services in the Korean War); its depth is a guess' + AUG, [[129.460, 36.165], [129.340, 36.165], [129.310, 36.200], [129.335, 36.235], [129.460, 36.235]]),
  est(SEA + ' off Cheongha', [[129.460, 36.235], [129.460, 36.165]]));

// ---------------------------------------------------------------------------------------------------------------
// Autumn 1950
const PAR_OCT = est('the 38th parallel from the west coast to above Kaesong: that the front stands on it there on 10 October is inferred' + NOLINE, [[124.30, 38], [126.35, 38]]);
const F1010 = est('north of Kaesong and of Hwacheon, then a strip behind the coast road by Yangyang and Kojo to the town of Wonsan, which the southern troops entered on 10 October (030.15); the article on the offensive into North Korea has them at Yangyang on 2 October and in Hwacheon on 8 October, and the Americans in Kaesong on 7 October; the width of the strip is a guess' + NOLINE, [end(PAR_OCT), [126.50, 38.05], [126.75, 38.06], [127.00, 38.03], [127.40, 38.05], [127.65, 38.17], [127.90, 38.20], [128.20, 38.33], [128.20, 38.50], [128.05, 38.72], [127.80, 38.86], [127.60, 38.99], [127.40, 39.05], [127.33, 39.14], [127.37, 39.185], [127.410, 39.202]]);
const KALMA = est('the bay before the town, and across the Kalma peninsula north of the airfield, which fell with the town (030.15): the tip and the islands command the approaches and stay northern until 17 October (030.16); where the cut runs is a guess', [end(F1010), [127.455, 39.187], [127.468, 39.180], [127.505, 39.176], [127.515, 39.161]]);
const WONSAN_SEA = est(SEA + ', south of Hwangto-do, which is northern until 17 October (030.16)', [end(KALMA), [127.525, 39.1535], [127.62, 39.1575], [127.68, 39.135], [127.85, 39.14], [128.20, 39.00], [128.50, 38.70], [129.25, 38.00], ...LOWEAST, start(SOUTH_SEA)]);

const CHONG = src('030.44', CHONGCHON, [125.45, 39.575], [126.03, 39.86]);             // the Eighth Army along the south bank
const CHONG27 = est('along the Chongchon, by inference: Field has the Eighth Army attack north from the river on 24 November, and on 27 November the advanced forces on the coastal plain ordered back across it; how far north of it the rest still stood on this day no source gives', CHONG.points);
const WEST_NOV = est(SEA + ', west of Korea up to the mouth of the Chongchon, with Cho-do and Sok-to, held with the advance of 1950 (060.70), and Baengnyeong and Daecheong', [end(SOUTH_SEA), [125.20, 37.00], [124.40, 37.60], [124.30, 38.10], [124.60, 38.45], [124.70, 38.75], [124.95, 39.20], [125.20, 39.46], start(CHONG)]);
const NOV_MID = est('from the Chongchon over the mountains to north of Hamhung' + NOLINE, [end(CHONG), [126.30, 39.78], [126.60, 39.72], [126.90, 39.85], [127.10, 40.08]]);
const F1105 = est('south of the Chosin reservoir, by Pungsan, near which the Americans were on 4 November, to behind Kilchu, taken on 5 November, by the article on the offensive into North Korea' + NOLINE, [end(NOV_MID), [127.32, 40.24], [127.60, 40.40], [127.90, 40.68], [128.05, 40.86], [128.25, 40.88], [128.50, 40.77], [128.90, 40.87], [129.25, 41.02], [129.45, 41.05], [129.79, 40.98], [129.95, 40.90]]);
const EAST_NOV = [[129.95, 40.65], [129.30, 40.25], [128.80, 39.85], [128.20, 39.55], [128.10, 39.30], [128.50, 38.85], ...HIGHEAST];
const F1127W = est('the south end of the Chosin reservoir, then the west side of the road by Pungsan to the Yalu at Hyesanjin, reached on 21 November (030.78); who held the mountains between is not known' + NOLINE, [end(NOV_MID), [127.04, 40.35], [127.18, 40.45], [127.35, 40.37], [127.65, 40.50], [127.90, 40.75], [128.02, 41.10], [128.06, 41.36], [128.06, 41.47]]);
const HYESAN = est('beyond the Yalu at Hyesanjin (030.78): the clip to Korea cuts it', [end(F1127W), [128.25, 41.49]]);
const F1127E = est('the east side of the road from Hyesanjin, and behind the coast from Kilchu to Chongjin, which the southern troops reached on 25 November by the article on the offensive into North Korea' + NOLINE, [end(HYESAN), [128.32, 41.20], [128.42, 40.97], [128.85, 40.95], [129.20, 41.08], [129.45, 41.25], [129.53, 41.60], [129.66, 41.83], [129.90, 41.84], [130.10, 41.78]]);

const HUNGNAM = z.region(est('the beachhead round the port of Hungnam, held until the evacuation was completed on 24 December (040.1); its size is inferred' + NOLINE, [[127.52, 39.72], [127.50, 39.80], [127.55, 39.89], [127.66, 39.93], [127.75, 39.91], [127.78, 39.84]]),
  est(SEA + ' off Hungnam', [[127.78, 39.84], [127.80, 39.72], [127.65, 39.65], [127.52, 39.72]]));

// ---------------------------------------------------------------------------------------------------------------
// 1951: from the estuary or the Han to the east coast
const F0103 = est('close round the north of Seoul, which falls the next day (040.3), then just north of Hongcheon and to the coast: Futrell has the army fall back first to line Charlie, round Seoul in a bridgehead and thence through Hongchon to the east coast, and the North Koreans begin to envelop the axis of Chunchon, Hongchon and Wonju on 29 December, so Chuncheon is northern. No source gives the place on the coast: it is set north of Jumunjin, near the 38th parallel' + NOLINE, [end(ESTUARY), [126.72, 37.74], [126.85, 37.71], [127.00, 37.69], [127.12, 37.68], [127.35, 37.67], [127.60, 37.69], [127.89, 37.73], [128.20, 37.80], [128.50, 37.87], [128.80, 37.93], [129.25, 37.95]]);
const WEST_JAN = est(SEA + ', from the Geum up to the mouth of the inlet north of Pyeongtaek, the shore of Dangjin and Deokjeok inside and the islands off Inchon outside', [end(SOUTH_SEA), [125.60, 36.80], [125.90, 37.32], [126.20, 37.32], [126.30, 37.18], [126.50, 37.09], [126.78, 37.02]]);
const F0121 = est('just north of Pyeongtaek, just south of Wonju and to the coast by Samcheok: the US Air Force chronology has the offensive stalled by the middle of January between Pyeongtaek and Samcheok, Boose has the army on a line from Pyeongtaek through Wonju to Wonpo-ri, and Futrell has it still on the Dog line, by Pyeongtaek, Wonju and Samcheok, on 20 January, with the attack north on 25 January; the chronology has the troops south of Wonju from 8 January; the course between the three towns is inferred' + NOLINE, [end(WEST_JAN), [126.90, 37.015], [127.00, 37.03], [127.11, 37.035], [127.40, 37.08], [127.65, 37.18], [127.90, 37.27], [128.20, 37.25], [128.60, 37.28], [128.95, 37.36], [129.20, 37.44], [129.40, 37.47]]);
const HAN51 = est('the south bank of the Han from its mouth past Gimpo and Seoul, which is northern until 14 March (040.86): the US Air Force chronology has Inchon and Gimpo captured on 10 February' + NOLINE, [end(ESTUARY), ...reach(HAN, [126.680, 37.765], [127.245, 37.541])]);
const F0216 = est('a little north of Wonju: the US Air Force chronology has the troops reach the Han east-south-east of Seoul on 9 February, and enemies south of the river until 28 February, whose ground is not known' + NOLINE, [end(HAN51), [127.25, 37.50], [127.35, 37.42], [127.60, 37.40], [127.95, 37.44], [128.30, 37.50]]);
const F0301 = est('the south bank of the Han as far as Yangpyeong, with the last enemy south of it gone on 28 February by the US Air Force chronology, and north of Wonju' + NOLINE, [end(HAN51), [127.32, 37.525], [127.48, 37.48], [127.70, 37.50], [127.95, 37.51], [128.30, 37.50]]);
const FEB_E = est('over the mountains to the coast just south of Gangneung, Mukho southern: Boose has the army by 11 February on a line from just south of Seoul to just south of Gangneung, and Field has ships fire for the South Korean troops at Gangneung about 8 February; the course from Wonju is inferred' + NOLINE, [[128.30, 37.50], [128.60, 37.60], [128.85, 37.69], [129.00, 37.70], [129.35, 37.70]]);
const MAR_E = est('north of the road from Wonju to Gangneung, then to the coast just south of Gangneung, where Boose has the line by 11 February: Field has the advance that was to clear the road reach its objectives by the end of February; no source gives the day Gangneung itself was held' + NOLINE, [[128.30, 37.50], [128.52, 37.66], [128.72, 37.71], [128.88, 37.72], [129.00, 37.70], [129.35, 37.70]]);
const IMJIN51 = est('the Imjin from its mouth by Munsan: the US Air Force chronology has the troops there in the last week of March 1951, and the front ends about two miles north of Munsan on 1 December 1951 (060.24)' + NOLINE, [end(ESTUARY), ...reach(IMJIN, [126.6915, 37.8394], [126.880, 37.985])]);
const F0412 = est('just south of the Hwacheon dam, which the attack of 9 to 11 April failed to take (040.75) and which the south held only later in the month (040.76), then to the coast about Yangyang' + NOLINE, [end(IMJIN51), [127.05, 38.05], [127.30, 38.05], [127.55, 38.06], [127.78, 38.07], [128.00, 38.05], [128.30, 38.08], [128.64, 38.13], [129.00, 38.20]]);
const HAN_GIMPO = est('the Han from its mouth to north of Gimpo: the front of 1 May ends slightly north of Yeongdeungpo (040.77)', [end(ESTUARY), ...reach(HAN, [126.680, 37.765], [126.800, 37.620])]);
const F0430 = est('between the two ends of the line of 1 May 1951, slightly north of Yeongdeungpo and about six miles north of Yangyang (040.77): close round the north of Seoul, which no claim has lost again, and south of Chuncheon, below the dam given up on 25 April (040.76); the middle is inferred', [end(HAN_GIMPO), [126.90, 37.64], [127.00, 37.66], [127.12, 37.63], [127.25, 37.58], [127.50, 37.62], [127.75, 37.75], [128.00, 37.90], [128.25, 38.03], [128.50, 38.125], [128.62, 38.165], [129.00, 38.20]]);
const F0531 = est('south of Cheorwon, of Kumhwa and of the belt of the attacks, which begins at 38 degrees 15 (050.3, 050.4), and just south of the Hwacheon dam, taken for good on 1 June (040.87); only the last stretch to the coast south of Kosong runs north of 38 degrees 15, between the ends the US Navy chronology gives for 1 May and 8 July 1951' + NOLINE, [end(IMJIN51), [127.05, 38.10], [127.20, 38.17], [127.40, 38.15], [127.62, 38.10], [127.78, 38.09], [127.92, 38.12], [128.10, 38.20], [128.30, 38.24], [128.53, 38.34], [128.90, 38.42]]);
const F0717 = est('by Cheorwon and Kumhwa and north of the Hwacheon dam, southern since 1 June (040.87); the course between is inferred, and kept to July 1953' + NOLINE, [end(IMJIN51), [127.02, 38.15], [127.15, 38.26], [127.40, 38.30], [127.60, 38.27], [127.80, 38.25], [128.00, 38.27], [128.20, 38.33]]);
const F0717E = est('to the coast a few miles south of Kosong: the US Navy chronology has the front seven miles south of the town on 8 July and twelve miles south of it on 1 August 1951' + NOLINE, [end(F0717), [128.33, 38.45], [128.43, 38.54], [128.80, 38.60]]);
const F1023E = est('to the coast about six miles south-east of the Kosong of 1951, today\'s Kuup-ri, where the US Navy chronology has the front on 1 October 1951; the course to it is inferred' + NOLINE, [end(F0717), [128.33, 38.47], [128.382, 38.597], [128.80, 38.64]]);
const F1130E = est('to the coast about four miles south-east of the Kosong of 1951, today\'s Kuup-ri, where the front ends on 1 December 1951 (060.24); the claim gives that end alone, and the course to it is inferred', [end(F0717), [128.28, 38.48], [128.32, 38.58], [128.366, 38.623], [128.80, 38.68]]);
const DMZ = z.border('North Korea', 'South Korea')[0];
const ARMISTICE = est('the line of the armistice of 27 July 1953 (070.47), drawn as the border of today between the two Koreas in the map\'s own data, which goes back to it; no claim gives its course', [end(ESTUARY), ...(DMZ[0][0] < DMZ.at(-1)[0] ? DMZ : DMZ.slice().reverse()), [128.80, 38.72]]);

// ---------------------------------------------------------------------------------------------------------------
// The north: one outline of mainland Korea, with the islands off its coasts
const NORTH = z.region(
  est(SEA + ', west and south of Korea, with the islands off the northern coast inside and Baengnyeong, Daecheong, Yeonpyeong, Heuksan and Jeju outside. That the outline takes in the far south is a way of drawing: the south lies over it on each stage', [[124.00, 39.70], [124.45, 39.35], [124.65, 38.90], [124.65, 38.35], [124.45, 38.20], [124.50, 38.06], [124.86, 38.03], [124.88, 37.75], [125.15, 37.62], [125.58, 37.60], [125.62, 37.72], [125.78, 37.72], [125.85, 37.40], [125.70, 36.60], [125.90, 35.80], [125.50, 34.50], [125.90, 34.00], [127.00, 33.95], [128.80, 34.50], [129.20, 34.90], [129.70, 35.40]]),
  est(SEA + ', east of Korea, with Wonsan harbour and the Yang-do islands inside and Ulleungdo outside', [[129.70, 35.40], [129.90, 36.20], [129.80, 37.20], [128.80, 38.60], [128.10, 39.20], [128.20, 39.60], [130.00, 40.60], [130.20, 41.60], [130.95, 42.10]]),
  est('beyond the Tumen and the Yalu, the border with Russia and China: the clip to Korea cuts it', [[130.95, 42.10], [130.60, 43.20], [128.00, 42.60], [126.50, 42.00], [124.00, 40.50], [124.00, 39.70]]));

// ---------------------------------------------------------------------------------------------------------------
// MiG Alley: between the Yalu and the Chongchon
const YALU_ALL = z.border('China', 'North Korea')[0];
const nearest = (pts, at) => pts.reduce((b, p, i) => z.turf.distance(p, at) < z.turf.distance(pts[b], at) ? i : b, 0);
const mouthAt = nearest(YALU_ALL, [124.37, 40.10]), eastAt = nearest(YALU_ALL, [126.01, 40.90]);
const YALU = src('040.85', mouthAt < eastAt ? YALU_ALL.slice(mouthAt, eastAt + 1) : YALU_ALL.slice(eastAt, mouthAt + 1).reverse());
const ALLEY_RIVER = src('040.85', CHONGCHON, [126.28, 40.17], [125.45, 39.575]);
const ALLEY_E = est('the eastern side, which no source gives: from the upper Chongchon at Huichon north to the Yalu', [end(YALU), [126.15, 40.65], [126.25, 40.40], start(ALLEY_RIVER)]);
const ALLEY_SEA = est(SEA + ', from the mouth of the Chongchon to that of the Yalu, along the coast and north of the islands that guerrillas hold (060.69)', [end(ALLEY_RIVER), [125.36, 39.53], [125.25, 39.50], [124.97, 39.54], [124.80, 39.58], [124.55, 39.58], [124.30, 39.86], [124.30, 40.00], start(YALU)]);
const ALLEY = z.diff(z.region(YALU, ALLEY_E, ALLEY_RIVER, ALLEY_SEA), KADO, TANDO, SINMI);

// ---------------------------------------------------------------------------------------------------------------
// The zones, with the places each one's land names inside it and outside it. The sites south of the 39th parallel are
// those of the two stories before this one, the plan's own where it gives them, and OpenStreetMap's for the rest
const T = {
  pyongyang: [125.75, 39.03], wonsan: [127.443, 39.153], airfield: [127.486, 39.167], kalmatip: [127.49, 39.19], hodo: [127.555, 39.315], hungnam: [127.62, 39.84], hamhung: [127.5384, 39.9165], sinuiju: [124.40, 40.10],
  kanggye: [126.5937, 40.971], suiho: [124.963, 40.462], suihoeast: [124.99, 40.45], hyesanjin: [128.1778, 41.4029], pungsan: [128.156, 40.8193], kilchu: [129.3337, 40.9642], songjin: [129.1995, 40.6743], iwon: [128.6535, 40.3233], chongjin: [129.7964, 41.7868],
  najin: [130.3113, 42.2497], hoeryong: [129.7542, 42.4343], hagaru: [127.2423, 40.3832], chosin: [127.20, 40.48], namsi: [125.21, 39.92], taechon: [125.4943, 39.9215], chongju: [125.2101, 39.6929], kwaksan: [125.08, 39.69], pakchon: [125.59, 39.73], anju: [125.6611, 39.6174],
  chinnampo: [125.409, 38.736], haeju: [125.715, 38.040], ongjin: [125.36, 37.935], bupo: [125.35, 37.80], yonan: [126.16, 37.91], kaesong: [126.555, 37.970], munsan: [126.79, 37.855], kojo: [127.8907, 38.954], kosong: [128.317, 38.667], kosongtoday: [128.1863, 38.7406], pyonggang: [127.2916, 38.4144], kumhwa: [127.42, 38.2533],
  hwacheon: [127.708, 38.106], dam: [127.78, 38.117], yangyang: [128.6191, 38.0751], jumunjin: [128.8314, 37.8954], gangneung: [128.876, 37.752], mukho: [129.115, 37.55], samcheok: [129.165, 37.450], uljin: [129.400, 36.993],
  dongducheon: [127.060, 37.903], pocheon: [127.200, 37.895], uijeongbu: [127.034, 37.738], seoul: [126.978, 37.566], gimpo: [126.791, 37.558], yeongdeungpo: [126.907, 37.517], incheon: [126.65, 37.465], wolmido: [126.603, 37.473], suwon: [127.01, 37.27], pyeongtaek: [127.113, 36.992], ganghwa: [126.45, 37.70], gyodong: [126.28, 37.785],
  gapyeong: [127.51, 37.83], chuncheon: [127.730, 37.879], hongcheon: [127.888, 37.697], wonju: [127.945, 37.345], danyang: [128.365, 36.985], yecheon: [128.4521, 36.6547], daejeon: [127.43, 36.33], nonsan: [127.10, 36.19], gunsan: [126.71, 35.98], jeonju: [127.15, 35.82], gwangju: [126.91, 35.15], boeun: [127.73, 36.49],
  mungyeong: [128.107, 36.735], hamchang: [128.18, 36.57], sangju: [128.159, 36.411], andong: [128.730, 36.568], gimcheon: [128.12, 36.12], yeongdeok: [129.365, 36.415], nogunri: [127.8803, 36.2153], jinju: [128.108, 35.190], waegwan: [128.4005, 35.992], waegwanwest: [128.36, 35.98], bend: [128.41, 35.45], yeongsan: [128.523, 35.447], changnyeong: [128.496, 35.530],
  yeongcheon: [128.939, 35.973], gyeongju: [129.225, 35.856], angang: [129.228, 35.991], pohang: [129.367, 36.035], cheongha: [129.341, 36.201], miryang: [128.75, 35.49], daegu: [128.60, 35.87], masan: [128.57, 35.21], tongyeong: [128.422, 34.843], jinhae: [128.7103, 35.1319], ulsan: [129.311, 35.539], busan: [129.04, 35.10], geoje: [128.62, 34.88],
  jeju: [126.53, 33.50], ulleungdo: [130.87, 37.50], baengnyeong: [124.68, 37.96], daecheong: [124.70, 37.825], yeonpyeong: [125.695, 37.665], chodo: [124.833, 38.5331], sokto: [125.000, 38.650], taehwado: [124.6029, 39.4441], sohwado: [124.6209, 39.4696], kado: [124.6445, 39.5544], tando: [124.6959, 39.5185], sinmido: [124.8658, 39.5633],
  sindo: [127.5229, 39.222], taedo: [127.5071, 39.214], yodo: [127.6257, 39.230], ungdo: [127.626, 39.2717], hwangtodo: [127.532, 39.1691], modo: [127.5149, 39.2673], sado: [127.5429, 39.269], yangdo: [129.521, 40.7592], eastyangdo: [129.5373, 40.7515],
};
const at = names => Object.fromEntries(names.trim().split(/\s+/).map(n => { if (!T[n]) throw new Error(`no place ${n}`); return [n, T[n]]; }));
const CLIP = ['North Korea', 'South Korea'];
z.zone('north-korea-1950', { family: 'north-korea', name: 'North Korea', clip: CLIP }, NORTH, {
  inside: at('pyongyang wonsan hungnam sinuiju kanggye suiho hyesanjin kilchu songjin chongjin najin hoeryong namsi kaesong haeju ongjin seoul incheon wolmido busan chodo sokto taehwado sohwado kado tando sinmido sindo yodo ungdo hwangtodo taedo modo sado yangdo eastyangdo kalmatip'),
  outside: at('jeju ulleungdo baengnyeong daecheong yeonpyeong') });

const south = (day, shapes, inside, outside) => z.zone(`south-korea-${day}`, { family: 'south-korea', name: 'South Korea and its allies', clip: CLIP }, z.union(...shapes),
  { inside: at('busan daegu jeju ulleungdo geoje ' + inside), outside: at((day.startsWith('1950-11') ? '' : 'pyongyang ') + 'sinuiju kanggye suiho namsi ' + outside) });
const ring = (west, front, sea) => z.region(...front, sea, SOUTH_SEA, west);

const NORTHTOWNS = ' wonsan hungnam songjin chongjin hyesanjin ';
south('1950-06-25', [z.diff(SOUTH_JUNE, ONGJIN25, KAESONG, DONGDUCHEON, POCHEON), ...FAR_WEST, ULLEUNG],
  'seoul gimpo suwon chuncheon jumunjin gangneung ulsan jinhae uijeongbu bupo munsan baengnyeong daecheong yeonpyeong incheon', 'kaesong yonan ongjin dongducheon pocheon haeju hwacheon yangyang' + NORTHTOWNS);
south('1950-06-27', [z.diff(SOUTH_JUNE, ONGJIN, KAESONG, CORRIDOR, COAST27), ...FAR_WEST, ULLEUNG],
  'seoul gimpo suwon chuncheon munsan samcheok mukho uljin baengnyeong daecheong yeonpyeong incheon', 'kaesong yonan ongjin bupo uijeongbu dongducheon pocheon jumunjin gangneung hwacheon' + NORTHTOWNS);
south('1950-06-29', [ring(WEST_MID, [EST_W, YEOMHA, HAN_SEOUL, F0629], east(end(F0629), LOWEAST)), ...FAR_WEST, ULLEUNG],
  'suwon yeongdeungpo hongcheon wonju samcheok daejeon pohang incheon ganghwa', 'seoul gimpo gapyeong chuncheon jumunjin gangneung mukho kaesong ongjin' + NORTHTOWNS);
south('1950-07-02', [ring(WEST_MID, [EST_W, YEOMHA, HAN_SEOUL, F0702], east(end(F0702), LOWEAST)), ...FAR_WEST, ULLEUNG],
  'suwon yeongdeungpo wonju daejeon pohang incheon ganghwa', 'seoul gimpo gapyeong chuncheon hongcheon jumunjin gangneung mukho samcheok kaesong' + NORTHTOWNS);
south('1950-07-16', [ring(est(SEA + ': it only closes the ring off the Geum', [end(SOUTH_SEA), start(GEUM_LOW)]), [GEUM_LOW, F0716], east(end(F0716))), ...FAR_WEST, ULLEUNG],
  'daejeon gunsan jeonju gwangju boeun hamchang sangju andong gimcheon pohang masan', 'seoul incheon wolmido nonsan mungyeong yeongdeok suwon wonju samcheok' + NORTHTOWNS);
const NAK = [BUSAN_SEA, MASAN, NAM, N_LOW];
south('1950-08-16', [z.region(...NAK, BEND_AUG, N_JEOKPO, N_MID, HILL409, N_DAEGU, N_WAEGWAN, F0816), CHEONGHA, ...CORNER],
  'cheongha waegwan yeongcheon gyeongju angang miryang changnyeong yeongsan masan tongyeong', 'waegwanwest bend pohang nogunri seoul incheon wolmido jinju daejeon yeongdeok' + NORTHTOWNS);
south('1950-09-10', [z.region(...NAK, BEND_SEP, N_MID, HYEONPUNG, N_DAEGU, F0910, F0910E), ...CORNER],
  'yeongcheon gyeongju miryang yeongsan changnyeong masan tongyeong', 'waegwan angang pohang incheon wolmido seoul bend nogunri daejeon' + NORTHTOWNS);

const NORTHEND = ' songjin chongjin hyesanjin hungnam ';
south('1950-10-10', [z.region(PAR_OCT, F1010, KALMA, WONSAN_SEA, SOUTH_SEA, WEST_PAR), ULLEUNG],
  'seoul incheon wolmido gimpo chuncheon ongjin kaesong hwacheon yangyang kojo wonsan airfield baengnyeong daecheong', 'chinnampo yodo ungdo sindo hwangtodo taedo modo sado kalmatip hodo haeju' + NORTHEND);
south('1950-11-05', [z.region(CHONG, NOV_MID, F1105, est(SEA + ', east of Korea from Kilchu down', [end(F1105), ...EAST_NOV, start(SOUTH_SEA)]), SOUTH_SEA, WEST_NOV), ULLEUNG],
  'seoul pyongyang chinnampo anju chodo sokto wonsan kalmatip hodo yodo ungdo sindo hwangtodo hungnam hamhung iwon songjin kilchu pungsan baengnyeong', 'chosin hyesanjin chongjin taehwado kado sinmido taechon');
south('1950-11-27', [z.region(CHONG27, NOV_MID, F1127W, HYESAN, F1127E, est(SEA + ', east of Korea from Chongjin down', [end(F1127E), [130.10, 41.30], ...EAST_NOV, start(SOUTH_SEA)]), SOUTH_SEA, WEST_NOV), ULLEUNG],
  'seoul pyongyang chinnampo anju chodo sokto wonsan yodo hungnam hamhung iwon songjin kilchu pungsan hyesanjin chongjin hagaru baengnyeong', 'taehwado kado tando sinmido taechon najin hoeryong');
const WESTISLES = [...FAR_WEST, CHODO, SOKTO], WEST_IN = ' baengnyeong daecheong yeonpyeong chodo sokto ', GULF_IN = ' taehwado sohwado kado tando sinmido ';
south('1950-12-17', [z.region(PAR_DEC, east([129.25, 38], LOWEAST), SOUTH_SEA, WEST_PAR), HUNGNAM, ULLEUNG, CHODO, SOKTO, ...GULF],
  'seoul gimpo incheon suwon chuncheon hungnam' + WEST_IN + GULF_IN, 'chinnampo wonsan songjin hyesanjin chosin hamhung yodo yangdo haeju');
const stage = (day, west, front, isles, inside, outside) => south(day, [ring(west, front, east(end(front.at(-1)), end(front.at(-1))[1] > 38.01 ? HIGHEAST : LOWEAST)), ULLEUNG, ...WESTISLES, ...isles], inside + WEST_IN, outside + ' chinnampo wonsan kaesong yonan ongjin haeju kalmatip hodo' + NORTHEND);
stage('1951-01-03', WEST_MID, [ESTUARY, F0103], GULF, 'seoul gimpo incheon suwon wonju hongcheon ganghwa' + GULF_IN, 'chuncheon yodo yangdo');
stage('1951-01-21', WEST_JAN, [F0121], GULF, 'pyeongtaek danyang yecheon daejeon pohang' + GULF_IN, 'seoul gimpo incheon wolmido suwon wonju yodo yangdo');
const HARB = ' sindo taedo yodo ungdo hwangtodo modo sado ';
stage('1951-02-16', WEST_MID, [ESTUARY, HAN51, F0216, FEB_E], GULF, 'incheon wolmido gimpo suwon wonju danyang samcheok mukho ganghwa' + GULF_IN, 'seoul gangneung yangdo chuncheon' + HARB);
stage('1951-03-01', WEST_MID, [ESTUARY, HAN51, F0301, MAR_E], [...GULF, SINDO, TAEDO, YODO, UNGDO], 'incheon wolmido gimpo suwon wonju danyang samcheok mukho sindo taedo yodo ungdo' + GULF_IN, 'seoul hwangtodo modo sado yangdo kilchu gangneung chuncheon');
const ALL51 = [...GULF, ...HARBOUR, YANGDO], YANG = ' yangdo eastyangdo ';
stage('1951-04-12', WEST_MID, [ESTUARY, IMJIN51, F0412], ALL51, 'seoul gimpo incheon suwon chuncheon munsan yangyang' + GULF_IN + HARB + YANG, 'dam');
stage('1951-04-30', WEST_MID, [ESTUARY, HAN_GIMPO, F0430], ALL51, 'seoul gimpo incheon suwon yangyang' + GULF_IN + HARB + YANG, 'dam chuncheon uijeongbu');
stage('1951-05-31', WEST_MID, [ESTUARY, IMJIN51, F0531], ALL51, 'seoul gimpo chuncheon yangyang munsan' + GULF_IN + HARB + YANG, 'dam kumhwa pyonggang kojo kosong kosongtoday');
const LATE = 'seoul gimpo chuncheon yangyang munsan dam', LATE_OUT = 'pyonggang kojo kosong kosongtoday';
stage('1951-07-17', WEST_MID, [ESTUARY, IMJIN51, F0717, F0717E], ALL51, LATE + ' gyodong' + GULF_IN + HARB + YANG, LATE_OUT);
stage('1951-10-23', WEST_MID, [ESTUARY, IMJIN51, F0717, F1023E], [TAEHWA, SOHWA, KADO, TANDO, ...HARBOUR, YANGDO], LATE + ' taehwado sohwado kado tando' + HARB + YANG, LATE_OUT + ' sinmido taechon');
stage('1951-11-30', WEST_MID, [ESTUARY, IMJIN51, F0717, F1130E], [TAEHWA, ...HARBOUR, YANGDO], LATE + ' taehwado' + HARB + YANG, LATE_OUT + ' sohwado kado tando sinmido');
stage('1951-12-01', WEST_MID, [ESTUARY, IMJIN51, F0717, F1130E], [...HARBOUR, YANGDO], LATE + HARB + YANG, LATE_OUT + GULF_IN);
stage('1953-07-27', WEST_MID, [ESTUARY, ARMISTICE], [YODO, YANGDO], LATE + ' yodo' + YANG, LATE_OUT + GULF_IN + ' sindo ungdo hwangtodo modo sado taedo');

z.zone('mig-alley-1951', { family: 'mig-alley', name: 'MiG Alley', clip: ['North Korea'] }, ALLEY, {
  inside: at('sinuiju suihoeast namsi taechon chongju kwaksan pakchon'), outside: at('kanggye pyongyang anju taehwado sohwado kado tando sinmido') });
z.write();
