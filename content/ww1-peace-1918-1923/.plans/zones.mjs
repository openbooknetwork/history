// The zones of ww1-peace-1918-1923, as .plan/map-design.yaml lists them. Run from the repo root:
//   node content/ww1-peace-1918-1923/.plans/zones.mjs
// It writes shared/zones/<id>.geojson and the manifest .plan/ground.yaml.
//
// How it is drawn.
// - The countries of today are cut into pieces (cells) by the old frontiers, the treaty lines and the fronts. A zone
//   is the pieces its state held. A line is made once and cuts every zone it parts, so two zones meet with no gap.
// - `src` is a line a claim names: a river, or the towns of a line. Every other line is `est`, with what it is
//   inferred from. The frontiers of 1914 follow the points of the sister stories of this war, as the map design asks.
// - A border of today that lies on a zone's edge gets a line of its own from `borders`, so the manifest counts it.
// - "closes the cut through ..." is the far side of a cut. It lies outside the land it cuts and is no border.
// - Coasts come from the countries of the map.
import { draw } from '../../../scripts/zones-lib.mjs';
const STORY = 'ww1-peace-1918-1923';
const z = draw(STORY);
// never written: it gives the course of a river to an est line that follows it
const scratch = draw(STORY, { out: '/dev/null/never-written', manifest: '/dev/null/never-written' });
const T = z.turf, end = l => l.points.at(-1);
const slim = (pts, tol = 0.003) => pts.length > 2 ? T.simplify(T.lineString(pts), { tolerance: tol, highQuality: true }).geometry.coordinates : pts;
const E = (why, pts) => z.est(why, pts);
// the points of a river between two places, its ends set on the points given
const course = (name, a, b) => [a, ...slim(scratch.src('010.1', scratch.feature(name), a, b).points).slice(1, -1), b];
const river = (claim, name, a, b) => { const l = z.src(claim, z.feature(name), a, b); l.points = [a, ...slim(l.points).slice(1, -1), b]; return l; };
// the lines end to end, then the closing points: one side of a cut
const R = (ls, where, ...pts) => { const l = [ls].flat(); return z.region(...l, E(`closes the cut through ${where}: it is no border`, [end(l.at(-1)), ...pts, l[0].points[0]])); };
const ring = (why, pts) => z.region(E(why, [...pts, pts[0]]));
const box = (w, s, e, n) => z.mask([[w, s], [e, s], [e, n], [w, n]]);
// Russia crosses the 180th meridian: there its outline jumps from 180 to -180, and on flat paper that turns land and
// sea about between 65 and 69 degrees north. The part beyond the meridian is counted on past 180 instead.
const flat = f => { for (const ring of f.geometry.type === 'Polygon' ? f.geometry.coordinates : f.geometry.coordinates.flat()) if (ring.some(p => p[0] > 100)) ring.forEach((p, i) => { if (p[0] < 0) ring[i] = [p[0] + 360, p[1]]; }); return f; };
const own = f => { f.geometry = structuredClone(f.geometry); return f; };
// Three points of borders of today move some 30 m, each for both its countries. With them where they were, the book's
// report of zones cannot cut a zone here against one of another story that has the same border, and stops:
// France by Lauterbourg against the Germany of 1914, Greece by Leskovik and Thrace on the Black Sea against old Ottoman maps.
const MOVED = [
  { of: ['France', 'Germany'], from: [7.9327, 49.0352], to: [7.9330, 49.0354] },
  { of: ['Greece', 'Albania'], from: [20.3888, 40.0300], to: [20.3891, 40.0302] },
  { of: ['Turkey', 'Bulgaria'], from: [27.9165, 41.9786], to: [27.9168, 41.9788] },
];
const shift = (n, f) => {
  for (const m of MOVED.filter(m => m.of.includes(n))) {
    let hit = 0;
    for (const ring of f.geometry.type === 'Polygon' ? f.geometry.coordinates : f.geometry.coordinates.flat()) ring.forEach((q, i) => { if (Math.hypot(q[0] - m.from[0], q[1] - m.from[1]) < 1e-4) { ring[i] = [...m.to]; hit++; } });
    if (!hit) throw new Error(`the border of ${m.of.join(' and ')} has no point at ${m.from}`);
  }
  return f;
};
const memo = {}, C = n => memo[n] ??= n === 'Russia' ? flat(own(z.country(n))) : MOVED.some(m => m.of.includes(n)) ? shift(n, own(z.country(n))) : z.country(n);
const U = (...a) => z.union(...a), D = (...a) => z.diff(...a), I = (...a) => z.inter(...a);
const NO14 = '; no claim gives the frontier of 1914, and the map design draws it as the sister stories do';
const LATER = '; the claims give the land and not the line, so it is drawn as later maps have it';

// ===============================================================================================================
// Germany: the frontiers of 1914, then the lines of the treaty and of the votes
const FR_DE = E('the French frontier with Germany, 1871 to 1918: Briey, Nancy and Belfort French, Metz and Strasbourg German' + NO14, [[5.90, 49.56], [5.93, 49.47], [5.94, 49.43], [5.92, 49.38], [6.0, 49.3], [6.02, 49.24], [5.99, 49.2], [6.01, 49.13], [5.935, 49.1], [5.97, 49.04], [6.05, 48.98], [6.14, 48.94], [6.31, 48.92], [6.30, 48.85], [6.37, 48.78], [6.56, 48.755], [6.71, 48.67], [6.87, 48.62], [6.97, 48.61], [7.15, 48.5], [7.10, 48.35], [7.20, 48.31], [7.08, 48.16], [7.08, 48.1], [6.95, 47.96], [6.92, 47.84], [6.87, 47.82], [6.89, 47.79], [7.05, 47.72], [7.03, 47.6], [7.13, 47.55], [7.14, 47.45]]);
const FRE = I(C('France'), box(-6, 41, 10, 52));
const ALS = I(FRE, R(FR_DE, 'Switzerland and Germany', [7.65, 47.5], [8.5, 48.9], [8.4, 49.9], [6.0, 49.9]));
const EUPEN = E('the Belgian frontier with Germany to 1920, Eupen, Malmedy and Sankt Vith German, Verviers and Spa Belgian' + NO14, [[5.93, 50.76], [5.98, 50.60], [5.95, 50.47], [5.98, 50.33], [6.03, 50.20], [6.03, 50.13]]);
const EUP = I(C('Belgium'), R(EUPEN, 'Germany', [6.45, 50.05], [6.6, 50.8]));
const KONGEA = E('the Danish frontier with Germany, 1864 to 1920, Ribe and Kolding Danish, Haderslev and Als German' + NO14, [[8.62, 55.27], [8.80, 55.28], [8.88, 55.36], [9.00, 55.42], [9.30, 55.45], [9.52, 55.47], [9.75, 55.45]]);
const DK = I(C('Denmark'), box(7, 54, 16, 58.5));
const SCHL_N = I(DK, R(KONGEA, 'the Little Belt, Germany and the North Sea', [10.10, 55.20], [10.13, 54.75], [9.5, 54.6], [8.0, 54.7], [8.0, 55.20], [8.30, 55.20]));
const SCHL_S = I(C('Germany'), R(E('the south edge of the second voting zone of Schleswig, 030.112: Flensburg, Niebüll, Sylt and Föhr inside, Husum and Schleswig outside' + LATER, [[8.0, 54.57], [8.50, 54.60], [8.80, 54.65], [9.05, 54.70], [9.25, 54.70], [9.47, 54.73], [9.60, 54.79], [9.62, 54.87]]), 'Denmark and the North Sea', [9.6, 55.1], [8.0, 55.2]));
const PRU = E('the frontier of Prussia with Russia of 1914: Lyck, Soldau, Thorn and Ostrowo Prussian, Suwałki, Mława, Kalisz and Częstochowa Russian' + NO14, [[22.79, 54.36], [22.62, 54.22], [22.65, 54.05], [22.62, 53.88], [22.48, 53.72], [22.15, 53.55], [21.90, 53.43], [21.50, 53.33], [21.00, 53.25], [20.65, 53.22], [20.38, 53.18], [19.95, 53.15], [19.65, 53.18], [19.40, 53.22], [19.05, 53.10], [18.82, 52.90], [18.45, 52.72], [18.33, 52.62], [18.20, 52.48], [18.00, 52.38], [17.83, 52.30], [17.70, 52.18], [17.85, 51.98], [18.02, 51.76], [18.13, 51.55], [18.17, 51.30], [18.38, 51.10], [18.55, 50.98], [18.80, 50.78], [19.02, 50.55], [19.05, 50.40], [19.17, 50.24]]);
const AH_PR = E('the frontier of Prussia with Austrian Silesia and Galicia of 1914: Pless Prussian, Oświęcim, Bielsko and Bohumín Austrian' + NO14, [[19.17, 50.24], [19.20, 50.05], [19.00, 49.97], [18.78, 49.93], [18.55, 49.93], [18.33, 49.92]]);
const GPL = I(C('Poland'), R([PRU, AH_PR], 'Moravia, Saxony and the Baltic', [18.0, 49.5], [15.5, 49.9], [13.5, 50.6], [13.5, 55.5], [22.79, 55.5]));
const KAL = I(C('Russia'), box(19, 54, 23.1, 55.45));
const MEM_FR = E('the frontier of Prussia with Russia of 1914 from the sea to the Niemen, the edge of the strip of Memel in 030.111: Memel, Heydekrug and Schmalleningken Prussian, Tauragė Russian' + NO14, [[20.8, 55.87], [21.07, 55.87], [21.30, 55.82], [21.60, 55.65], [21.90, 55.45], [22.15, 55.25], [22.45, 55.12], [22.62, 55.08], [22.66, 54.98]]);
const MEMEL = I(C('Lithuania'), R(MEM_FR, 'East Prussia and the sea', [22.4, 54.9], [21.0, 55.0], [20.6, 55.2]));
const HLUC = I(C('Czechia'), R(E('the frontier of Prussia with Austrian Silesia of 1914 on the Opava: the land of Hlučín Prussian, Opava and Ostrava Austrian' + NO14, [[17.86, 50.02], [17.92, 49.965], [18.00, 49.94], [18.08, 49.91], [18.19, 49.875], [18.26, 49.88], [18.33, 49.94]]), 'Poland', [18.3, 50.1], [17.9, 50.1]));

// The line of 16 February 1919 and the borders of the treaty in the east
const POSW = E('the west edge of the land the Poles held, by 010.65: Międzychód, Zbąszyń and Wolsztyn Polish, Babimost and Kargowa German; the treaty border ran close to it here', [[15.80, 52.60], [15.85, 52.40], [15.86, 52.25], [16.00, 52.08]]);
const POSN = E('the north edge of the line of 16 February 1919: 010.65 has it north of Szubin and Kcynia, south of Szamocin and Chodzież and north of Czarnków, to the old frontier by Inowrocław; the course between the towns is inferred', [[18.60, 52.79], [18.35, 52.90], [18.10, 53.00], [17.74, 53.06], [17.49, 53.04], [17.25, 52.98], [17.10, 52.97], [16.92, 52.94], [16.70, 52.95], [16.56, 52.95], [16.30, 52.85], [15.95, 52.75], [15.80, 52.60]]);
const POSS = E('the south edge of the line of 16 February 1919: 010.65 has it north of Leszno and Rawicz and south of Krotoszyn; the course between the towns is inferred', [[16.00, 52.08], [16.20, 51.97], [16.57, 51.90], [16.86, 51.67], [17.10, 51.64], [17.38, 51.62]]);
const POSSIL = E('the border of the province of Posen with Silesia, where the line of 010.65 ends: Krotoszyn, Ostrów and Kępno in Posen, Milicz and Syców in Silesia' + LATER, [[17.38, 51.62], [17.60, 51.50], [17.68, 51.38], [17.85, 51.33], [17.85, 51.22], [18.17, 51.18]]);
const POSEN = I(GPL, R([POSN, POSW, POSS, POSSIL], 'Russian Poland', [18.9, 51.3], [19.0, 52.6]));
const CORW = E('the west border of the Polish corridor, 030.109: Wejherowo, Kościerzyna and Chojnice Polish, Lauenburg, Bytów, Złotów and Schneidemühl German' + LATER, [[18.02, 54.95], [18.05, 54.78], [17.93, 54.60], [17.98, 54.40], [17.65, 54.22], [17.72, 54.08], [17.45, 53.98], [17.42, 53.80], [17.47, 53.65], [17.38, 53.48], [17.12, 53.30], [17.05, 53.20], [16.92, 53.12], [16.75, 53.08], [16.55, 53.00], [16.35, 52.94], [16.10, 52.85], [15.93, 52.75], [15.80, 52.60]]);
const TRSOUTH = E('the south border of the land of Posen by the treaty, 030.109: Leszno and Rawicz Polish, Wschowa and Góra German' + LATER, [[16.00, 52.08], [16.22, 51.93], [16.42, 51.78], [16.65, 51.68], [16.75, 51.58], [16.95, 51.55], [17.25, 51.57], [17.38, 51.62]]);
const SOLDAU = E('the border of East Prussia with the land given to Poland, Soldau Polish without a vote, Neidenburg and Osterode in the voting land of Allenstein, and Lubawa Polish, since Article 28 follows the old boundary of East and West Prussia, which lay east of the town' + LATER, [[20.45, 53.18], [20.40, 53.25], [20.25, 53.31], [20.05, 53.31], [19.97, 53.37], [19.89, 53.43], [19.87, 53.51], [19.78, 53.565], [19.65, 53.55]]);
const MW_S = E('the south edge of the voting land of Marienwerder, 030.114: Rosenberg and Marienwerder inside, Grudziądz and Lubawa Polish' + LATER, [[19.65, 53.55], [19.45, 53.52], [19.25, 53.55], [19.05, 53.57], [18.80, 53.60]]);
const VIST_MW = E('the Vistula between the corridor and the voting land of Marienwerder' + LATER, course('vistula', [18.80, 53.60], [18.92, 53.93]));
const VIST_DZ = E('the Vistula from the head of the Nogat to north of Tczew, the edge of the Free City of Danzig: Tczew Polish' + LATER, [[18.92, 53.93], [18.86, 54.03], [18.83, 54.10], [18.86, 54.16]]);
const DZ_W = E('the west border of the Free City of Danzig, 030.110: Danzig and Zoppot inside, Gdynia and Tczew Polish' + LATER, [[18.86, 54.16], [18.72, 54.16], [18.45, 54.20], [18.38, 54.30], [18.52, 54.46], [18.60, 54.48], [18.68, 54.50]]);
const NOGAT = E('the Nogat from the Vistula to the Vistula Lagoon, and over the spit to the sea, the east border of the Free City of Danzig: Marienburg and Elbing German' + LATER, [[18.92, 53.93], [18.95, 53.98], [19.00, 54.035], [19.13, 54.12], [19.25, 54.22], [19.32, 54.28], [19.42, 54.37], [19.42, 54.45]]);
const DANZIG = I(GPL, R([DZ_W, ].map(z.back).concat([z.back(VIST_DZ), NOGAT]), 'the bay of Danzig', [19.3, 54.55], [18.75, 54.52]));
const CORR = D(I(GPL, R([CORW, POSW, TRSOUTH, POSSIL, E('closes the cut through Russian Poland: it is no border', [[18.17, 51.18], [18.9, 51.5], [19.6, 52.6], [20.5, 52.95], [20.45, 53.18]]), SOLDAU, MW_S, VIST_MW, VIST_DZ, DZ_W], 'the Baltic round Hel', [18.75, 54.52], [19.0, 54.6], [18.85, 54.95])), DANZIG);
const MW_NE = E('the north and east edge of the voting land of Marienwerder, 030.114: Marienburg, Stuhm and Rosenberg inside, Elbing and Osterode outside' + LATER, [[19.13, 54.12], [19.30, 54.02], [19.40, 53.93], [19.50, 53.80], [19.62, 53.70], [19.65, 53.55]]);
const MARIEN = D(I(GPL, R([MW_NE, MW_S, VIST_MW], 'the west bank of the Vistula and the Nogat', [18.80, 54.00], [18.95, 54.12], [19.08, 54.14])), DANZIG, CORR);
const AL_N = E('the north edge of the voting land of Allenstein, 030.114: Osterode, Allenstein, Rössel, Lötzen and Oletzko inside, Mohrungen, Heilsberg, Rastenburg and Goldap outside' + LATER, [[19.65, 53.55], [19.70, 53.72], [19.75, 53.87], [20.10, 53.95], [20.25, 54.00], [20.60, 53.98], [20.85, 54.05], [21.05, 54.13], [21.22, 54.10], [21.25, 54.00], [21.50, 53.98], [21.60, 54.10], [21.85, 54.15], [22.20, 54.15], [22.35, 54.20], [22.80, 54.23]]);
const ALLEN = D(I(GPL, R([z.back(AL_N), z.back(SOLDAU)], 'Russian Poland', [20.5, 53.0], [23.2, 53.2], [23.2, 54.2])), CORR);
const US_W = E('the west edge of the voting land of Upper Silesia, 030.113: Kreuzburg, Oppeln, Oberglogau and Leobschütz inside, Namslau, Brieg, Falkenberg, Zülz, Neisse and Neustadt outside. Article 88 runs it along the eastern boundary of the Kreis of Falkenberg and east of Zülz; the points between are inferred', [[18.17, 51.18], [17.97, 51.10], [17.80, 50.97], [17.56, 50.87], [17.66, 50.78], [17.76, 50.70], [17.78, 50.58], [17.76, 50.52], [17.72, 50.42], [17.70, 50.32], [17.70, 50.20]]);
const UPSIL = I(GPL, R(US_W, 'Moravia, Galicia and Russian Poland', [17.6, 49.7], [18.6, 49.6], [19.4, 49.9], [19.5, 50.6], [18.9, 51.2]));
const US_21 = E('the line of 20 October 1921, 060.100 and 060.101: Lublinitz, Tarnowitz, Kattowitz, Königshütte, Rybnik and Pless Polish, Guttentag, Beuthen, Gleiwitz and Ratibor German' + LATER, [[18.62, 50.98], [18.55, 50.80], [18.60, 50.72], [18.55, 50.60], [18.70, 50.52], [18.72, 50.45], [18.86, 50.40], [18.97, 50.385], [18.975, 50.33], [18.89, 50.315], [18.84, 50.26], [18.72, 50.235], [18.60, 50.20], [18.50, 50.12], [18.33, 50.03], [18.30, 49.97], [18.34, 49.88]]);
const US_POL = I(UPSIL, R(US_21, 'Austrian Silesia, Galicia and Russian Poland', [18.8, 49.7], [19.4, 49.9], [19.5, 50.6], [18.9, 51.1]));
const US_GER = D(UPSIL, US_POL);
const INS = E('the line of the insurgents in the north of Upper Silesia, short of Oppeln and east of the Annaberg, which the Germans stormed on 21 May 1921 (060.92): the claims give the east and the Oder and no line', [[18.45, 51.12], [18.35, 50.88], [18.22, 50.70], [18.27, 50.54], [18.26, 50.43], [18.18, 50.33]]);
const INS_ODER = river('060.91', 'oder', [18.18, 50.33], [18.31, 49.95]);
const INSURG = I(UPSIL, R([INS, INS_ODER], 'Austrian Silesia, Galicia and Russian Poland', [18.4, 49.7], [19.4, 49.9], [19.5, 50.6], [18.9, 51.2]));

