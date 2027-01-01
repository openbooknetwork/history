// The zones of ww1-west-1918: Germany and the land its armies hold in the West, one zone for the whole front at
// each date of the map design (content/ww1-west-1918/.plan/map-design.yaml), and the land the armistice has the
// German army leave. Run from the repo root:
//   node content/ww1-west-1918/.plans/zones.mjs
// It writes content/ww1-west-1918/shared/zones/<id>.geojson and the manifest content/ww1-west-1918/.plan/ground.yaml.
//
// How the zones are made. Each german zone is the German Empire in its borders of 1914 drawn as one with the land
// west of it, from the Swiss border to the North Sea, that lies behind the front of its date: union(EMPIRE, region of
// the front). The front runs from the sea in the north to the Swiss border at Pfetterhouse, and is cut into pieces
// at fixed points, so that a stretch of the front that does not move between two dates is the same line in both.
// Each zone lists its pieces north to south (FRONT below). The Netherlands and Switzerland, neutral, are taken out.
//
// Every german zone is a reconstruction (map-design.yaml): the sources give the front by places, rivers and depths,
// never as a line. A line is sourced where a claim names the villages it runs through or the river it runs along;
// the rest is the drawer's estimate between them, with its reason. The front of the winter of 1917 to 1918, which
// most zones keep somewhere, is drawn from where the sources set the armies and the places they name (Arras,
// St Quentin, La Fère, Barisis, Flesquières, Passchendaele, the Chemin des Dames, the Saint-Mihiel salient).
// Natural Earth lacks the Vesle, the Lys, the Ancre, the Selle and the Meuse in France, and no OpenStreetMap server
// answered for them: those rivers are drawn by hand through the towns on their banks.
//
// The borders of 1914 are no claim's (map-design.yaml, notes): Germany of today with the lands it lost after 1918 in
// the east and in North Schleswig, drawn by hand in few points. Alsace-Lorraine and Eupen-Malmedy lie behind the
// front on every page, so the german zones take them with the occupied land; rhineland-1918 draws them, since the
// armistice names Alsace-Lorraine and the left bank of the Rhine.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('ww1-west-1918');
const end = l => l.points.at(-1), start = l => l.points[0];

// ---------------------------------------------------------------------------------------------------------------
// The German Empire in 1914
const EASTB = z.est('the border of 1914 of the German Empire with Russia, from the Baltic north of Memel round East Prussia, West Prussia, Posen and Silesia to the Austrian border at Oderberg: no claim gives it (map-design.yaml, notes); drawn after the map of 1914 in few points', [
  [21.07, 55.87], [21.30, 55.82], [21.75, 55.62], [22.10, 55.32], [22.58, 55.07], [22.87, 54.77], [22.75, 54.63], [22.75, 54.40], [22.65, 54.10], [22.45, 53.75],
  [21.95, 53.45], [21.55, 53.47], [20.82, 53.36], [20.25, 53.18], [19.70, 53.12], [19.05, 53.10], [18.75, 53.00], [18.65, 52.87], [18.50, 52.62], [18.00, 52.35],
  [17.98, 51.72], [18.15, 51.40], [18.40, 51.15], [18.75, 50.85], [18.95, 50.55], [19.14, 50.24], [18.90, 50.02], [18.33, 49.92]]);
const EASTC = z.est('a line through Bohemia and Saxony and over the Baltic: it only closes the eastern lands of 1914, which Czechia of today and the coast cut', [end(EASTB), [17.50, 49.60], [15.00, 50.00], [14.20, 51.00], [13.80, 52.50], [13.70, 53.70], [14.00, 54.70], [21.00, 56.00], start(EASTB)]);
const EAST = z.diff(z.region(EASTB, EASTC), z.country('Czechia'));
const SCHLESWIGB = z.est('the border of 1914 with Denmark south of Ribe and Kolding, along the Kongeå to the Little Belt: no claim gives it; drawn after the map of 1914 in few points', [[8.40, 55.45], [8.70, 55.43], [9.05, 55.45], [9.35, 55.42], [9.48, 55.46], [9.70, 55.50]]);
const SCHLESWIGC = z.est('the sea round Als and a line inside Germany of today by Flensburg: it only closes North Schleswig', [end(SCHLESWIGB), [10.20, 55.20], [10.10, 54.90], [9.40, 54.70], [8.70, 54.72], [8.30, 54.90], start(SCHLESWIGB)]);
const SCHLESWIG = z.region(SCHLESWIGB, SCHLESWIGC);
const EMPIRE = z.union(z.country('Germany'), EAST, SCHLESWIG);

// ---------------------------------------------------------------------------------------------------------------
// Fixed points of the front, north to south
const P = {
  sea: [2.70, 51.18], diks: [2.855, 51.035], merckem: [2.88, 50.96], hollebeke: [2.94, 50.79], voormezele: [2.87, 50.815], ploeg: [2.875, 50.725],
  armentieres: [2.86, 50.675], givenchy: [2.77, 50.525], scarpe: [2.91, 50.30], monchy: [2.92, 50.265], gouzeaucourt: [3.13, 50.05], barisis: [3.36, 49.57],
  berry: [3.90, 49.405], betheny: [4.06, 49.285], auberive: [4.42, 49.205], brieulles: [5.19, 49.34], samogneux: [5.31, 49.28], bezonvaux: [5.48, 49.20],
  haudiomont: [5.56, 49.11], pam: [6.06, 48.925], swiss: [7.165, 47.50],
  sailly: [2.59, 49.925], hangard: [2.505, 49.83], montdidier: [2.53, 49.645], noyon: [3.00, 49.555], albert: [2.625, 49.995], thourotte: [2.88, 49.47],
  fontenoy: [3.18, 49.40], chthierry: [3.385, 49.035], jaulgonne: [3.53, 49.085], verneuil: [3.76, 49.085], ham: [3.07, 49.74], vailly: [3.52, 49.41],
  arleux: [3.10, 50.28], vendhuile: [3.19, 50.01], stquentin: [3.25, 49.85], lafere: [3.35, 49.67], crevecoeur: [3.25, 50.10], stqe: [3.33, 49.85],
  zeeland: [3.55, 51.36], tournai: [3.36, 50.61], guisew: [3.61, 49.90], porcien: [4.25, 49.53], vouziers: [4.70, 49.40], guisee: [3.71, 49.90],
  sedan: [4.95, 49.72], zeeland2: [3.80, 51.30], charleville: [4.72, 49.80],
};

