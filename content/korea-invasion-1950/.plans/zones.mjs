// The zones of korea-invasion-1950: the two Koreas on either side of the 38th parallel, and the ground south of it that
// the northern army holds, one zone a stage. Run from the repo root:
//   node content/korea-invasion-1950/.plans/zones.mjs
// It writes content/korea-invasion-1950/shared/zones/<id>.geojson and the manifest .plan/ground.yaml.
//
// How the zones fit. north-occupied (priority 0) lies on top and cuts south-korea-1950, which is drawn whole; both meet
// north-korea-1950 along the parallel. Zones overrun the sea and the Yalu and the Tumen: the build clips them to the two
// Koreas of today. A stage is a ring: the parallel from west to east, the sea off the east coast going south, the front
// from east to west, and the sea off the west coast going north. The Ongjin peninsula is a part of its own.
//
// Every stage is a reconstruction: the sources give towns, rivers and roads by the day, and no line. A line is sourced
// along the parallel and along a river that a claim makes the front: the Imjin, the Han, the Soyang, the Geum, the
// Gapcheon and the Nakdong, all from OpenStreetMap, as is the short run of the Nam, which is an estimate. The rivers are today's: the dams on the Han and the Soyang
// came later, and the line follows the middle of the water.
//
// The islands. No claim gives one as lost. Those close in shore go with the coast behind them, once a stage holds it;
// those farther out stay southern on every stage: Baengnyeong, Daecheong, Yeonpyeong, Deokjeok, Heuksan, Chuja, Geomun,
// Jeju, Geoje, Ulleung. No line of the sea cuts an island.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('korea-invasion-1950');
const { src, est, back } = z;
const end = l => l.points.at(-1), start = l => l.points[0];
const HAN = z.feature('han'), IMJIN = z.feature('imjin'), SOYANG = z.feature('soyang'), GEUM = z.feature('geum');
const GAPCHEON = z.feature('gapcheon'), NAM = z.feature('nam'), NAKDONG = z.feature('nakdong');

// ---------------------------------------------------------------------------------------------------------------
// The two states of 24 June 1950
const parallel = (a, b) => src('010.5', [[a, 38], [b, 38]]);      // the southern line stands along the 38th parallel
const PAR = parallel(124.3, 131.5);
const NORTH = z.region(PAR, est('the open sea, and the far bank of the Yalu and the Tumen, which bound North Korea: the coast and the clip to the two Koreas cut it', [
  [131.5, 38], [129.4, 38.6], [128.9, 39.4], [129.2, 40.1], [130.1, 40.6], [130.2, 41.4], [130.9, 42.0], [131.0, 42.5], [130.6, 42.8], [130.3, 43.2], [129.7, 43.2],
  [129.6, 42.7], [129.1, 42.6], [128.8, 42.3], [127.8, 42.3], [127.8, 41.7], [127.3, 41.7], [126.9, 42.0], [126.4, 41.85], [125.9, 41.25], [124.9, 40.75], [124.0, 40.3], [123.9, 39.6], [124.4, 39.2], [124.3, 38]]));
const SOUTH = z.region(PAR, est('the open sea round South Korea and its islands, Baengnyeong, Heuksan, Jeju and Ulleung inside: the coast cuts it', [
  [131.5, 38], [132.2, 37.6], [132.0, 37.0], [130.2, 36.8], [129.9, 35.6], [129.1, 34.8], [128.6, 34.3], [127.6, 33.7], [127.2, 33.0], [125.9, 33.0], [124.8, 34.0], [124.9, 35.5], [125.7, 36.8], [125.2, 37.4], [124.4, 37.6], [124.3, 38]]));

