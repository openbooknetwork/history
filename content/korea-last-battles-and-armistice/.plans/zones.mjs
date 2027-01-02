// The zones of korea-last-battles-and-armistice: the north as one outline of mainland Korea, and the land the south and
// its allies hold as one whole zone for each stage of the front, from 6 October 1952 to the armistice. For the last
// pages the demilitarized zone, and the ground each state has gained against the 38th parallel. From the repo root:
//   node content/korea-last-battles-and-armistice/.plans/zones.mjs
// It writes shared/zones/<id>.geojson and .plan/ground.yaml.
//
// How the zones fit. south-korea has priority 2 and north-korea 3, so the build cuts the north along the southern edge:
// the front is drawn once, as the edge of the south, and the north runs under it. The two gained zones run under the
// demilitarized zone, which has priority 0 and cuts them. A zone overruns the sea, and the coast cuts it.
//
// What the lines rest on. No claim draws the front: the claims name hills, the day each was lost, and distances. Each
// piece of the front is an estimate that goes round the hills of its day. Two rivers are sourced, from OpenStreetMap:
// the Bukhan (040.11) and the last reach of the Kumsong River (050.44). Both files of .plan/ground/ are taken out of
// the ground file of the battle plan kumsong-1953, which fetched them. The 38th parallel is sourced (050.91).
//
// Where the hills stand. The articles of .wikipedia/ give coordinates for White Horse, Outpost Harry, Jackson Heights,
// Triangle Hill, Old Baldy, Pork Chop, the Hook and Panmunjom. For Outpost Harry the grid reference of the 15th Infantry
// agrees. The places of the other hills are those the section plans infer, about right to some hundred metres.
// The Noris stand at their article's point, 38.146 N 126.96 E, on the west bank of the Imjin, as Map 7 of Hermes has them.
// Jackson Heights and Hill 391 stand here at the article's point, 38.333 N 127.254 E, which fits Hermes's two and a half
// miles northwest of Outpost Harry (040.20). The battle card of Jackson Heights and the rough zones have them 5 km
// farther east, beyond Outpost Harry, which that distance does not allow.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('korea-last-battles-and-armistice');
const { src, est, back } = z;
const end = l => l.points.at(-1), start = l => l.points[0];
const BUKHAN = z.feature('bukhan'), KUMSONG = z.feature('kumsong-river');
const NO_LINE = '; no claim gives the line';

// ---------------------------------------------------------------------------------------------------------------
// The sea and the far rivers
const WATERS = est('the sea between the coast of Ongjin and Yonan, which is northern, and Yeonpyeong, Daecheong and Baengnyeong, which the armistice leaves under the UN Command (article 13(b), in the appendices of Hermes and of Meid); that they are southern before July 1953 is inferred, and no claim gives the line', [
  [126.05, 37.69], [125.85, 37.69], [125.70, 37.705], [125.60, 37.68], [125.35, 37.645], [125.15, 37.72], [124.95, 37.775], [124.80, 37.83], [124.80, 38.035], [124.40, 38.035]]);
const ESTUARY = est('the middle of the Han estuary, Kyodong, Ganghwa and Gimpo southern and the coast of Yonan and Kaepung northern, which is inferred from the line running south of the 38th parallel in the west (050.91)', [
  start(WATERS), [126.17, 37.71], [126.195, 37.76], [126.20, 37.815], [126.28, 37.828], [126.36, 37.845], [126.43, 37.836], [126.50, 37.805], [126.565, 37.7735], [126.60, 37.762], [126.62, 37.775], [126.645, 37.785], [126.66, 37.805], [126.672, 37.832]]);
const SEA_S = est('the open sea round South Korea and its islands, Ulleung, Geoje and Jeju inside: the coast cuts it', [
  [128.50, 38.65], [129.3, 38.1], [131.2, 37.8], [132.1, 37.5], [132.0, 37.0], [130.2, 36.8], [129.9, 35.6], [129.1, 34.8], [128.6, 34.3], [127.6, 33.7], [127.2, 33.0], [125.9, 33.0], [124.8, 34.0], [124.9, 35.5], [125.5, 36.8], [125.2, 37.4], [124.4, 37.6], end(WATERS)]);
const SEA_N = est('the open sea, and the far bank of the Yalu and the Tumen, which bound North Korea: the coast and the land of the two Koreas cut it', [
  end(WATERS), [124.0, 38.3], [124.3, 39.2], [123.9, 39.6], [124.0, 40.3], [124.9, 40.75], [125.9, 41.25], [126.4, 41.85], [126.9, 42.0], [127.3, 41.7], [127.8, 41.7], [127.8, 42.3], [128.8, 42.3], [129.1, 42.6], [129.6, 42.7], [129.7, 43.2], [130.3, 43.2], [130.6, 42.8], [131.0, 42.5], [130.9, 42.0], [130.2, 41.4], [130.1, 40.6], [129.2, 40.1], [128.9, 39.4], [129.0, 38.6]]);
