// The zones of korea-pusan-perimeter: the north as one outline of mainland Korea, and the land the south and its
// allies hold as one whole zone for each stage of the front, from 31 July to 15 September 1950. From the repo root:
//   node content/korea-pusan-perimeter/.plans/zones.mjs
// It writes shared/zones/<id>.geojson and .plan/ground.yaml.
//
// How the zones fit. south-korea has priority 0 and north-korea 1, so the build cuts the north along the southern edge:
// the front is drawn once, as the edge of the south, and the north runs under it. A zone overruns the sea and the coast
// cuts it.
//
// What the lines rest on. Three rivers are sourced and fetched from OpenStreetMap: the Nakdong (010.19: the troops on
// the east bank), the Nam (020.59) and the last reach of the Hyeongsan (030.26). The front in the mountains has no
// drawn line in any claim, only places, so each such line is an estimate and says which places it goes between.
// The sites of towns and peaks are those of OpenStreetMap, today's: Pil peak is the mountain Yeohang, three miles
// south-west of Haman, and Battle Mountain is the peak Misan, a mile north-west of it, as Appleman has them. The plans
// put both some 2 km farther west, so the lines there hold the two sites and the plans' points on the same side.
// Hills with a number alone have no site on the map of today: the points of the tests are set by Appleman's distances, those of
// Hill 99 and Hill 300 by the coordinates the Wikipedia articles give.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('korea-pusan-perimeter');
const end = l => l.points.at(-1), start = l => l.points[0];

// ---------------------------------------------------------------------------------------------------------------
// The rivers
const NK = z.feature('nakdong'), NM = z.feature('nam'), HS = z.feature('hyeongsan');
const river = (from, to) => z.src('010.19', NK, from, to);
const NAMMOUTH = [128.437, 35.392];     // where the Nam runs into the Nakdong
const NAM = z.src('020.59', NM, [128.350, 35.344], NAMMOUTH);                       // the 35th Infantry's line along the Nam
const N_BEND = river(NAMMOUTH, [128.420, 35.417]);                                  // to the south corner of the bend
const BEND = river([128.420, 35.417], [128.423, 35.487]);                           // round the bend west of Yeongsan
const N_JEOKPO = river([128.423, 35.487], [128.363, 35.530]);                       // to the crossing at Jeokpo
const N_HILL409 = river([128.363, 35.530], [128.397, 35.646]);                      // to below Hill 409
const LOOP409 = river([128.397, 35.646], [128.424, 35.697]);                        // round Hill 409
const N_HYEON = river([128.424, 35.697], [128.430, 35.722]);                        // before Hyeonpung
const N_DAEGU = river([128.430, 35.722], [128.394, 35.957]);                        // by Yongpo to below Waegwan
const N_WAEGWAN = river([128.394, 35.957], [128.396, 36.004]);                      // at Waegwan
const N_303 = river([128.396, 36.004], [128.389, 36.066]);                          // below Hill 303 and Hill 328
const HYEONG = z.src('030.26', HS, [129.2625, 35.984], [129.384, 36.029]);          // the northern troops at the river
const HYEONG_END = z.src('030.26', HS, [129.342, 36.003], [129.384, 36.029]);

// ---------------------------------------------------------------------------------------------------------------
// The sea
const SEA_WHY = 'the open sea: the coast cuts it';
const SEA = z.est(SEA_WHY + '. It runs between Geoje with its small islands and the peninsula of Tongyeong, since no claim has northern troops on Geoje (020.50)', [[129.56, 36.12], [129.75, 35.95], [129.70, 35.40], [129.20, 34.90], [128.80, 34.50], [128.50, 34.50], [128.43, 34.73], [128.462, 34.82], [128.470, 34.855], [128.4805, 34.885], [128.4805, 34.905], [128.515, 34.97], [128.525, 35.03], [128.495, 35.067]]);
const SEA_YD = z.est(SEA_WHY + ' south of Yeongdeok', [[129.50, 36.405], [129.55, 36.25], start(SEA)]);
const SEA_BAY = z.est('the bay of Yeongil off the mouth of the Hyeongsan river: the coast cuts it', [end(HYEONG), [129.42, 36.05], [129.50, 36.10], start(SEA)]);

// ---------------------------------------------------------------------------------------------------------------
// The south: from the coast west of Jindong-ri to the Nam
const JINDONG = z.est('from the coast west of Jindong-ri into the hills: the Americans held Jindong-ri (010.15) and both sides stood west of Masan (010.18, 010.80), and no claim gives the line', [end(SEA), [128.465, 35.080], [128.445, 35.100], [128.437, 35.120]]);
const SEOBUK_E = z.est('the near side of Seobuk mountain, the northern base north of Jindong-ri (010.16, 020.106): the edge stands a mile east of the peak, and no claim gives it', [end(JINDONG), [128.436, 35.145], [128.437, 35.172]]);
const HILL255 = z.est('the northern hold on Hill 255 east of Jindong-ri (010.68), joined to Seobuk mountain by the hills north of the village; the village itself southern; its outline is inferred', [end(JINDONG), [128.470, 35.132], [128.500, 35.125], [128.520, 35.135], [128.510, 35.155], [128.460, 35.162], end(SEOBUK_E)]);
const SEOBUK_N = z.est('round the north of Seobuk mountain and of the mining villages of Dundeok and Ogok on its western slope, the northern base (020.69), then west to the pass called the Notch: Haman and Chungam-ni inside (010.69). Appleman, chapter 20, has northern troops in these mines as early as the first week of August and never driven out; that they held them on 31 July is inferred, as for the mountain. No claim gives the line', [end(SEOBUK_E), [128.420, 35.184], [128.398, 35.187], [128.386, 35.188], [128.380, 35.205], [128.372, 35.216], [128.360, 35.218], [128.330, 35.213], [128.285, 35.213]]);
const NOTCH = z.est('just west of the Notch, three miles west of Chungam-ni, which the Americans held (010.11, 010.69), and on to the Nam below Uiryeong, where Appleman, chapter 15, has the line of early August meet the river; the line between is inferred', [end(SEOBUK_N), [128.270, 35.223], [128.266, 35.240], [128.280, 35.252], [128.306, 35.275], [128.312, 35.300], [128.3177, 35.3271]]);
const MUCHON = z.est('the northern road from the Notch to the high ground just short of Muchon-ri, which the 35th Infantry reached on 8 August (010.69), a narrow strip whose width is a guess, then from the Notch to the Nam as on 5 August', [end(SEOBUK_N), [128.276, 35.200], [128.273, 35.189], [128.260, 35.190], [128.258, 35.205], ...NOTCH.points.slice(2)]);

