// The zones of singapore, each drawn whole, as content/singapore/.plan/map-design.yaml gives them. Run from the repo root:
//   node content/singapore/.plans/zones.mjs
// It writes content/singapore/shared/zones/<id>.geojson and the manifest content/singapore/.plan/ground.yaml.
// dutch-indies-1941 and singapore-1965 are entries of shared/zones.yaml: they take the outlines of dutch-indies-1914
// and singapore-state-1959 (same_as in the map design).
//
// Most of these zones are islands or coasts, so most lines run through open water and the build cuts them to the
// shore. The shore is the modern one, as no source read gives an older one. The land borders are those of today
// where no claim gives a line. The Johor Strait is one line in four parts, which Johor, the peninsula and every zone
// of the island share, so that no two of them overlap or part there.
//
// How the zones fit. The zones of japan (priority 1) lie over british-malaya-1941 and siam-1941, which stay whole,
// and the British strip of 1819 (3) lies over johor-1819 (4): the build trims the zone below along the edge above.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('singapore');
const end = l => l.points.at(-1), start = l => l.points[0];

// ---------------------------------------------------------------------------------------------------------------
// The waters round Singapore Island
const JS_WHY = 'the Johor Strait, midway between the island and Johor: the water parts the two, and both shores cut the zones';
const W = [103.595, 1.245], A = [103.632, 1.345], B = [103.722, 1.442], C = [103.785, 1.452], E = [104.07, 1.355], M = [104.1, 1.3];
const JS1 = z.est(JS_WHY + ' (from its west mouth to the south end of the landing coast of 1942)', [W, [103.605, 1.31], A]);
const JS2 = z.est(JS_WHY + ' (off the landing coast of 030.32, to the mouth of the Kranji River)', [A, [103.655, 1.388], [103.688, 1.434], B]);
const JS3 = z.est(JS_WHY + ' (at the causeway of 030.25 and 030.35)', [B, [103.76, 1.441], C]);
const JS4 = z.est(JS_WHY + ' (east of the causeway, north of Ubin and Tekong)', [C, [103.82, 1.462], [103.85, 1.456], [103.9, 1.43], [103.935, 1.417], [103.975, 1.413], [104.01, 1.432], [104.045, 1.438], [104.075, 1.425], [104.095, 1.4], [104.092, 1.375], E]);
const MOUTH = z.est('the east mouth of the Johor Strait, open water between Changi and Pengerang', [E, M]);
const PW = [103.74, 1.14];
const SS_WHY = 'the Strait of Singapore, "the line between them" of 020.29, with the islets close to the island on its north side (020.31): no source gives a course in the water, so it is drawn midway';
const SS1 = z.est(SS_WHY + ' (west part)', [W, [103.64, 1.17], PW]);
const SS2 = z.est(SS_WHY + ' (east part)', [PW, [103.85, 1.168], [103.93, 1.215], [104.04, 1.25], M]);
const ISLAND = z.region(JS1, JS2, JS3, JS4, MOUTH, z.back(SS2), z.back(SS1));

// ---------------------------------------------------------------------------------------------------------------
// The peninsula. No claim gives the border with Siam, so today's is taken (map design), in two parts in the
// hills north-east of Grik, where the front of January 1942 leaves it
const TM = z.border('Malaysia', 'Thailand')[0];
const cut = TM.reduce((b, p, i) => Math.hypot(p[0] - 101.24, p[1] - 5.74) < Math.hypot(TM[b][0] - 101.24, TM[b][1] - 5.74) ? i : b, 0);
const TM_WHY = 'today\'s border of Malaysia with Thailand: no claim gives the line between Malaya and Siam';
const TMW = z.est(TM_WHY + ' (west part, to the hills north-east of Grik)', TM.slice(0, cut + 1));
const TME = z.est(TM_WHY + ' (east part, to the sea by Kota Bharu)', TM.slice(cut));

const J1 = [102.5, 1.9], J2 = [104.8, 2.6], J3 = [104.67, 1.95], V1 = [100.95, 2.97], V2 = [100.45, 3.85], L = [99.5, 6.45];
const EAST_WHY = 'the open sea off the east coast of the peninsula: the coast cuts it';
const ES1 = z.est(EAST_WHY, [end(TME), [102.4, 6.5], [103.1, 6.1], [103.6, 5.3], [103.8, 4.5], [103.75, 3.4], [104.2, 3.1], J2]);
const ES2 = z.est(EAST_WHY + ' (Johor, to the Sedili River)', [J2, J3]);
const ES3 = z.est(EAST_WHY + ' (Johor, from the Sedili River to the strait)', [J3, [104.6, 1.6], [104.38, 1.3], [104.15, 1.25], M]);
const WEST_WHY = 'the open Strait of Malacca, between the peninsula and Sumatra: the coast cuts it';
const WS1 = z.est(WEST_WHY + ' (off Johor)', [W, [103.5, 1.22], [103.38, 1.25], [103.0, 1.5], J1]);
const WS2 = z.est(WEST_WHY + ' (off Malacca)', [J1, [102.0, 2.15], [101.6, 2.4], [101.1, 2.75], V1]);
const WS3 = z.est(WEST_WHY + ' (off Selangor)', [V1, [100.8, 3.4], V2]);
const WS4 = z.est(WEST_WHY + ' (off Perak, Penang and Kedah)', [V2, [100.3, 4.1], [100.1, 5.0], [99.95, 5.6], [99.55, 6.1], L]);
const LK = z.est('the water between Langkawi and the islands of Siam: today\'s border runs through it, and no claim gives one', [L, [99.72, 6.482], [99.95, 6.482], start(TMW)]);
const STRAIT_BACK = [z.back(MOUTH), z.back(JS4), z.back(JS3), z.back(JS2), z.back(JS1)];
const PENINSULA = z.region(TMW, TME, ES1, ES2, ES3, ...STRAIT_BACK, WS1, WS2, WS3, WS4, LK);