const COAST_S = est('the sea off the mainland of the south, where the zone of the south lies on top: the coast cuts it', [
  end(SEA_N), [128.90, 38.20], [129.30, 37.60], [129.60, 37.10], [129.65, 36.50], [129.75, 36.00], [129.55, 35.45], [129.30, 35.05], [128.90, 34.90], [128.50, 34.60], [128.00, 34.55], [127.50, 34.25], [126.60, 34.20], [126.05, 34.30], [126.00, 35.00], [126.20, 35.50], [126.20, 36.00], [126.05, 36.50], [126.00, 36.95], [126.10, 37.35], start(WATERS)]);

// ---------------------------------------------------------------------------------------------------------------
// The front from west to east. Where a hill changes hands, one line stands for each side of the change
const IMJIN = est('from the mouth of the Imjin past Panmunjom, which stays just in front of the line as the place of the talks, to the marines\' main line before Carson. Kaesong is northern (050.91) and Munsan southern (050.84)' + NO_LINE, [
  end(ESTUARY), [126.674, 37.870], [126.668, 37.910], [126.6715, 37.943], [126.684, 37.950], [126.705, 37.954], [126.740, 37.970], [126.765, 37.985], [126.775, 37.990]]);
const NEV = 'the outposts in front of the main line, ten miles northeast of Panmunjom, Carson on the left, Reno farthest forward, Vegas on the right (020.42): ';
const NEVADA = est(NEV + 'round all three. The ground between them and the main line lies inside, with Hill 47 southeast of Carson, where Chinese squads stand on the night of 26 March in Meid (gutenberg.org-cache-epub-65011, lines 11516 and 11924-11931) and where Elko is set up only after the loss of Reno (lines 12987-12992): the hill is not cut out, as the sources give patrols on it and no Chinese line, and no zone before 31 March 1953 is tested on it' + NO_LINE, [end(IMJIN), [126.779, 38.001], [126.781, 38.006], [126.788, 38.010], [126.793, 38.0135], [126.799, 38.012], [126.806, 38.0110], [126.809, 38.005], [126.810, 37.9985]]);
const NEVADA_NO_RENO = est(NEV + 'round Carson and Vegas, and Elko, the new outpost on Hill 47 southeast of Carson in Meid, with Reno Chinese (020.46, 030.39)' + NO_LINE, [end(IMJIN), [126.779, 38.001], [126.781, 38.006], [126.789, 38.0070], [126.798, 38.0070], [126.802, 38.0105], [126.806, 38.0110], [126.809, 38.005], end(NEVADA)]);
const NEVADA_LOST = est('the main line behind Carson, Elko and Vegas, all three Chinese (030.47). Elko stood 765 yards before it, in Meid' + NO_LINE, [end(IMJIN), [126.788, 37.993], [126.799, 37.996], end(NEVADA)]);
const BERLIN = est('round Berlin and East Berlin, 325 yards before the main line (050.50)' + NO_LINE, [end(NEVADA), [126.811, 38.005], [126.8155, 38.006], [126.8215, 38.006], [126.825, 38.0045]]);
const BERLIN_LOST = est('the main line behind Berlin and East Berlin, which are lost (050.52), in front of Hill 119, Boulder City (050.55)' + NO_LINE, [end(NEVADA), [126.8175, 37.9997], [126.823, 38.0002], end(BERLIN)]);
const HOOK = est('round Hill 111, where the Commonwealth Division began (050.55), and the Hook with Ronson and Warsaw, its outposts (010.72, 010.76), 275 yards west and about 600 yards northeast of it in Meid, then past Hill 146 to the Samichon' + NO_LINE, [
  end(BERLIN), [126.827, 38.010], [126.828, 38.020], [126.831, 38.029], [126.838, 38.034], [126.848, 38.0365], [126.855, 38.030], [126.862, 38.030]]);
const HILL187 = est('the Canadian position between the Samichon and the Imjin: Hill 97 at the western tip, Hill 123 and Hill 187, facing the Samichon (030.3), with Hill 166 across the valley Chinese (030.4); then in front of Hill 355, which the Canadians hold in October 1952 (Canadian official history, DA3-4965E, lines 9499-9524), with its saddle to Hill 227 in the west, and between Outpost Kelly, which the Chinese keep after 24 September 1952 (Hermes, archive.org-download-cmh-pub-20-3, lines 29182-29188 and 29515-29535), and Hill 105. Hill 355 and Kelly are placed from Map 7 of Hermes, page 381' + NO_LINE, [
  end(HOOK), [126.866, 38.045], [126.873, 38.055], [126.890, 38.061], [126.902, 38.075], [126.907, 38.095], [126.910, 38.110], [126.923, 38.1145], [126.938, 38.1335], [126.9455, 38.1385]]);
