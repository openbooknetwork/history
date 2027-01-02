// The zones of korea-war-of-movement-1951: the land of the northern side as one outline, and the land the south and its
// allies hold as one whole zone for each stage of the front, from 13 December 1950 to 23 June 1951. From the repo root:
//   node content/korea-war-of-movement-1951/.plans/zones.mjs
// It writes shared/zones/<id>.geojson and .plan/ground.yaml.
//
// How the zones fit. south-korea has priority 0 and north-korea 1, so the build cuts the north along the southern edge:
// the front is drawn once, as the edge of the south, and the north runs a little way under it. A zone overruns the sea
// and the coast cuts it. A stage is a ring: the front from west to east, the sea off the east, south and west coasts.
//
// What the lines rest on. The rivers and the Hwacheon reservoir are fetched from OpenStreetMap, as they run today. A
// reach is sourced where a claim of the time puts the troops on it: the lower Han and the Imjin (010.8, 010.120, 030.72,
// 030.74, 030.119, 050.120), the Han at Seoul in February (020.28), the Jinwi (020.19), the south shore of the reservoir (030.72), the Soyang
// (050.7), and the Bukhan at the Cheongpyeong reservoir from 16 to 18 May (050.55). The 38th parallel is sourced for 31 December
// (010.8). A reach held again in a later month is a line of its own over the same points. Every other line is an estimate that says which places it goes between. The reservoir on the Soyang is
// younger than the war, and its river is drawn in the old bed.
// The sites of towns and peaks are those of OpenStreetMap, today's, and for Yultong, Hill 235, Hyeon-ri, Jaun-ri, Hangye
// and Pungam-ri those the Wikipedia articles give. Hills 194, 247, 800 and 902 and Horseshoe Ridge have no sure site.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('korea-war-of-movement-1951');
const { est, src } = z;
const end = l => l.points.at(-1), start = l => l.points[0];
const HAN = z.feature('hangang'), IMJIN = z.feature('imjin'), NAMHAN = z.feature('namhan'), JINWI = z.feature('jinwi');
const SOYANG = z.feature('soyang'), LAKE = z.feature('paroho');
// The points of a river between two places, for an estimate that follows it where no claim puts the front on it. A second
// drawing that is never written cuts them, so that the manifest holds no sourced line for them.
const aside = draw('korea-war-of-movement-1951');
const along = (river, from, to) => aside.src('010.8', river, from, to).points;

// ---------------------------------------------------------------------------------------------------------------
// The sea
const SEA = 'the open sea: the coast cuts it';
const SEA_S = est(SEA + '. It takes in Geoje and Jeju, since no claim has northern troops there', [[129.90, 37.20], [129.90, 35.60], [129.20, 34.80], [128.80, 34.30], [127.60, 33.70], [127.30, 33.00], [125.90, 33.00], [124.80, 34.00], [124.90, 35.50], [125.30, 36.85]]);
const seaE = front => est(SEA + ', from the east end of the front', [end(front), [129.60, 37.60], start(SEA_S)]);
const MOUTH = [126.550, 37.781];
const ROUND_GANGHWA = [[126.457, 37.820], [126.442, 37.836], [126.400, 37.850], [126.340, 37.836], [126.280, 37.830], [126.200, 37.824], [126.120, 37.770]];
const W_HAN = est(SEA + '. It runs up the west coast with Inchon and its islands inside, then round the west and the north of Ganghwa with Gyodong and Seongmo beside it, to the mouth of the Han; Ganghwa is southern by inference (020.14, 020.15)', [end(SEA_S), [125.20, 37.30], [125.80, 37.50], ...ROUND_GANGHWA.slice().reverse(), [126.520, 37.792], MOUTH]);
const W_ASAN = est(SEA + '. It runs into the bay of Asan; the islands north of it go with the coast opposite', [end(SEA_S), [126.20, 37.08], [126.45, 37.07], [126.60, 37.04], [126.70, 37.025], [126.80, 37.020]]);
const W_OSAN = est(SEA + '. It runs to the coast south of Namyang; the islands north of it go with the coast opposite', [end(SEA_S), [126.30, 37.12], [126.60, 37.085], [126.74, 37.075]]);
const W_ANSAN = est(SEA + '. It runs between the islands of Ansan and those of Inchon to the coast north of Ansan', [end(SEA_S), [126.00, 37.31], [126.52, 37.31], [126.62, 37.325], [126.67, 37.345]]);
const GANGHWA = z.region(est('the strait between Ganghwa and the land, and the sea round Ganghwa, Gyodong and Seongmo: southern by inference, from the southern police and militia there (020.14, 020.15)', [MOUTH, [126.520, 37.792], ...ROUND_GANGHWA, [126.20, 37.62], [126.35, 37.575], [126.56, 37.585], [126.550, 37.640], [126.5425, 37.680], [126.535, 37.730], [126.530, 37.765], MOUTH]));
const ULLEUNGDO = z.region(est('the open sea round Ulleungdo: the coast cuts it. No claim has northern troops there', [[130.70, 37.50], [130.85, 37.38], [131.00, 37.50], [130.85, 37.62], [130.70, 37.50]]));
const HUNGNAM = z.town('the beachhead round the port of Hungnam, from which the last troops sailed on 24 December (010.9); no claim gives its width, and its size is a guess', [127.62, 39.83], 7);

// ---------------------------------------------------------------------------------------------------------------
// The rivers in the west
const imjin = (claim, to) => src(claim, IMJIN, [126.652, 37.781], to);
const H_JOIN = [126.652, 37.782];                   // where the Imjin runs into the Han
const H_GOYANG = [126.795, 37.612], H_HAENGJU = [126.855, 37.570], H_SEOUL = [127.098, 37.528], H_BRIDGEHEAD = [127.245, 37.543], H_YANG = [127.420, 37.505];
const HAN_MOUTH = src('010.8', HAN, MOUTH, H_JOIN);
const HAN_MOUTH_DEC = src('010.120', HAN, MOUTH, H_JOIN);      // the same reach, on the claims of other months
const HAN_MOUTH_APRIL = est('the Han from its mouth to the Imjin in April: inferred from the front along the Imjin above it (030.72, 030.119) and from the brigade that guarded the Gimpo peninsula on 28 April (040.106)', [...HAN_MOUTH.points]);
const HAN_MOUTH_3JUNE = est('the Han from its mouth to the Imjin on 3 June: inferred from the front of the end of June, which ran from the mouth of the Imjin (050.120)', [...HAN_MOUTH.points]);
const HAN_MOUTH_JUNE = src('050.120', HAN, MOUTH, H_JOIN);
const HAN_MOUTH_2 = est('the Han from its mouth to Gimpo, the edge of the southern ground on the Gimpo peninsula: inferred from the troops on the river above it (020.28) and from the brigade that guarded the peninsula in April (040.106)', along(HAN, MOUTH, H_GOYANG));
const HAN_GIMPO_BACK = est('the Han along the Gimpo peninsula, the peninsula southern and the far bank given up: inferred from the retreat to the bridgehead (010.47, 010.48)', [...HAN_MOUTH_2.points]);
const HAN_HAENGJU = src('020.28', HAN, H_GOYANG, H_HAENGJU);
const HAN_SEOUL = src('020.28', HAN, H_HAENGJU, H_SEOUL);
const HAN_7MARCH = est('the Han from Gimpo to the east of Seoul on 7 March: inferred from the troops on it since 10 February (020.28) and from the crossing of 7 March, which was made farther east (030.21)', [...HAN_HAENGJU.points, ...HAN_SEOUL.points.slice(1)]);
const HAN_HAENGJU_MARCH = est('the Han below Seoul in the second half of March, the far bank still northern: inferred from the troops on the river since 10 February (020.28), when Seoul was entered (030.41) and the tanks drove up Route 1 (030.59)', [...HAN_HAENGJU.points]);
const HAN_HAENGJU_MAY = est('the Han below Seoul from 28 April to 20 May: inferred from the South Korean 1st Division, whose sector began at the river, and the brigade on the Gimpo peninsula (040.106), with the North Koreans near Haengju on the far bank (040.107)', [...HAN_HAENGJU.points]);
const HAN_EAST = est('the south bank of the Han from Seoul up to the west end of the Chinese bridgehead, nine miles north of Gyeongan (020.32): inferred from the troops on the river at Seoul (020.28)', along(HAN, H_SEOUL, H_BRIDGEHEAD));
const HAN_YANG = est('the south bank of the Han to below Yangpyeong: inferred from the Chinese who gave up their ground south of the river on 18 February (020.33)', along(HAN, H_BRIDGEHEAD, [127.311, 37.525]).concat(along(NAMHAN, [127.311, 37.525], H_YANG).slice(1)));
const HAN_CHIPYONG = est('the Han below Yangpyeong, which was northern, to the ground of the regiment at Chipyong-ni (020.48): that the river parted the two sides here is inferred', along(NAMHAN, H_YANG, [127.494, 37.480]));