// ---------------------------------------------------------------------------------------------------------------
// The sea off the coasts, from the parallel down on the east and up to it on the west. Each stage takes the pieces it needs
const SEA = 'the open sea, the islands close in shore inside and those farther out outside: the coast cuts it; no claim gives an island as lost';
const E0 = est(SEA, [[129.25, 38], [129.35, 37.6], [129.6, 37.2], [129.6, 36.93]]);
const E1 = est(SEA, [end(E0), [129.6, 36.505]]);
const E2N = est(SEA, [end(E1), [129.6, 36.45]]);
const E2S = est(SEA, [end(E2N), [129.6, 36.385]]);
const W0 = est(SEA + '; Ganghwa and Yeongjong go with Incheon', [[126.68, 37.31], [126.60, 37.35], [126.45, 37.34], [126.33, 37.40], [126.18, 37.60], [126.13, 37.73]]);
const W00 = est(SEA, [end(W0), [125.95, 37.75], [125.72, 37.80], [125.72, 38]]);
const W1 = est(SEA, [[126.80, 36.99], [126.70, 37.08], [126.58, 37.17], [126.42, 37.20], [126.38, 37.30], [126.33, 37.40]]);
const W0N = est(SEA + '; Ganghwa and Yeongjong go with Incheon', [end(W1), [126.18, 37.60], [126.13, 37.73]]);
const W2 = est(SEA, [[126.60, 35.985], [126.45, 36.00], [126.40, 36.20], [126.22, 36.35], [126.00, 36.60], [126.00, 36.85], [126.30, 37.08], [126.42, 37.20]]);
const W1N = est(SEA, [end(W2), [126.38, 37.30], [126.33, 37.40]]);
const W3 = est(SEA, [[126.55, 35.715], [126.40, 35.72], [126.28, 35.75], [126.25, 36.05], [126.22, 36.35]]);
const W2N = est(SEA, [end(W3), [126.00, 36.60], [126.00, 36.85], [126.30, 37.08], [126.42, 37.20]]);
const W4 = est(SEA, [[126.32, 35.21], [126.21, 35.24], [126.21, 35.62], [126.28, 35.75]]);
const W3N = est(SEA, [end(W4), [126.25, 36.05], [126.22, 36.35]]);
const W5 = est(SEA, [[127.835, 34.50], [127.70, 34.44], [127.40, 34.37], [127.20, 34.40], [127.13, 34.27], [127.00, 34.09], [126.45, 34.08], [125.97, 34.25], [125.85, 34.60], [125.85, 34.95], [126.02, 35.20], [126.21, 35.24]]);
const W4N = est(SEA, [end(W5), [126.21, 35.62], [126.28, 35.75]]);
const NORYANG = est('the strait between Namhae and the land by Hadong and Yeosu: Namhae is left southern until the last stage, since no claim gives a day for it', [[127.905, 34.950], [127.885, 34.941], [127.865, 34.933], [127.83, 34.92], [127.805, 34.86], [127.82, 34.74], [127.835, 34.50]]);
const W6 = est(SEA + '; Namhae, Changseon and the land south of Goseong with Mireuk go with the coast behind them, and Geoje and Hansan stay southern', [[128.460, 35.085], [128.495, 35.056], [128.505, 35.02], [128.51, 34.95], [128.48, 34.89], [128.455, 34.83], [128.455, 34.78], [128.42, 34.74], [128.30, 34.74], [128.12, 34.66], [127.95, 34.62], [127.835, 34.50]]);
const NW = [W00], N1 = [W0N, W00], N2 = [W1N, ...N1], N3 = [W2N, ...N2], N4 = [W3N, ...N3], N5 = [W4N, ...N4];   // what lies north of W0, W1, ...

const P_ALL = parallel(125.72, 129.25);
const main = (front, west, east = [E0]) => z.region(P_ALL, ...east, ...front, ...west);

// ---------------------------------------------------------------------------------------------------------------
// Ongjin, Yonan and Kaesong
const P_ONG = parallel(124.90, 125.72);
const ONGJIN = z.region(P_ONG, est(SEA + '; the islands off Ongjin go with the peninsula, which is wholly northern by 17.30 on 26 June (010.15)', [[125.72, 38], [125.72, 37.80], [125.60, 37.72], [125.35, 37.67], [125.17, 37.67], [124.93, 37.78], [124.90, 38]]));
const ONGJIN25 = z.region(P_ONG,
  est(SEA, [[125.72, 38], [125.72, 37.89]]),
  est('the north of the Ongjin peninsula at the end of 25 June, inferred from the southern regiment that is broken and falls back towards the sea (010.12): Bupo and the south of the peninsula left; no source gives a line', [[125.72, 37.89], [125.45, 37.88], [125.20, 37.89], [124.92, 37.89]]),
  est(SEA, [[124.92, 37.89], [124.90, 38]]));

const GORANGPO = est('from the Imjin to the parallel just west of Gorangpo, which the southern 1st Division holds (010.23, 010.27): the village lies on the north bank; no source gives the line', [[126.835, 38], [126.832, 37.955]]);
const IMJ = src('010.23', IMJIN, end(GORANGPO), [126.655, 37.783]);
const MOUTH = src('010.21', HAN, [126.660, 37.775], [126.51, 37.797]);         // the lower Han, over which the broken regiment falls back
const ESTUARY = est('the mouth of the Han between Yonan and Kaesong and the islands of Ganghwa and Gyodong, which stay southern until Incheon falls: no claim names them', [end(MOUTH), [126.43, 37.831], [126.36, 37.832], [126.27, 37.826], [126.19, 37.80], [126.13, 37.73]]);
const KAESONG = z.region(parallel(125.72, 126.835), GORANGPO, IMJ, MOUTH, ESTUARY, W00);

// ---------------------------------------------------------------------------------------------------------------
// 25 June: the two spurs of the Uijeongbu corridor
const DDC = z.region(parallel(127.00, 127.11), est('the road by Dongducheon, taken by the evening of 25 June (010.35), to just south of the town: its width is the drawer\'s; no source gives a line', [[127.11, 38], [127.105, 37.93], [127.085, 37.87], [127.035, 37.87], [127.01, 37.93], [127.00, 38]]));
const POCHEON = z.region(parallel(127.15, 127.27), est('the road by Pocheon, lost on 25 June by one account (010.36), to just south of the town: its width is the drawer\'s; no source gives a line', [[127.27, 38], [127.25, 37.92], [127.225, 37.86], [127.17, 37.86], [127.155, 37.92], [127.15, 38]]));