// The North: the coast to Givenchy
const N1A = z.est('the front of the winter of 1917 to 1918 from the sea at Nieuport along the Yser to Diksmuide, which the Germans held (map-design.yaml, land of german-1918-03); no claim names the river', [P.sea, [2.74, 51.145], [2.78, 51.12], [2.82, 51.08], P.diks]);
const N1B = z.est('the front from Diksmuide to Merckem, where the Belgians held (030.18), Houthulst Forest German (030.18)', [P.diks, [2.86, 51.00], P.merckem]);
const N2_MAR = z.est('the front of the winter of 1917 to 1918 round the Ypres salient, the Passchendaele ground British until April 1918 (030.16, 030.17); no source gives the line', [P.merckem, [2.95, 50.94], [2.99, 50.93], [3.035, 50.905], [3.045, 50.88], [3.02, 50.85], [3.00, 50.83], [2.97, 50.81], P.hollebeke]);
const N3_MAR = z.est('the front of the winter of 1917 to 1918 from Hollebeke by Messines, Armentières and Neuve-Chapelle to Givenchy, Messines and Armentières British until April (030.2, 030.12, 030.13); no source gives the line', [P.hollebeke, [2.92, 50.775], [2.915, 50.765], [2.93, 50.745], [2.93, 50.71], [2.91, 50.68], [2.89, 50.65], [2.85, 50.62], [2.80, 50.585], [2.77, 50.55], P.givenchy]);
const N3_APR11 = z.est('the front after the first break on the Lys, 9 to 11 April: Messines (030.13), Armentières and Estaires (030.12) taken, up to 8 km deep on 15 km, Bailleul and Merville still British; no source gives the line', [P.hollebeke, [2.895, 50.785], [2.88, 50.765], [2.86, 50.76], [2.85, 50.735], [2.855, 50.715], [2.83, 50.70], [2.78, 50.70], [2.72, 50.67], [2.70, 50.645], [2.68, 50.61], [2.67, 50.575], [2.72, 50.535], P.givenchy]);
const N2_APR29 = z.src('030.16', [P.merckem, [2.87, 50.925], [2.86, 50.895], [2.905, 50.855], [2.915, 50.835], P.voormezele]);   // back to Ypres and the Yser canal, the Belgians conforming at Merckem
const N3_APR29 = z.est('the front of the Lys salient at its greatest: the Kemmelberg and the Scherpenberg taken (030.21), Bailleul (030.16) and Merville (030.15) taken, the line stopped before Nieppe Forest and Hinges Ridge (030.15), Hazebrouck about 10 km behind it (030.5); no source gives the line', [P.voormezele, [2.83, 50.80], [2.765, 50.795], [2.745, 50.78], [2.69, 50.745], [2.66, 50.72], [2.645, 50.695], [2.63, 50.67], [2.62, 50.645], [2.565, 50.60], [2.63, 50.57], [2.67, 50.555], P.givenchy]);
const N3A_SEP8 = z.est('the front once the Lys salient was given up, by September 1918: the Flanders attack of 28 September starts from the old front at Ypres and Messines (060.26), so the line is drawn back to the front of the winter by Wytschaete and Wulverghem; no claim gives the day or the line', [P.voormezele, [2.87, 50.785], [2.86, 50.755], P.ploeg]);
const N3B1 = z.est('the front west of Armentières, which the Germans held until October; no source gives the line', [P.ploeg, [2.85, 50.70], P.armentieres]);
const N3B2 = z.est('the front of the winter of 1917 to 1918 from Armentières by Neuve-Chapelle to Givenchy, to which the Germans went back once the Lys salient was given up; no source gives the line', [P.armentieres, [2.85, 50.645], [2.80, 50.62], [2.79, 50.585], [2.765, 50.55], P.givenchy]);
const N2_SEP29 = z.src('060.26', [P.merckem, [2.99, 50.985], [3.00, 50.93], [3.035, 50.905], [3.04, 50.845], [3.02, 50.82], [2.985, 50.81], [2.965, 50.80], P.hollebeke]);   // Houthulst Forest, Zonnebeke, Becelaere, Kruiseecke, Zandvoorde, Kortewilde
const N3A_SEP29 = z.src('060.26', [P.hollebeke, [2.905, 50.765], [2.905, 50.73], P.ploeg]);   // the Wytschaete-Hollebeke ridge, Messines and St Yves
const N12_OCT2 = z.src('060.27', [P.diks, [2.89, 51.035], [3.015, 50.975], [3.075, 50.89]]);   // the Belgians east of the line Diksmuide-Staden-Moorslede
const N_OCT2B = z.est('the front from Moorslede by Dadizeele and Terhand, taken on 29 September (060.27), to the Lys at Comines; no source gives the line', [end(N12_OCT2), [3.10, 50.85], [3.06, 50.815], [3.005, 50.77]]);
const LYS = z.est('the Lys from Comines up to Armentières, its left bank taken up to Comines by 1 October (060.27): Natural Earth lacks the river and no OpenStreetMap server answered, so it is drawn through the towns on its banks, Warneton and Frelinghien', [end(N_OCT2B), [2.95, 50.755], [2.93, 50.715], [2.90, 50.70], [2.87, 50.70], P.armentieres]);

// Artois: Givenchy to the Scarpe east of Arras
const ARTOIS = z.est('the front of the winter of 1917 to 1918 from Givenchy by Loos and west of Lens, east of Vimy Ridge, which the British held (020.32), to the Scarpe east of Arras; no source gives the line', [P.givenchy, [2.80, 50.48], [2.80, 50.44], [2.80, 50.40], [2.83, 50.37], [2.86, 50.34], [2.885, 50.325], P.scarpe]);
const SCARPE_MONCHY = z.est('the front east of Arras, the northern end of the attack front (010.9) and of the Third Army (010.17), almost as it was on 21 March after Mars (020.31, 020.32); no source gives the line', [P.scarpe, [2.925, 50.285], P.monchy]);

// The front of the Third and Fifth Armies, from Arras round St Quentin to Barisis
const C_MAR = z.est('the front of the winter of 1917 to 1918 from Arras round the Flesquières salient to Gouzeaucourt: the Third Army from Arras to the salient (010.17, 020.3), the salient left by the battle of Cambrai (010.9); no source gives the line', [P.monchy, [2.90, 50.20], [2.94, 50.18], [3.06, 50.15], [3.10, 50.13], [3.13, 50.13], [3.19, 50.09], [3.14, 50.06], P.gouzeaucourt]);
const C_MAR2 = z.est('the British line of the winter in an arc round St Quentin to the French at Barisis (010.18, 020.3), St Quentin and La Fère German (010.9); no source gives the line', [P.gouzeaucourt, [3.14, 49.99], [3.17, 49.95], [3.18, 49.91], [3.22, 49.87], [3.23, 49.84], [3.27, 49.80], [3.30, 49.78], [3.35, 49.75], [3.355, 49.71], [3.345, 49.68], [3.34, 49.62], P.barisis]);
const C_MAR23 = z.est('the front on the evening of 23 March: the Flesquières salient still held (020.13), the Germans over the Somme south of Péronne (020.14) and over the Crozat canal at Jussy and beyond, Aubigny, Brouchy and Cugny taken (020.16); no source gives the line', [P.gouzeaucourt, [3.09, 50.02], [3.00, 49.99], [2.97, 49.95], [2.92, 49.93], [2.90, 49.88], [2.91, 49.82], [3.00, 49.77], [3.04, 49.745], [3.06, 49.71], [3.10, 49.67], [3.17, 49.645], [3.22, 49.62], [3.29, 49.595], P.barisis]);
const C_MAR25 = z.est('the front on the night of 25 March: the Third Army back beyond the Ancre (020.23), Bapaume taken (020.20), Albert and Bray still British until the 26th (020.29, 020.30), Roye French until early on the 26th (020.29), Nesle and Noyon drawn inside as the southern edge runs from the Crozat canal, crossed by 23 March (020.16), towards Roye, though no source read gives the day either fell; the line of 24 March by Curlu, the Bazentins and High Wood (020.19) lies behind it. Natural Earth lacks the Ancre; no source gives the line', [P.monchy, [2.83, 50.21], [2.76, 50.15], [2.73, 50.09], [2.70, 50.06], [2.66, 50.03], [2.67, 50.00], [2.69, 49.97], [2.73, 49.94], [2.80, 49.92], [2.84, 49.85], [2.82, 49.80], [2.83, 49.72], [2.90, 49.66], [2.97, 49.60], P.noyon]);
const R1A = z.est('the front from Arras to Albert from 26 March: Arras and Vimy Ridge still British (020.32), the line held at Colincamps on the line Hamel-Serre (020.28), Albert given up in the night of 26 to 27 March (020.29); no source gives the line', [P.monchy, [2.80, 50.22], [2.71, 50.14], [2.64, 50.13], [2.625, 50.09], [2.64, 50.05], [2.63, 50.02], P.albert]);
const R1B = z.est('the front from Albert to the Somme near Sailly-le-Sec, Bray and the Somme crossings given up on the 26th (020.30); no source gives the line', [P.albert, [2.62, 49.97], [2.625, 49.95], P.sailly]);
const S_MAR27 = z.est('the front south of the Somme on 27 and 28 March: the British round Rosières (020.30), Roye taken and the Germans on the Bouchoir-Guerbigny line (020.29), Montdidier taken on the 27th (020.29), about 60 km from St Quentin (020.33); no source gives the line', [P.sailly, [2.64, 49.87], [2.73, 49.815], [2.72, 49.78], [2.68, 49.75], [2.60, 49.70], P.montdidier]);
const S_APR5 = z.est('the front of 5 April south of the Somme: Hamel German (020.35, 020.37), Villers-Bretonneux held (020.38), Hangard Wood lost (020.35); no source gives the line', [P.sailly, [2.565, 49.90], [2.555, 49.875], P.hangard]);
const S_JUL4 = z.est('the front after Hamel, 4 July: Hamel, Vaire Wood and Hamel Wood lost, about 2 km on about 6 km (040.4), Hamel about 3 km north-east of Villers-Bretonneux (040.18); no source gives the line', [P.sailly, [2.61, 49.912], [2.60, 49.893], [2.595, 49.875], [2.56, 49.862], P.hangard]);
const AVRE = z.est('the front from Hangard along the Avre to Montdidier, the German progress towards Amiens at its furthest (030.6), Moreuil German until 8 August (050.17); no claim names the Avre as the line and Natural Earth lacks it', [P.hangard, [2.48, 49.79], [2.47, 49.765], [2.45, 49.735], [2.46, 49.69], [2.48, 49.665], P.montdidier]);
const MON_NOYON = z.est('the front from Montdidier to the Oise south of Noyon, the southern edge of the salient won in March: Montdidier (020.29) and the area of about 3,100 square kilometres (020.41); no source gives the line', [P.montdidier, [2.65, 49.60], [2.80, 49.585], [2.90, 49.57], P.noyon]);
const OISE_BARISIS = z.est('the French line south of the Oise from Noyon to Barisis, where the British front of March met the French (010.17); no source gives it', [P.noyon, [3.10, 49.555], [3.20, 49.575], [3.28, 49.595], [3.33, 49.595], P.barisis]);

