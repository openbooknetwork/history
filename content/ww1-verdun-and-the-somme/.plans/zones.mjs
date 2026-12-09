// The zones of ww1-verdun-and-the-somme: the land the Germans held in the west, stage by stage, France west of the
// front at each stage, Britain, and the corner of Belgium behind the Yser front. Run from the repo root:
//   node content/ww1-verdun-and-the-somme/.plans/zones.mjs
// It writes content/ww1-verdun-and-the-somme/shared/zones/<id>.geojson and the manifest
// content/ww1-verdun-and-the-somme/.plan/ground.yaml.
//
// How the zones are made (.plan/map-design.yaml). Every zone rests on one line, the Western Front from the Swiss
// frontier to the North Sea (010.8). The front is put together from pieces: the long stretches that did not move in
// 1916, drawn once, and the two sectors that did, Verdun and the Somme, drawn once per stage. On each side of Verdun
// the front meets the Meuse, and the river between the two ends is the front itself.
// - A German stage is everything east of its front, within the map's box, cut to the countries of the story's land
//   (Germany, Poland, Luxembourg, Belgium, France). So Germany's frontier of 1871 is never drawn: Alsace-Lorraine and
//   the occupied north of France lie on the same side of the front, and the neutral countries are no land of the story.
// - A French stage is the land west of the same front, clipped to France (its `clip`), so the two meet along one edge
//   and no land shows bare between them on the pages they share.
// - free-belgium is the land west of the front of 1915, which did not move there in 1916, clipped to Belgium; britain is
//   the box of the map clipped to the United Kingdom. The build does each clip (harita docs/zones.md), so no zone
//   carries a country's coast in its own file.
// The sources give the stages by villages, woods and forts, never by a traced line (every German stage is a
// reconstruction in the design). A line is sourced where a claim names the places it runs through or the river it
// runs along; everywhere else it is an estimate, with the places of the claims it keeps on each side in its reason.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('ww1-verdun-and-the-somme');
const end = l => l.points.at(-1), start = l => l.points[0];
const MEUSE = z.feature('meuse'), SOMME = z.feature('somme');

// ---------------------------------------------------------------------------------------------------------------
// The front that stood still all through 1916 (010.8: unbroken from the Swiss frontier to the North Sea)
const VOSGES = z.est('the front from the Swiss frontier through the Vosges and Lorraine to Pont-à-Mousson, which stood still from the autumn of 1914 (010.8); no claim names a place on it: drawn with Belfort, Thann, Saint-Dié, Lunéville and Nancy French and Mulhouse, Colmar and Metz German', [[7.15, 47.50], [7.14, 47.62], [7.12, 47.73], [7.17, 47.86], [7.08, 48.00], [7.03, 48.08], [7.03, 48.20], [7.00, 48.31], [6.93, 48.44], [6.80, 48.57], [6.60, 48.68], [6.38, 48.79], [6.20, 48.88], [6.06, 48.93]]);
const STMIHIEL = z.est('the salient of Saint-Mihiel, which the design names and no claim gives (Verdun "in a salient with the Germans on three sides", 010.23): from Pont-à-Mousson by Apremont to the Meuse at Saint-Mihiel, then north along the Meuse heights to Les Éparges, which stays French', [end(VOSGES), [5.92, 48.90], [5.78, 48.86], [5.64, 48.86], [5.565, 48.875], [5.53, 48.885], [5.525, 48.905], [5.55, 48.93], [5.58, 48.98], [5.60, 49.03], [5.59, 49.07]]);
const EPARGES = end(STMIHIEL);
const CHAMPAGNE = z.est('the front from the Argonne by Champagne, Reims, the Chemin des Dames and Soissons to Noyon and Roye, which stood still in 1916 (010.8); no claim names a place on it: drawn with Reims, Soissons and Compiègne French and Montfaucon, Craonne, Noyon and Roye German', [[5.07, 49.21], [4.95, 49.20], [4.85, 49.19], [4.75, 49.19], [4.60, 49.20], [4.45, 49.20], [4.25, 49.22], [4.12, 49.24], [4.06, 49.30], [3.98, 49.33], [3.92, 49.38], [3.86, 49.42], [3.78, 49.43], [3.60, 49.42], [3.45, 49.40], [3.33, 49.40], [3.15, 49.44], [3.00, 49.48], [2.92, 49.52], [2.84, 49.57], [2.79, 49.64], [2.755, 49.70], [2.755, 49.76]]);
const S0 = end(CHAMPAGNE);
const N0 = [2.633, 50.162];
const ARTOIS = z.est('the front from Gommecourt by Arras, Vimy, Loos and Armentières to the Ypres salient and along the Yser by Dixmude to the sea at Nieuport, which stood still in 1916 (010.8); no claim names a place on it: drawn with Arras, Armentières and Ypres Allied and Vimy, Lille and Dixmude German', [N0, [2.66, 50.20], [2.73, 50.25], [2.80, 50.27], [2.81, 50.31], [2.78, 50.36], [2.75, 50.40], [2.78, 50.46], [2.76, 50.52], [2.78, 50.58], [2.83, 50.62], [2.90, 50.69], [2.92, 50.73], [2.88, 50.78], [2.93, 50.82], [2.95, 50.86], [2.92, 50.89], [2.87, 50.91], [2.86, 50.96], [2.855, 51.03], [2.78, 51.10], [2.75, 51.135], [2.745, 51.17]]);
const SEA = z.est('the North Sea, the Channel and the land west of the front: the coast and the countries of the story cut it, and it only closes the land the front leaves to the Allies', [end(ARTOIS), [2.60, 54.60], [-3.50, 54.60], [-3.50, 46.00], [7.60, 46.00], [7.60, 47.00], start(VOSGES)]);