// 27 June: to the foot of the Miari hills, the Soyang, and the coast to Gangneung
const SOY = src('010.58', SOYANG, [127.929, 37.998], [127.760, 37.912]);       // the southern line of 26 June
const SOYN = est('from the parallel to the Soyang, where the river comes south of it for good: above that point it winds along the parallel and north of it', [[127.93, 38], start(SOY)]);
const BONGUI = est('round Bonguisan, the hill above Chuncheon that is taken on 27 June (010.60), the town below it left southern, and back to the mouth of the Soyang; no source gives a line', [end(SOY), [127.755, 37.893], [127.738, 37.887], [127.720, 37.889], [127.705, 37.899]]);
const HILLS = est('the mountains between Chuncheon and Uijeongbu, north of Gapyeong: Pocheon inside; no source gives a line', [end(BONGUI), [127.65, 37.925], [127.55, 37.95], [127.38, 37.92], [127.28, 37.85], [127.17, 37.78]]);
const MIARI = est('north of the last southern line before Seoul, from Miari to Hwigyeong-dong (020.12): Uijeongbu and Changdong inside (010.42, 020.11), Miari and Taereung outside; no source gives the northern edge', [end(HILLS), [127.12, 37.70], [127.095, 37.64], [127.06, 37.622], [127.02, 37.615], [126.99, 37.635]]);
const CORRW = est('the west side of the Uijeongbu corridor, short of the southern 1st Division on the Imjin and at Bongilcheon (010.27, 020.16); no source gives a line', [end(MIARI), [126.98, 37.72], [126.97, 37.85], [126.955, 38]]);
const CORR27 = z.region(parallel(126.955, 127.93), SOYN, SOY, BONGUI, HILLS, MIARI, CORRW);
const COASTW = est('the inland edge of the coast road from the parallel to Gangneung, taken on 27 June (010.82); no source gives a line', [[128.617, 37.85], [128.55, 37.90], [128.45, 38]]);
const COAST27 = z.region(parallel(128.45, 129.25), est(SEA, [[129.25, 38], [129.25, 37.71]]),
  est('just south of Gangneung, taken on 27 June (010.82), the pass of Daegwallyeong left southern (020.84); no source gives a line', [[129.25, 37.71], [128.88, 37.715], [128.80, 37.735], [128.68, 37.80], start(COASTW)]), COASTW);
const ULJIN = z.town('Uljin, held from about midnight on 26 June by northern troops landed from the sea, by the South Korean official history (040.103): that no more than the town is held is inferred', [129.400, 36.993], 5);

// 28 June: Seoul to the Han, and Chuncheon
const HANW = src('020.84', HAN, [126.660, 37.775], [126.870, 37.567]);         // the front when Seoul fell: from Gimpo along the south bank
const HANC = src('020.84', HAN, end(HANW), [127.035, 37.537]);
const HANF = src('020.84', HAN, end(HANC), [127.085, 37.523]);                 // past the foothold of 30 June
const HANE = src('020.84', HAN, end(HANF), [127.150, 37.573]);
const SEOULE = est('east of Seoul, taken on 28 June (020.24): Deokso and Yangsu-ri left, since the northern 2nd Division comes there on 29 or 30 June (010.90); no source gives a line', [end(HANE), [127.165, 37.65], end(HILLS)]);
const CHUNS = est('just south of Chuncheon, which the north enters on the morning of 28 June (010.62), the Wonchang pass left southern (010.63); no source gives a line', [end(SOY), [127.79, 37.865], [127.735, 37.840], [127.685, 37.850], [127.675, 37.890], end(BONGUI)]);
const ALL28 = z.region(parallel(125.72, 127.93), SOYN, SOY, CHUNS, HILLS, back(SEOULE), back(HANE), back(HANF), back(HANC), back(HANW), MOUTH, ESTUARY, W00);