// The Chemin des Dames and Reims
const AIL1 = z.est('the front of the winter of 1917 to 1918 north of the Chemin des Dames, which the French held (030.25), along the Ailette to Berry-au-Bac; no source gives the line', [P.barisis, [3.40, 49.53], [3.48, 49.51], [3.58, 49.49], [3.68, 49.47], [3.78, 49.455], [3.86, 49.425], P.berry]);
const AIL2 = z.est('the front of the winter of 1917 to 1918 from Berry-au-Bac north of Reims, which stayed French (030.27); no source gives the line', [P.berry, [3.95, 49.36], [3.99, 49.325], [4.04, 49.29], P.betheny]);

// The salient of the Aisne and the Matz
const MATZ = z.est('the front after the Matz, 9 to 12 June: about 9 miles deep on about 23 miles between Montdidier and Noyon along the Matz, halted short of Compiègne (030.43); no source gives the line', [P.montdidier, [2.60, 49.565], [2.62, 49.525], [2.66, 49.505], [2.79, 49.495], [2.85, 49.475], P.thourotte]);
const OISE_TN = z.est('the Oise from Thourotte up to Noyon, the edge between the Matz and the salient of the Aisne; no claim names it, and Natural Earth gives the river only as part of a line it calls the Aire', [P.thourotte, [2.92, 49.505], [2.96, 49.535], P.noyon]);
const W6A = z.est('the west face of the salient of the Aisne from Noyon to the Aisne at Fontenoy, the salient running from west of Reims to Noyon (040.23), Soissons inside it; no source gives the line', [P.noyon, [3.02, 49.51], [3.08, 49.485], [3.13, 49.44], P.fontenoy]);
const W6B = z.est('the west face of the salient from the Aisne to the woods north of Château-Thierry, Soissons inside it (040.23), a 40 km break between Reims and Soissons (030.27); no source gives the line', [P.fontenoy, [3.13, 49.36], [3.12, 49.30], [3.15, 49.25], [3.18, 49.20], [3.17, 49.14], [3.22, 49.10], [3.287, 49.091]]);
const BELLEAU = z.src('030.37', [[3.287, 49.091], [3.281, 49.076], [3.287, 49.062], [3.315, 49.062], [3.345, 49.036]]);   // the German line from Vaux to Bouresches and Belleau, Belleau Wood German from 1 June: west of the wood
const VAUX_CT = z.est('the front from south of Vaux, which fell on 1 June (030.37), to the Marne at Château-Thierry, which fell the same day (030.37, 030.50); no source gives the line', [end(BELLEAU), [3.348, 49.025], [3.365, 49.026], P.chthierry]);
const W6B_JUL4 = z.est('the west face after Belleau Wood and Vaux were lost: Belleau Wood cleared by the Marines on 26 June (030.39), Vaux taken on 1 July (040.53); no source gives the line', [end(W6B), [3.29, 49.085], [3.315, 49.07], [3.355, 49.04], P.chthierry]);
const MARNE1 = z.src('030.30', z.feature('marne'), P.chthierry, P.jaulgonne);   // halted at the Marne, Château-Thierry on it (040.23)
const MARNE2 = z.src('030.30', z.feature('marne'), P.jaulgonne, P.verneuil);
const BRIDGEHEAD = z.est('the bridgehead south of the Marne either side of Dormans, about 6 km deep and 14 km wide (040.33); its outline is no source\'s', [P.jaulgonne, [3.55, 49.04], [3.62, 49.015], [3.70, 49.02], [3.75, 49.05], P.verneuil]);
const E6 = z.est('the east face of the salient from the Marne to just west of Reims, which stayed French (040.23, 030.27); no source gives the line', [P.verneuil, [3.80, 49.13], [3.87, 49.19], [3.93, 49.24], [3.97, 49.26], [4.015, 49.285], P.betheny]);
const W_JUL19A = z.est('the front west of Soissons on the evening of 19 July, from the Aisne to the line of villages; no source gives it', [P.fontenoy, [3.26, 49.39], [3.28, 49.36], [3.316, 49.33]]);
const W_JUL19 = z.src('040.43', [[3.316, 49.33], [3.305, 49.31], [3.298, 49.297], [3.302, 49.265]]);   // Berzy-le-Sec, Visigneux, Charentigny, Tigny
const W_JUL19B = z.est('the front from Tigny back to Château-Thierry on 19 July, the troops south of the Marne ordered back the night before (040.42); no source gives the line', [end(W_JUL19), [3.28, 49.23], [3.27, 49.17], [3.30, 49.10], [3.36, 49.06], P.chthierry]);
const AISNE_AUG = z.src('040.48', z.feature('aisne'), P.fontenoy, [3.49, 49.395]);   // the Germans on the Aisne, Soissons lost on 2 August (040.47)
const VESLE = z.est('the Vesle from its mouth at Condé to Reims, the front of 6 August straight along it from Soissons to Reims (040.48): Natural Earth lacks the river and no OpenStreetMap server answered, so it is drawn through Braine, Bazoches, Fismes, Jonchery and Muizon', [end(AISNE_AUG), [3.53, 49.345], [3.615, 49.32], [3.685, 49.31], [3.82, 49.29], [3.89, 49.275], [3.98, 49.255]]);
const REIMS_N = z.est('the front round the north-west of Reims, which stayed French, to the front of the winter at Bétheny; no source gives it', [end(VESLE), [4.00, 49.27], [4.02, 49.285], P.betheny]);

