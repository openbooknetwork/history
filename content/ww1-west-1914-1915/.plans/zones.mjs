// The zones of ww1-west-1914-1915: the German Empire with Luxembourg and the land its armies held in Belgium and
// France, one zone a stage from 4 August 1914 to December 1915; France and Belgium in their frontiers of 1914; Great
// Britain; and the Netherlands with Switzerland. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/zones.mjs
// It writes content/ww1-west-1914-1915/shared/zones/<id>.geojson and the manifest .plan/ground.yaml. The stages of
// France and Belgium are entries of shared/zones.yaml, written by hand: each takes the outline of france-1914 or
// belgium-1914 and shares its pages with one German zone, which cuts it (agents/pages.md).
//
// How a German stage is made. EMPIRE is Germany of today with Alsace-Lorraine, Eupen and Malmedy, and Luxembourg. A
// stage is EMPIRE with one piece of Belgium (b...) and one of France (f...). Each piece is the land behind a line of
// front, cut to the country, so a front that moves in one country leaves the other's edge the same to the metre: the
// edge in Belgium stands from germany-retreat-1914 to germany-picardy-1914, and the edge in France from
// germany-yser-1914 to germany-gheluvelt-1914 and from germany-gas-1915 to germany-ridges-1915 (map-design.yaml,
// notes). The line of a front is made of sectors that meet at fixed points, and a sector that does not move is one
// line, given to every stage that has it.
//
// What the lines rest on. Every stage but the first is a reconstruction: the claims give towns, rivers and depths,
// never a drawn line. A line is sourced where a claim names the river or the places it runs through: the Meuse
// (020.49), the Sambre (020.49), the canal of Mons (020.66), the Oise at Guise (030.42), the Marne (030.58, 040.54),
// the Grand Morin (040.44, 040.46), the Ourcq front (040.43) and the Yser (050.70). Every other line is an estimate
// with the places it keeps on each side. Places were looked up in OpenStreetMap.
//
// The ground. Alsace-Lorraine is the departments of today Moselle, Bas-Rhin and Haut-Rhin (Natural Earth). No Overpass
// server gave the Sambre, the Meuse or the Yser on 17 December 2026: their shapes are OpenStreetMap's all the same,
// asked of Nominatim by relation. The Marne and the Grand Morin are those of the battle plan of section 040.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('ww1-west-1914-1915');
const end = l => l.points.at(-1), start = l => l.points[0];
const E = (why, pts) => z.est(why, pts);
const only = (f, ...names) => ({ ...f, list: f.list.filter(x => names.includes(x.properties.name) && /Polygon/.test(x.geometry.type)) });
const river = (f, ...names) => ({ ...f, list: f.list.filter(x => /Line/.test(x.geometry.type) && (!names.length || names.includes(x.properties.name))) });

// ---------------------------------------------------------------------------------------------------------------
// The states in their frontiers of 1914
const FRONTIER_WHY = 'a line inside the German Empire or a neighbour of it: it only closes the land behind the frontier';
// The frontier of 1871 to 1914 with France: the edge of the three departments of today that were Alsace-Lorraine
const AL1 = z.src('010.5', only(z.feature('moselle'), 'Moselle'), [5.928, 49.482], [7.08865, 48.52344]);
const AL2 = z.src('010.5', only(z.feature('bas-rhin'), 'Bas-Rhin'), [7.08865, 48.52344], [7.20873, 48.30341]);
const AL3 = z.src('010.5', only(z.feature('haut-rhin'), 'Haute-Rhin', 'Haut-Rhin'), [7.20873, 48.30341], [7.14217, 47.48765]);
const ALSACE_REG = z.region(AL1, AL2, AL3, E(FRONTIER_WHY, [end(AL3), [7.15, 47.35], [8.60, 47.35], [8.60, 49.60], [5.93, 49.60], start(AL1)]));
const METROPOLE = z.inter(z.country('France'), z.mask([[-6, 41], [10, 41], [10, 51.5], [-6, 51.5]]));
const ALSACE = z.inter(METROPOLE, ALSACE_REG), FRANCE = z.diff(METROPOLE, ALSACE_REG);

// The frontier of 1914 with Belgium where it is not today's: Eupen and Malmedy
const EM = E('the frontier of 1914 between Belgium and Prussia: Eupen, Malmedy and Sankt Vith German, Verviers, Spa and Stavelot Belgian (the map design); no claim gives it a line', [[6.02, 50.765], [5.99, 50.71], [5.985, 50.66], [6.00, 50.61], [6.06, 50.53], [5.975, 50.455], [5.965, 50.40], [5.96, 50.33], [6.00, 50.24], [6.02, 50.12]]);
const EUPEN_REG = z.region(EM, E(FRONTIER_WHY, [end(EM), [6.50, 50.05], [6.50, 50.80], start(EM)]));
const EUPEN = z.inter(z.country('Belgium'), EUPEN_REG), BELGIUM = z.diff(z.country('Belgium'), EUPEN_REG);
const EMPIRE = z.union(z.country('Germany'), ALSACE, EUPEN, z.country('Luxembourg'));

// ---------------------------------------------------------------------------------------------------------------
// The closing lines, inside land the Germans hold or a neighbour of it: they touch no edge
const IN = 'a line inside the land the Germans held, or over a frontier that cuts it: it only closes the land behind the front';
const held = (country, lines, close) => z.inter(country, z.region(...lines, E(IN, [end(lines.at(-1)), ...close, start(lines[0])])));
const inBel = (lines, ...close) => held(BELGIUM, lines, close);
const inFra = (lines, ...close) => held(FRANCE, lines, close);
// behind a front that ends in the Empire, from Alsace back round to the north-west
const BACK = [[7.60, 48.30], [7.60, 49.80], [6.00, 50.30], [4.60, 50.40], [4.00, 50.60]];

// ===============================================================================================================
// Belgium
const NO_LINE = 'no source gives the line: it is inferred between these places';

// 5 August 1914: the strip by Liège
const L1 = z.src('010.2', river(z.feature('meuse')), [5.700, 50.78], [5.688, 50.70]);
const L2 = E(`the German line before the eastern forts of Liège on 5 August: Barchon, Évegnée, Fléron and Chaudfontaine Belgian (010.24, 010.26), Verviers behind it; the edge south-east of the city is inferred from the forts`, [end(L1), [5.725, 50.685], [5.745, 50.655], [5.745, 50.61], [5.72, 50.575], [5.80, 50.53], [5.99, 50.44]]);
const B_LIEGE = inBel([L1, L2], [6.30, 50.44], [6.30, 50.80], [5.75, 50.80]);

// 20 August 1914: Brussels
const BN = [4.45, 50.925];    // between Brussels and Mechelen, where the line of the 20th leaves the later one
const B1 = E(`the German line before Antwerp from 20 August to the end of September 1914: the fortress with Lier, Walem and Mechelen Belgian (010.76, 030.19, 050.36), Aarschot and Leuven German (010.79); ${NO_LINE}`, [[5.02, 51.50], [4.96, 51.33], [4.87, 51.18], [4.77, 51.06], [4.62, 50.985], [4.53, 50.985], BN]);
const B2 = E(`the German line of 20 August 1914 from Brussels, entered that day, by Wavre to the outposts of Namur (010.78, 010.80): Brussels, Wavre and Gembloux German, the south-west of Belgium not; ${NO_LINE}`, [BN, [4.33, 50.91], [4.27, 50.85], [4.30, 50.78], [4.45, 50.70], [4.62, 50.60], [4.72, 50.55]]);
const N1 = E(`the edge before Namur, 20 to 23 August 1914, its ring of forts Belgian: the Germans at the edges of Marchovelette, Gelbressée and Wartet and before Andoy (010.80, 020.8); ${NO_LINE}`, [[4.765, 50.535], [4.83, 50.555], [4.90, 50.55], [4.95, 50.53], [4.99, 50.505], [5.015, 50.475], [5.005, 50.435], [4.96, 50.405], [4.91, 50.385]]);
const B3 = E(`the German line of 20 August 1914 up the east side of the Meuse and across the Ardennes to the French frontier by Longwy, inferred from the advance through Luxembourg and Belgium (010.8); no source gives a place on it`, [end(N1), [4.96, 50.33], [4.98, 50.22], [5.05, 50.12], [5.25, 50.00], [5.45, 49.88], [5.65, 49.74], [5.74, 49.63], [5.79, 49.53]]);
const EASTB = [[6.30, 49.50], [6.60, 50.20], [6.30, 50.90], [5.95, 50.80], [5.85, 51.20], [5.30, 51.40]];
const B_BRUSSELS = inBel([B1, B2, N1, B3], ...EASTB);

