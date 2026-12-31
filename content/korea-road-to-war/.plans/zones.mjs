// The zones of korea-road-to-war: Korea under Japan, the two occupation zones, the two states with their shapes of
// 1949, the rebels' land of October 1948 and the uplands of Jeju. Run from the repo root:
//   node content/korea-road-to-war/.plans/zones.mjs
// It writes content/korea-road-to-war/shared/zones/<id>.geojson and the manifest content/korea-road-to-war/.plan/ground.yaml.
//
// What the edges rest on. The 38th parallel is a line of latitude, sourced (010.10, 020.39), and runs straight. The
// coast and the northern border come from the clip to North Korea and South Korea of today, so the lines there run a
// little outside. The line of Jeju is measured, five kilometres in from the coast of the map (020.107). The heights of
// 1949 and the rebels' land are estimates.
//
// The rebels' land: the claims give whole counties and parts of counties. No Overpass server gave the counties to
// story.tools.ground, so their lines are estimates of few points, read off the counties of today in OpenStreetMap
// (its search, Nominatim, 31 December 2026). The places of the tests are from the same search.
//
// The two states took over the land of the two occupation zones (020.39, 020.50), so south-korea-1948 and
// north-korea-1948 take the outlines of american-zone-1945 and soviet-zone-1945 by an entry each in shared/zones.yaml.
// They are drawn here all the same, for their tests, and the run writes no file for them.
//
// How the zones fit. burned-uplands (priority 0) and insurgents (1) lie over the south, and south-korea (2) cuts
// north-korea (4): Unpa mountain is in south-korea-1949-06-23 and stays in north-korea-1948 under it. Hill 292 is one
// line, given to both states of 30 November 1949.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('korea-road-to-war');
const { turf } = z;

// ---------------------------------------------------------------------------------------------------------------
// The outline of Korea
// The northern border of today, 2 km out, from the mouth of the Yalu to the mouth of the Tumen
const northOfBorder = () => {
  const parts = turf.flatten(z.country('North Korea')).features.sort((a, b) => turf.area(b) - turf.area(a));
  const ring = turf.buffer(parts[0], 2, { units: 'kilometers' }).geometry.coordinates[0].slice(0, -1);
  const at = p => ring.reduce((best, q, i) => turf.distance(p, q) < turf.distance(p, ring[best]) ? i : best, 0);
  const i = at([124.30, 39.92]), j = at([130.70, 42.28]);
  const run = (a, b) => a <= b ? ring.slice(a, b + 1) : [...ring.slice(a), ...ring.slice(0, b + 1)];
  const lat = l => l.reduce((t, p) => t + p[1], 0) / l.length;
  const ways = [run(i, j), run(j, i).reverse()].sort((a, b) => lat(b) - lat(a));   // the way by the north, not the coast
  return turf.simplify(turf.lineString(ways[0]), { tolerance: 0.006, highQuality: true }).geometry.coordinates.map(p => p.map(x => Math.round(x * 1e4) / 1e4));
};
const NORTH = z.est('the northern border of Korea today along the Yalu and the Tumen, taken for 1910 to 1950: no claim gives its course. Drawn 2 km outside it, so that the clip to North Korea cuts the zone along the border itself', northOfBorder());
const W = 124.2, E = 132.1;
const SEA_NE = z.est('the open sea east of the north: the coast cuts it', [NORTH.points.at(-1), [131.0, 42.2], [E, 38]]);
const SEA_NW = z.est('the open sea west of the north: the coast cuts it', [[W, 38], [123.9, 39.3], [124.05, 39.75], NORTH.points[0]]);
const SEA_S = z.est('the open sea round the south, with Jeju, Ulleungdo and the other islands inside, which are inferred from their place south of the parallel, and Tsushima outside: the coast cuts it', [[E, 38], [E, 36.9], [129.75, 35.3], [129.05, 34.72], [128.6, 33.9], [127.3, 32.9], [125.8, 32.9], [124.4, 34.0], [124.4, 37.6], [W, 38]]);