const SEOBUK_LOST = z.est('the highest peak of Seobuk mountain northern (020.106, 040.119) and Pil peak southern (020.105, 040.118): from the hills west of Jindong-ri east and north of the one and south of the other, to the head of the valley below Dundeok, by which the northern trail comes down to Bongam-ri (Appleman, chapter 16): the valley is northern; no claim gives the line', [end(JINDONG), [128.434, 35.145], [128.434, 35.168], [128.426, 35.179], [128.410, 35.183], [128.395, 35.181], [128.387, 35.183]]);
const SEOBUK_HELD = z.est('the peak of Seobuk mountain southern, and the high ground 1,000 yards south-west of it northern (020.105); no claim gives the line', [end(JINDONG), [128.428, 35.150], [128.4165, 35.1665], [128.395, 35.176], end(SEOBUK_LOST)]);
const BATTLE_HELD = z.est('west of the ridge west of Haman, Battle Mountain southern (020.70, 020.74), between its crest and the villages of Dundeok and Ogok at its western foot, the northern base (020.69), and north of them back to the west; how far down the west slope is a guess', [end(SEOBUK_LOST), [128.386, 35.188], [128.380, 35.205], [128.372, 35.216], [128.360, 35.218]]);
const BATTLE_LOST = z.est('Battle Mountain northern, with Pil peak to the south-east and the lower hill to the east of it southern (020.74, 040.116, 040.117); no claim gives the line', [end(SEOBUK_LOST), [128.389, 35.188], [128.396, 35.199], [128.399, 35.209], [128.388, 35.215], end(BATTLE_HELD)]);
const PIL_LOST = z.est('Seobuk mountain, Pil peak and Battle Mountain northern, the lower hill east of Battle Mountain southern (040.114, 040.117, 040.118); no claim gives the line', [end(JINDONG), [128.436, 35.145], [128.436, 35.172], [128.422, 35.196], [128.407, 35.204], [128.399, 35.209], [128.388, 35.215], end(BATTLE_HELD)]);
const HAMAN = z.est('the ridge west of Haman and the west foot of Sibidang mountain, two miles west of Komam-ri, to the Nam (020.59, 020.70, 030.54); no claim gives the line between', [end(BATTLE_HELD), [128.353, 35.250], [128.345, 35.285], [128.342, 35.320], start(NAM)]);

// ---------------------------------------------------------------------------------------------------------------
// The bend of the Nakdong and the ground north of it
const BEND_LOST = z.est('east of the ridge of Obong-ri and of the greater part of Cloverleaf Hill, both northern (010.37, 010.38), the villages at their eastern foot southern; no claim gives the line', [end(N_BEND), [128.446, 35.426], [128.450, 35.442], [128.449, 35.465], [128.436, 35.482], start(N_JEOKPO)]);
const BEND_17 = z.est('Cloverleaf Hill and the northern knobs of the ridge of Obong-ri, Hills 102 and 109, southern, the rest of the ridge northern (010.52); no claim gives the line', [end(N_BEND), [128.446, 35.426], [128.449, 35.437], [128.443, 35.446], [128.432, 35.449], [128.426, 35.468], start(N_JEOKPO)]);
const STRIP_18 = z.est('the last northern strip by the river at Hill 311, of which the Marines had most by the evening of 18 August (010.55); its width is a guess', [[128.400, 35.421], [128.397, 35.440], [128.395, 35.463]]);
const BEND_18A = river(end(N_BEND), start(STRIP_18)), BEND_18B = river(end(STRIP_18), start(N_JEOKPO));
const BEND_2S = z.est('from the bend to the hills half a mile west of Yeongsan, Namji-ri southern (030.48, 030.94); no claim gives the line between', [end(N_BEND), [128.460, 35.413], [128.498, 35.430], [128.514, 35.447], [128.515, 35.475]]);
const BEND_3S = z.est('about two miles west of Yeongsan, where the Marines dug in, with the 9th Infantry beside them to the north (030.97); Namji-ri southern', [end(N_BEND), [128.460, 35.413], [128.483, 35.430], [128.488, 35.455], end(BEND_2S)]);
const HOLE = z.est('the north side of the hole of six miles in the 2nd Division, with the road from Yeongsan to Changnyeong and the town in it (030.71, 030.72, 030.74), and the posts of the 23rd Infantry at Boncho-ri and by lake Upo outside it (030.73, 030.76); its outline is inferred', [end(BEND_2S), [128.518, 35.515], [128.512, 35.542], [128.492, 35.546], [128.476, 35.535], [128.464, 35.511], [128.410, 35.522], end(N_JEOKPO)]);
const FOOT = z.est('the foot of the ridge of Obong-ri and of Cloverleaf Hill, both northern (030.101, 030.102), then west of the ring of the 23rd Infantry at Boncho-ri (030.76) to the river; the line between is inferred', [end(N_BEND), [128.450, 35.422], [128.454, 35.442], [128.452, 35.468], [128.440, 35.490], [128.432, 35.510], [128.405, 35.526], end(N_JEOKPO)]);