const NORI = est('round both halves of the Nori ridge, before 11 December 1952 (020.2), to the west bank of the Imjin at its first horseshoe turn, where Hermes and his Map 7 have the ridge (archive.org-download-cmh-pub-20-3, lines 36925-36938)' + NO_LINE, [end(HILL187), [126.952, 38.1425], [126.956, 38.1485], [126.961, 38.1505], [126.9665, 38.1488]]);
const NORI_LOST = est('between Big Nori, which is not won back, and Little Nori (020.6, 020.7), with Hill 105 and Hill Betty southern' + NO_LINE, [end(HILL187), [126.952, 38.1415], [126.957, 38.1428], [126.9598, 38.1450], [126.9622, 38.1472], end(NORI)]);
const TO_BALDY = est('from the Nori ridge up the Imjin and north to the foot of Old Baldy, in front of the outposts Hannah, Bak, Hill 179 and Queen on the east bank, which the South Korean 1st Division holds until the Chinese take them from 25 to 28 June 1953 (Hermes, archive.org-download-cmh-pub-20-3, lines 45997-46046; placed from his Map 7): no claim has that loss, and the line is not drawn back for it; then in front of the outpost Dale (020.69), which Marshall has 330 yards before the main line, facing Hill 222, with Old Baldy in sight to the northeast of that hill (porkchophillthea011690mbp, lines 1621-1652); its point is inferred from that. No claim names a hill between, and the line bends west towards the border of today between the two Koreas, as the demarcation line followed the line on which the armies stood (050.90)', [end(NORI), [126.9569, 38.1535], [126.948, 38.159], [126.950, 38.175], [126.958, 38.188], [126.968, 38.200], [126.974, 38.213], [126.987, 38.221]]);
const BALDY = est('round Old Baldy, held until the end of March 1953 (020.30, 020.31)' + NO_LINE, [end(TO_BALDY), [126.990, 38.235], [127.000, 38.2390], [127.008, 38.2375], [127.012, 38.2340]]);
const BALDY_LOST = est('behind Old Baldy, given up in the night of 25 to 26 March 1953 (020.35), with Westview to the southeast southern (020.34)' + NO_LINE, [end(TO_BALDY), [127.000, 38.2235], [127.0075, 38.2270], end(BALDY)]);
const PORKCHOP = est('round Pork Chop, which stood out in front of the line, with Hasakkol and Pokkae Chinese (020.56)' + NO_LINE, [end(BALDY), [127.013, 38.243], [127.0195, 38.2465], [127.0265, 38.2445], [127.031, 38.236]]);
const PORKCHOP_PART = est('across Pork Chop: the western end, the north slope and a part of the crest Chinese, the centre and the east American (040.57, 040.59, 040.63)' + NO_LINE, [end(BALDY), [127.0165, 38.2355], [127.0178, 38.2415], [127.0205, 38.2422], [127.0265, 38.2420], end(PORKCHOP)]);
const PORKCHOP_LOST = est('behind Pork Chop, left on 11 July 1953 (040.70, 040.72), with Hill 200 and Hill 347 behind it American (020.56)' + NO_LINE, [end(BALDY), [127.021, 38.2345], end(PORKCHOP)]);
const ARROWHEAD = est('past Pokkae, which is Chinese (020.56), and round the outposts Arsenal (020.69) and Eerie, both garrisoned by Americans in Marshall (porkchophillthea011690mbp, lines 7861-7864), on the southern tip of T-Bone Hill, about two miles northeast of Pork Chop, Arsenal about 600 yards north of Eerie, in Hermes (archive.org-download-cmh-pub-20-3, lines 37113-37120); then between Arsenal and Spud Hill, which is Chinese (020.28) and 1,300 yards north of Eerie in Hermes (lines 37377-37379), and round Arrowhead (010.3)' + NO_LINE, [
  end(PORKCHOP), [127.040, 38.243], [127.0415, 38.255], [127.0405, 38.2675], [127.045, 38.2700], [127.0495, 38.2680], [127.0530, 38.2570], [127.063, 38.2560], [127.077, 38.266], [127.090, 38.283], [127.097, 38.291], [127.110, 38.293]]);