// Amiens and the Hundred Days
const N_AUG8 = z.est('the front north of the Somme on 8 August: about 3 km gained by the British (050.16), held short of the Chipilly spur, which stayed German (050.12, 050.24); no source gives the line', [P.albert, [2.65, 49.96], [2.65, 49.935], [2.645, 49.918]]);
const SOMME_CHIP = z.src('050.24', z.feature('somme'), [2.645, 49.918], [2.70, 49.905]);   // the Chipilly spur north of the river German, the Australians south of it
const S_AUG8 = z.est('the front of the evening of 8 August south of the Somme: the Australians about 11 km, the Canadians about 13 km and the French about 8 km forward (050.16), Moreuil, Mézières and Fresnoy taken, the French IX Corps stopped on the Avre (050.17); no source gives the line', [end(SOMME_CHIP), [2.71, 49.86], [2.69, 49.82], [2.65, 49.79], [2.62, 49.765], [2.58, 49.74], [2.545, 49.71], P.montdidier]);
const AUG12 = z.est('the front of 9 to 20 August: the Chipilly spur and Gressaire Wood lost (050.24), about 12 miles gained in all (050.27), the Germans leaving the south of the salient won in March (050.25), Montdidier drawn as lost after the page plan, which no claim gives; no source gives the line', [P.albert, [2.66, 49.95], [2.68, 49.925], [2.73, 49.88], [2.77, 49.83], [2.77, 49.79], [2.72, 49.75], [2.70, 49.72], [2.72, 49.65], [2.72, 49.61], [2.80, 49.585], [2.87, 49.50], P.thourotte]);
const AUG29 = z.est('the front of 21 to 30 August: the front east of Arras pushed back by the Canadian Corps from the 26th (050.42), Albert taken on the 22nd (050.29) and Bapaume on the 29th (050.32), the German Second Army falling back by nightly retreats (050.33) towards the Somme; no source gives the line', [P.scarpe, [2.95, 50.27], [2.93, 50.23], [2.92, 50.18], [2.88, 50.10], [2.87, 50.06], [2.86, 50.01], [2.89, 49.955]]);
const SOMME_AUG = z.src('050.36', z.feature('somme'), [2.89, 49.955], P.ham);   // the Somme line, Mont Saint-Quentin its key
const HAM_NOYON = z.est('the front from Ham to the Oise east of Noyon, drawn as the Germans leave the salient won in March (050.25, 050.45); no claim gives the line or the day Noyon fell', [P.ham, [3.07, 49.65], [3.05, 49.59], P.noyon]);
const SEP3 = z.est('the front of 31 August to 3 September: the Drocourt-Quéant line broken between Drocourt and Quéant (050.41, 050.42), Mont Saint-Quentin and Péronne lost (050.36, 050.38) and the Somme line given up (050.40); no source gives the line', [P.scarpe, [2.97, 50.30], [3.02, 50.26], [3.03, 50.20], [3.04, 50.12], [3.00, 50.02], [2.96, 49.95], [2.965, 49.925], [2.98, 49.87], [3.03, 49.80], P.ham]);
// the Hindenburg Line
const H1 = z.est('the front from the Scarpe to the Sensée at Arleux after the Drocourt-Quéant line was broken, the retreat to the Hindenburg Line ordered from the Scarpe to the Vesle (050.45); no source gives the line', [P.scarpe, [2.97, 50.30], [3.05, 50.27], P.arleux]);
const H2 = z.est('the Hindenburg Line along the Canal du Nord from Arleux to Mœuvres and Havrincourt (060.16), then to Gouzeaucourt; no source gives the line', [P.arleux, [3.09, 50.21], [3.07, 50.195], [3.065, 50.15], [3.09, 50.11], [3.12, 50.07], P.gouzeaucourt]);
const H3A = z.est('the outposts of the Hindenburg Line from Gouzeaucourt by Épehy to Vendhuile, above the Bellicourt Tunnel (060.30); no source gives the line', [P.gouzeaucourt, [3.14, 49.99], P.vendhuile]);
const H3B = z.est('the outposts of the Hindenburg Line west of the St Quentin Canal from Vendhuile to St Quentin, the main trenches west of the canal at the tunnel and east of it at the cutting (060.30); no source gives the line', [P.vendhuile, [3.215, 49.96], [3.225, 49.92], [3.21, 49.87], P.stquentin]);
const H4 = z.est('the Hindenburg Line from St Quentin to La Fère (050.45 has the retreat from the Scarpe to the Vesle; the line of 21 March ran by St Quentin and La Fère, 010.9); no source gives the line', [P.stquentin, [3.28, 49.78], [3.33, 49.72], P.lafere]);
const H5 = z.est('the front from La Fère by Coucy and Laffaux to the Aisne at the mouth of the Vesle, after the retreat to the Hindenburg Line ordered from the Scarpe to the Vesle (050.45), the Vesle front east of it still held, the salient reduced to a sliver between the Chemin des Dames and the Vesle; no source gives the line', [P.lafere, [3.33, 49.60], [3.32, 49.52], [3.43, 49.45], end(AISNE_AUG)]);
const CDN = z.est('the front after the Canal du Nord, 27 September: across the canal between Sains-lès-Marquion and Mœuvres (060.15), Bourlon Wood taken (060.19), nearly 8 km on the first day (060.20); no source gives the line', [P.arleux, [3.12, 50.25], [3.15, 50.22], [3.165, 50.18], [3.15, 50.13], [3.14, 50.09], P.gouzeaucourt]);
const H3B_SEP29 = z.est('the front after 29 September on the St Quentin Canal: the main Hindenburg Line broken at Bellicourt and Nauroy (060.43), Riqueval and Bellenglise (060.45), the 27th Division short of its objectives to the north (060.42); no source gives the line', [P.vendhuile, [3.23, 49.985], [3.27, 49.965], [3.285, 49.95], [3.275, 49.91], [3.245, 49.875], P.stquentin]);
const CAMBRAI = z.est('the front round Cambrai by 1 October, the main defences round the town overrun (060.20); no source gives the line', [P.arleux, [3.16, 50.265], [3.21, 50.235], [3.245, 50.205], [3.21, 50.185], [3.205, 50.16], [3.18, 50.12], [3.21, 50.105], P.crevecoeur]);
const BR2 = z.est('the front of 2 October, the breach in the Hindenburg Line 17 km wide and the Beaurevoir Line attacked (060.48), St Quentin given up; no source gives the line', [P.crevecoeur, [3.24, 50.04], [3.25, 50.01], [3.31, 49.95], [3.32, 49.92], P.stqe]);
const BR5 = z.est('the front of 5 October, the whole depth of the Hindenburg defences passed on about 30 km (060.50), Montbrehain and Beaurevoir taken (060.49); no source gives the line', [P.crevecoeur, [3.30, 50.06], [3.34, 50.015], [3.375, 49.965], [3.36, 49.92], P.stqe]);
const STQ_LAFERE = z.est('the front from east of St Quentin to La Fère in the first days of October; no source gives the line', [P.stqe, [3.36, 49.78], [3.36, 49.72], P.lafere]);
const OCT10A = z.est('the front of 8 to 16 October north-east of Cambrai: Cambrai lost (070.23), Naves and Thun-Saint-Martin freed and the Canadians dug in north-east of the town (070.26); no source gives the line', [P.arleux, [3.16, 50.265], [3.28, 50.245], [3.315, 50.23], [3.33, 50.20], [3.40, 50.21], [3.48, 50.225]]);
const SELLE = z.est('the Selle from Haussy up to Le Cateau and its source, the Germans just east of it by 11 October (070.26): Natural Earth lacks the river and no OpenStreetMap server answered, so it is drawn through Haussy, Solesmes, Briastre, Le Cateau and Saint-Souplet', [end(OCT10A), [3.50, 50.18], [3.49, 50.15], [3.545, 50.10], [3.53, 50.05], [3.53, 50.02]]);
const OCT10B = z.est('the front of 8 to 16 October from the head of the Selle to the Oise and La Fère; no source gives the line', [end(SELLE), [3.47, 49.98], [3.46, 49.92], [3.50, 49.84], [3.46, 49.80], [3.37, 49.74], P.lafere]);
// October and November: the front from the Dutch border
const OCT25A1 = z.est('the front at the end of October from the Dutch border to the Lys at Deinze and the Scheldt west of Tournai, the north of France and the Belgian coast given up as the German armies went back towards the Metz-Bruges railway (070.25, 070.31); no claim places the line', [P.zeeland, [3.58, 51.25], [3.60, 51.15], [3.62, 51.07], [3.53, 50.985], [3.42, 50.90], [3.38, 50.85], [3.45, 50.78], [3.40, 50.70], P.tournai]);
const OCT25A2 = z.est('the front at the end of October from the Scheldt to the Sambre-Oise canal: Valenciennes German, Denain taken on the 19th (070.29), the Canadians round Valenciennes to the north (070.30), the Selle crossed and Le Cateau taken (070.28), the canal about 5 miles east of the Selle (070.31); no source gives the line', [P.tournai, [3.39, 50.52], [3.43, 50.45], [3.48, 50.36], [3.44, 50.33], [3.50, 50.27], [3.56, 50.22], [3.59, 50.15], [3.60, 50.10], [3.62, 50.07], [3.635, 50.02], [3.64, 49.96], P.guisew]);
const OCT25B = z.est('the front at the end of October from Guise to the Aisne, the French on the left of the Americans advanced about 32 km to the river (070.20); no source gives the line', [P.guisew, [3.58, 49.82], [3.62, 49.70], [3.75, 49.715], [3.85, 49.64], [3.90, 49.575], [4.05, 49.55], P.porcien]);
const AISNE_OCT = z.src('070.20', z.feature('aisne'), P.porcien, P.vouziers);   // the French to the river Aisne by the end of October
const OCT25C = z.est('the front at the end of October between the Aisne and the Meuse: the Argonne Forest cleared (070.20), the Kriemhilde line broken (070.18) and the Côte de Châtillon taken (070.19); no source gives the line', [P.vouziers, [4.82, 49.36], [4.87, 49.35], [4.94, 49.345], [5.03, 49.34], [5.08, 49.355], [5.10, 49.37], [5.14, 49.37], P.brieulles]);
const NOV6A = z.est('the front of 1 to 10 November from the Scheldt to Guise: Valenciennes and Mont Houy lost (080.17), Le Quesnoy taken and the Forêt de Mormal cleared (080.21), the Sambre-Oise canal forced (080.19); no source gives the line', [P.tournai, [3.42, 50.52], [3.55, 50.42], [3.565, 50.36], [3.56, 50.33], [3.62, 50.29], [3.68, 50.25], [3.83, 50.21], [3.80, 50.15], [3.73, 50.12], [3.72, 50.05], P.guisee]);
const NOV6B = z.est('the front of 1 to 10 November from Guise to the Meuse at Sedan, which the French took on 6 or 7 November (080.16); no source gives the line', [P.guisee, [3.85, 49.82], [4.05, 49.75], [4.30, 49.70], [4.55, 49.68], [4.80, 49.70], P.sedan]);
const MEUSE_SB = z.est('the Meuse from Sedan up to Brieulles, the Americans on the heights over it by 4 November (080.15): Natural Earth lacks the river in France and no OpenStreetMap server answered, so it is drawn through Mouzon, Stenay and Dun', [P.sedan, [4.99, 49.69], [5.06, 49.62], [5.15, 49.55], [5.19, 49.49], [5.18, 49.43], [5.18, 49.385], P.brieulles]);
const NOV11A = z.est('the front at eleven on 11 November from the Dutch border by Ghent to the Meuse: the Canadians about 8 km north-east of Mons (080.34); the rest is no source\'s', [P.zeeland2, [3.80, 51.05], [3.85, 50.90], [3.90, 50.77], [3.85, 50.65], [3.92, 50.55], [4.03, 50.51], [4.10, 50.42], [4.05, 50.30], [4.00, 50.17], [4.05, 50.02], [4.13, 49.93], [4.40, 49.86], P.charleville]);
const NOV11B = z.est('the front at eleven on 11 November along the Meuse from Charleville to Sedan and east of the river, the Americans over the Meuse from 8 November (080.15); no source gives the line', [P.charleville, [4.80, 49.76], [4.88, 49.73], P.sedan, [5.03, 49.68], [5.13, 49.62], [5.22, 49.55], [5.25, 49.49], [5.33, 49.43], [5.40, 49.36], [5.45, 49.29], P.bezonvaux]);