// Hill 409 and Hyeonpung
const HILL409 = z.est('the northern foothold on Hill 409 in the fold of the river, Hyeonpung to the east of it southern (010.61); its edge is a guess', [end(N_HILL409), [128.416, 35.662], [128.424, 35.680], start(N_HYEON)]);
const HYEONPUNG = z.est('the town of Hyeonpung given up in the night of 2 September, and northern or no man\'s land for two weeks (030.80); how far round the town is a guess', [end(N_HILL409), [128.440, 35.660], [128.468, 35.688], [128.462, 35.714], start(N_DAEGU)]);

// ---------------------------------------------------------------------------------------------------------------
// The strip of the far bank on 31 July, and the northern line of early August
const FARBANK = z.est('a strip of the far bank of the Nakdong, still held until nightfall of 3 August, when all but a rear guard were over the river at Waegwan (010.22, 010.19); its width, some three miles, is a guess', [end(NOTCH), [128.300, 35.350], [128.290, 35.390], [128.320, 35.440], [128.318, 35.520], [128.300, 35.610], [128.300, 35.700], [128.330, 35.790], [128.345, 35.900], [128.340, 35.980], [128.335, 36.060], [128.340, 36.110], [128.376, 36.138]]);
const pts = (a, b, f = NK) => { const l = z.turf.lineString(f.list[0].geometry.coordinates); return z.turf.simplify(z.turf.lineSlice(z.turf.point(a), z.turf.point(b), l), { tolerance: 0.002 }).geometry.coordinates; };
const orient = (p, from) => z.turf.distance(p[0], from) < z.turf.distance(p.at(-1), from) ? p : p.slice().reverse();
const NAM_UP = z.est('the Nam from below Uiryeong down to the line of the 35th Infantry: Appleman, chapter 15, has the line of early August reach the river below Uiryeong, and chapter 20 gives the position at the Notch a 15-mile stretch of the Nam to its mouth, about 24 km, by which its upper end is set. No claim names this reach', [end(NOTCH), ...orient(pts(end(NOTCH), start(NAM), NM), end(NOTCH)).slice(1, -1), start(NAM)]);
const UPPER_WHY = 'the Nakdong above Waegwan, on the left of the southern 1st Division: Appleman, chapter 15, has the southern 1st and 6th Divisions carry the line of 4 August (010.24) north along the river for 20 air miles from Waegwan; how far each stage follows it is inferred';
const UPPER1 = z.est(UPPER_WHY, orient(pts(end(N_303), end(FARBANK)), end(N_303)));
const UPPER2 = z.est(UPPER_WHY, orient(pts(end(FARBANK), [128.300, 36.309]), end(FARBANK)));
const MOUNTAINS = z.est('the irregular curve through the mountains to Yeongdeok (010.24): the claim gives its two ends and the order of the divisions. Appleman, chapter 15, has it leave the river north-east for about ten miles toward Uiseong, go through Uiseong and turn east there toward Yeongdeok, with the headquarters of the southern I Corps in the town: it is drawn just north of Uiseong, and the line between the three places is inferred', [end(UPPER2), [128.460, 36.345], [128.600, 36.355], [128.700, 36.364], [128.760, 36.375], [128.900, 36.385], [129.100, 36.397], [129.300, 36.408]]);
const YD_SOUTH = z.est('just south of the town of Yeongdeok (010.112)', [end(MOUNTAINS), [129.365, 36.4075], [129.430, 36.4075], start(SEA_YD)]);
const YD_181 = z.est('at Hill 181, below the southern edge of Yeongdeok, where the 3rd Division was driven on 5 August (010.112); the site of the hill is inferred', [end(MOUNTAINS), [129.365, 36.397], [129.430, 36.397], start(SEA_YD)]);