// ---------------------------------------------------------------------------------------------------------------
// December 1950 to 7 January 1951
const IMJ_BEND = imjin('010.120', [127.017, 38.020]);
const F1213 = est('the vague line of mid-December: north of Yeongpyeong, Hwacheon and Inje, which are drawn as southern, to Yangyang (010.120); the line between these towns is inferred', [end(IMJ_BEND), [127.10, 38.045], [127.225, 38.050], [127.40, 38.075], [127.55, 38.110], [127.71, 38.128], [127.85, 38.130], [128.00, 38.115], [128.17, 38.100], [128.35, 38.095], [128.50, 38.110], [128.80, 38.145]]);
const IMJ_PARALLEL = imjin('010.8', [126.969, 38.002]);
const PARALLEL = src('010.8', [[126.975, 38.000], [127.200, 38.000]]);
const PARALLEL_E = src('010.8', [[127.200, 38.000], [128.400, 38.000]]);
const F1231_COAST = est('from the parallel up to the coast just above Yangyang, the end of the line of December (010.120); that the town was still southern is inferred', [end(PARALLEL_E), [128.48, 38.030], [128.56, 38.090], [128.80, 38.145]]);
const IMJ_GORANGPO = imjin('010.8', [126.841, 37.981]);
const F0101 = est('the wedge south of the Imjin from Gorangpo on the evening of 1 January: about eight miles deep (010.38), with Chilbong-san (010.40) and Deokjeong (010.49), and Dongducheon by inference; Munsan, Paju and Uijeongbu southern; its outline is inferred', [end(IMJ_GORANGPO), [126.870, 37.930], [126.890, 37.870], [126.950, 37.838], [127.030, 37.815], [127.100, 37.820], [127.130, 37.870], [127.150, 37.930], start(PARALLEL_E)]);
const F0103_W = est('the bridgehead north of Seoul: Goyang and the hills east of it held by the British 29th Brigade toward Samha-ri (010.66, 010.68, 010.72), Byeokje-ri (010.73), Bugok-ri (010.79) and Uijeongbu (010.48) northern, to the Han east of the city; the line between is inferred', [end(HAN_GIMPO_BACK), [126.800, 37.670], [126.850, 37.712], [126.900, 37.718], [126.945, 37.716], [127.000, 37.692], [127.060, 37.680], [127.130, 37.645], [127.190, 37.598]]);
const F0103_E = est('from the Han east of Seoul below Kapyong and Chuncheon, both lost after 2 January (010.46), to the coast; Hongcheon southern; no claim gives the front of this day here, and it is inferred', [end(F0103_W), [127.260, 37.630], [127.400, 37.710], [127.520, 37.760], [127.650, 37.790], [127.750, 37.810], [127.900, 37.840], [128.100, 37.850], [128.300, 37.840], [128.500, 37.820], [128.700, 37.855], [128.830, 37.912], [129.000, 37.940]]);
const F0107 = est('the line near the 37th parallel from the coast by Pyeongtaek and Anseong (010.111), over the Han below Yeoju, and by the hills four and a half miles south of Wonju (010.99); the line between is inferred', [end(W_ASAN), [126.910, 37.030], [127.020, 37.040], [127.100, 37.040], [127.200, 37.040], [127.300, 37.045], [127.450, 37.100], [127.600, 37.170], [127.750, 37.215], [127.870, 37.260], [127.950, 37.283], [128.060, 37.255], [128.170, 37.200]]);
const F_SAMCHEOK = est('above Jecheon and Yeongwol, which the South Korean 7th Division had reached by 8 January (020.2), to Samcheok (010.111); Pyeongchang northern; the line between is inferred', [end(F0107), [128.300, 37.200], [128.420, 37.225], [128.520, 37.245], [128.700, 37.310], [128.900, 37.400], [129.050, 37.465], [129.400, 37.520]]);