const WHITE = est('round White Horse, a hill mass two miles long from northwest to southeast, its crest and northwest end southern (010.10, 010.21, 010.25)' + NO_LINE, [end(ARROWHEAD), [127.120, 38.306], [127.135, 38.310], [127.150, 38.304], [127.160, 38.297]]);
const WHITE_LOST = est('below the crest of White Horse, which falls in the night of 11 October (010.23): the southern slopes stay southern, as the counter-attack passes through the 29th Regiment on the hill (010.24)' + NO_LINE, [end(ARROWHEAD), [127.125, 38.291], [127.138, 38.2870], [127.150, 38.2860], [127.157, 38.289], end(WHITE)]);
const PLAIN = est('across the plain north of Cheorwon, with the town and its roads southern, which the hold on White Horse keeps for the US IX Corps (010.10)' + NO_LINE, [end(WHITE), [127.190, 38.300], [127.225, 38.303], [127.240, 38.308]]);
const HILL391 = est('round Hill 391, where the South Korean 9th Division has outposts (010.93), and the height south of it, more than a mile in front of the main line (010.59)' + NO_LINE, [end(PLAIN), [127.243, 38.336], [127.249, 38.345], [127.260, 38.345], [127.265, 38.334], [127.266, 38.312]]);
const JACKSON = est('round Jackson Heights, held from 25 to 27 October 1952 (010.60, 010.63), with Hill 391 just north of it Chinese' + NO_LINE, [end(PLAIN), [127.245, 38.333], [127.249, 38.3365], [127.259, 38.3365], [127.263, 38.332], end(HILL391)]);
const LOST391 = est('the main line more than a mile behind Jackson Heights (010.59), with Hill 391 and the height northern (010.93, 040.21)' + NO_LINE, [end(PLAIN), [127.253, 38.311], end(HILL391)]);
const HARRY = est('round Outpost Harry, some 400 metres in front of the main line, and 300 to 350 metres south of Star Hill, which the Chinese held (040.20), then along the main line north of Gimhwa' + NO_LINE, [
  end(HILL391), [127.285, 38.3145], [127.2885, 38.3198], [127.2975, 38.3198], [127.301, 38.3145], [127.330, 38.313], [127.380, 38.312], [127.430, 38.314], [127.455, 38.3165]]);
const TRIANGLE_LOST = est('the main line just south of Triangle Hill, where the two sides stood 200 yards apart (010.29)' + NO_LINE, [end(HARRY), [127.466, 38.3188], [127.478, 38.3180]]);
const TRIANGLE = est('round Hill 598, Sandy Ridge and Jane Russell Hill (010.41, 010.46, 010.47), with Pike\'s Peak at the end of the left arm Chinese (010.50)' + NO_LINE, [end(HARRY), [127.458, 38.324], [127.463, 38.3265], [127.4665, 38.3365], [127.4735, 38.3365], [127.4745, 38.325], end(TRIANGLE_LOST)]);
const SNIPER_LOST = est('the main line just south of Sniper Ridge, which the Chinese hold (010.29, 050.12)' + NO_LINE, [end(TRIANGLE_LOST), [127.492, 38.321], [127.505, 38.325]]);
const SNIPER = est('round the southern end of Sniper Ridge with Pinpoint Hill and the Dolbawi ridge, Hill Y farther north Chinese (010.99, 010.101)' + NO_LINE, [end(TRIANGLE_LOST), [127.4815, 38.328], [127.484, 38.335], [127.492, 38.335], [127.497, 38.328], end(SNIPER_LOST)]);

