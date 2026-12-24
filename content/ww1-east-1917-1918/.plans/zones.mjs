// The zones of ww1-east-1917-1918 on the map's box [14.0, 42.5, 41.0, 61.0] (map-design.yaml). Run from the repo root:
//   node content/ww1-east-1917-1918/.plans/zones.mjs
// It writes content/ww1-east-1917-1918/shared/zones/<id>.geojson and the manifest .plan/ground.yaml.
//
// How it is drawn.
// - One net of lines covers the box, and every zone is a ring of them, or of two or three rings. A line two zones
//   share is made once, so on any day the zones meet without a gap or an overlap.
// - Every stage is drawn as the land its state held on its days, and not as a whole state for the build to cut: the
//   plan's check reads a zone's own shape for the land a page must show.
// - A line is `src` where a claim names the river or the places it runs through: the Zbrucz, the Dvina, the Siret,
//   the Putna, the Lomnica, the lower Danube, the St George arm, the places of the treaty of 9 February. The borders
//   of 1914 are in no claim: they are `est`, along the river or the border of today where the old one ran there.
// - Coasts run through open water, and the build cuts them to the land.
// - The strip of the Carpathian passes and the south of the Dobruja are cut out of the last stage by shape. Articles X
//   and XI of the treaty of Bucharest give both borders place by place (archive.org-stream-cu31924027837396, from line
//   41295); no claim holds them, so they are `est`. The old border is cut at the points where the new one leaves it.
import { draw } from '../../../scripts/zones-lib.mjs';
const STORY = 'ww1-east-1917-1918';
const z = draw(STORY);
// Never written: it gives the course of a river or a border of today for an est line that follows it
const scratch = draw(STORY, { out: '/dev/null/never-written', manifest: '/dev/null/never-written' });
const T = z.turf;
const end = l => l.points.at(-1);
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
// Set both ends of a line on the net's nodes: a river of the map begins and ends a little off them
const pin = (l, a, b) => { if (a) l.points[0] = a; if (b) l.points[l.points.length - 1] = b; return l; };
const slim = (pts, tol) => T.simplify(T.lineString(pts), { tolerance: tol, highQuality: true }).geometry.coordinates;
const river = (name, from, to, tol = 0.004) => { z.feature(name); return slim(scratch.src('010.2', scratch.feature(name), from, to).points, tol); };
const today = (country, from, to, tol = 0.01) => slim(scratch.src('010.2', { ground: country, list: [z.country(country)] }, from, to).points, tol);
// The lines given, in order round the shape, each turned the way the ring runs. A border cut into parts goes in as
// one list, and is turned whole
function ring(...ls) {
  const head = l => Array.isArray(l) ? l[0].points[0] : l.points[0], tail = l => end(Array.isArray(l) ? l.at(-1) : l);
  const turn = l => Array.isArray(l) ? l.map(x => z.back(x)).reverse() : z.back(l);
  const touch = (l, p) => same(head(l), p) || same(tail(l), p);
  const out = [touch(ls[1], tail(ls[0])) ? ls[0] : turn(ls[0])];
  ls.slice(1).forEach((l, i) => {
    const at = tail(out.at(-1));
    if (!touch(l, at)) throw new Error(`ring: line ${i + 2} (${[l].flat()[0].why ?? l.claim}) does not begin at ${at}`);
    out.push(same(head(l), at) ? l : turn(l));
  });
  if (!same(tail(out.at(-1)), head(out[0]))) throw new Error(`ring: ends at ${tail(out.at(-1))}, not at ${head(out[0])}`);
  return z.region(...out.flat());
}
const SEA = 'open water: the coast itself comes from the map\'s land, ';
const BOX = 'the edge of the map\'s box, no border: ';
const NO14 = '; no claim gives the border of 1914, and the map design draws it as a reconstruction';

// ===============================================================================================================
// The nodes, where three zones or more meet, or a front leaves the line before it
const N = {
  memel: [20.95, 55.88], myslowitz: [19.17, 50.24], west: [14, 50.81],
  tarnogrod: [22.70, 50.30], brody: [25.02, 50.33], zbruchHead: [26.2306, 49.636], husiatyn: [26.2157, 49.0064], zbruchMouth: [26.4436, 48.5385],
  herta: [26.24, 48.21], dorna: [25.55, 47.30], slanic: [26.37, 46.225], casin: [26.50, 46.10], orsova: [22.47, 44.68],
  timok: [22.66, 44.21], turtucaia: [26.45, 44.03], siretMouth: [28.0301, 45.3954], prutMouth: [28.2124, 45.4505], fork: [28.72, 45.225],
  georgeSea: [29.75, 44.84], chiliaSea: [29.90, 45.20], balchikSea: [28.25, 43.33], liman: [30.55, 46.02],
  putna: [26.955, 45.916], confluence: [27.4976, 45.6066], doaga: [27.352, 45.79],
  bridgehead: [23.45, 57.12], gulfArm: [24.22, 57.22], gulfSep: [24.28, 57.38], uexkull: [24.44, 56.83], dvinaArm: [24.72, 56.76], dvinaSep: [24.93, 56.68],
  friedrich: [25.25, 56.60], livani: [26.17, 56.35], vygon: [25.98, 52.69],
  leal: [23.35, 58.84], narvaBay: [28.0, 59.55], gulfFin: [28.0, 59.90], terijoki: [29.88, 60.12],
  zborovN: [25.20, 49.78], brzezany: [25.02, 49.495], narajow: [24.81, 49.25], bystrzyca: [24.36, 48.60],
  perekopW: [33.55, 46.06], perekopE: [35.05, 46.10], azov: [38.22, 47.05], febN: [28.70, 51.50], marN: [31.50, 52.45],
  aprN: [31.60, 53.10],
  // where the border of 1918 leaves that of 1914 and comes back to it, from the Prut to the Danube
  zara: [26.18, 47.83], mihaesti: [26.235, 47.54], popii: [26.38, 45.80], h789: [26.24, 45.625], h1909: [25.408, 45.391], h1880: [25.36, 45.386],
  ciobanul: [23.605, 45.398], mandrel: [23.539, 45.340], craiova: [22.61, 45.09], sec: [22.555, 45.00],
};

// ===============================================================================================================
// The borders of 1914: Germany, Russia, Austria-Hungary
const DE_SEA = z.est(BOX + 'its west side, and then ' + SEA + 'from Usedom to north of Memel', [N.west, [14, 54.3], [15.3, 54.35], [16.2, 54.6], [17.2, 54.95], [18.2, 55.0], [19.0, 54.8], [19.6, 54.75], [19.7, 55.05], [20.5, 55.12], [20.85, 55.4], [20.95, 55.7], N.memel]);
const DE_RU = z.est('the border of Prussia with Russia: Memel, Tilsit, Lyck, Soldau, Thorn and Ostrowo Prussian, Tauroggen, Suwałki, Mława, Kalisz and Częstochowa Russian, to the corner of the three empires at Myslowitz' + NO14, [N.memel, [21.30, 55.82], [21.60, 55.65], [21.90, 55.45], [22.15, 55.25], [22.45, 55.12], [22.84, 55.06], [22.86, 54.78], [22.80, 54.55], [22.79, 54.36], [22.62, 54.22], [22.65, 54.05], [22.62, 53.88], [22.48, 53.72], [22.15, 53.55], [21.90, 53.43], [21.50, 53.33], [21.00, 53.25], [20.65, 53.22], [20.38, 53.18], [19.95, 53.15], [19.65, 53.18], [19.40, 53.22], [19.05, 53.10], [18.82, 52.90], [18.45, 52.72], [18.33, 52.62], [18.20, 52.48], [18.00, 52.38], [17.83, 52.30], [17.70, 52.18], [17.85, 51.98], [18.02, 51.76], [18.13, 51.55], [18.17, 51.30], [18.38, 51.10], [18.55, 50.98], [18.80, 50.78], [19.02, 50.55], [19.05, 50.40], N.myslowitz]);
const DE_AH = z.est('the border of Prussian with Austrian Silesia, Pless and Ratibor Prussian, Auschwitz, Ostrau and Troppau Austrian, and from Jägerndorf the border of Czechia with Poland and Saxony today, which kept the old line' + NO14,
  [N.myslowitz, [19.20, 50.05], [19.00, 49.97], [18.78, 49.93], [18.55, 49.93], [18.33, 49.92], [18.22, 49.87], [17.98, 49.94], ...today('Czechia', [17.72, 50.11], [14.02, 50.81]).slice(0, -1), N.west]);
const AH_RU_W = z.est('the border of Russia with Galicia north of Cracow, down the Vistula past Sandomierz to the mouth of the San, and east by the Tanew: Cracow and Rozwadów Austrian, Sandomierz and Tarnogród Russian' + NO14,
  [N.myslowitz, [19.45, 50.26], [19.80, 50.20], [20.10, 50.14], ...river('vistula', [20.25, 50.09], [21.84, 50.74]), [22.05, 50.66], [22.25, 50.54], [22.33, 50.42], [22.50, 50.33], N.tarnogrod]);