// ---------------------------------------------------------------------------------------------------------------
// 19 January to 9 February 1951
const F0119_W = est('from the bay of Asan to the Jinwi, to which the probe to Suwon went back (020.19); the line is inferred', [end(W_ASAN), [126.910, 37.030], [126.998, 37.047]]);
const JIN = src('020.19', JINWI, [126.998, 37.047], [127.250, 37.110]);
const F0119_E = est('from the Jinwi to Yeoju, in American hands from 12 January (020.23), and round Hill 247 and the hills by it (010.105, 010.106), Wonju northern; the line between is inferred', [end(JIN), [127.380, 37.150], [127.500, 37.225], [127.600, 37.325], [127.680, 37.330], [127.780, 37.295], [127.880, 37.313], [127.950, 37.330], [128.020, 37.318], [128.100, 37.250], start(F_SAMCHEOK)]);
const F0125_W = est('the line through Osan to Yeoju from which the advance to the Han began (020.21), Suwon and Gimnyangjang northern; the claim gives its two ends, and the line from the coast to Osan is inferred', [end(W_OSAN), [126.900, 37.125], [127.000, 37.165], [127.070, 37.178], [127.200, 37.195], [127.350, 37.240], [127.500, 37.290], [127.600, 37.330], [127.680, 37.335], [127.800, 37.345]]);
const F_WONJU = est('round the north of Wonju, entered again on 23 January (020.61), and back to the line above Jecheon; the line is inferred', [end(F0125_W), [127.930, 37.382], [128.000, 37.377], [128.070, 37.310], start(F_SAMCHEOK)]);
const F0131 = est('a few miles north of Suwon, taken on 26 January (020.22), to the Han above Yeoju, before the divisions that stood south of the Han on 29 January (020.25); the line is inferred', [end(W_ANSAN), [126.780, 37.320], [126.900, 37.315], [127.000, 37.330], [127.120, 37.330], [127.250, 37.318], [127.400, 37.335], [127.570, 37.359]]);
const TUNNELS = est('the tongue of land from Yeoju north to the ring at the Twin Tunnels, about a mile across (020.40, 020.41), three miles south-east of Chipyong-ni (020.39); that the ground behind the ring was southern, and its width, are inferred', [end(F0131), [127.605, 37.392], [127.650, 37.428], [127.662, 37.452], [127.692, 37.460], [127.720, 37.445], [127.718, 37.400], [127.715, 37.365], start(F_WONJU)]);
const F0209_W = est('from the coast south of Inchon by the north foot of Gwanak-san, taken on 9 February (020.27), the Han not yet reached (020.28); the line is inferred', [end(W_ANSAN), [126.780, 37.370], [126.880, 37.415], [126.935, 37.465], [126.990, 37.468], [127.050, 37.455], [127.120, 37.455], [127.190, 37.460]]);
const BRIDGE_W = est('the west side of the Chinese bridgehead south of the Han, whose west end stood on the river nine miles north of Gyeongan (020.32); its course is inferred', [end(HAN_EAST), [127.222, 37.500], end(F0209_W)]);
const BRIDGE_S = est('the south side of the Chinese bridgehead, four to seven miles below the Han, to the river four miles below Yangpyeong (020.32); its course is inferred', [end(F0209_W), [127.240, 37.428], [127.310, 37.425], [127.370, 37.445], start(HAN_CHIPYONG)]);
const ABOVE_CHIPYONG = est('between Yangpyeong, northern, and Chipyong-ni, where the US 23rd Regiment had its ring from 3 February (020.48), and on toward Hoengseong; the line is inferred', [end(HAN_CHIPYONG), [127.560, 37.495], [127.630, 37.502], [127.700, 37.495]]);
const F0209_E = est('the hills north of Hoengseong (020.60, 020.61), and along Route 60 to three miles short of Changdong-ri (020.109); the line between is inferred', [end(ABOVE_CHIPYONG), [127.820, 37.515], [127.920, 37.550], [128.000, 37.558], [128.080, 37.530], [128.200, 37.505], [128.320, 37.545], [128.380, 37.567], [128.480, 37.555]]);
const F0209_COAST = est('from Route 60 to the coast south of Gangneung, before which a battalion still fought on 6 February (020.112); the line is inferred', [end(F0209_E), [128.650, 37.550], [128.850, 37.580], [129.000, 37.620], [129.250, 37.680]]);

// ---------------------------------------------------------------------------------------------------------------
// 11 February to 14 March 1951
const F0211_W = est('nine miles north of Hoengseong and ten miles north-west of it, where the South Korean regiments stood at nightfall on 11 February, Changbong-ri behind them (020.62); the line between is inferred', [end(ABOVE_CHIPYONG), [127.800, 37.535], [127.860, 37.600], [127.930, 37.622], [128.000, 37.625], [128.070, 37.600], [128.160, 37.560], [128.300, 37.560]]);
const F0211_E = est('in the mountains five miles above Route 20, and on the coast three miles above Jumunjin (020.111); the line between, and from Route 60, is inferred', [end(F0211_W), [128.380, 37.580], [128.500, 37.650], [128.600, 37.735], [128.700, 37.765], [128.770, 37.860], [128.820, 37.940], [129.000, 37.970]]);
const HAN_GOKSU = est('the Han below and above Yangpyeong to above Yeoju, the ground east of it with Goksu-ri given up (020.78, 020.85): that the river parted the two sides here is inferred', along(NAMHAN, H_YANG, [127.553, 37.368]));
const F0213 = est('above Yeoju, then the defence before Wonju: eight miles west of the town to three miles east of it, two miles above it (020.100); Chuam-ni northern (020.105), and the line from Yeoju to there is inferred', [end(HAN_GOKSU), [127.610, 37.348], [127.700, 37.338], [127.800, 37.362], [127.870, 37.376], [127.950, 37.381], [128.005, 37.374]]);
const F0213_E = est('from east of Wonju to the ground north of Pyeongchang, which the South Korean III Corps was ordered to leave only near noon on 14 February (020.113); the line is inferred', [end(F0213), [128.070, 37.362], [128.150, 37.385], [128.240, 37.475], start(F0211_E)]);
const RING = z.town('the ring at Chipyong-ni, about a mile across, on the low hills close to the town (020.79), the higher hills outside northern (020.80)', [127.6345, 37.4740], 0.95);
const F0221 = est('between Hoengseong, cleared on 2 March (030.12), and Wonju, and just south of Pyeongchang, which the US 7th Division still had to clear (020.114); the line is inferred', [end(ABOVE_CHIPYONG), [127.760, 37.455], [127.850, 37.420], [127.950, 37.405], [128.050, 37.390], [128.150, 37.360], [128.270, 37.335], [128.390, 37.343], [128.470, 37.380]]);
const F0221_E = est('from south of Pyeongchang north-east to the coast just above Jumunjin: inferred from the line from Pyeongchang to Gangneung to which the South Korean III Corps was let back (020.113), Gangneung and Jumunjin southern since 11 February (020.111)', [end(F0221), [128.550, 37.480], [128.660, 37.600], [128.750, 37.760], [128.830, 37.912], [129.000, 37.940]]);
const STRIP_HAN = est('the strip one to two miles deep on the north bank of the Han on both sides of the mouth of the Bukhan, the first day\'s gain of the US 25th Division (030.21); its outline is inferred', [end(HAN_EAST), [127.250, 37.566], [127.290, 37.552], [127.330, 37.560], [127.380, 37.538], [127.430, 37.528], [127.490, 37.515]]);
const ARIZONA = est('Line Arizona: from Yangpyeong, three miles above Hoengseong and six miles above Pyeongchang (030.2), reached by 6 and 7 March (030.13); the claim gives these places, and the line between is inferred', [end(STRIP_HAN), [127.600, 37.525], [127.700, 37.530], [127.850, 37.535], [127.985, 37.536], [128.100, 37.520], [128.250, 37.480], [128.390, 37.457]]);
const F0307_E = est('south of Route 20 in the mountains, which the South Korean III Corps reached only by dark on 13 March (030.123), Soksa-ri and Hajinbu-ri northern, to the pass above Gangneung; the line is inferred', [end(ARIZONA), [128.470, 37.510], [128.530, 37.565], [128.620, 37.605], [128.700, 37.640], [128.760, 37.680], [128.730, 37.740]]);
const F_MARCH_COAST = est('from the mountains west of Gangneung to the coast just above Jumunjin (020.111); the line is inferred', [end(F0307_E), [128.750, 37.800], [128.830, 37.912], [129.000, 37.940]]);
const CITY = est('round the city of Seoul, where South Korean patrols raised the flag on 14 March (030.41); only the city is drawn, and its edge is a guess', [end(HAN_HAENGJU), [126.890, 37.600], [126.950, 37.622], [127.010, 37.618], [127.070, 37.605], [127.110, 37.570], [127.120, 37.557]]);
const HAN_CITY_E = est('the Han from the east of the city to the crossing of 7 March (030.21): that the far bank was still northern is inferred', along(HAN, end(CITY), [127.199, 37.586]));
const F0314 = est('some miles above Line Arizona on both sides of the lower Bukhan and toward Hongcheon, which was entered on 15 March (030.27); how far the advance had come by 14 March is inferred', [end(HAN_CITY_E), [127.220, 37.615], [127.300, 37.630], [127.380, 37.630], [127.450, 37.600], [127.550, 37.610], [127.700, 37.640], [127.850, 37.655], [127.950, 37.660], [128.080, 37.620], [128.250, 37.590], [128.390, 37.610]]);
const ROUTE20 = est('along Route 20 by Soksa-ri and Hajinbu-ri, which the South Korean III Corps reached by dark on 13 March (030.123): the edge runs just north of the two places, by inference', [end(F0314), [128.480, 37.668], [128.560, 37.662], [128.640, 37.680], [128.700, 37.710], start(F_MARCH_COAST)]);