// 30 June: Gimpo, the foothold, the bridgehead, Hongcheon and Hajinbu
const P30 = parallel(125.72, 128.16);
const HONGC = est('the front in the mountains: Chuncheon, the Wonchang pass and Hongcheon inside (010.67, 010.69), Hoengseong outside; no source gives a line', [[128.16, 38], [128.10, 37.94], [128.01, 37.82], [127.97, 37.70], [127.89, 37.65], [127.75, 37.66], [127.60, 37.68], [127.45, 37.63]]);
const BRIDGEH = est('the bridgehead of the northern 2nd Division south of the Han, with Habeoncheon-ri and Gyeongan-ri, and the crossings by Deokso and Yangsu-ri (010.90): Gimnyangjang outside; its depth is inferred', [end(HONGC), [127.38, 37.53], [127.33, 37.46], [127.29, 37.385], [127.21, 37.385], [127.18, 37.47], [127.175, 37.56], end(HANE)]);
const FOOT = est('the foothold on the south bank from the crossing of 30 June towards Sinsa-ri (020.69), the village left southern: its depth is inferred', [end(HANF), [127.080, 37.508], [127.045, 37.510], end(HANC)]);
const GIMPO = est('south of the airfield of Gimpo, northern by 29 June (020.69): Yeongdeungpo and Incheon outside (020.73); no source gives a line', [end(HANW), [126.845, 37.543], [126.78, 37.535], [126.70, 37.545], [126.62, 37.58], [126.565, 37.60]]);
const YEOMHA = est('the strait between the Gimpo peninsula and Ganghwa, which stays southern until Incheon falls', [end(GIMPO), [126.548, 37.64], [126.540, 37.70], [126.535, 37.75], end(MOUTH)]);
const ALL30 = z.region(P30, HONGC, BRIDGEH, back(HANE), FOOT, back(HANC), GIMPO, YEOMHA, ESTUARY, W00);
const COAST30 = z.region(parallel(128.45, 129.25), est(SEA, [[129.25, 38], [129.25, 37.68]]),
  est('the pass of Daegwallyeong and the road to Hajinbu, which the southern 8th Division leaves on 29 June (010.84): Samcheok outside; no source gives a line', [[129.25, 37.68], [128.90, 37.675], [128.78, 37.65], [128.62, 37.60], [128.52, 37.60], [128.50, 37.665], [128.58, 37.72], start(COASTW)]), COASTW);

// ---------------------------------------------------------------------------------------------------------------
// July: one front from coast to coast
const LINE = '; no source gives a line';
const N = [129.15, 37.25];                                                     // where the coast strip meets the mountain front
const F05E = est('behind Uljin and the coast road from Samcheok (010.86, 040.103), Pyeonghae outside (040.104)' + LINE, [end(E0), [129.32, 36.93], [129.27, 37.10], N]);
const F05 = est('Samcheok, Hoengseong and Wonju inside (010.86, 020.85), Gimnyangjang (010.91) and the ridge north of Osan (030.21), Osan outside, and Suwon and Incheon (020.82, 020.83)' + LINE, [N, [129.00, 37.38], [128.80, 37.48], [128.62, 37.56], [128.45, 37.58], [128.25, 37.58], [128.13, 37.48], [128.05, 37.34], [127.95, 37.30], [127.62, 37.33], [127.45, 37.31], [127.30, 37.22], [127.20, 37.195], [127.085, 37.170], [127.02, 37.171], [126.85, 37.25], start(W0)]);

const F06E = est('the mountains from the coast to south of Jecheon, since the northern history has its troops south-east of the town on 6 July (030.44)' + LINE, [N, [128.80, 37.36], [128.50, 37.30], [128.25, 37.08]]);
const F06 = est('Dongnak-ri at the tip of its road (030.38), Eumseong and Chungju outside (030.43, 030.44), Anseong and Pyeongtaek inside (030.86, 030.24)' + LINE, [end(F06E), [127.95, 37.05], [127.82, 37.02], [127.71, 36.985], [127.67, 36.985], [127.55, 37.05], [127.44, 37.035], [127.36, 36.985], [127.28, 36.965], [127.17, 36.96], [127.08, 36.95], [127.00, 36.925], [126.90, 36.915], [126.84, 36.95], start(W1)]);

const F08 = est('Chungju, Jincheon and Cheonan inside (030.44, 030.48, 030.31), Eumseong, the hills south of Jincheon and Jeonui outside (030.43, 030.50, 030.65)' + LINE, [end(F06E), [128.10, 36.95], [127.95, 36.92], [127.80, 36.965], [127.60, 36.975], [127.49, 36.865], [127.455, 36.846], [127.40, 36.846], [127.32, 36.83], [127.22, 36.765], [127.13, 36.76], [126.95, 36.88]]);
const ASAN = est('the bay of Asan, Asan and Yesan outside: the northern 6th Division turns that way only on 11 July (030.76)' + LINE, [end(F08), [126.86, 36.95], start(W1)]);

const F10E = est('the mountains from the coast to Danyang, lost on 10 July by the South Korean official history (050.2), the pass above Punggi outside' + LINE, [N, [129.00, 37.29], [128.80, 37.30], [128.60, 37.20], [128.46, 37.00], [128.40, 36.93]]);
const F10 = est('Danyang, Eumseong, the hills south of Jincheon and Jeonui inside (050.2, 030.43, 030.46, 030.65), Goesan, Cheongju and Jochiwon outside (030.54, 030.64)' + LINE, [end(F10E), [128.28, 36.90], [128.05, 36.88], [127.70, 36.89], [127.60, 36.86], [127.50, 36.79], [127.33, 36.76], [127.27, 36.68], [127.20, 36.655], [127.13, 36.69], end(F08)]);