// ---------------------------------------------------------------------------------------------------------------
// The 38th parallel, from west to east, in five pieces: it is split under Unpa mountain and over Hill 292
const [U0, U1, H0, H1] = [125.45, 125.49, 126.54, 126.56];
const parallel = (a, b) => z.src('010.10', [[a, 38], [b, 38]]);
const P1 = parallel(W, U0), P_UNPA = parallel(U0, U1), P2 = parallel(U1, H0), P_HILL = parallel(H0, H1), P3 = parallel(H1, E);
const UNPA = z.est('Unpa mountain, a salient above the parallel at Ongjin (030.41): a South Korean book has it east of Kuksa-bong, with the plain of Chwiya east of it (030.72). No claim gives its place on the parallel or its size: a small height with its slopes, some 3.5 km wide', [[U0, 38], [125.452, 38.012], [125.46, 38.021], [125.47, 38.024], [125.48, 38.021], [125.488, 38.012], [U1, 38]]);
const HILL = z.est('Hill 292, just below Songak mountain at Kaesong (030.5), on whose crest the parallel almost ran (030.1), so inferred to lie south of it. The South Korean book on the war in Gyeonggi has it command the east side of Songak, and puts it north-west of Kaesong once and north of it once: drawn north of the town, by the east side of the mountain. No claim gives its size: a small height with its slopes, some 1.7 km wide', [[H0, 38], [126.541, 37.995], [126.545, 37.991], [126.55, 37.99], [126.555, 37.991], [126.559, 37.995], [H1, 38]]);

const KOREA = z.region(NORTH, SEA_NE, SEA_S, SEA_NW);
const NORTH_38 = z.region(NORTH, SEA_NE, z.back(P3), z.back(P_HILL), z.back(P2), z.back(P_UNPA), z.back(P1), SEA_NW);
const NORTH_NOV = z.region(NORTH, SEA_NE, z.back(P3), z.back(HILL), z.back(P2), z.back(P_UNPA), z.back(P1), SEA_NW);
const SOUTH_38 = z.region(P1, P_UNPA, P2, P_HILL, P3, SEA_S);
const SOUTH_JUNE = z.region(P1, UNPA, P2, P_HILL, P3, SEA_S);
const SOUTH_NOV = z.region(P1, P_UNPA, P2, HILL, P3, SEA_S);

// The clip can only cut: a country that reached outside these shapes would lose land with no word of it
for (const name of ['North Korea', 'South Korea']) {
  const out = turf.difference(turf.featureCollection([z.country(name), KOREA]));
  if (out && turf.area(out) > 1e5) throw new Error(`${name}: ${(turf.area(out) / 1e6).toFixed(1)} km2 lie outside the outline of Korea, at ${turf.bbox(out)}`);
}

// ---------------------------------------------------------------------------------------------------------------
// The rising of Yeosu and Suncheon, by counties (020.74)
const COUNTY = 'read off the counties of today in OpenStreetMap, as no source draws a line';
const BOS_W = z.est(`the west edge of the counties of Boseong and Suncheon, both whole in Lim (020.74), ${COUNTY}`, [[126.973, 34.708], [127.015, 34.736], [127.012, 34.77], [127.032, 34.835], [127.061, 34.847], [127.089, 34.874], [127.08, 34.915], [127.104, 34.942], [127.153, 34.966], [127.187, 34.969], [127.179, 35.006], [127.186, 35.07], [127.194, 35.129]]);
const N_EDGE = z.est('how far the rebels reached in Gokseong, Namwon and Gurye: Lim gives a part of each county and no line (020.74). The towns of Gokseong and Gurye are inside, as the main force made for them (020.71) and the police came back to Gurye on 27 October (020.88), and the town of Namwon is outside, some 5 km north', [[127.194, 35.129], [127.19, 35.18], [127.19, 35.25], [127.23, 35.315], [127.30, 35.345], [127.35, 35.365], [127.42, 35.365], [127.47, 35.34], [127.53, 35.29], [127.60, 35.27]]);
const HAD_E = z.est('how far the rebels reached in Hadong: Lim gives a part of the county and no line (020.74). A strip along the left bank of the Seomjin, facing Gwangyang, from which a group moved towards Hadong (020.71). The town stands on that bank and is inside by inference: the report of the UN Commission on Korea names Hadong among the counties the riots spread to, and no source has the town itself taken', [[127.60, 35.27], [127.66, 35.25], [127.72, 35.19], [127.77, 35.12], [127.79, 35.05], [127.81, 34.98], [127.80, 34.925]]);
const SEA_GB = z.est('the water of Gwangyang bay: the coast cuts it', [[127.80, 34.925], [127.788, 34.87]]);
const SEA_YE = z.est('the sea east and south of Yeosu, with Dolsan and the near islands inside and Namhae outside: the coast cuts it. The far islands of the county, south of 34.36 north, are left out, as no source tells of rebels there', [[127.788, 34.87], [127.802, 34.753], [127.811, 34.735], [127.827, 34.70], [127.815, 34.57], [127.80, 34.42], [127.637, 34.36]]);
const BAY = z.est('the water of Yeoja bay between Yeosu and Goheung: the coast cuts it', [[127.637, 34.36], [127.598, 34.501], [127.562, 34.529], [127.525, 34.588], [127.452, 34.75]]);
const NECK = z.est(`the county line of Goheung with Boseong across the neck of its peninsula, Goheung being taken on 22 October by the one source that names it (020.72), ${COUNTY}`, [[127.452, 34.75], [127.422, 34.762], [127.385, 34.791], [127.384, 34.803], [127.352, 34.826], [127.319, 34.811], [127.29, 34.81], [127.277, 34.793], [127.249, 34.79], [127.241, 34.76], [127.229, 34.758], [127.237, 34.747]]);
const SEA_B1 = z.est('the water of Deungnyang bay between Boseong and Goheung: the coast cuts it', [[127.237, 34.747], [127.209, 34.69], [127.191, 34.674], [127.111, 34.644]]);
const SEA_B2 = z.est('the water off the south of Boseong: the coast cuts it', [[127.111, 34.644], [127.072, 34.615], [127.047, 34.635], [127.042, 34.655], [127.02, 34.682], [126.981, 34.683], [126.973, 34.708]]);
const SEA_G = z.est('the sea round the Goheung peninsula and its near islands: the coast cuts it. The county is drawn whole: its one source has the area taken on 22 October (020.72) and gives no line', [[127.637, 34.36], [127.55, 34.33], [127.214, 34.32], [127.173, 34.38], [127.069, 34.464], [127.05, 34.502], [127.053, 34.595], [127.111, 34.644]]);