const AH_RU_BUG = z.est('the border of Russia with Galicia from the Tanew over the Bug to north of Brody: Bełżec, Belz and Sokal Austrian, Tomaszów and Berestechko Russian' + NO14, [N.tarnogrod, [22.95, 50.33], [23.15, 50.37], [23.40, 50.42], [23.65, 50.39], [23.85, 50.43], [24.05, 50.50], [24.15, 50.55], [24.30, 50.55], [24.50, 50.48], [24.70, 50.41], N.brody]);
const AH_RU_BRODY = z.est('the border of Russia with Galicia from north of Brody to the head of the Zbrucz: Brody and Zbaraż Austrian, Radziwiłłów and Pochayiv Russian' + NO14, [N.brody, [25.17, 50.22], [25.20, 50.12], [25.27, 50.04], [25.43, 49.97], [25.70, 49.86], [26.00, 49.74], N.zbruchHead]);
const ZBRUCH_N = pin(z.src('020.49', z.feature('zbruch'), N.zbruchHead, N.husiatyn), N.zbruchHead);
N.husiatyn = end(ZBRUCH_N);   // "the river Zbrucz, the old border of Austria and Russia"
const ZBRUCH_S = pin(z.src('020.49', z.feature('zbruch'), N.husiatyn, N.zbruchMouth), N.husiatyn, N.zbruchMouth);
const BUK_BESS = z.est('the border of the Bukovina with Bessarabia from the Dniester to the Prut: Chotin and Nowosielitza Russian, Czernowitz Austrian' + NO14, [N.zbruchMouth, [26.36, 48.46], [26.25, 48.34], [26.23, 48.25], N.herta]);
const BUK_WHY = 'the border of the Bukovina with Moldavia: Sereth, Suczawa and Kimpolung Austrian, Herța and Fălticeni Romanian; the Russians and then the Romanians still held the south-east of the Bukovina, with Sereth and Suczawa, after August 1917, to 14 March 1918 (Austrian official history, army report of that day), a scrap the map design leaves undrawn' + NO14;
const BUK_RO_N = z.est(BUK_WHY, [N.herta, [26.15, 48.12], [26.12, 47.95], N.zara]);
const BUK_RO_M = z.est(BUK_WHY, [N.zara, [26.22, 47.75], [26.28, 47.66], N.mihaesti]);
const BUK_RO_S = z.est(BUK_WHY, [N.mihaesti, [26.10, 47.50], [25.85, 47.40], N.dorna]);
const BUK_RO = [BUK_RO_N, BUK_RO_M, BUK_RO_S];
const CARP_N = z.est('the border of Transylvania with Moldavia on the crest of the Carpathians, from Dorna Watra to above Slănic: Borsec, Tulgheș and Gyimes Hungarian, Bicaz, Palanca and Slănic Romanian' + NO14, [N.dorna, [25.32, 47.15], [25.55, 47.09], [25.80, 47.00], [25.86, 46.88], [25.95, 46.75], [26.07, 46.66], [26.09, 46.56], [26.17, 46.45], [26.24, 46.34], [26.30, 46.27], [26.32, 46.23], N.slanic]);
const CARP_OITUZ = z.est('the border of Transylvania with Moldavia across the Oituz valley: Poiana Sărată Hungarian, Hârja and Slănic Romanian' + NO14, [N.slanic, [26.42, 46.18], [26.465, 46.156], N.casin]);
const CREST = (part, pts) => z.est(`the border of Transylvania and the Banat with Moldavia and Wallachia, ${part}: Brețcu, Kronstadt, Petrozsény and Orsova Hungarian, Lepșa, Sinaia, Câineni and Târgu Jiu Romanian; drawn by the edges of the Romanian counties of today, which kept much of it` + NO14, pts);
const CARP_S = [   // the second, the fourth, the sixth and the eighth part stayed the border in 1918
  CREST('from the Oituz to south-west of Popii', [N.casin, [26.47, 46.02], [26.40, 45.92], N.popii]),
  CREST('from Popii to the valley of the Buzău', [N.popii, [26.40, 45.76], [26.32, 45.61], [26.28, 45.60], N.h789]),
  CREST('from the valley of the Buzău to the Strunga', [N.h789, [26.19, 45.57], [26.10, 45.56], [26.05, 45.48], [25.92, 45.51], [25.88, 45.45], [25.85, 45.44], [25.79, 45.47], [25.65, 45.49], [25.58, 45.515], [25.43, 45.45], N.h1909]),
  CREST('at the Strunga', [N.h1909, N.h1880]),
  CREST('from the Strunga over the Făgăraș mountains to the Ciobanul', [N.h1880, [25.31, 45.395], [25.21, 45.52], [25.10, 45.57], [24.98, 45.58], [24.84, 45.56], [24.71, 45.60], [24.53, 45.56], [24.32, 45.56], [24.17, 45.54], [24.07, 45.50], [23.79, 45.51], [23.63, 45.45], N.ciobanul]),
  CREST('from the Ciobanul to the Mandrel', [N.ciobanul, [23.585, 45.36], N.mandrel]),
  CREST('from the Mandrel to the Cserna', [N.mandrel, [23.45, 45.31], [23.36, 45.32], [23.17, 45.27], [23.09, 45.28], [23.01, 45.26], [22.89, 45.30], [22.67, 45.24], [22.58, 45.15], N.craiova]),
  CREST('from the Cserna to the Sec', [N.craiova, N.sec]),
  CREST('from the Sec to the Danube at Orsova', [N.sec, [22.50, 44.88], [22.475, 44.76], N.orsova]),
];
const AH_SERBIA = z.est('the border of Austria-Hungary with Serbia and Montenegro: the Danube, the Sava, then the Drina and the border of Bosnia today, Semlin and Orsova Hungarian, Belgrade and Šabac Serbian' + NO14,
  [N.orsova, ...river('danube', N.orsova, [20.47, 44.83], 0.01).slice(1), ...river('sava', [20.44, 44.82], [19.37, 44.89], 0.01), ...today('Bosnia and Herz.', [19.35, 44.88], [18.46, 42.57]), [18.48, 42.5]]);
const AH_EDGE = z.est(BOX + 'its south and west sides, and between them ' + SEA + 'off the islands of Dalmatia', [[18.48, 42.5], [17.0, 42.5], [15.9, 42.7], [15.0, 43.4], [14, 44.2], N.west]);

// ===============================================================================================================
// The borders of 1914: Romania, Bulgaria, Bessarabia, Finland
const DAN_SERBIA = z.est('the Danube below Orsova, the border of Romania with Serbia, to the mouth of the Timok' + NO14, pin({ points: river('danube', N.orsova, N.timok) }, N.orsova, N.timok).points);
// in two parts: the river of the map doubles back on itself for 500 m near 23.32 E
const DAN_BULG = z.est('the Danube, the border of Romania with Bulgaria, from the Timok to above Turtucaia' + NO14, [N.timok, ...river('danube', N.timok, [23.23, 43.878]).slice(1), ...river('danube', [23.37, 43.885], N.turtucaia).slice(0, -1), N.turtucaia]);
const DOB_1913 = z.est('the Romanian and Bulgarian border of 1913 from the Danube above Turtucaia to the sea south of Balchik: Turtucaia, Silistra, Dobrich and Balchik Romanian, Ruse and Varna Bulgarian; no claim gives the line', [N.turtucaia, [26.70, 43.94], [27.40, 43.68], [28.05, 43.38], N.balchikSea]);
const BG_SEA = z.est(SEA + 'off Varna and Burgas, and then ' + BOX + 'its south side', [N.balchikSea, [28.15, 42.9], [28.1, 42.5], [22.42, 42.5]]);
const BG_SERBIA = z.est('the border of Bulgaria with Serbia of 1913: Bosilegrad, Tsaribrod and Vidin Bulgarian, Pirot and Zaječar Serbian; no claim gives it', [[22.42, 42.5], [22.42, 42.58], [22.52, 42.85], [22.62, 43.02], [22.68, 43.14], [22.95, 43.18], [22.70, 43.40], [22.50, 43.62], [22.36, 43.80], [22.42, 44.00], [22.55, 44.08], N.timok]);
const DOB_SEA = z.est(SEA + 'off the Dobruja from Balchik to the St George mouth of the Danube', [N.balchikSea, [28.75, 43.30], [28.85, 44.0], [28.95, 44.45], N.georgeSea]);
const GEORGE = pin(z.src('060.64', z.feature('danube'), N.fork, [28.747, 45.231]), N.fork, [28.80, 45.215]);
const GEORGE_ARM = z.est('the St George arm of the Danube below Tulcea, by Mahmudia to the sea: 060.64 gives the arm as the edge of the Dobruja given up in 1918, and before that it is taken as the front, since the armies stood on the lower Danube (010.3); Natural Earth has not the arm', [[28.80, 45.215], [28.87, 45.18], [28.98, 45.12], [29.08, 45.08], [29.22, 45.02], [29.35, 44.99], [29.48, 44.93], N.georgeSea]);
const DAN_GALATI = pin(z.src('010.3', z.feature('danube'), N.siretMouth, N.prutMouth), N.siretMouth, N.prutMouth);   // "on the lower Danube, the Sereth and the Putna"
const DAN_RENI = pin(z.src('010.3', z.feature('danube'), N.prutMouth, N.fork), N.prutMouth, N.fork);
const CHILIA = z.est('the Chilia arm of the Danube, the border of Romania with Bessarabia: Izmail and Vylkove Russian, the delta Romanian' + NO14, [[28.80, 45.215], [28.80, 45.30], [28.95, 45.31], [29.15, 45.40], [29.30, 45.44], [29.55, 45.38], [29.68, 45.24], N.chiliaSea]);
const DELTA_SEA = z.est(SEA + 'off the delta of the Danube', [N.chiliaSea, [29.90, 45.0], N.georgeSea]);
// Both rivers are cut where the north of Bessarabia, occupied from March 1918, ends
const cut = (pts, at) => { const l = T.lineString(pts), p = T.nearestPointOnLine(l, at), q = p.geometry.coordinates, i = p.properties.index; return [[...pts.slice(0, i + 1), q], [q, ...pts.slice(i + 1)]]; };
const PRUT_CUT = cut(pin({ points: river('prut', N.herta, N.prutMouth) }, N.herta, N.prutMouth).points, [26.90, 48.21]);
const PRUT = PRUT_CUT.map(p => z.est('the Prut, the border of Romania with Bessarabia' + NO14, p));
const DNIESTER = cut([N.zbruchMouth, ...river('dniester', N.zbruchMouth, [30.35, 46.25]).slice(1), [30.44, 46.13], N.liman], [27.35, 48.45]).map(p => z.est('the Dniester, the edge of the Russian province of Bessarabia, which joined Romania in April 1918 (060.69): no claim gives its border', p));
const N_BESS = z.est('the south edge of the north of Bessarabia, occupied by Austro-Hungarian troops from March 1918 (Dornik and Lieb) and held through that year: Chotin and Lipkany taken by 2 March (army report); how far south they held it no source says, and it is drawn just past Lipkany', [end(DNIESTER[0]), [27.12, 48.33], end(PRUT[0])]);
const BESS_SEA = z.est(SEA + 'off Bessarabia between the Danube and the Dniester', [N.chiliaSea, [30.0, 45.65], N.liman]);
const FIN_RU = z.est('the border of the Grand Duchy of Finland over the Karelian isthmus to Lake Ladoga: Terijoki Finnish, Beloostrov Russian; no claim gives it', [N.terijoki, [29.96, 60.17], [30.20, 60.28], [30.48, 60.40], [30.60, 60.55], [31.0, 60.75], [31.3, 61.0]]);
const FIN_GULF = z.est(SEA + 'in the Gulf of Finland, between the Finnish islands and Kronstadt', [N.gulfFin, [28.9, 59.98], [29.5, 60.07], N.terijoki]);
const FIN_SEA = z.est(BOX + 'its north side, and then ' + SEA + 'round the Finnish coast with the Åland Islands', [[31.3, 61.0], [18.95, 61.0], [18.95, 60.0], [20.5, 59.55], [22.9, 59.60], [24.9, 59.88], [26.9, 59.92], N.gulfFin]);