// Champagne, the Argonne and Verdun
const C1 = z.est('the front of the winter of 1917 to 1918 east of Reims across Champagne to Auberive; no source gives the line', [P.betheny, [4.10, 49.265], [4.135, 49.235], [4.22, 49.22], [4.30, 49.22], [4.37, 49.225], P.auberive]);
const C23_MAR = z.est('the front of the winter of 1917 to 1918 from Auberive across Champagne and the Argonne to the Meuse north of Verdun; no source gives the line', [P.auberive, [4.55, 49.20], [4.63, 49.205], [4.76, 49.195], [4.80, 49.18], [4.88, 49.195], [4.95, 49.205], [5.03, 49.23], [5.08, 49.215], [5.14, 49.22], [5.20, 49.245], [5.27, 49.28], P.samogneux]);
const C23_SEP28 = z.est('the front of 26 and 27 September: the French about 15 km forward round Somme-Py (060.10), the Americans up to about 8 km (060.8) with Montfaucon, Baulny and Charpentry taken (060.9); no source gives the line', [P.auberive, [4.45, 49.27], [4.57, 49.305], [4.72, 49.30], [4.84, 49.27], [4.88, 49.25], [4.95, 49.265], [5.01, 49.28], [5.045, 49.285], [5.09, 49.29], [5.14, 49.285], [5.17, 49.31], P.brieulles]);
const MEUSE_BS = z.est('the Meuse from Brieulles up to Samogneux, on the front of the winter north of Verdun: Natural Earth lacks the river in France, so it is drawn through Sivry and Consenvoye', [P.brieulles, [5.23, 49.33], [5.26, 49.32], [5.29, 49.29], P.samogneux]);
const E1 = z.est('the front of the winter of 1917 to 1918 east of the Meuse north of Verdun, Beaumont and Ornes German; no source gives the line', [P.samogneux, [5.36, 49.26], [5.43, 49.24], [5.46, 49.22], P.bezonvaux]);
const E2A = z.est('the front of the winter of 1917 to 1918 on the heights of the Meuse east of Verdun; no source gives the line', [P.bezonvaux, [5.52, 49.16], P.haudiomont]);
const E2_MAR = z.est('the Saint-Mihiel salient, a rough triangle 56 km wide and 32 km deep (050.49), its tip at Saint-Mihiel, its south face from Xivray-et-Marvoisin by Limey to Pont-à-Mousson (050.52); the line between those places is no source\'s', [P.haudiomont, [5.60, 49.07], [5.51, 49.035], [5.525, 48.89], [5.565, 48.87], [5.63, 48.86], [5.73, 48.872], [5.79, 48.872], [5.90, 48.885], [5.97, 48.90], [6.02, 48.925], P.pam]);
const E2_SEP16 = z.est('the front across the base of the salient after 13 September, Vigneulles taken (050.54) and Metz not attacked (050.55), from the heights of the Meuse to the Moselle north of Pont-à-Mousson; no source gives the line', [P.haudiomont, [5.62, 49.10], [5.72, 49.08], [5.80, 49.03], [5.885, 48.975], [6.03, 48.95], P.pam]);
const LORRAINE = z.est('the front of the winter of 1917 to 1918 from the Moselle through Lorraine and the Vosges to the Swiss border (map-design.yaml, land of german-1918-03); no source gives the line', [P.pam, [6.10, 48.90], [6.25, 48.85], [6.42, 48.76], [6.60, 48.67], [6.75, 48.62], [6.90, 48.51], [6.96, 48.43], [7.03, 48.32], [7.12, 48.22], [7.17, 48.10], [7.10, 48.00], [7.19, 47.86], [7.15, 47.80], [7.16, 47.73], [7.19, 47.67], [7.18, 47.57], P.swiss]);