// Johor: the inland edge of today's state, in few points
const JOHOR_NOW = z.feature('johor').list.map(f => f.geometry).flatMap(g => g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map(p => p[0])).sort((a, b) => b.length - a.length)[0];
const ring = z.turf.lineString(JOHOR_NOW), KESANG = [102.5, 2.08], ENDAU = [103.63, 2.66];
let inland = z.turf.lineSlice(KESANG, ENDAU, ring).geometry.coordinates;
if (Math.min(...inland.map(p => p[1])) < 1.6) {                        // the slice went round by the coast: take the other way
  const at = q => z.turf.nearestPointOnLine(ring, q), [a, b] = [at(KESANG), at(ENDAU)].sort((p, q) => p.properties.location - q.properties.location);
  inland = [b.geometry.coordinates, ...JOHOR_NOW.slice(b.properties.index + 1), ...JOHOR_NOW.slice(1, a.properties.index + 1), a.geometry.coordinates];
}
if (inland[0][0] > inland.at(-1)[0]) inland = inland.slice().reverse();
const few = (pts, tolerance) => z.turf.simplify(z.turf.lineString(pts), { tolerance, highQuality: true }).geometry.coordinates;
const nearest = (pts, q) => pts.reduce((b, p, i) => Math.hypot(p[0] - q[0], p[1] - q[1]) < Math.hypot(pts[b][0] - q[0], pts[b][1] - q[1]) ? i : b, 0);
const tri = nearest(inland, [102.599, 2.422]);                       // where Johor, Malacca and Negeri Sembilan meet today
const JIN_WHY = 'the inland edge of Johor: how far it ran is in no claim. Today\'s state is taken, in few points, since a source of 020.29 speaks of "modern Johor under the British"';
const JINM = z.est(JIN_WHY + ' (west part, with Malacca)', [J1, ...few(inland.slice(0, tri + 1), 0.01)]);
const JIN = z.est(JIN_WHY + ' (north part)', [...few(inland.slice(tri), 0.03), [104.1, 2.67], J2]);
const JOHOR = z.region(JINM, JIN, ES2, ES3, ...STRAIT_BACK, WS1);
const J28 = z.est('the inland edge of the Johor of 1528: its capitals lay along the Johor River and Batu Sawar stood on it (010.40), and how far the land ran on both sides of the river is inferred', [C, [103.75, 1.6], [103.75, 1.85], [103.88, 1.98], [104.15, 1.98], J3]);
const JOHOR28 = z.region(J28, ES3, z.back(MOUTH), z.back(JS4));