// ===============================================================================================================
// The coasts of Russia
const COURLAND_SEA = z.est(SEA + 'off Courland, from north of Memel round Cape Kolka to the Gulf of Riga', [N.memel, [20.75, 56.5], [21.1, 57.3], [21.5, 57.72], [22.1, 57.76], [22.65, 57.88], [23.0, 57.55], N.bridgehead]);
const RIGA_SEA_A = z.est(SEA + 'in the Gulf of Riga off the mouth of the Dvina', [N.bridgehead, [23.95, 57.14], N.gulfArm]);
const RIGA_SEA_B = z.est(SEA + 'in the Gulf of Riga north-east of Riga', [N.gulfArm, N.gulfSep]);
const LIV_SEA_A = z.est(SEA + 'in the Gulf of Riga along Livonia, with the isles of Runö and Kynö, to the south end of Moon Sound', [N.gulfSep, [24.1, 57.7], [23.1, 57.7], [23.1, 57.95], [23.75, 58.1], [23.46, 58.38], [23.46, 58.50]]);
const LIV_SEA_B = z.est(SEA + 'in Moon Sound between Moon and the mainland', [[23.46, 58.50], [23.45, 58.68], N.leal]);
const EST_SEA = z.est(SEA + 'off Estonia, with Worms, by Hapsal and Reval to the Bay of Narva', [N.leal, [23.15, 58.90], [23.09, 58.97], [23.09, 59.25], [24.0, 59.65], [25.0, 59.75], [26.9, 59.75], N.narvaBay]);
const NARVA_SEA = z.est(SEA + 'in the Gulf of Finland off Narva', [N.narvaBay, N.gulfFin]);
const RU_EDGE = z.est(BOX + 'its north and east sides, and then ' + SEA + 'off the Kuban and the Taman to the Sea of Azov', [[31.3, 61.0], [41, 61], [41, 42.6], [39.5, 43.2], [38.5, 44.1], [37.0, 44.7], [36.62, 45.1], [36.66, 45.36], [36.75, 45.7], [37.2, 46.4], [37.8, 46.85], N.azov]);
const AZOV_SEA = z.est(SEA + 'in the Sea of Azov by Berdyansk and Mariupol', [N.azov, [37.6, 46.85], [36.8, 46.45], [35.3, 46.2], N.perekopE]);
const ISTHMUS = z.est('the isthmus of Perekop and the Sivash, the edge of the Crimea and the mainland: 060.55 has the Germans break into the Crimea at the isthmus, and no claim gives a line', [N.perekopW, [33.62, 46.15], [33.85, 46.17], [34.4, 46.08], [34.55, 45.98], [34.8, 46.08], N.perekopE]);
const CRIMEA_SEA = z.est(SEA + 'round the Crimea by Sevastopol and Kerch', [N.perekopW, [33.2, 45.90], [32.4, 45.55], [32.3, 45.3], [33.1, 44.95], [33.2, 44.4], [34.2, 44.25], [35.5, 44.75], [36.5, 44.92], [36.62, 45.1], [36.66, 45.36], [36.5, 45.6], [35.4, 45.6], N.perekopE]);
const ODESSA_SEA = z.est(SEA + 'off Odessa and the mouth of the Dnieper to Perekop', [N.liman, [30.95, 46.2], [31.4, 46.1], [32.2, 45.98], [33.1, 45.95], N.perekopW]);
// The islands of the Gulf of Riga
const OD = z.est(SEA + 'in the sound between Ösel and Dagö', [[21.5, 58.66], [22.98, 58.66]]);
const OM = z.est(SEA + 'in the narrow sound between Ösel and Moon, which the causeway crosses', [[22.98, 58.66], [23.045, 58.595], [23.088, 58.581], [23.123, 58.566], [23.185, 58.533], [23.225, 58.52], [23.35, 58.50], [23.46, 58.50]]);
const MD = z.est(SEA + 'between Moon and Dagö', [[22.98, 58.66], [23.10, 58.76]]);
const MW = z.est(SEA + 'between Moon and Worms', [[23.10, 58.76], N.leal]);
const OSEL_SEA = z.est(SEA + 'round the west and south of Ösel, with the Sworbe peninsula', [[23.46, 58.50], [23.40, 58.3], [22.9, 58.12], [22.2, 57.84], [21.7, 57.84], [21.5, 58.66]]);
const DAGO_SEA = z.est(SEA + 'round the north of Dagö', [[23.10, 58.76], [23.07, 58.97], [23.0, 59.25], [21.8, 59.2], [21.5, 58.66]]);
const OSEL = ring(OD, OM, OSEL_SEA);
const MOON = ring(OM, LIV_SEA_B, MW, MD);
const DAGO = ring(OD, MD, DAGO_SEA);

// ===============================================================================================================
// The front from the Gulf of Riga to Galicia
const F_RIGA = z.est('the Russian bridgehead west of the Dvina: 040.4 puts the II and VI Siberian Corps in it, and how much of it was left before September is in doubt (040.5); drawn as in the winter, Kemmern and Olaini Russian, Mitau and Kalnciems German, to the Dvina opposite Uexküll; no source gives the line', [N.bridgehead, [23.41, 57.02], [23.44, 56.92], [23.63, 56.83], [23.78, 56.74], [23.98, 56.72], [24.22, 56.74], N.uexkull]);
const DV_A = pin(z.src('040.4', z.feature('daugava'), N.uexkull, N.dvinaArm), N.uexkull, N.dvinaArm);   // "along the east bank"
const DV_B = pin(z.src('040.4', z.feature('daugava'), N.dvinaArm, N.dvinaSep), N.dvinaArm, N.dvinaSep);
const DV_C = pin(z.src('010.2', z.feature('daugava'), N.dvinaSep, N.friedrich), N.dvinaSep, N.friedrich);   // "10 versts east of Friedrichstadt"
const F_JACOB = z.est('the Russian bridgehead of Jacobstadt west of the Dvina, which stood until 21 September 1917 (050.61): its depth is in no source, and it is drawn some 20 km deep', [N.friedrich, [25.35, 56.47], [25.60, 56.35], [25.90, 56.28], N.livani]);
const DV_D = z.est('the Dvina at Jacobstadt, the front once the bridgehead on its west bank was taken on 21 September 1917 (050.61); the claim gives the bridgehead and not the river', pin({ points: river('daugava', N.friedrich, N.livani) }, N.friedrich, N.livani).points);
const F_MID = z.est('the front from the Dvina to Lake Vygonovskoye, by the places of 010.2: 25 versts south of Dvinsk, the south bank of Lake Naroch, south of Baranovichi; Dvinsk and Smorgon Russian, Krevo and Baranovichi German; the course between them is inferred', [N.livani, [26.28, 56.08], [26.33, 55.90], [26.45, 55.70], [26.62, 55.60], [26.80, 55.35], [26.97, 55.10], [26.90, 54.88], [26.75, 54.79], [26.52, 54.62], [26.38, 54.49], [26.34, 54.32], [26.30, 54.10], [26.24, 53.80], [26.20, 53.45], [26.20, 53.12], [26.08, 52.88], N.vygon]);
const F_SOUTH = z.est('the front from Lake Vygonovskoye by Pinsk and the Stokhod to Galicia, north-west of Dubno (010.2): Pinsk and Kovel German, Lutsk and Dubno Russian; the course between them is inferred', [N.vygon, [26.05, 52.50], [26.12, 52.35], [26.24, 52.12], [26.10, 51.95], [25.85, 51.85], [25.58, 51.52], [25.28, 51.25], [25.02, 51.00], [24.88, 50.75], [24.88, 50.52], N.brody]);
const F_RIGA_SEP = z.est('the halt of September 1917 between the Gulf of Riga and the Dvina (040.23), short of Sigulda, where the Latvian regiments held (040.20): the course is inferred', [N.gulfSep, [24.45, 57.28], [24.66, 57.18], [24.76, 57.02], [24.86, 56.84], N.dvinaSep]);
const F_RIGA_ARM = z.est('the permanent positions east of Riga, to which the Germans drew back their advanced troops in mid-October 1917 (050.61): no source gives the line, and it is drawn a few km behind that of September', [N.gulfArm, [24.40, 57.13], [24.54, 57.03], [24.64, 56.91], N.dvinaArm]);