// 14 July: the Geum
const F14C = est('Uljin, Pyeonghae and Yeonghae inside (040.103, 040.105, 040.106), the hills north of Yeongdeok outside: the depth of the strip is inferred' + LINE, [end(E1), [129.33, 36.505], [129.30, 36.95], N]);
const GAPM = [127.402, 36.457];                                                // the mouth of the Gapcheon on the Geum
const F14N = est('from the hills south of Cheongju, lost on 13 July (030.54), to the Geum, Boeun outside' + LINE, [[127.58, 36.62], [127.45, 36.50], GAPM]);
const F14 = est('Goesan and Yeonpung inside (040.38), the passes of Joryeong and Ihwaryeong outside (040.39, 040.41)' + LINE, [end(F10E), [128.28, 36.90], [128.05, 36.875], [128.03, 36.82], [128.022, 36.765], [128.005, 36.745], [127.90, 36.74], [127.82, 36.745], [127.70, 36.71], start(F14N)]);
const GEUM_E = src('040.4', GEUM, GAPM, [127.190, 36.447]);                    // the Americans on the river, Gongju on the left
const GONGJU = est('the south bank at Gongju, crossed on 14 July (040.6), as far as the guns at Samyo, three miles south of the river (040.8): its width is inferred', [end(GEUM_E), [127.17, 36.395], [127.10, 36.375], [127.04, 36.395], [127.055, 36.422]]);
const GEUM_M = src('040.4', GEUM, end(GONGJU), [126.985, 36.163]);
const GEUM_W = src('030.78', GEUM, end(GEUM_M), [126.615, 35.985]);            // the lower Geum, crossed by the 6th Division after 13 July

// 17 July: over the Geum and the passes
const F17C = est('Yeongdeok inside, first lost on 16 or 17 July (040.58), Ganggu outside (040.68): the depth of the strip is inferred' + LINE, [end(E2S), [129.34, 36.385], [129.315, 36.45], [129.30, 36.95], N]);
const F17M = est('Mungyeong and its passes inside (040.41, 040.42), Namho-ri and Hamchang outside (040.43)' + LINE, [[128.25, 36.80], [128.20, 36.72], [128.11, 36.69]]);
const F17D = est('from Danyang to the hills east of Mungyeong, Punggi outside' + LINE, [end(F10E), start(F17M)]);
const F17G = est('the mountains north of the pass of Gallyeong, inferred from the northern 15th Division\'s march over it (040.51), the ambush ground at Hwaryeongjang and Boeun outside' + LINE, [end(F17M), [127.95, 36.585], [127.85, 36.585], [127.72, 36.62], start(F14N)]);
const F17 = est('Daepyeong-ri, Duman-ri and Nonsan inside (040.10, 040.11, 040.13), Yuseong and the Gapcheon outside (040.75)' + LINE, [GAPM, [127.35, 36.415], [127.30, 36.39], [127.24, 36.28], [127.20, 36.20], [127.13, 36.15], end(GEUM_M)]);

// 19 July: the Gapcheon
const GAP = src('040.75', GAPCHEON, GAPM, [127.338, 36.261]);
const F19 = est('from the bridge on the Nonsan road (040.79) to south of Nonsan (040.10)' + LINE, [end(GAP), [127.28, 36.20], [127.13, 36.15], end(GEUM_M)]);

// 20 and 21 July: Daejeon, the west coast, Okcheon
const S20 = [127.46, 36.23];
const F20E = est('the first miles of the roads from Daejeon to Okcheon and Geumsan (040.92, 040.93), Okcheon outside (040.95): the depth is inferred', [GAPM, [127.51, 36.37], [127.52, 36.315], [127.48, 36.29], S20]);
const F20 = est('Daejeon, Gunsan and Jeonju inside (040.99, 030.79, 030.80), Geumsan outside: the days of Gunsan and Jeonju are inferred' + LINE, [S20, [127.38, 36.24], [127.28, 36.17], [127.23, 36.05], [127.24, 35.90], [127.20, 35.78], start(W3)]);
const F21E = est('Okcheon inside, left by the Americans on 21 July (040.98), Boeun and Yeongdong outside' + LINE, [GAPM, [127.60, 36.37], [127.63, 36.29], S20]);
const F21N = est('Punggi and Yeongju inside: by Appleman the two divisions fight between Yeongju and Andong from 21 July (050.1, 050.3)' + LINE, [N, [129.00, 37.24], [128.85, 37.10], [128.72, 36.78], [128.62, 36.755], [128.40, 36.80]]);
const F21M = est('from the hills west of Yeongju to those east of Mungyeong' + LINE, [end(F21N), start(F17M)]);

// 23 July: Gwangju, Geumsan, Boeun
const F23G = est('the mountains north of the pass of Gallyeong (040.51), Hwaryeongjang outside' + LINE, [end(F17M), [127.95, 36.585], [127.85, 36.585]]);
const F23 = est('Boeun, the Okcheon road, Geumsan and Gwangju inside (050.40, 060.21, 030.81), Sangyong-ri, the Americans before Yeongdong, Mokpo, Boseong and Suncheon outside (050.40, 050.30)' + LINE, [end(F23G), [127.80, 36.46], [127.73, 36.435], [127.69, 36.34], [127.70, 36.24], [127.67, 36.17], [127.60, 36.12], [127.55, 36.04], [127.45, 35.98], [127.25, 35.60], [127.10, 35.40], [127.02, 35.15], [126.90, 35.08], [126.75, 35.09], [126.55, 35.12], start(W4)]);