// 21 to 23 August 1914: the canal, the Sambre, the Meuse and the Ardennes
const CONDE = [3.585, 50.470];   // the canal at the French frontier by Condé
const W1 = E(`the western edge of the land the Germans held in Belgium from 23 August to the end of September 1914, from Brussels to the canal at Condé: the march of the First Army by Brussels to the canal (010.78, 020.66), Halle and Ath German, Ghent and Tournai not; ${NO_LINE}`, [BN, [4.22, 50.93], [4.02, 50.84], [3.85, 50.73], [3.70, 50.65], [3.60, 50.56], CONDE]);
const CANAL = z.src('020.66', [CONDE, [3.64, 50.462], [3.711, 50.457], [3.819, 50.456], [3.880, 50.456], [3.915, 50.466], [3.945, 50.479], [3.965, 50.481], [4.006, 50.478]]);   // Condé, Pommeroeul, Saint-Ghislain, Mariette, Nimy, Obourg
const S0 = E(`the edge from Obourg to the Sambre below Charleroi: Mons and Charleroi Belgian, the French opposite the town (020.49, 020.66); ${NO_LINE}`, [end(CANAL), [4.06, 50.465], [4.16, 50.445], [4.30, 50.43], [4.42, 50.435], [4.48, 50.425], [4.515, 50.408]]);
const SAMBRE = z.src('020.49', river(z.feature('sambre')), end(S0), [4.755, 50.440]);
const N0 = E(`the edge before Namur on the west, its forts of Suarlée and Emines Belgian (020.8); ${NO_LINE}`, [end(SAMBRE), [4.745, 50.48], start(N1)]);
const N2 = E(`the edge south of Namur down to the Meuse above the forts (020.8, 020.49); ${NO_LINE}`, [end(N1), [4.875, 50.376]]);
const MEUSE = z.src('020.49', river(z.feature('meuse')), end(N2), [4.83, 50.152]);
const ARD = E(`the edge in the Ardennes on the morning of 22 August 1914, through ground neither side held, down to the woods north of the Semois: Neufchâteau on the German side, Maissin, Bertrix, Rossignol, Tintigny and Virton in front of it, where the armies met (020.32, 020.33); ${NO_LINE}`, [end(MEUSE), [4.92, 50.10], [5.04, 50.035], [5.17, 49.985], [5.27, 49.90], [5.40, 49.825], [5.50, 49.755], [5.61, 49.69], [5.70, 49.61], [5.79, 49.53]]);
const B_FRONTIERS = inBel([B1, W1, CANAL, S0, SAMBRE, N0, N1, N2, MEUSE, ARD], ...EASTB);

// 24 August to 28 September 1914: all of Belgium east of Condé, one edge for eight stages
const B_AUTUMN = inBel([B1, W1], [3.60, 50.20], [4.10, 49.70], [5.00, 49.35], [6.30, 49.30], ...EASTB);

// 11 October 1914: Antwerp and Ghent
const B4 = E(`the edge of 11 October 1914 in Belgium: Antwerp given up (050.47) and Ghent entered that day (050.63), Bruges, Ostend, Ypres and the coast Belgian; between Lille and Ghent only cavalry was there (050.56), and the edge is inferred`, [[3.56, 51.32], [3.50, 51.15], [3.55, 50.98], [3.50, 50.80], [3.32, 50.68], [3.22, 50.60]]);
const EASTC = [[3.20, 50.45], [3.60, 50.20], [4.10, 49.70], [5.00, 49.35], [6.30, 49.30], [6.30, 49.50], [6.60, 50.20], [6.30, 50.90], [5.95, 50.80], [5.95, 51.30], [5.00, 51.60], [4.20, 51.50]];
const B_ARTOIS = inBel([B4], ...EASTC);

// 18 and 19 October 1914: the line of the armies from the sea to the Lys
const B5 = E(`the edge of 18 and 19 October 1914 from the sea to the Lys: Ostend German (050.68), the outposts at Lombardsijde, Mannekensvere, Schore, Keiem and Beerst Belgian and Diksmuide held (050.70, 060.4), Langemark, Zonnebeke, Geluveld, Zandvoorde and Mesen on the Allied side (060.38); east of Ypres both sides were still moving, and the edge is inferred`, [[2.75, 51.20], [2.79, 51.16], [2.84, 51.138], [2.865, 51.115], [2.905, 51.09], [2.91, 51.055], [2.90, 51.025], [2.93, 50.985], [2.985, 50.945], [3.04, 50.905], [3.06, 50.86], [3.045, 50.825], [3.01, 50.79], [2.965, 50.755], [2.945, 50.72]]);
const EASTD = [[3.00, 50.60], ...EASTC, [3.30, 51.60]];
const B_YSER = inBel([B5], ...EASTD);

// 24 October 1914: the Yser is the edge, with the bridgehead at Tervate
const NPT = [2.757, 51.1350];
const Y0 = E(`the edge from the sea to the locks of Nieuwpoort from 24 October 1914, once the outposts at Lombardsijde and Mannekensvere were lost (060.11): the town and its locks Belgian; ${NO_LINE}`, [[2.725, 51.175], [2.74, 51.15], [2.765, 51.140], [2.775, 51.130]]);
const Y1 = z.src('050.70', river(z.feature('yser'), 'IJzer'), end(Y0), [2.8275, 51.099]);
const TERV = E(`the German bridgehead on the west bank of the Yser at Tervate on 24 October 1914, the infantry of one division over the river (060.13); no source gives its depth, and it is drawn to the next hamlets`, [end(Y1), [2.812, 51.093], [2.814, 51.077], [2.830, 51.066], [2.8495, 51.060]]);
const Y2 = z.src('050.70', river(z.feature('yser'), 'IJzer'), end(Y1), [2.8492, 51.0525]);
const Y2B = z.src('050.70', river(z.feature('yser'), 'IJzer'), end(TERV), [2.8492, 51.0525]);
const DIX = E(`the bridgehead of the French marines at Diksmuide, east of the Yser, the town on the Allied side (050.70, 060.4), and the front south of it by the canal towards Bikschote: ${NO_LINE}`, [end(Y2), [2.868, 51.048], [2.880, 51.036], [2.872, 51.020], [2.858, 51.000], [2.850, 50.975], [2.848, 50.950]]);
const YP1 = E(`the Allied line round Ypres from 22 October 1914 by Bikschote and Langemark to Zonnebeke, the three villages on the Allied side (060.47, 060.49): ${NO_LINE}`, [end(DIX), [2.870, 50.934], [2.900, 50.928], [2.930, 50.921], [2.955, 50.905], [2.990, 50.888], [3.000, 50.872]]);
const YP2 = E(`the Allied line of 24 October 1914 by Reutel, Geluveld and Zandvoorde to Mesen, all on the Allied side, with Polygon Wood cleared (060.47, 060.52): ${NO_LINE}`, [end(YP1), [3.005, 50.860], [3.012, 50.850], [3.010, 50.832], [2.998, 50.810], [2.970, 50.793], [2.935, 50.778], [2.915, 50.760], [2.922, 50.742], [2.919, 50.712]]);
const B_LANGEMARCK = inBel([Y0, Y1, TERV, Y2B, DIX, YP1, YP2], ...EASTD);

// The night of 31 October 1914: Geluveld lost
const YP3 = E(`the Allied line in the night of 31 October 1914: the wood of Polygon and the ground west of Reutel held, the line about 600 yards west of Geluveld (060.73), Zandvoorde and Hollebeke German (060.64), Wijtschate and Mesen on the Allied side (060.74, 060.75); ${NO_LINE}`, [end(YP1), [3.002, 50.858], [2.998, 50.848], [2.987, 50.840], [2.986, 50.832], [2.970, 50.822], [2.950, 50.816], [2.930, 50.811], [2.922, 50.798], [2.912, 50.782], [2.912, 50.762], [2.922, 50.742], [2.919, 50.712]]);
const B_GHELUVELT = inBel([Y0, Y1, Y2, DIX, YP1, YP3], ...EASTD);

// 11 November 1914 to 22 April 1915: the corner of Belgium and the salient
const Y3 = z.src('060.23', river(z.feature('yser'), 'IJzer'), end(Y2), [2.7912, 50.9608]);   // Diksmuide German, the line of the Yser held
const IEP = E(`the Belgian and French front of the winter from the Yser along the canal to Steenstrate (070.7, 080.18), Merkem and Bikschote on the German side; ${NO_LINE}`, [end(Y3), [2.826, 50.949], [2.835, 50.934], [2.848, 50.9235]]);
const SAL1 = E(`the north side of the salient of Ypres from November 1914 to 22 April 1915: Steenstrate and Langemark on the Allied side, Poelkapelle German (080.18, 080.19, 080.28); ${NO_LINE}`, [end(IEP), [2.885, 50.924], [2.925, 50.922], [2.948, 50.914]]);
const SAL2 = E(`the tip of the salient of Ypres from November 1914 to 22 April 1915: Gravenstafel, Zonnebeke and Polygon Wood on the Allied side, Passendale and Broodseinde German (080.18, 080.37); ${NO_LINE}`, [end(SAL1), [2.968, 50.906], [2.992, 50.897], [3.000, 50.884], [2.997, 50.870], [2.998, 50.856]]);
const SAL3 = E(`the south-east of the salient of Ypres from November 1914: the west side of Geluveld (060.73), then west before Zandvoorde, German (060.64); ${NO_LINE}`, [end(SAL2), [2.990, 50.846], [2.980, 50.838], [2.968, 50.830], [2.955, 50.826]]);
const SAL4 = E(`the front from the south-east of the salient to the Lys from November 1914: Sint-Elooi and Ploegsteert on the Allied side, Hollebeke, Wijtschate and Mesen German (060.74, 060.75, 060.90); ${NO_LINE}`, [end(SAL3), [2.935, 50.822], [2.915, 50.812], [2.893, 50.806], [2.874, 50.795], [2.867, 50.784], [2.872, 50.770], [2.888, 50.757], [2.905, 50.742], [2.918, 50.728], [2.928, 50.713]]);
const B_WINTER = inBel([Y0, Y1, Y2, Y3, IEP, SAL1, SAL2, SAL3, SAL4], ...EASTD);