// The front in Galicia and the Bukovina
const G_BRODY = z.est('the front of the winter from the old border to north of Zborov: Brody Russian, Złoczów Austro-Hungarian; no source gives the line', [N.brody, [24.98, 50.18], [25.02, 50.02], [25.10, 49.88], N.zborovN]);
const G_ZBOROV_WIN = z.est('the front the Russians attacked on 1 and 2 July 1917, just east of Zborov and Koniuchy (020.12, 020.13), to 8 versts north-east of Brzeżany (010.2)', [N.zborovN, [25.20, 49.69], [25.17, 49.62], [25.10, 49.55], N.brzezany]);
const G_ZBOROV_JUL = z.est('the ground won at Zborov and Koniuchy on 1 and 2 July 1917 (020.12, 020.13), about 5 km deep: no source gives the new line', [N.zborovN, [25.12, 49.72], [25.07, 49.65], [24.99, 49.58], [24.98, 49.53], N.brzezany]);
const G_BRZEZANY = z.est('the front past Brzeżany, which stayed in the hands of the Central Powers, and over the Złota Lipa to the Narajówka: 010.9 puts the Ottoman corps between the two rivers', [N.brzezany, [24.99, 49.42], [24.94, 49.36], [24.87, 49.31], N.narajow]);
const G_STANISLAU = z.est('the front of the winter from the Narajówka over the Dniester east of Halicz and west of Stanislau, on the west bank of the Bystrzyca by Solotwina (020.5): the course is inferred', [N.narajow, [24.80, 49.17], [24.80, 49.09], [24.70, 49.02], [24.62, 48.94], [24.49, 48.82], [24.38, 48.71], N.bystrzyca]);
const G_HALICZ = z.est('the front of mid-July 1917 from the Narajówka round Halicz, taken on 10 July (020.30), to the mouth of the Lomnica', [N.narajow, [24.74, 49.17], [24.7055, 49.1391]]);
const G_LOMNICA = pin(z.src('020.34', z.feature('limnytsia'), [24.7055, 49.1391], [24.16, 48.743]), [24.7055, 49.1391], null);   // "the advance stops at the Lomnica"
const G_LOMNICA_S = z.est('from the upper Lomnica back to the line of the winter in the foothills of the Carpathians: no source gives where the ground won ended', [end(G_LOMNICA), [24.22, 48.66], N.bystrzyca]);
const G_BUKOVINA = z.est('the front over the foothills of the Carpathians to the south edge of the Bukovina: the Jablonica pass, Kirlibaba, Jakobeny and Dorna Watra Austro-Hungarian in July 1917, Kimpolung Russian until 2 August 1917, by the Austrian official history; no claim gives these places, and the course between them is inferred', [N.bystrzyca, [24.42, 48.46], [24.55, 48.33], [24.75, 48.10], [24.95, 47.90], [25.18, 47.70], [25.41, 47.52], [25.46, 47.41], N.dorna]);

// The front in Romania
const SIRET = pin(z.src('010.3', z.feature('siret'), N.confluence, N.siretMouth), N.confluence, N.siretMouth);
const PUTNA = pin(z.src('010.3', z.feature('putna'), N.putna, N.confluence), N.putna, N.confluence);
const SIRET_UP = pin(z.src('050.61', z.feature('siret'), N.doaga, N.confluence), N.doaga, N.confluence);   // "the Germans face the Romanians on the Sereth"
// The summit is on no map read: Article XI puts it south of point 737 and north of the Războiului
const MAGURA_N = [[26.52, 46.125], [26.565, 46.128]];
const R_MARASTI_WIN = z.est('the front from the Oituz to the Putna before the attack of July 1917: Mărăști, Câmpuri and Soveja in the hands of the Central Powers; the course is inferred from the towns the Romanians then took (030.14, 030.18); round the summit of the Măgura Cașinului, which the Austro-Hungarians held', [N.casin, ...MAGURA_N, [26.65, 46.12], [26.80, 46.07], [26.90, 46.03], [26.92, 45.97], N.putna]);
const R_MARASTI_AUG = z.est('from the old border to the upper Putna round the basin of Soveja, which the Romanians entered on 26 July 1917 (030.14), some 20 km from where they set out (030.18): east of the summit of the Măgura Cașinului, which the Austrian official history has held against every attack (030.17 holds it in doubt), and west of the Mt. Resboiului, taken on 30 July; the course is inferred', [N.casin, ...MAGURA_N, [26.568, 46.09], [26.55, 46.065], [26.52, 46.03], [26.52, 45.97], [26.56, 45.93]]);
const R_PUTNA_AUG = pin(z.src('030.15', z.feature('putna'), [26.56, 45.93], N.putna), [26.56, 45.93], N.putna);   // "the Romanians reach the upper Putna"
const R_OITUZ_SEP = z.est('the front of September 1917 from the old border by the Oituz to the Siret: Coșna, Soveja and Panciu in the hands of the Central Powers (030.72, 030.70, 030.38), Mărășești Romanian (030.43), some 6 to 8 km gained before it (030.49); the course is inferred', [N.slanic, [26.45, 46.232], [26.57, 46.235], [26.603, 46.205], [26.60, 46.14], [26.70, 46.08], [26.87, 46.04], [26.98, 45.985], [27.08, 45.965], [27.15, 45.93], [27.20, 45.89], [27.212, 45.862], [27.26, 45.852], [27.325, 45.84], N.doaga]);

// ===============================================================================================================
// Ukraine, and the advance of February to April 1918
const UK_W = z.src('050.53', [N.tarnogrod, [22.733, 50.367], [22.733, 50.55], [22.967, 50.683], [23.167, 51.0], [22.967, 51.3], [22.624, 51.783], [22.783, 51.983], [22.883, 52.317], [23.05, 52.333], [23.381, 52.369], [23.82, 52.40], [24.464, 52.557], N.vygon]);   // the treaty's places, Tarnogród to its "Vydonovsk Lake"
const UK_NW = z.est('the north edge of Ukraine from Lake Vygonovskoye, where the line of the treaty ends (050.53), through the Pripet marshes along the province of Volhynia: no claim gives it', [N.vygon, [26.6, 52.35], [27.2, 52.0], [27.8, 51.65], N.febN]);
const UK_N = z.est('the north edge of the provinces of Volhynia, Kiev and Chernigov: Ovruch and Chernigov inside, Gomel outside; no claim gives it', [N.febN, [29.4, 51.4], [30.55, 51.45], [30.75, 51.95], [31.2, 52.15], N.marN]);
const UK_NE = z.est('the north and east edge of the provinces of Chernigov, Kharkov and Yekaterinoslav: Starodub, Sumy and Lugansk inside, Bryansk, Belgorod and Taganrog outside; inferred from the lands the Central Powers later held as Ukraine (060.58), no claim gives it', [N.marN, [31.65, 52.95], [32.6, 53.2], [33.3, 52.95], [34.1, 52.2], [34.2, 51.3], [35.5, 50.5], [36.8, 50.33], [38.2, 49.98], [40.0, 49.6], [39.8, 48.6], [39.2, 48.0], [38.3, 47.5], N.azov]);
const A_FEB_N = z.est('the land the advance had reached by 24 February 1918: Leal, Dvinsk and Minsk taken (060.20, 060.10, 060.12), and Dorpat on the morning of that day (army report of 25 February), Reval, Pskov, Polotsk and Borisov not yet; no source gives a line between them', [N.leal, [23.65, 58.77], [24.2, 58.77], [25.3, 58.63], [26.5, 58.52], [27.0, 58.42], [27.42, 58.05], [27.45, 57.6], [27.4, 57.1], [27.7, 56.4], [27.9, 55.6], [28.1, 54.8], [28.05, 54.2], [27.95, 53.3], [28.2, 52.2], N.febN]);
const A_FEB_S = z.est('the land the advance had reached in Ukraine by 24 February 1918: Lutsk and Zhitomir taken (060.11, 060.13); no source gives a line', [N.febN, [28.9, 51.0], [28.88, 50.25], [28.4, 50.05], [27.2, 49.9], N.zbruchHead]);
const A_MAR_N = z.est('the land the advance had reached by 3 March 1918: Reval, Pskov, Polotsk, Borisov and Gomel taken (060.21, 060.27, 060.6, 060.44), the troops still before Narva by the army report (060.28); no source gives a line between them', [N.narvaBay, [28.02, 59.40], [27.90, 59.22], [27.55, 58.95], [27.45, 58.6], [27.6, 58.25], [28.1, 58.05], [28.6, 57.95], [28.75, 57.4], [28.8, 56.3], [29.1, 55.6], [29.2, 54.8], [29.7, 53.4], [30.8, 52.85], N.marN]);
const A_MAR_S = z.est('the land the advance had reached in Ukraine by 3 March 1918: Kiev taken (060.31), and Podolia along the railway to Odessa (060.33), with Proskurov, Kamenets, Chotin and Lipkany reached by the army report of 2 March; Bakhmach not yet (060.42); no source gives a line', [N.marN, [31.1, 51.9], [30.95, 51.2], [30.92, 50.6], [30.80, 50.2], [29.7, 49.7], [28.9, 49.1], [28.4, 48.75], [27.7, 48.65], end(DNIESTER[0])]);
const A_APR_N = z.est('the land held at the end of April 1918, from the Gulf of Finland to the edge of Ukraine: Ludendorff has the advance reach Narva, Pskov, Polotsk, Orsha and Mogilev, and no later one north of Ukraine; the day of Narva is in doubt (060.28); the course between them is inferred', [N.narvaBay, [28.25, 59.50], [28.28, 59.35], [27.95, 59.10], [27.55, 58.95], [27.45, 58.6], [27.6, 58.25], [28.1, 58.05], [28.6, 57.95], [28.75, 57.4], [28.8, 56.3], [29.1, 55.6], [29.7, 54.95], [30.45, 54.62], [30.58, 54.48], [30.48, 53.85], [30.9, 53.35], N.aprN]);
const A_APR_E = z.est('the perimeter of the end of April 1918 beyond the land Ukraine claimed: Surazh, Rylsk, Sudzha, Belgorod, Valuyki and Millerovo on it by Skrukwa, whose study 060.58 quotes; he has Novocherkassk and Rostov on it too, but Rostov fell on 8 May (060.59), so both stay outside, with Taganrog, whose day no source read gives; the course between the places is inferred', [N.aprN, [32.45, 53.08], [33.3, 52.95], [34.2, 52.2], [34.78, 51.62], [35.36, 51.21], [36.68, 50.63], [38.2, 50.24], [39.6, 49.75], [40.46, 48.96], [40.0, 48.45], [39.2, 48.0], [38.3, 47.5], N.azov]);
const DOB_1918 = z.est('the new border of 1918 across the Dobruja, by the places of Article X a of the treaty of Bucharest: from the Danube west of Cochirleni by the Pestera valley, north of Mircea Vodă, along the wall of Trajan, north of Omurcea (Valu lui Traian today) and 1 km north of Agigea to the sea, Constanța and Cernavodă north of it; the hills it names and its Osmancea are on no map read, and the course between the places is inferred', [[27.975, 44.265], [28.01, 44.256], [28.045, 44.236], [28.10, 44.215], [28.135, 44.245], [28.165, 44.30], [28.192, 44.319], [28.235, 44.295], [28.28, 44.225], [28.36, 44.195], [28.445, 44.177], [28.52, 44.145], [28.585, 44.112], [28.63, 44.092], [28.70, 44.075], [28.90, 44.06]]);