// ---------------------------------------------------------------------------------------------------------------
// North of Daegu, from the river to the heights east of the road above Dabu-dong
const HW = 'Hill 328, Suam mountain, Yuhak mountain and the road by Dabu-dong are the places the claims give (020.2, 020.3, 040.2), and no claim gives the line between them';
const SUAM_HELD_YUHAK_LOST = z.est('Hill 328 and Suam mountain southern, Yuhak mountain northern. ' + HW, [end(N_303), [128.420, 36.070], [128.455, 36.070], [128.472, 36.058], [128.482, 36.053], [128.500, 36.0575], [128.518, 36.060]]);
const BOTH_LOST = z.est('Suam mountain lost again on 19 August (020.19) and Yuhak mountain northern, Hill 328 southern. ' + HW, [end(N_303), [128.420, 36.068], [128.428, 36.055], [128.430, 36.038], [128.470, 36.036], [128.482, 36.050], [128.500, 36.0575], end(SUAM_HELD_YUHAK_LOST)]);
const WEST_ROAD = z.est('the west side of the valley road above Dabu-dong, below Yuhak mountain, which was northern (020.10); no claim gives the line', [end(SUAM_HELD_YUHAK_LOST), [128.527, 36.068], [128.530, 36.0775]]);
const SUAM_LOST_YUHAK_HELD = z.est('Yuhak mountain retaken in the night of 22 August (020.23), Suam mountain northern, Hill 328 southern. ' + HW, [end(N_303), [128.420, 36.068], [128.428, 36.055], [128.430, 36.038], [128.468, 36.036], [128.474, 36.070], [128.495, 36.080], end(WEST_ROAD)]);
const BOTH_HELD = z.est('Hill 328, Suam mountain and Yuhak mountain southern, the whole line of 28 August (020.25, 040.3). ' + HW, [end(N_303), [128.420, 36.071], [128.455, 36.073], [128.495, 36.081], end(WEST_ROAD)]);
const ABOVE_DABU = z.est('across the road just above Dabu-dong, to which the northern 13th Division broke through on 17 August (020.10)', [end(SUAM_HELD_YUHAK_LOST), [128.540, 36.0605], [128.555, 36.062]]);
const SOI_RI = z.est('across the road just north of Soi-ri, about two miles above Dabu-dong, where the 27th Infantry dug in (020.82, 020.83), short of the fork at Cheonpyeong', [end(WEST_ROAD), [128.550, 36.0775], end(ABOVE_DABU)]);
const SINJUMAK = z.est('up the road by the fork at Cheonpyeong to just north of Sinjumak, which the southern 11th Regiment (020.3) and later its division (020.107) held, and back down the east side; the width is a guess', [end(WEST_ROAD), [128.520, 36.095], [128.516, 36.113], [128.535, 36.116], [128.558, 36.103], [128.556, 36.080], end(ABOVE_DABU)]);
const DABU_LOST = z.est('Hill 303, Hill 328, Suam mountain, Hill 448, Dabu-dong and Gasan northern (040.29, 040.30, 040.10), Waegwan, Hill 464 and Hill 570 southern; no claim gives the line', [end(N_WAEGWAN), [128.425, 36.004], [128.450, 36.032], [128.500, 36.034], [128.530, 36.033], [128.550, 36.024], [128.580, 36.020], [128.605, 36.018], [128.620, 36.035]]);
const WAEGWAN_LOST = z.est('below Waegwan and Hill 464 to the roadblock three miles below Dabu-dong (040.11, 040.17, 040.42); how far below Waegwan the 5th Cavalry stood is not given', [end(N_DAEGU), [128.430, 35.970], [128.480, 35.995], [128.545, 36.000]]);
const HILL570 = z.est('south of Hill 570, two miles south-west of the walls of Gasan and over the road (040.42)', [end(WAEGWAN_LOST), [128.570, 36.000], [128.600, 36.012], end(DABU_LOST)]);
const HILL314 = z.est('the crest of Hill 314, two miles south-east of Hill 570, northern, its lower southern slopes and Hill 660 to the east southern (040.83, 040.96); no claim gives the line', [end(WAEGWAN_LOST), [128.565, 35.988], [128.584, 35.978], [128.594, 35.982], [128.596, 36.000], [128.605, 36.012], end(DABU_LOST)]);
const HILL755 = z.est('Hill 314, a part of Hill 570 and Hill 755 at the edge of the walls of Gasan southern, the walls and the summit northern (040.46, 040.94, 040.95); no claim gives the line', [end(WAEGWAN_LOST), [128.553, 36.010], [128.568, 36.014], [128.580, 36.026], [128.600, 36.031], end(DABU_LOST)]);

// ---------------------------------------------------------------------------------------------------------------
// The mountains from the road to west of Gigye
const GUNWI = z.est('from the heights east of the road by the hills south of Gunwi and the north side of Bohyeon mountain, the line the southern army was ordered to (020.1), to west of Gigye; Gunwi left out by inference', [end(ABOVE_DABU), [128.600, 36.100], [128.660, 36.160], [128.800, 36.190], [128.970, 36.187], [129.050, 36.150], [129.100, 36.100], [129.150, 36.050]]);
const PALGONG = z.est('from the walls of Gasan by the north side of Palgong mountain, which the southern 1st Division held (040.45), to north-west of Sinnyeong; no claim gives the line', [end(DABU_LOST), [128.645, 36.070], [128.750, 36.100]]);
const BOHYEON_LOST = z.est('Bohyeon mountain given up on 3 September, Jacheon and Giryong mountain, to which the 8th Division withdrew, southern (040.57); the line between is inferred', [end(PALGONG), [128.850, 36.125], [128.920, 36.138], [129.010, 36.142], [129.060, 36.110], end(GUNWI)]);
const SINNYEONG = z.est('north of Sinnyeong, which the southern 6th Division held (040.53); no claim gives the line', [end(PALGONG), [128.830, 36.070]]);
const YC7 = z.est('the town of Yeongcheon southern on 7 September, by Appleman (040.64), the hills south and south-east of it northern (040.63), joined to the front by the line that broke up to the north on 5 September (040.59); how far they reached is a guess', [end(SINNYEONG), [128.880, 36.020], [128.905, 35.996], [128.945, 35.987], [128.955, 35.972], [128.945, 35.9645], [128.925, 35.9635], [128.915, 35.950], [128.930, 35.935], [128.985, 35.918], [129.005, 35.935], [129.000, 35.970], [129.050, 36.010]]);
const YC9 = z.est('the town of Yeongcheon southern, the station and the ground along the Gyeongju road by Impo to Ahwa northern (040.65, 040.66, 040.67); its width is inferred', [end(SINNYEONG), [128.880, 36.020], [128.905, 35.996], [128.945, 35.987], [128.955, 35.972], [128.945, 35.9645], [128.925, 35.9635], [128.915, 35.950], [128.930, 35.935], [128.995, 35.907], [129.045, 35.877], [129.070, 35.882], [129.068, 35.903], [129.025, 35.940], [129.005, 35.970], end(YC7)]);
const YC11 = z.est('a few miles north of Yeongcheon, between the road cleared on 10 September and eight miles north of the town on 12 September (040.73, 040.74)', [end(SINNYEONG), [128.900, 36.035], [128.970, 36.030], end(YC7)]);
const YC15 = z.est('eight miles north of Yeongcheon (040.74), Giryong mountain northern by inference', [end(SINNYEONG), [128.870, 36.087], [128.940, 36.090], [128.985, 36.080], end(YC7)]);
const ANGANG_W = z.est('the mountains between Yeongcheon and Angang; no claim gives a place there', [end(YC7), [129.120, 35.990], [129.185, 35.965]]);