const REBELS_21 = z.region(BOS_W, N_EDGE, HAD_E, SEA_GB, SEA_YE, BAY, NECK, SEA_B1, SEA_B2);
const REBELS_22 = z.region(BOS_W, N_EDGE, HAD_E, SEA_GB, SEA_YE, SEA_G, SEA_B2);

// 24 October: Suncheon, Gwangyang and the town of Boseong are gone, and three pieces are left
const SEOMJIN = z.est(`the Seomjin between Gwangyang, retaken on 24 October by Sawyer (020.88), and Hadong, ${COUNTY}`, [[127.80, 34.925], [127.775, 34.932], [127.773, 34.952], [127.76, 34.967], [127.78, 34.989], [127.786, 35.018], [127.765, 35.054], [127.734, 35.075], [127.694, 35.106], [127.694, 35.13], [127.624, 35.184]]);
const GURYE_S = z.est(`the north edge of Gwangyang and Suncheon with Gurye and Gokseong, once the government has retaken the two (020.86, 020.88), ${COUNTY}`, [[127.624, 35.184], [127.606, 35.157], [127.605, 35.118], [127.565, 35.108], [127.56, 35.095], [127.533, 35.107], [127.52, 35.124], [127.497, 35.13], [127.482, 35.152], [127.417, 35.188], [127.409, 35.18], [127.412, 35.145], [127.389, 35.126], [127.379, 35.101], [127.341, 35.093], [127.326, 35.069], [127.282, 35.091], [127.265, 35.082], [127.243, 35.108], [127.221, 35.129], [127.194, 35.129]]);
const BAY_N = z.est('the water of the head of Yeoja bay, between Beolgyo, Suncheon and Yeosu: the coast cuts it', [[127.452, 34.75], [127.48, 34.774], [127.481, 34.812]]);
const BEOL_N = z.est(`the edge of Beolgyo with Suncheon, retaken on 22 or 23 October (020.86): the county line, ${COUNTY}`, [[127.481, 34.812], [127.445, 34.82], [127.403, 34.843], [127.38, 34.844], [127.367, 34.869], [127.338, 34.868], [127.336, 34.89], [127.307, 34.901], [127.283, 34.899], [127.253, 34.886]]);
const BEOL_W = z.est('the west edge of the ground round Beolgyo, which fell on 25 October, a day after the town of Boseong (020.88): some 9 km west of Beolgyo, short of Boseong. No source gives a line', [[127.253, 34.886], [127.235, 34.82], [127.237, 34.747]]);
const YEOSU_N = z.est(`the edge of Yeosu with Suncheon across the neck of its peninsula, and the water of Gwangyang bay, ${COUNTY}`, [[127.481, 34.812], [127.541, 34.84], [127.55, 34.862], [127.54, 34.88], [127.581, 34.885], [127.60, 34.899], [127.641, 34.881], [127.652, 34.867], [127.698, 34.903], [127.75, 34.897], [127.788, 34.87]]);
const REBELS_24 = z.union(
  z.region(N_EDGE, HAD_E, SEOMJIN, GURYE_S),
  z.region(BAY_N, BEOL_N, BEOL_W, SEA_B1, z.back(SEA_G), BAY),
  z.region(SEA_YE, BAY, BAY_N, YEOSU_N));