// Penang and Malacca
const PENANG_ISLE = z.region(z.est('the water round the island of Penang, which Light took over in 1786 (020.22): its shore cuts the line', [[100.13, 5.24], [100.13, 5.5], [100.28, 5.505], [100.345, 5.47], [100.362, 5.42], [100.35, 5.35], [100.33, 5.26], [100.28, 5.23], [100.13, 5.24]]));
// Province Wellesley, on the mainland opposite, in the limits of 1800 and in those of 1867. The source of both is
// Braddell in One Hundred Years of Singapore, vol. 1, and no claim of the digest gives them, so every line is an est
const PW_SRC = 'One Hundred Years of Singapore, vol. 1';
const river = (name, a, b) => few(z.turf.lineSlice(a, b, z.turf.lineString(z.feature(name).list.map(f => f.geometry).flatMap(g => g.type === 'LineString' ? [g.coordinates] : g.coordinates).sort((p, q) => q.length - p.length)[0])).geometry.coordinates, 0.004);
const MUDA = [100.34, 5.577], KRIAN = [100.43, 5.166];
const westward = pts => pts[0][0] < pts.at(-1)[0] ? pts.slice().reverse() : pts, eastward = pts => westward(pts).slice().reverse();
const provWater = (from, to) => z.est('the water between the island of Penang and Province Wellesley: the shore cuts it', [from, [100.325, 5.18], [100.325, 5.3], [100.345, 5.37], [100.352, 5.42], [100.335, 5.46], [100.32, 5.56], to]);
const PROV00_N = z.est(`the north edge of Province Wellesley in the limits of 1800, along the Muda River (${PW_SRC})`, eastward(river('sungai-muda', MUDA, [100.402, 5.57])));
const PROV00_S = z.est(`the south edge of Province Wellesley in the limits of 1800, along the Krian River (${PW_SRC})`, westward(river('sungai-kerian', KRIAN, [100.467, 5.147])));
const PROV00_E = z.est(`the inland edge of Province Wellesley as ceded on 6 June 1800: "a mere strip of coast little more than three miles in width" from the Muda River to the Krian River (${PW_SRC}). No source gives its course, so it keeps that distance from the shore`, [end(PROV00_N), [100.432, 5.5], [100.427, 5.41], [100.453, 5.35], [100.48, 5.28], [100.47, 5.24], [100.48, 5.2], start(PROV00_S)]);
const PENANG = z.union(PENANG_ISLE, z.region(PROV00_N, PROV00_E, PROV00_S, provWater(end(PROV00_S), start(PROV00_N))));
const PROV67_WHY = `Province Wellesley in the limits of 1867, the year the Settlements became a crown colony. They were wider than those of 1800 and 1831, and lack the land south of the Krian River, added in 1874 (${PW_SRC})`;
const PROV67_N = z.est(PROV67_WHY + ': the north edge, along the Muda River', eastward(river('sungai-muda', MUDA, [100.545, 5.549])));
const PROV67_S = z.est(PROV67_WHY + ': the south edge, along the Krian River', westward(river('sungai-kerian', KRIAN, [100.549, 5.081])));
const PROV67_E = z.est(PROV67_WHY + ': the inland edge, which no source read gives, is that of today\'s state of Penang, in few points', [end(PROV67_N), [100.527, 5.529], [100.525, 5.469], [100.542, 5.264], [100.559, 5.147], start(PROV67_S)]);
const PENANG67 = z.union(PENANG_ISLE, z.region(PROV67_N, PROV67_E, PROV67_S, provWater(end(PROV67_S), start(PROV67_N))));
const MELAKA = z.feature('melaka').list.map(f => f.geometry).flatMap(g => g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map(p => p[0])).sort((a, b) => b.length - a.length)[0];
const LINGGI = nearest(MELAKA, [101.988, 2.391]), TRI = nearest(MELAKA, [102.599, 2.422]);
const MALACCA_IN = z.est(`the inland edge of the settlement of Malacca, which held Naning in its north part, about 240 square miles, fought over in 1831 and 1832 (${PW_SRC}): no source read gives its line, so that of today's state is taken, in few points`, [end(JINM), ...few(MELAKA.slice(Math.min(LINGGI, TRI), Math.max(LINGGI, TRI) + 1), 0.01).reverse().slice(1)]);
const MALACCA_LAND = z.region(JINM, MALACCA_IN, z.est('the open Strait of Malacca off the settlement of Malacca: the coast cuts it', [end(MALACCA_IN), [101.93, 2.33], [102.05, 2.2], [102.25, 2.05], J1]));
const MALACCA = z.town('Malacca with a small ground round it, under the Portuguese and then the Dutch: no claim gives how far the land behind the town was held (010.37, 020.1, 020.25)', [102.25, 2.2], 10);
const BENCOOLEN = z.town('Bencoolen, the Company\'s post on Sumatra (020.3, 020.26), with a small ground round it: no claim gives its limits', [102.27, -3.8], 12);

// The British strip of 1819: its two ends are the claim's, its depth is the mile of the source of 020.79
const SHORE19 = z.src('020.16', [[103.845, 1.271], [103.9, 1.3]]);
const MILE19 = z.est('about one mile inland of the shore of the town (020.16 and 020.79: "inland for about one mile"), the hill and the river mouth inside; no source gives its course', [end(SHORE19), [103.896, 1.316], [103.87, 1.32], [103.85, 1.311], [103.837, 1.296], [103.832, 1.28], start(SHORE19)]);
const STRIP = z.region(SHORE19, MILE19);

// Hong Kong: the land border of today, and the sea round it
const HKB = z.border('Hong Kong', 'China')[0];
const HONGKONG = z.diff(z.region(
  z.est('today\'s land border of Hong Kong with China: 020.65 has Hong Kong as British and gives no line', HKB),
  z.est('the bays and the open sea round Hong Kong: the shore cuts it', [HKB.at(-1), [114.03, 22.505], [113.97, 22.475], [113.89, 22.43], [113.82, 22.35], [113.82, 22.18], [113.9, 22.12], [114.3, 22.12], [114.48, 22.3], [114.45, 22.5], [114.33, 22.56], HKB[0]])), z.country('China'));

// ---------------------------------------------------------------------------------------------------------------
// Siam
const PLAIN_IN = z.est('round the plain of the lower Chao Phraya: no source gives the land of Siam, and the plain is inferred from Ayutthaya, the seat of the later kingdom (010.12, 010.30)', [[100.95, 13.25], [101.15, 13.6], [101.15, 14.2], [100.9, 15.0], [100.4, 15.45], [99.95, 15.4], [99.75, 14.7], [99.7, 13.8], [99.75, 13.1]]);
const GH1 = z.est('the south-west corner of the plain, where the coast road to Patani begins: inferred', [end(PLAIN_IN), [100.1, 13.1]]);
const GH2 = z.est('the head of the Gulf of Siam: the coast cuts it', [end(GH1), start(PLAIN_IN)]);
const PLAIN = z.region(PLAIN_IN, GH1, GH2);
const PAT_IN = z.est('the inland edge of the coast between Ayutthaya and its vassal Patani (010.30): the coast between the two is inferred, and no source gives a border', [start(GH1), [99.6, 12.2], [99.66, 11.8], [99.5, 11.4], [99.1, 10.7], [98.95, 9.9], [99.2, 9.0], [99.6, 8.5], [99.95, 7.8], [100.3, 7.1], [100.9, 6.65], [101.3, 6.5], [101.65, 6.75]]);
const PAT_SEA = z.est('the open Gulf of Siam off the coast from Patani to the plain: the coast cuts it', [end(PAT_IN), [101.7, 7.0], [101.2, 7.2], [100.8, 7.4], [100.5, 8.6], [100.3, 9.3], [100.2, 10.5], [100.25, 12.5], end(GH1)]);
const SIAM96 = z.union(PLAIN, z.region(PAT_IN, PAT_SEA, z.back(GH1)));