// ---------------------------------------------------------------------------------------------------------------
// 23 March to 11 April 1951
const STRIP_W = est('the west side of the strip along Route 1 from Seoul to Munsan, up which the tanks drove on 23 March (030.59); its width is a guess', [end(HAN_HAENGJU), [126.850, 37.640], [126.825, 37.720], [126.780, 37.795], [126.747, 37.849]]);
const IMJ_MUNSAN = est('the Imjin at Munsan, where the paratroopers landed on 23 March (030.53): that they held the ground to the river is inferred', along(IMJIN, [126.747, 37.849], [126.801, 37.891]));
const STRIP_E = est('the east side of the strip with the drop zones north-east and south-east of Munsan (030.56) and Goyang; its width is a guess', [end(IMJ_MUNSAN), [126.840, 37.870], [126.855, 37.820], [126.905, 37.745], [126.950, 37.715]]);
const UIJEONGBU = est('just north and north-west of Uijeongbu, entered on 23 March, the Chinese 26th Army in the hills above it (030.66); the line is inferred', [end(STRIP_E), [127.000, 37.725], [127.030, 37.753], [127.065, 37.757], [127.150, 37.765]]);
const F0323 = est('from Uijeongbu south of Kapyong, whose day no claim gives, and north of Chuncheon, entered on 21 March (030.30); the line between is inferred', [end(UIJEONGBU), [127.300, 37.780], [127.420, 37.780], [127.520, 37.795], [127.620, 37.860], [127.680, 37.925], [127.750, 37.945]]);
const F0323_E = est('the line set for the US X Corps and the South Korean III Corps, on which the latter stood by 17 March, some five miles above Route 20 by one account and ten by another (030.123), and on to the coast above Jumunjin; the line is inferred', [end(F0323), [127.850, 37.940], [128.000, 37.900], [128.150, 37.840], [128.300, 37.780], [128.450, 37.735], [128.580, 37.740], [128.680, 37.780], [128.750, 37.870], [128.820, 37.940], [129.000, 37.970]]);
const IMJ_APRIL = imjin('030.74', [126.950, 37.987]);
const F0402 = est('a little south of the 38th parallel, at or close to which the army stood by the end of March (030.32), north of the heights taken by Route 33 (030.68); the line is inferred', [end(IMJ_APRIL), [127.000, 37.965], [127.080, 37.955], [127.150, 37.960], [127.300, 37.965], [127.500, 37.965], [127.800, 37.970], [128.000, 37.960], [128.200, 37.955], [128.400, 37.960], [128.600, 37.965], [128.900, 37.990]]);
const IMJ_KANSAS = imjin('030.72', [127.017, 38.020]);
const KANSAS_W = est('Line Kansas above the heights over the Hantan, taken on 5 April (030.74), two to six miles above the 38th parallel (030.72); its course is inferred from that distance', [end(IMJ_KANSAS), [127.100, 38.038], [127.180, 38.045], [127.280, 38.060], [127.400, 38.050]]);
const KANSAS_C = est('Line Kansas to the south-west corner of the Hwacheon reservoir (030.72), Hwacheon, the dam and the ridges to it northern (030.93); its course is inferred', [end(KANSAS_W), [127.500, 38.035], [127.600, 38.045], [127.680, 38.058], [127.750, 38.072], [127.797, 38.098]]);
const SHORE = src('030.72', LAKE, [127.797, 38.098], [127.894, 38.114]);
const F0409_E = est('south of Line Kansas in the mountains, which the US X Corps and the South Korean III Corps had not reached (030.77, 030.79), Inje northern; how far below the line they stood is inferred', [end(SHORE), [127.950, 38.070], [128.000, 38.030], [128.150, 37.992], [128.300, 37.992], [128.450, 38.030]]);
const F0409_COAST = est('the end of Line Kansas near Yangyang (030.72), the town left out until 10 April (030.80); the line is inferred', [end(F0409_E), [128.560, 38.040], [128.690, 38.055], [128.900, 38.070]]);
const F0411_COAST = est('round Yangyang, held by the South Korean I Corps from 10 April (030.80); the line is inferred', [end(F0409_E), [128.530, 38.075], [128.590, 38.120], [128.800, 38.145]]);

