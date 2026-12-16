// The zones of ww1-west-1918: the German Empire in its own borders, and the ground in France, Belgium and
// Luxembourg that the German army held, one zone a stage of the front from January to 11 November 1918. Run from the
// repo root:
//   node content/ww1-west-1918/.plans/zones.mjs
// It writes content/ww1-west-1918/shared/zones/<id>.geojson and the manifest content/ww1-west-1918/.plan/ground.yaml.
//
// How the zones are made. Each german-held stage is the land east of one line of the front, drawn from the sea by
// Nieuport (or, from late October, from the coast and the Dutch border farther east) down to the Swiss border,
// closed through Germany and the North Sea, cut to Belgium, Luxembourg and France of today, and with the German
// Empire taken out of it. So every stage holds Luxembourg (080.41), and no stage overlaps germany-1918, which the
// german-held family would cut on every page the two share. The front is made of sectors that meet at fixed
// points, and a stage takes the version of each sector that its date needs, so a line that does not move between
// two stages is one line, given to both.
//
// Every stage but 1918-08-06 is a reconstruction (map-design.yaml): the sources give the front by towns, rivers
// and depths, never as a line. A line is sourced where a claim gives it: the Aisne and the Vesle from Soissons to
// Reims (040.45), the Marne at Château-Thierry (030.38), the villages of the line of 18 July (040.40), the line from
// Sommerance to Grandpré (070.20), the Meuse crossed in November (080.22), the line from Curlu to Arras (020.17)
// and the Noyon-Roye road (020.20). Natural Earth lacks the Selle, the Avre, the Ancre, the Lys, the Yser, the
// Sambre, the Ourcq, the Matz and the canals, and no OpenStreetMap server gave them, so those lines are estimates
// through the towns on their banks. The Vesle and the French Meuse came from OpenStreetMap.
//
// germany-1918 is Germany of today with the departments of Moselle, Bas-Rhin and Haut-Rhin, which are the lands
// annexed in 1871 (080.41 names Alsace-Lorraine). It keeps the map design's land: Eupen-Malmedy, North Schleswig and
// the land beyond the Oder, German in 1918 and no source's, are left as they are today, and the strip of Alsace by
// Thann that the French held is left in the empire, as the design's "own borders" says.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('ww1-west-1918');
const end = l => l.points.at(-1);

// ---------------------------------------------------------------------------------------------------------------
// The German Empire
const MOSELLE = z.area('080.41', z.feature('moselle'));
const BAS_RHIN = z.area('080.41', z.feature('bas-rhin'));
const HAUT_RHIN = z.area('080.41', z.feature('haut-rhin'));
const GERMANY = z.union(z.country('Germany'), MOSELLE, BAS_RHIN, HAUT_RHIN);
z.zone('germany-1918', { family: 'germany', name: 'German Empire' }, GERMANY, {
  inside: { berlin: [13.40, 52.52], cologne: [6.96, 50.94], metz: [6.18, 49.12], strasbourg: [7.75, 48.58], mulhouse: [7.34, 47.75], kiel: [10.13, 54.32] },
  outside: { luxembourg: [6.13, 49.61], nancy: [6.18, 48.69], belfort: [6.86, 47.64], verdun: [5.38, 49.16], spa: [5.86, 50.49] },
});

// ---------------------------------------------------------------------------------------------------------------
// Fixed points where the sectors of the front meet
const P_SEA = [2.70, 51.20];      // the sea off Nieuport, where the front came down to the coast
const P_GIV = [2.78, 50.53];      // Givenchy by the La Bassée canal, British all year until October
const P_ARR = [2.88, 50.33];      // north of the Scarpe by Gavrelle, east of Arras
const J_W = [3.05, 49.47];        // south of Noyon by the Oise, where the Michael salient met the Aisne front
const P_AIL = [3.45, 49.50];      // the Ailette below the Chemin des Dames
const Q_GOU = [3.13, 50.05];      // Gouzeaucourt, on the Hindenburg Line south of the Canal du Nord
const P_SQS = [3.38, 49.66];      // La Fère on the Oise, the south end of the St Quentin Canal front
const RW = [3.9801, 49.2638];     // the Vesle at Reims, west of the city
const P_REIMS = [4.12, 49.24];    // east of Reims, which stayed French
const P_MEU = [5.33, 49.25];      // the Meuse by Samogneux, north of Verdun
const P_PAM = [6.05, 48.93];      // north of Pont-à-Mousson, which stayed French
const P_SWISS = [7.18, 47.44];    // the Swiss border by Pfetterhouse

// The close of every stage: through Germany, which is taken out of it, and over the North Sea, which the coast cuts
const CLOSE = z.est('a line through the German Empire and over the North Sea: Germany is taken out of the stage and the coast cuts it, so it only closes the stage', [P_SWISS, [8.6, 47.5], [8.6, 51.9], [3.5, 51.9]]);
const SEA1 = z.est('the North Sea off the Belgian coast: the coast cuts it', [end(CLOSE), [2.6, 51.6], P_SEA]);