// The Kumsong bulge
const BULGE = '. The claims give the bulge by its course alone: from three miles northeast of Gimhwa to the hills south of Kumsong, ten miles level to the east, and southeast to Mundung-ni (040.3)';
const BULGE_W = est('the west side of the bulge, in front of the hills south of Juja-dong and west of Haengjeong, Hill 424.2 and Jiaoyanshan, which no claim places' + BULGE, [end(SNIPER_LOST), [127.530, 38.345], [127.560, 38.375], [127.590, 38.397], [127.615, 38.402]]);
const KEHURI = est('round the South Hill of Kehuri, on the part of the line that the South Korean 8th Division held: no source gives its place (030.21), and it is set at the top of the bulge', [end(BULGE_W), [127.625, 38.412], [127.645, 38.412], [127.655, 38.402]]);
const KEHURI_LOST = est('behind the South Hill of Kehuri, which is lost (030.18, 030.20): no source gives its place (030.21)', [end(BULGE_W), [127.635, 38.4015], end(KEHURI)]);
const BULGE_N = est('the level stretch south of Kumsong' + BULGE, [end(KEHURI), [127.705, 38.405]]);
const BULGE_E = est('the Capitol Hill sector, the Bukhan, and Hills 973 and 882 ten miles northwest of Heartbreak Ridge (040.7), to the front of Christmas Hill' + BULGE, [end(BULGE_N), [127.760, 38.408], [127.795, 38.409], [127.830, 38.396], [127.865, 38.380], [127.890, 38.363], [127.910, 38.343]]);
const CHRISTMAS = est('from the front of Christmas Hill, which stays southern, to Mundung-ni (040.3). Hermes has the sector of that hill four miles southeast of Hill 882 (archive.org-download-cmh-pub-20-3, lines 45640-45653), and the South Koreans still hold Hill 1220 there on 4 July (lines 46130-46135); the point of the hill is inferred from that distance' + NO_LINE, [end(BULGE_E), [127.930, 38.320]]);
// the Bukhan, to which the 5th Division was driven back, in three reaches: to the strip of 14 July, to the mouth of the
// Kumsong River, and round the bend where it turns sharply east
const BUK_UP = src('040.11', BUKHAN, [127.759, 38.373], [127.755, 38.366]);
const BUK_MID = src('040.11', BUKHAN, end(BUK_UP), [127.755, 38.353]);
const BUK_LOW = src('040.11', BUKHAN, end(BUK_MID), [127.7905, 38.3355]);
const BULGE_JUNE = est('the new line of the South Korean 8th Division in the Capitol Hill sector, some three kilometres behind the old one (040.12, 040.14), to the Bukhan; where the strip begins is inferred', [end(BULGE_N), [127.715, 38.385], [127.740, 38.379], start(BUK_UP)]);
const EAST_BANK = est('from the bend of the Bukhan, where the 5th Division stood (040.11), east behind Hills 973 and 882, which are Chinese (040.7), to the front of Christmas Hill, which stays southern: the two hills lie on the main ridge that leads to Hill 1220 from the west (Hermes, archive.org-download-cmh-pub-20-3, lines 45640-45663). It runs some three kilometres behind the old line (040.14) but for the corner by the river, where the line goes back to the bend. Hill 938, just northwest of Hill 1220, falls after 26 June in Hermes (lines 46086-46115), and no source gives its point; the line between the named hills is inferred', [end(BUK_LOW), [127.800, 38.347], [127.815, 38.3530], [127.835, 38.3555], [127.870, 38.3540], [127.890, 38.3490], end(BULGE_E)]);
const STRIP_14 = est('up to a kilometre behind the front of the bulge, as far as the Chinese were by midnight (050.15), with the middle and east peaks of Jiaoyanshan (050.17) and the hills the 24th Army took (050.97) in front of it; that the strip runs along the whole front is inferred', [
  end(SNIPER_LOST), [127.516, 38.3255], [127.540, 38.342], [127.569, 38.368], [127.597, 38.388], [127.630, 38.3915], [127.660, 38.393], [127.696, 38.395], [127.708, 38.377], [127.735, 38.370], start(BUK_MID)]);
const LINE_15 = est('south of the high ground on the south side of the Kumsong River, which the South Koreans attack to win back (050.39, 050.40): about 9.5 kilometres behind the front of the bulge, as far as the Chinese came by dusk on 14 July (050.23)' + NO_LINE, [
  end(SNIPER_LOST), [127.550, 38.316], [127.620, 38.311], [127.700, 38.313], [127.750, 38.324], [127.775, 38.331], end(BUK_LOW)]);
const KUM = src('050.44', KUMSONG, [127.684, 38.331], [127.755, 38.353]);             // the line of the II Corps from 20 July
const KUM_W = est('from Sniper Ridge to the Kumsong River where it turns east along the base of the bulge: the South Korean attack went towards the river east of Gimhwa (050.39), and where the front leaves it in the west is inferred', [end(SNIPER_LOST), [127.560, 38.322], [127.620, 38.324], start(KUM)]);

// The east
const PUNCHBOWL = est('north of Heartbreak Ridge and the Punchbowl, both inferred to be southern, as the south held Hill 812 four miles northeast of the Punchbowl (030.53, 030.55)' + NO_LINE, [end(CHRISTMAS), [127.970, 38.327], [128.015, 38.329], [128.060, 38.322], [128.110, 38.334], [128.177, 38.343]]);
const HILL812 = est('round Hill 812 (030.55)' + NO_LINE, [end(PUNCHBOWL), [128.183, 38.351], [128.194, 38.351], [128.200, 38.345]]);
const TOP812 = est('round the top of Hill 812, which the North Koreans hold (030.53), while the positions beside the hill are joined up and southern (030.57)' + NO_LINE, [end(PUNCHBOWL), [128.183, 38.348], [128.1865, 38.3475], [128.1865, 38.3430], [128.1905, 38.3430], [128.1905, 38.3475], [128.195, 38.348], end(HILL812)]);
const NAM = est('from Hill 812 north to the hills behind Anchor Hill: no claim names a hill between, and it follows the border of today between the two Koreas, as the demarcation line followed the line on which the armies stood (050.90)', [
  end(HILL812), [128.2243, 38.395], [128.2495, 38.4258], [128.2675, 38.4528], [128.2819, 38.4849], [128.2855, 38.5204], [128.2783, 38.5542], [128.2747, 38.571], [128.2819, 38.5845], [128.300, 38.597]]);