// ---------------------------------------------------------------------------------------------------------------
// 22 to 30 April 1951
const IMJ_BELGIANS = imjin('030.119', [126.932, 37.982]);
const HILL194 = est('the Belgians alone north of the Imjin on a low hill inside the bend (040.43): its site is not sure, so the ground between the two arms of the river is drawn, by inference', [end(IMJ_BELGIANS), [126.935, 38.008], [126.965, 38.034], [127.005, 38.048], [127.030, 38.085]]);
const UTAH = est('the bulge of Line Utah, eleven miles above Line Kansas east of the Imjin (030.111), reached by 20 April (030.113), Yultong on its west side (040.73), Cheorwon and Gimhwa northern; its course is inferred', [end(HILL194), [127.040, 38.130], [127.080, 38.170], [127.160, 38.193], [127.250, 38.200], [127.350, 38.208], [127.440, 38.198]]);
const F0422 = est('above Line Kansas, which the South Korean 6th Division and the marines had passed by two to five miles on 21 April (030.115), and farther by inference, since they went on until the afternoon of 22 April: north of Sachang-ri, where the South Korean 6th Division was struck in the evening (040.9), and of Hwacheon and the dam, taken that day (040.24, 030.97); the line is inferred', [end(UTAH), [127.530, 38.150], [127.600, 38.140], [127.680, 38.142], [127.780, 38.137]]);
const DAM = est('round the Hwacheon dam, southern on 22 and 23 April (030.97, 040.33), to the south shore of the reservoir', [end(F0422), [127.794, 38.120], start(SHORE)]);
const INJE = est('from the reservoir north of Inje, lost only on 24 April (040.23), to the coast above Yangyang (030.80); the line is inferred', [end(SHORE), [127.970, 38.092], [128.050, 38.092], [128.170, 38.100], [128.300, 38.105], [128.450, 38.120], [128.620, 38.145], [128.800, 38.165]]);
const F0423_W = est('the hills by the river lost with Castle Hill (040.51) and Gamak-san (040.55), and Hills 152, 194 and 257 (040.53, 040.54), to the ridge west of Route 11 where the Fusiliers stood; the line, and that Jeokseong was lost, are inferred', [end(IMJ_GORANGPO), [126.880, 37.945], [126.905, 37.922], [126.950, 37.912], [126.990, 37.918], [127.012, 37.945], [127.024, 37.970], [127.050, 38.000], [127.070, 38.022], [127.100, 38.038]]);
const SEOLMA = z.town('the Gloucesters round Hill 235 and Seolma-ri on 23 April (040.52), cut off from the afternoon (040.55): an island whose size is a guess', [126.9375, 37.9420], 1.4);
const HILL235 = z.town('the Gloucesters drawn together on the crest of Hill 235 on 24 April (040.61): an island whose size is a guess', [126.9320, 37.9440], 0.75);
const KANSAS_23 = est('close to Line Kansas, to which the two western corps were ordered back on 23 April (040.22); that the bulge beyond it was given up by evening is inferred', KANSAS_W.points.slice(1));
const SACHANG = est('the hills south of Sachang-ri and north of Kapyong, where the South Korean 6th Division gathered, Hwaak-san northern since it never went back there (040.15); the line is inferred', [end(KANSAS_23), [127.460, 37.985], [127.520, 37.970], [127.570, 37.978], [127.602, 38.005]]);
const PENDLETON = est('the bent line of the marines, from near the dam to the south-west along the Bukhan (040.30), with Horseshoe Ridge and Hill 902 (040.31); its course is inferred', [end(SACHANG), [127.612, 38.045], [127.632, 38.090], [127.675, 38.122], [127.720, 38.137], end(F0422)]);
const IMJ_GORANGPO_APRIL = imjin('030.119', [126.841, 37.981]);   // the same reach as IMJ_GORANGPO, on the claim of April
const IMJ_24 = imjin('030.119', [126.832, 37.942]);
const F0424_W = est('about three miles back before the South Korean 12th Regiment, south-west of the Gloucesters (040.75), and across Route 11 (040.57); the line is inferred', [end(IMJ_24), [126.860, 37.910], [126.910, 37.890], [126.970, 37.895], [127.020, 37.920], [127.055, 37.975], start(KANSAS_23)]);
const KAPYONG_24 = est('down the two valleys that meet above Kapyong to the ford, where the Chinese came in the night (040.84), Hill 677 on the west and Hill 504 on the east held (040.78, 040.85); the line is inferred', [end(KANSAS_23), [127.440, 37.975], [127.465, 37.935], [127.495, 37.915], [127.515, 37.902], [127.528, 37.886], [127.541, 37.881], [127.549, 37.894], [127.563, 37.902], [127.580, 37.918], [127.600, 37.960]]);
const KANSAS_24 = est('Line Kansas, to which the marines fell back on 24 April (040.34), Hwacheon and the dam lost (040.33), and Horseshoe Ridge and Hill 902 by inference', [end(KAPYONG_24), [127.625, 38.005], [127.680, 38.030], [127.750, 38.060], start(SHORE)]);
const F0424_E = est('below Inje, through which the North Koreans went by the middle of the morning (040.23), to the coast above Yangyang; the line is inferred', [end(SHORE), [127.960, 38.070], [128.050, 38.050], [128.170, 38.030], [128.300, 38.045], [128.450, 38.080], [128.620, 38.130], [128.800, 38.145]]);
const BUKHAN = src('050.55', HAN, [127.342, 37.608], [127.532, 37.775]);                 // the outposts south of the Cheongpyeong reservoir, 16 to 18 May
const NONAME_W = est('the No Name Line: from the Han in an arch over the forts above Seoul (040.101), four miles south of Uijeongbu (040.103), to the Bukhan; its course between these places is inferred', [end(HAN_HAENGJU), [126.900, 37.640], [126.980, 37.665], [127.040, 37.680], [127.120, 37.670], [127.200, 37.650], [127.280, 37.640], start(BUKHAN)]);
const NONAME_C = est('the No Name Line from the Bukhan north-east to below Chuncheon (040.101), Yongmun-san behind it, Kapyong and Chuncheon northern (050.68, 050.69); its course is inferred', [end(NONAME_W), [127.450, 37.625], [127.530, 37.640], [127.620, 37.690], [127.700, 37.755], [127.800, 37.810]]);
const NONAME_E = est('the No Name Line from below Chuncheon to the coast just above Yangyang (040.101), Inje northern (040.23); its course is inferred', [end(NONAME_C), [127.900, 37.860], [128.000, 37.930], [128.100, 37.990], [128.200, 38.020], [128.350, 38.040], [128.500, 38.080], [128.620, 38.130], [128.800, 38.145]]);