// ---------------------------------------------------------------------------------------------------------------
// The south of the front, from Reims to Switzerland
// Champagne and the Argonne to the Meuse
const CM0 = z.est('the front of the end of 1917 in Champagne and the Argonne, which no source of the story draws (map-design: "through Champagne to Verdun"): Reims French, the Argonne crossed by Vienne-le-Château, Somme-Py and Montfaucon German (060.14, 060.15)', [P_REIMS, [4.25, 49.18], [4.40, 49.20], [4.57, 49.21], [4.75, 49.20], [4.90, 49.20], [5.02, 49.21], [5.15, 49.21], [5.25, 49.24], P_MEU]);
const CHAMP27 = z.est('the French gain of 26-28 September in Champagne, about 15 km deep round Somme-Py (060.15): Somme-Py French, the line drawn from the depth alone', [P_REIMS, [4.25, 49.18], [4.40, 49.21], [4.50, 49.28], [4.58, 49.32], [4.75, 49.31], [4.87, 49.28]]);
const ARG27 = z.est('the American gain of 26-28 September between the Argonne and the Meuse, 3 to 8 km (060.15), with Montfaucon taken (060.61): the line drawn from the depth and the hill alone', [end(CHAMP27), [4.97, 49.27], [5.06, 49.29], [5.13, 49.31], [5.19, 49.34]]);
const MEU_T = z.est('down the Meuse from Brieulles to the old line by Samogneux, the east bank German: no source draws the river here, so it is drawn through the towns on its banks', [[5.19, 49.34], [5.25, 49.31], [5.29, 49.29], P_MEU]);
const CHAMP11 = z.est('Champagne in October as after the French attack of September: no source of the story gives a later line here', [P_REIMS, [4.25, 49.18], [4.40, 49.21], [4.50, 49.28], [4.58, 49.32], [4.75, 49.32], [4.87, 49.335]]);
const ARG11 = z.src('070.20', [end(CHAMP11), [4.95, 49.335], [5.04, 49.33]]);    // from the southern edge of Grandpré to Sommerance
const ARG11E = z.est('from Sommerance to the Meuse at Brieulles, between Romagne and Cunel, still fought for on 11 October: no source gives the line', [end(ARG11), [5.12, 49.335], [5.19, 49.34]]);

// East of the Meuse, Verdun, the salient of Saint-Mihiel
const E0 = z.est('the front of the end of 1917 east of the Meuse and round the salient of Saint-Mihiel (map-design: "to Verdun, with the salient of Saint-Mihiel"): Verdun French, Saint-Mihiel German until 12 September (050.46); no source of the story draws it', [P_MEU, [5.42, 49.26], [5.48, 49.22], [5.55, 49.13], [5.60, 49.06], [5.57, 48.95], [5.50, 48.90], [5.60, 48.86], [5.80, 48.87], [5.95, 48.91], P_PAM]);
const E1 = z.est('the front after the salient of Saint-Mihiel was cleared in two days (050.46, map-design): across the foot of the old salient from the heights of the Meuse to the Moselle; no source of the story draws it', [P_MEU, [5.42, 49.26], [5.48, 49.22], [5.55, 49.13], [5.60, 49.09], [5.75, 49.04], [5.85, 48.98], [5.96, 48.96], P_PAM]);

// Lorraine and Alsace, which no stage changes
const LORRAINE = z.est('the Lorraine front to the Swiss border, which no source of the story draws (map-design: "along the Lorraine front to Alsace"): Pont-à-Mousson, Lunéville and Saint-Dié French; it runs into the German Empire in the Vosges, and the empire is taken out of the stage', [P_PAM, [6.23, 48.88], [6.42, 48.73], [6.62, 48.62], [6.90, 48.50], [6.98, 48.40], [7.05, 48.30], [7.10, 48.17], [7.17, 48.08], [7.20, 47.85], [7.16, 47.73], [7.15, 47.58], P_SWISS]);