// The closing lines behind the front
const CLOSE = z.est('a line through Switzerland, Germany and the North Sea: it only closes the land behind the front, which the Empire, the coast and the borders of the Netherlands and Switzerland cut', [P.swiss, [7.60, 47.45], [9.00, 47.45], [9.00, 50.00], [7.40, 53.30], [6.80, 54.20]]);
const SEA_N = z.est('the open sea off the Belgian coast: the coast cuts it', [end(CLOSE), [3.50, 52.20], [2.50, 51.50], P.sea]);
const SEA_Z = z.est('the open sea off the Netherlands down to Zeeland Flanders: the coast and the Dutch border cut it', [end(CLOSE), [3.50, 52.20], [3.20, 51.60], [3.45, 51.42], P.zeeland]);
const SEA_Z2 = z.est('the open sea off the Netherlands down to Zeeland Flanders: the coast and the Dutch border cut it', [end(CLOSE), [3.50, 52.20], [3.20, 51.60], [3.45, 51.42], P.zeeland2]);

// ---------------------------------------------------------------------------------------------------------------
// The fronts, north to south
const NORTH_MAR = [N1A, N1B, N2_MAR, N3_MAR, ARTOIS];
const NORTH_APR11 = [N1A, N1B, N2_MAR, N3_APR11, ARTOIS];
const NORTH_APR29 = [N1A, N1B, N2_APR29, N3_APR29, ARTOIS];
const NORTH_SEP8 = [N1A, N1B, N2_APR29, N3A_SEP8, N3B1, N3B2, ARTOIS];
const NORTH_SEP29 = [N1A, N1B, N2_SEP29, N3A_SEP29, N3B1, N3B2, ARTOIS];
const NORTH_OCT2 = [N1A, N12_OCT2, N_OCT2B, LYS, N3B2, ARTOIS];
const AISNE_MAR = [AIL1, AIL2];
const EAST_MAR = [C1, C23_MAR, E1, E2A, E2_MAR, LORRAINE];
const EAST_SEP16 = [C1, C23_MAR, E1, E2A, E2_SEP16, LORRAINE];
const EAST_SEP28 = [C1, C23_SEP28, MEUSE_BS, E1, E2A, E2_SEP16, LORRAINE];
const SOUTH_SEP16 = [MEUSE_BS, E1, E2A, E2_SEP16, LORRAINE];
// the salient of the Aisne from the Oise to Reims, at its four states
const SAL_JUN6 = [W6A, W6B, BELLEAU, VAUX_CT, MARNE1, MARNE2, E6];
const SAL_JUL4 = [W6A, W6B, W6B_JUL4, MARNE1, MARNE2, E6];
const SAL_JUL16 = [W6A, W6B, W6B_JUL4, MARNE1, BRIDGEHEAD, E6];
const SAL_JUL19 = [W6A, W_JUL19A, W_JUL19, W_JUL19B, MARNE1, MARNE2, E6];
const SAL_AUG6 = [W6A, AISNE_AUG, VESLE, REIMS_N];
const HINDENBURG = [H1, H2, H3A, H3B, H4, H5, VESLE, REIMS_N];

const FRONT = {
  'german-1918-03': [...NORTH_MAR, SCARPE_MONCHY, C_MAR, C_MAR2, ...AISNE_MAR, ...EAST_MAR],
  'german-1918-03-23': [...NORTH_MAR, SCARPE_MONCHY, C_MAR, C_MAR23, ...AISNE_MAR, ...EAST_MAR],
  'german-1918-03-25': [...NORTH_MAR, SCARPE_MONCHY, C_MAR25, OISE_BARISIS, ...AISNE_MAR, ...EAST_MAR],
  'german-1918-03-27': [...NORTH_MAR, SCARPE_MONCHY, R1A, R1B, S_MAR27, MON_NOYON, OISE_BARISIS, ...AISNE_MAR, ...EAST_MAR],
  'german-1918-04-05': [...NORTH_MAR, SCARPE_MONCHY, R1A, R1B, S_APR5, AVRE, MON_NOYON, OISE_BARISIS, ...AISNE_MAR, ...EAST_MAR],
  'german-1918-04-11': [...NORTH_APR11, SCARPE_MONCHY, R1A, R1B, S_APR5, AVRE, MON_NOYON, OISE_BARISIS, ...AISNE_MAR, ...EAST_MAR],
  'german-1918-04-29': [...NORTH_APR29, SCARPE_MONCHY, R1A, R1B, S_APR5, AVRE, MON_NOYON, OISE_BARISIS, ...AISNE_MAR, ...EAST_MAR],
  'german-1918-06-06': [...NORTH_APR29, SCARPE_MONCHY, R1A, R1B, S_APR5, AVRE, MON_NOYON, ...SAL_JUN6, ...EAST_MAR],
  'german-1918-06-12': [...NORTH_APR29, SCARPE_MONCHY, R1A, R1B, S_APR5, AVRE, MATZ, OISE_TN, ...SAL_JUN6, ...EAST_MAR],
  'german-1918-07-04': [...NORTH_APR29, SCARPE_MONCHY, R1A, R1B, S_JUL4, AVRE, MATZ, OISE_TN, ...SAL_JUL4, ...EAST_MAR],
  'german-1918-07-16': [...NORTH_APR29, SCARPE_MONCHY, R1A, R1B, S_JUL4, AVRE, MATZ, OISE_TN, ...SAL_JUL16, ...EAST_MAR],
  'german-1918-07-19': [...NORTH_APR29, SCARPE_MONCHY, R1A, R1B, S_JUL4, AVRE, MATZ, OISE_TN, ...SAL_JUL19, ...EAST_MAR],
  'german-1918-08-06': [...NORTH_APR29, SCARPE_MONCHY, R1A, R1B, S_JUL4, AVRE, MATZ, OISE_TN, ...SAL_AUG6, ...EAST_MAR],
  'german-1918-08-08': [...NORTH_APR29, SCARPE_MONCHY, R1A, N_AUG8, SOMME_CHIP, S_AUG8, MATZ, OISE_TN, ...SAL_AUG6, ...EAST_MAR],
  'german-1918-08-12': [...NORTH_APR29, SCARPE_MONCHY, R1A, AUG12, OISE_TN, ...SAL_AUG6, ...EAST_MAR],
  'german-1918-08-29': [...NORTH_APR29, AUG29, SOMME_AUG, HAM_NOYON, ...SAL_AUG6, ...EAST_MAR],
  'german-1918-09-03': [...NORTH_APR29, SEP3, HAM_NOYON, ...SAL_AUG6, ...EAST_MAR],
  'german-1918-09-08': [...NORTH_SEP8, ...HINDENBURG, ...EAST_MAR],
  'german-1918-09-16': [...NORTH_SEP8, ...HINDENBURG, ...EAST_SEP16],
  'german-1918-09-28': [...NORTH_SEP8, H1, CDN, H3A, H3B, H4, H5, VESLE, REIMS_N, ...EAST_SEP28],
  'german-1918-09-29': [...NORTH_SEP29, H1, CDN, H3A, H3B_SEP29, H4, H5, VESLE, REIMS_N, ...EAST_SEP28],
  'german-1918-10-02': [...NORTH_OCT2, H1, CAMBRAI, BR2, STQ_LAFERE, H5, VESLE, REIMS_N, ...EAST_SEP28],
  'german-1918-10-05': [...NORTH_OCT2, H1, CAMBRAI, BR5, STQ_LAFERE, H5, VESLE, REIMS_N, ...EAST_SEP28],
  'german-1918-10-10': [...NORTH_OCT2, H1, OCT10A, SELLE, OCT10B, H5, VESLE, REIMS_N, ...EAST_SEP28],
  'german-1918-10-25': [OCT25A1, OCT25A2, OCT25B, AISNE_OCT, OCT25C, ...SOUTH_SEP16],
  'german-1918-11-06': [OCT25A1, NOV6A, NOV6B, MEUSE_SB, ...SOUTH_SEP16],
  'german-1918-11-11': [NOV11A, NOV11B, E2A, E2_SEP16, LORRAINE],
};
const seaOf = id => FRONT[id][0] === OCT25A1 ? SEA_Z : FRONT[id][0] === NOV11A ? SEA_Z2 : SEA_N;
const NEUTRAL = [z.country('Netherlands'), z.country('Switzerland')];
const held = id => z.diff(z.union(EMPIRE, z.region(...FRONT[id], CLOSE, seaOf(id))), ...NEUTRAL);