const one = (a, b) => z.border(a, b)[0];
const way = (pts, from) => Math.hypot(pts[0][0] - from[0], pts[0][1] - from[1]) <= Math.hypot(pts.at(-1)[0] - from[0], pts.at(-1)[1] - from[1]) ? pts : pts.slice().reverse();
const TH_WHY = n => `today's border of Thailand with ${n}: the claims put Singora and Patani in Siam and give no border of it`;
const TKH = z.est(TH_WHY('Cambodia'), way(one('Thailand', 'Cambodia'), [102.91, 11.65]));
const TLA = z.est(TH_WHY('Laos'), way(one('Thailand', 'Laos'), end(TKH)));
const TMM = z.est(TH_WHY('Burma'), way(one('Thailand', 'Myanmar'), end(TLA)));
const THAILAND = z.region(TMW, TME,
  z.est('the open Gulf of Siam: the coast cuts it', [end(TME), [102.2, 6.7], [101.6, 7.4], [101.0, 9.0], [101.2, 11.5], [102.45, 11.4], [102.8, 11.5], start(TKH)]),
  TKH, TLA, TMM,
  z.est('the open Andaman Sea: the coast cuts it', [end(TMM), [98.62, 10.0], [98.4, 9.8], [97.4, 9.6], [97.4, 8.2], [98.2, 7.3], [98.9, 6.9], [99.0, 6.42], L]), LK);

// ---------------------------------------------------------------------------------------------------------------
// Java, Aceh and the islands south of the strait
const JAVA = z.region(z.est('the water round the island of Java, Madura left out: Majapahit was on Java (010.14) and the Dutch had Java again from 1816 (020.30); the whole island is taken, and its shore cuts the line', [
  [105.0, -7.0], [105.05, -6.5], [105.7, -6.2], [105.9, -5.9], [106.1, -5.8], [107.0, -5.8], [108.5, -6.1], [108.8, -6.65], [110.3, -6.7], [110.7, -6.3], [111.1, -6.3], [112.0, -6.75], [112.62, -6.82],
  [112.68, -6.95], [112.688, -7.1], [112.69, -7.18], [112.74, -7.186], [112.85, -7.23], [113.2, -7.4], [114.2, -7.55], [114.6, -7.75], [114.5, -7.95], [114.425, -8.15], [114.41, -8.3], [114.48, -8.55], [114.75, -8.65], [114.7, -8.88],
  [113.3, -8.65], [112.0, -8.55], [110.5, -8.35], [108.5, -8.0], [106.5, -7.6], [105.0, -7.0]]));
const ACEH = z.region(
  z.est('the open sea round the north end of Sumatra: the coast cuts it', [[97.55, 5.45], [96.5, 5.6], [95.5, 6.2], [94.9, 6.0], [95.0, 5.2], [95.9, 3.95]]),
  z.est('across the north end of Sumatra: no source read gives the land of Aceh (010.46), and it is inferred from the place of that name', [[95.9, 3.95], [96.5, 4.25], [97.1, 4.7], [97.4, 5.05], [97.55, 5.45]]));
const RIAU = z.region(z.est('the water round Bintan and Batam: Riau was under Dutch control (020.12), and which of the islands round its seat is inferred', [
  [103.82, 0.92], [103.82, 1.1], [103.95, 1.203], [104.15, 1.21], [104.3, 1.24], [104.7, 1.25], [104.88, 1.05], [104.88, 0.92], [104.7, 0.68], [104.35, 0.58], [104.15, 0.65], [104.0, 0.91], [103.82, 0.92]]));
const SOUTH_ISLES = z.region(z.est('the water round the Carimon Islands, Batam, Bintan and Lingga with the islets between them, which the treaty of London names among the islands south of the strait (020.27); the outer edge is inferred', [
  [103.25, 1.18], [103.5, 1.18], [103.74, 1.1], [103.84, 1.13], [103.95, 1.203], [104.15, 1.21], [104.3, 1.24], [104.7, 1.25], [104.88, 1.05], [104.88, 0.92], [104.76, 0.6], [104.78, 0.3], [105.05, 0.05], [105.06, -0.36], [104.62, -0.7], [104.2, -0.7],
  [104.2, -0.3], [104.3, 0.1], [104.2, 0.5], [103.9, 0.7], [103.6, 0.58], [103.32, 0.6], [103.32, 0.74], [103.27, 0.95], [103.25, 1.18]]));

// ---------------------------------------------------------------------------------------------------------------
// Borneo and the Indonesia of today. 030.72 names Sarawak and Sabah, so their border with Indonesia is a line of the claim
const [SEB, BOR] = z.border('Malaysia', 'Indonesia').sort((a, b) => a.length - b.length);
const BORNEO = z.src('030.72', [...way(BOR, [109.64, 2.08]), ...way(SEB, [117.7, 4.16])]);   // over Sebatik to the sea
const SEB_SEA = z.est('the sea off Sebatik, between Sabah and the Dutch, later Indonesian, islands: inferred', [end(BORNEO), [118.3, 4.05]]);
const NORTH_BORNEO = z.diff(z.region(BORNEO, SEB_SEA,
  z.est('the open sea off Sarawak and Sabah: the coast cuts it', [end(SEB_SEA), [119.0, 4.3], [119.5, 5.0], [119.5, 5.45], [118.6, 6.0], [118.3, 6.4], [117.7, 6.9], [117.45, 7.5], [116.8, 7.55], [116.0, 6.7], [115.4, 6.0], [114.8, 5.4], [113.5, 4.6], [112.5, 3.6], [111.0, 3.1], [110.9, 2.2], [110.0, 2.2], start(BORNEO)])), z.country('Brunei'));