// ---------------------------------------------------------------------------------------------------------------
// Verdun, the right bank (east of the Meuse): from Les Éparges up the Woëvre to the river
const WOEVRE15 = z.est('the front in the Woëvre plain from Les Éparges to Ornes before 21 February 1916, part of the salient (010.23): the French held the plain below the Meuse heights; no claim names a place on it: drawn with Étain German', [EPARGES, [5.64, 49.10], [5.66, 49.15], [5.63, 49.20], [5.57, 49.235], [5.50, 49.262], [5.478, 49.263]]);
const ARC15 = z.src('020.5', [end(WOEVRE15), [5.45, 49.276], [5.42, 49.282], [5.40, 49.284], [5.37, 49.287], [5.325, 49.287]]);   // the arc from Ornes by the Bois de l'Herbebois and the Bois des Caures to Brabant on the Meuse, about 10 km out
const W25 = [5.505, 49.19];
const FOOT = z.est('the foot of the Meuse heights from below Fort Vaux and Moulainville to Les Éparges, to which the French fell back from the Woëvre plain on 25 February (020.27: Pétain\'s line by Fort Vaux, Moulainville and the ridge of the Woëvre); no claim gives the line south of Moulainville', [W25, [5.52, 49.175], [5.535, 49.16], [5.55, 49.13], [5.575, 49.095], EPARGES]);
const R23 = z.est('the line of 23 February from Samogneux by Beaumont to Ornes (020.36: the chasseurs forced back to Samogneux, Beaumont and Ornes; Haumont and the Bois des Caures taken, 020.13; the attack at the Bois de l\'Herbebois thrown back): no source draws it', [[5.478, 49.263], [5.455, 49.27], [5.44, 49.262], [5.42, 49.258], [5.40, 49.256], [5.375, 49.262], [5.355, 49.262], [5.345, 49.262]]);
const R24 = z.est('the line of 24 February: the first and second lines overrun between Brabant and Ornes, Beaumont, the Bois des Fosses and the Bois des Caurières taken and the Germans in the ravin Hassoule below Fort Douaumont, Samogneux French (020.15, 020.37): no source draws it', [[5.478, 49.263], [5.468, 49.262], [5.462, 49.252], [5.452, 49.236], [5.438, 49.229], [5.43, 49.238], [5.41, 49.243], [5.39, 49.25], [5.37, 49.256], [5.355, 49.26], [5.345, 49.261]]);
// From 25 February: Vacherauville and Louvemont German (070.18), the Côte du Poivre French (030.20), Côte 347 and the
// fort German (020.38, 020.17), Douaumont village French to 2 March, the Woëvre given up (020.27)
const POIVRE25 = z.est('the line of 25 February from the Meuse at Vacherauville round the north of the Côte du Poivre to Louvemont: Vacherauville and Louvemont lost in February (070.18), the Côte du Poivre French (030.20); no source draws it', [[5.3645, 49.2185], [5.37, 49.223], [5.38, 49.227], [5.398, 49.226], [5.415, 49.222]]);
const DOUAUMONT25 = z.est('the line of 25 February from Louvemont by Côte 347 round Fort Douaumont to the edge of Douaumont village, then by Hardaumont above Vaux to the heights over the Woëvre: Côte 347 and the fort taken, the French back to the village (020.38, 020.17), Fort Vaux and Moulainville in Pétain\'s line (020.27); no source draws it', [end(POIVRE25), [5.428, 49.214], [5.436, 49.212], [5.446, 49.211], [5.458, 49.212], [5.468, 49.208], [5.485, 49.202], [5.497, 49.197], W25]);
const DOUAUMONT19 = z.est('the line of March from Côte 347 round Douaumont village, French on 25 February (020.38) and retaken by the French on 24 October (060.26), so German between; no source gives the day it fell or draws the line; to the fort and on as in February', [end(POIVRE25), [5.42, 49.208], [5.428, 49.203], [5.44, 49.205], [5.452, 49.209], [5.458, 49.212]]);
const VAUX25 = z.est('the line above Vaux to the heights over the Woëvre, Fort Vaux French until 7 June (020.27, 030.35); no source draws it', [[5.458, 49.212], [5.468, 49.208], [5.485, 49.202], [5.497, 49.197], W25]);
const FUMIN07 = z.est('the line of 7 June from Thiaumont by the Bois Fumin to Damloup: Fort Vaux and the ground between the forts taken (030.35), Thiaumont, Fleury, Souville and Tavannes still to take (030.34); no source draws it', [end(POIVRE25), [5.412, 49.212], [5.416, 49.205], [5.43, 49.201], [5.445, 49.198], [5.458, 49.193], [5.472, 49.192], [5.488, 49.189], W25]);
const FLEURY25 = z.est('the salient of 23 June, about 3 km by 2, with the Ouvrage de Thiaumont, the Ouvrage de Froidterre and Fleury, short of Chapelle Sainte-Fine and Fort Souville (030.42, 030.43, 030.47); no source draws it', [end(POIVRE25), [5.405, 49.213], [5.394, 49.205], [5.398, 49.197], [5.412, 49.191], [5.425, 49.189], [5.438, 49.188], [5.45, 49.192], [5.458, 49.193]]);
const FUMIN_E = z.est('the line from the Bois Fumin to Damloup and the heights over the Woëvre, as on 7 June (030.34, 030.35); no source draws it', [[5.458, 49.193], [5.472, 49.192], [5.488, 49.189], W25]);
const FLEURY29 = z.est('the line of late August, Fleury and the ground round it French again in mid-August (050.29), Thiaumont and Froidterre still German; no source draws it', [end(POIVRE25), [5.405, 49.213], [5.394, 49.205], [5.40, 49.199], [5.418, 49.2], [5.432, 49.201], [5.445, 49.196], [5.458, 49.193]]);
const RETAKEN02 = z.est('the line of early November: the Haudromont quarries, Thiaumont, Douaumont fort and village, the north of Caillette Wood, Fort Vaux, Vaux pond, the east edge of the Bois Fumin and the Damloup battery French again (060.26, 060.30, 060.33), Louvemont, Hardaumont and Bezonvaux still German until December (070.18); no source draws it', [end(POIVRE25), [5.425, 49.224], [5.44, 49.224], [5.452, 49.218], [5.462, 49.212], [5.472, 49.207], [5.488, 49.203], [5.50, 49.196], W25]);
const R18 = z.est('the line of 16–17 December from the Meuse by Vacherauville, retaken (070.18), by the Côte du Poivre and Louvemont to Bezonvaux, 2–3 km beyond Douaumont and 1 km north of Fort Vaux (070.18, 070.17), close to the line of February (070.22); no source draws it', [[5.3455, 49.2209], [5.352, 49.232], [5.372, 49.24], [5.40, 49.245], [5.425, 49.247], [5.448, 49.246], [5.472, 49.242], [5.486, 49.225], [5.495, 49.21], [5.502, 49.198], W25]);