// ===============================================================================================================
// The lands, each on its days
const RU_AH_S = [ZBRUCH_S, ZBRUCH_N, AH_RU_BRODY];                  // the old border, from the Dniester to Brody
const AH_BACK = [CARP_S, AH_SERBIA, AH_EDGE, DE_AH, AH_RU_W, AH_RU_BUG];
const AH_WHOLE = ring(CARP_OITUZ, ...AH_BACK, AH_RU_BRODY, ZBRUCH_N, ZBRUCH_S, BUK_BESS, BUK_RO, CARP_N);
const AH_WINTER = ring(CARP_OITUZ, ...AH_BACK, G_BRODY, G_ZBOROV_WIN, G_BRZEZANY, G_STANISLAU, G_BUKOVINA, CARP_N);
const AH_JULY = ring(CARP_OITUZ, ...AH_BACK, G_BRODY, G_ZBOROV_JUL, G_BRZEZANY, G_HALICZ, G_LOMNICA, G_LOMNICA_S, G_BUKOVINA, CARP_N);
const RO_WINTER = ring(G_BRODY, G_ZBOROV_WIN, G_BRZEZANY, G_STANISLAU, G_BUKOVINA, BUK_RO, BUK_BESS, ...RU_AH_S);
const RO_JULY = ring(G_BRODY, G_ZBOROV_JUL, G_BRZEZANY, G_HALICZ, G_LOMNICA, G_LOMNICA_S, G_BUKOVINA, BUK_RO, BUK_BESS, ...RU_AH_S);
const BULGARIA = ring(DAN_BULG, DOB_1913, BG_SEA, BG_SERBIA);
const GERMANY = ring(DE_SEA, DE_RU, DE_AH);
const FINLAND = ring(FIN_RU, FIN_SEA, FIN_GULF);

// Romania: Moldavia with the delta, whose stages differ by the front alone
const DELTA = ring(GEORGE_ARM, DELTA_SEA, CHILIA);
const MOLDAVIA = (...front) => z.union(ring(DAN_GALATI, PRUT, BUK_RO, CARP_N, ...front), DELTA);
const R_WIN = [CARP_OITUZ, R_MARASTI_WIN, PUTNA, SIRET];
const R_AUG = [CARP_OITUZ, R_MARASTI_AUG, R_PUTNA_AUG, PUTNA, SIRET];
const R_SEP = [R_OITUZ_SEP, SIRET_UP, SIRET];
const BESSARABIA = ring(DNIESTER, BUK_BESS, PRUT, DAN_RENI, GEORGE, CHILIA, BESS_SEA);
const BESS_SOUTH = ring(DNIESTER[1], N_BESS, PRUT[1], DAN_RENI, GEORGE, CHILIA, BESS_SEA);   // without the occupied north
const BESS_BACK = [N_BESS, PRUT[0], BUK_BESS, ZBRUCH_S];   // the edge of the occupied north, from the Dniester to Husiatyn
// The occupied south of Romania
const WALLACHIA = (...front) => ring(DAN_SERBIA, DAN_BULG, DOB_1913, DOB_SEA, GEORGE_ARM, GEORGE, DAN_RENI, DAN_GALATI, ...front.toReversed(), CARP_S);
const W_WIN = WALLACHIA(R_MARASTI_WIN, PUTNA, SIRET);
const W_AUG = WALLACHIA(R_MARASTI_AUG, R_PUTNA_AUG, PUTNA, SIRET);
const W_SEP = WALLACHIA(CARP_OITUZ, ...R_SEP);

// The occupied land of Russia
const CP_BACK = [AH_RU_BUG, AH_RU_W, DE_RU];
const FRONT_N = [DV_C, F_JACOB, F_MID], FRONT_N2 = [DV_C, DV_D, F_MID];
const E_WIN = ring(COURLAND_SEA, F_RIGA, DV_A, DV_B, ...FRONT_N, F_SOUTH, ...CP_BACK);
const E_SEP = ring(COURLAND_SEA, RIGA_SEA_A, RIGA_SEA_B, F_RIGA_SEP, ...FRONT_N, F_SOUTH, ...CP_BACK);
const E_LSEP = ring(COURLAND_SEA, RIGA_SEA_A, RIGA_SEA_B, F_RIGA_SEP, ...FRONT_N2, F_SOUTH, ...CP_BACK);
const E_ARM = ring(COURLAND_SEA, RIGA_SEA_A, F_RIGA_ARM, DV_B, ...FRONT_N2, F_SOUTH, ...CP_BACK);
const E_TREATY = ring(COURLAND_SEA, RIGA_SEA_A, F_RIGA_ARM, DV_B, ...FRONT_N2, UK_W, AH_RU_W, DE_RU);
const TO_LEAL = [COURLAND_SEA, RIGA_SEA_A, RIGA_SEA_B, LIV_SEA_A, LIV_SEA_B];
const E_FEB = ring(...TO_LEAL, A_FEB_N, A_FEB_S, AH_RU_BRODY, ...CP_BACK);
const E_MAR = ring(...TO_LEAL, EST_SEA, A_MAR_N, A_MAR_S, ...BESS_BACK, ZBRUCH_N, AH_RU_BRODY, ...CP_BACK);
const CRIMEA = ring(ISTHMUS, CRIMEA_SEA);
const E_APR = z.union(ring(...TO_LEAL, EST_SEA, A_APR_N, A_APR_E, AZOV_SEA, ISTHMUS, ODESSA_SEA, DNIESTER[1], ...BESS_BACK, ZBRUCH_N, AH_RU_BRODY, ...CP_BACK), CRIMEA);
const ISLES = [OSEL, MOON, DAGO];