// The Rhine and the Saar
const SAAR_L = E('the edge of the Saar territory, 030.108: Merzig, Tholey, St Wendel and Homburg inside, Losheim, Wadern and Zweibrücken outside' + LATER, [[6.56, 49.38], [6.55, 49.51], [6.65, 49.50], [6.82, 49.48], [6.95, 49.52], [7.05, 49.50], [7.18, 49.52], [7.30, 49.46], [7.42, 49.38], [7.38, 49.29], [7.30, 49.22], [7.36, 49.15], [7.36, 49.05]]);
const SAAR = I(C('Germany'), R(SAAR_L, 'Lorraine', [7.0, 48.9], [6.5, 49.2]));
const RHINE = river('030.116', 'rhine', [8.23, 48.97], [6.15, 51.86]);
const HEAD = 'the bridgehead on the east bank of the Rhine, which the terms of the armistice set at 30 km (010.32, 010.40 to 010.42)';
const RHLAND = I(C('Germany'), U(R(RHINE, 'the Netherlands, Belgium, Luxembourg and Alsace', [5.5, 52.0], [5.5, 49.0], [7.5, 48.8]), z.town(HEAD + ' at Cologne', [6.96, 50.94], 30), z.town(HEAD + ' at Koblenz', [7.60, 50.36], 30), z.town(HEAD + ' at Mainz', [8.27, 50.00], 30)));
const TOWNS21 = I(C('Germany'), U(RHLAND, R(E('the land round Düsseldorf, Duisburg and Ruhrort, occupied on 8 March 1921 (070.76): the claim gives the towns, and how far the land went is a guess', [[6.80, 51.13], [6.92, 51.20], [6.90, 51.35], [6.88, 51.47], [6.72, 51.55]]), 'the west bank of the Rhine', [6.45, 51.55], [6.55, 51.13])));
const RUHR = I(C('Germany'), U(TOWNS21, R(E('the edge of the Ruhr as far east as Dortmund, 070.77: Essen, Bochum and Dortmund inside, Hamm and Hagen outside; the edge north and south of the towns is inferred', [[6.90, 51.25], [7.25, 51.33], [7.60, 51.42], [7.68, 51.52], [7.55, 51.62], [7.20, 51.66], [6.85, 51.64], [6.62, 51.60]]), 'the west bank of the Rhine', [6.50, 51.50], [6.70, 51.25])));

const DE_1914 = U(C('Germany'), GPL, KAL, MEMEL, ALS, EUP, SCHL_N, HLUC);
const DE_1918 = D(DE_1914, ALS);
const DE_1919 = D(U(C('Germany'), GPL, KAL), SCHL_S, SAAR, CORR, DANZIG, MARIEN, ALLEN, UPSIL);
const DE_1920 = U(DE_1919, SCHL_S, MARIEN, ALLEN);

// ===============================================================================================================
// The duchy of Cieszyn, Bohemia and Moravia, Slovakia
const K5 = E('the line of 5 November 1918 (020.12): Frýdek Czech, Bohumín, Karviná, Fryštát and Jablunkov on the Polish side; the course is inferred', [[18.28, 49.96], [18.33, 49.87], [18.42, 49.80], [18.45, 49.72], [18.50, 49.62], [18.53, 49.50], [18.55, 49.40]]);
const CIE_CZ = I(C('Czechia'), R(K5, 'Slovakia and Poland', [18.95, 49.40], [18.95, 49.75], [18.7, 50.05]));
const KARS_CZ = E('the south edge of the coal district by the line of February 1919 (020.24): Karviná and the railway north of Cieszyn Czechoslovak, the railway south to Jablunkov Polish; the course west of the town is inferred', [[18.40, 49.72], [18.50, 49.745], [18.66, 49.765]]);
const KARV = I(CIE_CZ, R(KARS_CZ, 'Poland and Ostrava', [18.8, 49.85], [18.7, 50.05], [18.2, 50.0], [18.2, 49.75]));
const JABL = D(CIE_CZ, KARV);
const BIALA = E('the edge of the duchy of Cieszyn towards Galicia, on the Biała: Bielsko and Skoczów in the duchy, Biała and Oświęcim in Galicia' + LATER, [[19.02, 49.99], [19.055, 49.82], [19.08, 49.70], [19.02, 49.60], [18.96, 49.45]]);
const CIE_PL = D(I(C('Poland'), R(BIALA, 'Slovakia, Moravia and Prussian Silesia', [18.3, 49.4], [18.2, 50.05])), GPL);
const SKOCZ = E('the Vistula with the Polish bridgehead beyond Skoczów, 020.22: the river gives the line, and how deep the bridgehead was is a guess', [[18.76, 50.0], [18.76, 49.88], [18.74, 49.80], [18.80, 49.72], [18.84, 49.62], [18.93, 49.45]]);
const CIE_W = I(CIE_PL, R(SKOCZ, 'Slovakia and Moravia', [18.3, 49.4], [18.2, 50.05]));
const GMUND = I(C('Czechia'), R(E('the old border of Bohemia at Gmünd: the places west of the Lainsitz that 040.26 gives to Czechoslovakia are east of it' + LATER, [[14.76, 48.70], [14.80, 48.76], [14.84, 48.83], [14.88, 48.93], [15.03, 49.01]]), 'Austria', [15.1, 48.9], [15.0, 48.68]));
const FELDS = I(C('Czechia'), R(E('the old border of Moravia at Feldsberg: the places that 040.26 gives to Czechoslovakia are south of it, Mikulov and Břeclav north' + LATER, [[16.52, 48.82], [16.60, 48.795], [16.72, 48.775], [16.82, 48.75], [16.91, 48.735], [16.97, 48.68]]), 'Austria', [16.95, 48.55], [16.6, 48.65]));
const CZ_1918 = D(U(C('Czechia'), C('Slovakia')), CIE_CZ, GMUND, FELDS, HLUC);
const CZ_FEB = U(CZ_1918, KARV);
const WEDGE = E('the farthest Hungarian line in Slovakia, 10 June 1919 (030.40 to 030.43): Nové Zámky, Levice, Lučenec, Košice, Prešov and Bardejov Hungarian, Nitra, Banská Štiavnica and Zvolen Czechoslovak. Komárno is left Czechoslovak: the assault on it of 1 May 1919 failed, and no file read has it fall later; the edge between the towns is inferred', [[18.32, 47.65], [18.24, 47.86], [18.05, 47.91], [17.98, 47.98], [18.05, 48.10], [18.35, 48.27], [18.62, 48.32], [18.95, 48.28], [19.30, 48.38], [19.70, 48.45], [20.20, 48.62], [20.60, 48.85], [20.85, 49.02], [20.95, 49.25], [21.15, 49.35], [21.32, 49.36], [21.50, 49.28], [21.60, 49.05], [21.85, 48.85], [22.00, 48.65], [22.10, 48.30]]);
const SK_HU = I(C('Slovakia'), R(WEDGE, 'Hungary', [21.0, 47.8], [19.0, 47.5]));

// ===============================================================================================================
// Austria, Slovenia, Italy
const BURG = z.area('050.38', z.feature('burgenland'));   // "a strip in the west, the later Burgenland"
const AT_BURG = I(C('Austria'), BURG);
const SOPRON = I(C('Hungary'), R(E('Sopron and the villages round it, which voted in December 1921 (050.40): the edge towards Hungary is drawn across the neck of the strip' + LATER, [[16.86, 47.76], [16.79, 47.68], [16.72, 47.60], [16.68, 47.52], [16.66, 47.40]]), 'Austria', [16.4, 47.4], [16.2, 47.8], [16.6, 47.9]));
const KLAG = I(C('Austria'), R(E('the outer edge of the two voting zones of Klagenfurt, 040.36: Klagenfurt and Völkermarkt inside, Villach and St Veit outside' + LATER, [[13.93, 46.45], [13.95, 46.60], [14.05, 46.70], [14.20, 46.72], [14.45, 46.75], [14.65, 46.78], [14.85, 46.72], [15.00, 46.66], [15.04, 46.60]]), 'Slovenia', [14.9, 46.3], [14.2, 46.3]));
const STY_L = E('the old border of Styria and Carinthia with Carniola and Croatia: Maribor, Celje, the Mieß valley and Seeland (040.32) north of it, Kranj and Ljubljana south' + LATER, [[14.42, 46.46], [14.45, 46.38], [14.55, 46.36], [14.64, 46.38], [14.78, 46.30], [14.90, 46.15], [15.05, 46.08], [15.35, 46.02], [15.60, 45.90], [15.75, 45.80]]);
const PREK_L = E('the Mur, the edge of the land beyond it that was Hungarian to the treaty of Trianon (050.37): Murska Sobota beyond the river, Ljutomer on this side' + LATER, [[15.95, 46.75], [15.99, 46.69], [16.15, 46.60], [16.30, 46.525], [16.45, 46.48], [16.65, 46.43]]);
const PREK = I(C('Slovenia'), R(PREK_L, 'Hungary and Austria', [16.7, 46.9], [16.0, 46.95]));
const STYR = D(I(C('Slovenia'), R(STY_L, 'Croatia, Hungary and Austria', [16.8, 46.2], [16.8, 47.0], [14.3, 46.8])), PREK);
const AUSIT_W = E('the Austro-Italian frontier of 1866 round the Trentino: Riva, Rovereto and Cortina Austrian' + NO14, [[10.45, 46.53], [10.58, 46.26], [10.50, 46.05], [10.52, 45.85], [10.70, 45.80], [10.95, 45.70], [11.15, 45.80], [11.45, 45.95], [11.70, 46.00], [11.85, 46.15], [11.88, 46.40], [12.05, 46.47], [12.20, 46.45], [12.35, 46.55], [12.45, 46.70]]);
const TYROL = I(C('Italy'), R(AUSIT_W, 'Austria and Switzerland', [12.5, 47.3], [10.3, 47.2], [10.3, 46.6]));
const AUSIT_E = E('the Austro-Italian frontier of 1866 from Pontebba to the sea west of Grado: Tarvisio, Gorizia and Cervignano Austrian, Udine and Palmanova Italian' + NO14, [[13.30, 46.60], [13.33, 46.50], [13.45, 46.36], [13.55, 46.20], [13.55, 46.05], [13.47, 45.97], [13.40, 45.90], [13.35, 45.82], [13.22, 45.60]]);
const KUST = I(C('Italy'), R(AUSIT_E, 'the Adriatic, Slovenia and Austria', [13.6, 45.45], [14.2, 45.5], [14.2, 46.7]));
const TARV = I(KUST, R(E('the edge of Carinthia towards the Littoral on the Predil: Tarvisio in Carinthia, Bovec and Gorizia in the Littoral' + NO14, [[13.40, 46.40], [13.58, 46.42], [13.75, 46.44]]), 'Austria', [13.8, 46.7], [13.2, 46.7], [13.2, 46.42]));
const TRIEST = I(KUST, R(E('Trieste with a small ring of land, which the treaty of September 1919 gave to Italy before the rest of the Littoral (040.31): how much land is a guess', [[13.60, 45.72], [13.66, 45.79], [13.80, 45.75], [13.95, 45.66]]), 'Slovenia and the sea', [13.95, 45.5], [13.6, 45.55]));
const RAP = E('the line from Monte Mangart to Volosca west of Fiume (010.76), close to that of Rapallo (060.58): Tolmin, Idrija and Postojna Italian, Bohinj, Logatec and Kastav Yugoslav' + LATER, [[13.66, 46.55], [13.70, 46.44], [13.85, 46.36], [13.90, 46.22], [14.02, 46.12], [14.10, 46.02], [14.15, 45.90], [14.26, 45.82], [14.38, 45.68], [14.42, 45.55], [14.34, 45.44], [14.325, 45.39], [14.335, 45.355], [14.31, 45.30]]);
const LIT = U(D(KUST, TARV, TRIEST), I(U(C('Slovenia'), C('Croatia')), R(RAP, 'the Adriatic and Italy', [14.20, 45.10], [14.0, 44.72], [13.4, 44.8], [13.2, 45.6], [13.2, 46.5])));
const FIUME = D(I(C('Croatia'), ring('the free state of Fiume, 060.60: the town and the strip that joined it to Italy, Sušak, Volosca and Kastav outside, Kastav Yugoslav by the treaty; the claim gives no line, and the size is a guess', [[14.33, 45.35], [14.38, 45.36], [14.42, 45.385], [14.455, 45.38], [14.465, 45.30], [14.33, 45.30]])), LIT);
const DALM = I(C('Croatia'), R(E('the land the Italians held in the north of Dalmatia from Zara to Šibenik (010.78): how far inland it went is a guess, Knin inside', [[14.72, 44.32], [15.35, 44.30], [15.75, 44.15], [16.25, 44.15], [16.28, 43.85], [16.10, 43.62], [15.90, 43.45]]), 'the Adriatic', [15.0, 43.5], [14.5, 44.1]));
const ZARA = I(C('Croatia'), ring('Zara with the villages round it, Italian by the treaty of Rapallo (060.58): the size is a guess', [[15.16, 44.16], [15.28, 44.15], [15.29, 44.07], [15.20, 44.06]]));
const ISLES = I(C('Croatia'), U(ring('the open sea round Cherso and Lussino, Italian by the treaty of Rapallo (060.58): the coast cuts the line', [[14.24, 45.20], [14.40, 45.20], [14.42, 45.05], [14.50, 44.90], [14.56, 44.72], [14.62, 44.50], [14.50, 44.40], [14.10, 44.45], [14.15, 44.95]]), ring('the open sea round Lagosta, Italian by the treaty of Rapallo (060.58): the coast cuts the line', [[16.70, 42.80], [17.18, 42.80], [17.18, 42.68], [16.70, 42.68]]), ring('the open sea round Pelagosa, Italian by the treaty of Rapallo (060.58): the coast cuts the line', [[16.20, 42.42], [16.32, 42.42], [16.32, 42.36], [16.20, 42.36]])));
const DODEC = I(C('Greece'), ring('the open sea round Patmos, Leros, Kos, Rhodes and Karpathos, the Dodecanese of 070.93: the coasts cut the line', [[26.35, 37.40], [26.75, 37.47], [27.05, 37.12], [27.40, 36.95], [27.42, 36.75], [28.00, 36.55], [28.35, 36.50], [28.35, 36.00], [27.45, 35.60], [27.30, 35.30], [26.80, 35.28], [26.75, 35.60], [26.15, 36.45]]));
const IT_OLD = U(D(C('Italy'), TYROL, KUST), C('San Marino'), C('Vatican'), C('Libya'), DODEC);
const IT_1919 = U(IT_OLD, TYROL, TARV, TRIEST);
const AT_NARROW = D(C('Austria'), AT_BURG);

// ===============================================================================================================
// Hungary, Romania, the Serbian line
const SERB_W = E('the line of the Serbian army in southern Hungary from November 1918: 010.48 has it through Baja and Pécs, so it is drawn just north of the two towns', [[17.62, 45.75], [17.90, 46.10], [18.25, 46.22], [18.70, 46.27], [19.00, 46.30], [19.25, 46.22], [19.55, 46.10]]);
const BARAN = I(C('Hungary'), R(SERB_W, 'Croatia and Serbia', [19.4, 45.3], [18.0, 45.3]));
const HUN = D(C('Hungary'), BARAN);
const CARP = E('the Hungarian and Austrian frontier with Romania of 1914 on the crest of the Carpathians, and round the Bukovina: Suceava, Kimpolung, Brețcu, Brașov and Orșova Austro-Hungarian, Herța, Fălticeni, Sinaia and Târgu Jiu Romanian' + NO14, [[26.24, 48.21], [26.15, 48.12], [26.12, 47.95], [26.22, 47.75], [26.28, 47.66], [26.10, 47.50], [25.85, 47.40], [25.55, 47.30], [25.32, 47.15], [25.55, 47.09], [25.80, 47.00], [25.95, 46.75], [26.09, 46.56], [26.24, 46.34], [26.42, 46.18], [26.47, 46.02], [26.40, 45.76], [26.24, 45.625], [26.05, 45.48], [25.85, 45.44], [25.58, 45.515], [25.36, 45.386], [25.21, 45.52], [24.84, 45.56], [24.53, 45.56], [24.17, 45.54], [23.79, 45.51], [23.605, 45.398], [23.36, 45.32], [22.89, 45.30], [22.67, 45.24], [22.555, 45.00], [22.47, 44.68]]);
const INNER_RO = I(C('Romania'), R(CARP, 'Serbia, Hungary and Ukraine', [22.0, 44.4], [21.3, 44.4], [20.0, 46.0], [22.5, 48.3], [25.0, 48.3]));
const OLD_RO = D(C('Romania'), INNER_RO);
const BUK_TR = E('the border of the Bukovina with Transylvania: Vatra Dornei in the Bukovina, Borșa and Bistrița in Hungary' + NO14, [[24.90, 47.80], [25.05, 47.55], [25.02, 47.42], [25.20, 47.28], [25.32, 47.15]]);
const BUK_S = I(INNER_RO, R(BUK_TR, 'Moldavia and Ukraine', [26.0, 47.0], [27.0, 47.5], [26.5, 48.4], [25.0, 48.2]));
const TRANS = D(INNER_RO, BUK_S);
const BAN_N = E('the north edge of the Banat on the Maros, the Serbian line east of the Tisza: Timișoara Serbian (010.48), Arad Hungarian (020.46); the course is inferred', [[20.15, 46.14], [20.72, 46.17], [21.10, 46.12], [21.42, 46.05]]);
const BAN_E = E('the east edge of the land the Serbs held in the Banat, with Timișoara (010.48) and without Lugoj and Reșița: they claimed the west and the centre (010.52), and the line is inferred', [[21.42, 46.05], [21.50, 45.80], [21.60, 45.40], [21.65, 45.05], [21.45, 44.75]]);
const BANAT = I(TRANS, R([BAN_N, BAN_E], 'Serbia', [20.3, 44.6], [19.9, 45.8]));
const VYX = E('the Hungarian front of March 1919 in the east: Satu Mare, Carei, Oradea and Arad still Hungarian, since the Vyx Note let the Romanians come forward to them (020.46, 020.47); how far east the line ran is inferred', [[23.20, 48.10], [23.10, 47.70], [22.75, 47.45], [22.40, 47.10], [22.10, 46.65], [21.70, 46.35], [21.50, 46.15], [21.42, 46.05]]);
const CRIS = D(I(TRANS, R([VYX, z.back(BAN_N)], 'Hungary', [20.0, 46.6], [22.0, 48.4])), BANAT);
const TISZA = river('020.63', 'tisza', [22.20, 48.42], [20.13, 46.14]);
const EASTB = I(HUN, R(TISZA, 'Romania and Ukraine', [21.0, 45.9], [23.5, 47.0], [23.3, 48.4]));
const MISK = D(I(HUN, R(E('Miskolc and the land held round it from 2 May 1919 (030.33): the claim gives the town, and the depth is a guess', [[20.25, 48.40], [20.40, 48.08], [20.70, 47.99], [20.95, 48.00], [21.10, 48.12], [21.25, 48.30], [21.40, 48.62]]), 'Slovakia', [20.8, 48.9], [20.2, 48.6])), EASTB);
const AUG19 = E('the farthest Romanian line west of the Danube in August 1919, by the towns of 040.119: Győr, Pápa, Veszprém and Székesfehérvár Romanian, Magyaróvár and Kapuvár Hungarian, then Lake Balaton and east to the Danube; between them it is inferred', [[17.45, 47.95], [17.42, 47.72], [17.30, 47.62], [17.28, 47.40], [17.42, 47.10], [17.60, 46.95], [17.90, 46.92], [18.17, 46.93], [18.50, 46.95], [18.93, 46.82]]);
const AUG19S = E('the Danube from Dunaföldvár to Kalocsa, the edge of the Romanian land of August 1919: no claim gives the line here', course('danube', [18.93, 46.82], [18.91, 46.56]));
const AUG_SZ = E('the south edge of the Romanian land of August 1919 between the Danube and the Tisza, just north of Kalocsa, Kiskunmajsa and Kistelek: the French, who held Szeged from January 1919 to February 1920, let the Hungarian force of Horthy take the line of these towns on 4 August 1919; between them it is inferred', [[18.91, 46.56], [19.40, 46.55], [19.74, 46.52], [19.98, 46.50], [20.25, 46.47]]);
const RO_AUG = U(EASTB, I(HUN, R([AUG19, AUG19S, AUG_SZ], 'the land east of the Tisza, Romania, Ukraine and Slovakia', [21.3, 46.4], [23.5, 47.0], [23.3, 48.6], [20.5, 48.9], [17.9, 48.1])));