// ---------------------------------------------------------------------------------------------------------------
// May and June 1951
const BUKHAN_E = est('from the Bukhan, which the Chinese crossed only on 17 May (050.56), to the line below Chuncheon (040.101); the line is inferred', [end(BUKHAN), [127.600, 37.785], [127.700, 37.800], end(NONAME_C)]);
const HILL800_W = est('to Hill 800 in the line of the US 2nd Division (050.40); the site of the hill is not sure, and the line is inferred', [end(BUKHAN_E), [127.860, 37.860], [127.900, 37.885]]);
const HILL1051 = est('north of Hill 1051 in the line of the US 38th Infantry (050.32), south of Naepyeong-ri (050.30), to the Soyang; the line is inferred', [end(HILL800_W), [127.960, 37.900], [128.020, 37.950], [128.056, 37.994]]);
const SOY = src('050.7', SOYANG, [128.056, 37.994], [128.172, 38.037]);
const SOUTH_INJE = est('south of Inje, which was northern (050.11), from the lower bank of the Soyang toward the coast (050.7); the line is inferred', [end(SOY), [128.250, 38.045], [128.330, 38.058]]);
const GANGSEON = est('to the coast at Gangseon-ri, the end of the line of the South Korean I Corps (050.7); the line is inferred', [end(SOUTH_INJE), [128.420, 38.075], [128.520, 38.115], [128.585, 38.158], [128.800, 38.175]]);
const F0517 = est('behind Hill 1051, lost by 09:30 (050.32), Jaun-ri southern, then just above Sangnam-ri and round the Omachi pass, held by the Chinese from 04:00 (050.15, 050.16), and west of Hyeon-ri, where the III Corps crowded together (050.19); how far south the Chinese were between is inferred', [end(HILL800_W), [127.930, 37.870], [127.955, 37.855], [127.990, 37.868], [128.010, 37.892], [128.070, 37.898], [128.140, 37.888], [128.215, 37.882], [128.245, 37.873], [128.270, 37.870], [128.292, 37.885], [128.302, 37.920], [128.296, 37.945], [128.270, 37.990], [128.280, 38.030], end(SOUTH_INJE)]);
const F0518_W = est('the line to which the US 2nd Division bent back, from Hill 800 south-east through Hangye and on past Route 24 (050.35), Jaun-ri northern by inference (050.34, 050.36); the line is inferred', [end(HILL800_W), [127.935, 37.858], [127.960, 37.830], [127.995, 37.818], [128.030, 37.792], [128.070, 37.755]]);
const F0518_E = est('round Pungam-ri, the deepest point the Chinese had reached (050.46), then north of Soksa-ri and Hajinbu-ri, still southern (050.29), to the coast just above Yangyang; the line between is inferred', [end(F0518_W), [128.120, 37.715], [128.170, 37.693], [128.230, 37.693], [128.300, 37.717], [128.380, 37.737], [128.500, 37.750], [128.580, 37.820], [128.600, 37.950], [128.585, 38.050], [128.598, 38.110], [128.650, 38.130], [128.800, 38.145]]);
const OUTPOSTS_20 = est('round the hills south of the Cheongpyeong reservoir that the South Korean 2nd Regiment kept in the night to 20 May, Nasan among them (050.58), and Ureop-san, attacked on 19 May (050.57), by inference; the river is given up, since the Chinese were over it and inside the lines, and on both sides of the hills the edge is the main line, to which the neighbours had gone back (050.55). Hills 353 and 427 have no sure site, and the line is inferred', [start(BUKHAN), [127.430, 37.624], [127.465, 37.648], [127.480, 37.685], [127.4995, 37.7005], [127.520, 37.687], [127.548, 37.668], [127.585, 37.668], [127.620, 37.690], [127.700, 37.755], end(NONAME_C)]);
const F0520 = est('north of Hangye and of Pungam-ri, taken back on 19 May (050.46), Hill 800 given up that day (050.42), then between Soksa-ri, lost in the night of 19 May (050.29), and Hajinbu-ri, the edge turning north between the two; the line is inferred', [end(OUTPOSTS_20), [127.860, 37.830], [127.930, 37.828], [128.000, 37.818], [128.060, 37.785], [128.140, 37.757], [128.220, 37.747], [128.320, 37.700], [128.420, 37.645], [128.475, 37.620], [128.500, 37.620], [128.518, 37.645], [128.522, 37.690]]);
const WACO = est('about five miles above Route 20 at Hajinbu-ri, where men of the South Korean 3rd and 9th Divisions took up positions on 19 May with no enemy near (Mossman, DTIC ADA232745), the 9th pushed below the road only on 21 May (050.25); then to the coast just above Jumunjin: inferred from line Waco, twelve to eighteen miles south of the No Name Line, to which the South Korean I Corps had withdrawn by 19 May (050.126)', [end(F0520), [128.550, 37.708], [128.640, 37.730], [128.730, 37.820], [128.830, 37.912], [129.000, 37.940]]);
const JAIL = est('the hills south of Jail-ri and Kakhul-bong, from which the Canadians were pulled back on 30 May (050.84); the line is inferred', [end(IMJ_KANSAS), [127.080, 38.048], [127.190, 38.066], [127.285, 38.080], [127.370, 38.092]]);
const F0603 = est('short of Gimhwa, the goal of the attack of 3 June (050.87), and north of Hwacheon, taken on 27 or 28 May (050.75), and of the whole reservoir with its northern arm and its north shore, southern by inference from the South Korean division that was to attack above its western half (050.87); the line is inferred', [end(JAIL), [127.450, 38.140], [127.570, 38.160], [127.680, 38.180], [127.780, 38.212], [127.850, 38.228], [127.900, 38.215], [127.980, 38.160]]);
const F0603_E = est('just north of Yanggu (050.96) and Inje (050.78), Dosol-san and Daeam-san northern (050.99, 050.101), to the coast north of Yangyang, entered on 26 May (050.128); the line is inferred', [end(F0603), [128.100, 38.128], [128.200, 38.115], [128.350, 38.125], [128.500, 38.150], [128.610, 38.175], [128.800, 38.190]]);
const IMJ_JUNE = est('the Imjin from its mouth up to the bend, along which the front of the end of June leaves the coast for the north-east (050.120); how far it followed the river is inferred', along(IMJIN, [126.652, 37.781], [126.967, 38.016]));
const F0623 = est('from the lower Imjin north-east to the middle of the Iron Triangle and east to the southern rim of the Punchbowl (050.120), Cheorwon and Gimhwa southern (050.92), Pyonggang not held (050.94), Dosol-san and Daeam-san won (050.104); the line between is inferred', [end(IMJ_JUNE), [126.975, 38.070], [127.000, 38.130], [127.050, 38.200], [127.120, 38.280], [127.220, 38.315], [127.320, 38.332], [127.430, 38.335], [127.530, 38.322], [127.700, 38.310], [127.900, 38.290], [128.040, 38.260], [128.130, 38.255], [128.200, 38.270]]);
const CHODO = est('from the Punchbowl north-east to the coast at Chodo-ri (050.120); the line between is inferred', [end(F0623), [128.300, 38.360], [128.370, 38.440], [128.420, 38.490], [128.600, 38.500]]);

// ---------------------------------------------------------------------------------------------------------------
// The north: Korea from the Yalu and the Tumen to below the southernmost front, that of 7 January
const NORTH = z.region(
  est('under the land of the south: the front of each page cuts the north, and this edge lies just below the southernmost front, that of 7 January (010.111), so it shows on no page', [[130.20, 37.25], [129.10, 37.25], [128.60, 37.10], [128.00, 37.05], [127.50, 36.95], [127.00, 36.88], [126.50, 36.95], [125.30, 36.95]]),
  est('the sea west of Korea with the islands off the coast, which go with the land opposite, since no claim says who held them: the coast cuts it. That the land behind the front was northern is inferred (010.6, 010.7, 010.9, 010.55)', [[125.30, 36.95], [124.30, 37.60], [124.30, 38.20], [124.60, 38.90], [124.00, 39.40], [124.00, 39.90]]),
  est('beyond the Yalu and the Tumen, the border with China and Russia: the clip to Korea cuts it', [[124.00, 39.90], [124.00, 40.50], [126.50, 42.00], [128.00, 42.60], [130.60, 43.20], [130.95, 42.20]]),
  est('the sea east of Korea: the coast cuts it', [[130.95, 42.20], [130.10, 41.60], [130.00, 40.70], [128.20, 39.60], [128.10, 39.20], [128.90, 38.50], [130.20, 37.25]]));