// 26 July: the southwest, Yeongdong, Hwaryeongjang
const H26 = [128.05, 36.60];
const F26H = est('the hills above Hamchang, where the southern 6th Division fights on 24 July (040.44)' + LINE, [[128.24, 36.64], H26]);
const F26N = est('from the hills west of Yeongju to the divide of Mungyeong, wholly northern by 27 July (040.45)' + LINE, [end(F21N), start(F26H)]);
const F26 = est('ten miles west of Sangju (050.18), the hills north of Hwanggan (050.42), Yeongdong inside (050.34), No Gun Ri and Hwanggan outside, and the west side of Anui (060.22), Hadong inside (060.3), Hoengcheon outside (060.6)' + LINE, [H26, [127.98, 36.56], [127.985, 36.43], [127.93, 36.35], [127.92, 36.29], [127.86, 36.27], [127.83, 36.165], [127.68, 36.05], [127.62, 35.90], [127.68, 35.35], [127.72, 35.20], [127.775, 35.09], [127.80, 35.03], start(NORYANG)]);

// 29 July: Anui, Geochang, Hwanggan, Chirye
const F29N = est('between Yeongju and the north of Andong, where the northern history has its troops on 29 July (050.3)' + LINE, [N, [129.05, 37.20], [128.95, 37.05], [128.85, 36.72], [128.75, 36.65], [128.35, 36.69], start(F26H)]);
const F29 = est('eight miles west of Sangju (050.21), No Gun Ri, Hwanggan, Chirye, Geochang and Anui inside (050.58, 050.45, 050.66, 060.29, 060.22), Gimcheon and Sanje-ri outside (060.28), and the road from Hadong to six miles south-west of Jinju (060.33)' + LINE, [H26, [128.01, 36.52], [128.015, 36.38], [127.96, 36.16], [127.98, 36.08], [128.07, 36.04], [128.08, 35.95], [127.95, 35.90], [127.94, 35.80], [127.99, 35.73], [127.99, 35.66], [127.82, 35.52], [127.80, 35.35], [127.88, 35.21], [127.99, 35.17], [128.035, 35.125], [127.96, 35.04], [127.945, 34.965], start(NORYANG)]);

// 4 August: the rectangle round Busan
const NAKD = src('060.54', NAKDONG, [128.306, 36.361], [128.440, 35.400]);     // the river is the front from Nakdong-ri, "Naktong-ni in the north", to the mouth of the Nam
const F04N = est('Appleman, chapter 15: from the river about 10 miles north-east towards Uiseong, through that town and there east to Yeongdeok, with the southern corps at Uiseong and Gunwi; another study has the line pass north of Uiseong. Yeongdeok is the corner (060.54), southern again from 2 August (040.71), and Andong is inside (050.6)' + LINE, [end(E2N), [129.315, 36.45], [129.10, 36.45], [128.85, 36.43], [128.70, 36.42], [128.45, 36.43], start(NAKD)]);
// The Nam from its mouth up to just below Uiryeong, by the points of the fetched river
const NAM_LOW = NAM.list.map(f => f.geometry.coordinates).filter(c => typeof c[0][0] === 'number').sort((a, b) => b.length - a.length)[0].filter(p => p[0] > 128.2965 && p[1] > 35.3125).reverse();
const NAMR = est('the Nam of today from its mouth to just below Uiryeong, where Appleman, chapter 15, has the line from the coast meet the river, a few miles west of the mouth: the 24th Division stands above the Nam (060.55)', [end(NAKD), ...NAM_LOW]);
const F04S = est('Appleman, chapter 15: from the Nam below Uiryeong to the coast just west of Jindong, Masan behind it (060.55). The Notch is outside (060.64), Jinju inside (060.38): how far the line bends west round the Notch is inferred' + LINE, [end(NAMR), [128.303, 35.305], [128.308, 35.285], [128.290, 35.262], [128.275, 35.245], [128.280, 35.215], [128.34, 35.175], [128.42, 35.145], [128.455, 35.115], start(W6)]);