// Serbia, Montenegro, Croatia and the south of Hungary
const DAN_SR = E('the Danube, the edge of the Bačka and the Banat, which were Hungarian: Novi Sad and Pančevo north of it, Syrmia and Belgrade south' + NO14, course('danube', [18.93, 45.52], [21.38, 44.81]));
const VOJV = I(C('Serbia'), R(DAN_SR, 'Romania and Hungary', [21.7, 44.9], [21.6, 45.5], [20.5, 46.4], [18.7, 46.3]));
const SAVA = E('the Sava, the old border of Syrmia, which was Croatian, with Serbia: Ruma and Zemun north of it, Šabac and Belgrade south' + NO14, course('sava', [19.00, 44.86], [20.45, 44.82]));
const SYRM = D(I(C('Serbia'), R(SAVA, 'Croatia and the Danube', [20.40, 45.10], [19.5, 45.4], [18.9, 45.3])), VOJV);
const DRAVA = E('the Drava, the old border of Croatia with Hungary: Beli Manastir north of it, Osijek south' + NO14, course('drava', [18.20, 45.78], [18.90, 45.54]));
const BARJ = I(C('Croatia'), R(DRAVA, 'Hungary and Serbia', [19.1, 45.6], [18.9, 46.0], [18.3, 45.95]));
const TSAR = I(C('Serbia'), R(E('the Serbian frontier with Bulgaria west of Tsaribrod, Bulgarian until 1919 (040.65)' + NO14, [[22.75, 43.20], [22.62, 43.12], [22.55, 43.02], [22.62, 42.92], [22.80, 42.86]]), 'Bulgaria', [23.1, 42.9], [23.05, 43.25]));
const BOSI = I(C('Serbia'), R(E('the Serbian frontier with Bulgaria west of Bosilegrad, Bulgarian until 1919 (040.66)' + NO14, [[22.55, 42.64], [22.40, 42.55], [22.35, 42.42], [22.40, 42.28]]), 'Bulgaria', [22.8, 42.3], [22.8, 42.65]));
const STRU = I(C('Macedonia'), R(E('the Serbian frontier with Bulgaria of 1913 round the Strumica salient, Bulgarian until 1919 (040.64)' + NO14, [[22.47, 41.25], [22.44, 41.42], [22.50, 41.53], [22.62, 41.61], [22.78, 41.59], [22.88, 41.56], [23.02, 41.52]]), 'Bulgaria and Greece', [23.2, 41.4], [23.1, 41.1]));
const BG_LOST = U(TSAR, BOSI, STRU);
const SRB = U(D(C('Serbia'), VOJV, SYRM, TSAR, BOSI), C('Kosovo'), D(C('Macedonia'), STRU));
const CATT = I(C('Montenegro'), R(E('the Austrian frontier with Montenegro behind Cattaro and Budva: Cetinje and Bar Montenegrin' + NO14, [[18.50, 42.60], [18.62, 42.55], [18.72, 42.52], [18.80, 42.45], [18.85, 42.35], [18.92, 42.30], [19.00, 42.22], [19.05, 42.12], [19.0, 42.05]]), 'the Adriatic', [18.4, 42.2], [18.3, 42.6]));
const SLOV = D(C('Slovenia'), LIT, STYR, PREK), HRV = D(C('Croatia'), LIT, BARJ);
const SHS = U(SLOV, HRV, SYRM, C('Bosnia and Herz.'), CATT);
const YU_1918 = U(D(SHS, DALM, FIUME), SRB, C('Montenegro'), VOJV, BARJ, BANAT, BARAN);
const YU_1919 = U(YU_1918, STYR);
const YU_NEUI = U(YU_1919, BG_LOST);
const YU_TRIA = D(U(YU_NEUI, PREK), BANAT, BARAN);
const YU_RAPA = D(U(YU_TRIA, DALM), ZARA, ISLES, FIUME);

// Bessarabia, the Bukovina, the Dobruja, Bulgaria, Greece
const CRIM = I(U(C('Russia'), C('Ukraine')), box(32, 44, 36.62, 46.25));
// The Crimea of the Whites in 1920. The map gives it a border of its own at the isthmus: the line takes that course, so
// that no sliver is left between the two, and `borders` gives it to the zones it bounds.
const PEREKOP = E('the isthmus of Perekop and the Syvash, the edge of the Crimea that the Whites held in 1920: 050.141 names the Crimea and no line, a British note of July 1920 has Wrangel retire to the Crimea with the isthmus as a neutral zone, and the course is that of later maps', (() => {
  const runs = z.border('Russia', 'Ukraine').filter(run => run.every(p => p[0] > 33 && p[0] < 35.5 && p[1] < 46.5));
  if (runs.length !== 1) throw new Error(`the isthmus of Perekop has ${runs.length} runs on the map, not one`);
  return runs[0][0][0] < runs[0].at(-1)[0] ? runs[0] : [...runs[0]].reverse();
})());
const CRIMEA = I(C('Russia'), R(PEREKOP, 'the Sea of Azov, the Strait of Kerch and the Black Sea', [35.5, 45.75], [36.655, 45.50], [36.655, 45.34], [36.52, 45.22], [36.50, 45.00], [36.3, 44.7], [34.3, 44.0], [33.0, 44.2], [32.0, 45.3], [33.0, 46.2]));
const UA = U(C('Ukraine'), CRIM, CRIMEA);
const DNI_B = E('the Dniester, the edge of Bessarabia, Romanian in 1918 as the story of the Eastern Front draws it: no claim gives its border', [...course('dniester', [26.44, 48.54], [30.25, 46.30]), [30.46, 46.08], [30.60, 46.00]]);
const KHOT = E('the border of Bessarabia with the Bukovina: Khotyn Bessarabian, Chernivtsi in the Bukovina' + NO14, [[26.24, 48.21], [26.23, 48.25], [26.25, 48.34], [26.36, 48.46], [26.44, 48.54]]);
const BESSR = R([KHOT, DNI_B], 'the Black Sea and Moldavia', [30.3, 44.9], [28.3, 45.0], [27.9, 45.3], [27.7, 46.6], [27.0, 47.4], [26.4, 48.0]);
const BESS = I(U(C('Moldova'), UA), BESSR);
const BUK_W = (() => { const pts = course('chernivtsi', [26.44, 48.54], [24.94, 47.73]); return E('the border of the Bukovina with Galicia on the Dniester and the Cheremosh, which the region of today keeps: 040.28 and 040.27 give the lands and no line', pts); })();
const BUK_N = D(I(UA, R(BUK_W, 'Romania', [25.2, 47.4], [27.5, 47.4], [27.6, 48.3], [26.9, 48.5])), BESS);
const BUKO = U(BUK_N, BUK_S);
const SDOB = I(C('Bulgaria'), R(E('the border of 1913 in the Dobruja: Turtucaia, Silistra, Dobrich and Balchik north of it, Ruse and Varna south; 040.68 gives the land and no line', [[26.30, 44.10], [26.45, 44.03], [26.70, 43.94], [27.40, 43.68], [28.05, 43.38], [28.35, 43.32]]), 'Romania and the sea', [28.9, 43.4], [28.9, 44.0], [27.4, 44.3]));
const RO_1918 = U(OLD_RO, BESS);
const RO_1919 = U(RO_1918, BUKO, D(TRANS, BANAT));
const NESTOS = E('the Mesta, the border of Greece with Bulgaria of 1913: Kavala Greek, Xanthi and Porto Lagos Bulgarian' + NO14, course('mesta', [23.88, 41.53], [24.80, 40.85]));
const WTHR = I(C('Greece'), R(NESTOS, 'the Aegean, Turkey and Bulgaria', [25.0, 40.72], [25.9, 40.70], [26.1, 40.55], [26.9, 41.0], [26.8, 41.9], [23.88, 41.9]));
const GR_1913 = D(C('Greece'), WTHR, DODEC);
const BG_1919 = D(C('Bulgaria'), SDOB);

// ===============================================================================================================
// Galicia and the war of the Poles and the Ukrainians
const RU_AH = E('the frontier of Galicia with Russia of 1914: Kraków, Rozwadów, Bełz, Brody and Zbarazh Austrian, Sandomierz, Tomaszów and Pochaiv Russian' + NO14, [[19.17, 50.24], [19.45, 50.26], [19.80, 50.20], [20.10, 50.14], ...course('vistula', [20.25, 50.09], [21.84, 50.74]), [22.05, 50.66], [22.25, 50.54], [22.33, 50.42], [22.50, 50.33], [22.70, 50.30], [22.95, 50.33], [23.15, 50.37], [23.40, 50.42], [23.65, 50.39], [23.85, 50.43], [24.05, 50.50], [24.30, 50.55], [24.50, 50.48], [24.70, 50.41], [25.02, 50.33], [25.17, 50.22], [25.20, 50.12], [25.27, 50.04], [25.43, 49.97], [25.70, 49.86], [26.00, 49.74], [26.23, 49.636]]);
const ZBRUCH = river('030.78', 'zbruch', [26.23, 49.636], [26.44, 48.54]);
const RUTH = I(UA, z.area('050.36', z.feature('transcarpathia')));   // "the later Slovakia with Ruthenia"
const PLUA = U(C('Poland'), UA);
const GALR = R([RU_AH, ZBRUCH, BUK_W], 'Hungary, Slovakia and Austrian Silesia', [24.6, 47.6], [21.0, 48.6], [18.8, 49.2]);
const GAL = D(I(PLUA, GALR), RUTH, CIE_PL, GPL, BUK_N, BESS);
const SAN = river('010.10', 'san', [21.86, 50.74], [22.78, 49.05]);
const EGAL0 = I(GAL, R(SAN, 'Hungary, the Bukovina and Podolia', [23.0, 48.5], [24.8, 47.4], [27.2, 48.3], [27.2, 50.0], [24.5, 51.0], [21.8, 51.0]));
const PRZR = ring('Przemyśl on both banks of the San with the land close round it, Ukrainian until 11 November 1918 and Polish after (010.19): how much land is a guess', [[22.60, 49.90], [22.95, 49.92], [23.00, 49.70], [22.75, 49.66], [22.55, 49.72]]);
const PRZEM = I(GAL, PRZR);
const EGAL = D(EGAL0, PRZEM), WGAL = D(GAL, EGAL0, PRZEM);
const LWOW = D(I(GAL, R(E('Lwów and the railway from Przemyśl, which the Poles held after 22 November 1918 (010.25): how wide the strip was is a guess', [[22.90, 49.88], [23.40, 49.90], [23.85, 49.94], [24.05, 49.95], [24.17, 49.87], [24.12, 49.77], [23.90, 49.74], [23.40, 49.72], [22.90, 49.72]]), 'Przemyśl', [22.80, 49.80])), PRZEM);
const UA_NOV = D(EGAL, LWOW);
const DNI_P = E('the Dniester, the north edge of Pokuttia: 030.123 names the land and no line, so the river is inferred', course('dniester', [25.09, 48.94], [25.95, 48.60]));
const POKU = I(GAL, R([E('the west edge of Pokuttia in 1919: Tlumach, Otynia and Kolomyia inside, Stanyslaviv and Nadvirna outside; 030.123 names the land and no line', [[24.50, 48.10], [24.68, 48.35], [24.75, 48.52], [24.84, 48.72], [24.95, 48.85], [25.09, 48.94]]), DNI_P], 'the Bukovina and Hungary', [26.1, 48.3], [25.3, 47.7], [24.6, 47.8]));
const CORNER = D(I(GAL, R(E('the corner between the Zbruch and the Dniester into which the Ukrainians were pressed by early June 1919 (030.63): Chortkiv inside, Buchach and Ternopil Polish; the edge is inferred', [[25.48, 48.60], [25.52, 48.82], [25.58, 49.00], [25.65, 49.15], [25.95, 49.32], [26.35, 49.38]]), 'Podolia and the Bukovina', [26.8, 49.3], [26.8, 48.4], [25.9, 48.2])), POKU);
const JUN20 = [E('the north end of the farthest Ukrainian line of June 1919, from the old frontier to Holohory: Brody and Zolochiv behind it; no claim gives it', [[24.98, 50.42], [24.85, 50.05], [24.74, 49.76]]), z.src('030.71', [[24.74, 49.76], [24.56, 49.67], [24.50, 49.27]]), E('from Bukachivtsi to the Dniester and down it to Pokuttia, the south end of the line of 030.71: the river as its edge is inferred', [[24.50, 49.27], [24.55, 49.20], ...course('dniester', [24.72, 49.11], [25.09, 48.94])])];
const UA_JUN = D(I(GAL, R([...JUN20, DNI_P], 'the Bukovina, Podolia and Volhynia', [26.3, 48.3], [27.0, 48.4], [27.0, 50.0], [25.5, 50.6])), POKU);
const UAR = D(UA, GAL, RUTH, BUK_N, BESS);
const STRIP = I(UAR, R([ZBRUCH, E('the Dniester at the south end of the strip of the Ukrainian People\'s Republic: 030.77 names the land beyond the Zbruch and no line', course('dniester', [26.44, 48.54], [26.92, 48.43])), E('the strip of the Ukrainian People\'s Republic east of the Zbruch, Kamianets-Podilskyi in it: 030.77 has the army cross into that land, and how far it reached is a guess', [[26.92, 48.43], [26.90, 48.90], [26.85, 49.40], [26.70, 49.75], [26.30, 49.85], [25.95, 49.80]])], 'Galicia', [26.0, 49.70]));