// ---------------------------------------------------------------------------------------------------------------
// The Aisne, from the Michael salient to Reims
const AIL0 = z.est('the front of the end of 1917 below the Chemin des Dames, from the Oise by Noyon to the Ailette: the German edge of the Michael salient by the Oise, Chauny German; no source gives the line', [J_W, [3.15, 49.52], [3.30, 49.53], P_AIL]);
const CDD = z.est('the front of the end of 1917 from the Ailette by Cerny to Reims: the Hindenburg Line ran from Cerny (060.5), the front north of the Chemin des Dames as the map design gives it, Brimont German, Reims French; no source gives the line', [P_AIL, [3.67, 49.47], [3.80, 49.45], [3.92, 49.40], [4.00, 49.32], [4.08, 49.28], P_REIMS]);
// The salient of the Aisne, 27 May to 17 July
const BW = z.est('the west face of the salient of the Aisne, from the Oise to the Marne: Soissons German (030.24), the line before Belleau Wood drawn from the towns alone, as the map design says; no source gives it', [J_W, [3.12, 49.42], [3.18, 49.38], [3.22, 49.33], [3.20, 49.25], [3.14, 49.18], [3.20, 49.11], [3.27, 49.085], [3.32, 49.055], [3.395, 49.045]]);
const BW19 = z.src('040.40', [[3.12, 49.42], [3.24, 49.37], [3.29, 49.36], [3.23, 49.33], [3.26, 49.31], [3.28, 49.29]]);   // to Vauxbuin, Missy-aux-Bois, Chaudun and Vierzy by noon on 18 July
const BW19a = z.est('the west face of the salient north of the Aisne, which the attack of 18 July did not move: no source gives the line', [J_W, [3.12, 49.42]]);
const BW19b = z.est('south of Vierzy along the Ourcq to Château-Thierry, the French Sixth Army attacking south of the Ourcq (040.35): no source gives the line', [end(BW19), [3.27, 49.22], [3.30, 49.15], [3.36, 49.08], [3.395, 49.045]]);
const MARNE = z.src('030.38', z.feature('marne'), [3.395, 49.045], [3.54, 49.07]);   // the Marne reached and held at Château-Thierry
const MARNE_E = z.src('030.30', z.feature('marne'), end(MARNE), [3.75, 49.08]);       // the Germans on the Marne
const DORMANS = z.est('the bridgehead of 15 July on either side of Dormans, about 4 miles deep and 9 wide (040.31): drawn from its size alone', [end(MARNE), [3.55, 49.01], [3.64, 49.00], [3.74, 49.02], end(MARNE_E)]);
const BE = z.est('the east face of the salient of the Aisne, from the Marne to Reims, which stayed French (030.24): no source gives the line', [end(MARNE_E), [3.85, 49.12], [3.92, 49.19], RW]);
const RN = z.est('round the north of Reims, which stayed French all year, to the old front east of it: no source gives the line', [RW, [4.00, 49.30], [4.07, 49.29], P_REIMS]);
// The Aisne and the Vesle, from 6 August
const AISNE6 = z.src('040.45', z.feature('aisne'), [3.12, 49.42], [3.47, 49.40]);   // "a line running along the Aisne and Vesle Rivers"
const VESLE6 = z.src('040.45', z.feature('vesle'), end(AISNE6), RW);               // "along the Vesle River from Soissons to Reims"
// The Hindenburg Line south of La Fère, from September
const LF = z.est('from La Fère to Cerny on the Chemin des Dames, the south end of the Hindenburg Line (060.5): no source gives the line', [P_SQS, [3.38, 49.58], [3.47, 49.50], [3.67, 49.45]]);
const CV = z.est('from Cerny down to the Vesle, on which the front stood to Reims on 6 August (040.45) and which no source of the story moves before October: no source gives the line', [end(LF), [3.78, 49.38], [3.82, 49.29]]);
const VESLE9 = z.src('040.45', z.feature('vesle'), end(CV), RW);

// ---------------------------------------------------------------------------------------------------------------
// Flanders, from the sea to Givenchy
const F0 = z.est('the front of the end of 1917 in Flanders, which no source of the story draws: the Belgians behind the Yser, the British on the ridge of Passchendaele (030.18) and at Messines, Armentières British (030.10); Diksmuide, Houthulst Forest and Lille German', [P_SEA, [2.75, 51.13], [2.84, 51.04], [2.87, 50.96], [2.93, 50.95], [3.03, 50.91], [3.02, 50.85], [2.97, 50.80], [2.95, 50.76], [2.94, 50.69], [2.88, 50.62], [2.81, 50.56], P_GIV]);
const F_NORTH = z.est('the front of the end of 1917 from the sea to Passchendaele and down to Hollebeke, which the first days on the Lys did not move: no source of the story draws it', [P_SEA, [2.75, 51.13], [2.84, 51.04], [2.87, 50.96], [2.93, 50.95], [3.03, 50.91], [3.02, 50.85], [2.97, 50.80]]);
const F1 = z.est('the bulge of 9-11 April on the Lys: Armentières and Messines taken (030.10), Estaires reached (030.9), about 15 km of front broken and up to 8 km deep (030.9); Givenchy held; no source gives the line', [end(F_NORTH), [2.88, 50.79], [2.86, 50.76], [2.85, 50.72], [2.80, 50.70], [2.72, 50.67], [2.69, 50.62], [2.70, 50.57], P_GIV]);
const F2N = z.est('the line of Plumer\'s withdrawal from Passchendaele to Ypres and the Yser Canal (030.18), the Belgians conforming and Merckem Belgian (030.16): Ypres British; no file draws the canal', [P_SEA, [2.75, 51.13], [2.84, 51.04], [2.88, 50.95], [2.87, 50.90], [2.92, 50.86], [2.92, 50.82], [2.86, 50.81]]);
const F2S = z.est('the Lys bulge at its end, 29 April: the Kemmelberg and the Scherpenberg taken (030.20, 030.21), Bailleul and Merville taken, Nieppe Forest and Hinges Ridge held, Hazebrouck not taken (030.16, 030.17); no source gives the line', [end(F2N), [2.77, 50.80], [2.74, 50.78], [2.69, 50.745], [2.65, 50.71], [2.61, 50.66], [2.60, 50.62], [2.64, 50.575], [2.72, 50.54], P_GIV]);
const F3N = z.est('the front after the attack of 28 September in Flanders: the ground of Passchendaele won back, Zonnebeke, Poelcappelle and Houthulst Forest taken, all the high ground round Ypres in Allied hands, up to about 10 km gained (060.30); no source gives the line', [P_SEA, [2.75, 51.13], [2.88, 51.04], [2.99, 51.01], [3.02, 50.93], [3.07, 50.89], [3.08, 50.81], [3.00, 50.77], [2.95, 50.75], [2.86, 50.73], [2.78, 50.745], [2.69, 50.745]]);
const F3S = z.est('the Lys bulge south of Bailleul as the map design keeps it, "Flanders as in May", which no source of the story moves before the end of September', [[2.69, 50.745], [2.65, 50.71], [2.61, 50.66], [2.60, 50.62], [2.64, 50.575], [2.72, 50.54], P_GIV]);