// ---------------------------------------------------------------------------------------------------------------
// Gigye, Angang, Pohang
const POHANG_LOST = z.est('south of Gigye (010.94, 010.104) and of Pohang (010.98), both northern, Angang and Yeonil airfield southern (010.99, 010.103): along the last reach of the Hyeongsan river, by inference from the front of September', [end(GUNWI), [129.220, 36.035], [129.300, 36.020], ...HYEONG_END.points]);
const POHANG_HELD = z.est('just north of Gigye, retaken on 18 August (010.104), and a mile and a half north of Pohang (010.106); no claim gives the line between', [end(GUNWI), [129.170, 36.090], [129.220, 36.095], [129.300, 36.075], [129.400, 36.063], [129.460, 36.075], start(SEA)]);
const TWO_MILES = z.est('two miles north of Gigye and five and a half miles north of Pohang (010.107); no claim gives the line between', [end(GUNWI), [129.165, 36.100], [129.210, 36.108], [129.300, 36.115], [129.460, 36.120], start(SEA)]);
const GIGYE_27 = z.est('the hills on the south side of the Gigye valley, three miles behind the town (030.13), then to the front of 20 August on the coast north of Pohang (010.107), by inference', [end(GUNWI), [129.220, 36.035], [129.280, 36.050], [129.330, 36.100], [129.460, 36.120], start(SEA)]);
const HILL99 = z.est('the hills south of the Gigye valley (030.17, 030.21) to before Hill 99 north of Pohang, northern and in front of the southern 23rd Regiment (030.20); the hill is set by Heunghae, at the site the Wikipedia articles give, and the line between and on to the coast is inferred', [end(GUNWI), [129.220, 36.035], [129.280, 36.050], [129.325, 36.085], [129.353, 36.096], [129.400, 36.100], [129.460, 36.110], start(SEA)]);
const VALLEY_ROAD = z.est('down to the valley road three miles east of Angang (030.21), then to north of Pohang; the line between is inferred', [end(GUNWI), [129.210, 36.020], [129.268, 35.998], [129.285, 35.997], [129.320, 36.030], [129.350, 36.065], [129.400, 36.063], [129.460, 36.075], start(SEA)]);
const ANGANG_7 = z.est('Angang and its road to three miles from Gyeongju northern (030.22, 030.23), Hill 300 between the two towns southern (030.29): the hill is set at the site the Wikipedia article gives, where the map of today has a peak of 305 m, west of the road, so the north has a narrow strip along the road and the river below it; no claim gives the line or the width', [end(ANGANG_W), [129.205, 35.950], [129.223, 35.945], [129.227, 35.925], [129.227, 35.899], [129.241, 35.898], [129.243, 35.940], [129.238, 35.955], [129.245, 35.976], start(HYEONG)]);
const ANGANG_9 = z.est('Hill 300 lost in the night of 8 September (030.29), and Hills 482 and 510 south-west of Yeonil airfield northern (030.32); no claim gives the line', [end(ANGANG_W), [129.195, 35.893], [129.255, 35.900], [129.275, 35.930], [129.320, 35.910], [129.365, 35.915], [129.372, 35.935], [129.358, 35.965], start(HYEONG_END)]);
const ANGANG_11 = z.est('Hill 300 won back on 11 September (030.29), Hills 482 and 510 still northern (030.34); no claim gives the line', [end(ANGANG_W), [129.205, 35.945], [129.255, 35.960], [129.285, 35.945], [129.320, 35.910], [129.365, 35.915], [129.372, 35.935], [129.358, 35.965], start(HYEONG_END)]);
const ANGANG_15 = z.est('the southern edge of Angang, which the Capital Division reached on 15 September (030.36), then to the river', [end(ANGANG_W), [129.225, 35.983], [129.245, 35.982], start(HYEONG)]);

// ---------------------------------------------------------------------------------------------------------------
// The land that lies apart
const NECK = z.est('the neck of land just north of the pass of Wonmun, which closes the road into Tongyeong (020.50)', [[128.395, 34.858], [128.418, 34.874], [128.432, 34.893], [128.437, 34.900]]);
const T_SEA_E = z.est(SEA_WHY + ' between the peninsula of Tongyeong and Geoje', [end(NECK), [128.462, 34.915], [128.4805, 34.905], [128.4805, 34.885], [128.470, 34.855]]);
const T_SEA_S = z.est(SEA_WHY + ' round the south of Tongyeong and the island of Mireuk', [end(T_SEA_E), [128.462, 34.820], [128.430, 34.730], [128.300, 34.740], [128.310, 34.825], [128.365, 34.842], start(NECK)]);
const T_TOWN = z.est('round the north of the town of Tongyeong, still northern on 18 August, Maeil hill above it southern (020.49, 020.51); no claim gives the line', [end(T_SEA_E), [128.450, 34.850], [128.430, 34.8525], [128.410, 34.8510], [128.375, 34.8475], start(NECK)]);
const TONGYEONG = z.region(NECK, T_SEA_E, T_SEA_S);
const TONGYEONG_18 = z.region(NECK, T_SEA_E, T_TOWN);
const JEJU = z.region(z.est('the open sea round Jeju: the coast cuts it. No claim has northern troops there', [[126.00, 33.35], [126.25, 33.00], [126.70, 33.10], [127.10, 33.45], [126.90, 33.65], [126.40, 33.62], [126.00, 33.35]]));
const ULLEUNG = z.region(z.est('the open sea round Ulleungdo: the coast cuts it. No claim has northern troops there', [[130.70, 37.50], [130.85, 37.38], [131.00, 37.50], [130.85, 37.62], [130.70, 37.50]]));
const CHEONGHA = z.region(z.est('the pocket of the southern 3rd Division at Cheongha, ten miles north of Pohang (010.96, 010.100); its depth is a guess', [[129.460, 36.165], [129.340, 36.165], [129.310, 36.200], [129.335, 36.235], [129.460, 36.235]]),
  z.est(SEA_WHY + ' off Cheongha', [[129.460, 36.235], [129.460, 36.165]]));