// ===============================================================================================================
// Lithuania, Vilna, and the fronts of the Poles and the Red Army
const LTV = D(C('Lithuania'), MEMEL), BY = C('Belarus');
const RPL = D(C('Poland'), GPL, GAL, CIE_PL);
const VW = E('the west and north edge of the Vilna land: Trakai, Švenčionys, Ignalina and Varėna inside, Vievis, Širvintos, Giedraičiai and Molėtai Lithuanian; 060.43 names Giedraičiai and Širvintos alone, and the rest is inferred', [[24.30, 54.10], [24.60, 54.40], [24.75, 54.55], [24.86, 54.72], [24.95, 54.90], [25.15, 54.98], [25.35, 55.02], [25.60, 55.10], [25.90, 55.27], [26.05, 55.38], [26.50, 55.36]]);
const VE = E('the east and south edge of the Vilna land: Ashmyany inside, Lida, Smarhon and Braslaw outside; no claim gives it, and it is inferred', [[26.50, 55.36], [26.50, 55.10], [26.40, 54.85], [26.30, 54.58], [26.25, 54.28], [25.85, 54.18], [25.20, 54.15], [24.80, 54.10], [24.30, 54.10]]);
const VILN_R = z.region(VW, VE);
const MID0 = U(RPL, BY, LTV);
const VILN = I(MID0, VILN_R);
const DRUS = D(I(MID0, R(E('Druskininkai with the land on the Niemen round it, which the Poles took on 22 or 23 September 1920 (060.5): how much land is a guess', [[23.52, 53.93], [23.72, 54.12], [24.00, 54.15], [24.30, 54.10], [24.10, 53.90], [23.80, 53.89]]), 'the Niemen', [23.60, 53.90])), VILN);
const SUWS = E('the south edge of the land of Suwałki held by the Lithuanians (060.3): Suwałki and Sejny inside, Augustów outside; the edge is inferred. The Poles held most of that land from September 1919 to July 1920, and the map design has no stage of Lithuania for it', [[22.45, 53.99], [22.95, 53.95], [23.25, 53.92], [23.52, 53.93]]);
const SUWA = I(RPL, R(SUWS, 'Lithuania and East Prussia', [23.75, 54.1], [23.6, 54.5], [22.5, 54.5]));
const LT_E = E('the edge of Lithuania from the Vilna land to Latvia: Dūkštas and Zarasai Lithuanian, Braslaw not; inferred', [[26.50, 55.36], [26.56, 55.52], [26.60, 55.72]]);
const LTC = D(I(LTV, R([VW, LT_E], 'Latvia, the Baltic and East Prussia', [26.3, 56.6], [20.5, 56.6], [20.5, 54.8], [22.5, 54.2], [23.40, 53.90], [23.60, 54.02], [23.9, 54.2])), DRUS, SUWA);
const MIDP = D(MID0, LTC, SUWA);            // the lands of old Russia between the Poles and the Red Army, without Ukraine
const MID = U(MIDP, UAR);
const WEST = [[16.0, 48.5], [12.0, 50.0], [13.0, 55.5]];      // the far side of a front, through Germany
const cong = [[24.05, 50.50], [24.00, 50.85], [23.65, 51.25], [23.55, 51.55], [23.62, 52.05]];
const BUG_S = E('the Bug from Brest-Litovsk to Galicia, the old east border of Russian Poland: Chełm and Hrubieszów west of it' + NO14, course('bug', [23.62, 52.08], [24.02, 50.62]).concat([[24.05, 50.50]]));
const CONG_E = E('the old border of Russian Poland with the lands of Grodno: Augustów, Łomża and Siedlce Polish, Białystok, Bielsk and Brest-Litovsk outside' + NO14, [[23.52, 53.93], [23.45, 53.75], [23.10, 53.63], [22.75, 53.52], [22.60, 53.35], [22.45, 53.05], [22.50, 52.85], [22.30, 52.72], [22.40, 52.55], [22.90, 52.35], [23.20, 52.27], [23.62, 52.08]]);
const wside = (...ls) => R(ls, 'Galicia, Silesia, Germany and East Prussia', [24.05, 50.20], ...WEST, [22.0, 55.5]);
const W_CONG = wside(SUWS, CONG_E, BUG_S);
const FEB_N = E('the front west of the Niemen, Grodno on the far side, and up the river to the mouth of the Szczara; no claim gives the course (020.76, 060.2 name the rivers and the towns beyond)', [[23.52, 53.93], [23.62, 53.70], [23.90, 53.50], [24.30, 53.42], [24.77, 53.44]]);
const SHCH = river('060.2', 'shchara', [24.77, 53.44], [25.45, 52.76]);
const FEB_S = E('from the Szczara over the marshes of Polesia, west of Pinsk: inferred, since 060.2 ends the line in the marshes', [[25.45, 52.76], [25.60, 52.50], [25.75, 52.20], [25.65, 51.90]]);
const SEP_V = E('the Polish front in Volhynia in September 1920: Kovel, taken on 13 September, and Lutsk, passed in the course of the month, Polish, Rivne Soviet. No claim gives the line; it is drawn as it stood on 20 September, the day of the page of the Niemen, and not as on 26 August, when both towns were still Soviet', [[25.65, 51.90], [25.70, 51.40], [25.68, 50.95], [25.62, 50.70], [25.35, 50.45], [24.95, 50.28]]);
const W_SHCH = wside(SUWS, FEB_N, SHCH, FEB_S, SEP_V);
const FEB_S19 = E('the Polish front of March 1919 from the Szczara east of Pinsk, which Polish troops held by 25 February in one source and took on 5 March in another; no claim gives the course', [[25.45, 52.76], [25.80, 52.58], [26.25, 52.35], [26.42, 52.10], [26.42, 51.90]]);
const VOL_19 = E('the Polish front in Volhynia from February to July 1919: Kovel, left by the Germans on 5 February, and Lutsk, on the line of 25 February, Polish. No claim gives the course, and no source read moves it before August', [[26.42, 51.90], [25.95, 51.50], [25.75, 51.15], [25.65, 50.75], [25.35, 50.45], [24.95, 50.28]]);
const W_FEB19 = wside(SUWS, FEB_N, SHCH, FEB_S19, VOL_19);
const APR = E('the Polish front of late April 1919: Lida, Navahrudak, Baranovichi (020.76, 020.77) and Pinsk Polish, Minsk Soviet; the line between the towns is inferred', [[26.25, 54.28], [26.10, 53.90], [26.15, 53.50], [26.32, 53.15], [26.35, 52.70], [26.55, 52.30], [26.42, 51.90]]);
const VE_N = E('the east edge of the Vilna land, the front of the spring of 1919 (020.89): the attack on the city was driven off, and the line is inferred', [[26.60, 55.72], [26.56, 55.52], [26.50, 55.36], [26.50, 55.10], [26.40, 54.85], [26.30, 54.58], [26.25, 54.28]]);
const W_APR = wside(VE_N, APR, VOL_19);
const GROD = D(I(MIDP, R(E('Grodno and the land round it, which the Germans still held until shortly before the Poles took the town on 28 April 1919: it is in no zone before that, and how much land is a guess', [[23.52, 53.93], [23.95, 53.90], [24.15, 53.72], [24.15, 53.40]]), 'the land west of the Niemen', [23.3, 53.40], [23.3, 53.90])), W_FEB19);
const RIGA_N = E('the border of the treaty of Riga in Belarus (060.71): Dzisna, Dokshytsy, Vileyka, Stowbtsy and Luninets Polish, Polatsk, Zaslawye, Minsk and Slutsk Soviet' + LATER, [[28.10, 55.95], [28.20, 55.66], [28.35, 55.55], [28.20, 55.35], [27.95, 55.12], [28.02, 54.92], [27.80, 54.70], [27.45, 54.45], [27.30, 54.28], [27.20, 54.05], [26.95, 53.85], [26.92, 53.55], [26.85, 53.35], [27.00, 53.10], [27.10, 52.80], [27.35, 52.50], [27.55, 52.20], [27.65, 51.90], [27.72, 51.55]]);
const RIGA_S = E('the border of the treaty of Riga in Volhynia (060.72): Rokytne, Korets, Ostroh and Kremenets Polish, Olevsk, Novohrad and Iziaslav Soviet' + LATER, [[27.72, 51.55], [27.40, 51.45], [27.30, 51.05], [27.22, 50.65], [26.95, 50.48], [26.65, 50.27], [26.35, 50.10], [26.28, 49.95], [26.20, 49.80], [26.23, 49.636]]);
const W_RIGA = wside(RIGA_N, RIGA_S);
const BER_N = E('from the Daugava by Polatsk to the head of the Berezina, the north end of the front of 040.117: inferred', [[28.30, 56.00], [28.45, 55.62], [28.45, 55.35], [28.10, 55.22]]);
const BEREZ = river('040.117', 'berezina', [28.10, 55.22], [29.42, 52.75]);
const BER_S = E('from the lower Berezina west of Mazyr to the edge of Ukraine: Bobruisk Polish, Mazyr Soviet; inferred', [[29.42, 52.75], [29.00, 52.40], [28.60, 51.90], [28.35, 51.40]]);
const W_BER = U(wside(BER_N, BEREZ, BER_S), z.town('Barysaw, which lies on the east bank and was Polish, with the front five miles beyond it (040.117)', [28.50, 54.23], 8));
const APR20 = E('the Polish start line of 25 April 1920 in Ukraine (050.15): Novohrad, Starokostiantyniv and Proskuriv Polish, Zhytomyr, Berdychiv and Vinnytsia Soviet; no claim gives the line, and it is inferred', [[28.35, 51.75], [28.30, 51.40], [27.95, 51.20], [27.80, 50.95], [27.78, 50.55], [27.55, 50.20], [27.50, 49.75], [27.55, 49.40], [27.62, 49.00], [27.72, 48.70], [27.78, 48.30]]);
const W_A20 = wside(APR20);
const DNIEP = river('050.19', 'dnieper', [30.55, 51.40], [31.45, 49.78]);
const MAY20S = E('the south end of the front of May 1920, from the Dnieper below Kaniv to the Dniester at Yampil: inferred, since 050.19 gives the river alone', [[31.45, 49.78], [30.60, 49.60], [29.80, 49.40], [29.20, 49.10], [28.70, 48.65], [28.25, 48.10]]);
const HEADK = z.town('the Polish bridgehead at Kiev on the east bank, about 15 km deep (050.19)', [30.60, 50.45], 16);
const KIEV = D(I(UAR, U(R([DNIEP, MAY20S], 'Podolia, Volhynia and Belarus', [27.5, 48.0], [27.0, 51.0], [28.0, 51.9], [30.5, 51.9]), HEADK)), W_A20);

// August 1920
const F12_N = E('the front of 12 August 1920 from East Prussia to the Vistula (050.107, 050.108): the Soviet 4th Army over the Wkra towards the lower Vistula, Płock, Modlin and Radzymin Polish, Mława, Ciechanów and Pułtusk Soviet, then round the bridgehead east of Warsaw; between the places it is inferred', [[19.78, 53.60], [19.72, 53.30], [19.68, 52.85], [19.85, 52.62], [20.05, 52.52], [20.30, 52.49], [20.55, 52.52], [20.72, 52.53], [20.95, 52.48], [21.20, 52.45], [21.28, 52.41], [21.32, 52.25], [21.34, 52.10], [21.32, 52.00], [21.27, 51.90]]);
const F12_V = river('050.108', 'vistula', [21.27, 51.90], [21.83, 51.55]);
const F12_W = river('050.108', 'wieprz', [21.83, 51.55], [22.75, 51.38]);
const F12_E = E('from the Wieprz north of Lublin to the Bug and up it to Galicia: Lublin and Chełm Polish; inferred from the Polish 3rd Army towards Lublin (050.108)', [[22.75, 51.38], [23.10, 51.32], [23.50, 51.25], [23.68, 51.27], ...course('bug', [23.68, 51.27], [24.02, 50.62]).slice(1), [24.05, 50.50]]);
const W_12 = wside(F12_N, F12_V, F12_W, F12_E);
const F17 = z.src('050.128', [[21.48, 52.07], [22.62, 51.78], [23.55, 51.55]]);
const F17_W = E('from the bridgehead east of Warsaw to Kołbiel, where the line of 050.128 begins', [[21.34, 52.10], [21.48, 52.07]]);
const F17_E = E('the Bug from Włodawa up to the front behind Chełm: inferred', [[23.55, 51.55], [23.62, 51.40], [23.68, 51.27]]);
const W_17 = U(W_12, R([F17_W, F17, F17_E], 'the land behind the Wieprz and the Vistula', [23.4, 51.0], [22.4, 51.2], [21.5, 51.5], [21.1, 51.9]));
const F20 = z.src('050.130', [[20.88, 53.02], [21.10, 52.87], [21.90, 52.80], [23.19, 52.77], [23.70, 52.10]]);
const F20_N = E('from Przasnysz to East Prussia, the north end of the line of 20 August 1920: inferred', [[20.85, 53.45], [20.85, 53.20], [20.88, 53.02]]);
const F20_S = E('the Bug from Brest-Litovsk to the front behind Chełm, and up it to Galicia: inferred', [[23.70, 52.10], [23.60, 51.90], [23.55, 51.55], [23.62, 51.40], ...course('bug', [23.68, 51.27], [24.02, 50.62]), [24.05, 50.50]]);
const W_20 = wside(F20_N, F20, F20_S);
const GAL20 = [E('the front in eastern Galicia in August and September 1920: Lwów Polish (050.113), Brody, Ternopil and Berezhany Soviet; no claim gives the line, and it is inferred from the fight of the Soviet cavalry for Lwów', [[24.05, 50.62], [24.25, 50.35], [24.40, 50.05], [24.45, 49.75], [24.65, 49.45], [24.85, 49.10]]), E('the Dniester, the south end of the front in Galicia in August and September 1920: inferred', course('dniester', [24.85, 49.10], [26.44, 48.54]))];
const GALE = I(GAL, R(GAL20, 'Podolia and Volhynia', [27.0, 48.5], [27.0, 50.2], [25.0, 51.0], [24.0, 50.9]));
const GALP = D(GAL, GALE);

// ===============================================================================================================
// Soviet Russia, Finland, Estonia, Latvia
const FIN_L = E('the frontier of Finland with Russia: Viborg, Sortavala and Salla Finnish, Petrograd, Olonets and Petsamo Russian; the frontier as the story of the Eastern Front draws it in the south, and as later maps have it to the north; no claim gives it', [[29.6, 60.0], [29.88, 60.12], [29.96, 60.17], [30.20, 60.28], [30.48, 60.40], [30.60, 60.55], [31.0, 60.75], [31.6, 61.1], [32.0, 61.3], [31.75, 61.7], [31.55, 62.2], [31.6, 62.9], [31.0, 63.2], [30.2, 63.75], [30.1, 64.6], [29.8, 65.6], [30.0, 66.3], [29.6, 66.8], [30.1, 67.6], [29.0, 68.2], [28.6, 68.9]]);
const FI_E = I(C('Russia'), R(FIN_L, 'Finland', [27.0, 68.5], [26.0, 65.0], [26.5, 61.5], [26.8, 60.0]));
const EE_L = E('the border of Estonia with Soviet Russia (040.89 has the peace, and no line): Narva with the land beyond the river and Petseri Estonian, Kingisepp and Pskov Russian' + LATER, [[28.05, 59.65], [28.15, 59.45], [28.20, 59.30], [27.98, 59.10], [27.70, 58.95], [27.50, 58.70], [27.55, 58.30], [27.60, 58.05], [27.78, 57.88], [27.75, 57.62], [27.52, 57.53]]);
const EE_E = I(C('Russia'), R(EE_L, 'Estonia', [27.2, 57.5], [26.0, 58.5], [27.0, 59.7]));
const LV_L = E('the border of Latvia with Soviet Russia beyond that of today: Pytalovo Latvian, Ostrov Russian' + LATER, [[27.52, 57.53], [27.95, 57.42], [28.05, 57.10], [27.95, 56.90], [27.70, 56.82]]);
const LV_E = D(I(C('Russia'), R(LV_L, 'Latvia', [27.3, 56.9], [27.2, 57.5])), EE_E);
const EST = U(C('Estonia'), EE_E), LAT = U(C('Latvia'), LV_E);
const RUS_E = E('the far edge of Soviet Russia on the Ural and the Urals: no page of the story looks past it, and it is no border', [[52.5, 40.0], [51.5, 46.9], [54.9, 50.6], [59.5, 50.4], [59.5, 58.0], [60.0, 62.0], [65.5, 68.0], [66.0, 71.9]]);
const RUS = D(I(C('Russia'), R(RUS_E, 'the Arctic, Finland, Poland and Persia', [25.0, 71.9], [18.0, 60.0], [18.0, 46.0], [30.0, 40.0])), KAL, CRIM, CRIMEA, FI_E, EE_E, LV_E);
const EST_S = I(EST, R(E('the front in the south of Estonia in January 1919, after Tartu was taken back (020.33): Valga and Võru still Soviet (020.43); the edge is inferred', [[25.40, 57.88], [25.75, 57.98], [26.20, 57.95], [26.60, 58.00], [27.00, 58.02], [27.90, 58.00]]), 'Latvia and Russia', [27.9, 57.3], [25.4, 57.3]));
const TRANSD = D(C('Moldova'), BESS);

const LIEL = river('030.56', 'lielupe', [23.62, 56.98], [23.74, 56.66]);
const LIEL_N = E('from the bend of the Lielupe to the gulf west of Jūrmala, the north end of the front of 030.56: Sloka, from which the attack began, on the German side and Jūrmala on the Soviet side', [[23.45, 57.10], [23.50, 57.00], [23.62, 56.98]]);
const LIEL_S = E('from the Lielupe at Jelgava to Lithuania east of Bauska: Jelgava and Bauska German; no claim gives the line south of Jelgava', [[23.74, 56.66], [23.95, 56.60], [24.22, 56.50], [24.32, 56.40], [24.35, 56.20]]);
const COURL = I(LAT, R([LIEL_N, LIEL, LIEL_S], 'Lithuania and the Baltic', [22.0, 55.9], [20.5, 55.9], [20.5, 57.9], [23.0, 57.9]));
const INC = E('the land round Riga held by the Landeswehr, up to and with Inčukalns (030.89): the edge east of the city is inferred', [[24.30, 57.40], [24.60, 57.25], [24.82, 57.20], [24.92, 57.05], [24.88, 56.88], [24.72, 56.73]]);
const KEK = E('the land south of Riga on the west bank of the Daugava, from the river above Ogre to east of Bauska: inferred', [[24.72, 56.73], [24.55, 56.55], [24.42, 56.40], [24.35, 56.20]]);
const LANDR = I(LAT, R([INC, KEK], 'Lithuania and the Baltic', [22.0, 55.9], [20.5, 55.9], [20.5, 57.9], [23.0, 57.9], [24.0, 57.45]));
const LANDC = I(LAT, U(LANDR, R(E('the land the Landeswehr held up to Cēsis from 6 June 1919 (030.79): Cēsis inside, Limbaži and Valmiera outside, Straupe on the edge; the edge between the towns is inferred', [[24.30, 57.40], [24.60, 57.36], [24.95, 57.36], [25.25, 57.40], [25.45, 57.35], [25.48, 57.22], [25.30, 57.02], [25.00, 56.85], [24.72, 56.73]]), 'the land round Riga', [24.4, 56.9], [24.2, 57.2])));
const LIEPR = ring('Liepāja and the land round it, which the Germans left on 23 June 1919 (030.122): no file says who held it next or how much land, and some 20 km round the town is a guess', [[20.80, 56.72], [21.15, 56.71], [21.30, 56.63], [21.37, 56.50], [21.30, 56.36], [21.15, 56.29], [20.80, 56.30]]);
const DAUG = river('040.46', 'daugava', [24.08, 57.04], [24.72, 56.73]);
const EASTD = R([E('from the gulf to the mouth of the Daugava: open water', [[23.95, 57.30], [24.02, 57.10], [24.08, 57.04]]), DAUG, E('the Daugava from above Ogre to Krustpils, the south edge of the land north of the river: no claim gives it as a front', course('daugava', [24.72, 56.73], [25.95, 56.48]))], 'Latgale, Estonia and the gulf', [28.6, 56.4], [28.6, 58.3], [24.0, 58.3]);
const LATG_L = E('the west edge of Latgale, the last part of Latvia in the hands of the Red Army (040.88): Gulbene and Madona Latvian, Balvi, Rēzekne and Līvāni Soviet; the front is inferred', [[27.35, 57.62], [27.10, 57.15], [26.80, 56.90], [26.45, 56.72], [26.15, 56.58], [25.95, 56.48]]);
const DAUG_L = E('the Daugava from Krustpils by Daugavpils to the old border, the south edge of Latgale: the claims name Daugavpils and the crossing of the river (040.75)', course('daugava', [25.95, 56.48], [27.36, 55.83]));
const LATG = I(LAT, R([LATG_L, DAUG_L], 'Belarus and Russia', [27.40, 55.65], [28.7, 55.6], [28.7, 57.8]));
const NLAT = D(I(LAT, EASTD), LATG);
const DAUP = I(LATG, R(E('Daugavpils with a small ring of land on the right bank, taken on 3 January 1920 (040.75): how much land is a guess', [[26.35, 55.90], [26.42, 56.00], [26.60, 56.02], [26.78, 55.96], [26.80, 55.80]]), 'the left bank of the Daugava', [26.6, 55.75]));
const RIGL = D(I(LAT, R(E('the bridgehead of the Latvians on the west bank of the Daugava at Riga, which they left by the morning of 10 October 1919 (040.45): its depth from July is a guess', [[23.98, 57.20], [23.93, 57.06], [23.92, 56.94], [24.05, 56.86], [24.25, 56.82], [24.32, 56.86]]), 'the east bank', [24.4, 57.0], [24.15, 57.2])), NLAT);
const MOUTH = I(RIGL, R(E('Daugavgrīva and Bolderāja on the west bank at the mouth of the Daugava, Latvian again by 15 October 1919 (040.50): the edge south of them is inferred', [[23.85, 57.02], [24.00, 57.005], [24.12, 57.01]]), 'the gulf', [24.12, 57.2], [23.85, 57.2]));
const LANDW = D(LANDR, NLAT, RIGL, I(LAT, LIEPR));        // Courland from July 1919