const INDONESIA = z.diff(z.region(BORNEO, SEB_SEA,
  z.est('the sea east of Celebes, to the east edge of the map at 126 degrees east (the map design\'s extent)', [end(SEB_SEA), [122.0, 3.5], [126.0, 5.0], [126.0, -10.0]]),
  z.est('the open sea south of Java and the lesser islands and west of Sumatra: the coast cuts it', [[126.0, -10.0], [124.6, -10.5], [123.6, -10.95], [122.6, -11.3], [121.5, -11.0], [119.0, -10.4], [118.0, -9.7], [115.0, -9.4], [113.0, -9.0], [110.0, -8.6], [107.0, -8.1], [105.0, -7.2], [104.5, -6.8], [102.0, -5.8], [100.2, -3.9], [99.4, -3.0], [97.9, -1.2], [96.6, 0.6], [95.2, 2.2], [95.2, 3.0], [94.9, 5.2], [94.9, 6.3]]),
  z.est('the Strait of Malacca and the Strait of Singapore, on the side of the islands (020.29 has the Strait of Singapore as the line): no course is given, and the coast cuts it', [[94.9, 6.3], [96.5, 5.8], [97.8, 5.6], [99.0, 4.6], [99.9, 3.7], [100.7, 2.9], [101.3, 2.4], [101.8, 2.2], [102.3, 1.8], [102.8, 1.5], [103.25, 1.18], [103.5, 1.18], [103.74, 1.1], [103.84, 1.13], [103.95, 1.203], [104.15, 1.21], [104.3, 1.24], [104.85, 1.3]]),
  z.est('the open sea round the Anambas and Natuna islands: the coast cuts it', [[104.85, 1.3], [105.0, 2.2], [105.2, 3.6], [107.5, 5.0], [108.5, 5.0], [109.0, 3.0], start(BORNEO)])), z.country('Timor-Leste'));

// ---------------------------------------------------------------------------------------------------------------
// Japan, December 1941 to February 1942
const SINGORA = z.town('a small ground round the landing place at Singora (030.2): how far inland the troops stood is in no claim', [100.6, 7.18], 14);
const PATANI = z.town('a small ground round the landing place at Patani (030.2): how far inland the troops stood is in no claim', [101.27, 6.88], 13);
const KOTA_BHARU = z.town('a small ground behind the beaches of Badang and Sabak at Kota Bharu (030.1): how far inland the troops stood is in no claim', [102.29, 6.17], 13);
const LANDINGS = z.union(SINGORA, PATANI, KOTA_BHARU);
const ROAD = z.region(z.est('the road from Singora over the border to Jitra (030.2, 030.10): the ground beside it is inferred', [
  [100.6, 7.18], [100.55, 7.0], [100.5, 6.85], [100.5, 6.6], [100.51, 6.45], [100.49, 6.27], [100.43, 6.225], [100.37, 6.24], [100.35, 6.4], [100.34, 6.65], [100.37, 6.9], [100.43, 7.08], [100.6, 7.18]]));