// ---------------------------------------------------------------------------------------------------------------
// The zones, with the places the design puts inside and outside each
const P = {
  seoul: [126.980, 37.570], uijeongbu: [127.046, 37.738], uijeongbuWp: [127.051, 37.728], munsan: [126.7845, 37.8585], munsanDrop: [126.804, 37.860], dropSouth: [126.8206, 37.8256], paju: [126.8185, 37.8316], chuncheon: [127.7298, 37.8811], kapyong: [127.5166, 37.8253], hongcheon: [127.8843, 37.6894],
  wonju: [127.9476, 37.3513], samcheok: [129.165, 37.450], hungnam: [127.620, 39.830], kaesong: [126.5528, 37.9717], pyongyang: [125.750, 39.030], yeongpyeong: [127.2223, 38.0284], hwacheon: [127.7074, 38.1042], inje: [128.1724, 38.0703], yangyang: [128.6241, 38.0806],
  gorangpo: [126.8309, 37.9846], dongducheon: [127.0605, 37.9031], dongducheonN: [127.0548, 37.9278], deokjeong: [127.0615, 37.8434], chilbong: [127.0984, 37.8665], goyang: [126.8922, 37.7053], samhaRi: [126.9255, 37.6802], byeokje: [126.9118, 37.7303], bugok: [126.9697, 37.7346],
  gimpo: [126.800, 37.560], yeongdeungpo: [126.9052, 37.5133], inchon: [126.640, 37.470], suwon: [127.010, 37.265], airfield: [127.007, 37.239], hoengseong: [127.9926, 37.4923], pyeongtaek: [127.090, 36.992], anseong: [127.280, 37.0078], jecheon: [128.2106, 37.1396], yeongwol: [128.466, 37.1873], yeoju: [127.637, 37.2983],
  hill247: [127.965, 37.313], pyeongchang: [128.3974, 37.3688], danyang: [128.366, 36.985], andong: [128.730, 36.566], osan: [127.0775, 37.1499], gimnyangjang: [127.203, 37.234], tunnels: [127.690, 37.443], chipyong: [127.637, 37.475], yangpyeong: [127.4886, 37.4914], gwanak: [126.9642, 37.4451],
  gangneung: [128.896, 37.752], jumunjin: [128.8314, 37.8954], changbong: [127.9393, 37.5775], changdong: [128.375, 37.6116], chuam: [127.6775, 37.3986], goksu: [127.6151, 37.4210], hill397: [127.6419, 37.4569], dam: [127.7785, 38.1179], sinwon: [127.950, 35.540],
  cheorwon: [127.2015, 38.2489], cheorwonNew: [127.2164, 38.2115], gimhwa: [127.4488, 38.2821], gimhwaNew: [127.420, 38.2533], pyonggang: [127.2916, 38.4144], hill194: [127.0129, 38.0307], hill194wp: [126.9463, 37.9997], hill152: [126.975, 37.994], hill257: [127.0056, 37.995], jeokseong: [126.9245, 37.9661], castleHill: [126.920, 37.964],
  seolma: [126.9453, 37.9392], hill235: [126.930, 37.945], hill235wp: [126.9392, 37.9425], gamak: [126.9701, 37.9412], yultong: [127.0664, 38.1292], sachang: [127.5212, 38.0742], hwaak: [127.5033, 37.9948], hill504: [127.5662, 37.8841], hill677: [127.500, 37.888], ford: [127.546, 37.875], hill902: [127.680, 38.050], horseshoe: [127.645, 38.060],
  yongmun: [127.5491, 37.5620], haengju: [126.8171, 37.6017], nasan: [127.5354, 37.6497], bangha: [127.5447, 37.7838], ureop: [127.4995, 37.6950], hill800: [127.900, 37.866], hill1051: [127.9565, 37.8714], hangye: [127.991, 37.806], jaun: [128.018, 37.867], jaunOsm: [128.0337, 37.8773], pungam: [128.1856, 37.7148], sangnam: [128.235, 37.8656], omachi: [128.2641, 37.8804], omachiRoad: [128.280, 37.912],
  hyeonri: [128.316, 37.943], hyeonriOsm: [128.3139, 37.949], naepyeong: [127.8939, 37.9525], gwandae: [128.1242, 38.0452], soksa: [128.4876, 37.6542], soksaWp: [128.495, 37.638], hajinbu: [128.5472, 37.6313], gangseon: [128.5912, 38.1544], yanggu: [127.9905, 38.1080], dosol: [128.0962, 38.2398], daeam: [128.1347, 38.2111], punchbowl: [128.130, 38.285],
  jail: [127.2881, 38.1009], kakhul: [127.2877, 38.0923], jiam: [127.597, 37.9774], ganghwa: [126.450, 37.740], jeju: [126.550, 33.400], geoje: [128.620, 34.880], ulleungdo: [130.870, 37.500], busan: [129.075, 35.180], daegu: [128.597, 35.876], northShore: [127.880, 38.190],
};
const pick = names => Object.fromEntries(names.trim().split(/\s+/).map(n => { if (!P[n]) throw new Error(`no place ${n}`); return [n, P[n]]; }));
const CLIP = ['North Korea', 'South Korea'];
const CORE = 'busan daegu andong danyang sinwon jecheon yeongwol samcheok pyeongtaek anseong ganghwa jeju geoje ulleungdo ';
const south = (day, front, west, inside, outside, ...apart) => {
  const last = front.at(-1), shape = z.region(...front, seaE(last), SEA_S, west);
  z.zone(`south-korea-${day}`, { family: 'south-korea', name: 'South Korea and its allies', clip: CLIP }, z.union(shape, ULLEUNGDO, ...(west === W_HAN ? [] : [GANGHWA]), ...apart), { inside: pick(CORE + inside), outside: pick('kaesong pyongyang ' + outside) });
};

z.zone('north-korea-1950', { family: 'north-korea', name: 'North Korea and China', clip: CLIP }, NORTH, {
  inside: pick('pyongyang kaesong hungnam seoul inchon suwon wonju hoengseong chuncheon hwacheon inje yangyang gangneung pyeongchang yeoju'), outside: pick('jeju ulleungdo geoje busan daegu andong') });