// ---------------------------------------------------------------------------------------------------------------
// Jeju: the order of 17 October 1948 gives the line, five kilometres in from the coast, and it is measured from the
// coast of the main island as the map has it
const jejuLine = () => {
  const inner = turf.buffer(z.landAt([126.5294, 33.3614]), -5, { units: 'kilometers' });
  return turf.simplify(inner, { tolerance: 0.0015, highQuality: true }).geometry.coordinates[0].map(p => p.map(x => Math.round(x * 1e4) / 1e4));
};
const UPLANDS = z.region(z.src('020.107', jejuLine()));

// ---------------------------------------------------------------------------------------------------------------
// The places of the tests, by OpenStreetMap's search; Unpa mountain and Hill 292 are where they are drawn here
const P = {
  pyongyang: [125.7526, 39.0196], sinuiju: [124.3977, 40.094], wonsan: [127.4284, 39.1725], chongjin: [129.8003, 41.7943], najin: [130.3141, 42.2],
  haeju: [125.7084, 38.0421], yangyang: [128.6191, 38.0751], songak: [126.537, 38.0041], kuksaBong: [125.3767, 38.0068], unpa: [125.47, 38.012],
  hill292: [126.55, 37.995], kaesong: [126.5527, 37.9716], ongjin: [125.3634, 37.9345], seoul: [126.9782, 37.5666], inchon: [126.7052, 37.456],
  hallasan: [126.5294, 33.3614], jejuTown: [126.5313, 33.4998], ulleungdo: [130.8586, 37.5011],
  yeosu: [127.739, 34.738], suncheon: [127.485, 34.956], beolgyo: [127.3397, 34.8437], boseong: [127.0798, 34.7711], gwangyang: [127.581, 34.9732],
  goheung: [127.2704, 34.6074], gurye: [127.4633, 35.2085], gokseong: [127.2844, 35.2801], hadong: [127.7456, 35.0762], namwon: [127.3903, 35.4163],
};
const at = (...names) => Object.fromEntries(names.map(n => { if (!P[n]) throw new Error(`no place ${n}`); return [n, P[n]]; }));
const N = ['pyongyang', 'sinuiju', 'wonsan', 'chongjin', 'najin', 'haeju', 'yangyang', 'songak', 'kuksaBong'];
const S = ['kaesong', 'ongjin', 'seoul', 'inchon', 'hallasan', 'jejuTown', 'ulleungdo', 'yeosu'];

z.zone('japanese-korea-1910', { family: 'japan', name: 'Korea under Japanese rule' }, KOREA, { inside: at(...N, ...S) });
z.zone('soviet-zone-1945', { family: 'soviet', name: 'Soviet zone' }, NORTH_38, { inside: at(...N, 'unpa'), outside: at(...S, 'hill292') });
z.zone('american-zone-1945', { family: 'usa', name: 'American zone' }, SOUTH_38, { inside: at(...S, 'hill292'), outside: at(...N, 'unpa') });
z.zone('south-korea-1948', { family: 'south-korea', name: 'South Korea' }, SOUTH_38, { inside: at(...S, 'hill292'), outside: at(...N, 'unpa') });
z.zone('south-korea-1949-06-23', { family: 'south-korea', name: 'South Korea' }, SOUTH_JUNE, { inside: at(...S, 'hill292', 'unpa'), outside: at(...N) });
z.zone('south-korea-1949-11-30', { family: 'south-korea', name: 'South Korea' }, SOUTH_NOV, { inside: at(...S), outside: at(...N, 'unpa', 'hill292') });
z.zone('north-korea-1948', { family: 'north-korea', name: 'North Korea' }, NORTH_38, { inside: at(...N, 'unpa'), outside: at(...S, 'hill292') });
z.zone('north-korea-1949-11-30', { family: 'north-korea', name: 'North Korea' }, NORTH_NOV, { inside: at(...N, 'unpa', 'hill292'), outside: at(...S) });

const REBELS = { family: 'insurgents', name: 'Land held by the rebels' };
const PARTS = ['yeosu', 'beolgyo', 'gurye', 'gokseong', 'hadong'];
z.zone('insurgents-1948-10-21', REBELS, REBELS_21, { inside: at(...PARTS, 'suncheon', 'boseong', 'gwangyang'), outside: at('namwon', 'goheung') });
z.zone('insurgents-1948-10-22', REBELS, REBELS_22, { inside: at(...PARTS, 'suncheon', 'boseong', 'gwangyang', 'goheung'), outside: at('namwon') });
z.zone('insurgents-1948-10-24', REBELS, REBELS_24, { inside: at(...PARTS, 'goheung'), outside: at('namwon', 'suncheon', 'boseong', 'gwangyang') });
z.zone('jeju-uplands-1948', { family: 'burned-uplands', name: 'The burned uplands' }, UPLANDS, { inside: at('hallasan'), outside: at('jejuTown') });
z.write();