// ===============================================================================================================
// Turkey, the Greeks in Anatolia, the Straits, Cilicia, Armenia
const PAYAS = z.src('070.91', [[36.05, 36.73], [36.21, 36.735], [36.66, 36.81]]);   // Article 8 of the agreement: from the gulf just south of Payas towards Meidan-Ekbez
const HATAY = I(C('Turkey'), z.area('070.91', z.feature('hatay')), R(PAYAS, 'Syria and the sea', [37.0, 36.8], [37.0, 35.6], [35.5, 35.6], [35.5, 36.73]));   // the land of today's Hatay south of the border of 1921
const TR = D(C('Turkey'), HATAY);
const ISLT = I(TR, U(ring('the open sea round Imbros, Turkish by the treaty of Lausanne (070.93): the coast cuts the line', [[25.60, 40.08], [25.70, 40.22], [25.95, 40.30], [26.06, 40.22], [26.02, 40.10]]), ring('the open sea round Tenedos, Turkish by the treaty of Lausanne (070.93): the coast cuts the line', [[25.90, 39.76], [25.92, 39.87], [26.08, 39.875], [26.095, 39.80], [26.05, 39.76]])));
const CHAT = E('the lines of Chatalja between the two seas, the edge of Greek Eastern Thrace (050.85): the claim gives the lines and no course', [[28.45, 41.60], [28.42, 41.40], [28.38, 41.20], [28.33, 41.05], [28.30, 40.90]]);
const EUROPE = I(TR, R([CHAT, E('the middle of the Sea of Marmara and the Dardanelles: open water', [[28.30, 40.90], [27.50, 40.75], [26.72, 40.45], [26.43, 40.27], [26.375, 40.16], [26.37, 40.12], [26.18, 40.02]])], 'the Aegean, Greece, Bulgaria and the Black Sea', [25.8, 40.3], [25.8, 42.2], [28.6, 42.2]));
const MARI = E('the Maritsa at Adrianople, the border before Karagach became Turkish (070.87, 070.88)', course('maritsa', [26.33, 41.73], [26.63, 41.36]));
const KARAG = I(D(EUROPE, ISLT), R(MARI, 'Greece', [26.3, 41.3], [26.2, 41.7]));
const ETHR = D(EUROPE, ISLT, KARAG);
const CAUC = E('the Russian frontier of 1914 from the Black Sea to Little Ararat: Artvin, Ardahan, Sarıkamış, Kars and Iğdır Russian, Hopa, Erzurum and Beyazıt Ottoman' + NO14, [[41.44, 41.55], [41.50, 41.38], [41.55, 41.28], [41.60, 41.10], [41.75, 40.95], [41.72, 40.78], [41.84, 40.62], [41.93, 40.45], [42.10, 40.40], [42.22, 40.33], [42.25, 40.22], [42.33, 40.14], [42.42, 40.06], [42.65, 39.97], [42.95, 39.93], [43.35, 39.95], [43.70, 39.83], [44.05, 39.76], [44.30, 39.70], [44.50, 39.60]]);
const KARSR = I(TR, R(CAUC, 'Persia, Armenia and Georgia', [45.2, 39.5], [45.0, 40.4], [44.0, 41.5], [42.8, 41.9], [41.5, 41.8]));
const ARTVIN = I(KARSR, R(E('the edge of the Artvin land towards Ardahan, which was in the Georgian part of the old Russian land: no claim names it. The treaty of Alexandropol (060.26) does not give it, and it came to Turkey by the treaties of 1921, so it is in no zone before August 1921', [[42.65, 41.65], [42.45, 41.30], [42.25, 41.00], [42.05, 40.80], [41.90, 40.35]]), 'the Black Sea', [41.2, 40.5], [41.2, 41.8]));
const ARDAH = D(I(KARSR, R(E('the south edge of the Ardahan land, ceded in December 1920 (060.26), towards Kars, lost in October: inferred from the province of today', [[41.90, 40.70], [42.40, 40.73], [42.75, 40.90], [43.10, 40.87], [43.70, 40.95]]), 'Georgia', [43.8, 41.6], [41.9, 41.8])), ARTVIN);
const SURMA = I(KARSR, R(E('the south and west of Surmalu with Mount Ararat, ceded in December 1920 (060.26), Iğdır lost in October outside it: the cut is inferred', [[43.48, 39.80], [43.55, 39.97], [43.75, 40.02], [43.85, 39.90], [44.15, 39.84], [44.50, 39.88]]), 'Persia', [45.1, 39.8], [44.9, 39.4], [43.5, 39.5]));
const KARSC = D(KARSR, ARTVIN, ARDAH, SURMA);
const CONSE = D(I(TR, R([z.back(CHAT), E('the Bosporus between its two shores: open water', [[28.45, 41.60], [29.20, 41.45], [29.125, 41.22], [29.075, 41.14], [29.06, 41.08], [29.025, 41.035], [28.99, 41.00], [28.85, 40.88]])], 'the Sea of Marmara')), EUROPE);     // the land between Chatalja and the Bosporus
const ANAT = D(TR, EUROPE, ISLT, KARSR, CONSE);

const G_N = E('Smyrna towards Menemen and Magnesia in May 1919 (030.27): both towns outside', [[26.85, 38.65], [27.03, 38.55], [27.20, 38.53]]);
const G_15 = E('the land close round Smyrna after the landing of 15 May 1919 (030.16): the claim gives the town, and the size is a guess', [[27.20, 38.53], [27.32, 38.50], [27.38, 38.38], [27.30, 38.20], [27.05, 38.12], [26.82, 38.18]]);
const SMYR = I(ANAT, R([G_N, G_15], 'the gulf of Smyrna', [26.80, 38.45]));
const G_MAG = E('Magnesia in Greek hands from 25 May 1919 (030.27), Menemen not yet: the edge is inferred', [[27.20, 38.53], [27.32, 38.68], [27.65, 38.72]]);
const G_AYE = E('the east edge of the land from Magnesia to Aydın, taken on 27 May 1919 (030.27): Salihli and Nazilli outside; inferred', [[27.65, 38.72], [27.95, 38.50], [28.10, 38.20], [28.12, 37.88]]);
const G_AYS = E('the south edge of the land round Aydın from May 1919: the Meander, Söke outside; inferred', [[28.12, 37.88], [27.95, 37.74], [27.60, 37.78], [27.20, 37.80], [27.00, 37.82]]);
const SEA_SM = [[26.0, 37.95], [26.0, 38.85]];
const G27 = I(ANAT, R([G_N, G_MAG, G_AYE, G_AYS], 'the Aegean', ...SEA_SM));
const G_PER = E('the land with Ayvalık, Pergamon, taken on 12 June 1919, and Menemen (030.28): Edremit and Soma outside; inferred', [[26.45, 39.42], [26.95, 39.45], [27.30, 39.30], [27.50, 39.05], [27.65, 38.72]]);
const G06 = I(ANAT, R([G_PER, G_AYE, G_AYS], 'the Aegean', [26.0, 37.95], [26.0, 39.35]));
const CHAN = E('the land round Chanak and Erenköy on the Asian shore of the Dardanelles (070.64, 070.106): how far inland it went is a guess', [[26.00, 39.80], [26.45, 39.85], [26.85, 40.05], [27.15, 40.22], [27.30, 40.50]]);
const G_BUN = E('the east edge of the land taken with Bursa on 8 July 1920 (060.106), from the gulf of Gemlik: İznik and İnegöl outside; inferred', [[29.10, 40.50], [29.45, 40.30]]);
const G_BUS = E('from Bursa back to the land round Smyrna, July 1920 (060.106): Balıkesir and Alaşehir Greek, Kütahya and Uşak Turkish; inferred', [[29.45, 40.30], [29.45, 39.95], [29.00, 39.50], [28.65, 39.10], [28.55, 38.70], [28.60, 38.30], [28.12, 37.88]]);
const MARM = [[28.6, 40.55], [27.9, 40.65], [27.3, 40.60]];
const G07 = I(ANAT, R([G_BUN, G_BUS, G_AYS, E('the open sea off Smyrna and Mytilene', [[27.00, 37.82], [26.0, 37.95], [26.0, 39.80]]), CHAN], 'the Sea of Marmara', ...MARM.slice().reverse()));
const G_USH = E('the Greek line from Bursa past Uşak, taken on 29 August 1920 (060.107), and back in place on 4 April 1921 (060.80): İnönü, Kütahya and Afyonkarahisar Turkish; inferred', [[29.45, 40.30], [29.50, 39.95], [29.70, 39.50], [29.78, 38.85], [29.62, 38.42]]);
const G_USS = E('from Uşak back to Aydın: Denizli and Sarayköy outside; inferred', [[29.62, 38.42], [29.00, 38.10], [28.55, 37.95], [28.12, 37.88]]);
const SEA_AE = E('the open sea off Smyrna and Mytilene', [[27.00, 37.82], [26.0, 37.95], [26.0, 39.80]]);
const G08 = I(ANAT, R([G_BUN, G_USH, G_USS, G_AYS, SEA_AE, CHAN], 'the Sea of Marmara', ...MARM.slice().reverse()));
const G21N = E('the north of the line Eskişehir, Kütahya, Afyonkarahisar (070.24), from the gulf of Gemlik: Bilecik and İnönü Greek, İznik and Geyve Turkish; inferred', [[29.10, 40.50], [29.60, 40.38], [30.10, 40.15], [30.55, 39.95], [30.74, 39.80]]);
const G21M = E('the line Eskişehir, Kütahya, Afyonkarahisar (070.24), drawn just east of the towns, which the Greeks held: inferred between them', [[30.74, 39.80], [30.66, 39.40], [30.82, 38.95]]);
const G21S = E('the south end of the line of 070.24, from Afyonkarahisar west to Uşak: Sandıklı and Dinar Turkish; inferred', [[30.82, 38.95], [30.76, 38.62], [30.30, 38.50], [29.62, 38.42]]);
const G219 = I(ANAT, R([G21N, G21M, G21S, G_USS, G_AYS, SEA_AE, CHAN], 'the Sea of Marmara', ...MARM.slice().reverse()));
const SAK1 = E('from Eskişehir along the railway to the Sakarya: the Greek divisions stood west of the river (070.10); inferred', [[30.74, 39.80], [31.20, 39.78], [31.65, 39.70], [31.98, 39.66]]);
const SAKA = river('070.7', 'sakarya', [31.98, 39.66], [32.03, 39.42]);
const SAK2 = E('the south bank of the Gök, where eight Greek divisions stood on 22 August 1921 (070.10), and back round their rear to Afyonkarahisar: Haymana and Polatlı Turkish; the river is on no map read, and its course is an estimate', [[32.03, 39.42], [32.30, 39.36], [32.60, 39.27], [32.75, 39.12], [32.40, 38.92], [31.50, 38.85], [30.82, 38.95]]);
const G218 = U(G219, I(ANAT, R([SAK1, SAKA, SAK2, z.back(G21M)], 'nothing: the lines meet', )));

const IZM = E('the neutral zone on the İzmit peninsula, İzmit at its edge (070.59): the claim names the peninsula and no line', [[30.10, 41.30], [30.05, 41.00], [30.00, 40.85], [29.98, 40.73]]);
const IZMIT = I(ANAT, R(IZM, 'the gulf of İzmit, the Bosporus and the Black Sea', [29.60, 40.73], [29.20, 40.75], [28.80, 40.80], [29.00, 41.05], [29.10, 41.35]));
const BULA = E('the neck of the peninsula of Gallipoli at Bulair, the edge of the neutral zone on the European shore of the Dardanelles: inferred', [[26.65, 40.68], [26.78, 40.60], [26.98, 40.52]]);
const GALLI = I(EUROPE, R(BULA, 'the Dardanelles and the Aegean', [26.72, 40.40], [26.2, 39.95], [26.07, 40.02], [26.07, 40.35]));
const CHANK = I(ANAT, R(CHAN, 'the Dardanelles', [26.85, 40.55], [26.375, 40.16], [26.1, 40.02], [25.98, 39.95]));
const NEUTR = U(CONSE, IZMIT, GALLI, CHANK);
const CONST = I(U(CONSE, IZMIT), z.town('Constantinople under Allied occupation from 16 March 1920 (070.105): the claim gives the city, and the land round it is a guess', [29.00, 41.05], 25));
const STR_E = E('the zone of the Straits on the European shore, a strip from the gulf of Saros by Rodosto to the Black Sea: 050.84 gives the shores and no edge', [[26.60, 40.72], [26.95, 40.78], [27.35, 40.90], [27.60, 41.08], [28.00, 41.15], [28.30, 41.22], [28.45, 41.60]]);
const STR_A = E('the zone of the Straits on the Asian shore, a strip along the Sea of Marmara and the Bosporus: 050.84 gives the shores and no edge', [[30.05, 41.30], [30.03, 40.62], [29.40, 40.58], [28.95, 40.32], [28.40, 40.26], [27.80, 40.24], [27.30, 40.22], [26.85, 40.02], [26.45, 39.82], [26.00, 39.78]]);
const STRAI = I(D(TR, ISLT), R([STR_E, E('the Black Sea off the Bosporus', [[28.45, 41.60], [29.1, 41.5], [30.05, 41.30]]), STR_A], 'the Aegean', [25.95, 40.0], [26.0, 40.45]));

const CIL_N = E('Cilicia as the French held it with Adana (040.93, 050.91): Mersin, Tarsus, Sis and İslahiye inside, the Taurus outside; the edge is inferred', [[34.20, 36.40], [34.40, 37.05], [34.85, 37.55], [35.30, 37.75], [35.80, 37.85], [36.25, 37.70], [36.45, 37.45], [36.55, 37.25], [36.82, 37.10], [36.80, 36.70]]);
const CILIC = I(ANAT, R(CIL_N, 'Syria and the sea', [36.3, 36.2], [35.5, 36.2]));
const MARAS = D(I(ANAT, R(E('Marash with the land round it, French from the autumn of 1919 to February 1920 (040.90, 040.102): inferred', [[36.45, 37.45], [36.60, 37.85], [37.15, 37.85], [37.38, 37.45], [36.95, 37.32], [36.55, 37.25]]), 'Cilicia', [36.48, 37.35])), CILIC);
const AINTA = D(I(ANAT, R(E('Aintab with the land round it to the Euphrates, held by the French in 1919 and from February 1921 (040.113, 040.114): inferred', [[36.70, 37.28], [36.95, 37.32], [37.38, 37.45], [37.80, 37.32], [37.98, 37.05], [38.05, 36.70]]), 'Syria', [36.7, 36.5])), CILIC, MARAS);
const SEV_AW = E('the west edge of the land promised to Armenia at Sèvres (050.88, 060.16): the vilayets of Trebizond and Erzurum, Trebizond and Erzincan inside, Giresun and Sivas outside; no claim gives the line of the president, and it is inferred', [[38.55, 41.30], [38.65, 40.55], [39.00, 40.15], [38.95, 39.60], [39.80, 39.32]]);
const SEV_AS = E('the edge between the land for Armenia and the Kurdish land (050.88, 050.89): Erzurum, Bitlis and Van Armenian, Diyarbakır, Siirt and Hakkâri Kurdish; no claim gives it, and it is inferred', [[39.80, 39.32], [40.60, 39.15], [41.30, 38.75], [42.10, 38.22], [42.70, 38.05], [43.40, 37.98], [44.60, 38.05]]);
const SEV_K = E('the west edge of the Kurdish land of Sèvres (050.89): Harput and Diyarbakır inside, Malatya and Urfa outside; no claim gives it, and it is inferred', [[39.80, 39.32], [39.00, 38.95], [38.70, 38.60], [38.70, 38.20], [39.20, 37.70], [39.80, 37.35], [40.40, 36.80]]);
const SEVARM = I(ANAT, R([SEV_AW, SEV_AS], 'Persia, Armenia, Georgia and the Black Sea', [45.2, 39.5], [44.0, 41.5], [41.5, 42.0]));
const KURD = I(ANAT, R([z.back(SEV_K), SEV_AS], 'Persia, Iraq and Syria', [45.2, 37.0], [42.0, 36.6]));
const ITSPH = I(ANAT, R([z.back(G_AYS), z.back(G_USS), E('the Italian zone of influence of Sèvres in the south-west of Anatolia (050.91): Afyonkarahisar and Kayseri outside, Isparta, Antalya and Konya inside; no claim gives its edge, and it is inferred', [[29.62, 38.42], [30.60, 38.45], [31.60, 38.30], [32.60, 38.10], [33.40, 37.40], [33.95, 36.95], [34.20, 36.40]])], 'the Mediterranean', [34.2, 35.8], [27.5, 35.9], [26.9, 37.0]));

// Syria, Palestine, Mesopotamia
const SYR_E = E('the desert edge of the land of Faisal: Damascus, Homs and Aleppo inside (050.8, 050.79), the Euphrates outside; inferred', [[37.30, 32.30], [37.90, 34.00], [38.40, 35.30], [38.10, 36.95]]);
const SYR_W = E('the west edge of the land of Faisal: Homs, Hama and Aleppo inside, Latakia and the coast French; inferred', [[36.60, 36.95], [36.55, 36.35], [36.35, 35.90], [36.25, 35.20], [36.30, 34.55]]);
const FAISAL = I(C('Syria'), R([SYR_W, E('closes the cut through Lebanon and Palestine: it is no border', [[36.30, 34.55], [35.9, 34.3], [35.3, 33.0], [35.6, 32.4], [37.30, 32.30]]), SYR_E], 'Turkey', [37.3, 37.2]));
const MESOP = U(C('Palestine'), C('Israel'), C('Jordan'), C('Iraq'));
const REV = E('the land of the insurgents on the middle Euphrates in the summer of 1920 (050.53): Karbala, Kifl, Kufa, Najaf, Rumaitha and Samawa inside, Hillah outside; the edge between the towns is inferred', [[43.90, 32.72], [44.12, 32.76], [44.25, 32.55], [44.31, 32.35], [44.52, 32.30], [44.58, 32.02], [44.55, 31.92], [45.00, 31.78], [45.35, 31.62], [45.45, 31.28], [45.25, 31.18], [44.80, 31.40], [44.30, 31.70], [44.05, 32.00], [43.82, 32.40], [43.90, 32.72]]);
const REVOLT = I(C('Iraq'), z.region(REV));
const KIFL = I(REVOLT, ring('Kifl with the land round it, entered by the British on 14 October 1920 (050.58): the size is a guess', [[44.28, 32.40], [44.60, 32.35], [44.60, 32.13], [44.28, 32.14]]));
const KUFA = I(REVOLT, ring('Kufa with the land round it, relieved on 17 October 1920 (050.59): the size is a guess, Najaf outside', [[44.28, 32.14], [44.60, 32.13], [44.66, 31.86], [44.42, 31.92], [44.355, 32.02]]));