const INCHON = z.region(z.est('Wolmido and the shore of Inchon on the evening of 15 September (040.98, 040.99); the size of the beachhead is inferred', [[126.580, 37.490], [126.580, 37.455], [126.625, 37.450], [126.640, 37.462], [126.635, 37.483], [126.610, 37.492], [126.580, 37.490]]));
const ISLES = [JEJU, ULLEUNG];

// ---------------------------------------------------------------------------------------------------------------
// The north: all of mainland Korea
const NORTH = z.region(
  z.est('the sea west and south of mainland Korea with the small islands off it, Jeju, Baengnyeong and Ulleungdo left out: the coast cuts it. That the rest of Korea behind the front was northern is inferred, since the northern divisions stood all along it (010.24, 010.80, 030.9)', [[124.00, 39.70], [124.90, 39.20], [124.70, 38.60], [124.45, 38.20], [124.50, 38.06], [124.95, 38.02], [125.15, 37.62], [125.80, 37.40], [125.70, 36.60], [125.90, 35.80], [125.50, 34.50], [125.90, 34.00], [127.00, 33.95], [128.80, 34.50], [129.20, 34.90], [129.70, 35.40]]),
  z.est('the sea east of Korea: the coast cuts it', [[129.70, 35.40], [129.90, 36.20], [129.80, 37.20], [128.80, 38.50], [128.00, 39.20], [128.20, 39.70], [130.00, 40.70], [130.10, 41.60], [130.90, 42.10]]),
  z.est('beyond the Yalu and the Tumen, the border with China and Russia: the clip to Korea cuts it', [[130.90, 42.10], [130.60, 43.20], [128.00, 42.60], [126.50, 42.00], [124.00, 40.50], [124.00, 39.70]]));

// ---------------------------------------------------------------------------------------------------------------
// The zones, with the places the design puts inside and outside each
const P = {
  busan: [129.075, 35.18], gyeongsan: [128.74, 35.82], daegu: [128.597, 35.876], masan: [128.568, 35.197], changwon: [128.65, 35.24], miryang: [128.75, 35.49],
  yeongsan: [128.523, 35.447], changnyeong: [128.496, 35.530], hyeonpung: [128.4475, 35.6975], yongpo: [128.400, 35.760], waegwan: [128.4005, 35.992],
  yeongcheon: [128.939, 35.973], gyeongju: [129.225, 35.856], angang: [129.228, 35.991], gigye: [129.210, 36.072], pohang: [129.367, 36.035], jindongRi: [128.491, 35.1145],
  komamRi: [128.402, 35.272], chungamRi: [128.3396, 35.2670], samnangjin: [128.8368, 35.4260], notch: [128.276, 35.230], muchonRi: [128.267, 35.181], jinju: [128.09, 35.19], haman: [128.425, 35.235], namji: [128.4736, 35.390], chirwon: [128.522, 35.296],
  sibidang: [128.366, 35.280], tongyeong: [128.422, 34.843], wonmun: [128.4164, 34.8685], jangpyeong: [128.4647, 34.880], geoje: [128.62, 34.88], jeju: [126.55, 33.40], ulleungdo: [130.87, 37.50],
  seobuk: [128.4196, 35.1693], seobukSouthWest: [128.4125, 35.1625], hill255: [128.500, 35.135], pil: [128.4064, 35.196], battle: [128.3893, 35.2069], dundeok: [128.3685, 35.2035], ogok: [128.3714, 35.2083], lowerHill: [128.405, 35.210],
  yeongdeok: [129.3655, 36.415], hill181: [129.366, 36.402], obong: [128.441, 35.438], cloverleaf: [128.438, 35.460], hill109: [128.440, 35.4495], hill311: [128.386, 35.445], bend: [128.41, 35.45],
  westOfYeongsan: [128.495, 35.447], boncho: [128.4506, 35.5215], northOfUpo: [128.415, 35.565], hill409: [128.400, 35.675], hill268: [128.425, 35.955], hill303: [128.4117, 36.0125],
  hill328: [128.413, 36.047], suam: [128.445, 36.055], yuhak: [128.5041, 36.0658], hill464: [128.475, 36.020], hill448: [128.505, 36.072], dabuDong: [128.523, 36.045], soiRi: [128.538, 36.070],
  cheonpyeong: [128.5355, 36.093], sinjumak: [128.526, 36.1005], gasan: [128.583, 36.038], hill755: [128.597, 36.026], hill570: [128.565, 36.008], hill570part: [128.563, 36.006], hill314: [128.583, 35.985], hill314south: [128.583, 35.972], hill660: [128.6036, 35.989],
  palgong: [128.695, 36.016], sinnyeong: [128.785, 36.045], gunwi: [128.573, 36.243], bohyeon: [128.977, 36.165], giryong: [129.012, 36.1206], jacheon: [128.9175, 36.117], station: [128.9389, 35.959], southHills: [128.950, 35.945],
  impo: [129.0105, 35.922], ahwa: [129.051, 35.891], airfield: [129.4206, 35.988], guryongpo: [129.555, 35.99], cheongha: [129.341, 36.201], heunghae: [129.343, 36.108], hill99: [129.353, 36.107], uiseong: [128.7016, 36.3439],
  hill300: [129.216, 35.925], angangRoad: [129.2366, 35.910], valleyRoad: [129.278, 36.002], hill482: [129.3503, 35.9287], hill510: [129.325, 35.918], wolmido: [126.603, 37.473], inchonShore: [126.618, 37.474],
};
const pick = names => Object.fromEntries(names.trim().split(/\s+/).map(n => { if (!P[n]) throw new Error(`no place ${n}`); return [n, P[n]]; }));
const CLIP = ['North Korea', 'South Korea'];
const CORE = 'busan samnangjin gyeongsan daegu masan changwon jindongRi komamRi haman namji miryang yeongsan yongpo sibidang yeongcheon gyeongju airfield guryongpo sinnyeong palgong chirwon geoje jeju ulleungdo ';
const WHOLE = 'tongyeong wonmun jangpyeong ';
const south = (day, lines, apart, inside, outside) =>
  z.zone(`south-korea-1950-${day}`, { family: 'south-korea', name: 'South Korea and its allies', clip: CLIP }, z.union(z.region(...lines), ...apart, ...ISLES), { inside: pick(CORE + inside), outside: pick('jinju yeongdeok dundeok ogok ' + (day < '08-10' ? '' : 'gunwi ') + outside) });