const ANCHOR = est('in front of Anchor Hill, less than four miles south of Kosong near the east coast (010.79, 030.61), and out to sea' + NO_LINE, [end(NAM), [128.307, 38.621], [128.318, 38.628], [128.345, 38.631], [128.373, 38.634], [128.400, 38.640], start(SEA_S)]);
const ANCHOR_LOST = est('behind Anchor Hill, which is lost (030.59, 030.60), with Hills 268 and 345, less than two miles south of it (010.81), southern, and out to sea' + NO_LINE, [end(NAM), [128.318, 38.607], [128.345, 38.610], [128.373, 38.614], [128.400, 38.625], start(SEA_S)]);

// ---------------------------------------------------------------------------------------------------------------
// The places of the tests: what a day's zone must hold, and what it must leave out
const P = {
  seoul: [126.98, 37.57], munsan: [126.79, 37.855], busan: [129.04, 35.10], masan: [128.57, 35.20], nonsan: [127.10, 36.20], gwangju: [126.85, 35.16], geoje: [128.62, 34.88], bongam: [128.53, 34.73], jeju: [126.55, 33.38], ulleung: [130.87, 37.50], ganghwa: [126.45, 37.72], baengnyeong: [124.68, 37.96], yeonpyeong: [125.695, 37.665],
  cheorwon: [127.203, 38.254], gimhwa: [127.46, 38.29], punchbowl: [128.135, 38.283], heartbreak: [128.01, 38.315],
  kaesong: [126.555, 37.97], panmunjom: [126.665, 37.96], panmunjomEast: [126.677, 37.956], pyongyang: [125.75, 39.02], toksan: [125.87, 39.30], yonan: [126.16, 37.91], ongjin: [125.36, 37.93], kumsong: [127.61, 38.43], kosong: [128.32, 38.665], osongsan: [127.50, 38.37],
  carson: [126.785, 38.003], elko: [126.788, 38.000], reno: [126.794, 38.010], vegas: [126.804, 38.007], nevadaCard: [126.798, 38.005], ungok: [126.773, 38.006], hill67: [126.780, 38.013], hill190: [126.797, 38.024], hill139: [126.8125, 38.008],
  berlin: [126.815, 38.0025], eastBerlin: [126.8205, 38.003], boulder: [126.818, 37.9975], hill111: [126.829, 38.003], hook: [126.8425, 38.0291], hookCard: [126.836, 38.023], ronson: [126.8335, 38.0285], warsaw: [126.847, 38.033], hill146: [126.852, 38.020], hill121: [126.838, 38.010],
  hill187: [126.897, 38.050], hill97: [126.878, 38.048], hill123: [126.883, 38.049], canadians: [126.887, 38.049], hill166: [126.852, 38.065],
  bigNori: [126.960, 38.147], littleNori: [126.962, 38.145], hill69: [126.9651, 38.145], betty: [126.957, 38.1367], hill105: [126.947, 38.137], hill355: [126.918, 38.107], kelly: [126.944, 38.140],
  baldy: [127.0036, 38.2286], baldyCard: [127.002, 38.232], westview: [127.011, 38.223], porkchop: [127.0194, 38.2414], porkchopEast: [127.024, 38.240], porkchopWest: [127.0155, 38.240], porkchopNorth: [127.021, 38.244], hill200: [127.029, 38.230], hill347: [127.024, 38.221], hasakkol: [127.014, 38.254], pokkae: [127.036, 38.250], spud: [127.050, 38.2728], eerie: [127.0455, 38.2620], arsenal: [127.0455, 38.2670], dale: [126.984, 38.2170],
  arrowhead: [127.100, 38.284], white: [127.150, 38.290], whiteNorthwest: [127.130, 38.303], whiteSlope: [127.147, 38.2835], pongnae: [127.195, 38.360], jackson: [127.254, 38.333], hill391: [127.254, 38.3405], camelBack: [127.236, 38.352], harry: [127.2931, 38.3184], star: [127.2931, 38.3214],
  triangle: [127.4644, 38.3214], sandy: [127.469, 38.327], jane: [127.470, 38.333], pike: [127.457, 38.333], pinpoint: [127.488, 38.331], hillY: [127.488, 38.340],
  jiaoyan: [127.630, 38.393], kehuri: [127.635, 38.4068], bulge: [127.655, 38.360], south: [127.660, 38.327], capitol: [127.760, 38.400], hill973: [127.835, 38.382], hill882: [127.850, 38.377], christmas: [127.902, 38.336], bend: [127.770, 38.335],
  hill812: [128.1885, 38.345], beside812: [128.1945, 38.345], anchor: [128.330, 38.619], anchorJune: [128.325, 38.619], hill268: [128.322, 38.595], hill345: [128.343, 38.594],
};
const pick = names => Object.fromEntries(names.trim().split(/\s+/).map(n => { if (!P[n]) throw new Error(`no place ${n}`); return [n, P[n]]; }));