// The Meuse between the two banks' lines: the Germans on the right bank, the French on the left bank firing across the river
// (020.2 before 25 February, 030.1 after it); each comment names the claim of the line's end
const riv = (claim, a, b) => z.src(claim, MEUSE, a, b);
const RIV15 = riv('020.2', end(ARC15), [5.288, 49.303]);             // from Brabant down the river to the left bank's line by Forges
const RIV23 = riv('020.2', end(R23), [5.288, 49.303]);              // from Samogneux, French, to Forges
const RIV24 = riv('020.2', end(R24), [5.288, 49.303]);              // Samogneux still French on the 24th
const RIV25 = riv('030.1', start(POIVRE25), [5.288, 49.303]);       // from Vacherauville, lost in February; Forges French to March
const RIV19 = riv('030.1', start(POIVRE25), [5.293, 49.243]);       // to Cumières, French to 24 May
const RIV31 = riv('030.1', start(POIVRE25), [5.292, 49.228]);       // to the river below Cumières, lost on 24 May
const RIV18 = z.est('the Meuse from by Vacherauville down to below Cumières in December: no claim of December names the river as the front; drawn along it, with the French back at Vacherauville on the right bank (070.18) and the Germans on the left bank heights of Le Mort-Homme and Côte 304 until August 1917 (070.23)', [start(R18), [5.3368, 49.2219], [5.3345, 49.2245], [5.3201, 49.2223], [5.3118, 49.2188], [5.3037, 49.2214], [5.2965, 49.2228], end(RIV31)]);

// Verdun, the left bank (west of the Meuse): from the river to the Argonne
const L15 = z.est('the front on the left bank from the Meuse by Forges, Béthincourt, Malancourt and Avocourt to the Argonne at Vauquois before March 1916: the French line ran from Cumières by Le Mort-Homme and Côte 304 to Avocourt (030.7), with Béthincourt and Malancourt French until April (030.18); no source draws it', [end(RIV15), [5.25, 49.30], [5.22, 49.272], [5.18, 49.263], [5.15, 49.245], [5.12, 49.226], [5.07, 49.21]]);
const L19 = z.est('the line of mid-March from Cumières on the Meuse below the Bois des Corbeaux and between Côte 265 (German) and Côte 295 (French) to Béthincourt (030.12, 030.13, 030.14), with Forges and Regnéville, which no claim names, German beyond the French line from Cumières of 6 March (030.7); no source draws it', [end(RIV19), [5.283, 49.245], [5.265, 49.243], [5.25, 49.238], [5.235, 49.238], [5.232, 49.248], [5.235, 49.258], [5.22, 49.272]]);
const L09 = z.est('the line of April from Cumières below the north-east face of Le Mort-Homme, lost on 9 April by the Verdun article (030.20), and north of Côte 304 to the edge of Avocourt: the woods of Avocourt and Malancourt, Malancourt, Haucourt and Béthincourt taken (030.15, 030.18); no source draws it', [end(RIV19), [5.283, 49.245], [5.265, 49.243], [5.253, 49.236], [5.235, 49.236], [5.205, 49.232], [5.18, 49.226], [5.155, 49.215], [5.135, 49.214], [5.115, 49.218], [5.07, 49.21]]);
const L31 = z.est('the line of late May from the Meuse below Cumières north of Chattancourt and Esnes to Avocourt: Côte 304, Le Mort-Homme, Cumières and the Caurettes lost (030.26, 030.27), the Germans threatening Chattancourt and Avocourt in June (030.39), and holding Le Mort-Homme and Côte 304 to August 1917 (070.23); no source draws it', [end(RIV31), [5.275, 49.228], [5.255, 49.228], [5.235, 49.221], [5.215, 49.215], [5.19, 49.216], [5.155, 49.215], [5.135, 49.214], [5.115, 49.218], [5.07, 49.21]]);

// ---------------------------------------------------------------------------------------------------------------
// The Somme, south to north: from Roye to Gommecourt. The front of attack of 1 July ran from Foucaucourt south of the
// river by Maricourt to Serre and Gommecourt (040.6)
const SB_TO_FOUC = z.est('the front from Roye by Chilly and Lihons to Foucaucourt, the south end of the French attack of 1 July (040.6), which names no place south of it: drawn with Chilly German until the Tenth Army took it on 4 September (050.34) and Lihons French, which no claim names', [S0, [2.755, 49.79], [2.775, 49.826], [2.785, 49.85], [2.785, 49.873]]);
const SB15 = z.src('040.6', [end(SB_TO_FOUC), [2.795, 49.893], [2.797, 49.91], [2.80, 49.935], [2.80, 49.958]]);   // from Foucaucourt to the river, the front of the French XXXV and I Colonial Corps
const NB15 = z.src('040.6', [[2.80, 49.972], [2.797, 49.977], [2.795, 49.985]]);                        // north of the river to Maricourt, the boundary of the two armies
const BR15 = z.est('the British front of 1 July from Maricourt west below Montauban, Mametz and Fricourt, then north before La Boisselle, Ovillers and Thiepval to the Ancre (040.20, 040.21, the villages each corps faced); no source draws it', [end(NB15), [2.78, 49.995], [2.76, 49.99], [2.735, 49.988], [2.712, 49.988], [2.70, 49.995], [2.682, 50.017], [2.676, 50.03], [2.674, 50.045], [2.674, 50.056], [2.662, 50.072]]);
const ANCRE15 = z.est('the British front north of the Ancre before Beaumont-Hamel, Hawthorn Ridge and Serre to Gommecourt, with Hébuterne and Foncquevillers British (040.6, 040.20); no source draws it', [end(BR15), [2.645, 50.08], [2.645, 50.092], [2.656, 50.108], [2.648, 50.128], [2.637, 50.142], N0]);
const crossS = z.est('the Somme between the French corps north and south of it at Frise, before 1 July (040.6: the French Sixth Army astride the river); no source draws it', [end(SB15), start(NB15)]);