z.zone('north-korea-1950', { family: 'north-korea', name: 'North Korea', clip: CLIP }, NORTH, {
  inside: { ...pick('jinju yeongdeok gunwi seobuk dundeok ogok gigye'), pyongyang: [125.75, 39.03], seoul: [126.98, 37.57], wonsan: [127.44, 39.16], mokpo: [126.39, 34.80] }, outside: pick('jeju ulleungdo') });

const EARLY_E = [SEA_YD, SEA];
south('07-31', [JINDONG, SEOBUK_E, SEOBUK_N, NOTCH, FARBANK, UPPER2, MOUNTAINS, YD_SOUTH, ...EARLY_E], [TONGYEONG],
  WHOLE + 'uiseong chungamRi notch hill181 bend changnyeong hyeonpung waegwan hill303 dabuDong bohyeon angang gigye pohang', 'seobuk muchonRi');
const RIVER = [N_JEOKPO, N_HILL409, LOOP409, N_HYEON, N_DAEGU, N_WAEGWAN, N_303];
south('08-05', [JINDONG, SEOBUK_E, SEOBUK_N, NOTCH, NAM_UP, NAM, N_BEND, BEND, ...RIVER, UPPER1, UPPER2, MOUNTAINS, YD_181, ...EARLY_E], [TONGYEONG],
  WHOLE + 'uiseong chungamRi notch bend obong cloverleaf changnyeong hill409 hyeonpung waegwan hill303 dabuDong bohyeon angang gigye pohang', 'seobuk muchonRi hill181');
south('08-08', [JINDONG, HILL255, SEOBUK_N, MUCHON, NAM_UP, NAM, N_BEND, BEND_LOST, ...RIVER, UPPER1, UPPER2, MOUNTAINS, YD_SOUTH, ...EARLY_E], [TONGYEONG],
  WHOLE + 'uiseong chungamRi notch hill181 changnyeong hill409 hyeonpung waegwan hill303 dabuDong bohyeon angang gigye pohang', 'seobuk hill255 muchonRi bend obong cloverleaf');

const RIVER409 = [N_JEOKPO, N_HILL409, HILL409, N_HYEON, N_DAEGU, N_WAEGWAN, N_303];
const SOUTH_LOST = [JINDONG, SEOBUK_LOST, BATTLE_HELD, HAMAN, NAM, N_BEND];
const SOUTH_CREST = [JINDONG, SEOBUK_LOST, BATTLE_LOST, HAMAN, NAM, N_BEND];
const SOUTH_HELD = [JINDONG, SEOBUK_HELD, BATTLE_HELD, HAMAN, NAM, N_BEND];
south('08-14', [...SOUTH_LOST, BEND_LOST, ...RIVER409, SUAM_HELD_YUHAK_LOST, WEST_ROAD, SINJUMAK, GUNWI, POHANG_LOST, SEA_BAY, SEA], [TONGYEONG, CHEONGHA],
  WHOLE + 'battle pil changnyeong hyeonpung hill268 waegwan hill303 hill328 suam dabuDong cheonpyeong sinjumak gasan bohyeon angang cheongha', 'seobuk bend obong cloverleaf hill409 yuhak gigye heunghae pohang notch');
south('08-17', [...SOUTH_LOST, BEND_17, ...RIVER409, SUAM_HELD_YUHAK_LOST, ABOVE_DABU, GUNWI, POHANG_LOST, SEA_BAY, SEA], [],
  'battle pil cloverleaf hill109 changnyeong hyeonpung hill268 waegwan hill303 hill328 suam dabuDong gasan bohyeon angang', 'tongyeong wonmun jangpyeong cheongha sinjumak cheonpyeong seobuk bend obong hill409 yuhak gigye pohang');
south('08-18', [...SOUTH_LOST, BEND_18A, STRIP_18, BEND_18B, ...RIVER409, SUAM_HELD_YUHAK_LOST, WEST_ROAD, SOI_RI, GUNWI, POHANG_HELD, SEA], [TONGYEONG_18],
  'wonmun jangpyeong battle pil bend obong cloverleaf changnyeong hyeonpung waegwan hill303 hill328 suam dabuDong soiRi gasan bohyeon angang gigye pohang', 'tongyeong hill311 cheonpyeong sinjumak seobuk hill409 yuhak');