// The night of 22 to 23 April 1915: the gas
const GAS = E(`the German line in the night of 22 to 23 April 1915: Steenstrate and the crossing at Het Sas, Pilkem and the slope south of it, Kitchener's Wood down to its southern edge, the Steenbeek short of Sint-Juliaan (080.28, 080.30); Boezinge, Mouse Trap Farm, Sint-Juliaan and Keerselaere on the Allied side; ${NO_LINE}`, [end(IEP), [2.840, 50.919], [2.848, 50.908], [2.858, 50.902], [2.868, 50.893], [2.885, 50.887], [2.905, 50.883], [2.921, 50.884], [2.929, 50.890], [2.933, 50.899], [2.940, 50.905], end(SAL1)]);
const B_GAS = inBel([Y0, Y1, Y2, Y3, IEP, GAS, SAL2, SAL3, SAL4], ...EASTD);

// 4 May 1915: the line drawn back
const GAS_W = E(`the front of late April 1915 north of Ypres from the Yser to the canal below Boezinge, the village of Steenstrate French again from 29 April, the narrow strip of the west bank from there to Het Sas, which the Germans kept until the night of 15 May, left out for its size (Edmonds), then by Turco Farm (080.37); ${NO_LINE}`, [end(IEP), [2.844, 50.916], [2.855, 50.903], [2.868, 50.893], [2.885, 50.884], [2.897, 50.880]]);
const MAY4 = E(`the line the three British divisions drew back to by the night of 3 to 4 May 1915: Turco Farm, Mouse Trap Farm, Frezenberg, Hooge and Sanctuary Wood, all on the Allied side (080.37), Sint-Juliaan, Gravenstafel, Zonnebeke and Polygon Wood German; the line passes just in front of each place`, [end(GAS_W), [2.923, 50.882], [2.943, 50.878], [2.961, 50.871], [2.963, 50.860], [2.962, 50.848], [2.961, 50.836], end(SAL3)]);
const B_JULIEN = inBel([Y0, Y1, Y2, Y3, IEP, GAS_W, MAY4, SAL4], ...EASTD);

// 25 May 1915: the ridges
const MAY25 = E(`the line at the end of Second Ypres, 25 May 1915: Mouse Trap Farm, Verlorenhoek, Frezenberg and Bellewaarde Ridge German (080.40, 080.42), Turco Farm, Wieltje, Hooge and Sanctuary Wood on the Allied side, a little over 1,000 yards nearer Ypres in the centre; ${NO_LINE}`, [end(GAS_W), [2.912, 50.878], [2.922, 50.874], [2.932, 50.866], [2.937, 50.856], [2.944, 50.8475], [2.953, 50.845], [2.958, 50.836], end(SAL3)]);
const B_RIDGES = inBel([Y0, Y1, Y2, Y3, IEP, GAS_W, MAY25, SAL4], ...EASTD);

// ===============================================================================================================
// France
// The night of 24 to 25 August 1914
const FN = [3.5865, 50.486];  // the Belgian frontier by Condé, where the edge of Belgium meets it
const VN = [5.56, 49.31];      // north-east of Verdun, where the moving front of August and September meets the east
const FE = E(`the edge east of Verdun and before the Grand Couronné from 24 August to 9 September 1914: Verdun, Pont-à-Mousson, Nancy and Dombasle French, Champenoux and Lunéville German, the gap of Charmes French (010.69, 040.28; the places of the arc are from the Wikipedia article on the Grand Couronné); ${NO_LINE}`, [VN, [5.62, 49.18], [5.68, 49.06], [5.78, 48.98], [5.97, 48.945], [6.10, 48.93], [6.19, 48.85], [6.28, 48.78], [6.315, 48.73], [6.37, 48.66], [6.41, 48.60], [6.43, 48.54], [6.50, 48.47], [6.63, 48.40], [6.82, 48.35], [7.05, 48.38], [7.30, 48.36]]);
const R1 = E(`the edge of the night of 24 to 25 August 1914 from the Belgian frontier round Maubeuge: the BEF on the line through Bavay (030.6), Maubeuge invested from about the 25th (030.11), so the edge passes north of Bavay and south of the fortress; ${NO_LINE}`, [[3.64, 50.375], [3.72, 50.335], [3.795, 50.318], [3.83, 50.288], [3.845, 50.225], [3.90, 50.185], [3.98, 50.172], [4.10, 50.18], [4.28, 50.16]]);
const R2 = E(`along the Belgian frontier, all of Belgium behind it German, and across the foot of the point of Givet to the Meuse at Mézières, the left of the French Fourth Army's line (020.41); ${NO_LINE}`, [end(R1), [4.28, 50.00], [4.60, 50.01], [4.71, 50.03], [4.76, 49.92], [4.74, 49.81]]);
const R3 = E(`the line Mézières, Sedan, Montmédy, to which the French Fourth Army went back on 24 August 1914 (020.41), the three towns French, and on past the north of Verdun; ${NO_LINE}`, [end(R2), [4.85, 49.745], [4.95, 49.725], [5.10, 49.65], [5.25, 49.58], [5.37, 49.545], [5.48, 49.43], VN]);
const ISLE = z.town('Maubeuge with its ring of forts, besieged from about 25 August and given up on the evening of 7 September 1914 (030.11, 030.12): the size of the ring is inferred', [3.973, 50.275], 6.5);
const F_RETREAT = z.diff(inFra([R1, R2, R3, FE], ...BACK), ISLE);

// The morning of 26 August 1914
const C1 = E(`the edge of the morning of 26 August 1914 west of Le Cateau: the French at Cambrai (030.36), the British from Le Cateau along the Cambrai road (030.25, 030.27), the Germans at Landrecies in the night (030.8); ${NO_LINE}`, [FN, [3.565, 50.435], [3.45, 50.33], [3.32, 50.235], [3.23, 50.200], [3.31, 50.165], [3.41, 50.142], [3.48, 50.127], [3.54, 50.108], [3.62, 50.125], [3.69, 50.130]]);
const C2 = E(`the edge east of Landrecies on 26 August 1914 by the upper Oise to Mézières, inferred from the retreat of the French Fifth Army (020.54); no source gives a place on it`, [end(C1), [3.82, 50.05], [3.97, 49.97], [4.09, 49.935], [4.30, 49.87], [4.55, 49.82], end(R2)]);
const F_LECATEAU = z.diff(inFra([C1, C2, R3, FE], ...BACK), ISLE);

// The morning of 29 August 1914
const G1 = E(`the edge of 29 August 1914 in the west: Cambrai, Bapaume and Péronne behind the Germans, the French Sixth Army gathering near Amiens (030.3), Douai, Arras and Amiens French; ${NO_LINE}`, [FN, [3.565, 50.435], [3.40, 50.34], [3.12, 50.25], [2.85, 50.15], [2.66, 50.03], [2.58, 49.93], [2.64, 49.84], [2.85, 49.785], [3.10, 49.77], [3.30, 49.77], [3.42, 49.79]]);
const OISE = z.src('030.42', river(z.feature('oise'), 'Petit Gland'), end(G1), [3.58, 49.895]);
const G2 = E(`the edge from Guise, where the Germans were over the Oise (030.42), by Rethel and the Aisne to the Meuse north of Verdun, inferred from the retreat of the French Fourth Army (020.41); no source gives a place between`, [end(OISE), [3.63, 49.885], [3.75, 49.89], [3.95, 49.83], [4.15, 49.70], [4.30, 49.56], [4.38, 49.52], [4.62, 49.50], [4.74, 49.43], [4.95, 49.42], [5.18, 49.38], [5.38, 49.33], VN]);
const F_GUISE = z.diff(inFra([G1, OISE, G2, FE], ...BACK), ISLE);

// 3 September 1914
const P1 = E(`the edge of 3 September 1914 from Amiens, reached by the Germans (030.59), by Chantilly (030.66) and Senlis (030.57) to the Marne west of Château-Thierry: the three towns German, Paris and Meaux French, Douai and Arras French; ${NO_LINE}`, [FN, [3.565, 50.435], [3.40, 50.34], [3.12, 50.25], [2.85, 50.17], [2.50, 50.06], [2.23, 49.95], [2.22, 49.86], [2.36, 49.72], [2.42, 49.50], [2.41, 49.30], [2.42, 49.18], [2.48, 49.165], [2.62, 49.165], [2.85, 49.13], [3.05, 49.05], [3.20, 48.99], [3.27, 48.975]]);
const MAR1 = z.src('030.58', river(z.feature('marne')), end(P1), [3.36, 49.02]);
const P2 = E(`the crossing at Château-Thierry, 2 and 3 September 1914 (030.58): the first troops over the river, the town German; no source gives the depth`, [end(MAR1), [3.39, 49.020], [3.44, 49.030], [3.47, 49.060]]);
const MAR2 = z.src('030.58', river(z.feature('marne')), end(P2), [3.66, 49.075]);
const P3 = E(`the edge of 3 September 1914 from the Marne south of Reims and by Châlons to the Argonne and round the west and north of Verdun: Reims, given up by the Germans on 12 September (040.90), is German, Verdun French; ${NO_LINE}`, [end(MAR2), [3.82, 49.09], [4.05, 49.11], [4.25, 49.04], [4.40, 48.99], [4.65, 49.04], [4.88, 49.07], [5.02, 49.13], [5.12, 49.22], [5.25, 49.30], [5.42, 49.325], VN]);
const F_PARIS = z.diff(inFra([P1, MAR1, P2, MAR2, P3, FE], ...BACK), ISLE);