// Russia: the land east of the front, then without Finland, then without Ukraine
const RU_N = [LIV_SEA_B, EST_SEA, NARVA_SEA], NORTH_FIN = [FIN_SEA, RU_EDGE], NORTH = [FIN_GULF, FIN_RU, RU_EDGE];
const RU_S = [AZOV_SEA, ISTHMUS, ODESSA_SEA, DNIESTER, ...RU_AH_S];   // to it the Crimea and Bessarabia are added
const russia = (coast, front) => z.union(ring(LIV_SEA_A, ...RU_N, ...NORTH, ...RU_S, F_SOUTH, ...front.toReversed(), ...coast), CRIMEA, BESSARABIA);
const RUSSIA_WIN = z.union(russia([RIGA_SEA_A, RIGA_SEA_B], [F_RIGA, DV_A, DV_B, ...FRONT_N]), FINLAND, ...ISLES);
const RUSSIA_SEP = z.union(russia([], [F_RIGA_SEP, ...FRONT_N]), FINLAND, ...ISLES);
const RUSSIA_LSEP = z.union(russia([], [F_RIGA_SEP, ...FRONT_N2]), FINLAND, ...ISLES);
const RUSSIA_OSEL = z.union(russia([], [F_RIGA_SEP, ...FRONT_N2]), FINLAND, MOON, DAGO);
const ARM = [F_RIGA_ARM, DV_B, ...FRONT_N2];
const RUSSIA_DEC = russia([RIGA_SEA_B], ARM);
const RUSSIA_OCT = z.union(RUSSIA_DEC, FINLAND);
const RUSSIA_FEB = z.union(ring(LIV_SEA_A, ...RU_N, ...NORTH, UK_NE, UK_N, UK_NW, ...ARM.toReversed(), RIGA_SEA_B), CRIMEA, BESSARABIA);
const RUSSIA_LFEB = z.union(ring(EST_SEA, NARVA_SEA, ...NORTH, UK_NE, UK_N, A_FEB_N), CRIMEA, BESSARABIA);
const RUSSIA_EAST = ring(NARVA_SEA, ...NORTH, UK_NE, A_MAR_N);
const RUSSIA_MAR = z.union(RUSSIA_EAST, CRIMEA, BESS_SOUTH);
const RUSSIA_APR = ring(NARVA_SEA, ...NORTH, A_APR_E, A_APR_N);

const UK_REST = [UK_NE, AZOV_SEA, ISTHMUS, ODESSA_SEA, DNIESTER];
const UKR_TREATY = ring(UK_NW, UK_N, ...UK_REST, ...RU_AH_S, AH_RU_BUG, UK_W);
const UKR_FEB = ring(UK_NW, UK_N, ...UK_REST, ...RU_AH_S, F_SOUTH);
const UKR_LFEB = ring(UK_N, ...UK_REST, ZBRUCH_S, ZBRUCH_N, A_FEB_S);
const UKR_MAR = ring(UK_NE, AZOV_SEA, ISTHMUS, ODESSA_SEA, DNIESTER[1], A_MAR_S);

// The peace of Bucharest: the strip of the passes, and the Dobruja shared out
const RO_APR = z.union(MOLDAVIA(...R_SEP), BESS_SOUTH);
const XI = (part, pts) => z.est(`the new border of Austria-Hungary with Romania by Article XI of the treaty of Bucharest, ${part}; the places are set by today's villages and peaks, and the course between them is inferred`, pts);
const ON_PRUT = cut(PRUT[0].points, [26.30, 48.19])[0], ON_DANUBE = cut(DAN_SERBIA.points, [22.59, 44.63])[0];
// Each piece of the strip: the old border one way, the new one back
const HERTA = z.region(BUK_RO_N, XI('from south-east of La Zara by the eastern edges of Talpa and Baranca and east of Dersca to the Prut 1 km east of Lunca, with Herța Austro-Hungarian', [N.zara, [26.23, 47.86], [26.25, 47.902], [26.235, 47.985], [26.28, 48.06], [26.33, 48.133], [26.325, 48.17], ON_PRUT.at(-1)]), z.back(z.est('the Prut at Herța, the edge of Bessarabia', ON_PRUT)));
const STRIP_E = z.region(BUK_RO_S, CARP_N, CARP_OITUZ, CARP_S[0], XI('from south-west of Popii to Mihăiești: 4 km west of Lepșa, 1 km east of the Măgura Cașinului, the south-west edge of Hârja, the slopes east of the Nemira, 3 km west of Poiana Uzului, by Preluci, Agăș and Tașca, round the Ceahlău, by Grințieș and Fărcașa, 2 km south of Păiseni, by Rotopănești', [N.popii, [26.45, 45.825], [26.455, 45.86], [26.49, 45.90], [26.525, 45.95], [26.585, 46.012], [26.62, 46.065], [26.60, 46.09], [26.565, 46.11], [26.56, 46.155], [26.515, 46.16], [26.476, 46.159], [26.455, 46.175], [26.42, 46.20], [26.426, 46.228], [26.39, 46.245], [26.345, 46.262], [26.325, 46.335], [26.29, 46.40], [26.272, 46.456], [26.24, 46.485], [26.20, 46.54], [26.18, 46.60], [26.17, 46.64], [26.14, 46.705], [26.125, 46.743], [26.08, 46.82], [26.03, 46.897], [26.00, 46.95], [25.968, 46.992], [25.925, 47.005], [25.89, 47.04], [25.90, 47.10], [25.87, 47.17], [25.945, 47.253], [26.03, 47.34], [26.10, 47.413], [26.16, 47.452], [26.198, 47.508], N.mihaesti]));
const STRIP_BUZAU = z.region(CARP_S[2], XI('from the Strunga to the valley of the Buzău: by the cave of the Ialomița, the Caraiman, the northern edge of Azuga, the Cazacu, south of the Prislop and the Grohotiș, south of the Tătar-Havaș pass, north-west of Gura Siriului', [N.h1909, [25.437, 45.393], [25.492, 45.416], [25.505, 45.44], [25.565, 45.453], [25.60, 45.44], [25.619, 45.418], [25.68, 45.385], [25.78, 45.385], [25.865, 45.397], [25.95, 45.435], [26.047, 45.465], [26.12, 45.50], [26.19, 45.535], [26.22, 45.58], N.h789]));
const STRIP_OLT = z.region(CARP_S[4], XI('from the Ciobanul to the Strunga: south of Ciungetu, 2 km south of Boișoara, by the northern edge of Titești, 1 km south of the Comarnicul, over the Bătrâna and the Păpușa, across the road from Câmpulung to Kronstadt', [N.ciobanul, [23.75, 45.385], [23.95, 45.375], [24.15, 45.39], [24.30, 45.40], [24.36, 45.424], [24.40, 45.43], [24.47, 45.46], [24.557, 45.50], [24.75, 45.495], [25.002, 45.496], [25.061, 45.503], [25.15, 45.46], [25.22, 45.42], [25.29, 45.39], N.h1880]));
const STRIP_JIU = z.region(CARP_S[6], XI('from the mouth of the Craiova brook up the Cserna, then east across the road south of the Vulkan pass and the Jiu south of Lainici, and up the Sadu to the Mandrel', [N.craiova, [22.69, 45.125], [22.78, 45.19], [22.90, 45.22], [23.10, 45.235], [23.31, 45.245], [23.388, 45.253], [23.47, 45.26], [23.525, 45.30], N.mandrel]));
const STRIP_DAN = z.region(CARP_S[8], z.est('the Danube below Orsova, the edge of the strip', ON_DANUBE), XI('from the Danube west of Turnu Severin, west of Dudașu, by Jidoștița, the western edge of Cireșu, Jupânești and Gornenți to the Sec', [ON_DANUBE.at(-1), [22.588, 44.66], [22.582, 44.715], [22.56, 44.77], [22.53, 44.824], [22.56, 44.835], [22.55, 44.913], [22.575, 44.93], N.sec]));
const STRIP = z.inter(z.union(HERTA, STRIP_E, STRIP_BUZAU, STRIP_OLT, STRIP_JIU, STRIP_DAN), z.union(W_SEP, RO_APR));
const DOB_REG = z.region(DOB_1918, z.est(SEA + 'off the south of the Dobruja', [end(DOB_1918), [29.10, 43.20], N.balchikSea]), z.back(DOB_1913),
  z.est('the Danube from above Turtucaia by Silistra to where the new border of 1918 leaves it: the river is the edge of the Dobruja', [N.turtucaia, ...river('danube', N.turtucaia, DOB_1918.points[0]).slice(1, -1), DOB_1918.points[0]]));