// ---------------------------------------------------------------------------------------------------------------
// The armistice: the left bank of the Rhine, Alsace-Lorraine and the three bridgeheads (080.32)
const AL_B = z.est('the border of 1871 to 1914 between France and Alsace-Lorraine, from Luxembourg west of Metz, by Novéant, Avricourt and the Donon, along the crest of the Vosges and east of Belfort to the Swiss border: the armistice names Alsace-Lorraine (080.32) and no claim draws it; drawn after the map of 1914 in few points', [
  [5.96, 49.46], [5.93, 49.38], [5.96, 49.25], [5.93, 49.13], [6.00, 49.02], [6.09, 48.95], [6.25, 48.88], [6.40, 48.80], [6.55, 48.74], [6.80, 48.62], [6.93, 48.58],
  [7.10, 48.52], [7.10, 48.38], [7.17, 48.24], [7.10, 48.13], [7.02, 48.05], [6.93, 47.90], [6.84, 47.82], [6.92, 47.72], [7.00, 47.62], [7.06, 47.49]]);
const AL = z.diff(z.region(AL_B, z.est('a line through Switzerland, Baden and the Saar to the Luxembourg border: it only closes Alsace-Lorraine, which Switzerland, Germany of today and Luxembourg cut', [end(AL_B), [7.80, 47.60], [8.30, 49.00], [6.50, 49.50], [6.37, 49.47], start(AL_B)])), z.country('Switzerland'), z.country('Luxembourg'));
const EUPEN_B = z.est('the border of 1914 west of Eupen, Malmedy and Sankt Vith, Belgian since 1920: no claim gives it; drawn after the map of 1914 in few points', [[6.02, 50.755], [5.96, 50.68], [5.95, 50.62], [5.98, 50.55], [5.97, 50.47], [5.98, 50.41], [6.00, 50.33], [6.05, 50.25], [6.11, 50.17]]);
const EUPEN = z.region(EUPEN_B, z.est('a line inside Germany of today: it only closes Eupen-Malmedy', [end(EUPEN_B), [6.45, 50.20], [6.45, 50.75], start(EUPEN_B)]));
const UPPER_RHINE = z.est('the Rhine from Basel down to Lauterbourg, the left bank of the Rhine that the armistice names (080.32): Natural Earth gives the river only below Lauterbourg, so it is drawn through Breisach, Strasbourg and Lauterbourg', [[7.59, 47.565], [7.55, 47.70], [7.58, 48.03], [7.68, 48.32], [7.80, 48.58], [7.95, 48.78], [8.18, 48.97]]);
const RHINE = z.src('080.32', z.feature('rhine'), end(UPPER_RHINE), [6.17, 51.84]);   // the left bank of the Rhine, to the Dutch border
const LEFT = z.region(UPPER_RHINE, RHINE, z.est('a line through the Netherlands, Belgium, France and Switzerland: it only closes the left bank, which the borders of 1914 cut', [end(RHINE), [5.50, 51.90], [5.50, 47.40], [7.59, 47.40], start(UPPER_RHINE)]));
const ring = (at, why) => z.src('080.32', z.turf.circle(at, 30, { units: 'kilometers', steps: 48 }).geometry.coordinates[0].map(([x, y]) => [Math.round(x * 1e5) / 1e5, Math.round(y * 1e5) / 1e5]));
const BRIDGEHEADS = z.union(z.region(ring([6.97, 50.94])), z.region(ring([7.61, 50.36])), z.region(ring([8.27, 50.00])));   // 30 km round the crossings of Cologne, Coblenz and Mainz
const RHINELAND = z.diff(z.union(z.inter(LEFT, z.union(z.country('Germany'), AL, EUPEN)), BRIDGEHEADS), ...NEUTRAL);

// ---------------------------------------------------------------------------------------------------------------
// The zones
const T = {
  berlin: [13.40, 52.52], konigsberg: [20.51, 54.71], memel: [21.13, 55.71], posen: [16.93, 52.41], danzig: [18.65, 54.35], breslau: [17.03, 51.11], kiel: [10.13, 54.32],
  hadersleben: [9.49, 55.25], warsaw: [21.01, 52.23], krakow: [19.94, 50.06], prague: [14.42, 50.08], copenhagen: [12.57, 55.68], riga: [24.11, 56.95], kolding: [9.47, 55.49],
  amsterdam: [4.90, 52.37], maastricht: [5.69, 50.85], bern: [7.45, 46.95], basel: [7.59, 47.56], paris: [2.35, 48.86], luxembourg: [6.13, 49.61], brussels: [4.35, 50.85],
  liege: [5.57, 50.63], namur: [4.87, 50.47], metz: [6.18, 49.12], strasbourg: [7.75, 48.58], mulhouse: [7.34, 47.75], thann: [7.10, 47.81], belfort: [6.86, 47.64], nancy: [6.18, 48.69],
  verdun: [5.38, 49.16], reims: [4.03, 49.255], laon: [3.62, 49.565], soissons: [3.32, 49.38], st_quentin: [3.287, 49.848], la_fere: [3.365, 49.665], barisis: [3.33, 49.58],
  cambrai: [3.235, 50.175], arras: [2.78, 50.29], amiens: [2.30, 49.89], lille: [3.06, 50.63], ostend: [2.92, 51.23], bruges: [3.22, 51.21], ghent: [3.72, 51.05], ypres: [2.885, 50.85],
  passchendaele: [3.02, 50.90], diksmuide_e: [2.90, 51.035], armentieres: [2.88, 50.69], estaires: [2.72, 50.645], messines: [2.89, 50.765], bailleul: [2.735, 50.74],
  merville: [2.64, 50.645], hazebrouck: [2.53, 50.725], kemmel: [2.81, 50.78], scherpenberg: [2.785, 50.79], merckem: [2.85, 50.955], flesquieres: [3.118, 50.122],
  bapaume: [2.85, 50.10], albert: [2.65, 50.00], bray: [2.72, 49.94], roye: [2.79, 49.70], montdidier: [2.57, 49.65], noyon: [3.00, 49.58], nesle: [2.91, 49.76],
  curlu: [2.815, 49.966], high_wood: [2.787, 50.04], jussy: [3.23, 49.72], brouchy: [3.09, 49.72], cugny: [3.155, 49.705], tergnier: [3.30, 49.655], colincamps: [2.60, 50.09],
  rosieres: [2.71, 49.81], hamel: [2.575, 49.895], villers_bretonneux: [2.52, 49.87], hangard_wood: [2.525, 49.84], moreuil: [2.49, 49.77], mezieres_en_santerre: [2.55, 49.78],
  fresnoy_en_chaussee: [2.59, 49.77], compiegne: [2.83, 49.42], ressons: [2.75, 49.54], fere_en_tardenois: [3.52, 49.20], villers_cotterets: [3.09, 49.25], epernay: [3.95, 49.04],
  dormans_south: [3.64, 49.03], vaux: [3.355, 49.03], belleau_wood: [3.295, 49.075], vierzy: [3.27, 49.29], chipilly: [2.645, 49.915], peronne: [2.935, 49.93],
  mont_saint_quentin: [2.93, 49.95], queant: [2.98, 50.18], vigneulles: [5.705, 48.98], saint_mihiel: [5.54, 48.89], thiaucourt: [5.86, 48.96], pont_a_mousson: [6.055, 48.905],
  bourlon_wood: [3.12, 50.18], montfaucon: [5.135, 49.27], somme_py: [4.58, 49.25], bellicourt: [3.24, 49.96], bellenglise: [3.25, 49.915], zonnebeke: [2.99, 50.87], becelaere: [3.03, 50.84],
  roulers: [3.12, 50.945], montbrehain: [3.35, 49.965], beaurevoir: [3.31, 50.00], naves: [3.315, 50.20], douai: [3.08, 50.37], valenciennes: [3.52, 50.36], bohain: [3.455, 49.985],
  le_cateau: [3.545, 50.105], denain: [3.395, 50.33], tournai: [3.39, 50.61], mons: [3.95, 50.455], sedan: [4.94, 49.70], le_quesnoy: [3.635, 50.25], landrecies: [3.69, 50.125],
  buzancy: [4.95, 49.43], maubeuge: [3.97, 50.28], stenay: [5.19, 49.49], mezieres: [4.72, 49.765], cologne: [6.96, 50.94], aachen: [6.08, 50.78], trier: [6.64, 49.75],
  mainz: [8.27, 50.00], coblenz: [7.59, 50.36], wiesbaden: [8.24, 50.08], dusseldorf: [6.78, 51.23], karlsruhe: [8.40, 49.01], eupen: [6.03, 50.63], ems: [7.71, 50.33],
};
const pick = (...ks) => Object.fromEntries(ks.map(k => [k, T[k]]));
const EMPIRE_IN = ['berlin', 'konigsberg', 'memel', 'posen', 'danzig', 'breslau', 'kiel', 'hadersleben', 'metz', 'strasbourg', 'luxembourg', 'brussels', 'liege', 'cologne'];
const EMPIRE_OUT = ['warsaw', 'krakow', 'prague', 'copenhagen', 'kolding', 'riga', 'amsterdam', 'maastricht', 'bern', 'basel', 'paris', 'nancy', 'verdun', 'belfort', 'thann'];
const GERMAN = { family: 'german', name: 'Germany and the land its armies hold' };
const zone = (id, inside, outside) => z.zone(id, GERMAN, held(id), { inside: pick(...EMPIRE_IN, ...inside), outside: pick(...EMPIRE_OUT, ...outside) });