// 5 September 1914
const CO = [2.80, 49.41];      // the Oise at Compiègne
const M0 = E(`the edge west of the Oise from 5 to 9 September 1914, inferred from Kluck's turn over the river to the south-east (030.49): Cambrai and Compiègne behind the Germans, Amiens, Péronne and Montdidier left; no source gives a line there`, [FN, [3.565, 50.435], [3.40, 50.32], [3.20, 50.19], [3.10, 49.98], [3.04, 49.78], [2.92, 49.60], [2.82, 49.48], CO]);
const M1 = E(`the edge north of Meaux on 5 September 1914, where the IV Reserve Corps met the French Sixth Army between Saint-Soupplets and Penchard (040.34), and over the Marne east of Meaux (040.16); ${NO_LINE}`, [CO, [2.78, 49.28], [2.80, 49.15], [2.795, 49.055], [2.81, 49.025], [2.845, 48.995], [2.87, 48.977], [2.925, 48.972], [2.955, 48.94]]);
const M2 = E(`Kluck's corps over the Grand Morin on 5 September 1914 (040.16), the BEF south-west of them (040.11) and the French Fifth Army on the line Sézanne to Provins (040.12): Coulommiers, La Ferté-Gaucher and Esternay German, Sézanne French; ${NO_LINE}`, [end(M1), [2.94, 48.87], [2.98, 48.80], [3.10, 48.765], [3.30, 48.74], [3.45, 48.705], [3.56, 48.705], [3.65, 48.755], [3.73, 48.815]]);
const M3 = E(`the north edge of the marshes of Saint-Gond on 5 September 1914, Foch's centre behind and across them (040.13); ${NO_LINE}`, [end(M2), [3.80, 48.838], [3.92, 48.835], [4.01, 48.822]]);
const ME = [4.14, 48.785];     // north of the Champagne Somme, where the front east of Foch begins
const M4 = E(`the edge from the marshes to the upper Somme of Champagne, Foch's right towards Sommesous (040.13); ${NO_LINE}`, [end(M3), ME]);
const M5 = E(`the edge from Foch's right to Verdun, 5 to 9 September 1914: Vitry-le-François German, the French Fourth Army from Mailly across the plain of Vitry and beyond the Saulx and the Ornain to Revigny (040.14), the Third Army facing west with Verdun at its right (040.15), the Germans past the fortress on its west (040.18); ${NO_LINE}`, [ME, [4.27, 48.755], [4.45, 48.715], [4.58, 48.700], [4.72, 48.725], [4.86, 48.775], [4.98, 48.815], [5.08, 48.885], [5.14, 48.98], [5.17, 49.10], [5.21, 49.22], [5.30, 49.295], [5.43, 49.325], VN]);
const F_EVE = z.diff(inFra([M0, M1, M2, M3, M4, M5, FE], ...BACK), ISLE);

// The night of 7 September 1914
const O1 = E(`the edge from the Oise to Acy-en-Multien, the line of the Ourcq front growing northwards (040.43); ${NO_LINE}`, [CO, [2.84, 49.28], [2.92, 49.17], [2.950, 49.105]]);
const OURCQ = z.src('040.43', [end(O1), [2.928, 49.036], [2.927, 49.004]]);   // Acy, Étrépilly, Varreddes
const O2 = E(`from Varreddes to the Marne and over it to the Grand Morin, 7 September 1914: Meaux French, the BEF on the Morin with part of it across (040.44); ${NO_LINE}`, [end(OURCQ), [2.945, 48.985], [2.96, 48.93], [2.94, 48.88], [2.925, 48.858]]);
const GM1 = z.src('040.44', river(z.feature('grand-morin')), end(O2), [3.306, 48.783]);
const GM2 = z.src('040.46', river(z.feature('grand-morin')), end(GM1), [3.555, 48.735]);
const O3 = E(`from the Grand Morin by Esternay, occupied by the French early on the 7th (Perris), as the Fifth Army came up to the river (040.46), to the marshes; Sézanne and Mondement French; ${NO_LINE}`, [end(GM2), [3.65, 48.765], [3.73, 48.815]]);
const GOND = E(`the middle of the marshes of Saint-Gond, over which Foch's advanced guards were thrown back on 6 September 1914 (040.47); ${NO_LINE}`, [end(O3), [3.80, 48.822], [3.92, 48.815], [4.01, 48.800], ME]);
const F_GAP = z.diff(inFra([M0, O1, OURCQ, O2, GM1, GM2, O3, GOND, M5, FE], ...BACK), ISLE);

// The evening of 8 September 1914
const O4 = E(`from Varreddes to the Marne (040.43); ${NO_LINE}`, [end(OURCQ), [2.945, 48.988]]);
const MAR3 = z.src('040.54', river(z.feature('marne')), end(O4), [3.128, 48.952]);   // the BEF on the Marne at La Ferté-sous-Jouarre
const Q1 = E(`the edge from La Ferté-sous-Jouarre behind the Petit Morin, forced by the BEF and by the left of the French Fifth Army (040.54, 040.57), to the east of Montmirail, from which Bülow's right drew back in the night (040.58); ${NO_LINE}`, [end(MAR3), [3.19, 48.948], [3.30, 48.925], [3.45, 48.900], [3.56, 48.895], [3.61, 48.865], [3.67, 48.84], [3.745, 48.815]]);
const Q2 = E(`Foch's line on the evening of 8 September 1914: the southern edge of the marshes and Fère-Champenoise lost (040.59), Mondement still French; how far he went back differs (040.60), and the edge keeps to the town, which both accounts allow; ${NO_LINE}`, [end(Q1), [3.80, 48.797], [3.88, 48.772], [3.94, 48.738], [4.01, 48.728], [4.08, 48.745], ME]);
const F_PETITMORIN = inFra([M0, O1, OURCQ, O4, MAR3, Q1, Q2, M5, FE], ...BACK);

// The evening of 9 September 1914
const T1 = E(`the British over the Marne between La Ferté-sous-Jouarre and Château-Thierry on 9 September 1914 (040.68), stopped near Montreuil-aux-Lions (040.69), and the French horse at Château-Thierry (040.79); ${NO_LINE}`, [end(MAR3), [3.145, 48.985], [3.18, 49.018], [3.215, 49.026], [3.29, 49.035], [3.37, 49.062], [3.43, 49.062]]);
const T2 = E(`the German Second Army going back north-east to the Marne (040.70) and the Germans before Foch going back too (040.78): Mondement, the marshes and Fère-Champenoise French again (040.77); the edge is inferred from that retreat, no source gives it`, [end(T1), [3.52, 49.01], [3.65, 48.95], [3.82, 48.89], [4.00, 48.855], ME]);
const F_TURN = inFra([M0, O1, OURCQ, O4, MAR3, T1, T2, M5, FE], ...BACK);