// ---------------------------------------------------------------------------------------------------------------
// The zones, with the towns each stage's land names inside it and outside it
const T = {
  haeju: [125.715, 38.040], cheorwon: [127.21, 38.25], hwacheon: [127.708, 38.106], inje: [128.17, 38.07], pyongyang: [125.75, 39.03], ongjin: [125.36, 37.935], bupo: [125.35, 37.80], yonan: [126.16, 37.91], kaesong: [126.555, 37.970],
  munsan: [126.79, 37.855], gorangpo: [126.868, 37.992], bongilcheon: [126.805, 37.745], dongducheon: [127.060, 37.903], pocheon: [127.200, 37.895], uijeongbu: [127.034, 37.738], changdong: [127.047, 37.653], miari: [127.021, 37.602], seoul: [126.978, 37.566],
  chuncheon: [127.730, 37.879], bonguisan: [127.738, 37.892], wonchang: [127.795, 37.815], hongcheon: [127.888, 37.697], gangneung: [128.876, 37.752], daegwallyeong: [128.757, 37.687], hajinbu: [128.56, 37.635], samcheok: [129.165, 37.450], uljin: [129.400, 36.993],
  gapyeong: [127.51, 37.83], deokso: [127.208, 37.587], 'yangsu-ri': [127.317, 37.545], 'gyeongan-ri': [127.256, 37.41], gimpo: [126.715, 37.615], 'gimpo-airfield': [126.791, 37.558], yeongdeungpo: [126.907, 37.517], noryangjin: [126.942, 37.512], 'sinsa-ri': [127.02, 37.516],
  incheon: [126.65, 37.465], gimnyangjang: [127.205, 37.235], hoengseong: [127.985, 37.490], wonju: [127.945, 37.345], siheung: [126.905, 37.450], anyang: [126.93, 37.39], suwon: [127.01, 37.27], 'osan-ridge': [127.05, 37.18], osan: [127.07, 37.15],
  anseong: [127.27, 37.005], pyeongtaek: [127.09, 36.99], 'dongnak-ri': [127.69, 37.00], jecheon: [128.19, 37.13], eumseong: [127.69, 36.94], chungju: [127.93, 36.97], cheonan: [127.15, 36.81], jincheon: [127.44, 36.85], jatgogae: [127.415, 36.84], jeonui: [127.20, 36.68], danyang: [128.365, 36.985],
  jochiwon: [127.30, 36.60], cheongju: [127.49, 36.64], gongju: [127.12, 36.455], yesan: [126.85, 36.68], ihwaryeong: [128.040, 36.756], joryeong: [128.06, 36.81], punggi: [128.53, 36.87], pyeonghae: [129.455, 36.73], yeonghae: [129.41, 36.535], goesan: [127.79, 36.815], yeonpung: [128.00, 36.765],
  'daepyeong-ri': [127.28, 36.47], 'duman-ri': [127.295, 36.4285], nonsan: [127.10, 36.19], gunsan: [126.71, 35.98], boeun: [127.73, 36.49], yeongdeok: [129.365, 36.415], mungyeong: [128.107, 36.735], hamchang: [128.18, 36.57], hwaryeongjang: [127.957, 36.454], ganggu: [129.39, 36.36],
  yuseong: [127.345, 36.36], daejeon: [127.43, 36.33], 'daejeon-airfield': [127.39, 36.35], geumsan: [127.488, 36.108], okcheon: [127.57, 36.306], jeonju: [127.15, 35.82], gwangju: [126.91, 35.15], yeongdong: [127.783, 36.175], yeongju: [128.624, 36.806], andong: [128.730, 36.568], sangju: [128.159, 36.411],
  'americans-before-yeongdong': [127.73, 36.21], hwanggan: [127.897, 36.236], 'no-gun-ri': [127.8803, 36.2153], mokpo: [126.39, 34.81], boseong: [127.08, 34.77], suncheon: [127.49, 34.95], yeosu: [127.66, 34.76], hadong: [127.751, 35.067], hoengcheon: [127.805, 35.105], anui: [127.81, 35.63], geochang: [127.91, 35.687], jinju: [128.108, 35.190],
  chirye: [128.05, 35.97], 'sanje-ri': [128.06, 35.63], hapcheon: [128.165, 35.566], gimcheon: [128.12, 36.12], waegwan: [128.42, 35.99], daegu: [128.60, 35.87], masan: [128.57, 35.21], pohang: [129.36, 36.03], busan: [129.04, 35.10], jeju: [126.53, 33.50],
  'joan-ri': [127.2906, 37.5461], 'habeoncheon-ri': [127.2835, 37.4411], samyo: [127.10, 36.40], 'sangyong-ri': [127.8223, 36.2722], muju: [127.661, 36.007], uiseong: [128.697, 36.353], gunwi: [128.573, 36.243], 'nakdong-east-bank': [128.36, 36.33],
  notch: [128.300, 35.240], jindong: [128.491, 35.114], goseong: [128.320, 34.978], uiryeong: [128.268, 35.308],   // samyo and the notch by the sources' distances, no map gives them
  baengnyeong: [124.68, 37.96], yeonpyeong: [125.695, 37.665], ulleung: [130.87, 37.50],
};
const at = names => Object.fromEntries(names.split(' ').map(n => { if (!T[n]) throw new Error(`no place ${n}`); return [n, T[n]]; }));
z.zone('north-korea-1950', { family: 'north-korea', name: 'North Korea' }, NORTH, { inside: at('haeju cheorwon hwacheon inje pyongyang'), outside: at('kaesong ongjin chuncheon baengnyeong') });
z.zone('south-korea-1950', { family: 'south-korea', name: 'South Korea' }, SOUTH, { inside: at('kaesong ongjin yonan gorangpo chuncheon busan jeju baengnyeong yeonpyeong ulleung'), outside: at('haeju cheorwon hwacheon inje') });

const ISLES = 'jeju baengnyeong yeonpyeong ulleung busan';
const stage = (day, shape, inside, outside) => z.zone(`north-occupied-1950-${day}`, { family: 'north-occupied', name: 'Held by North Korea' }, shape, { inside: at(inside), outside: at(`${outside} ${ISLES}`) });
const whole = (front, west, east) => z.union(main(front, west, east), ONGJIN);