// ===============================================================================================================
// The world: the colonies of 1919, Britain, Japan, the other states
const WALV = I(C('Namibia'), R(E('the edge of the British land of Walvis Bay, which came to the Union of South Africa: no claim gives it, and it is drawn as the story of the sea and the colonies has it', [[14.3, -22.86], [14.52, -22.87], [14.75, -22.95], [14.75, -23.15], [14.3, -23.17]]), 'the sea', [14.2, -23.0]));
const ZANZ = I(C('Tanzania'), R(E('the channel between Zanzibar with Pemba, British, and the German coast: no claim gives the line', [[39.35, -4.70], [39.38, -5.40], [39.10, -5.70], [39.05, -6.15], [39.25, -6.60], [39.75, -6.75]]), 'the open sea', [40.3, -6.5], [40.3, -4.70]));
const NEWG = I(C('Papua New Guinea'), R(E('the line between German New Guinea and British Papua and the sea between their islands: 030.5 names New Guinea, and no claim gives the line; the Bismarck Archipelago and Bougainville are German', [[140.7, -5.0], [141.0, -5.0], [144.0, -6.0], [147.0, -8.0], [148.2, -8.0], [151.5, -7.9], [154.5, -8.0], [155.9, -7.2], [156.6, -6.6]]), 'the Pacific', [157.5, -4.0], [153.5, -0.5], [140.7, -0.5]));
const COLON = U(D(C('Tanzania'), ZANZ), D(C('Namibia'), WALV), C('Samoa'), C('Nauru'), NEWG);
const TOGO = U(C('Togo'), I(C('Ghana'), R(E('the frontier of Togoland with the Gold Coast in 1914, west of that of today: Ho, Kpandu and Yendi German; 030.8 names the colony and no line', [[1.22, 6.05], [1.19, 6.12], [0.75, 6.35], [0.42, 6.48], [0.30, 6.68], [0.12, 7.0], [0.0, 7.4], [-0.09, 7.78], [-0.18, 8.2], [-0.32, 8.9], [-0.35, 9.5], [-0.25, 10.0], [-0.08, 10.4], [-0.05, 10.8], [-0.10, 11.2]]), 'French land and the sea', [1.0, 11.3], [1.9, 8.0], [1.7, 5.9])));
const KAMW = I(C('Nigeria'), R(E('the frontier of Cameroon with Nigeria in 1914, west of that of today: 030.8 names the colony and no line', [[14.1, 13.15], [13.75, 12.6], [13.6, 12.2], [13.3, 11.5], [13.2, 10.4], [12.98, 9.75], [12.88, 9.3], [12.75, 8.9], [12.35, 8.5], [11.8, 7.9], [11.1, 7.45], [10.62, 7.0]]), 'Cameroon', [10.9, 6.3], [12.6, 6.5], [15.2, 9.5], [15.0, 13.2]));
const N11 = '; 030.8 names the colony and no line, and the land added in 1911 is drawn as the story of the sea and the colonies has it';
const NEU_S = E('the southern edge of the land added to Cameroon in 1911, from the coast to the Congo' + N11, [[9.4, 0.8], [9.65, 0.68], [11.4, 0.75], [12.8, 1.1], [14.0, 1.4], [15.9, 1.55], [16.1, 0.9], [16.25, 0.2], [16.5, -0.6], [16.8, -1.3]]);
const NEU_M = E('the edge of the land added to Cameroon in 1911 between its two tongues, to the Congo and to the Ubangi' + N11, [[17.05, -1.2], [16.8, -0.2], [16.75, 1.0], [17.2, 2.4], [17.5, 3.2], [18.65, 3.45]]);
const NEU_E = E('the eastern edge of the land added to Cameroon in 1911, from the Ubangi to Lake Chad' + N11, [[18.7, 3.72], [18.0, 4.0], [17.2, 4.6], [16.6, 5.5], [16.2, 6.5], [16.3, 7.6], [16.35, 8.65], [16.6, 8.88], [16.22, 9.53], [15.85, 9.74], [15.14, 10.52], [15.02, 11.18], [15.12, 11.5], [15.05, 12.08]]);
const KAMN = I(U(C('Gabon'), C('Congo'), C('Central African Rep.'), C('Chad')), R([NEU_S, E('closes the cut through the Congo: it is no border', [[16.8, -1.3], [16.95, -1.35], [17.05, -1.2]]), NEU_M, E('closes the cut through the Ubangi: it is no border', [[18.65, 3.45], [18.95, 3.6], [18.7, 3.72]]), NEU_E], 'Cameroon and the Gulf of Guinea', [14.0, 11.0], [12.0, 3.0], [9.4, 2.35], [9.3, 1.2]));
const AFRICA = U(TOGO, C('Cameroon'), KAMW, KAMN);
const TSING = I(C('China'), U(R(E('the edge of the leased land of Kiaochow north of Tsingtao (030.10): the claim names the land and gives no line', [[120.22, 36.20], [120.32, 36.26], [120.45, 36.28], [120.62, 36.28], [120.78, 36.27]]), 'the Yellow Sea and the bay', [120.9, 36.0], [120.3, 35.99], [120.23, 36.08]), R(E('the edge of the leased land of Kiaochow on the south shore of the bay (030.10): the claim names the land and gives no line', [[120.20, 36.10], [120.14, 36.03], [120.10, 35.95], [120.14, 35.84]]), 'the mouth of the bay', [120.36, 35.84], [120.29, 36.04], [120.24, 36.09])));
const SAKH = I(C('Russia'), R(E('the frontier of 50 degrees north on Sakhalin, the south Japanese: no claim gives the line', [[141.0, 50], [142.7, 50], [145.2, 50]]), 'the sea round southern Sakhalin', [145.2, 45.7], [141.0, 45.7]));
const KURI = I(C('Russia'), box(145.2, 43.2, 156.45, 50.86), R(E('the sea between Kamchatka and the northernmost of the Kuriles, which were Japanese: no claim speaks of them', [[155.3, 51.1], [156.3, 50.93], [156.6, 50.82], [157.3, 50.6]]), 'the sea round the Kuriles', [157.5, 49.0], [147.5, 42.8], [145.2, 43.2], [145.2, 44.6], [148.5, 46.5], [152.5, 49.0]));
const JAPAN = U(C('Japan'), C('North Korea'), C('South Korea'), C('Taiwan'), SAKH, KURI, C('N. Mariana Is.'), C('Palau'), C('Micronesia'), C('Marshall Is.'), TSING);
const PAPUA = D(C('Papua New Guinea'), NEWG);
const BRIT = U(C('United Kingdom'), C('Ireland'), C('Isle of Man'), C('Jersey'), C('Guernsey'), C('Gibraltar'), C('Malta'), C('Cyprus'), C('N. Cyprus'), C('Akrotiri'), C('Dhekelia'), C('Cyprus U.N. Buffer Zone'), C('Egypt'), C('South Africa'), WALV, C('Australia'), PAPUA, C('New Zealand'));
const MOROC = D(C('Morocco'), I(C('Morocco'), R(E('the northern edge of the Spanish Sahara at 27 degrees 40: no claim gives it, and it is drawn as the story of the sea and the colonies has it', [[-14.5, 27.667], [-13.17, 27.667], [-8.6815, 27.661]]), 'the desert and the Atlantic', [-8.5, 26.0], [-11.0, 20.6], [-17.6, 20.6], [-17.6, 24.5])));
const FR_OLD = U(D(FRE, ALS), C('Algeria'), C('Tunisia'), MOROC);
const OTHER = U(I(C('Spain'), box(-10, 35.95, 5, 44.5)), I(C('Portugal'), box(-10, 36, -6, 43)), C('Switzerland'), C('Luxembourg'), I(C('Netherlands'), box(3, 50.5, 7.5, 54)), I(C('Norway'), box(4, 57, 32, 71.9)), C('Sweden'), C('Albania'), C('Iran'), C('Georgia'), C('Azerbaijan'), D(C('China'), TSING));

// ===============================================================================================================
// The borders of today on the edge of a zone: a line for each run, given to the zones that have its points
const CLAIMED = { 'Greece|Turkey': '070.87', 'Austria|Italy': '040.29', 'Czechia|Poland': null };
const key = p => `${p[0].toFixed(3)},${p[1].toFixed(3)}`;
const borders = [];
for (const [a, b] of z.borders()) for (const run of z.border(a, b)) if (run.length > 2 && T.length(T.lineString(run)) > 15) borders.push({ a, b, run, keys: run.map(key), line: null });
const lineOf = r => r.line ??= CLAIMED[`${r.a}|${r.b}`] ? z.src(CLAIMED[`${r.a}|${r.b}`], r.run) : E(`the border of today between ${r.a} and ${r.b}, which stands for the border of these years: no claim gives its course`, r.run);
const OLZA = z.src('020.92', (() => { const run = z.border('Czechia', 'Poland').flat(); return run.filter(p => p[0] > 18.33 && p[1] < 49.94); })());
for (const b of borders) if (b.run.length === PEREKOP.points.length && b.run.every(p => PEREKOP.points.some(q => key(p) === key(q)))) b.line = PEREKOP;
borders.push({ a: 'Olza', b: '', run: OLZA.points, keys: OLZA.points.map(key), line: OLZA });
const polys = f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
// a line that lies on a zone's edge already is bound to the zone by a triangle in the Gulf of Guinea, taken away from it
const carry = l => z.region({ ...l, points: [[0, 0], [0.05, 0], [0, 0.05]] });
function tidy(f) {      // slivers that two outlines of one border leave: under 2 hectares, or thinner than some 30 m
  const ok = r => { if (new Set(r.map(key)).size < 4) return false; const a = T.area(T.polygon([r])), per = T.length(T.lineString(r), { units: 'meters' }); return a > 20000 && 2 * a / per > 30; };
  // Hatay, Ruthenia and Burgenland are fetched outlines, and the Bug is a fetched river: they leave wider ones against the
  // borders of the map. No isle lies there
  const FETCHED = [[35.5, 35.7, 36.9, 37.1], [22.0, 47.7, 24.8, 49.2], [15.9, 46.7, 17.3, 48.2], [23.4, 50.3, 24.5, 51.85]];
  const sliver = r => FETCHED.some(([w, s, e, n]) => r.every(([x, y]) => x > w && x < e && y > s && y < n)) && T.area(T.polygon([r])) < 1.2e8;
  const keep = r => ok(r) && !sliver(r);
  const parts = polys(f).filter(p => keep(p[0])).map(p => [p[0], ...p.slice(1).filter(keep)]);
  f.geometry = T.multiPolygon(parts).geometry;
  return f;
}
// The file holds four decimals, and rounding makes a line cross itself where two outlines run close: the book's own
// report of zones then stops. So a zone is rounded here, cleared of points that run out and straight back, and made
// anew from its own land until rounding changes it no more.
const r4 = p => p.map(v => +v.toFixed(4)), same = (a, b) => a[0] === b[0] && a[1] === b[1];
function unspike(ring) {
  let pts = ring.slice(0, -1).map(r4);
  for (let again = true; again && pts.length > 2;) {
    again = false;
    const out = [];
    for (const p of pts) {
      if (out.length && same(out.at(-1), p)) continue;
      if (out.length > 1 && same(out.at(-2), p)) { out.pop(); again = true; continue; }
      out.push(p);
    }
    while (out.length > 1 && same(out[0], out.at(-1))) out.pop();
    if (out.length > 2 && same(out.at(-1), out[1])) { out.shift(); again = true; }
    pts = out;
  }
  return pts.length > 2 ? [...pts, pts[0]] : null;
}
function settle(f) {
  let last = '';
  for (let i = 0; i < 12; i++) {
    const parts = polys(f).map(p => p.map(unspike)).filter(p => p[0]).map(p => p.filter(Boolean));
    f.geometry = T.multiPolygon(parts).geometry;
    const now = JSON.stringify(parts);
    if (now === last) break;
    last = now;
    f.geometry = T.union(T.featureCollection([T.multiPolygon(parts), T.multiPolygon(parts)])).geometry;
  }
  return tidy(f);
}

// Towns and sites, by the places the claims and the plans name
const P = {
  berlin: [13.40, 52.52], metz: [6.18, 49.12], strasbourg: [7.75, 48.58], nancy: [6.18, 48.69], belfort: [6.86, 47.64], poznan: [16.93, 52.41], kattowitz: [19.02, 50.26], danzig: [18.65, 54.35], memel: [21.14, 55.71], flensburg: [9.44, 54.78], aabenraa: [9.42, 55.04], eupen: [6.04, 50.63], malmedy: [6.03, 50.43], brussels: [4.35, 50.85], copenhagen: [12.52, 55.69],
  szubin: [17.74, 53.01], kcynia: [17.49, 52.99], miedzychod: [15.89, 52.60], zbaszyn: [15.92, 52.25], wolsztyn: [16.11, 52.12], leszno: [16.57, 51.84], rawicz: [16.86, 51.61], krotoszyn: [17.44, 51.70], inowroclaw: [18.26, 52.79], czarnkow: [16.56, 52.90], babimost: [15.83, 52.16], kargowa: [15.86, 52.07], chodziez: [16.92, 52.99], bydgoszcz: [18.00, 53.12], gdynia: [18.53, 54.52], tczew: [18.79, 54.09],
  allenstein: [20.48, 53.78], marienwerder: [18.93, 53.73], konigsberg: [20.51, 54.71], oppeln: [17.93, 50.67], krappitz: [17.96, 50.47], annaberg: [18.17, 50.455], gleiwitz: [18.67, 50.29], saarbrucken: [7.00, 49.23], cologne: [6.96, 50.94], koblenz: [7.60, 50.36], mainz: [8.27, 50.00], frankfurt: [8.68, 50.11], trier: [6.64, 49.75], dusseldorf: [6.78, 51.225], duisburg: [6.77, 51.43], ruhrort: [6.73, 51.455], essen: [7.01, 51.45], dortmund: [7.47, 51.51], hamm: [7.82, 51.68], breslau: [17.03, 51.11],
  liepaja: [21.02, 56.51], jelgava: [23.72, 56.65], jurmala: [23.77, 56.97], riga: [24.16, 56.95], rigaWest: [24.05, 56.94], cesis: [25.27, 57.31], limbazi: [24.71, 57.51], straupe: [24.95, 57.345], incukalns: [24.69, 57.10], daugavgriva: [24.03, 57.04], bolderaja: [24.05, 57.03], daugavpils: [26.53, 55.88], rezekne: [27.33, 56.51], valmiera: [25.43, 57.54], ventspils: [21.58, 57.39],
  paris: [2.35, 48.86], algiers: [3.06, 36.72], tunis: [10.17, 36.78], rabat: [-6.82, 34.00], adana: [35.32, 37.00], marash: [36.93, 37.58], aintab: [37.38, 37.06], islahiye: [36.63, 37.03], beirut: [35.51, 33.88], zahle: [35.90, 33.85], damascus: [36.29, 33.51], aleppo: [37.16, 36.20], maysalun: [36.07, 33.59],
  london: [-0.12, 51.5], dublin: [-6.27, 53.34], gibraltar: [-5.35, 36.14], cairo: [31.24, 30.05], capetown: [18.45, -33.95], sydney: [150.9, -33.85], portmoresby: [147.2, -9.42], wellington: [175.0, -41.0], nicosia: [33.30, 35.10], daressalaam: [39.2, -6.85], kigali: [30.06, -1.95], windhoek: [17.08, -22.56], rabaul: [152.1, -4.3], jerusalem: [35.22, 31.78], amman: [35.93, 31.95], baghdad: [44.39, 33.32], basra: [47.80, 30.50], mosul: [43.13, 36.34],
  karbala: [44.02, 32.61], najaf: [44.32, 32.00], kufa: [44.40, 32.03], kifl: [44.36, 32.22], hillah: [44.42, 32.48], samawa: [45.28, 31.31], rumaitha: [45.20, 31.53], tokyo: [139.6, 35.7], seoul: [127.0, 37.55], taipei: [121.5, 25.0], tsingtao: [120.40, 36.10], jinan: [117.0, 36.65], vladivostok: [132.0, 43.2],
  lome: [1.22, 6.2], douala: [9.75, 4.05], xanthi: [24.88, 41.14], dedeagach: [25.88, 40.86], portolagos: [25.12, 41.01], constantinople: [28.92, 41.04], scutari: [29.05, 41.02], chanak: [26.42, 40.14], gallipoli: [26.66, 40.42], erenkoy: [26.33, 40.01], izmit: [29.93, 40.78], adrianople: [26.56, 41.675], karagach: [26.53, 41.655], rodosto: [27.50, 40.99], chatalja: [28.46, 41.14],
  fiume: [14.44, 45.335], rome: [12.5, 41.9], udine: [13.24, 46.06], tripoli: [13.18, 32.85], rhodes: [28.15, 36.3], trento: [11.12, 46.07], bolzano: [11.35, 46.50], brenner: [11.45, 46.95], trieste: [13.79, 45.65], gorizia: [13.62, 45.94], pula: [13.87, 44.88], zara: [15.26, 44.12], sibenik: [15.91, 43.74], cherso: [14.42, 44.96], lussino: [14.46, 44.55], split: [16.46, 43.52], antalya: [30.7, 36.92],
  vienna: [16.37, 48.21], innsbruck: [11.40, 47.27], maribor: [15.64, 46.55], klagenfurt: [14.31, 46.62], volkermarkt: [14.63, 46.66], villach: [13.85, 46.61], graz: [15.44, 47.07], sopron: [16.59, 47.68], eisenstadt: [16.52, 47.845], budapest: [19.05, 47.50], pressburg: [17.11, 48.15], kosice: [21.26, 48.72], presov: [21.24, 49.00], bardejov: [21.28, 49.29], levice: [18.61, 48.22], novezamky: [18.16, 47.99], zvolen: [19.14, 48.58], stiavnica: [18.90, 48.46], miskolc: [20.78, 48.10], debrecen: [21.62, 47.53], szeged: [20.14, 46.26], szolnok: [20.18, 47.18], bekescsaba: [21.09, 46.68], baja: [18.95, 46.18], pecs: [18.23, 46.07], gyor: [17.63, 47.68], veszprem: [17.91, 47.09], szekesfehervar: [18.41, 47.19], magyarovar: [17.27, 47.87], kapuvar: [17.03, 47.59],
  prague: [14.42, 50.08], brno: [16.61, 49.20], gmund: [14.93, 48.78], feldsberg: [16.755, 48.735], frydek: [18.35, 49.68], bohumin: [18.36, 49.90], karvina: [18.52, 49.855], cieszyn: [18.645, 49.75], jablunkov: [18.76, 49.58], skoczow: [18.79, 49.80], bielsko: [19.04, 49.82], uzhhorod: [22.30, 48.62], ruma: [19.82, 45.01],
  bucharest: [26.10, 44.43], chisinau: [28.85, 47.02], cernauti: [25.94, 48.30], cluj: [23.60, 46.77], oradea: [21.94, 47.05], arad: [21.32, 46.18], satumare: [22.88, 47.79], carei: [22.47, 47.69], timisoara: [21.23, 45.75], silistra: [27.26, 44.11], dobrich: [27.83, 43.57], belgrade: [20.46, 44.80], skopje: [21.43, 42.0], pristina: [21.17, 42.67], strumica: [22.64, 41.44], tsaribrod: [22.78, 43.01], bosilegrad: [22.47, 42.50], zagreb: [15.98, 45.81], sarajevo: [18.41, 43.86], ljubljana: [14.51, 46.05], podgorica: [19.26, 42.44], subotica: [19.66, 46.10], murskasobota: [16.16, 46.66],
  sofia: [23.32, 42.70], vidin: [22.87, 43.98], dragoman: [22.93, 42.93], athens: [23.73, 37.98], salonika: [22.97, 40.65], kavala: [24.40, 40.95], lemnos: [25.20, 39.9], mytilene: [26.3, 39.1], chios: [26.05, 38.4], samos: [26.8, 37.75], crete: [24.9, 35.2],
  smyrna: [27.16, 38.42], magnesia: [27.43, 38.61], aydin: [27.84, 37.85], menemen: [27.07, 38.605], pergamon: [27.18, 39.12], ayvalik: [26.71, 39.32], bursa: [29.06, 40.19], usak: [29.41, 38.67], inonu: [30.14, 39.82], eskisehir: [30.52, 39.77], kutahya: [29.98, 39.42], afyon: [30.54, 38.76], polatli: [32.15, 39.58], haymana: [32.50, 39.43], ankara: [32.86, 39.93], mudanya: [28.89, 40.37], erzurum: [41.27, 39.90], trebizond: [39.72, 40.99], van: [43.38, 38.49], bitlis: [42.11, 38.40], sarikamis: [42.59, 40.34], kars: [43.10, 40.60], ardahan: [42.70, 41.11], igdir: [44.04, 39.92], ararat: [44.30, 39.71], yerevan: [44.51, 40.18], alexandropol: [43.85, 40.79], diyarbakir: [40.23, 37.91],
  krakow: [19.94, 50.06], przemysl: [22.77, 49.78], lwow: [24.03, 49.84], warsaw: [21.01, 52.23], ternopil: [25.59, 49.55], berezhany: [24.94, 49.44], chortkiv: [25.80, 49.02], buchach: [25.40, 49.06], kolomyia: [25.04, 48.53], stanyslaviv: [24.71, 48.92], kamianets: [26.58, 48.68], bialystok: [23.16, 53.13], grodno: [23.83, 53.68], brest: [23.72, 52.12], lomza: [22.07, 53.18], lida: [25.30, 53.89], navahrudak: [25.83, 53.60], baranovichi: [26.01, 53.13], pinsk: [26.10, 52.12], minsk: [27.56, 53.90], barysaw: [28.50, 54.23], vilna: [25.28, 54.69], suwalki: [22.93, 54.10], druskininkai: [23.98, 54.02], modlin: [20.68, 52.43], radzymin: [21.18, 52.42], deblin: [21.80, 51.55], lublin: [22.57, 51.25], plock: [19.70, 52.55], wloclawek: [19.07, 52.65], przasnysz: [20.88, 53.05], radzyn: [22.62, 51.76], siedlce: [22.29, 52.17], kovel: [24.71, 51.21], kiev: [30.52, 50.45], zhytomyr: [28.67, 50.25], novohrad: [27.62, 50.59], proskuriv: [26.99, 49.42], odessa: [30.70, 46.47],
  falkenberg: [17.62, 50.64], zulz: [17.66, 50.39], lubawa: [19.75, 53.50], kastav: [14.35, 45.374], komarno: [18.12, 47.77], kistelek: [19.98, 46.47], kiskunmajsa: [19.74, 46.49], kalocsa: [18.98, 46.53], bauska: [24.19, 56.41], lutsk: [25.33, 50.75], payas: [36.21, 36.76], dortyol: [36.22, 36.84], erzin: [36.20, 36.95], iskenderun: [36.17, 36.585], artvin: [41.82, 41.18],
  simferopol: [34.10, 44.95], sevastopol: [33.52, 44.61],
  petrograd: [30.32, 59.94], moscow: [37.62, 55.75], tartu: [26.72, 58.38], narva: [28.13, 59.38], valga: [26.04, 57.78], voru: [27.00, 57.84], tallinn: [24.75, 59.42], kuressaare: [22.5, 58.27], kaunas: [23.90, 54.90], giedraiciai: [25.26, 55.08], sirvintos: [24.95, 55.045], helsinki: [24.95, 60.2], viborg: [28.75, 60.72], mariehamn: [19.95, 60.12],
  madrid: [-3.7, 40.42], lisbon: [-9.13, 38.75], bern: [7.45, 46.95], luxembourg: [6.13, 49.61], amsterdam: [4.9, 52.37], oslo: [10.75, 59.95], stockholm: [18.05, 59.33], tirana: [19.82, 41.33], tehran: [51.4, 35.7], tiflis: [44.8, 41.72], baku: [49.8, 40.4], beijing: [116.4, 39.9],
};
const pick = (id, s) => Object.fromEntries((s ? s.trim().split(/\s+/) : []).map(n => { if (!P[n]) throw new Error(`${id}: no place ${n}`); return [n, P[n]]; }));
const FAM = ['landeswehr', 'france-occupied', 'britain-mandates', 'iraq-rebels', 'allies-occupied', 'italy-occupied', 'romania-occupied', 'greece-occupied', 'poland-occupied', 'central-lithuania', 'other-states'];
const NAMES = {
  germany: 'Germany', landeswehr: 'Land held by the Landeswehr and the Germans in Latvia', france: 'France', 'france-occupied': 'Land held by the French', britain: 'Britain and its Dominions', 'britain-mandates': 'Mandates of Britain and its Dominions', 'iraq-rebels': 'Land of the Iraqi revolt', japan: 'Japan', 'allies-occupied': 'Land held by the Allies', undecided: 'Land under the League, the Allies or a vote', italy: 'Italy', 'italy-occupied': 'Land held by the Italians', austria: 'Austria', hungary: 'Hungary', czechoslovakia: 'Czechoslovakia', romania: 'Romania', 'romania-occupied': 'Land held by the Romanian army', serbia: 'Serbia', yugoslavia: 'Kingdom of Serbs, Croats and Slovenes', bulgaria: 'Bulgaria', greece: 'Greece', 'greece-occupied': 'Land held by the Greek army', turkey: 'Turkey', armenia: 'Armenia', kurdistan: 'Kurdish land of the Treaty of Sèvres', syria: 'Arab kingdom of Syria', poland: 'Poland', 'poland-occupied': 'Land held by the Polish army', 'central-lithuania': 'Republic of Central Lithuania', ukraine: 'Ukraine', soviet: 'Soviet Russia', estonia: 'Estonia', latvia: 'Latvia', lithuania: 'Lithuania', finland: 'Finland', denmark: 'Denmark', belgium: 'Belgium', 'other-states': 'Other states',
};
const done = new Map();
function zone(id, shape, inside, outside, name) {
  const family = FAM.find(f => id.startsWith(f + '-')) ?? id.split('-')[0];
  const land = settle(tidy(D(shape, ...[])));
  const pts = new Set(polys(land).flat(2).map(key));
  const mine = borders.filter(b => { let run = 0; for (const k of b.keys) { run = pts.has(k) ? run + 1 : 0; if (run >= 3) return true; } return false; });
  const bound = mine.length ? D(land, ...mine.map(b => carry(lineOf(b)))) : land;
  z.zone(id, { family, name: name ?? NAMES[family] }, bound, { inside: pick(id, inside), outside: pick(id, outside) });
  done.set(id, land);
}