// Artois, from Givenchy to the Scarpe
const ART = z.est('the front of the end of 1917 in Artois: La Bassée and Lens German, Vimy Ridge British (020.24), east of Arras to the Scarpe; no source gives the line', [P_GIV, [2.80, 50.50], [2.80, 50.46], [2.81, 50.42], [2.85, 50.38], [2.90, 50.35], P_ARR]);

// ---------------------------------------------------------------------------------------------------------------
// Picardy, from the Scarpe to the Oise: the ground of Michael, of Amiens and of the Hindenburg Line
const P0 = z.est('the British front before 21 March: the Third Army from Arras to the Flesquières salient, the Fifth Army on to Barisis (010.21, 020.5); Monchy-le-Preux and Flesquières British, St Quentin and La Fère German (020.1); no source gives the line', [P_ARR, [2.93, 50.28], [2.92, 50.20], [3.00, 50.15], [3.08, 50.17], [3.14, 50.16], [3.18, 50.12], [3.15, 50.07], Q_GOU, [3.13, 50.00], [3.18, 49.93], [3.24, 49.85], [3.30, 49.75], [3.33, 49.67], [3.33, 49.60], [3.37, 49.57], [3.38, 49.53], P_AIL]);
const P23 = z.est('the front on 23 March: the old front line lost (020.14), the Flesquières salient given up, the Somme crossed and the Crozat canal crossed at Jussy and many points (020.15); Péronne British, Ham and Jussy German; no source gives the line', [P_ARR, [2.90, 50.25], [2.88, 50.16], [2.98, 50.10], [3.03, 50.03], [3.00, 49.97], [2.97, 49.93], [3.00, 49.85], [3.02, 49.73], [3.17, 49.72], [3.24, 49.69], [3.29, 49.64], [3.33, 49.59], [3.37, 49.56], [3.38, 49.53], P_AIL]);
const P25N = z.est('the Third Army back on the Ancre on 25 March (020.20), Bapaume German (020.17): from Arras by Boyelles to Miraumont and down the Ancre to the Somme, Albert British; no file draws the Ancre', [P_ARR, [2.86, 50.27], [2.82, 50.20], [2.73, 50.09], [2.69, 50.03], [2.68, 49.99], [2.71, 49.94]]);
const P25S = z.est('south of the Somme on 25 March: the line of the Somme lost (020.17), Nesle taken, the Canal du Nord crossed (020.20); no source gives the line to the Noyon-Roye road', [end(P25N), [2.75, 49.86], [2.80, 49.81], [2.84, 49.76], [2.80, 49.71]]);
const ROAD = z.src('020.20', [end(P25S), [2.90, 49.65], [3.00, 49.585]]);   // facing the French along the Noyon-Roye road
const P25E = z.est('from Noyon on the Oise to the Aisne front: no source gives the line', [end(ROAD), [3.05, 49.53], J_W]);
const P27 = z.est('the front of 27 March: Albert given up in the night of 26/27 March and Montdidier lost (020.23), the fight round Rosières, Mars at Arras gaining little (020.24); no source gives the line', [P_ARR, [2.84, 50.27], [2.80, 50.20], [2.64, 50.12], [2.62, 50.00], [2.585, 49.925], [2.73, 49.82], [2.63, 49.75], [2.52, 49.68], [2.53, 49.62], [2.65, 49.57], [2.85, 49.55], [3.00, 49.55], J_W]);
// The salient after Michael, in four pieces, so that the stages of Hamel, Amiens and the Matz change only their own
const PN = z.est('the north of the salient Michael won, from Arras to the Somme: Arras not taken (020.31), Albert German; no source gives the line', [P_ARR, [2.84, 50.27], [2.80, 50.20], [2.64, 50.12], [2.60, 50.01], [2.585, 49.925]]);
const PH = z.est('before Villers-Bretonneux, which held on 4 April (020.27): ground lost round Hangard Wood on 30 March (020.26) and Le Hamel on 4 April, where the 14th Division fell back (020.27); no source gives the line', [[2.585, 49.925], [2.565, 49.90], [2.54, 49.88], [2.52, 49.84], [2.50, 49.82]]);
const PH4 = z.est('the line after Hamel was taken on 4 July (040.1), east of the village on the high ground (040.14), Corbie in view of the old German trenches (040.15): no source gives the new line', [[2.585, 49.925], [2.61, 49.90], [2.58, 49.87], [2.54, 49.85], [2.50, 49.82]]);
const PA = z.est('down the Avre to Montdidier, the line held on the Avre (020.27): no file draws the Avre, so it is drawn through Castel and Moreuil, on its French bank', [[2.50, 49.82], [2.47, 49.79], [2.48, 49.75], [2.51, 49.70], [2.55, 49.655]]);
const PE = z.est('from Montdidier back to Noyon, the south face of the salient Michael won (map-design): no source gives the line', [[2.55, 49.655], [2.62, 49.60], [2.75, 49.56], [2.88, 49.56], [3.00, 49.55], J_W]);
const PM = z.est('the gain on the Matz, about six to nine miles on a front of 23 miles between Montdidier and Noyon, halted on 11 June (030.44, 030.46): the line drawn from the width and depth alone', [[2.55, 49.655], [2.60, 49.57], [2.67, 49.49], [2.76, 49.46], [2.86, 49.46], [2.93, 49.49], J_W]);
// Amiens
const AM8 = z.est('the front at the end of 8 August: III Corps short of the Chipilly spur north of the Somme, up to eight miles and about 11 km on average south of it, the French First Army on its first objectives with Moreuil (050.11, 050.14, 050.15); no source gives the line', [[2.62, 49.93], [2.64, 49.91], [2.68, 49.88], [2.69, 49.84], [2.66, 49.80], [2.62, 49.78], [2.54, 49.74], [2.53, 49.70], [2.55, 49.655]]);
const AM8N = z.est('north of the Somme on 8 August, III Corps on its first objectives (050.15): a little east of the old line; no source gives it', [P_ARR, [2.84, 50.27], [2.80, 50.20], [2.64, 50.12], [2.61, 50.01], [2.62, 49.93]]);
const AM12 = z.est('the new German line before Péronne and Noyon by 12 August (050.23), Montdidier (050.21) and the Chipilly spur (050.20) taken: Bray and Roye German; no source gives the line', [P_ARR, [2.84, 50.27], [2.80, 50.20], [2.64, 50.12], [2.61, 50.01], [2.70, 49.93], [2.74, 49.88], [2.77, 49.82], [2.76, 49.72], [2.80, 49.63], [2.88, 49.57], [3.00, 49.55], J_W]);
const AUG29 = z.est('the front of 29 August: Albert (050.27), Monchy-le-Preux and Wancourt (050.28) and Bapaume (050.29) taken, Péronne still German behind the Somme; no source gives the line', [P_ARR, [2.93, 50.28], [2.93, 50.24], [2.93, 50.19], [2.90, 50.10], [2.90, 50.00], [2.88, 49.95], [2.92, 49.90], [2.98, 49.80], [3.00, 49.70], [2.95, 49.60], J_W]);
const SEP3 = z.est('the front of early September: the Drocourt-Quéant line broken by Dury (050.36), the Somme crossed and Mont Saint-Quentin and Péronne taken (050.30, 050.32); no source gives the line', [P_ARR, [3.04, 50.28], [3.02, 50.20], [3.03, 50.17], [3.00, 50.10], [2.97, 49.98], [2.98, 49.93], [2.98, 49.85], [3.07, 49.75], [3.05, 49.62], J_W]);
// The Hindenburg Line
const HL = z.est('the Hindenburg Line north of Gouzeaucourt after the retreat of September (050.38, 060.4): behind the Sensée and the Canal du Nord, Bourlon Wood German; no file draws the canal', [P_ARR, [3.05, 50.27], [3.10, 50.28], [3.08, 50.21], [3.06, 50.15], [3.09, 50.11], Q_GOU]);
const HLS = z.est('the Hindenburg Line from Gouzeaucourt by the St Quentin Canal to La Fère (060.5): Bellicourt and St Quentin German; no file draws the canal', [Q_GOU, [3.16, 50.01], [3.21, 49.97], [3.22, 49.85], [3.30, 49.73], P_SQS]);
const CN27 = z.est('the Canal du Nord crossed and Bourlon Wood taken (060.24), nearly 8 km gained on the first day: no source gives the line', [P_ARR, [3.05, 50.27], [3.12, 50.27], [3.17, 50.21], [3.17, 50.16], [3.16, 50.10], Q_GOU]);
const OCT5 = z.est('the front before Cambrai and the breach of the Hindenburg Line through its whole depth by Bellicourt (070.14), the Beaurevoir line broken, Beaurevoir and Montbrehain taken (060.56, 060.57): no source gives the line', [[3.17, 50.16], [3.21, 50.15], [3.25, 50.08], [3.38, 50.02], [3.37, 49.95], [3.33, 49.88], [3.33, 49.80], P_SQS]);
const CN5 = z.est('the Canal du Nord crossed and Bourlon Wood taken (060.24), up to the front before Cambrai: no source gives the line', [P_ARR, [3.05, 50.27], [3.12, 50.27], [3.17, 50.21], [3.17, 50.16]]);
const OCT11 = z.est('the front of 11 October: Cambrai taken (070.29), the Germans in a new position just east of the Selle by Le Cateau (070.31); no file draws the Selle, so it is drawn through Solesmes and Le Cateau', [P_ARR, [3.05, 50.27], [3.15, 50.28], [3.32, 50.23], [3.50, 50.18], [3.53, 50.12], [3.54, 50.10], [3.53, 50.03], [3.45, 49.95], [3.40, 49.80], P_SQS]);