// 13 to 28 September 1914: the Aisne
const OI = [2.955, 49.525];    // the Oise below Noyon
const A0 = E(`the edge west of the Oise in mid-September 1914, inferred: Cambrai and Noyon German, Péronne, Amiens, Arras and Lille French; no source gives a line there`, [FN, [3.565, 50.435], [3.38, 50.33], [3.18, 50.22], [3.10, 50.02], [3.05, 49.82], [2.96, 49.66], [2.91, 49.57], OI]);
const A1 = E(`Kluck's heights north of the Aisne from Tracy-le-Mont to Soissons (040.82), Nampcel behind them (050.8), Soissons French (040.91); ${NO_LINE}`, [OI, [2.985, 49.490], [3.03, 49.478], [3.12, 49.458], [3.22, 49.435], [3.31, 49.415]]);
const A2 = E(`the front of 14 September to 1 October 1914 north of the Aisne (050.8, 050.9, 050.12): Crouy, Missy, Sainte-Marguerite, Vailly, Soupir, Beaulne and Chivy on the British side, the plateau of Chivres, Vregny and Ostel German, Craonne German from the 17th, the French XVIII Corps keeping a position on the Chemin des Dames (050.10); Craonnelle was lost with Craonne on the 15th (Edmonds) and no source says who held it afterwards, so it is drawn French by inference from that position; ${NO_LINE}`, [end(A1), [3.365, 49.409], [3.41, 49.400], [3.436, 49.3915], [3.47, 49.397], [3.50, 49.415], [3.54, 49.422], [3.58, 49.423], [3.62, 49.430], [3.66, 49.446], [3.71, 49.449], [3.745, 49.443], [3.775, 49.4365], [3.80, 49.434]]);
const A3 = E(`the front from Craonne round the north and east of Reims, the city French and the hills close by German (040.90, 040.92); ${NO_LINE}`, [end(A2), [3.86, 49.428], [3.905, 49.408], [3.95, 49.365], [3.99, 49.322], [4.04, 49.303], [4.085, 49.285], [4.10, 49.25], [4.14, 49.222], [4.20, 49.206]]);
const CH0 = [4.52, 49.191], CH1 = [4.785, 49.1925];
const A4 = E(`the front from the Moronvilliers hills, German, to Souain (040.93); ${NO_LINE}`, [end(A3), [4.30, 49.198], [4.40, 49.196], CH0]);
const A5 = E(`the front in Champagne by Souain, Perthes, Beauséjour and Massiges to Ville-sur-Tourbe, the villages on the French side and the Main de Massiges German (040.93, 070.60, 090.33): the line passes just north of each, and no source draws it`, [CH0, [4.56, 49.191], [4.625, 49.190], [4.665, 49.188], [4.705, 49.1905], [4.735, 49.190], [4.752, 49.1895], CH1]);
const A6 = E(`the front from Ville-sur-Tourbe across the Argonne by Varennes to the Meuse at Forges, both German (040.93); ${NO_LINE}`, [CH1, [4.86, 49.198], [4.96, 49.213], [5.035, 49.217], [5.13, 49.222], [5.22, 49.245], [5.285, 49.255], [5.315, 49.262]]);
const VE = [5.60, 49.06];      // by Les Éparges, where the salient of Saint-Mihiel begins
const A7 = E(`the front round the north and east of Verdun (040.92), from the Meuse at Forges to the heights by Les Éparges; ${NO_LINE}`, [end(A6), [5.36, 49.282], [5.45, 49.285], [5.52, 49.24], [5.55, 49.16], VE]);
const PM = [6.06, 48.945];     // the Moselle north of Pont-à-Mousson
const A8 = E(`the edge from the heights of the Meuse to the Moselle before 24 September 1914: Saint-Mihiel, taken that day (070.5), and Pont-à-Mousson French; ${NO_LINE}`, [VE, [5.72, 49.02], [5.88, 48.97], PM]);
const A9 = E(`along the Seille and the frontier of 1914 to the Vosges, inside the frontier, which gives the edge: the front ends at the Swiss frontier (070.1), and no claim gives a line in Lorraine, in the Vosges or in Alsace`, [PM, [6.25, 48.98], [6.70, 48.90], [7.30, 48.50]]);
const F_AISNE = inFra([A0, A1, A2, A3, A4, A5, A6, A7, A8, A9], ...BACK);

// 28 September 1914: Picardy and Saint-Mihiel
const TH = [2.681, 50.056];    // west of Thiepval
const PI1 = E(`the front from the Oise by Lassigny, Roye and Chaulnes over the Somme west of Péronne from the end of September 1914 (050.26, 050.28): the French dug in on the line of the first two, which are drawn German with Chaulnes, as the front settled just west of them; ${NO_LINE}`, [OI, [2.90, 49.548], [2.83, 49.585], [2.775, 49.645], [2.768, 49.70], [2.752, 49.775], [2.782, 49.825], [2.79, 49.875], [2.80, 49.92], [2.80, 49.965]]);
const PI2 = E(`the line Maricourt, Fricourt, Thiepval, on which the Germans were stopped short of Albert by 28 September 1914 (050.27): Maricourt and Albert French, Fricourt and Thiepval German; ${NO_LINE}`, [end(PI1), [2.793, 49.985], [2.765, 49.989], [2.738, 49.991], [2.712, 49.992], [2.695, 50.005], [2.686, 50.020], [2.683, 50.040], TH]);
const PI3 = E(`the open flank north of Thiepval on 28 September 1914, inferred: Bapaume and Cambrai German (050.26), Arras, Lens and Lille French; no source gives a line there`, [TH, [2.70, 50.10], [2.80, 50.16], [2.98, 50.205], [3.18, 50.25], [3.38, 50.34], [3.565, 50.435], FN].reverse());
const MIHIEL = E(`the salient of Saint-Mihiel, won on 24 September 1914 (070.5): the town German, Pont-à-Mousson French; how far the salient reached is inferred; ${NO_LINE}`, [VE, [5.57, 48.98], [5.53, 48.915], [5.525, 48.885], [5.56, 48.872], [5.66, 48.866], [5.79, 48.882], [5.85, 48.889], [5.98, 48.920], PM]);
const SOUTH = [A1, A2, A3, A4, A5, A6, A7, MIHIEL, A9];
const PIC = [z.back(PI2), z.back(PI1)];
const F_PICARDY = inFra([PI3, ...PIC, ...SOUTH], ...BACK);

// 11 October 1914: Arras
const LN = [2.764, 50.440];    // between Grenay and Loos, west of Lens
const AR1 = E(`the front from Thiepval to the eastern edge of Arras from early October 1914 (050.53): Hébuterne and Arras French, Gommecourt and Bapaume German; ${NO_LINE}`, [[2.808, 50.305], [2.812, 50.283], [2.80, 50.258], [2.72, 50.215], [2.645, 50.18], [2.634, 50.143], [2.644, 50.122], [2.652, 50.095], [2.672, 50.070], TH]);
const AR2 = E(`the front north of Arras from October 1914 to May 1915: Neuville-Saint-Vaast, Carency, Ablain, the eastern part of the Lorette spur, Souchez and Vimy German (050.53, 050.55, 080.53), Lens behind them (050.54); ${NO_LINE}`, [LN, [2.745, 50.424], [2.715, 50.411], [2.700, 50.402], [2.692, 50.388], [2.692, 50.374], [2.722, 50.357], [2.750, 50.342], [2.785, 50.325], start(AR1)]);
const AR3 = E(`the open flank from Lens to the Belgian frontier on 11 October 1914, inferred: Lille, taken in the night at the earliest (050.57), and Béthune French, only cavalry between Lens and Lille (050.56); no source gives a line there`, [[3.22, 50.60], [3.12, 50.585], [3.00, 50.565], [2.90, 50.53], [2.81, 50.475], LN]);
const F_ARTOIS = inFra([AR3, AR2, AR1, ...PIC, ...SOUTH], ...BACK);

// 18 to 31 October 1914
const YF = E(`the line of the British II and III Corps from the Lys to the La Bassée canal and on to Lens, 18 to 31 October 1914: before Armentières, by Aubers, which the British held at the start (060.38, 060.40), west of La Bassée; Lille German (050.57); ${NO_LINE}`, [[2.918, 50.740], [2.9365, 50.7135], [2.942, 50.685], [2.905, 50.650], [2.870, 50.618], [2.838, 50.598], [2.822, 50.575], [2.800, 50.550], [2.785, 50.532], [2.772, 50.518], [2.768, 50.490], [2.766, 50.465], LN]);
const BACKN = [[7.60, 48.30], [7.60, 49.80], [6.00, 50.30], [4.60, 50.40], [4.00, 50.60], [3.50, 50.85], [3.10, 50.85], [2.90, 50.80]];
const F_YSER = inFra([YF, AR2, AR1, ...PIC, ...SOUTH], ...BACKN);

// 11 November 1914 to 22 April 1915
const NC = [2.770, 50.5755], ND = [2.786, 50.602];    // the German line south and north of Neuve Chapelle
const GV = [2.768, 50.528], LB = [2.767, 50.512];     // the canal between Givenchy and La Bassée; by Cuinchy
const WN1 = E(`the front from the Lys to Aubers Ridge from November 1914: Armentières on the British side, Frelinghien, Fromelles and Aubers German (060.40, 060.90, 080.15); ${NO_LINE}`, [[2.912, 50.735], [2.926, 50.7125], [2.928, 50.700], [2.915, 50.675], [2.888, 50.648], [2.850, 50.622], [2.815, 50.612], ND]);
const WN2 = E(`the front at Neuve Chapelle before 10 March 1915, the village German (080.15), Port Arthur British; ${NO_LINE}`, [ND, [2.773, 50.591], NC]);
const WN3 = E(`the front by Festubert and Givenchy to the La Bassée canal from November 1914, both on the British side (060.90); ${NO_LINE}`, [NC, [2.758, 50.565], [2.752, 50.548], [2.760, 50.537], GV]);
const WN4 = E(`the front at the La Bassée canal, Cuinchy British and La Bassée and Auchy German (060.90, 090.74); ${NO_LINE}`, [GV, LB]);
const WN5 = E(`the front before Loos, from the canal to Grenay: Loos, the Hohenzollern Redoubt and the Double Crassier German until 25 September 1915 (090.69, 090.70, 090.73), Vermelles and Grenay on the Allied side; ${NO_LINE}`, [LB, [2.768, 50.500], [2.768, 50.485], [2.765, 50.465], LN]);
const F_WINTER = inFra([WN1, WN2, WN3, WN4, WN5, AR2, AR1, ...PIC, ...SOUTH], ...BACKN);

// From March 1915: Neuve Chapelle British
const NCH = E(`the front at Neuve Chapelle from 12 March 1915: the village and a strip of at most 1,200 yards British, Aubers Ridge and the Bois du Biez German (080.15); ${NO_LINE}`, [ND, [2.792, 50.596], [2.793, 50.585], [2.785, 50.577], NC]);
const F_SPRING = inFra([WN1, NCH, WN3, WN4, WN5, AR2, AR1, ...PIC, ...SOUTH], ...BACKN);