// 1 July
const SB01 = z.est('the French line south of the river on the night of 1 July: I Colonial Corps beyond the German first line (040.21), Dompierre, Frise and Assevillers taken and Herbécourt lost again to a counter-attack, an advance of about 2 km (040.22); Becquincourt, which no claim names, drawn French; no source draws it', [[2.785, 49.873], [2.80, 49.882], [2.83, 49.886], [2.85, 49.89], [2.852, 49.90], [2.845, 49.912], [2.838, 49.925], [2.835, 49.94], [2.835, 49.955]]);
const NB01 = z.est('the French line north of the river on the night of 1 July: Curlu and Bois Y taken, about 1.5 km (040.22); no source draws it', [[2.835, 49.97], [2.832, 49.98], [2.82, 49.99], [2.80, 50.005]]);
const crossS01 = z.est('the Somme between the French corps on each bank east of Frise on the night of 1 July (040.21, 040.22); no source draws it', [end(SB01), start(NB01)]);
const BR01 = z.est('the British line on the night of 1 July: Montauban and the ridge to Mametz taken, Fricourt cut off and German until the night (040.21); in the north only the foothold in the Leipzig salient kept (040.19, 040.20); no source draws it', [end(NB01), [2.785, 50.012], [2.76, 50.008], [2.738, 50.005], [2.725, 50.0], [2.718, 49.99], [2.70, 49.995], [2.682, 50.017], [2.676, 50.03], [2.674, 50.04], [2.686, 50.043], [2.685, 50.05], [2.674, 50.056], end(BR15)]);

// 2 to 13 July: the French up to the Somme facing Péronne, the British before the second position
const SB13 = z.est('the French line south of the river from mid-July: the German first position taken, Assevillers, Herbécourt, Flaucourt and Feuillères, then Biaches and La Maisonette in the loop facing Péronne, the attacks on Barleux failing (040.27); Estrées, which no claim names, drawn German; no source draws it', [[2.785, 49.873], [2.81, 49.878], [2.835, 49.884], [2.86, 49.889], [2.88, 49.898], [2.905, 49.912], [2.925, 49.915], [2.925, 49.928], [2.918, 49.936]]);
const SOMRIV13 = z.src('040.27', SOMME, end(SB13), [2.855, 49.952]);            // the river from Biaches up to Hem: the French on the south bank, Cléry German
const NB13 = z.est('the French line north of the river from mid-July: Hem taken on 5 July and Hardecourt on 8 July (040.27), up to the British at Maltz Horn (040.28); no source draws it', [end(SOMRIV13), [2.855, 49.962], [2.84, 49.978], [2.828, 49.99], [2.823, 49.998]]);
const BR13 = z.est('the British line of 13 July from Maltz Horn by Trônes Wood, still contested, and Bernafay Wood, below the German second position of Longueval and the Bazentins, north of Mametz Wood and Contalmaison to La Boisselle, Ovillers and the Leipzig salient (040.28, 040.29, 050.6, 050.8); no source draws it', [end(NB13), [2.815, 50.008], [2.808, 50.018], [2.795, 50.022], [2.77, 50.024], [2.752, 50.033], [2.735, 50.035], [2.712, 50.03], [2.695, 50.03], [2.684, 50.033], [2.68, 50.045], [2.674, 50.056], end(BR15)]);
const TRONES = end(NB13);
// 14 and 20 July
const BR14 = z.est('the British line after 14 July: the second position taken from Bazentin-le-Petit and its wood by Bazentin-le-Grand to the south of Longueval, the north of Longueval, Delville Wood and High Wood German (050.9, 050.10); no source draws it', [TRONES, [2.815, 50.008], [2.808, 50.022], [2.80, 50.028], [2.785, 50.036], [2.77, 50.04], [2.758, 50.049], [2.745, 50.043], [2.735, 50.036], [2.712, 50.03]]);
const BR20 = z.est('the British line after 15 July: the South Africans in Longueval and Delville Wood but its north-west corner (050.13, 050.14), High Wood German (050.19); no source draws it', [TRONES, [2.82, 50.012], [2.825, 50.026], [2.82, 50.036], [2.81, 50.038], [2.803, 50.034], [2.797, 50.037], [2.785, 50.04], [2.77, 50.04], [2.758, 50.049], [2.745, 50.043], [2.735, 50.036], [2.712, 50.03]]);
const WEST13 = z.est('the British line from Contalmaison by La Boisselle and Ovillers to the Leipzig salient from mid-July (040.28); no source draws it', [[2.712, 50.03], [2.695, 50.03], [2.684, 50.033], [2.68, 50.045], [2.674, 50.056], end(BR15)]);
// late August: Pozières, the O.G. Lines, Delville Wood
const BR29 = z.est('the British line at the end of August: all of Delville Wood (050.16), High Wood German (050.19), Pozières and the O.G. Lines on the crest east of it taken and the ridge north of the village short of Mouquet Farm (050.20, 050.21, 050.22), Guillemont, Ginchy and Thiepval German; no source draws it', [TRONES, [2.82, 50.012], [2.826, 50.026], [2.822, 50.04], [2.808, 50.042], [2.79, 50.042], [2.775, 50.044], [2.76, 50.05], [2.743, 50.052], [2.73, 50.054], [2.716, 50.052], [2.70, 50.05], [2.686, 50.051], [2.674, 50.056], end(BR15)]);
// September
const SB12 = z.est('the French line south of the river from early September: the Tenth Army\'s attack from Chilly to Barleux took Chilly and Soyécourt (050.34), Barleux still German; no source draws it', [S0, [2.775, 49.775], [2.792, 49.80], [2.80, 49.83], [2.812, 49.858], [2.82, 49.874], [2.835, 49.884], [2.86, 49.889], [2.88, 49.898], [2.905, 49.912], [2.925, 49.915], [2.925, 49.928], [2.918, 49.936]]);
const SOMRIV12 = z.src('040.27', SOMME, end(SB12), [2.895, 49.95]);              // the river from Biaches up to Cléry: the French on the south bank in the loop facing Péronne (040.27); Cléry taken on 3 September (050.32)
const NB12 = z.est('the French line north of the river from mid-September: Cléry taken on 3 September (050.32), Bouchavesnes on 12 September, VII Corps facing Cléry and Feuillaucourt and I Corps past Marrières Wood (050.36); no source draws it', [end(SOMRIV12), [2.903, 49.958], [2.912, 49.972], [2.935, 49.978], [2.932, 49.992], [2.915, 49.998], [2.895, 50.003], [2.875, 50.003]]);
const BR12 = z.est('the British line of mid-September: Guillemont taken on 3 September and Ginchy on 9 September (050.32, 050.33), facing the German third position from Courcelette to Flers (050.37), High Wood German (050.19); no source draws it', [end(NB12), [2.858, 50.012], [2.848, 50.025], [2.838, 50.036], [2.822, 50.042], [2.808, 50.042], [2.79, 50.042], [2.775, 50.044], [2.76, 50.05], [2.743, 50.052], [2.73, 50.054]]);
const THIEPVAL_S = z.est('the line south of Mouquet Farm and Thiepval, which stay German until 26–27 September (050.22, 050.47); no source draws it', [[2.73, 50.054], [2.716, 50.052], [2.70, 50.05], [2.686, 50.051], [2.674, 50.056], end(BR15)]);
const BR15S = z.est('the British line after 15 September: Courcelette, Martinpuich, High Wood and Flers taken, the intermediate line and about 4,000 yards of the third position (050.19, 050.38, 050.44), Gird Trench beyond Flers, Lesbœufs, Morval and Combles German; no source draws it', [end(NB12), [2.858, 50.012], [2.85, 50.026], [2.84, 50.04], [2.835, 50.056], [2.825, 50.066], [2.805, 50.066], [2.785, 50.063], [2.765, 50.064], [2.745, 50.069], [2.73, 50.06], [2.73, 50.054]]);
const BR28 = z.est('the line at the end of September: the French across the Péronne–Bapaume road by Bouchavesnes (050.36), Combles, Morval, Lesbœufs and Gueudecourt taken (050.45), Mouquet Farm and Thiepval taken but Stuff Redoubt and the Schwaben Redoubt on the crest not (050.47); no source draws it', [[2.932, 49.992], [2.945, 49.995], [2.93, 50.01], [2.905, 50.02], [2.89, 50.04], [2.875, 50.052], [2.86, 50.068], [2.843, 50.072], [2.825, 50.068], [2.805, 50.066], [2.785, 50.063], [2.765, 50.064], [2.745, 50.069], [2.725, 50.066], [2.71, 50.062], [2.69, 50.063], [2.676, 50.064], end(BR15)]);
const NB28 = z.est('the French line north of the river at the end of September, from Cléry by Bouchavesnes (050.36); no source draws it', [end(SOMRIV12), [2.903, 49.958], [2.912, 49.972], [2.935, 49.978], [2.932, 49.992]]);
// October and November
const BR10 = z.est('the line of October: the French at the edge of Sailly-Saillisel (060.7), the British short of Le Transloy and the Butte de Warlencourt (060.6) with Eaucourt l\'Abbaye and Le Sars taken (060.4, 060.5), Regina Trench but its east end (060.11), Stuff Redoubt taken on 9 October and the Schwaben Redoubt on 14 October, as the Le Transloy article has it (060.10, 060.44), St Pierre Divion German; no source draws it', [[2.932, 49.992], [2.945, 49.995], [2.935, 50.01], [2.922, 50.022], [2.915, 50.035], [2.90, 50.048], [2.88, 50.06], [2.86, 50.074], [2.84, 50.078], [2.81, 50.078], [2.79, 50.078], [2.78, 50.08], [2.765, 50.078], [2.75, 50.078], [2.735, 50.076], [2.718, 50.074], [2.70, 50.073], [2.686, 50.072], [2.676, 50.069], end(BR15)]);
const BR18 = z.est('the line after the Ancre: south of the river Desire Support Trench taken to the edge of Grandcourt (060.41), north of it St Pierre Divion, Beaumont-Hamel and Beaucourt taken (060.38, 060.45), Serre German (060.37); no source draws it', [[2.735, 50.076], [2.72, 50.077], [2.708, 50.077], [2.698, 50.082], [2.70, 50.09], [2.69, 50.096], [2.672, 50.097], [2.66, 50.098], [2.652, 50.103]]);
const SERRE18 = z.est('the British front before Serre to Gommecourt, which stood after the Ancre (060.37) as on 1 July (040.20); no source draws it', [end(BR18), [2.648, 50.128], [2.637, 50.142], N0]);