// ---------------------------------------------------------------------------------------------------------------
// The north, whole, and the stages of the south
const NORTH = z.region(WATERS, SEA_N, COAST_S);
z.zone('north-korea-1952', { family: 'north-korea', name: 'North Korea' }, NORTH, {
  inside: pick('pyongyang toksan kaesong yonan ongjin panmunjom kumsong kosong osongsan hill166 star spud hasakkol pokkae triangle pinpoint hill973 anchor hill812'),
  outside: pick('jeju ulleung baengnyeong yeonpyeong') });

// the front of 6 October 1952, piece by piece; a stage gives the pieces that have changed
const FIRST = { nevada: [NEVADA], berlin: [BERLIN], nori: [NORI], baldy: [BALDY], porkchop: [PORKCHOP], white: [WHITE], hill391: [HILL391], triangle: [TRIANGLE_LOST], sniper: [SNIPER_LOST], bulge: [BULGE_W, KEHURI, BULGE_N, BULGE_E, CHRISTMAS], hill812: [HILL812], anchor: [ANCHOR] };
const frontOf = f => [IMJIN, ...f.nevada, ...f.berlin, HOOK, HILL187, ...f.nori, TO_BALDY, ...f.baldy, ...f.porkchop, ARROWHEAD, ...f.white, PLAIN, ...f.hill391, HARRY, ...f.triangle, ...f.sniper, ...f.bulge, PUNCHBOWL, ...f.hill812, NAM, ...f.anchor];
const ALWAYS = 'seoul munsan busan masan nonsan gwangju geoje bongam jeju ulleung ganghwa baengnyeong yeonpyeong cheorwon gimhwa punchbowl heartbreak boulder hill111 hook hookCard ronson warsaw hill146 hill121 hill187 hill97 hill123 canadians littleNori hill69 betty hill105 hill355 westview hill200 hill347 arrowhead dale eerie arsenal whiteSlope harry christmas beside812 hill268 hill345 ';
const NEVER = 'kaesong panmunjom panmunjomEast pyongyang toksan yonan ongjin kumsong kosong osongsan ungok hill67 hill190 hill139 hill166 kelly hasakkol pokkae spud pongnae camelBack star pike hillY ';
// the places that change hands: each stage says which it holds, and the rest are tested as northern. Elko does not
// exist before the loss of Reno, and until it is won no stage is tested on it
const CHANGING = 'carson elko reno vegas nevadaCard berlin eastBerlin bigNori baldy baldyCard porkchop porkchopEast porkchopWest porkchopNorth white whiteNorthwest jackson hill391 triangle sandy jane pinpoint jiaoyan kehuri bulge south capitol hill973 hill882 bend hill812 anchor anchorJune'.split(' ');
let now = { ...FIRST }, set = new Set(CHANGING.filter(p => p !== 'elko')), held = new Set(CHANGING.filter(p => !'triangle sandy jane pinpoint elko'.split(' ').includes(p)));
function south(day, change, { lost = '', won = '' } = {}) {
  now = { ...now, ...change };
  for (const p of lost.split(' ').filter(Boolean)) { if (!held.delete(p)) throw new Error(`${day}: ${p} is not held`); }
  for (const p of won.split(' ').filter(Boolean)) { held.add(p); set.add(p); }
  z.zone(`south-korea-${day}`, { family: 'south-korea', name: 'South Korea' }, z.region(ESTUARY, ...frontOf(now), SEA_S, back(WATERS)), {
    inside: pick(ALWAYS + [...held].join(' ')), outside: pick(NEVER + CHANGING.filter(p => set.has(p) && !held.has(p)).join(' ')) });
}
south('1952-10-06', {});
south('1952-10-12', { white: [WHITE_LOST] }, { lost: 'white whiteNorthwest' });
south('1952-10-14', { white: [WHITE], hill391: [LOST391] }, { won: 'white whiteNorthwest', lost: 'hill391 jackson' });
south('1952-10-25', { hill391: [JACKSON], triangle: [TRIANGLE], sniper: [SNIPER] }, { won: 'jackson triangle sandy jane pinpoint' });
south('1952-11-09', { hill391: [LOST391], triangle: [TRIANGLE_LOST] }, { lost: 'jackson triangle sandy jane' });
south('1952-12-14', { nori: [NORI_LOST] }, { lost: 'bigNori' });
south('1953-03-26', { baldy: [BALDY_LOST] }, { lost: 'baldy baldyCard' });
south('1953-03-31', { nevada: [NEVADA_NO_RENO] }, { lost: 'reno', won: 'elko' });
south('1953-05-14', { bulge: [BULGE_W, KEHURI_LOST, BULGE_N, BULGE_E, CHRISTMAS] }, { lost: 'kehuri' });
south('1953-05-30', { nevada: [NEVADA_LOST] }, { lost: 'carson elko vegas nevadaCard' });
south('1953-06-02', { hill812: [TOP812] }, { lost: 'hill812' });
south('1953-06-05', { anchor: [ANCHOR_LOST] }, { lost: 'anchor anchorJune' });
south('1953-06-18', { bulge: [BULGE_W, KEHURI_LOST, BULGE_N, BULGE_JUNE, BUK_UP, BUK_MID, BUK_LOW, EAST_BANK, CHRISTMAS] }, { lost: 'capitol hill973 hill882' });
south('1953-07-07', { porkchop: [PORKCHOP_PART] }, { lost: 'porkchopWest porkchopNorth' });
south('1953-07-13', { porkchop: [PORKCHOP_LOST] }, { lost: 'porkchop porkchopEast' });
south('1953-07-14', { sniper: [SNIPER_LOST], bulge: [STRIP_14, BUK_MID, BUK_LOW, EAST_BANK, CHRISTMAS] }, { lost: 'pinpoint jiaoyan' });
south('1953-07-15', { bulge: [LINE_15, EAST_BANK, CHRISTMAS] }, { lost: 'bulge south bend' });
south('1953-07-19', { bulge: [KUM_W, KUM, BUK_LOW, EAST_BANK, CHRISTMAS] }, { won: 'south bend' });
south('1953-07-20', { berlin: [BERLIN_LOST] }, { lost: 'berlin eastBerlin' });