// July to September 1915
const FES = E(`the front after Festubert, the German line drawn back about three-quarters of a mile (080.64): Festubert and Givenchy British; ${NO_LINE}`, [NC, [2.772, 50.565], [2.770, 50.550], [2.772, 50.540], GV]);
const SM = E(`the front in Artois after the spring battle of 1915: Carency, Ablain, the Lorette spur and Neuville-Saint-Vaast French, Souchez and Vimy Ridge German (080.53); ${NO_LINE}`, [LN, [2.756, 50.425], [2.742, 50.410], [2.729, 50.400], [2.728, 50.389], [2.742, 50.381], [2.757, 50.371], [2.770, 50.360], [2.773, 50.345], [2.790, 50.325], start(AR1)]);
const F_SUMMER = inFra([WN1, NCH, FES, WN4, WN5, SM, AR1, ...PIC, ...SOUTH], ...BACKN);

// The evening of 25 September 1915: Loos, and the first position in Champagne
const LO1 = E(`the British line on the evening of 25 September 1915 from the canal to Hulluch: the Hohenzollern Redoubt, Fosse 8 and the Quarries taken (090.73, 090.78), the Lens road reached (090.72), Auchy, Cité Saint-Élie and Hulluch German; ${NO_LINE}`, [LB, [2.773, 50.5085], [2.784, 50.5055], [2.794, 50.499], [2.801, 50.493], [2.808, 50.487]]);
const LO2 = E(`the British line on the evening of 25 September 1915 from Hulluch to Grenay: Chalk Pit Wood, Loos, the slope below the redoubt of Hill 70 and the Double Crassier British (090.69, 090.70, 090.71, 090.76), Hill 70 and Lens German; ${NO_LINE}`, [end(LO1), [2.813, 50.478], [2.817, 50.470], [2.809, 50.462], [2.806, 50.454], [2.798, 50.4465], [2.780, 50.4415], LN]);
const CP = E(`the French gain in Champagne on 25 September 1915: the German first position over about 12 kilometres between Souain and Massiges, the shorter width given (090.18, 090.26), up to the second position at the Navarin farm and the hill of Tahure (090.32); ${NO_LINE}`, [CH0, [4.530, 49.210], [4.545, 49.2155], [4.590, 49.214], [4.635, 49.2125], [4.670, 49.207], [4.700, 49.199], [4.728, 49.1945], [4.752, 49.1945], CH1]);
const CHAMP = [A6, A7, MIHIEL, A9];
const F_LOOS = inFra([WN1, NCH, FES, WN4, LO1, LO2, SM, AR1, ...PIC, A1, A2, A3, A4, CP, ...CHAMP], ...BACKN);

// 13 October to December 1915
const LA1 = E(`the British line after 13 October 1915 from the canal to Hulluch: Fosse 8 and the Quarries German again (090.78, 090.87), no more than part of the Hohenzollern Redoubt British (090.90); ${NO_LINE}`, [LB, [2.769, 50.503], [2.7752, 50.4995], [2.777, 50.4965], [2.784, 50.491], [2.795, 50.487], [2.804, 50.482]]);
const LA2 = E(`the British line after 13 October 1915 from Hulluch to Grenay: Loos and the slope of Hill 70 British, about a hundred yards from the redoubt (090.86), the hill and Lens German; ${NO_LINE}`, [end(LA1), [2.807, 50.472], [2.806, 50.454], [2.798, 50.4465], [2.780, 50.4415], LN]);
const SA = E(`the front in Artois at the end of 1915: Souchez French (090.44), Vimy Ridge German (090.43), the line about 3 kilometres on at the most since the spring (090.113); ${NO_LINE}`, [LN, [2.758, 50.424], [2.754, 50.408], [2.753, 50.393], [2.761, 50.380], [2.767, 50.368], [2.774, 50.357], [2.776, 50.343], [2.790, 50.325], start(AR1)]);
const CT = E(`the front in Champagne after 6 October 1915: the village of Tahure French (090.31), the Navarin farm and the hill of Tahure German (090.32); ${NO_LINE}`, [CH0, [4.530, 49.210], [4.545, 49.2155], [4.590, 49.215], [4.625, 49.2185], [4.648, 49.2205], [4.665, 49.214], [4.700, 49.200], [4.728, 49.1955], [4.755, 49.1965], CH1]);
const F_AUTUMN = inFra([WN1, NCH, FES, WN4, LA1, LA2, SA, AR1, ...PIC, A1, A2, A3, A4, CT, ...CHAMP], ...BACKN);

// ===============================================================================================================
// Great Britain, and the neutral states
const BRITAIN = z.region(E('the open sea round Great Britain, clear of Ireland and of the French coast: the island\'s own coast gives the edge, and the build cuts the zone to it. No claim is about the island', [[-6.60, 49.60], [-1.50, 50.15], [1.00, 50.62], [1.48, 51.02], [2.20, 51.60], [2.40, 53.20], [-0.50, 55.50], [-0.80, 61.20], [-8.80, 59.00], [-8.00, 56.20], [-6.05, 55.25], [-5.35, 54.80], [-5.20, 53.80], [-5.60, 52.00], [-6.60, 49.60]]));
// An est line along today's frontier of a country inside a box, the longest run of its outline there, and a shape
// with that line bound to it, so the manifest says what the edge rests on. Both as ww1-road-to-war has them.
function trace(name, box, why) {
  const g = z.country(name).geometry, rings = g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map(p => p[0]);
  const inBox = p => p[0] >= box[0] && p[0] <= box[2] && p[1] >= box[1] && p[1] <= box[3];
  let best = [];
  for (const ring of rings) {
    const r = ring.slice(0, -1), n = r.length, first = r.findIndex(p => !inBox(p));
    if (first < 0) { if (r.length + 1 > best.length) best = [...r, r[0]]; continue; }
    let run = [];
    for (let i = 1; i <= n; i++) { const p = r[(first + i) % n]; if (inBox(p)) run.push(p); else { if (run.length > best.length) best = run; run = []; } }
    if (run.length > best.length) best = run;
  }
  return E(why, z.turf.simplify(z.turf.lineString(best), { tolerance: 0.003, highQuality: true }).geometry.coordinates);
}
const bind = (shape, line, inner) => z.union(shape, z.inter(shape, z.region(line, E('a helper that closes the frontier just drawn through a point inside its land: it is no border', [end(line), inner, start(line)]))));
const NL = z.inter(z.country('Netherlands'), z.mask([[2.5, 50.5], [7.5, 50.5], [7.5, 54], [2.5, 54]]));
const NL_S = trace('Netherlands', [3.3, 50.7, 6.05, 51.5], 'the Dutch frontier with Belgium, the same as today\'s (the map design): the Netherlands left out of the German plan (010.9), Belgian soldiers interned there (050.48); no claim gives the line');
const NL_E = trace('Netherlands', [5.95, 51.0, 7.3, 53.3], 'the Dutch frontier with Germany, the same as today\'s (the map design); no claim gives the line');
const CH_F = trace('Switzerland', [5.9, 46.1, 7.55, 47.65], 'the Swiss frontier with France and Alsace, the same as today\'s (the map design): the front ends at it (070.1); no claim gives the line');
const NEUTRAL = z.union(bind(bind(NL, NL_S, [5.6, 52.1]), NL_E, [5.6, 52.1]), bind(z.country('Switzerland'), CH_F, [8.0, 46.9]));