zone('german-1918-03', ['st_quentin', 'la_fere', 'cambrai', 'lille', 'ostend', 'mulhouse', 'saint_mihiel', 'laon'], ['arras', 'amiens', 'barisis', 'ypres', 'passchendaele', 'messines', 'armentieres', 'flesquieres', 'reims', 'soissons', 'pont_a_mousson', 'merckem']);
zone('german-1918-03-23', ['jussy', 'brouchy', 'cugny', 'tergnier', 'st_quentin'], ['flesquieres', 'arras', 'bapaume', 'noyon', 'barisis']);
zone('german-1918-03-25', ['bapaume', 'nesle', 'noyon', 'curlu', 'high_wood'], ['albert', 'roye', 'arras', 'amiens', 'barisis']);
zone('german-1918-03-27', ['albert', 'bray', 'roye', 'montdidier', 'noyon'], ['colincamps', 'rosieres', 'arras', 'amiens', 'barisis']);
zone('german-1918-04-05', ['hamel', 'hangard_wood', 'moreuil', 'montdidier', 'albert'], ['villers_bretonneux', 'amiens', 'arras', 'barisis', 'armentieres']);
zone('german-1918-04-11', ['estaires', 'armentieres', 'messines', 'hamel'], ['bailleul', 'merville', 'hazebrouck', 'ypres', 'kemmel']);
zone('german-1918-04-29', ['bailleul', 'merville', 'kemmel', 'scherpenberg', 'passchendaele', 'armentieres'], ['ypres', 'hazebrouck', 'merckem', 'amiens', 'soissons']);
zone('german-1918-06-06', ['belleau_wood', 'vaux', 'soissons', 'fere_en_tardenois', 'noyon', 'laon', 'barisis'], ['reims', 'compiegne', 'villers_cotterets', 'epernay', 'ressons', 'dormans_south']);
zone('german-1918-06-12', ['belleau_wood', 'vaux', 'ressons', 'soissons', 'montdidier'], ['compiegne', 'reims', 'villers_cotterets']);
zone('german-1918-07-04', ['soissons', 'montdidier', 'ressons'], ['hamel', 'vaux', 'belleau_wood', 'villers_bretonneux', 'dormans_south']);
zone('german-1918-07-16', ['dormans_south', 'soissons'], ['hamel', 'vaux', 'reims', 'epernay']);
zone('german-1918-07-19', ['soissons', 'fere_en_tardenois'], ['dormans_south', 'vierzy', 'villers_cotterets', 'reims']);
zone('german-1918-08-06', ['montdidier', 'albert', 'noyon', 'laon'], ['soissons', 'fere_en_tardenois', 'reims', 'compiegne']);
zone('german-1918-08-08', ['chipilly', 'montdidier', 'albert'], ['moreuil', 'mezieres_en_santerre', 'fresnoy_en_chaussee', 'villers_bretonneux', 'soissons']);
zone('german-1918-08-12', ['roye', 'albert', 'peronne', 'noyon'], ['chipilly', 'montdidier', 'moreuil', 'soissons']);
zone('german-1918-08-29', ['peronne', 'mont_saint_quentin', 'cambrai', 'st_quentin'], ['albert', 'bapaume', 'noyon', 'arras', 'soissons']);
zone('german-1918-09-03', ['cambrai', 'st_quentin', 'la_fere', 'laon'], ['peronne', 'mont_saint_quentin', 'queant', 'bapaume', 'noyon']);
zone('german-1918-09-08', ['passchendaele', 'armentieres', 'st_quentin', 'cambrai', 'saint_mihiel', 'laon'], ['merville', 'bailleul', 'kemmel', 'soissons', 'peronne']);
zone('german-1918-09-16', ['metz', 'cambrai', 'st_quentin'], ['saint_mihiel', 'vigneulles', 'thiaucourt', 'pont_a_mousson']);
zone('german-1918-09-28', ['cambrai', 'bellicourt', 'st_quentin', 'passchendaele'], ['bourlon_wood', 'montfaucon', 'somme_py', 'vigneulles']);
zone('german-1918-09-29', ['cambrai', 'roulers', 'st_quentin'], ['bellicourt', 'bellenglise', 'zonnebeke', 'becelaere', 'passchendaele', 'montfaucon']);
zone('german-1918-10-02', ['cambrai', 'roulers', 'lille', 'armentieres'], ['passchendaele', 'st_quentin', 'ypres', 'montfaucon']);
zone('german-1918-10-05', ['cambrai', 'lille', 'laon'], ['montbrehain', 'beaurevoir', 'st_quentin']);
zone('german-1918-10-10', ['douai', 'lille', 'valenciennes', 'laon'], ['cambrai', 'naves', 'bohain', 'st_quentin']);
zone('german-1918-10-25', ['valenciennes', 'tournai', 'ghent', 'mons', 'sedan'], ['le_cateau', 'denain', 'lille', 'bruges', 'ostend', 'laon', 'montfaucon', 'cambrai']);
zone('german-1918-11-06', ['mons', 'maubeuge', 'tournai', 'ghent', 'stenay'], ['valenciennes', 'le_quesnoy', 'landrecies', 'sedan', 'buzancy', 'lille']);
zone('german-1918-11-11', ['namur', 'aachen', 'trier'], ['mons', 'ghent', 'stenay', 'sedan', 'mezieres', 'maubeuge', 'lille']);

z.zone('rhineland-1918', { family: 'entente', name: 'Left bank and bridgeheads, to be evacuated' }, RHINELAND, {
  inside: pick('cologne', 'aachen', 'trier', 'mainz', 'coblenz', 'wiesbaden', 'ems', 'metz', 'strasbourg', 'mulhouse', 'eupen'),
  outside: pick('dusseldorf', 'karlsruhe', 'luxembourg', 'brussels', 'nancy', 'maastricht', 'basel', 'berlin') });

z.write();