const SOMME15 = [SB_TO_FOUC, SB15, crossS, NB15, BR15, ANCRE15];
// the south bank lines to mid-July start from the stretch that did not move: S0 by Lihons to Foucaucourt (SB_TO_FOUC)
const SOMME01b = [SB_TO_FOUC, SB01, crossS01, NB01, BR01, ANCRE15];
const SOMME13 = [SB_TO_FOUC, SB13, SOMRIV13, NB13, BR13, ANCRE15];
const SOMME14 = [SB_TO_FOUC, SB13, SOMRIV13, NB13, BR14, WEST13, ANCRE15];
const SOMME20 = [SB_TO_FOUC, SB13, SOMRIV13, NB13, BR20, WEST13, ANCRE15];
const SOMME29 = [SB_TO_FOUC, SB13, SOMRIV13, NB13, BR29, ANCRE15];
const SOMME912 = [SB12, SOMRIV12, NB12, BR12, THIEPVAL_S, ANCRE15];
const SOMME915 = [SB12, SOMRIV12, NB12, BR15S, THIEPVAL_S, ANCRE15];
const SOMME928 = [SB12, SOMRIV12, NB28, BR28, ANCRE15];
const SOMME10 = [SB12, SOMRIV12, NB28, BR10, ANCRE15];
const BR10W = z.est('the line of October from the edge of Sailly-Saillisel to Regina Trench, which stood until the Ancre (060.7, 060.6, 060.11); no source draws it', [[2.932, 49.992], [2.945, 49.995], [2.935, 50.01], [2.922, 50.022], [2.915, 50.035], [2.90, 50.048], [2.88, 50.06], [2.86, 50.074], [2.84, 50.078], [2.81, 50.078], [2.79, 50.078], [2.78, 50.08], [2.765, 50.078], [2.75, 50.078], [2.735, 50.076]]);
const SOMME1118 = [SB12, SOMRIV12, NB28, BR10W, BR18, SERRE18];