// ===============================================================================================================
// The zones, with the places each must hold and must not
const T = {
  berlin: [13.40, 52.52], cologne: [6.96, 50.94], aachen: [6.08, 50.77], strasbourg: [7.7507, 48.5846], metz: [6.1764, 49.1197], mulhouse: [7.339, 47.7467], altkirch: [7.2402, 47.6238], sarrebourg: [7.053, 48.735], morhange: [6.637, 48.922], thionville: [6.168, 49.358],
  luxembourg: [6.13, 49.61], eupen: [6.0313, 50.6306], malmedy: [6.0276, 50.4265], st_vith: [6.1259, 50.2804], verviers: [5.8678, 50.5932], spa: [5.8628, 50.4921], stavelot: [5.93, 50.395],
  vise: [5.6955, 50.737], lixhe: [5.6801, 50.7551], liege: [5.574, 50.645], fort_barchon: [5.6938, 50.6708], fort_evegnee: [5.7177, 50.6445], fort_fleron: [5.688, 50.615], fort_chaudfontaine: [5.6413, 50.591],
  antwerp: [4.402, 51.22], lier: [4.5697, 51.1311], walem: [4.4569, 51.0658], mechelen: [4.4803, 51.0281], dendermonde: [4.0981, 51.0312], aarschot: [4.8364, 50.9843], leuven: [4.7012, 50.8792], brussels: [4.352, 50.847], wavre: [4.6104, 50.717], ghent: [3.725, 51.0538], bruges: [3.2268, 51.2086], ostend: [2.9195, 51.2259],
  namur: [4.8662, 50.4665], fort_marchovelette: [4.94, 50.505], fort_maizeret: [4.9877, 50.4637], fort_cognelee: [4.8886, 50.5249], fort_suarlee: [4.8015, 50.4858], andenne: [5.0965, 50.4894], dinant_west_bank: [4.900, 50.262], givet: [4.8249, 50.1363], mons: [3.952, 50.454], nimy: [3.955, 50.4755], saint_ghislain: [3.819, 50.449], obourg: [4.0062, 50.476], charleroi: [4.444, 50.411], tournai: [3.3878, 50.6056], ath: [3.7769, 50.6311],
  neufchateau: [5.4351, 49.8408], maissin: [5.1806, 49.9651], bertrix: [5.2529, 49.8547], rossignol: [5.4699, 49.7439], tintigny: [5.5185, 49.6821], virton: [5.533, 49.5677], bastogne: [5.7173, 50.0023], longwy: [5.76, 49.52], arlon: [5.8168, 49.6835],
  nieuwpoort: [2.7517, 51.1294], lombardsijde: [2.7569, 51.1494], mannekensvere: [2.8181, 51.126], schore: [2.8402, 51.1111], keiem: [2.8834, 51.0825], beerst: [2.8847, 51.0589], diksmuide: [2.8647, 51.0333], tervate: [2.8407, 51.0811], pervijze: [2.7943, 51.0733], ramskapelle: [2.762, 51.109],
  steenstrate: [2.844, 50.9196], bikschote: [2.8659, 50.9259], langemark: [2.9184, 50.9135], poelkapelle: [2.9572, 50.9179], pilkem: [2.8887, 50.9003], sint_juliaan: [2.9372, 50.8902], mouse_trap_farm: [2.9213, 50.8789], gravenstafel: [2.9793, 50.8906], passendale: [3.0204, 50.9003], broodseinde: [3.0022, 50.8756], zonnebeke: [2.9875, 50.8732], polygon_wood: [2.9837, 50.8532], reutel: [3.0042, 50.85], geluveld: [2.9944, 50.8345], menin_road: [2.985, 50.836], zandvoorde: [2.9809, 50.8128], hollebeke: [2.9384, 50.8056], wijtschate: [2.8826, 50.7857], mesen: [2.8998, 50.7598], ploegsteert: [2.8803, 50.7262], sint_elooi: [2.8915, 50.8104], ypres: [2.8846, 50.8522], frezenberg: [2.9554, 50.8686], verlorenhoek: [2.9365, 50.8648], wieltje: [2.9175, 50.8707], hooge: [2.9424, 50.8448], bellewaarde: [2.9480, 50.8492], sanctuary_wood: [2.9440, 50.8381], boezinge: [2.8557, 50.8961], kitcheners_wood: [2.920, 50.888],
  paris: [2.35, 48.86], amiens: [2.2957, 49.8942], bavay: [3.7949, 50.2979], maubeuge: [3.9743, 50.2786], avesnes: [3.93, 50.12], landrecies: [3.6913, 50.125], le_cateau: [3.54, 50.10], cambrai: [3.2344, 50.1756], valenciennes: [3.5235, 50.3579], douai: [3.0805, 50.3676], guise: [3.6263, 49.8982], saint_quentin: [3.2877, 49.8465], peronne: [2.9324, 49.9291], la_fere: [3.3662, 49.6633], laon: [3.6207, 49.5647], rethel: [4.3666, 49.5091], mezieres: [4.7207, 49.7736], sedan: [4.9433, 49.7034], montmedy: [5.3673, 49.5194], verdun: [5.3867, 49.1589], nancy: [6.184, 48.692], champenoux: [6.3481, 48.742], luneville: [6.492, 48.5916], dombasle: [6.3494, 48.6231], pont_a_mousson: [6.0548, 48.9026], epinal: [6.45, 48.174], belfort: [6.863, 47.64], saint_die: [6.9474, 48.2872],
  chantilly: [2.4637, 49.1932], senlis: [2.5846, 49.2065], compiegne: [2.8263, 49.4179], soissons: [3.3276, 49.3838], reims: [4.0319, 49.2578], chateau_thierry: [3.4027, 49.0457], meaux: [2.8774, 48.9583], acy: [2.9538, 49.1022], saint_soupplets: [2.8062, 49.0384], penchard: [2.8618, 48.9868], coulommiers: [3.0844, 48.8121], la_ferte_gaucher: [3.3057, 48.7813], esternay: [3.5572, 48.7324], sezanne: [3.7223, 48.7241], montmirail: [3.5382, 48.8709], mondement: [3.7772, 48.7872], fere_champenoise: [3.9905, 48.755], sommesous: [4.1977, 48.7383], vertus: [3.9985, 48.9022], vitry: [4.5852, 48.7262], souilly: [5.2858, 49.0277], charly: [3.2843, 48.9754], nogent_l_artaud: [3.3186, 48.9649], montreuil_aux_lions: [3.195, 49.0219],
  nampcel: [3.0983, 49.4853], crouy: [3.36, 49.4025], missy: [3.4364, 49.3872], chivres: [3.4361, 49.3961], vailly: [3.5166, 49.4085], ostel: [3.5712, 49.4298], soupir: [3.594, 49.4063], craonne: [3.7872, 49.4394], craonnelle: [3.7711, 49.4319], moronvilliers: [4.3317, 49.2413], souain: [4.5433, 49.1832], perthes: [4.6236, 49.1791], beausejour: [4.7038, 49.1873], massiges: [4.7489, 49.187], main_de_massiges: [4.7558, 49.1944], ville_sur_tourbe: [4.7868, 49.1876], varennes: [5.0362, 49.2269], forges: [5.2915, 49.2625], saint_mihiel: [5.5423, 48.8912], navarin: [4.5421, 49.2185], tahure: [4.6456, 49.2158], butte_de_tahure: [4.635, 49.226], noyon: [3.0, 49.5806],
  lassigny: [2.8428, 49.5881], roye: [2.7931, 49.6986], chaulnes: [2.7996, 49.8186], maricourt: [2.785, 49.981], fricourt: [2.7163, 49.9987], thiepval: [2.6889, 50.0542], albert: [2.6509, 50.0018], bapaume: [2.8494, 50.1036], arras: [2.7772, 50.291], vimy: [2.8108, 50.3733], vimy_ridge: [2.7739, 50.3794], souchez: [2.7411, 50.391], lens: [2.832, 50.4292], ablain: [2.712, 50.3923], carency: [2.7055, 50.3794], lorette: [2.7195, 50.401], neuville: [2.7603, 50.3552], lille: [3.0635, 50.6366], bethune: [2.6389, 50.5309],
  givenchy: [2.7575, 50.5289], la_bassee: [2.8047, 50.5316], cuinchy: [2.7473, 50.5208], festubert: [2.7365, 50.5426], neuve_chapelle: [2.7799, 50.5839], bois_du_biez: [2.800, 50.578], aubers: [2.8257, 50.5954], armentieres: [2.8822, 50.6867], frelinghien: [2.9323, 50.7122], loos: [2.7926, 50.4576], grenay: [2.7397, 50.4483], hulluch: [2.8134, 50.4868], cite_st_elie: [2.8074, 50.4942], vermelles: [2.7465, 50.4885], auchy: [2.7855, 50.5115], hohenzollern: [2.7765, 50.4995], fosse_8: [2.781, 50.5035], quarries: [2.790, 50.4945], hill_70: [2.813, 50.4560],
  london: [-0.12, 51.5], dover: [1.31, 51.13], cardiff: [-3.18, 51.48], calais: [1.86, 50.95], belfast: [-5.93, 54.6], le_havre: [0.108, 49.494], jersey: [-2.13, 49.21], amsterdam: [4.9, 52.37], maastricht: [5.69, 50.85], bern: [7.45, 46.95], basel: [7.59, 47.555], bordeaux: [-0.58, 44.84], dunkirk: [2.377, 51.035],
};
const pick = ks => Object.fromEntries((ks ?? '').split(' ').filter(Boolean).map(k => { if (!T[k]) throw new Error(`no place ${k}`); return [k, T[k]]; }));
const GERMAN = { family: 'germany', name: 'Germany and the land it holds' };
const ALWAYS_IN = 'berlin cologne strasbourg metz mulhouse luxembourg eupen malmedy ', ALWAYS_OUT = ' paris verdun nancy epinal belfort ypres dunkirk maastricht';
const stage = (id, parts, inside, outside) => z.zone(id, GERMAN, z.union(EMPIRE, ...parts), { inside: pick(ALWAYS_IN + inside), outside: pick(outside + ALWAYS_OUT) });

z.zone('britain-1914', { family: 'britain', name: 'Britain' }, BRITAIN, { inside: pick('london dover cardiff'), outside: pick('calais belfast le_havre jersey dunkirk') });
z.zone('neutral-1914', { family: 'neutral', name: 'Neutral states' }, NEUTRAL, { inside: pick('amsterdam maastricht bern basel'), outside: pick('aachen antwerp mulhouse liege') });
z.zone('france-1914', { family: 'france', name: 'France' }, FRANCE, { inside: pick('paris verdun nancy belfort epinal lille maubeuge givet longwy saint_die bordeaux'), outside: pick('metz strasbourg mulhouse altkirch sarrebourg morhange thionville luxembourg mons') });
z.zone('belgium-1914', { family: 'belgium', name: 'Belgium' }, BELGIUM, { inside: pick('brussels antwerp liege namur verviers spa stavelot ypres arlon vise'), outside: pick('eupen malmedy st_vith luxembourg maastricht lille givet') });