// The north in late October: the whole front from the sea to La Fère
const SEA2 = z.est('the North Sea off the coast east of Ostend: the coast cuts it', [end(CLOSE), [3.10, 51.40]]);
const OCT25N = z.est('the fall back in Flanders and Artois towards the lateral railway from Metz to Bruges (070.38, 080.6), drawn short of the railway and from it alone, as the map design says, so that Lille and Courtrai fall behind the Allies and Bruges and the line itself stay German: no source names these towns', [end(SEA2), [3.15, 51.17], [3.33, 51.00], [3.30, 50.83], [3.35, 50.62], [3.42, 50.45]]);
const OCT25S = z.est('the front of late October: the Selle crossed and Le Cateau taken (070.34), Denain taken and Valenciennes outflanked on the north (070.35, 070.36), about five miles gained towards the Sambre-Oise canal (070.35); no source gives the line', [end(OCT25N), [3.48, 50.33], [3.55, 50.25], [3.60, 50.12], [3.62, 50.05], [3.58, 49.95], [3.45, 49.82], P_SQS]);
const NOV6N = z.est('the front of early November in the north: Valenciennes and Mont Houy taken (080.24), the forest of Mormal entered and Le Quesnoy taken (080.29), Landrecies on the Sambre canal taken (080.49), Guise entered by the French (080.30); no source gives the line', [end(OCT25N), [3.58, 50.42], [3.72, 50.30], [3.82, 50.20], [3.75, 50.12], [3.72, 50.02], [3.70, 49.88]]);
const NOV6M = z.est('from Guise to the Meuse at Sedan, a front no source of the story draws: the French crossed the Aisne after Buzancy fell (080.21) and reached Sedan (080.23); drawn straight between the two', [end(NOV6N), [3.95, 49.80], [4.40, 49.72], [4.94, 49.70]]);
const MEUSE6 = z.src('080.22', z.feature('meuse'), end(NOV6M), [5.18, 49.38]);   // the Meuse, crossed by the 5th Division on 4 November
const NOV6E = z.est('east of the Meuse from Dun to the old line, the 5th Division on the high ground beyond the river (080.22): no source gives the line', [end(MEUSE6), [5.25, 49.38], [5.31, 49.30], P_MEU]);
const SEA3 = z.est('the Scheldt estuary and the Dutch land north of Ghent: the cut to Belgium takes them off', [end(CLOSE), [3.80, 51.30]]);
const NOV11N = z.est('the front at eleven on 11 November in Belgium: most of Belgium east of Mons German, the Canadians in Mons and about 8 km past it (080.43); no source gives the line north of Mons', [end(SEA3), [3.80, 51.05], [3.88, 50.77], [3.78, 50.63], [4.03, 50.50], [4.05, 50.35], [4.20, 50.10], [4.60, 49.85], [4.72, 49.78]]);
const NOV11M = z.est('the Meuse from Mézières to Sedan, the land east of it German at eleven on 11 November (map-design, after 080.6): no source gives the line', [end(NOV11N), [4.85, 49.73], [4.97, 49.71]]);
const NOV11E = z.est('south of Sedan, seven American divisions across the Meuse (080.44), the 90th Division over at Stenay (080.22): the line drawn a few km east of the river; no source gives it', [end(NOV11M), [5.05, 49.62], [5.19, 49.50], [5.30, 49.42], [5.38, 49.32], P_MEU]);