// ---------------------------------------------------------------------------------------------------------------
// The stages
const VERDUN = {
  r15: [WOEVRE15, ARC15, RIV15, L15],
  r23: [WOEVRE15, R23, RIV23, L15],
  r24: [WOEVRE15, R24, RIV24, L15],
  r25: [z.back(FOOT), z.back(DOUAUMONT25), z.back(POIVRE25), RIV25, L15],
  r19: [z.back(FOOT), z.back(VAUX25), z.back(DOUAUMONT19), z.back(POIVRE25), RIV19, L19],
  r09: [z.back(FOOT), z.back(VAUX25), z.back(DOUAUMONT19), z.back(POIVRE25), RIV19, L09],
  r31: [z.back(FOOT), z.back(VAUX25), z.back(DOUAUMONT19), z.back(POIVRE25), RIV31, L31],
  r07: [z.back(FOOT), z.back(FUMIN07), z.back(POIVRE25), RIV31, L31],
  r625: [z.back(FOOT), z.back(FUMIN_E), z.back(FLEURY25), z.back(POIVRE25), RIV31, L31],
  r829: [z.back(FOOT), z.back(FUMIN_E), z.back(FLEURY29), z.back(POIVRE25), RIV31, L31],
  r1102: [z.back(FOOT), z.back(RETAKEN02), z.back(POIVRE25), RIV31, L31],
  r1218: [z.back(FOOT), z.back(R18), RIV18, L31],
};
// The front from the Swiss frontier to the sea: the Vosges, Saint-Mihiel, Verdun, the Argonne to Roye, the Somme,
// Artois and Flanders, then the sea round the west. The German stage is what lies east of it.
const BOX = z.mask([[-2.0, 47.2], [15.0, 47.2], [15.0, 54.0], [-2.0, 54.0]]);
// France's side of the Channel: a helper that keeps England out of the French stages before the clip to France
const CHANNEL = z.mask([[-2.0, 47.2], [8.5, 47.2], [8.5, 51.2], [2.55, 51.2], [1.6, 51.0], [1.0, 50.5], [-1.0, 50.0], [-2.0, 49.9]]);
const west = (verdun, somme) => z.region(VOSGES, STMIHIEL, ...verdun, CHAMPAGNE, ...somme, ARTOIS, SEA);
// The build clips each zone to the story's land (France, Belgium, Luxembourg, Germany, Poland, Britain), so the
// German stage leaves the neutral countries out by itself; a French stage is clipped to France.
const german = (verdun, somme) => z.diff(BOX, west(verdun, somme));
const french = (verdun, somme) => z.inter(west(verdun, somme), CHANNEL);

const P = {
  // places on the far sides of the front, for the tests of every stage
  berlin: [13.40, 52.52], brussels: [4.35, 50.85], lille: [3.06, 50.63], metz: [6.18, 49.12], mulhouse: [7.34, 47.75], colmar: [7.36, 48.08],
  luxembourg: [6.13, 49.61], mezieres: [4.72, 49.76], saint_quentin: [3.29, 49.85], noyon: [3.00, 49.58], laon: [3.62, 49.56], montfaucon: [5.13, 49.275],
  etain: [5.64, 49.21], bapaume: [2.85, 50.10], cambrai: [3.24, 50.18], douai: [3.08, 50.37], vimy: [2.81, 50.37], dixmude: [2.875, 51.035], saint_mihiel: [5.543, 48.89],
  paris: [2.35, 48.86], amiens: [2.30, 49.89], albert: [2.65, 50.00], arras: [2.777, 50.291], reims: [4.03, 49.255], soissons: [3.32, 49.38], compiegne: [2.83, 49.42],
  nancy: [6.18, 48.69], luneville: [6.50, 48.59], belfort: [6.86, 47.64], thann: [7.10, 47.81], verdun: [5.388, 49.16], bar_le_duc: [5.16, 48.77], souilly: [5.28, 49.03],
  chantilly: [2.47, 49.19], les_eparges: [5.585, 49.075], london: [-0.13, 51.51], ypres: [2.885, 50.85], dunkirk: [2.38, 51.03], nieuport: [2.72, 51.13],
  // Verdun
  consenvoye: [5.292, 49.29], flabas: [5.393, 49.298], ornes: [5.476, 49.25], brabant: [5.322, 49.274], samogneux: [5.343, 49.252], haumont: [5.37, 49.276],
  bois_des_caures: [5.40, 49.272], beaumont: [5.41, 49.252], herbebois: [5.45, 49.262], bois_des_fosses: [5.43, 49.245], caurieres: [5.445, 49.233],
  louvemont: [5.405, 49.232], cote_347: [5.425, 49.222], vacherauville: [5.358, 49.221], cote_du_poivre: [5.382, 49.218], fort_douaumont: [5.438, 49.217],
  douaumont_village: [5.43, 49.208], bezonvaux: [5.467, 49.233], hardaumont: [5.46, 49.222], fort_vaux: [5.47, 49.20], moulainville: [5.52, 49.163],
  thiaumont: [5.41, 49.209], froidterre: [5.40, 49.203], fleury: [5.432, 49.195], sainte_fine: [5.426, 49.185], fort_souville: [5.433, 49.179], tavannes: [5.46, 49.17],
  forges: [5.262, 49.294], regneville: [5.305, 49.258], cumieres: [5.287, 49.234], chattancourt: [5.253, 49.22], cote_265: [5.24, 49.243], cote_295: [5.252, 49.233],
  bois_des_corbeaux: [5.27, 49.247], bethincourt: [5.225, 49.253], malancourt: [5.17, 49.245], haucourt: [5.192, 49.243], cote_304: [5.20, 49.226], esnes: [5.21, 49.205],
  avocourt: [5.142, 49.205], marre: [5.30, 49.215],
  // the Somme
  foucaucourt: [2.775, 49.87], lihons: [2.765, 49.822], chilly: [2.77, 49.79], soyecourt: [2.80, 49.862], dompierre: [2.81, 49.905], becquincourt: [2.822, 49.91],
  assevillers: [2.842, 49.895], herbecourt: [2.855, 49.92], flaucourt: [2.87, 49.915], feuilleres: [2.845, 49.94], biaches: [2.912, 49.928], la_maisonette: [2.915, 49.92],
  barleux: [2.89, 49.888], peronne: [2.935, 49.93], curlu: [2.818, 49.975], hem: [2.845, 49.968], clery: [2.885, 49.966], hardecourt: [2.815, 49.99],
  maricourt: [2.785, 49.98], maurepas: [2.85, 49.99], montauban: [2.78, 50.005], carnoy: [2.755, 49.985], mametz: [2.737, 49.995], fricourt: [2.715, 49.997],
  la_boisselle: [2.69, 50.02], ovillers: [2.69, 50.033], thiepval: [2.688, 50.057], st_pierre_divion: [2.675, 50.074], beaucourt: [2.69, 50.088],
  beaumont_hamel: [2.655, 50.086], auchonvillers: [2.63, 50.08], serre: [2.662, 50.103], hebuterne: [2.632, 50.125], gommecourt: [2.648, 50.142], foncquevillers: [2.626, 50.15],
  contalmaison: [2.735, 50.028], mametz_wood: [2.752, 50.026], bernafay: [2.795, 50.012], guillemont: [2.826, 50.016], longueval_s: [2.80, 50.026], longueval_n: [2.80, 50.033],
  delville: [2.812, 50.03], bazentin_le_grand: [2.77, 50.032], bazentin_le_petit: [2.765, 50.042], high_wood: [2.78, 50.052], pozieres: [2.725, 50.04],
  mouquet_farm: [2.71, 50.058], ginchy: [2.835, 50.025], combles: [2.865, 50.01], morval: [2.87, 50.035], lesboeufs: [2.86, 50.045], gueudecourt: [2.84, 50.06],
  flers: [2.82, 50.055], martinpuich: [2.765, 50.055], courcelette: [2.745, 50.062], eaucourt: [2.79, 50.07], le_sars: [2.776, 50.071], butte: [2.795, 50.086],
  le_transloy: [2.89, 50.065], sailly_saillisel: [2.92, 50.04], bouchavesnes: [2.922, 49.985], rancourt: [2.905, 50.008], stuff_redoubt: [2.71, 50.068],
  schwaben: [2.684, 50.066], grandcourt: [2.71, 50.083], estrees: [2.825, 49.88],
};
const pick = (...ks) => Object.fromEntries(ks.map(k => { if (!P[k]) throw new Error(`no place ${k}`); return [k, P[k]]; }));
const ALWAYS_G = ['berlin', 'brussels', 'lille', 'metz', 'mulhouse', 'colmar', 'luxembourg', 'mezieres', 'saint_quentin', 'noyon', 'laon', 'montfaucon', 'etain', 'bapaume', 'cambrai', 'douai', 'vimy', 'dixmude', 'saint_mihiel', 'consenvoye', 'flabas'];
const ALWAYS_F = ['paris', 'amiens', 'albert', 'arras', 'reims', 'soissons', 'compiegne', 'nancy', 'luneville', 'belfort', 'thann', 'verdun', 'bar_le_duc', 'souilly', 'chantilly', 'les_eparges', 'avocourt', 'esnes', 'chattancourt', 'fort_souville', 'tavannes', 'marre', 'lihons', 'foucaucourt', 'maricourt', 'carnoy', 'auchonvillers', 'hebuterne', 'foncquevillers'];