// ===============================================================================================================
// The zones
const P = {
  berlin: [13.40, 52.52], posen: [16.93, 52.41], konigsberg: [20.51, 54.71], memel: [21.135, 55.712], breslau: [17.04, 51.11], lyck: [22.362, 53.821], thorn: [18.60, 53.01], ratibor: [18.22, 50.09],
  warsaw: [21.011, 52.23], mlawa: [20.367, 53.117], kalisz: [18.13, 51.758], czestochowa: [19.117, 50.8], tauroggen: [22.29, 55.252], vilna: [25.28, 54.687], lublin: [22.567, 51.25], brest: [23.70, 52.10],
  sandomierz: [21.75, 50.683], tarnogrod: [22.733, 50.367], tomaszow: [23.417, 50.45], cholm: [23.478, 51.132], zamosc: [23.253, 50.717], hrubieszow: [23.883, 50.817], kovel: [24.717, 51.217], pinsk: [26.103, 52.115],
  vienna: [16.37, 48.21], prague: [14.42, 50.09], budapest: [19.04, 47.50], troppau: [17.90, 49.94], cracow: [19.937, 50.061], lemberg: [24.032, 49.843], sokal: [24.283, 50.483], belz: [24.02, 50.38], belzec: [23.438, 50.385], sarajevo: [18.41, 43.86], zagreb: [15.98, 45.81], semlin: [20.39, 44.85], belgrade: [20.46, 44.80],
  brody: [25.148, 50.083], radziwillow: [25.249, 50.128], zborov: [25.15, 49.667], koniuchy: [25.043, 49.546], zloczow: [24.903, 49.807], brzezany: [24.936, 49.446], tarnopol: [25.6, 49.567], halicz: [24.729, 49.125], kalush: [24.36, 49.044], stanislau: [24.711, 48.923], solotwina: [24.421, 48.705], kolomea: [25.04, 48.531], czernowitz: [25.933, 48.3], kimpolung: [25.551, 47.531], jakobeny: [25.317, 47.433], suczawa: [26.256, 47.651], sereth: [26.073, 47.953], podwoloczyska: [26.141, 49.53],
  brasso: [25.617, 45.667], szeben: [24.152, 45.793], bretcu: [26.3, 46.05], poiana_sarata: [26.457, 46.143], tulghes: [25.718, 46.941], borsec: [25.57, 46.967], orsova: [22.40, 44.728], petrozseny: [23.373, 45.412],
  harja: [26.473, 46.169], slanic: [26.431, 46.207], oituz: [26.617, 46.2], ocna: [26.62, 46.28], onesti: [26.769, 46.259], soveja: [26.65, 46.0], marasti: [26.845, 46.013], campuri: [26.802, 46.01], vizantea: [26.833, 45.95], iresti: [26.942, 45.931], panciu: [27.09, 45.91], muncelu: [27.034, 45.951], marasesti: [27.23, 45.88], focsani: [27.18, 45.70], doaga: [27.293, 45.83], tecuci: [27.428, 45.847], adjud: [27.18, 46.10], bacau: [26.917, 46.583], iasi: [27.589, 47.162], herta: [26.25, 48.15], falticeni: [26.30, 47.46], bicaz: [26.091, 46.911], galati: [28.055, 45.434], braila: [27.957, 45.269],
  bucharest: [26.104, 44.432], craiova: [23.817, 44.333], sinaia: [25.551, 45.35], predeal: [25.578, 45.504], severin: [22.66, 44.67], targu_jiu: [23.275, 45.034], constanta: [28.633, 44.167], cernavoda: [28.034, 44.338], mangalia: [28.583, 43.817], silistra: [27.261, 44.117], turtucaia: [26.617, 44.05], dobrich: [27.833, 43.567], balchik: [28.162, 43.427], tulcea: [28.804, 45.175], isaccea: [28.46, 45.27], sulina: [29.65, 45.16],
  sofia: [23.32, 42.70], varna: [27.917, 43.217], ruse: [25.97, 43.84], vidin: [22.872, 43.993], tsaribrod: [22.78, 43.01], pirot: [22.59, 43.16],
  mircea_voda: [28.192, 44.308], agigea: [28.59, 44.096], cochirleni: [27.999, 44.274], valu_lui_traian: [28.471, 44.164], titesti: [24.39, 45.419], azuga: [25.569, 45.444], lepsa: [26.575, 45.951], tasca: [26.023, 46.894], ciresu: [22.538, 44.824], lainici: [23.385, 45.27], nemira: [26.324, 46.256], dersca: [26.222, 47.983], talpa: [26.236, 47.902], rotopanesti: [26.185, 47.508], paiseni: [26.11, 47.43], lunca: [26.285, 48.187], caraiman: [25.492, 45.416], magura: [26.55, 46.11], resboiului: [26.612, 46.068],
  lipkany: [26.808, 48.265], proskurov: [26.979, 49.42], orsha: [30.429, 54.511], surazh: [32.393, 53.013], rylsk: [34.684, 51.571], sudzha: [35.271, 51.191], valuyki: [38.1, 50.211], millerovo: [40.392, 48.92],
  reni: [28.271, 45.458], izmail: [28.833, 45.35], chisinau: [28.835, 47.023], chotin: [26.49, 48.507], akkerman: [30.35, 46.183], bender: [29.46, 46.833], tiraspol: [29.643, 46.84], nowosielitza: [26.267, 48.23],
  helsinki: [24.938, 60.171], viborg: [28.767, 60.717], terijoki: [29.7, 60.2], mariehamn: [19.94, 60.10], beloostrov: [30.012, 60.147], petrograd: [30.309, 59.938], kronstadt: [29.775, 59.991],
  riga: [24.106, 56.949], mitau: [23.714, 56.648], olaini: [23.933, 56.783], kalnciems: [23.614, 56.799], kemmern: [23.489, 56.938], uexkull: [24.496, 56.837], oger: [24.606, 56.819], friedrichstadt: [25.08, 56.61], jacobstadt: [25.878, 56.505], jacob_west: [25.80, 56.42], sigulda: [24.867, 57.15], wenden: [25.267, 57.317], libau: [21.02, 56.512], windau: [21.573, 57.391], dvinsk: [26.536, 55.875], naroch_south: [26.75, 54.77], smorgon: [26.401, 54.482], krevo: [26.286, 54.31], baranovichi: [26.017, 53.133],
  arensburg: [22.483, 58.25], orissar: [23.09, 58.56], sworbe: [22.06, 57.97], moon: [23.23, 58.60], dago: [22.747, 58.98], worms: [23.25, 59.0], werder: [23.52, 58.57], leal: [23.845, 58.681], hapsal: [23.541, 58.939], pernau: [24.5, 58.383], reval: [24.745, 59.437], dorpat: [26.723, 58.38], narva: [28.196, 59.376], pskov: [28.333, 57.817], polotsk: [28.8, 55.483], vitebsk: [30.206, 55.192], minsk: [27.559, 53.901], borisov: [28.5, 54.233], bobruisk: [29.233, 53.15], mogilev: [30.35, 53.917], gomel: [30.984, 52.445], moscow: [37.62, 55.75],
  lutsk: [25.336, 50.75], dubno: [25.735, 50.393], zhitomir: [28.667, 50.25], kiev: [30.523, 50.45], chernigov: [31.295, 51.494], starodub: [32.767, 52.583], bryansk: [34.367, 53.242], bakhmach: [32.83, 51.183], kharkov: [36.231, 49.992], belgorod: [36.6, 50.6], yekaterinoslav: [35.04, 48.468], kherson: [32.625, 46.642], odessa: [30.733, 46.484], vinnitsa: [28.483, 49.233], zhmerinka: [28.1, 49.05], kamenets: [26.583, 48.683], mariupol: [37.549, 47.096], taganrog: [38.917, 47.217], lugansk: [39.303, 48.568], rostov: [39.71, 47.222], henichesk: [34.8, 46.175], simferopol: [34.1, 44.95], sevastopol: [33.523, 44.605], kerch: [36.471, 45.362], volochisk: [26.24, 49.53],
};
const pick = s => Object.fromEntries(s.split(' ').filter(Boolean).map(k => { if (!P[k]) throw new Error(`no place ${k}`); return [k, P[k]]; }));
const Z = (id, family, name, shape, inside, outside) => z.zone(id, { family, name }, shape, { inside: pick(inside), outside: pick(outside) });

Z('germany-1917', 'germany', 'German Empire', GERMANY, 'posen konigsberg memel breslau lyck thorn ratibor', 'warsaw mlawa kalisz czestochowa tauroggen troppau prague cracow');
Z('bulgaria-1917', 'bulgaria', 'Bulgaria', BULGARIA, 'sofia varna ruse vidin tsaribrod', 'pirot turtucaia silistra dobrich balchik constanta bucharest');
Z('bulgaria-may-1918', 'bulgaria', 'Bulgaria', z.union(BULGARIA, DOB_REG), 'sofia varna ruse turtucaia silistra dobrich balchik mangalia mircea_voda agigea', 'constanta cernavoda cochirleni bucharest');
Z('finland-1917', 'finland', 'Finland', FINLAND, 'helsinki viborg terijoki mariehamn', 'beloostrov petrograd kronstadt reval');

const RO = 'russia-occupied', RN = 'Held by Russia', CO = 'central-powers-occupied', CN = 'Held by the Central Powers', AH = 'austria-hungary', AN = 'Austria-Hungary';
Z('russia-occupied-1917', RO, RN, RO_WINTER, 'brody tarnopol stanislau solotwina kolomea czernowitz kimpolung suczawa podwoloczyska', 'zborov koniuchy zloczow brzezany halicz kalush lemberg jakobeny herta chotin volochisk radziwillow');
Z('russia-occupied-jul-1917', RO, RN, RO_JULY, 'brody tarnopol zborov koniuchy stanislau halicz solotwina kolomea czernowitz kimpolung', 'zloczow brzezany kalush lemberg jakobeny herta');
const HOME = 'vienna prague budapest troppau cracow lemberg sokal belz sarajevo zagreb semlin brasso szeben bretcu poiana_sarata tulghes borsec orsova petrozseny jakobeny', AWAY = 'belgrade tarnogrod sandomierz bicaz sinaia harja herta falticeni bucharest';
Z('austria-hungary-1917', AH, AN, AH_WINTER, HOME + ' zborov koniuchy zloczow brzezany halicz kalush', AWAY + ' brody tarnopol stanislau czernowitz kimpolung');
Z('austria-hungary-jul-1917', AH, AN, AH_JULY, HOME + ' zloczow brzezany kalush', AWAY + ' brody tarnopol zborov halicz stanislau czernowitz');
Z('austria-hungary-aug-1917', AH, AN, AH_WHOLE, HOME + ' brody tarnopol halicz stanislau czernowitz kimpolung podwoloczyska', AWAY + ' chotin volochisk radziwillow slanic');
Z('austria-hungary-may-1918', AH, AN, z.union(AH_WHOLE, STRIP), HOME + ' tarnopol czernowitz predeal herta lunca lainici nemira paiseni magura', 'belgrade bicaz sinaia harja slanic oituz ocna targu_jiu severin bucharest falticeni azuga titesti lepsa ciresu');