const JITRA = z.union(LANDINGS, ROAD);
const K = [101.21, 4.36], K2 = [101.12, 4.24];
const FPERAK = z.est('the edge of the west side of the peninsula, from the border down the hills east of Grik and its road to Kampar. The Japanese 42nd Regiment came down that road from Kroh from 16 December 1941, and the defenders fell back to Sumpitan on the 17th (Kirby, The War against Japan, vol. 1). No claim gives a line between Jitra and Kampar, so how far east of the road the edge ran is inferred', [end(TMW), [101.25, 5.55], [101.25, 5.3], [101.22, 5.1], [101.2, 4.8], [101.24, 4.55], K]);
const FKAMPAR = z.est('round the south of Kampar, given up in the night of 2 to 3 January 1942 (030.88), short of Tapah (030.90)', [K, [101.19, 4.28], K2]);
const FTELOK = z.est('west of Ayer Kuning, where the Japanese were held on 3 January (030.90), and short of the British position seven miles east of Telok Anson (030.91), then to the sea south of that town; the course is inferred', [K2, [101.08, 4.16], [101.075, 4.05], [101.05, 3.96], [100.9, 3.9], V2]);
const FSLIM = z.est('the trunk road from Kampar by Trolak and Kampong Slim to the Slim River bridge and two miles beyond it (030.20, 030.21): the ground beside the road is inferred', [K, [101.31, 4.24], [101.35, 4.1], [101.37, 3.99], [101.43, 3.91], [101.5, 3.885], [101.535, 3.84], [101.51, 3.805], [101.42, 3.8], [101.34, 3.86], [101.27, 3.97], [101.24, 4.06], [101.2, 4.16], K2]);
const FKL = z.est('down the hills east of the trunk road, round Kuala Lumpur, entered on 11 January 1942 (030.24), and to the sea: the course is inferred', [K, [101.37, 4.22], [101.45, 4.03], [101.6, 3.88], [101.72, 3.65], [101.79, 3.3], [101.77, 3.1], [101.65, 3.03], [101.35, 2.93], V1]);
const KAMPAR = z.union(z.region(TMW, FPERAK, FKAMPAR, FTELOK, WS4, LK), JITRA);
const SLIM = z.union(z.region(TMW, FPERAK, FSLIM, FTELOK, WS4, LK), JITRA);
const KL = z.union(z.region(TMW, FPERAK, FKL, WS3, WS4, LK), JITRA);
const JOHORE42 = z.union(PENINSULA, SINGORA, PATANI, ROAD);
// Singapore Island, February 1942
const FTENGAH = z.est('by Ama Keng, Tengah airfield and the edge of Bulim, where the 22nd Australian Brigade fell back on 9 February 1942 (030.32): the line between them and to the shores is inferred', [B, [103.724, 1.41], [103.727, 1.387], [103.716, 1.374], [103.695, 1.363], [103.665, 1.352], A]);
const TENGAH = z.union(JOHORE42, z.region(JS2, FTENGAH));
const FBUKIT = z.est('east of the causeway end (030.35) and of the trunk road to Bukit Timah (030.36), then west of the garrison to the shore by the Pandan River, with the Jurong Line behind it: the line between the places is inferred', [C, [103.783, 1.435], [103.78, 1.405], [103.78, 1.375], [103.79, 1.35], [103.788, 1.335], [103.775, 1.325], [103.76, 1.31], [103.752, 1.285], [103.745, 1.25], PW]);
const BUKIT = z.union(JOHORE42, z.region(JS1, JS2, JS3, FBUKIT, z.back(SS1)));
// 14 February 1942. Kirby, vol. 1, runs it by the Paya Lebar airstrip, Woodleigh crossroads and Braddell Road, and
// has the 11th Division on the south edge of the airstrip that day
const PERIM_E = z.src('030.37', [[103.888, 1.305], [103.905, 1.348]]);   // Kallang, Paya Lebar
const PERIM_N = z.est('from the south edge of the Paya Lebar airstrip north of Woodleigh crossroads and by Braddell Road to Mount Pleasant Road (Kirby, The War against Japan, vol. 1): the line between these places is inferred', [end(PERIM_E), [103.871, 1.346], [103.857, 1.347], [103.845, 1.343], [103.838, 1.334]]);
const PERIM = z.src('030.37', [end(PERIM_N), [103.814, 1.327], [103.802, 1.287]]);   // Mount Pleasant Road, Adam Road, Alexandra
const TOWN42 = z.region(PERIM_E, PERIM_N, PERIM,
  z.est('from Alexandra to the shore east of Pasir Panjang, The Gap and the ridge in Japanese hands (030.37): the line is inferred', [end(PERIM), [103.797, 1.268], [103.79, 1.245]]),
  z.est('the sea south of the town: the shore cuts it, and Sentosa stays with the garrison by inference', [[103.79, 1.245], [103.78, 1.1], [103.98, 1.1], [103.95, 1.25], [103.886, 1.28], start(PERIM_E)]));
const PERIMETER = z.union(JOHORE42, z.diff(ISLAND, TOWN42));

// ---------------------------------------------------------------------------------------------------------------
// China: today's borders, neighbour by neighbour from the Gulf of Tonkin to the Yalu
const NEIGHBOURS = ['Vietnam', 'Laos', 'Myanmar', 'India', 'Bhutan', 'Nepal', 'Siachen Glacier', 'Pakistan', 'Afghanistan', 'Tajikistan', 'Kyrgyzstan', 'Kazakhstan', 'Russia', 'Mongolia', 'North Korea'];
const runs = NEIGHBOURS.flatMap(n => z.border('China', n).map(pts => ({ n, pts })));
const CHINA_LAND = [];
for (let at = [107.99, 21.49]; runs.length;) {
  const far = r => { const p = way(r.pts, at)[0]; return Math.hypot(p[0] - at[0], p[1] - at[1]); };
  const [next] = runs.splice(runs.reduce((b, r, i) => far(r) < far(runs[b]) ? i : b, 0), 1);
  CHINA_LAND.push(z.est(`today's border of China with ${next.n}: the claims have China as a state from 1978 (050.1) and give no borders`, way(next.pts, at)));
  at = end(CHINA_LAND.at(-1));
}
const CHINA = z.diff(z.region(...CHINA_LAND, z.est('the open sea off China, Taiwan left out and Hainan inside: the coast cuts it', [end(CHINA_LAND.at(-1)), [124.28, 39.75], [123.5, 39.2], [122.6, 38.4], [124.0, 37.4], [123.5, 36.0], [122.6, 33.0], [123.3, 30.8], [122.8, 28.5], [121.0, 26.5], [120.15, 25.2], [118.8, 23.9], [117.6, 23.0], [115.0, 22.0], [113.5, 21.4], [111.8, 20.3], [111.5, 19.0], [110.3, 17.9], [108.4, 18.1], [108.1, 19.5], [108.2, 21.3], [108.02, 21.42], start(CHINA_LAND[0])])),
  z.country('Hong Kong'), z.country('Macao'));