// ===============================================================================================================
// The zones
zone('germany-1918-10', DE_1914, 'berlin metz strasbourg poznan kattowitz danzig memel flensburg aabenraa eupen konigsberg', 'nancy belfort warsaw cieszyn bielsko copenhagen');
zone('germany-1918-11', DE_1918, 'berlin poznan kattowitz danzig memel aabenraa eupen saarbrucken', 'metz strasbourg warsaw');
zone('germany-1919-01', D(DE_1918, POSEN), 'berlin danzig kattowitz babimost kargowa leszno rawicz bydgoszcz chodziez', 'poznan inowroclaw szubin kcynia czarnkow miedzychod zbaszyn wolsztyn krotoszyn');
zone('germany-1919-06', DE_1919, 'berlin breslau konigsberg cologne falkenberg zulz', 'poznan danzig memel kattowitz oppeln allenstein marienwerder flensburg aabenraa eupen malmedy saarbrucken gdynia leszno lubawa');
zone('germany-1920-07', DE_1920, 'berlin flensburg allenstein marienwerder konigsberg falkenberg', 'oppeln kattowitz saarbrucken danzig memel aabenraa annaberg lubawa');
zone('germany-1921-10', U(DE_1920, US_GER), 'berlin oppeln krappitz annaberg gleiwitz dortmund falkenberg', 'kattowitz saarbrucken danzig memel lubawa');

zone('landeswehr-1919-04', COURL, 'liepaja jelgava ventspils bauska', 'jurmala riga');
zone('landeswehr-1919-05', LANDR, 'liepaja jelgava riga jurmala incukalns bauska', 'cesis');
zone('landeswehr-1919-06', LANDC, 'liepaja jelgava riga cesis', 'limbazi valmiera');
zone('landeswehr-1919-06-23', D(LANDR, LIEPR), 'jelgava riga incukalns', 'liepaja cesis straupe');
zone('landeswehr-1919-07', LANDW, 'jelgava ventspils', 'liepaja riga rigaWest');
zone('landeswehr-1919-10', U(LANDW, D(RIGL, MOUTH)), 'jelgava rigaWest', 'liepaja riga daugavgriva bolderaja');
zone('landeswehr-1919-11', LANDW, 'jelgava', 'liepaja riga rigaWest daugavgriva bolderaja');

zone('france-1918-10', FR_OLD, 'paris nancy belfort algiers tunis rabat', 'metz strasbourg');
zone('france-1918-11', U(FR_OLD, ALS), 'paris metz strasbourg algiers tunis rabat', 'saarbrucken');
const LEB = C('Lebanon'), SYRF = U(C('Syria'), LEB, HATAY);
zone('france-occupied-1919-11', U(CILIC, MARAS, AINTA, LEB), 'marash aintab islahiye adana beirut zahle', 'damascus aleppo');
zone('france-occupied-1920-02', U(CILIC, LEB), 'adana islahiye beirut zahle', 'marash aintab damascus aleppo');
zone('france-occupied-1920-07', U(CILIC, SYRF), 'adana damascus aleppo beirut iskenderun payas', 'marash aintab');
zone('france-occupied-1921-02', U(CILIC, AINTA, SYRF), 'adana aintab damascus aleppo beirut', 'marash');
zone('france-occupied-1921-10', SYRF, 'damascus aleppo beirut iskenderun', 'adana aintab marash islahiye payas dortyol erzin');
zone('britain-1918', BRIT, 'london dublin gibraltar nicosia cairo capetown sydney portmoresby wellington', 'rabaul windhoek paris');
zone('britain-mandates-1919-05', U(COLON, C('Rwanda'), C('Burundi')), 'daressalaam kigali windhoek rabaul', 'portmoresby capetown');
zone('britain-mandates-1920-04', U(COLON, MESOP), 'daressalaam windhoek rabaul jerusalem amman baghdad basra mosul', 'kigali damascus');
zone('iraq-rebels-1920-07', REVOLT, 'karbala najaf kufa kifl samawa rumaitha', 'hillah baghdad');
zone('iraq-rebels-1920-10', D(REVOLT, KIFL), 'karbala najaf kufa samawa rumaitha', 'hillah kifl');
zone('iraq-rebels-1920-10-17', D(REVOLT, KIFL, KUFA), 'karbala najaf samawa rumaitha', 'hillah kifl kufa');
zone('japan-1919-05', JAPAN, 'tokyo seoul taipei tsingtao', 'jinan vladivostok');

zone('allies-occupied-1918-12', RHLAND, 'cologne koblenz mainz trier saarbrucken', 'dusseldorf duisburg essen metz');
const RHS = D(RHLAND, SAAR), T21 = D(TOWNS21, SAAR), RUH = D(RUHR, SAAR);
zone('allies-occupied-1919-11', U(RHS, WTHR), 'cologne koblenz mainz trier dedeagach portolagos', 'dusseldorf constantinople kavala saarbrucken');
zone('allies-occupied-1920-03', U(RHS, WTHR, CONST), 'cologne dedeagach constantinople scutari', 'dusseldorf adrianople');
zone('allies-occupied-1920-08', U(RHS, STRAI), 'cologne constantinople chanak gallipoli scutari', 'dusseldorf dedeagach adrianople bursa');
zone('allies-occupied-1921-03', U(T21, STRAI), 'cologne dusseldorf duisburg ruhrort constantinople chanak gallipoli', 'essen bursa');
zone('allies-occupied-1921-05', U(T21, NEUTR), 'cologne dusseldorf duisburg ruhrort constantinople chanak erenkoy gallipoli izmit chatalja', 'essen dortmund adrianople bursa rodosto');
zone('allies-occupied-1923-01', U(RUH, NEUTR), 'dusseldorf essen dortmund constantinople chanak izmit', 'hamm adrianople');
zone('allies-occupied-1923-07', RUH, 'cologne dusseldorf duisburg ruhrort essen dortmund', 'hamm constantinople');

const LEAGUE = U(SAAR, DANZIG);
zone('undecided-1919-05', AFRICA, 'lome douala', 'windhoek');
zone('undecided-1919-06', U(LEAGUE, MEMEL, SCHL_N, SCHL_S, UPSIL, ALLEN, MARIEN, AFRICA), 'saarbrucken danzig memel flensburg aabenraa oppeln kattowitz allenstein marienwerder lome douala', 'poznan gdynia tczew konigsberg falkenberg zulz lubawa');
zone('undecided-1919-09', U(LEAGUE, MEMEL, SCHL_N, SCHL_S, UPSIL, ALLEN, MARIEN, KLAG), 'saarbrucken danzig memel flensburg aabenraa kattowitz allenstein marienwerder klagenfurt volkermarkt', 'villach maribor falkenberg lubawa');
zone('undecided-1920-07', U(LEAGUE, MEMEL, UPSIL, KLAG), 'saarbrucken danzig memel kattowitz oppeln klagenfurt volkermarkt', 'allenstein flensburg falkenberg');
zone('undecided-1920-11', U(LEAGUE, MEMEL, UPSIL, FIUME), 'saarbrucken danzig memel kattowitz annaberg fiume', 'klagenfurt trieste falkenberg kastav');
zone('undecided-1921-10', U(LEAGUE, MEMEL, FIUME), 'saarbrucken danzig memel fiume', 'kattowitz oppeln kastav');
zone('undecided-1923-02', U(LEAGUE, FIUME), 'saarbrucken danzig fiume', 'memel kastav');

zone('italy-1918-10', IT_OLD, 'rome udine tripoli rhodes', 'trento trieste gorizia');
zone('italy-1919-09', IT_1919, 'rome trento bolzano trieste tripoli rhodes', 'gorizia pula innsbruck');
zone('italy-1920-11', U(IT_1919, LIT, ZARA, ISLES), 'rome trento trieste gorizia pula zara cherso lussino', 'fiume sibenik split kastav');
const ADRI = U(LIT, FIUME, DALM);
zone('italy-occupied-1918-11', U(ADRI, TYROL, TRIEST), 'trento bolzano trieste gorizia pula fiume zara sibenik', 'innsbruck udine split');
zone('italy-occupied-1919-09', ADRI, 'gorizia pula fiume zara sibenik', 'trieste trento split');
zone('italy-occupied-1920-08', U(ADRI, ITSPH), 'gorizia pula fiume zara antalya', 'trieste smyrna afyon adana');
zone('italy-occupied-1920-09', ADRI, 'gorizia pula fiume zara sibenik', 'trieste antalya');

const AT_1918 = U(AT_NARROW, STYR, TARV), AT_1919 = D(AT_NARROW, KLAG);
const HU_ALL = U(C('Hungary'), AT_BURG, PREK, BARJ, VOJV, TRANS, RUTH);
zone('austria-hungary-1918-10', U(AT_1918, GMUND, FELDS, HU_ALL, GAL, CIE_PL, CIE_CZ, BUKO, TYROL, TRIEST), 'vienna budapest krakow lwow cernauti cluj innsbruck trento trieste timisoara', 'prague pressburg zagreb sarajevo warsaw bucharest', 'Austria-Hungary');
zone('austria-1918-11', U(AT_1918, GMUND, FELDS), 'vienna innsbruck maribor klagenfurt graz', 'trento sopron eisenstadt ljubljana prague', 'German Austria');
zone('austria-1919-09', AT_1919, 'vienna innsbruck graz villach', 'maribor klagenfurt volkermarkt sopron eisenstadt trento');
zone('austria-1920-06', U(AT_1919, AT_BURG, SOPRON), 'vienna eisenstadt sopron graz', 'klagenfurt maribor');
zone('austria-1920-11', U(C('Austria'), SOPRON), 'vienna klagenfurt volkermarkt sopron eisenstadt', 'maribor');
zone('austria-1921-12', C('Austria'), 'vienna klagenfurt eisenstadt', 'sopron maribor');

const HU18 = U(HUN, AT_BURG, PREK);
zone('hungary-1918-11', HU_ALL, 'budapest cluj timisoara debrecen sopron pecs uzhhorod', 'pressburg kosice zagreb vienna cernauti');
zone('hungary-1918-12', HU18, 'budapest debrecen szeged miskolc sopron', 'cluj oradea arad satumare baja pecs kosice timisoara');
zone('hungary-1919-03', U(HU18, CRIS), 'budapest satumare carei oradea arad debrecen szeged', 'cluj timisoara baja pecs');
const HU05 = D(HU18, EASTB);
zone('hungary-1919-05', D(HU05, MISK), 'budapest szolnok sopron szeged', 'debrecen bekescsaba miskolc');
zone('hungary-1919-05-21', HU05, 'budapest miskolc szolnok sopron', 'debrecen kosice levice');
zone('hungary-1919-06', U(HU05, SK_HU), 'budapest miskolc kosice presov bardejov levice novezamky', 'zvolen stiavnica pressburg debrecen komarno');
zone('hungary-1919-07', HU05, 'budapest miskolc szolnok', 'debrecen kosice levice');
zone('hungary-1919-08', D(HU18, RO_AUG), 'magyarovar kapuvar sopron szeged kistelek kiskunmajsa kalocsa', 'gyor veszprem szekesfehervar budapest pecs');
zone('hungary-1919-11', HU05, 'budapest sopron gyor', 'debrecen bekescsaba');
zone('hungary-1920-03', HU18, 'budapest debrecen szeged sopron', 'baja pecs oradea');
zone('hungary-1920-06', D(C('Hungary'), SOPRON), 'budapest debrecen szeged baja pecs', 'sopron eisenstadt oradea');
zone('hungary-1921-12', C('Hungary'), 'budapest sopron baja pecs', 'eisenstadt');

zone('czechoslovakia-1918-10', CZ_1918, 'prague brno pressburg kosice frydek', 'cieszyn karvina bohumin miskolc');
zone('czechoslovakia-1919-01', U(CZ_1918, CIE_CZ, CIE_W), 'prague bohumin karvina cieszyn jablunkov', 'skoczow bielsko');
zone('czechoslovakia-1919-02', CZ_FEB, 'prague bohumin karvina kosice', 'cieszyn jablunkov');
zone('czechoslovakia-1919-05', U(CZ_FEB, MISK), 'prague miskolc karvina', 'budapest jablunkov');
zone('czechoslovakia-1919-05-21', CZ_FEB, 'kosice levice presov', 'miskolc');
zone('czechoslovakia-1919-06', D(CZ_FEB, SK_HU), 'prague pressburg zvolen stiavnica komarno', 'kosice presov bardejov levice novezamky');
const CZ_7 = U(CZ_FEB, HLUC);
zone('czechoslovakia-1919-07', CZ_7, 'prague pressburg levice kosice presov karvina', 'jablunkov gmund feldsberg');
const CZ_9 = U(CZ_7, GMUND, FELDS);
zone('czechoslovakia-1919-09', CZ_9, 'prague feldsberg karvina', 'jablunkov uzhhorod');
zone('czechoslovakia-1920-06', U(CZ_9, RUTH), 'prague uzhhorod', 'jablunkov cieszyn');
zone('czechoslovakia-1920-07', U(CZ_9, RUTH, JABL), 'prague uzhhorod karvina bohumin jablunkov', 'cieszyn');