// ---------------------------------------------------------------------------------------------------------------
// The stages
const FRONT_LANDS = z.union(z.country('Belgium'), z.country('Luxembourg'), z.country('France'));
// The empire is taken out grown by half a km: the outlines of the countries and of the departments differ by some
// hundred metres along the frontier of 1871, the Rhine and the Swiss border, and the exact cut left slivers there
const GERMANY_CUT = z.grow(GERMANY, 0.5);
const stage = (...front) => z.diff(z.inter(z.region(...front), FRONT_LANDS), GERMANY_CUT);
const NAME = 'German-held ground';
const T = {   // places the tests use
  lille: [3.06, 50.63], brussels: [4.35, 50.85], luxembourg: [6.13, 49.61], laon: [3.62, 49.56], sedan: [4.94, 49.70],
  lens: [2.83, 50.43], 'saint-mihiel': [5.54, 48.89], 'saint-quentin': [3.29, 49.85], cambrai: [3.23, 50.18],
  paris: [2.35, 48.86], amiens: [2.30, 49.89], arras: [2.78, 50.29], ypres: [2.885, 50.85], reims: [4.03, 49.26],
  verdun: [5.38, 49.16], nancy: [6.18, 48.69], hazebrouck: [2.53, 50.72], 'villers-bretonneux': [2.52, 49.87],
  strasbourg: [7.75, 48.58], metz: [6.18, 49.12], compiegne: [2.83, 49.42], mons: [3.95, 50.45],
};
const pick = (...ks) => Object.fromEntries(ks.map(k => [k, T[k]]));
const OUT = ['paris', 'amiens', 'arras', 'ypres', 'reims', 'verdun', 'nancy', 'hazebrouck', 'strasbourg', 'metz'];
const IN = ['lille', 'brussels', 'luxembourg', 'laon', 'sedan', 'lens'];
// own: the tests are the zone's alone, for the stages of the end, when Lille, Lens, Laon or Sedan are no longer German
const add = (id, shape, inside = {}, outside = {}, own = false) => z.zone(id, { family: 'german-held', name: NAME }, shape, {
  inside: own ? inside : { ...pick(...IN), ...inside }, outside: own ? outside : { ...pick(...OUT), ...outside },
});