// ---------------------------------------------------------------------------------------------------------------
// Places for the tests
const at = {
  banzu: [103.847, 1.294], singapore: [103.852, 1.288], bukit_timah: [103.776, 1.341], changi: [103.985, 1.36], jurong: [103.71, 1.335], kranji: [103.755, 1.425], tengah: [103.709, 1.387], ama_keng: [103.703, 1.4], sembawang: [103.82, 1.445],
  causeway_south: [103.769, 1.443], tanjong_katong: [103.893, 1.303], paya_lebar_north: [103.9, 1.36], the_gap: [103.787, 1.282], tanglin: [103.816, 1.305], woodleigh: [103.871, 1.339], macritchie: [103.83, 1.345], kallang: [103.873, 1.308], ford_factory: [103.768, 1.353],
  johor_bahru: [103.76, 1.47], batu_sawar: [103.93, 1.75], muar: [102.57, 2.05], segamat: [102.82, 2.5], malacca: [102.25, 2.2], penang: [100.33, 5.415], butterworth: [100.38, 5.4], alor_gajah: [102.21, 2.38], grik: [101.13, 5.43], bencoolen: [102.26, -3.79],
  bintan: [104.5, 1.0], batam: [104.0, 1.1], lingga: [104.65, -0.2], karimun: [103.39, 1.05], batavia: [106.83, -6.17], trowulan: [112.38, -7.56], madura: [113.3, -7.05], bali: [115.2, -8.4], palembang: [104.75, -2.98], aceh: [95.32, 5.55], medan: [98.67, 3.59],
  ayutthaya: [100.57, 14.35], bangkok: [100.5, 13.75], patani: [101.25, 6.87], singora: [100.59, 7.2], haad_yai: [100.47, 7.0], chiang_mai: [98.98, 18.79], kota_bharu: [102.24, 6.13], sabak: [102.33, 6.15], jitra: [100.42, 6.27], alor_star: [100.37, 6.12], ipoh: [101.08, 4.6], kampar: [101.15, 4.31], tapah: [101.26, 4.2],
  telok_anson: [101.02, 4.02], trolak: [101.38, 3.89], slim_bridge: [101.478, 3.851], two_miles_on: [101.505, 3.83], kuala_lumpur: [101.69, 3.14], seremban: [101.94, 2.73], kuantan: [103.33, 3.81], langkawi: [99.8, 6.37],
  hong_kong: [114.16, 22.28], shenzhen: [114.06, 22.56], macao: [113.55, 22.19], kuching: [110.35, 1.55], jesselton: [116.07, 5.98], brunei: [114.94, 4.89], pontianak: [109.33, -0.03], makassar: [119.42, -5.14], kupang: [123.6, -10.17], dili: [125.57, -8.57],
  beijing: [116.4, 39.9], suzhou: [120.6, 31.3], shanghai: [121.47, 31.23], hainan: [109.8, 19.2], taipei: [121.5, 25.03], hanoi: [105.85, 21.03], kathmandu: [85.32, 27.7],
};
const pick = names => Object.fromEntries(names.split(' ').map(n => { if (!at[n]) throw new Error(`no place ${n}`); return [n, at[n]]; }));
const zone = (id, family, name, shape, inside, outside, clip) => z.zone(id, { family, name, ...(clip ? { clip } : {}) }, shape, { inside: pick(inside), outside: pick(outside) });
const SG = ['Singapore'], MY = ['Malaysia'], SM = ['Malaysia', 'Singapore'], TH = ['Thailand'], ID = ['Indonesia'], MT = ['Malaysia', 'Thailand'], MTS = ['Malaysia', 'Thailand', 'Singapore'];
const ALL_ISLAND = 'banzu bukit_timah changi jurong sembawang';