stage('06-25', z.union(KAESONG, ONGJIN25, DDC, POCHEON), 'yonan kaesong dongducheon pocheon', 'bupo munsan gorangpo uijeongbu chuncheon hongcheon gangneung uljin');
stage('06-27', z.union(KAESONG, ONGJIN, CORR27, COAST27, ULJIN), 'ongjin bupo yonan kaesong dongducheon pocheon uijeongbu changdong bonguisan gangneung uljin', 'samcheok munsan gorangpo bongilcheon miari seoul chuncheon hongcheon');
stage('06-28', z.union(ALL28, ONGJIN, COAST27, ULJIN), 'bupo kaesong seoul miari munsan gorangpo bongilcheon chuncheon gangneung uljin', 'gimpo gimpo-airfield yeongdeungpo gapyeong deokso yangsu-ri wonchang hongcheon daegwallyeong');
stage('06-30', z.union(ALL30, ONGJIN, COAST30, ULJIN), 'seoul gimpo gimpo-airfield gapyeong deokso yangsu-ri joan-ri gyeongan-ri habeoncheon-ri wonchang hongcheon daegwallyeong hajinbu uljin', 'yeongdeungpo noryangjin sinsa-ri incheon gimnyangjang hoengseong wonju samcheok');
stage('07-05', whole([F05E, F05], [W0, ...NW]), 'yeongdeungpo noryangjin sinsa-ri siheung anyang incheon suwon osan-ridge gimnyangjang hoengseong wonju gangneung samcheok uljin', 'pyeonghae yeonghae osan anseong pyeongtaek eumseong chungju');
stage('07-06', whole([F05E, F06E, F06], [W1, ...N1]), 'osan pyeongtaek anseong dongnak-ri jecheon uljin', 'pyeonghae cheonan jincheon eumseong chungju');
stage('07-08', whole([F05E, F06E, F08, ASAN], [W1, ...N1]), 'cheonan jincheon chungju', 'jeonui jatgogae eumseong danyang pyeonghae');
stage('07-10', whole([F05E, F10E, F10, ASAN], [W1, ...N1]), 'jeonui jatgogae eumseong danyang', 'jochiwon cheongju gongju yesan ihwaryeong punggi pyeonghae goesan');
stage('07-14', whole([F14C, F10E, F14, F14N, GEUM_E, GONGJU, GEUM_M, GEUM_W], [W2, ...N2], [E0, E1]), 'jochiwon cheongju yesan gongju samyo goesan yeonpung pyeonghae yeonghae', 'daepyeong-ri nonsan gunsan boeun ihwaryeong joryeong punggi yeongdeok');
const EAST17 = [E0, E1, E2N, E2S], F17X = [F17C, F10E, F17D, F17M, F17G, F14N];
stage('07-17', whole([...F17X, F17, GEUM_W], [W2, ...N2], EAST17), 'daepyeong-ri duman-ri nonsan ihwaryeong joryeong mungyeong yeongdeok', 'yuseong daejeon gunsan boeun hwaryeongjang hamchang ganggu');
stage('07-19', whole([...F17X, GAP, F19, GEUM_W], [W2, ...N2], EAST17), 'yuseong nonsan yeongdeok', 'daejeon daejeon-airfield geumsan okcheon gunsan');
stage('07-20', whole([...F17X, F20E, F20], [W3, ...N3], EAST17), 'daejeon daejeon-airfield gunsan jeonju', 'okcheon geumsan gwangju yeongdong boeun');
stage('07-21', whole([F17C, F21N, F21M, F17M, F17G, F14N, F21E, F20], [W3, ...N3], EAST17), 'okcheon punggi yeongju', 'yeongdong geumsan gwangju boeun hwaryeongjang sangju andong');
stage('07-23', whole([F17C, F21N, F21M, F17M, F23G, F23], [W4, ...N4], EAST17), 'gwangju jeonju geumsan boeun', 'yeongdong americans-before-yeongdong sangyong-ri hwanggan mokpo boseong suncheon yeosu hwaryeongjang sangju andong');
stage('07-26', whole([F17C, F21N, F26N, F26H, F26, NORYANG], [W5, ...N5], EAST17), 'yeongdong sangyong-ri hwaryeongjang mokpo boseong suncheon yeosu hadong mungyeong', 'no-gun-ri hwanggan sangju hamchang andong anui geochang jinju hoengcheon');
stage('07-29', whole([F17C, F29N, F26H, F29, NORYANG], [W5, ...N5], EAST17), 'anui geochang muju no-gun-ri hwanggan chirye hoengcheon hadong', 'jinju sanje-ri hapcheon gimcheon sangju hamchang andong');
stage('08-04', whole([F04N, NAKD, NAMR, F04S, W6], [W5, ...N5], [E0, E1, E2N]), 'jinju hapcheon gimcheon hamchang sangju andong chirye geochang goseong uiryeong', 'masan notch jindong uiseong gunwi nakdong-east-bank daegu waegwan yeongdeok pohang');
z.write();