// ---------------------------------------------------------------------------------------------------------------
// The demilitarized zone: two kilometres to each side of the last front, which the demarcation line followed
const LAST = frontOf(now);
const demarcation = LAST.flatMap(l => l.points).filter((p, i, all) => !i || p[0] !== all[i - 1][0] || p[1] !== all[i - 1][1]);
const strip = z.turf.simplify(z.turf.buffer(z.turf.lineString(demarcation), 2, { units: 'kilometers' }), { tolerance: 0.0005, highQuality: true });
if (strip.geometry.type !== 'Polygon') throw new Error('the strip along the demarcation line is not one piece');
const EDGE = est('two kilometres to each side of the demarcation line (050.77), which followed the line on which the armies stood at the end (050.90): measured from the front of 20 July 1953, whose course between the named hills is inferred', strip.geometry.coordinates[0].slice(0, -1));
z.zone('demilitarized-zone-1953', { family: 'demilitarized', name: 'The demilitarized zone' }, z.region(EDGE), {
  inside: pick('panmunjom panmunjomEast hook boulder'), outside: pick('kaesong munsan seoul pyongyang cheorwon gimhwa punchbowl kumsong kosong yonan') });

// ---------------------------------------------------------------------------------------------------------------
// The ground gained against the border of June 1950: between the 38th parallel and the demarcation line
// Both run on to the demarcation line, under the demilitarized zone, which cuts them
const CROSS = [126.8228, 38];   // where the last front crosses the parallel, between Boulder City and Hill 111
const P_WEST = src('050.91', [CROSS, [124.80, 38]]), P_EAST = src('050.91', [[129.30, 38], CROSS]);
const WATERS_IN = est('the sea off Ongjin and Yonan, as for the north: Yeonpyeong, Daecheong and Baengnyeong stay outside', [[124.80, 38], ...WATERS.points.slice(0, 8).reverse()]);
const at = demarcation.findIndex(p => p[1] >= 38 && p[0] > 126.81);
const FRONT_WHY = 'the demarcation line, which followed the last front (050.90), ';
const FRONT_W = est(FRONT_WHY + 'from the mouth of the Imjin to the 38th parallel; the demilitarized zone lies over it', [...demarcation.slice(0, at), CROSS]);
const FRONT_E = est(FRONT_WHY + 'from the 38th parallel to the east coast; the demilitarized zone lies over it', [CROSS, ...demarcation.slice(at)]);
const SEA_E = est('the open sea off the east coast north of the 38th parallel: the coast cuts it', [end(FRONT_E), start(P_EAST)]);
z.zone('north-gained-1953', { family: 'north-gained', name: 'Gained by North Korea' }, z.region(P_WEST, WATERS_IN, ESTUARY, FRONT_W), {
  inside: pick('kaesong yonan ongjin'), outside: pick('munsan seoul baengnyeong yeonpyeong ganghwa cheorwon pyongyang') });
z.zone('south-gained-1953', { family: 'south-gained', name: 'Gained by South Korea' }, z.region(FRONT_E, SEA_E, P_EAST), {
  inside: pick('cheorwon gimhwa punchbowl heartbreak'), outside: pick('kaesong munsan seoul kumsong kosong') });

z.write();