const SOUTH0 = [CDD, CM0, E0, LORRAINE];
add('german-held-1918-03', stage(F0, ART, P0, ...SOUTH0, CLOSE, SEA1),
  { ...pick('saint-quentin', 'cambrai', 'saint-mihiel'), 'la-fere': [3.37, 49.66], 'somme-py': [4.57, 49.25], montfaucon: [5.13, 49.27] },
  { flesquieres: [3.12, 50.12], barisis: [3.33, 49.58], 'monchy-le-preux': [2.89, 50.27], armentieres: [2.88, 50.69], peronne: [2.93, 49.93] });
add('german-held-1918-03-23', stage(F0, ART, P23, ...SOUTH0, CLOSE, SEA1),
  { flesquieres: [3.12, 50.12], jussy: [3.24, 49.72], ham: [3.07, 49.75] }, { peronne: [2.93, 49.93], noyon: [3.00, 49.58] });
add('german-held-1918-03-25', stage(F0, ART, P25N, P25S, ROAD, P25E, AIL0, ...SOUTH0, CLOSE, SEA1),
  { bapaume: [2.85, 50.10], nesle: [2.91, 49.76], peronne: [2.93, 49.93], curlu: [2.83, 49.97] }, { albert: [2.65, 50.00], montdidier: [2.57, 49.65] });
add('german-held-1918-03-27', stage(F0, ART, P27, AIL0, ...SOUTH0, CLOSE, SEA1),
  { albert: [2.65, 50.00], montdidier: [2.57, 49.65], noyon: [3.00, 49.58] }, { rosieres: [2.71, 49.81] });
const SALIENT = [PN, PH, PA, PE];
add('german-held-1918-04-05', stage(F0, ART, ...SALIENT, AIL0, ...SOUTH0, CLOSE, SEA1),
  { albert: [2.65, 50.00], montdidier: [2.57, 49.65], 'le-hamel': [2.58, 49.90] }, { ...pick('villers-bretonneux'), armentieres: [2.88, 50.69] });
add('german-held-1918-04-11', stage(F_NORTH, F1, ART, ...SALIENT, AIL0, ...SOUTH0, CLOSE, SEA1),
  { armentieres: [2.88, 50.69], messines: [2.90, 50.76], estaires: [2.72, 50.65] }, { givenchy: [2.75, 50.53], bailleul: [2.74, 50.74] });
const LYS = [F2N, F2S];
add('german-held-1918-04-29', stage(...LYS, ART, ...SALIENT, AIL0, ...SOUTH0, CLOSE, SEA1),
  { merville: [2.64, 50.64], kemmelberg: [2.81, 50.78], bailleul: [2.74, 50.74], passchendaele: [3.02, 50.90], scherpenberg: [2.78, 50.79] }, { 'nieppe-forest': [2.58, 50.70], merckem: [2.85, 50.95] });
const AISNE_SALIENT = [BW, MARNE, MARNE_E, BE, RN];
add('german-held-1918-06-06', stage(...LYS, ART, ...SALIENT, ...AISNE_SALIENT, CM0, E0, LORRAINE, CLOSE, SEA1),
  { soissons: [3.32, 49.38], 'chateau-thierry': [3.40, 49.055], 'fere-en-tardenois': [3.52, 49.20], fismes: [3.68, 49.31] }, { compiegne: T.compiegne });
const MATZ = [PN, PH, PA, PM];
add('german-held-1918-06-12', stage(...LYS, ART, ...MATZ, ...AISNE_SALIENT, CM0, E0, LORRAINE, CLOSE, SEA1),
  { 'le-hamel': [2.58, 49.90], soissons: [3.32, 49.38], lassigny: [2.84, 49.59] }, { compiegne: T.compiegne, dormans: [3.64, 49.03] });
add('german-held-1918-07-17', stage(...LYS, ART, ...MATZ, BW, DORMANS, BE, RN, CM0, E0, LORRAINE, CLOSE, SEA1),
  { dormans: [3.64, 49.03], soissons: [3.32, 49.38], 'somme-py': [4.57, 49.25] }, { suippes: [4.53, 49.13] });
add('german-held-1918-07-19', stage(...LYS, ART, ...MATZ, BW19a, BW19, BW19b, DORMANS, BE, RN, CM0, E0, LORRAINE, CLOSE, SEA1),
  { soissons: [3.32, 49.38], dormans: [3.64, 49.03] }, { 'missy-aux-bois-west': [3.20, 49.33] });
const VESLE_LINE = [AISNE6, VESLE6, RN];
const BW6 = z.est('the west face north of the Aisne, from the Oise by Noyon to the Aisne, which no source moves in July: no source gives the line', [J_W, [3.12, 49.42]]);
add('german-held-1918-08-06', stage(...LYS, ART, PN, PH4, PA, PM, BW6, ...VESLE_LINE, CM0, E0, LORRAINE, CLOSE, SEA1),
  { laon: T.laon, montdidier: [2.57, 49.65] }, { soissons: [3.32, 49.375], 'le-hamel': [2.58, 49.90], 'chateau-thierry': [3.40, 49.055], fismes: [3.68, 49.29] });