// 010
zone('singapura-1330', 'malay-rulers', 'The kingdom of Singapura', ISLAND, ALL_ISLAND, 'johor_bahru batam', SG);
zone('majapahit-1330', 'majapahit', 'Majapahit', JAVA, 'trowulan batavia', 'singapore madura bali palembang', ID);
zone('siam-1330', 'siam', 'Siam', PLAIN, 'ayutthaya bangkok', 'patani singapore chiang_mai', TH);
zone('siam-1396', 'siam', 'Ayutthaya, with Patani', SIAM96, 'ayutthaya bangkok patani singora', 'singapore kota_bharu chiang_mai', TH);
zone('portuguese-malacca-1511', 'portugal', 'Portuguese Malacca', MALACCA, 'malacca', 'muar singapore', MY);
zone('malacca-singapore-1401', 'malay-rulers', 'The sultanate of Malacca', ISLAND, ALL_ISLAND, 'johor_bahru malacca bintan', SG);
zone('johor-1528', 'malay-rulers', 'The sultanate of Johor', z.union(JOHOR28, ISLAND), ALL_ISLAND + ' batu_sawar', 'malacca muar bintan', SM);
zone('aceh-1613', 'aceh', 'Aceh', ACEH, 'aceh', 'medan singapore', ID);
// 020
zone('british-posts-1819', 'britain', 'British posts', z.union(STRIP, PENANG, BENCOOLEN), 'singapore banzu tanjong_katong penang butterworth bencoolen', 'bukit_timah changi jurong malacca', ['Singapore', 'Malaysia', 'Indonesia']);
zone('british-posts-1824', 'britain', 'British posts', z.union(ISLAND, PENANG, BENCOOLEN), ALL_ISLAND + ' penang butterworth bencoolen', 'malacca johor_bahru batam', ['Singapore', 'Malaysia', 'Indonesia']);
zone('straits-settlements-1825', 'britain', 'The Straits Settlements', z.union(ISLAND, PENANG67, MALACCA_LAND), ALL_ISLAND + ' penang butterworth malacca alor_gajah', 'bencoolen johor_bahru muar segamat', SM);
zone('johor-1819', 'malay-rulers', 'Johor', z.union(JOHOR, ISLAND), ALL_ISLAND + ' johor_bahru batu_sawar muar segamat', 'malacca bintan kuantan', SM);
zone('johor-1824', 'malay-rulers', 'Johor', JOHOR, 'johor_bahru batu_sawar muar segamat', 'singapore changi malacca bintan kuantan', MY);
zone('dutch-islands-1819', 'netherlands', 'Dutch lands', z.union(JAVA, MALACCA, RIAU), 'batavia malacca bintan batam', 'singapore karimun lingga bencoolen madura', ['Indonesia', 'Malaysia']);
zone('dutch-islands-1825', 'netherlands', 'Dutch lands', z.union(JAVA, SOUTH_ISLES, BENCOOLEN), 'batavia bintan batam karimun lingga bencoolen', 'singapore malacca palembang madura', ID);
zone('british-malaya-1914', 'britain', 'British Malaya and Hong Kong', z.union(PENINSULA, ISLAND, HONGKONG), ALL_ISLAND + ' penang malacca johor_bahru kota_bharu kuala_lumpur langkawi hong_kong', 'patani singora batam shenzhen macao', ['Malaysia', 'Singapore', 'Hong Kong']);
zone('dutch-indies-1914', 'netherlands', 'The Dutch islands', INDONESIA, 'batavia madura bali palembang aceh medan bintan batam lingga karimun pontianak makassar kupang', 'singapore malacca kuching jesselton brunei dili', ID);
// 030
zone('british-malaya-1941', 'britain', 'British Malaya', z.union(PENINSULA, ISLAND), ALL_ISLAND + ' penang malacca johor_bahru kota_bharu kuala_lumpur jitra', 'patani singora batam', SM);
zone('siam-1941', 'siam', 'Thailand', THAILAND, 'bangkok patani singora chiang_mai haad_yai', 'kota_bharu jitra langkawi', TH);
zone('japan-landings-1941', 'japan', 'Japan', LANDINGS, 'singora patani kota_bharu sabak', 'jitra haad_yai alor_star', MT);
zone('japan-jitra-1941', 'japan', 'Japan', JITRA, 'singora patani kota_bharu sabak haad_yai jitra', 'alor_star penang', MT);
zone('japan-kampar-1942', 'japan', 'Japan', KAMPAR, 'singora patani kota_bharu haad_yai jitra alor_star penang grik ipoh kampar telok_anson', 'tapah trolak kuala_lumpur kuantan', MT);
zone('japan-slim-river-1942', 'japan', 'Japan', SLIM, 'singora patani kota_bharu jitra penang grik kampar telok_anson tapah trolak slim_bridge two_miles_on', 'kuala_lumpur', MT);
zone('japan-kuala-lumpur-1942', 'japan', 'Japan', KL, 'singora patani kota_bharu jitra penang grik kampar telok_anson slim_bridge kuala_lumpur', 'seremban malacca johor_bahru', MT);
zone('japan-johore-1942', 'japan', 'Japan', JOHORE42, 'singora patani haad_yai kota_bharu kuantan kuala_lumpur penang malacca johor_bahru', ALL_ISLAND + ' bangkok', MT);
zone('japan-tengah-1942', 'japan', 'Japan', TENGAH, 'singora patani johor_bahru ama_keng tengah', 'jurong bukit_timah causeway_south singapore changi', MTS);
zone('japan-bukit-timah-1942', 'japan', 'Japan', BUKIT, 'singora patani johor_bahru ama_keng tengah jurong causeway_south kranji bukit_timah ford_factory', 'singapore changi macritchie the_gap sembawang', MTS);
zone('japan-perimeter-1942', 'japan', 'Japan', PERIMETER, 'singora patani johor_bahru tengah jurong bukit_timah macritchie the_gap changi sembawang paya_lebar_north', 'singapore tanglin kallang woodleigh', MTS);
zone('japan-syonan-1942', 'japan', 'Japan', z.union(PENINSULA, ISLAND), ALL_ISLAND + ' singapore penang malacca johor_bahru kota_bharu', 'singora patani batam', SM);
zone('british-singapore-1945', 'britain', 'British Singapore', ISLAND, ALL_ISLAND, 'johor_bahru batam', SG);
zone('british-colonies-1946', 'britain', 'British colonies', z.union(ISLAND, NORTH_BORNEO), ALL_ISLAND + ' kuching jesselton', 'johor_bahru brunei pontianak', SM);
zone('british-borneo-1959', 'britain', 'Sarawak and North Borneo', NORTH_BORNEO, 'kuching jesselton', 'singapore brunei pontianak', MY);
zone('malaya-1959', 'malaysia', 'Malaya', PENINSULA, 'penang malacca johor_bahru kuala_lumpur kota_bharu', 'singapore changi patani kuching', MY);
zone('singapore-state-1959', 'singapore', 'The State of Singapore', ISLAND, ALL_ISLAND, 'johor_bahru batam', SG);
zone('malaysia-1963', 'malaysia', 'Malaysia', z.union(PENINSULA, NORTH_BORNEO), 'penang malacca johor_bahru kuala_lumpur kota_bharu kuching jesselton', 'singapore changi patani brunei pontianak', MY);
zone('indonesia-1963', 'indonesia', 'Indonesia', INDONESIA, 'batavia madura bali palembang aceh medan bintan batam lingga karimun pontianak makassar kupang', 'singapore malacca kuching jesselton brunei dili', ID);
// 050
zone('china-1978', 'china', 'China', CHINA, 'beijing suzhou shanghai hainan', 'hong_kong macao taipei hanoi kathmandu', ['China']);

z.write();