const GERMAN = { family: 'german', name: 'Germany and the land it held' }, FRENCH = { family: 'french', name: 'France', clip: ['France'] };
const stage = (date, verdun, somme, g, f) => {
  z.zone(`german-${date}`, GERMAN, german(VERDUN[verdun], somme), { inside: pick(...ALWAYS_G, ...g), outside: pick(...ALWAYS_F, ...f) });
  z.zone(`france-${date}`, FRENCH, french(VERDUN[verdun], somme), { inside: pick(...ALWAYS_F, ...f), outside: pick(...ALWAYS_G.filter(k => !['berlin', 'brussels', 'luxembourg'].includes(k)), ...g) });
};
// the Somme before 1 July, and the Verdun line of each stage
const S15G = ['dompierre', 'becquincourt', 'curlu', 'montauban', 'mametz', 'fricourt', 'la_boisselle', 'ovillers', 'thiepval', 'beaumont_hamel', 'serre', 'gommecourt', 'peronne'];
const S15F = [];
const V25G = ['vacherauville', 'louvemont', 'cote_347', 'fort_douaumont', 'bezonvaux', 'hardaumont', 'samogneux', 'brabant', 'ornes', 'beaumont', 'haumont'];
const L15F = ['forges', 'regneville', 'cumieres', 'bethincourt', 'malancourt', 'haucourt', 'cote_304', 'cote_265', 'cote_295', 'bois_des_corbeaux'];