const WEST = 'warsaw mlawa kalisz czestochowa tauroggen sandomierz lublin vilna mitau libau windau krevo baranovichi friedrichstadt', SOUTH = 'bucharest craiova severin sinaia constanta tulcea silistra turtucaia balchik braila focsani', NOT = 'memel cracow lemberg ruse galati iasi marasesti tecuci sulina reni oituz';
Z('central-powers-occupied-1917', CO, CN, z.union(E_WIN, W_WIN), `${WEST} ${SOUTH} brest pinsk kovel cholm kalnciems magura soveja marasti campuri vizantea`, `${NOT.replace('oituz', 'harja')} riga olaini kemmern uexkull jacobstadt jacob_west dvinsk naroch_south smorgon lutsk dubno panciu muncelu arensburg`);
Z('central-powers-occupied-aug-1917', CO, CN, z.union(E_WIN, W_AUG), `${WEST} ${SOUTH} pinsk kovel magura`, `${NOT} harja resboiului riga olaini uexkull jacob_west dvinsk lutsk soveja marasti vizantea panciu`);
const SEPT = 'soveja panciu muncelu doaga harja slanic iresti';
Z('central-powers-occupied-sep-1917', CO, CN, z.union(E_SEP, W_SEP), `${WEST} ${SOUTH} ${SEPT} riga olaini uexkull oger pinsk kovel`, `${NOT} ocna sigulda wenden jacobstadt jacob_west dvinsk arensburg`);
Z('central-powers-occupied-late-sep-1917', CO, CN, z.union(E_LSEP, W_SEP), `${WEST} ${SOUTH} ${SEPT} riga uexkull oger jacob_west pinsk`, `${NOT} sigulda wenden jacobstadt dvinsk arensburg moon`);
Z('central-powers-occupied-osel-1917', CO, CN, z.union(E_LSEP, W_SEP, OSEL), `${WEST} ${SOUTH} riga jacob_west arensburg orissar sworbe`, `${NOT} sigulda jacobstadt moon dago werder worms`);
Z('central-powers-occupied-armistice-1917', CO, CN, z.union(E_ARM, W_SEP, ...ISLES), `${WEST} ${SOUTH} ${SEPT} riga uexkull oger jacob_west pinsk kovel cholm arensburg moon dago`, `${NOT} sigulda jacobstadt dvinsk werder worms lutsk minsk`);
Z('central-powers-occupied-treaty-1918', CO, CN, z.union(E_TREATY, W_SEP, ...ISLES), `${WEST} ${SOUTH} riga moon dago`, `${NOT} cholm zamosc hrubieszow brest pinsk kovel dvinsk`);
Z('central-powers-occupied-feb-1918', CO, CN, z.union(E_FEB, W_SEP, ...ISLES), `${WEST} ${SOUTH} riga moon wenden leal werder pernau dorpat jacobstadt dvinsk minsk pinsk lutsk dubno zhitomir cholm`, `${NOT} reval hapsal narva pskov polotsk borisov gomel kiev bobruisk volochisk`);
Z('central-powers-occupied-mar-1918', CO, CN, z.union(E_MAR, W_SEP, ...ISLES), `${WEST} ${SOUTH} riga reval hapsal worms dorpat pskov polotsk minsk borisov bobruisk gomel zhitomir kiev vinnitsa zhmerinka volochisk kamenets proskurov chotin lipkany`, `${NOT} narva mogilev vitebsk bakhmach chernigov kharkov odessa chisinau`);
const UKR = 'zhitomir kiev chernigov starodub bakhmach kharkov yekaterinoslav kherson odessa kamenets mariupol lugansk vinnitsa henichesk volochisk';
Z('central-powers-occupied-apr-1918', CO, CN, z.union(E_APR, W_SEP, ...ISLES), `${WEST} ${SOUTH} ${UKR} reval pskov minsk gomel simferopol sevastopol kerch tiraspol chotin lipkany narva polotsk orsha mogilev surazh rylsk sudzha belgorod valuyki millerovo`, `${NOT} chisinau akkerman rostov taganrog bryansk vitebsk petrograd`);
Z('central-powers-occupied-may-1918', CO, CN, z.union(E_APR, z.diff(W_SEP, STRIP, DOB_REG), ...ISLES), `${WEST} ${UKR} bucharest craiova sinaia severin constanta cernavoda cochirleni tulcea braila focsani sevastopol chotin narva mogilev belgorod titesti azuga lepsa harja slanic`, `${NOT} predeal silistra turtucaia balchik mangalia mircea_voda agigea chisinau rostov`);

const RUS = 'petrograd kronstadt moscow beloostrov narva pskov vitebsk mogilev bryansk belgorod taganrog rostov', BES = 'chisinau reni izmail chotin akkerman nowosielitza', BES_S = 'chisinau reni izmail akkerman bender', CRI = 'simferopol sevastopol kerch';
const EASTB = `${RUS} ${BES} ${CRI} reval pernau wenden sigulda dvinsk smorgon minsk gomel jacobstadt worms werder leal`, OFF = 'warsaw vilna mitau baranovichi pinsk tarnopol iasi galati sulina memel herta';
Z('russia-1917', 'russia', 'Russia', RUSSIA_WIN, `${EASTB} ${UKR} lutsk dubno riga olaini kemmern uexkull jacob_west arensburg moon dago helsinki viborg mariehamn`, OFF);
Z('russia-sep-1917', 'russia', 'Russia', RUSSIA_SEP, `${EASTB} ${UKR} lutsk jacob_west arensburg moon dago helsinki`, `${OFF} riga uexkull oger`);
Z('russia-late-sep-1917', 'russia', 'Russia', RUSSIA_LSEP, `${EASTB} ${UKR} lutsk arensburg moon dago helsinki`, `${OFF} riga uexkull jacob_west`);
Z('russia-osel-1917', 'russia', 'Russia', RUSSIA_OSEL, `${EASTB} ${UKR} lutsk moon dago helsinki`, `${OFF} riga arensburg orissar sworbe`);
Z('russia-oct-1917', 'russia', 'Russia', RUSSIA_OCT, `${EASTB} ${UKR} lutsk helsinki viborg mariehamn`, `${OFF} riga oger arensburg moon dago`);
Z('russia-dec-1917', 'russia', 'Russia', RUSSIA_DEC, `${EASTB} ${UKR} lutsk`, `${OFF} riga moon dago helsinki viborg terijoki`);
Z('russia-feb-1918', 'russia', 'Russia', RUSSIA_FEB, EASTB, `${OFF} ${UKR} lutsk riga moon helsinki terijoki`);
Z('russia-late-feb-1918', 'russia', 'Russia', RUSSIA_LFEB, `${RUS} ${BES} ${CRI} reval hapsal worms polotsk borisov gomel`, `${OFF} ${UKR} dorpat leal werder dvinsk minsk riga`);
Z('russia-mar-1918', 'russia', 'Russia', RUSSIA_MAR, `${RUS.replace('pskov ', '')} ${BES_S} ${CRI}`, `${OFF} chotin lipkany ${UKR} reval pskov polotsk borisov gomel minsk helsinki`);
Z('russia-apr-1918', 'russia', 'Russia', RUSSIA_APR, 'petrograd kronstadt moscow beloostrov vitebsk bryansk taganrog rostov', `${OFF} narva orsha mogilev surazh rylsk sudzha belgorod valuyki ${UKR} ${BES} ${CRI} pskov gomel`);

const UN = 'Ukraine', NOUK = `${BES} ${CRI} gomel bryansk belgorod taganrog rostov tarnopol lublin warsaw minsk`;
Z('ukraine-treaty-1918', 'ukraine', UN, UKR_TREATY, `${UKR} lutsk dubno kovel cholm zamosc hrubieszow tomaszow brest pinsk tiraspol`, NOUK);
Z('ukraine-feb-1918', 'ukraine', UN, UKR_FEB, `${UKR} lutsk dubno`, `${NOUK} kovel cholm brest pinsk`);
Z('ukraine-late-feb-1918', 'ukraine', UN, UKR_LFEB, UKR.replace('zhitomir ', ''), `${NOUK} zhitomir lutsk dubno`);
Z('ukraine-mar-1918', 'ukraine', UN, UKR_MAR, 'chernigov bakhmach kharkov yekaterinoslav kherson odessa mariupol lugansk', `${NOUK} kamenets proskurov kiev zhitomir vinnitsa zhmerinka volochisk`);

const MOL = 'iasi herta falticeni bicaz bacau adjud onesti ocna oituz galati tecuci marasesti sulina', NOTM = 'braila focsani bucharest tulcea czernowitz poiana_sarata';
Z('romania-1917', 'romania', 'Romania', MOLDAVIA(...R_WIN), `${MOL} harja slanic panciu muncelu`, `${NOTM} chisinau reni soveja marasti campuri vizantea`);
Z('romania-aug-1917', 'romania', 'Romania', MOLDAVIA(...R_AUG), `${MOL} harja slanic panciu soveja marasti campuri vizantea iresti resboiului`, `${NOTM} chisinau magura`);
Z('romania-sep-1917', 'romania', 'Romania', MOLDAVIA(...R_SEP), MOL, `${NOTM} chisinau ${SEPT}`);
Z('romania-apr-1918', 'romania', 'Romania', RO_APR, `${MOL} ${BES_S}`, `${NOTM} ${SEPT} chotin lipkany tiraspol odessa`);
Z('romania-may-1918', 'romania', 'Romania', z.diff(RO_APR, STRIP), `${MOL.replace('herta ', '')} ${BES_S}`, `${NOTM} ${SEPT} herta lunca paiseni chotin predeal tiraspol odessa`);

z.write();