const MID = 'hongcheon wonju hoengseong yeoju suwon osan pyeongchang gangneung jumunjin ', WEST = 'seoul gimpo yeongdeungpo inchon ';
south('1950-12-13', [HAN_MOUTH_DEC, IMJ_BEND, F1213], W_HAN, MID + WEST + 'hungnam yeongpyeong hwacheon inje yangyang uijeongbu munsan chuncheon kapyong', 'gorangpo cheorwon', HUNGNAM);
south('1950-12-31', [HAN_MOUTH, IMJ_PARALLEL, PARALLEL, PARALLEL_E, F1231_COAST], W_HAN, MID + WEST + 'munsan paju deokjeong dongducheon dongducheonN chilbong uijeongbu kapyong chuncheon yangyang', 'hungnam gorangpo yeongpyeong hwacheon inje');
south('1951-01-01', [HAN_MOUTH, IMJ_GORANGPO, F0101, PARALLEL_E, F1231_COAST], W_HAN, MID + WEST + 'munsan paju uijeongbu kapyong chuncheon yangyang', 'gorangpo dongducheon deokjeong chilbong yeongpyeong hwacheon inje');
south('1951-01-03', [HAN_GIMPO_BACK, F0103_W, F0103_E], W_HAN, MID + WEST + 'goyang samhaRi', 'munsan paju byeokje uijeongbu uijeongbuWp bugok kapyong chuncheon');
south('1951-01-07', [F0107, F_SAMCHEOK], W_ASAN, '', WEST + 'suwon osan yeoju hoengseong wonju hill247 pyeongchang');
south('1951-01-19', [F0119_W, JIN, F0119_E, F_SAMCHEOK], W_ASAN, 'yeoju hill247', WEST + 'osan suwon hoengseong wonju pyeongchang');
south('1951-01-25', [F0125_W, F_WONJU, F_SAMCHEOK], W_OSAN, 'osan yeoju wonju hill247', WEST + 'suwon gimnyangjang hoengseong yangpyeong pyeongchang');
south('1951-01-31', [F0131, TUNNELS, F_WONJU, F_SAMCHEOK], W_ANSAN, 'osan yeoju wonju suwon airfield gimnyangjang tunnels', WEST + 'chipyong goksu yangpyeong hoengseong gwanak pyeongchang gangneung');
south('1951-02-09', [F0209_W, BRIDGE_S, HAN_CHIPYONG, ABOVE_CHIPYONG, F0209_E, F0209_COAST], W_ANSAN, 'osan yeoju wonju suwon gimnyangjang tunnels gwanak chipyong goksu hoengseong pyeongchang', WEST + 'yangpyeong hongcheon changdong gangneung');
const SOUTHBANK = [HAN_MOUTH_2, HAN_HAENGJU, HAN_SEOUL, HAN_EAST], BANK = 'gimpo yeongdeungpo inchon gwanak suwon osan yeoju ';
south('1951-02-11', [...SOUTHBANK, BRIDGE_W, BRIDGE_S, HAN_CHIPYONG, ABOVE_CHIPYONG, F0211_W, F0211_E], W_HAN, BANK + 'wonju chipyong tunnels hoengseong changbong pyeongchang gangneung jumunjin', 'seoul hongcheon yangpyeong');
south('1951-02-13', [...SOUTHBANK, BRIDGE_W, BRIDGE_S, HAN_GOKSU, F0213, F0213_E, F0211_E], W_HAN, BANK + 'wonju chipyong pyeongchang gangneung jumunjin', 'seoul hongcheon yangpyeong hoengseong changbong chuam tunnels goksu hill397', RING);
south('1951-02-21', [...SOUTHBANK, HAN_YANG, HAN_CHIPYONG, ABOVE_CHIPYONG, F0221, F0221_E], W_HAN, BANK + 'wonju chipyong tunnels goksu chuam hill397 gangneung jumunjin', 'seoul yangpyeong hoengseong hongcheon pyeongchang');
const MARCH = BANK + 'wonju chipyong yangpyeong hoengseong pyeongchang gangneung jumunjin ';
south('1951-03-07', [HAN_MOUTH_2, HAN_7MARCH, HAN_EAST, STRIP_HAN, ARIZONA, F0307_E, F_MARCH_COAST], W_HAN, MARCH, 'seoul hongcheon chuncheon kapyong soksa soksaWp hajinbu');
south('1951-03-14', [HAN_MOUTH_2, HAN_HAENGJU_MARCH, CITY, HAN_CITY_E, F0314, ROUTE20, F_MARCH_COAST], W_HAN, MARCH + 'seoul soksa soksaWp hajinbu', 'hongcheon chuncheon kapyong goyang uijeongbu');
const SPRING = MARCH + 'seoul hongcheon soksa hajinbu goyang uijeongbu uijeongbuWp chuncheon ';
south('1951-03-23', [HAN_MOUTH_2, HAN_HAENGJU_MARCH, STRIP_W, IMJ_MUNSAN, STRIP_E, UIJEONGBU, F0323, F0323_E], W_HAN, SPRING + 'munsan munsanDrop dropSouth', 'gorangpo dongducheon kapyong hwacheon inje haengju');
const APRIL = SPRING + 'munsan paju dongducheon dongducheonN deokjeong kapyong ';
south('1951-04-02', [HAN_MOUTH_APRIL, IMJ_APRIL, F0402], W_HAN, APRIL, 'gorangpo hwacheon dam inje yangyang');
south('1951-04-09', [HAN_MOUTH_APRIL, IMJ_KANSAS, KANSAS_W, KANSAS_C, SHORE, F0409_E, F0409_COAST], W_HAN, APRIL + 'yeongpyeong', 'gorangpo cheorwon gimhwa hwacheon dam inje yangyang');
south('1951-04-11', [HAN_MOUTH_APRIL, IMJ_KANSAS, KANSAS_W, KANSAS_C, SHORE, F0409_E, F0411_COAST], W_HAN, APRIL + 'yeongpyeong yangyang', 'gorangpo cheorwon gimhwa pyonggang hwacheon dam inje');
south('1951-04-22', [HAN_MOUTH_APRIL, IMJ_BELGIANS, HILL194, UTAH, F0422, DAM, SHORE, INJE], W_HAN, APRIL + 'jeokseong castleHill seolma hill235 hill235wp gamak hill194 hill194wp hill152 hill257 yultong sachang hwaak hwacheon dam horseshoe hill902 inje yangyang', 'gorangpo cheorwon cheorwonNew gimhwa gimhwaNew pyonggang northShore');
south('1951-04-23', [HAN_MOUTH_APRIL, IMJ_GORANGPO_APRIL, F0423_W, KANSAS_23, SACHANG, PENDLETON, DAM, SHORE, INJE], W_HAN, APRIL + 'hill235 hill235wp seolma hill504 hill677 ford horseshoe hill902 hwacheon dam inje yangyang', 'gorangpo castleHill jeokseong hill194 hill194wp hill152 hill257 gamak yultong sachang hwaak', SEOLMA);
south('1951-04-24', [HAN_MOUTH_APRIL, IMJ_24, F0424_W, KANSAS_23, KAPYONG_24, KANSAS_24, SHORE, F0424_E], W_HAN, SPRING + 'munsan kapyong hill235 hill235wp hill504 hill677 yangyang', 'gorangpo castleHill jeokseong seolma gamak hill194 yultong sachang hwaak hwacheon dam horseshoe hill902 inje', HILL235);
const LINE_W = [HAN_MOUTH_2, HAN_HAENGJU_MAY, NONAME_W], MAY = MARCH + 'seoul hongcheon yongmun ', LOST = 'haengju munsan uijeongbu uijeongbuWp kapyong hill504 hill677 chuncheon hwacheon dam inje ';
south('1951-04-28', [...LINE_W, NONAME_C, NONAME_E], W_HAN, MAY + 'yangyang soksa hajinbu hyeonri', LOST);
const MAY_W = [...LINE_W, BUKHAN, BUKHAN_E];
south('1951-05-16', [...MAY_W, HILL800_W, HILL1051, SOY, SOUTH_INJE, GANGSEON], W_HAN, MAY + 'nasan ureop hill800 hill1051 hangye jaun jaunOsm pungam sangnam omachi omachiRoad hyeonri hyeonriOsm soksa hajinbu yangyang gangseon', LOST + 'gwandae naepyeong');
south('1951-05-17', [...MAY_W, HILL800_W, F0517, GANGSEON], W_HAN, MAY + 'nasan ureop hill800 hangye jaun jaunOsm pungam hyeonri hyeonriOsm soksa hajinbu yangyang gangseon', LOST + 'gwandae naepyeong hill1051 omachi omachiRoad');
south('1951-05-18', [...MAY_W, HILL800_W, F0518_W, F0518_E], W_HAN, MAY + 'nasan ureop hill800 hangye soksa soksaWp hajinbu yangyang', LOST + 'gwandae naepyeong hill1051 jaun jaunOsm pungam sangnam omachi hyeonri');
south('1951-05-20', [...LINE_W, OUTPOSTS_20, F0520, WACO], W_HAN, MAY + 'nasan ureop hangye pungam hajinbu', LOST + 'hill800 jaun jaunOsm soksa soksaWp hyeonri yangyang jiam bangha');
const JUNE = MAY + 'munsan uijeongbu kapyong jiam chuncheon hwacheon dam yanggu inje hyeonri soksa yangyang ';
south('1951-06-03', [HAN_MOUTH_3JUNE, IMJ_KANSAS, JAIL, F0603, F0603_E], W_HAN, JUNE + 'northShore', 'jail kakhul cheorwon cheorwonNew gimhwa gimhwaNew pyonggang dosol daeam punchbowl');
south('1951-06-23', [HAN_MOUTH_JUNE, IMJ_JUNE, F0623, CHODO], W_HAN, JUNE + 'jail kakhul cheorwon cheorwonNew gimhwa gimhwaNew dosol daeam northShore', 'pyonggang punchbowl');

z.write();