add('german-held-1918-08-08', stage(...LYS, ART, AM8N, AM8, PM, BW6, ...VESLE_LINE, CM0, E0, LORRAINE, CLOSE, SEA1),
  { chipilly: [2.65, 49.915], montdidier: [2.57, 49.65] }, { moreuil: [2.48, 49.77], 'le-hamel': [2.58, 49.90] });
add('german-held-1918-08-12', stage(...LYS, ART, AM12, BW6, ...VESLE_LINE, CM0, E0, LORRAINE, CLOSE, SEA1),
  { bray: [2.72, 49.94], albert: [2.65, 50.00], noyon: [3.00, 49.58] }, { montdidier: [2.57, 49.65], chipilly: [2.65, 49.915] });
add('german-held-1918-08-29', stage(...LYS, ART, AUG29, BW6, ...VESLE_LINE, CM0, E0, LORRAINE, CLOSE, SEA1),
  { peronne: [2.93, 49.93], noyon: [3.00, 49.58] }, { albert: [2.65, 50.00], bapaume: [2.85, 50.10], 'monchy-le-preux': [2.89, 50.27], wancourt: [2.87, 50.25] });
add('german-held-1918-09-03', stage(...LYS, ART, SEP3, BW6, ...VESLE_LINE, CM0, E0, LORRAINE, CLOSE, SEA1),
  { ...pick('saint-mihiel'), cambrai: T.cambrai }, { peronne: [2.93, 49.93], 'mont-saint-quentin': [2.93, 49.95], dury: [3.00, 50.25] });
const HL_SOUTH = [LF, CV, VESLE9, RN];
add('german-held-1918-09-25', stage(...LYS, ART, HL, HLS, ...HL_SOUTH, CM0, E1, LORRAINE, CLOSE, SEA1),
  { 'bourlon-wood': [3.12, 50.18], bellicourt: [3.23, 49.96], 'saint-quentin': T['saint-quentin'], montfaucon: [5.13, 49.27], 'somme-py': [4.57, 49.25] },
  { 'saint-mihiel': T['saint-mihiel'], peronne: [2.93, 49.93] });
add('german-held-1918-09-27', stage(...LYS, ART, CN27, HLS, ...HL_SOUTH, CHAMP27, ARG27, MEU_T, E1, LORRAINE, CLOSE, SEA1),
  { cambrai: T.cambrai, 'saint-quentin': T['saint-quentin'], passchendaele: [3.02, 50.90] }, { 'bourlon-wood': [3.12, 50.18], montfaucon: [5.13, 49.27], 'somme-py': [4.57, 49.25] });
add('german-held-1918-10-05', stage(F3N, F3S, ART, CN5, OCT5, ...HL_SOUTH, CHAMP27, ARG27, MEU_T, E1, LORRAINE, CLOSE, SEA1),
  { cambrai: T.cambrai }, { zonnebeke: [2.99, 50.87], poelcappelle: [2.96, 50.92], 'houthulst-forest': [2.95, 50.98], montbrehain: [3.36, 49.97], beaurevoir: [3.31, 50.00], bellicourt: [3.23, 49.96] });
add('german-held-1918-10-11', stage(F3N, F3S, ART, OCT11, ...HL_SOUTH, CHAMP11, ARG11, ARG11E, MEU_T, E1, LORRAINE, CLOSE, SEA1),
  { grandpre: [4.87, 49.345], 'le-cateau': [3.54, 50.10] }, { cambrai: T.cambrai, sommerance: [5.04, 49.325], 'le-cateau-west': [3.50, 50.10] });
add('german-held-1918-10-25', stage(OCT25N, OCT25S, ...HL_SOUTH, CHAMP11, ARG11, ARG11E, MEU_T, E1, LORRAINE, CLOSE, SEA2),
  { ...pick('brussels', 'luxembourg', 'laon', 'sedan'), valenciennes: [3.52, 50.36], bruges: [3.22, 51.21], guise: [3.63, 49.90] },
  { ...pick(...OUT), denain: [3.39, 50.33], 'le-cateau': [3.54, 50.10], lille: T.lille, lens: T.lens, courtrai: [3.26, 50.83] }, true);
add('german-held-1918-11-06', stage(OCT25N, NOV6N, NOV6M, MEUSE6, NOV6E, E1, LORRAINE, CLOSE, SEA2),
  { ...pick('brussels', 'luxembourg', 'mons'), 'stenay-east': [5.25, 49.49] },
  { ...pick(...OUT), valenciennes: [3.52, 50.36], 'le-quesnoy': [3.64, 50.25], landrecies: [3.69, 50.13], guise: [3.63, 49.90], buzancy: [4.95, 49.43], laon: T.laon, lille: T.lille }, true);
z.zone('german-held-1918-11-11', { family: 'german-held', name: NAME }, stage(NOV11N, NOV11M, NOV11E, E1, LORRAINE, CLOSE, SEA3), {
  inside: { brussels: T.brussels, luxembourg: T.luxembourg, namur: [4.87, 50.47], charleroi: [4.44, 50.41] },
  outside: { mons: T.mons, ghent: [3.72, 51.05], sedan: T.sedan, lille: T.lille, verdun: T.verdun, nancy: T.nancy, metz: T.metz },
});

z.write();