zone('romania-1918-10', RO_1918, 'bucharest chisinau', 'cluj cernauti silistra dobrich');
zone('romania-1918-12', RO_1919, 'bucharest cluj oradea arad satumare cernauti', 'timisoara silistra debrecen');
zone('romania-1919-03', D(RO_1919, CRIS), 'bucharest cluj cernauti', 'satumare carei oradea arad timisoara');
zone('romania-1919-05', RO_1919, 'cluj satumare carei oradea arad cernauti', 'debrecen timisoara dobrich');
zone('romania-1919-11', U(RO_1919, SDOB), 'silistra dobrich cluj', 'timisoara');
zone('romania-1920-06', U(RO_1919, SDOB, BANAT), 'timisoara oradea arad satumare dobrich', 'debrecen');
zone('romania-occupied-1919-05', EASTB, 'debrecen bekescsaba', 'szeged szolnok miskolc oradea');
zone('romania-occupied-1919-06', POKU, 'kolomyia', 'stanyslaviv cernauti chortkiv');
zone('romania-occupied-1919-08', RO_AUG, 'gyor veszprem szekesfehervar budapest szolnok miskolc debrecen', 'magyarovar kapuvar pecs sopron szeged kistelek kiskunmajsa kalocsa');
zone('romania-occupied-1919-11', EASTB, 'debrecen bekescsaba', 'budapest szolnok');
zone('serbia-1918-10', SRB, 'belgrade pristina skopje', 'strumica tsaribrod bosilegrad subotica ruma');
zone('yugoslavia-1918-10', SHS, 'zagreb sarajevo ljubljana split ruma', 'maribor belgrade gorizia pula', 'State of Slovenes, Croats and Serbs');
zone('yugoslavia-1918-12', YU_1918, 'belgrade zagreb sarajevo ljubljana podgorica skopje timisoara subotica baja pecs split', 'maribor zara sibenik fiume strumica szeged');
zone('yugoslavia-1919-09', YU_1919, 'maribor belgrade timisoara', 'klagenfurt strumica murskasobota');
zone('yugoslavia-1919-11', YU_NEUI, 'strumica tsaribrod bosilegrad maribor', 'dragoman vidin');
zone('yugoslavia-1920-06', YU_TRIA, 'subotica zagreb murskasobota', 'timisoara baja pecs pula fiume');
zone('yugoslavia-1920-11', YU_RAPA, 'sibenik split maribor kastav', 'zara cherso lussino fiume');

zone('bulgaria-1918-10', U(C('Bulgaria'), WTHR, BG_LOST), 'sofia dedeagach portolagos strumica tsaribrod bosilegrad dobrich silistra', 'kavala adrianople');
zone('bulgaria-1919-11', BG_1919, 'sofia dragoman vidin', 'dedeagach strumica tsaribrod bosilegrad dobrich');
zone('greece-1918-10', GR_1913, 'athens salonika kavala lemnos mytilene chios samos crete', 'dedeagach xanthi rhodes');
zone('greece-1920-08', U(GR_1913, WTHR, ETHR, KARAG), 'athens dedeagach adrianople rodosto', 'constantinople chatalja smyrna');
zone('greece-1922-10', U(GR_1913, WTHR), 'athens dedeagach lemnos', 'adrianople karagach rhodes');
zone('greece-occupied-1919-05', SMYR, 'smyrna', 'magnesia menemen aydin');
zone('greece-occupied-1919-05-27', G27, 'smyrna magnesia aydin', 'menemen pergamon');
zone('greece-occupied-1919-06', G06, 'smyrna magnesia aydin menemen pergamon ayvalik', 'bursa usak');
zone('greece-occupied-1920-07', G07, 'smyrna bursa pergamon aydin', 'usak chanak kutahya');
zone('greece-occupied-1920-08', G08, 'smyrna bursa usak ayvalik aydin magnesia', 'inonu eskisehir afyon kutahya');
zone('greece-occupied-1921-08', G218, 'smyrna bursa usak kutahya eskisehir afyon', 'polatli haymana ankara');
zone('greece-occupied-1921-09', G219, 'eskisehir kutahya afyon bursa mudanya', 'polatli ankara');

const OTT = 'The Ottoman Empire', TRW = U(ANAT, ETHR, CONSE), TRC = U(ANAT, CONSE);
zone('turkey-1918-10', TRW, 'smyrna adana constantinople adrianople erzurum marash aintab payas', 'kars damascus karagach mosul iskenderun', OTT);
zone('turkey-1919-05', D(TRW, SMYR), 'magnesia aydin constantinople', 'smyrna', OTT);
zone('turkey-1919-05-27', D(TRW, G27), 'menemen pergamon', 'smyrna magnesia aydin', OTT);
zone('turkey-1919-06', D(TRW, G06), 'bursa usak adana', 'smyrna magnesia aydin menemen pergamon ayvalik', OTT);
zone('turkey-1919-11', D(TRW, G06, CILIC, MARAS, AINTA), 'bursa ankara constantinople', 'adana marash aintab islahiye smyrna', OTT);
zone('turkey-1920-02', D(TRW, G06, CILIC), 'marash aintab bursa constantinople', 'adana smyrna', OTT);
zone('turkey-1920-07', D(TRW, G07, CILIC), 'usak constantinople adrianople', 'bursa smyrna adana', OTT);
zone('turkey-1920-08', U(D(TRC, G06, STRAI, SEVARM, KURD), CONST), 'constantinople ankara aintab bursa adana antalya', 'smyrna chanak erzurum trebizond van bitlis diyarbakir adrianople', OTT);
const EASTP = [G08, CILIC];
zone('turkey-1920-09', D(TRC, ...EASTP), 'constantinople marash aintab eskisehir afyon ankara erzurum', 'smyrna bursa usak adana sarikamis kars');
const TR10 = U(D(TRC, ...EASTP), KARSC);
zone('turkey-1920-10', TR10, 'sarikamis kars igdir', 'ardahan alexandropol');
const TR12 = U(D(TRC, ...EASTP), D(KARSR, ARTVIN));
zone('turkey-1920-12', TR12, 'ardahan igdir ararat kars aintab', 'yerevan alexandropol artvin');
zone('turkey-1921-02', D(TR12, AINTA), 'inonu eskisehir kutahya afyon ankara marash', 'aintab bursa usak artvin');
const TRF = U(TRC, KARSR);
zone('turkey-1921-08', D(TRF, G218, CILIC, AINTA), 'polatli haymana ankara kars marash constantinople artvin', 'kutahya eskisehir afyon adana aintab');
zone('turkey-1921-09', D(TRF, G219, CILIC, AINTA), 'ankara polatli', 'eskisehir kutahya afyon adana aintab');
zone('turkey-1921-10', D(TRF, G219), 'adana aintab ankara payas dortyol erzin', 'eskisehir smyrna aleppo iskenderun');
const TR22 = D(U(ANAT, KARSR), NEUTR);
zone('turkey-1922-09', TR22, 'smyrna bursa eskisehir afyon payas dortyol erzin', 'constantinople chanak izmit adrianople iskenderun');
zone('turkey-1922-11', U(TR22, D(ETHR, GALLI)), 'adrianople rodosto smyrna payas dortyol erzin', 'constantinople chanak gallipoli chatalja iskenderun');
zone('turkey-1923-07', TR, 'smyrna constantinople adrianople karagach kars chanak izmit payas dortyol erzin', 'mosul dedeagach aleppo iskenderun');
const ARMS = U(C('Armenia'), D(KARSR, ARTVIN));
zone('armenia-1920-08', U(ARMS, SEVARM), 'yerevan alexandropol kars sarikamis ardahan igdir erzurum trebizond van bitlis', 'diyarbakir');
zone('armenia-1920-09', ARMS, 'yerevan alexandropol kars sarikamis ardahan igdir', 'erzurum artvin');
zone('armenia-1920-10', D(ARMS, KARSC), 'yerevan alexandropol ardahan', 'kars sarikamis igdir');
zone('kurdistan-1920-08', KURD, 'diyarbakir', 'van bitlis mosul');
zone('syria-1920-03', FAISAL, 'damascus aleppo maysalun', 'beirut zahle');

// Poland. The lands of the treaty and of the duchy, then the front in the east
const CIE1 = U(CIE_PL, CIE_CZ), CIE2 = D(CIE_PL, CIE_W), CIE3 = U(CIE_PL, JABL);
const CONG = I(MIDP, W_CONG);
zone('poland-1918-11', WGAL, 'krakow', 'przemysl lwow bielsko warsaw');
zone('poland-1918-11-05', U(WGAL, CIE1), 'krakow bielsko cieszyn karvina bohumin', 'frydek przemysl');
const PL11 = U(WGAL, PRZEM, CONG);
zone('poland-1918-11-11', U(PL11, CIE1), 'krakow przemysl warsaw bielsko cieszyn karvina bohumin', 'lwow poznan bialystok');
const PL22 = U(PL11, LWOW);
zone('poland-1918-11-22', U(PL22, CIE1), 'lwow przemysl warsaw', 'poznan ternopil');
const PL01 = U(PL22, POSEN);
zone('poland-1919-01', U(PL01, CIE1), 'poznan inowroclaw szubin kcynia czarnkow miedzychod zbaszyn wolsztyn krotoszyn karvina', 'leszno rawicz babimost kargowa');
zone('poland-1919-01-27', U(PL01, CIE2), 'skoczow bielsko poznan', 'cieszyn karvina jablunkov');
const PLF = U(PL01, I(MID, W_FEB19), CIE3);
zone('poland-1919-02', PLF, 'cieszyn jablunkov bialystok brest pinsk kovel lutsk', 'karvina bohumin lida navahrudak grodno');
const PLA = U(PL01, I(MID, W_APR), CIE3), PLA0 = D(PLA, VILN, GROD);
zone('poland-1919-04', PLA0, 'lida navahrudak baranovichi pinsk kovel lutsk', 'vilna minsk grodno');
zone('poland-1919-04-21', PLA, 'vilna lida lwow grodno kovel lutsk', 'minsk ternopil');
const GAL6 = D(GAL, POKU, CORNER);
zone('poland-1919-06', U(PLA, GAL6), 'ternopil berezhany buchach lwow stanyslaviv vilna kovel lutsk', 'chortkiv kolomyia');
const GAL62 = D(GAL, POKU, UA_JUN);
zone('poland-1919-06-20', U(PLA, GAL62), 'lwow vilna stanyslaviv', 'berezhany ternopil chortkiv kolomyia');
const PLV = U(I(MID, W_APR), CIE3, CORR);
zone('poland-1919-06-28', U(PLV, GAL62), 'poznan gdynia leszno bydgoszcz lubawa', 'danzig berezhany kolomyia');
zone('poland-1919-07', U(PLV, GAL), 'ternopil chortkiv kolomyia kovel lutsk lubawa', 'minsk');
const VOLW = I(UAR, W_RIGA);
zone('poland-1919-09', U(I(MIDP, W_BER), VOLW, CIE3, CORR, GAL), 'minsk barysaw vilna kovel lutsk', 'kaunas daugavpils novohrad');
zone('poland-1920-01', U(I(MIDP, W_BER), I(UAR, W_A20), CIE3, CORR, GAL), 'minsk barysaw novohrad proskuriv kovel', 'daugavpils zhytomyr kiev');
const EASTC = U(CORR, MID);
const PL12 = U(I(EASTC, W_12), GALP, CIE_PL);
zone('poland-1920-08', PL12, 'warsaw modlin radzymin deblin lublin lwow plock wloclawek cieszyn bielsko skoczow', 'bialystok brest grodno vilna minsk siedlce przasnysz jablunkov');
zone('poland-1920-08-17', U(I(EASTC, W_17), GALP, CIE_PL), 'warsaw lublin radzyn', 'siedlce bialystok brest');
zone('poland-1920-08-20', U(CORR, I(MID, W_20), GALP, CIE_PL), 'plock wloclawek siedlce warsaw lwow lubawa', 'lomza bialystok grodno');
zone('poland-1920-08-26', U(CORR, I(MID, W_SHCH), GALP, CIE_PL), 'lomza bialystok brest lwow kovel lutsk', 'grodno lida pinsk suwalki vilna');
const PLR = U(CORR, D(I(MID, W_RIGA), VILN), GAL, CIE_PL, SUWA);
zone('poland-1920-09', PLR, 'grodno druskininkai lida baranovichi pinsk suwalki kovel ternopil lubawa', 'vilna minsk');
zone('poland-1921-03', PLR, 'grodno lida pinsk kovel ternopil cieszyn', 'minsk vilna kattowitz jablunkov');
zone('poland-1921-10', U(PLR, US_POL), 'kattowitz', 'oppeln annaberg gleiwitz vilna');
zone('poland-1922-03', U(PLR, US_POL, VILN), 'vilna kattowitz', 'kaunas minsk');
zone('poland-occupied-1920-05', KIEV, 'kiev zhytomyr', 'novohrad odessa');
zone('poland-occupied-1921-05', INSURG, 'kattowitz', 'annaberg oppeln krappitz', 'Land held by the Polish insurgents');
zone('central-lithuania-1920-10', VILN, 'vilna', 'giedraiciai sirvintos lida kaunas');

zone('ukraine-1918-11', U(EGAL, PRZEM, LWOW, STRIP), 'przemysl lwow ternopil kamianets', 'krakow cernauti');
zone('ukraine-1918-11-11', U(EGAL, LWOW, STRIP), 'lwow ternopil', 'przemysl');
zone('ukraine-1918-11-22', U(UA_NOV, STRIP), 'ternopil stanyslaviv kolomyia', 'lwow przemysl');
zone('ukraine-1919-06', U(CORNER, STRIP), 'chortkiv kamianets', 'ternopil buchach');
zone('ukraine-1919-06-20', U(UA_JUN, STRIP), 'chortkiv buchach ternopil berezhany', 'lwow kolomyia stanyslaviv');
zone('ukraine-1919-07', STRIP, 'kamianets', 'chortkiv');

// Soviet Russia
const LVS = D(LAT, COURL);
zone('soviet-1918-10', RUS, 'petrograd moscow', 'minsk vilna tartu riga kiev konigsberg viborg');
const SE = w => D(MIDP, w);
const SV2 = w => D(U(RUS, LVS, SE(w)), GROD);
zone('soviet-1919-01', U(SV2(W_SHCH), EST_S), 'riga valga voru vilna lida navahrudak baranovichi minsk pinsk', 'tartu narva jelgava kaunas grodno bauska');
zone('soviet-1919-02', SV2(W_FEB19), 'riga vilna lida minsk', 'valga voru grodno pinsk bauska');
zone('soviet-1919-04', U(RUS, LVS, SE(W_APR), VILN), 'vilna riga minsk', 'lida navahrudak baranovichi bauska');
zone('soviet-1919-04-21', U(RUS, LVS, SE(W_APR)), 'riga minsk', 'vilna bauska');
zone('soviet-1919-05-22', U(RUS, D(LVS, LANDR), SE(W_APR)), 'cesis valmiera daugavpils rezekne minsk', 'riga jurmala incukalns jelgava bauska vilna');
zone('soviet-1919-05', U(RUS, LATG, SE(W_APR)), 'daugavpils rezekne minsk', 'riga cesis');
zone('soviet-1919-09', U(RUS, LATG, SE(W_BER)), 'daugavpils rezekne', 'minsk barysaw');
const UKE = U(D(UAR, W_A20), TRANSD);
zone('soviet-1920-01', D(U(RUS, D(LATG, DAUP), SE(W_BER), UKE), CRIMEA), 'rezekne kiev zhytomyr odessa', 'daugavpils minsk barysaw novohrad simferopol sevastopol');
const SV3 = U(RUS, SE(W_BER), UKE);
zone('soviet-1920-03', D(SV3, CRIMEA), 'kiev zhytomyr odessa', 'rezekne minsk novohrad simferopol sevastopol');
zone('soviet-1920-05', D(SV3, KIEV, CRIMEA), 'odessa moscow', 'kiev zhytomyr simferopol sevastopol');
zone('soviet-1920-08', D(U(RUS, TRANSD, D(EASTC, W_12), GALE), CRIMEA), 'minsk vilna grodno bialystok brest przasnysz ternopil kiev', 'warsaw lwow lublin kaunas simferopol sevastopol');
zone('soviet-1920-08-17', D(U(RUS, TRANSD, D(EASTC, W_17), GALE), CRIMEA), 'siedlce brest bialystok przasnysz', 'radzyn lublin simferopol sevastopol');
zone('soviet-1920-08-20', D(U(RUS, TRANSD, D(MID, W_20), GALE), CRIMEA), 'vilna lomza bialystok', 'siedlce plock simferopol sevastopol');
zone('soviet-1920-08-26', D(U(RUS, TRANSD, D(MID, W_SHCH, VILN, DRUS), GALE), CRIMEA), 'grodno lida minsk pinsk', 'vilna bialystok brest druskininkai kovel lutsk simferopol sevastopol');
const SVR = U(RUS, TRANSD, D(MID, W_RIGA));
zone('soviet-1920-09', D(SVR, CRIMEA), 'minsk kiev', 'grodno lida baranovichi pinsk vilna simferopol sevastopol');
zone('soviet-1920-12', U(SVR, C('Armenia')), 'yerevan alexandropol minsk simferopol sevastopol', 'kars ardahan igdir');
zone('soviet-1921-03', U(SVR, C('Armenia')), 'minsk kiev yerevan simferopol sevastopol', 'kars vilna', 'Soviet Russia and the Soviet republics');

zone('estonia-1919-01', D(EST, EST_S), 'tartu narva tallinn kuressaare', 'valga voru');
zone('estonia-1919-02', EST, 'valga voru tartu narva kuressaare', 'riga');
const NL6 = D(NLAT, LANDC), LV7 = U(NLAT, RIGL);
zone('latvia-1919-06', NL6, 'limbazi valmiera', 'cesis riga rezekne');
zone('latvia-1919-06-23', D(NLAT, LANDR), 'cesis straupe limbazi', 'riga incukalns');
zone('latvia-1919-07', LV7, 'cesis riga rigaWest daugavgriva bolderaja', 'jelgava liepaja rezekne');
zone('latvia-1919-10', U(NLAT, MOUTH), 'cesis riga daugavgriva bolderaja', 'rigaWest jelgava');
zone('latvia-1919-11', LV7, 'cesis riga rigaWest daugavgriva bolderaja', 'jelgava liepaja');
zone('latvia-1920-01', U(D(LAT, LATG), DAUP), 'riga liepaja jelgava cesis daugavpils', 'rezekne');
zone('latvia-1920-03', LAT, 'riga daugavpils rezekne', 'valga');
const LT1 = U(LTC, SUWA);
zone('lithuania-1919-01', LT1, 'kaunas suwalki giedraiciai', 'vilna memel');
zone('lithuania-1920-08', U(LT1, VILN, DRUS), 'vilna druskininkai suwalki kaunas', 'lida memel');
zone('lithuania-1920-09', U(LTC, VILN), 'vilna kaunas', 'druskininkai suwalki');
zone('lithuania-1920-10', LTC, 'kaunas giedraiciai sirvintos', 'vilna memel');
zone('lithuania-1923-02', U(LTC, MEMEL), 'kaunas memel', 'vilna konigsberg');
zone('finland-1918', U(C('Finland'), C('Åland'), FI_E), 'helsinki viborg mariehamn', 'petrograd');
zone('denmark-1918', D(DK, SCHL_N), 'copenhagen', 'aabenraa');
zone('denmark-1920-07', DK, 'copenhagen aabenraa', 'flensburg');
zone('belgium-1918', D(C('Belgium'), EUP), 'brussels', 'eupen malmedy');
zone('belgium-1919-06', C('Belgium'), 'brussels eupen malmedy', 'cologne');
zone('other-states-1918', OTHER, 'madrid lisbon bern luxembourg amsterdam oslo stockholm tirana tehran tiflis baku beijing jinan', 'tsingtao paris yerevan');

z.write();