stage('1915', 'r15', SOMME15, [...S15G], ['brabant', 'samogneux', 'bois_des_caures', 'beaumont', 'herbebois', 'ornes', 'haumont', 'fort_douaumont', 'louvemont', ...L15F]);
stage('1916-02-23', 'r23', SOMME15, [...S15G, 'brabant', 'haumont', 'bois_des_caures'], ['samogneux', 'beaumont', 'herbebois', 'ornes', 'fort_douaumont', ...L15F]);
stage('1916-02-24', 'r24', SOMME15, [...S15G, 'brabant', 'haumont', 'bois_des_caures', 'beaumont', 'herbebois', 'bois_des_fosses', 'caurieres'], ['samogneux', 'ornes', 'louvemont', 'fort_douaumont', ...L15F]);
stage('1916-02-25', 'r25', SOMME15, [...S15G, ...V25G], ['cote_du_poivre', 'douaumont_village', 'fort_vaux', 'moulainville', 'thiaumont', ...L15F]);
stage('1916-03-19', 'r19', SOMME15, [...S15G, ...V25G, 'douaumont_village', 'forges', 'regneville', 'bois_des_corbeaux', 'cote_265'], ['cote_du_poivre', 'fort_vaux', 'thiaumont', 'cote_295', 'cumieres', 'bethincourt', 'malancourt', 'cote_304']);
stage('1916-04-09', 'r09', SOMME15, [...S15G, ...V25G, 'douaumont_village', 'forges', 'bois_des_corbeaux', 'cote_265', 'bethincourt', 'malancourt', 'haucourt'], ['cote_du_poivre', 'fort_vaux', 'cote_295', 'cumieres', 'cote_304']);
const L31G = ['forges', 'bois_des_corbeaux', 'cote_265', 'cote_295', 'cumieres', 'bethincourt', 'malancourt', 'haucourt', 'cote_304'];
stage('1916-05-31', 'r31', SOMME15, [...S15G, ...V25G, 'douaumont_village', ...L31G], ['cote_du_poivre', 'fort_vaux', 'thiaumont']);
stage('1916-06-07', 'r07', SOMME15, [...S15G, ...V25G, 'douaumont_village', 'fort_vaux', ...L31G], ['cote_du_poivre', 'thiaumont', 'fleury']);
const V625G = [...V25G, 'douaumont_village', 'fort_vaux', 'thiaumont', 'froidterre', 'fleury', ...L31G];
stage('1916-06-25', 'r625', SOMME15, [...S15G, ...V625G], ['cote_du_poivre', 'sainte_fine']);
stage('1916-07-01', 'r625', SOMME01b, [...V625G, 'fricourt', 'la_boisselle', 'ovillers', 'thiepval', 'beaumont_hamel', 'serre', 'gommecourt', 'peronne', 'herbecourt', 'contalmaison'], ['cote_du_poivre', 'sainte_fine', 'dompierre', 'becquincourt', 'assevillers', 'curlu', 'montauban', 'mametz']);
const S13F = ['dompierre', 'becquincourt', 'assevillers', 'herbecourt', 'flaucourt', 'feuilleres', 'biaches', 'la_maisonette', 'curlu', 'hem', 'hardecourt', 'montauban', 'mametz', 'fricourt', 'la_boisselle', 'contalmaison', 'mametz_wood', 'bernafay'];
const S13G = ['barleux', 'peronne', 'clery', 'estrees', 'guillemont', 'thiepval', 'beaumont_hamel', 'serre', 'gommecourt', 'mouquet_farm', 'pozieres'];
stage('1916-07-13', 'r625', SOMME13, [...V625G, ...S13G, 'longueval_s', 'bazentin_le_grand', 'bazentin_le_petit', 'delville', 'high_wood'], ['cote_du_poivre', 'sainte_fine', ...S13F]);
stage('1916-07-14', 'r625', SOMME14, [...V625G, ...S13G, 'longueval_n', 'delville', 'high_wood'], ['cote_du_poivre', 'sainte_fine', ...S13F, 'longueval_s', 'bazentin_le_grand', 'bazentin_le_petit']);
stage('1916-07-20', 'r625', SOMME20, [...V625G, ...S13G, 'high_wood'], ['cote_du_poivre', 'sainte_fine', ...S13F, 'longueval_s', 'longueval_n', 'delville', 'bazentin_le_grand', 'bazentin_le_petit']);
const V829G = V625G.filter(k => k !== 'fleury');
const S29F = [...S13F, 'longueval_s', 'longueval_n', 'delville', 'bazentin_le_grand', 'bazentin_le_petit'];
stage('1916-08-29', 'r829', SOMME29, [...V829G, ...S13G.filter(k => k !== 'pozieres'), 'high_wood', 'ginchy'], ['cote_du_poivre', 'fleury', ...S29F, 'pozieres']);
const S12F = [...S29F, 'pozieres', 'guillemont', 'ginchy', 'clery', 'bouchavesnes', 'chilly', 'soyecourt'];
stage('1916-09-12', 'r829', SOMME912, [...V829G, 'barleux', 'peronne', 'high_wood', 'flers', 'martinpuich', 'courcelette', 'combles', 'morval', 'thiepval', 'mouquet_farm', 'beaumont_hamel', 'serre'], ['cote_du_poivre', 'fleury', ...S12F]);
stage('1916-09-15', 'r829', SOMME915, [...V829G, 'barleux', 'peronne', 'combles', 'morval', 'lesboeufs', 'gueudecourt', 'thiepval', 'mouquet_farm', 'beaumont_hamel', 'serre'], ['cote_du_poivre', 'fleury', ...S12F, 'flers', 'martinpuich', 'courcelette', 'high_wood']);
const S28F = [...S12F, 'flers', 'martinpuich', 'courcelette', 'high_wood', 'combles', 'morval', 'lesboeufs', 'gueudecourt', 'thiepval', 'mouquet_farm'];
stage('1916-09-28', 'r829', SOMME928, [...V829G, 'barleux', 'peronne', 'eaucourt', 'le_sars', 'stuff_redoubt', 'schwaben', 'st_pierre_divion', 'beaumont_hamel', 'serre'], ['cote_du_poivre', 'fleury', ...S28F]);
const S10F = [...S28F, 'eaucourt', 'le_sars', 'schwaben', 'stuff_redoubt'];
const S10G = ['barleux', 'peronne', 'butte', 'le_transloy', 'st_pierre_divion', 'beaumont_hamel', 'beaucourt', 'serre', 'grandcourt'];
stage('1916-10', 'r829', SOMME10, [...V829G, ...S10G], ['cote_du_poivre', 'fleury', ...S10F]);
const V02G = ['vacherauville', 'louvemont', 'bezonvaux', 'hardaumont', 'samogneux', 'brabant', 'ornes', ...L31G];
const V02F = ['cote_du_poivre', 'fleury', 'thiaumont', 'froidterre', 'fort_douaumont', 'douaumont_village', 'fort_vaux', 'cote_347'];
stage('1916-11-02', 'r1102', SOMME10, [...V02G, ...S10G], [...V02F, ...S10F]);
const S18F = [...S10F, 'st_pierre_divion', 'beaumont_hamel', 'beaucourt'];
const S18G = ['barleux', 'peronne', 'butte', 'le_transloy', 'serre', 'grandcourt'];
stage('1916-11-18', 'r1102', SOMME1118, [...V02G, ...S18G], [...V02F, ...S18F]);
stage('1916-12-18', 'r1218', SOMME1118, ['samogneux', 'brabant', 'ornes', ...L31G, ...S18G], [...V02F, 'vacherauville', 'louvemont', 'bezonvaux', 'hardaumont', ...S18F]);

// ---------------------------------------------------------------------------------------------------------------
// Britain and free Belgium
const BRITAIN = z.region(z.est('the box of the map, which cuts Great Britain on the west and the north (the design: England south and east of a line from the Wash to the Solent), and the sea round England: the clip to the United Kingdom cuts it', [[-2.0, 49.9], [-1.0, 50.0], [1.0, 50.5], [1.6, 51.0], [2.0, 51.25], [2.0, 54.0], [-2.0, 54.0], [-2.0, 49.9]]));
z.zone('britain', { family: 'british', name: 'Britain', clip: ['United Kingdom'] }, BRITAIN, { inside: pick('london'), outside: pick('paris', 'dunkirk', 'ypres') });
const WEST15 = west(VERDUN.r15, SOMME15);
const FLANDERS = z.mask([[2.40, 50.60], [3.30, 50.60], [3.30, 51.40], [2.40, 51.40]]);   // a helper round western Flanders; the clip to Belgium cuts the zone
z.zone('free-belgium', { family: 'belgian', name: 'Belgium', clip: ['Belgium'] }, z.inter(WEST15, FLANDERS), { inside: pick('ypres', 'nieuport'), outside: pick('dixmude', 'brussels', 'lille', 'dunkirk', 'london') });

z.write();