south('08-21', [...SOUTH_CREST, BEND, ...RIVER409, BOTH_LOST, WEST_ROAD, SOI_RI, GUNWI, TWO_MILES, SEA], [TONGYEONG],
  WHOLE + 'pil bend hill311 obong cloverleaf changnyeong hyeonpung waegwan hill303 hill328 dabuDong soiRi gasan bohyeon angang gigye pohang', 'battle suam yuhak hill409 seobuk cheonpyeong sinjumak');
south('08-23', [...SOUTH_HELD, BEND, ...RIVER409, SUAM_LOST_YUHAK_HELD, SOI_RI, GUNWI, TWO_MILES, SEA], [TONGYEONG],
  WHOLE + 'battle pil seobuk yuhak bend obong cloverleaf changnyeong hyeonpung waegwan hill303 hill328 dabuDong soiRi gasan bohyeon angang gigye pohang', 'seobukSouthWest suam hill409 sinjumak cheonpyeong');
south('08-27', [...SOUTH_HELD, BEND, ...RIVER409, SUAM_LOST_YUHAK_HELD, SINJUMAK, GUNWI, GIGYE_27, SEA], [TONGYEONG],
  WHOLE + 'battle pil seobuk yuhak cheonpyeong sinjumak bend obong cloverleaf changnyeong hyeonpung waegwan hill303 hill328 dabuDong gasan bohyeon angang pohang', 'seobukSouthWest suam hill409 gigye');
south('08-31', [...SOUTH_HELD, BEND, ...RIVER409, BOTH_HELD, SINJUMAK, GUNWI, HILL99, SEA], [TONGYEONG],
  WHOLE + 'battle pil seobuk yuhak suam cheonpyeong sinjumak bend obong cloverleaf changnyeong northOfUpo hyeonpung waegwan hill303 hill328 dabuDong gasan bohyeon angang pohang', 'hill409 gigye hill99');
south('09-02', [...SOUTH_LOST, BEND_2S, HOLE, ...RIVER409.slice(1), SUAM_LOST_YUHAK_HELD, SINJUMAK, GUNWI, HILL99, SEA], [TONGYEONG],
  WHOLE + 'battle pil yuhak cheonpyeong sinjumak boncho northOfUpo hyeonpung waegwan hill303 hill328 dabuDong gasan bohyeon angang pohang', 'seobuk bend obong cloverleaf westOfYeongsan changnyeong suam hill409 gigye hill99');
south('09-03', [...SOUTH_LOST, BEND_3S, HOLE, N_HILL409, HYEONPUNG, N_DAEGU, N_WAEGWAN, DABU_LOST, PALGONG, BOHYEON_LOST, VALLEY_ROAD, SEA], [TONGYEONG],
  WHOLE + 'battle pil westOfYeongsan boncho northOfUpo waegwan hill464 hill570 angang pohang jacheon giryong', 'seobuk bend obong cloverleaf changnyeong hyeonpung hill409 hill303 hill328 suam yuhak hill448 sinjumak cheonpyeong dabuDong gasan bohyeon valleyRoad gigye');
const SEPT_W = [FOOT, N_HILL409, HYEONPUNG, N_DAEGU, WAEGWAN_LOST];
const DABU = 'waegwan hill464 hill303 hill328 suam yuhak hill448 sinjumak cheonpyeong dabuDong gasan ';
south('09-07', [...SOUTH_CREST, ...SEPT_W, HILL570, PALGONG, SINNYEONG, YC7, ANGANG_W, ANGANG_7, HYEONG, SEA_BAY, SEA], [TONGYEONG],
  WHOLE + 'pil lowerHill westOfYeongsan changnyeong boncho hill314 hill660 hill300', DABU + 'seobuk battle bend obong cloverleaf hyeonpung hill570 bohyeon giryong jacheon southHills angang angangRoad gigye pohang');
south('09-09', [...SOUTH_CREST, ...SEPT_W, HILL570, PALGONG, SINNYEONG, YC9, ANGANG_W, ANGANG_9, HYEONG_END, SEA_BAY, SEA], [TONGYEONG],
  WHOLE + 'pil lowerHill westOfYeongsan changnyeong boncho hill314 hill660', DABU + 'seobuk battle bend obong cloverleaf hyeonpung hill570 bohyeon giryong jacheon station impo ahwa hill300 hill482 hill510 angang gigye pohang');
south('09-11', [...SOUTH_CREST, ...SEPT_W, HILL314, PALGONG, SINNYEONG, YC11, ANGANG_W, ANGANG_11, HYEONG_END, SEA_BAY, SEA], [TONGYEONG],
  WHOLE + 'pil lowerHill westOfYeongsan changnyeong boncho hill314south hill660 station southHills impo ahwa hill300', DABU + 'seobuk battle bend obong cloverleaf hyeonpung hill570 hill314 bohyeon giryong jacheon hill482 hill510 angang gigye pohang');
south('09-15', [JINDONG, PIL_LOST, HAMAN, NAM, N_BEND, ...SEPT_W, HILL755, PALGONG, SINNYEONG, YC15, ANGANG_W, ANGANG_15, HYEONG, SEA_BAY, SEA], [TONGYEONG, INCHON],
  WHOLE + 'lowerHill westOfYeongsan changnyeong boncho hill314 hill660 hill570part hill755 station impo ahwa hill300 hill482 hill510 wolmido inchonShore', DABU + 'seobuk pil battle bend obong cloverleaf hyeonpung bohyeon giryong angang gigye pohang');

z.write();