const AUG = 'vise liege verviers aarschot leuven brussels wavre andenne bastogne ';
z.zone('germany-1914', GERMAN, EMPIRE, { inside: pick(ALWAYS_IN + 'st_vith altkirch sarrebourg morhange thionville aachen'), outside: pick('verviers spa vise liege longwy' + ALWAYS_OUT) });
stage('germany-liege-1914', [B_LIEGE], 'vise verviers', 'lixhe liege fort_barchon fort_evegnee fort_fleron fort_chaudfontaine brussels longwy');
stage('germany-brussels-1914', [B_BRUSSELS], AUG + 'liege', 'antwerp lier walem mechelen namur fort_marchovelette fort_maizeret fort_cognelee fort_suarlee dinant_west_bank virton mons charleroi ghent ath longwy');
stage('germany-frontiers-1914', [B_FRONTIERS], AUG + 'ath neufchateau arlon', 'antwerp mechelen namur fort_marchovelette fort_maizeret fort_cognelee fort_suarlee dinant_west_bank mons nimy saint_ghislain obourg charleroi maissin bertrix rossignol tintigny virton tournai longwy givet valenciennes');
const BEL_IN = AUG + 'ath mons charleroi namur dinant_west_bank virton ', BEL_OUT = 'antwerp lier walem mechelen dendermonde ghent bruges ostend tournai ';
stage('germany-retreat-1914', [B_AUTUMN, F_RETREAT], BEL_IN + 'longwy givet champenoux luneville', BEL_OUT + 'bavay maubeuge avesnes valenciennes mezieres sedan montmedy dombasle pont_a_mousson saint_die lille');
stage('germany-le-cateau-1914', [B_AUTUMN, F_LECATEAU], BEL_IN + 'bavay valenciennes avesnes luneville', BEL_OUT + 'cambrai le_cateau landrecies maubeuge guise mezieres sedan lille');
stage('germany-guise-1914', [B_AUTUMN, F_GUISE], BEL_IN + 'cambrai peronne saint_quentin bapaume guise mezieres sedan montmedy le_cateau', BEL_OUT + 'maubeuge amiens la_fere laon rethel arras douai lille reims');
stage('germany-paris-1914', [B_AUTUMN, F_PARIS], BEL_IN + 'amiens chantilly senlis compiegne soissons laon la_fere reims rethel chateau_thierry acy', BEL_OUT + 'maubeuge meaux montmirail arras lille sezanne souilly');
const MARNE_IN = BEL_IN + 'compiegne soissons laon reims rethel vertus vitry luneville champenoux ', MARNE_OUT = BEL_OUT + 'amiens peronne arras lille meaux sezanne sommesous souilly dombasle chantilly senlis ';
stage('germany-marne-eve-1914', [B_AUTUMN, F_EVE], MARNE_IN + 'acy saint_soupplets penchard coulommiers la_ferte_gaucher esternay montmirail chateau_thierry', MARNE_OUT + 'maubeuge mondement fere_champenoise');
stage('germany-marne-gap-1914', [B_AUTUMN, F_GAP], MARNE_IN + 'montmirail chateau_thierry charly', MARNE_OUT + 'maubeuge saint_soupplets penchard mondement fere_champenoise');
stage('germany-marne-petit-morin-1914', [B_AUTUMN, F_PETITMORIN], MARNE_IN + 'maubeuge fere_champenoise chateau_thierry charly nogent_l_artaud', MARNE_OUT + 'montmirail coulommiers la_ferte_gaucher mondement');
stage('germany-marne-turn-1914', [B_AUTUMN, F_TURN], MARNE_IN + 'maubeuge montreuil_aux_lions', MARNE_OUT + 'montmirail mondement fere_champenoise charly nogent_l_artaud chateau_thierry');
const LINE_IN = 'liege leuven brussels namur virton maubeuge cambrai noyon nampcel laon chivres ostel craonne rethel moronvilliers main_de_massiges varennes forges ';
const LINE_OUT = 'amiens soissons crouy missy vailly soupir craonnelle reims souain perthes beausejour massiges ville_sur_tourbe pont_a_mousson luneville champenoux saint_die ';
stage('germany-aisne-1914', [B_AUTUMN, F_AISNE], LINE_IN, LINE_OUT + BEL_OUT + 'peronne roye arras lille saint_mihiel');
const PIC_IN = LINE_IN + 'lassigny roye chaulnes peronne fricourt thiepval bapaume saint_mihiel ', PIC_OUT = LINE_OUT + 'maricourt albert arras ';
stage('germany-picardy-1914', [B_AUTUMN, F_PICARDY], PIC_IN, PIC_OUT + BEL_OUT + 'lens lille vimy');
const ART_IN = PIC_IN + 'antwerp lier mechelen ghent vimy souchez lens lorette ', WINTER_ARTOIS = 'ablain carency neuville ';
stage('germany-artois-1914', [B_ARTOIS, F_ARTOIS], ART_IN + WINTER_ARTOIS, PIC_OUT + 'bruges ostend lille bethune grenay');
const FLA_IN = ART_IN + 'bruges ostend tournai lille la_bassee ', FLA_OUT = PIC_OUT + 'bethune givenchy cuinchy festubert armentieres grenay vermelles nieuwpoort pervijze ramskapelle ploegsteert ';
const OCT_OUT = 'aubers neuve_chapelle frelinghien ';
stage('germany-yser-1914', [B_YSER, F_YSER], FLA_IN + WINTER_ARTOIS, FLA_OUT + OCT_OUT + 'lombardsijde mannekensvere schore keiem beerst diksmuide langemark poelkapelle zonnebeke geluveld zandvoorde hollebeke mesen');
stage('germany-langemarck-1914', [B_LANGEMARCK, F_YSER], FLA_IN + WINTER_ARTOIS + 'lombardsijde mannekensvere schore keiem beerst tervate passendale poelkapelle', FLA_OUT + OCT_OUT + 'diksmuide bikschote langemark zonnebeke polygon_wood reutel geluveld zandvoorde hollebeke wijtschate mesen');
stage('germany-gheluvelt-1914', [B_GHELUVELT, F_YSER], FLA_IN + WINTER_ARTOIS + 'lombardsijde keiem beerst geluveld zandvoorde hollebeke reutel passendale', FLA_OUT + OCT_OUT + 'diksmuide bikschote langemark zonnebeke polygon_wood menin_road wijtschate mesen');
const WIN_IN = FLA_IN + 'lombardsijde diksmuide bikschote poelkapelle passendale broodseinde geluveld zandvoorde hollebeke wijtschate mesen aubers frelinghien auchy bois_du_biez hulluch hill_70 ', WIN_OUT = FLA_OUT + 'sint_elooi hooge sanctuary_wood boezinge wieltje ';
const LOOS_IN = 'loos hohenzollern fosse_8 quarries ', SAL = 'sint_juliaan gravenstafel zonnebeke polygon_wood frezenberg verlorenhoek bellewaarde mouse_trap_farm ';
stage('germany-winter-1914', [B_WINTER, F_WINTER], WIN_IN + WINTER_ARTOIS + LOOS_IN + 'neuve_chapelle', WIN_OUT + SAL + 'steenstrate langemark pilkem');
stage('germany-gas-1915', [B_GAS, F_SPRING], WIN_IN + WINTER_ARTOIS + LOOS_IN + 'steenstrate langemark pilkem kitcheners_wood', WIN_OUT + SAL + 'neuve_chapelle');
stage('germany-st-julien-1915', [B_JULIEN, F_SPRING], WIN_IN + WINTER_ARTOIS + LOOS_IN + 'langemark pilkem sint_juliaan gravenstafel zonnebeke polygon_wood', WIN_OUT + 'frezenberg verlorenhoek bellewaarde mouse_trap_farm neuve_chapelle');
const YP_IN = WIN_IN + 'langemark pilkem ' + SAL;
stage('germany-ridges-1915', [B_RIDGES, F_SPRING], YP_IN + WINTER_ARTOIS + LOOS_IN.trim(), WIN_OUT + 'neuve_chapelle');
stage('germany-summer-1915', [B_RIDGES, F_SUMMER], (YP_IN + LOOS_IN).replace('lorette ', '') + 'vimy_ridge tahure navarin', WIN_OUT + WINTER_ARTOIS + 'lorette neuve_chapelle');
stage('germany-loos-1915', [B_RIDGES, F_LOOS], YP_IN.replace('lorette ', '').replace('main_de_massiges ', '') + 'vimy_ridge cite_st_elie navarin tahure', WIN_OUT + WINTER_ARTOIS + 'lorette neuve_chapelle ' + LOOS_IN.trim());
stage('germany-autumn-1915', [B_RIDGES, F_AUTUMN], YP_IN.replace('lorette ', '').replace('main_de_massiges ', '').replace('souchez ', '') + 'vimy_ridge cite_st_elie fosse_8 quarries navarin butte_de_tahure', WIN_OUT + WINTER_ARTOIS + 'lorette souchez neuve_chapelle loos tahure');

z.write();
