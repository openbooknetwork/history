// The zones of ww1-verdun-and-the-somme: the German-held land at each stage of the front, France in its frontier of
// 1914 without Alsace-Lorraine, the free corner of Belgium and Great Britain. Run from the repo root:
//   node content/ww1-verdun-and-the-somme/.plans/zones.mjs
// It writes content/ww1-verdun-and-the-somme/shared/zones/<id>.geojson and the manifest .plan/ground.yaml.
// The zones.yaml entries beside the zones (the france stages, each the outline of france-1915) are written by hand:
// each france stage shares its pages with one german zone alone, since a zone is cut once for the whole story by
// every zone that shares any page with it (agents/pages.md).
//
// Every German zone is a reconstruction (map-design.yaml): no source gives the front as a line. The line is drawn
// between the places the claims put on each side, and in few points elsewhere, after the front of 1915 from the Yser
// to the Swiss frontier. One German zone a stage is whole and right at its date on both fronts.
//
// The front is made of sections that meet at fixed points: the Belgian front (coast to the Lys), Artois (the Lys to
// north of Gommecourt, A1), the Somme (A1 to south of Chilly, A2), the middle of the front (A2 to the Argonne, A3),
// Verdun (A3 to Les Éparges, A4) and the south (A4 to the Swiss frontier). Only the Somme and Verdun sections move.
// Coordinates of the places were looked up in OpenStreetMap; the Meuse, the Somme and the Ancre are drawn through
// points read off OpenStreetMap's rivers.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('ww1-verdun-and-the-somme');
const end = l => l.points.at(-1), start = l => l.points[0];

// ---------------------------------------------------------------------------------------------------------------
// Places, [lng, lat]
const T = {
  // Verdun
  verdun: [5.3867, 49.1589], brabant: [5.3115, 49.2723], consenvoye: [5.2862, 49.2875], haumont: [5.3515, 49.2725],
  bois_des_caures: [5.3943, 49.271], samogneux: [5.3378, 49.2544], champneuville: [5.326, 49.2366], vacherauville: [5.362, 49.223],
  bras: [5.3756, 49.2096], louvemont: [5.405, 49.243], cote_du_poivre: [5.39, 49.232], beaumont_verdunois: [5.4067, 49.2584],
  azannes: [5.4669, 49.2916], ornes: [5.4718, 49.2528], bezonvaux: [5.4663, 49.2296], fort_douaumont: [5.4388, 49.2168],
  douaumont: [5.4304, 49.2221], fort_vaux: [5.4701, 49.2005], fort_souville: [5.4392, 49.1878], fleury: [5.4229, 49.1951],
  thiaumont: [5.4196, 49.2067], froideterre: [5.4031, 49.1976], sainte_fine: [5.4381, 49.1922], hardaumont: [5.462, 49.215],
  haudromont: [5.418, 49.219], eix: [5.4961, 49.1789], moulainville: [5.4964, 49.1623], etain: [5.6363, 49.2133],
  fresnes: [5.6307, 49.0963], les_eparges: [5.5941, 49.065], saint_mihiel: [5.5423, 48.8912], pont_a_mousson: [6.0548, 48.9026],
  forges: [5.2915, 49.2625], cumieres: [5.2805, 49.2321], chattancourt: [5.2694, 49.2177], bethincourt: [5.2334, 49.2524],
  malancourt: [5.18, 49.2417], avocourt: [5.1424, 49.2068], esnes: [5.2128, 49.2084], mort_homme: [5.255, 49.24],
  cote_304: [5.205, 49.222], varennes: [5.0362, 49.2269], bar_le_duc: [5.1624, 48.7713], souilly: [5.2858, 49.0277],
  // the Somme
  hebuterne: [2.6364, 50.1253], gommecourt: [2.6441, 50.1401], serre: [2.6709, 50.1047], beaumont_hamel: [2.6567, 50.0839],
  hamel: [2.6629, 50.0641], st_pierre_divion: [2.678, 50.071], beaucourt: [2.6871, 50.0799], grandcourt: [2.7085, 50.0802],
  thiepval: [2.6889, 50.0542], schwaben: [2.688, 50.062], authuille: [2.6688, 50.0435], ovillers: [2.6977, 50.0312],
  la_boisselle: [2.693, 50.0206], fricourt: [2.7163, 49.9987], mametz: [2.7354, 49.9974], carnoy: [2.756, 49.9861],
  montauban: [2.78, 49.988], maricourt: [2.785, 49.981], curlu: [2.8158, 49.9648], hem: [2.8385, 49.9545],
  hardecourt: [2.8173, 49.9895], maurepas: [2.8479, 49.9906], contalmaison: [2.7307, 50.0235], mametz_wood: [2.7507, 50.0177],
  pozieres: [2.7248, 50.04], mouquet: [2.706, 50.0467], bazentin: [2.7622, 50.0311], longueval: [2.804, 50.0262],
  delville_wood: [2.81, 50.025], high_wood: [2.7851, 50.0399], guillemont: [2.8255, 50.0148], ginchy: [2.8318, 50.0238],
  leuze_wood: [2.8483, 50.0128], combles: [2.8649, 50.0099], morval: [2.873, 50.0301], lesboeufs: [2.8627, 50.0425],
  gueudecourt: [2.8432, 50.0594], flers: [2.8226, 50.0493], martinpuich: [2.7648, 50.0498], courcelette: [2.7477, 50.0587],
  le_sars: [2.7811, 50.0706], butte: [2.7948, 50.0758], le_transloy: [2.8896, 50.0581], sailly_saillisel: [2.9163, 50.0284],
  bouchavesnes: [2.9206, 49.9842], clery: [2.8836, 49.9574], peronne: [2.9324, 49.9291], biaches: [2.9082, 49.924],
  la_maisonnette: [2.9121, 49.9166], barleux: [2.8923, 49.8965], flaucourt: [2.8631, 49.9145], dompierre: [2.8072, 49.9068],
  foucaucourt: [2.7737, 49.8745], soyecourt: [2.7952, 49.8626], vermandovillers: [2.7822, 49.85], chilly: [2.7656, 49.7937],
  lihons: [2.7654, 49.8243], chaulnes: [2.7996, 49.8186], albert: [2.6509, 50.0018], bapaume: [2.8494, 50.1036],
  // the rest of the front and behind it
  nieuport: [2.7517, 51.1294], dixmude: [2.8647, 51.0333], ypres: [2.8846, 50.8522], poperinge: [2.7265, 50.8557],
  de_panne: [2.592, 51.099], messines: [2.8998, 50.7598], wytschaete: [2.8826, 50.7857], ostend: [2.92, 51.225],
  brussels: [4.35, 50.85], armentieres: [2.8822, 50.6867], lille: [3.0635, 50.6366], lens: [2.83, 50.43], arras: [2.7772, 50.291],
  roye: [2.7931, 49.6986], noyon: [3.0, 49.5806], soissons: [3.3276, 49.3838], laon: [3.62, 49.564], craonne: [3.7872, 49.4394],
  reims: [4.0319, 49.2578], saint_quentin: [3.2877, 49.8465], amiens: [2.2957, 49.8942], paris: [2.32, 48.8589],
  chantilly: [2.47, 49.19], nancy: [6.18, 48.69], belfort: [6.86, 47.64], thann: [7.1021, 47.8101], metz: [6.1764, 49.1197],
  strasbourg: [7.7507, 48.5846], mulhouse: [7.339, 47.7467], luxembourg: [6.13, 49.61], berlin: [13.4, 52.52],
  cologne: [6.96, 50.94], london: [-0.12, 51.5], belfast: [-5.93, 54.6], dover: [1.31, 51.13], edinburgh: [-3.19, 55.95],
};
const pick = (...ks) => Object.fromEntries(ks.map(k => { if (!T[k]) throw new Error(`no place ${k}`); return [k, T[k]]; }));

// The fixed points where the sections of the front meet
const A1 = [2.625, 50.155];   // north of Gommecourt, where the Somme section begins
const A2 = [2.752, 49.78];    // south of Chilly, where it ends
const A3 = [5.06, 49.215];    // in the Argonne, west of Avocourt, where the Verdun section begins
const A4 = [5.605, 49.062];   // on the ridge of Les Éparges, where it ends
const J = [7.03, 48.08];      // on the crest of the Vosges, where the front leaves the frontier of 1871 for Alsace
const SWISS = [7.16, 47.49];  // where the front meets the Swiss frontier

// ---------------------------------------------------------------------------------------------------------------
// The static front of 1915-1916
const FRONT_WHY = 'the Western Front of 1915, which did not move in 1916 away from Verdun and the Somme; no claim of this story draws it, so it is drawn in few points';
const BEL = z.est(`${FRONT_WHY}: the Belgian front along the Yser from Nieuport to Dixmude, which the Germans held, the canal north of Ypres and the Ypres salient, with Wytschaete and Messines German, to the Lys at the French frontier (map-design: the corner of Belgium behind the Yser and the Ypres salient)`,
  [[2.70, 51.18], [2.765, 51.15], [2.77, 51.12], [2.83, 51.06], [2.855, 51.035], [2.87, 50.98], [2.865, 50.93], [2.87, 50.90], [2.90, 50.898], [2.935, 50.875], [2.955, 50.848], [2.93, 50.822], [2.895, 50.81], [2.86, 50.785], [2.875, 50.75], [2.93, 50.712]]);
const ART = z.est(`${FRONT_WHY}: from the Lys by Armentières, Neuve-Chapelle, Loos, the foot of Vimy Ridge and the east side of Arras to the Somme front north of Gommecourt; Lille, Lens and Vimy Ridge German`,
  [end(BEL), [2.915, 50.68], [2.86, 50.635], [2.82, 50.61], [2.795, 50.585], [2.77, 50.535], [2.80, 50.47], [2.78, 50.43], [2.765, 50.385], [2.775, 50.355], [2.81, 50.30], [2.79, 50.255], [2.70, 50.21], [2.645, 50.18], A1]);
const MID = z.est(`${FRONT_WHY}: from the Santerre by Roye, Noyon and the Oise, north of Soissons along the Aisne, below the Chemin des Dames, north and east of Reims, across Champagne and into the Argonne; Roye, Noyon, Laon and Craonne German, Soissons and Reims French`,
  [A2, [2.74, 49.70], [2.80, 49.60], [2.92, 49.52], [3.05, 49.44], [3.30, 49.43], [3.55, 49.42], [3.76, 49.425], [3.90, 49.40], [4.02, 49.30], [4.15, 49.22], [4.30, 49.17], [4.45, 49.19], [4.62, 49.21], [4.78, 49.19], [4.92, 49.19], [5.00, 49.21], A3]);
const SOUTH = z.est(`${FRONT_WHY}: from Les Éparges round the salient of Saint-Mihiel, lost in 1914 (010.27), with the town German, north of Pont-à-Mousson, across Lorraine a little inside the frontier of 1871 and up the Vosges`,
  [A4, [5.59, 49.03], [5.55, 48.95], [5.505, 48.905], [5.53, 48.875], [5.62, 48.862], [5.85, 48.88], [6.02, 48.92], [6.10, 48.925], [6.30, 48.82], [6.55, 48.70], [6.80, 48.58], [7.00, 48.45], [7.08, 48.25], J]);
const ALSACE_FRONT = z.est(`${FRONT_WHY}: the corner of Upper Alsace the French held from 1914, with Thann and Dannemarie, from the crest of the Vosges by the Hartmannswillerkopf to the Swiss frontier; Mulhouse German`,
  [J, [7.12, 48.02], [7.17, 47.86], [7.15, 47.75], [7.13, 47.62], SWISS]);
const OUTER = z.est('round the back of the German-held land, through Switzerland, Austria, the Baltic and the North Sea: the countries of the German zone cut it, and it only closes the zone',
  [SWISS, [7.16, 47.0], [15.5, 47.0], [15.5, 55.5], [3.2, 55.5], [2.45, 51.45], start(BEL)]);

// ---------------------------------------------------------------------------------------------------------------
// The Somme, from A1 to A2
const SOMME_WHY = 'no source gives the line: it is drawn between the places the claims put on each side';
const NA1 = z.est(`the German front of 1 July 1916 at Gommecourt and Serre, unchanged since 1915: Gommecourt and Serre German, Hébuterne British (040.27, 040.40); ${SOMME_WHY}`, [A1, [2.633, 50.142], [2.643, 50.125], [2.652, 50.105]]);
const SR = end(NA1);
const AN = [2.672, 50.067];    // where the front crossed the Ancre, between Hamel and St Pierre Divion
const NA2 = z.est(`the German front of 1 July 1916 from Serre to the Ancre: Beaumont-Hamel German, Hamel British (040.40, 060.35); ${SOMME_WHY}`, [SR, [2.645, 50.088], AN]);
const TW = z.est(`the German front of 1 July 1916 from the Ancre past Thiepval Wood: Thiepval German, the wood British (040.25); ${SOMME_WHY}`, [AN, [2.68, 50.06], [2.681, 50.05]]);
const T1 = end(TW);
const J7 = [2.79, 49.872];     // east of Foucaucourt, where the July line south of the river meets the line of 1915
const JE = [2.825, 49.879];    // by Estrées, where the September line south of the river leaves the July line
const C0 = z.est(`the German front of 1 July 1916, unchanged since 1915, from Thiepval to Maricourt and south of the river to Foucaucourt: Ovillers, La Boisselle, Fricourt, Mametz, Montauban and Curlu German, Authuille, Carnoy and Maricourt British or French, Dompierre German (040.7, 040.22, 040.29, 040.39, 040.40); ${SOMME_WHY}`,
  [T1, [2.683, 50.041], [2.686, 50.03], [2.686, 50.018], [2.695, 50.005], [2.708, 49.998], [2.718, 49.991], [2.738, 49.991], [2.756, 49.99], [2.776, 49.986], [2.79, 49.985], [2.80, 49.975], [2.80, 49.96], [2.80, 49.945], [2.795, 49.92], [2.795, 49.905], [2.79, 49.885], J7]);
const SO0 = z.est(`the German front of 1915 south of Foucaucourt: Soyécourt and Chilly German until September 1916 (050.41), Vermandovillers German (Battle_of_Flers–Courcelette.wiki), Lihons French, a point of the drawing that no source names; ${SOMME_WHY}`,
  [J7, [2.785, 49.865], [2.773, 49.85], [2.775, 49.835], [2.775, 49.822], [2.752, 49.80], A2]);
const RH = [2.856, 49.949];    // the Somme east of Hem
const RIVP = [2.914, 49.926];  // the Somme between Biaches and Péronne
const C7 = z.est(`the front of 9 to 13 July 1916 north of the Somme: La Boisselle, Contalmaison, Mametz Wood, Montauban, Hardecourt and Hem taken, Ovillers, Pozières, Bazentin, Longueval and Guillemont still German, Trônes Wood fought over, the British come up to the German second position (040.29, 040.34, 040.35, 040.36); ${SOMME_WHY}`,
  [T1, [2.683, 50.041], [2.688, 50.03], [2.697, 50.025], [2.715, 50.027], [2.73, 50.031], [2.745, 50.03], [2.76, 50.026], [2.78, 50.022], [2.80, 50.018], [2.81, 50.012], [2.815, 50.005], [2.83, 49.99], [2.84, 49.975], [2.855, 49.955], RH]);
const RIVER7 = z.est('the Somme from Hem to Biaches, the front from July to September 1916: the French on the south bank and the Flaucourt plateau, Cléry and Péronne German on the north bank (040.33, 040.34); drawn through points of the river', [RH, [2.871, 49.946], [2.877, 49.948], [2.887, 49.943], [2.897, 49.936], [2.906, 49.931], RIVP]);
const SSA = z.est(`the front south of the Somme from July 1916: the Flaucourt plateau, Biaches and La Maisonnette French, Péronne and Barleux German (040.33, 040.34); ${SOMME_WHY}`,
  [RIVP, [2.925, 49.912], [2.91, 49.903], [2.895, 49.905], [2.875, 49.90], [2.855, 49.89], JE]);
const SSB7 = z.est(`the front south of the Somme in July 1916 from Estrées back to the line of 1915 east of Foucaucourt: Soyécourt still German (050.41); ${SOMME_WHY}`, [JE, J7]);
const BJ = [2.935, 49.995];    // east of Bouchavesnes
const C9 = z.est(`the front of early to mid-September 1916: Pozières and the O.G. Lines, Bazentin, Longueval, Delville Wood, Guillemont, Ginchy and Leuze Wood taken, Thiepval, Mouquet Farm, Martinpuich, High Wood and Combles still German, Maurepas and Bouchavesnes French (050.16, 050.17, 050.24, 050.28, 050.29, 050.39, 050.40, 050.42); ${SOMME_WHY}`,
  [T1, [2.69, 50.045], [2.705, 50.042], [2.725, 50.047], [2.75, 50.045], [2.775, 50.035], [2.79, 50.032], [2.815, 50.033], [2.84, 50.03], [2.855, 50.018], [2.857, 50.005], [2.875, 49.995], BJ]);
const BR = z.est(`the front from Bouchavesnes to the Somme opposite Péronne after 12 September 1916: Cléry and Bouchavesnes French, Péronne German (050.42); ${SOMME_WHY}`, [BJ, [2.93, 49.97], [2.915, 49.945], RIVP]);
const SO9 = z.est(`the front south of the Somme after the Tenth Army's attack of 4 to 7 September 1916: Chilly and Soyécourt French (050.41), Chaulnes German, on the German second line behind the front through Chilly (Battle_of_Flers–Courcelette.wiki); ${SOMME_WHY}`,
  [JE, [2.815, 49.866], [2.81, 49.855], [2.795, 49.84], [2.785, 49.825], [2.78, 49.80], [2.765, 49.785], A2]);
const AR = [2.715, 50.075];    // the west end of Regina Trench, below Grandcourt
const C10N = z.est(`the front at the end of October 1916 from the Ancre to Regina Trench: Thiepval British (050.55), the Schwaben Redoubt British as the account of 14 October has it, the other giving 15 November (060.6), St Pierre Divion and Grandcourt German (060.5, 060.36); ${SOMME_WHY}`, [AN, [2.68, 50.066], [2.69, 50.067], [2.70, 50.068], AR]);
const C10S = z.est(`the front at the end of October 1916 from Regina Trench to Bouchavesnes: Regina Trench British but its east end, Courcelette, Le Sars, Flers, Gueudecourt, Lesbœufs, Morval, Combles taken, Sailly-Saillisel drawn French, the French in its ruins from 15 October (Battle_of_Le_Transloy.wiki; 060.3 gives no day), the Butte de Warlencourt and Le Transloy German (050.25, 050.47, 050.48, 050.49, 050.53, 050.54, 060.2, 060.3, 060.4, 060.5); ${SOMME_WHY}`,
  [AR, [2.735, 50.077], [2.755, 50.074], [2.763, 50.068], [2.775, 50.076], [2.79, 50.074], [2.80, 50.07], [2.82, 50.065], [2.85, 50.066], [2.875, 50.057], [2.895, 50.048], [2.93, 50.042], [2.935, 50.015], BJ]);
const SD = z.est(`the front after the Battle of the Ancre, 13 to 18 November 1916: Beaumont-Hamel, Beaucourt and St Pierre Divion taken, Serre and Grandcourt German (060.35, 060.36, 060.37, 060.38); ${SOMME_WHY}`, [SR, [2.663, 50.098], [2.675, 50.092], [2.69, 50.086], [2.70, 50.08], AR]);

const SOMME_06 = [NA1, NA2, TW, C0, SO0];
const SOMME_07 = [NA1, NA2, TW, C7, RIVER7, SSA, SSB7, SO0];
const SOMME_09 = [NA1, NA2, TW, C9, BR, SSA, SO9];
const SOMME_10 = [NA1, NA2, C10N, C10S, BR, SSA, SO9];
const SOMME_12 = [NA1, SD, C10S, BR, SSA, SO9];

// ---------------------------------------------------------------------------------------------------------------
// Verdun, from A3 to A4
const VERDUN_WHY = 'no source gives the line: it is drawn between the places the claims put on each side';
const MZ = [5.296, 49.277];    // the Meuse between Forges and Brabant
const MC = [5.2965, 49.2272];  // the Meuse at the bend by Cumières
const RV = [5.338, 49.2235];   // the Meuse between Champneuville and Vacherauville
const R0 = [5.364, 49.215];    // the Meuse south of Vacherauville, above Bras
const EIX = T.eix;
const LB0 = z.est(`the front of February 1916 on the left bank of the Meuse, from the Argonne north of Avocourt, Malancourt, Béthincourt and Forges to the river: Avocourt, Malancourt and Béthincourt French until March and April (030.11, 030.14), Forges, Varennes and Consenvoye points of the drawing that no source names for 1916 (010.22, 020.7); ${VERDUN_WHY}`,
  [A3, [5.12, 49.232], [5.17, 49.252], [5.235, 49.263], [5.28, 49.272], MZ]);
const RB0 = z.est(`the French first line of 21 February 1916 north and north-east of Verdun, the arc about 10 km out between Brabant and Ornes (010.41, Jankowski alone), with Brabant, Haumont, the Bois des Caures and Ornes French (020.14, 020.16, 020.17), and on into the Woëvre plain, area D of the attack (010.47), west of Étain and Fresnes; ${VERDUN_WHY}`,
  [MZ, [5.315, 49.282], [5.35, 49.287], [5.375, 49.29], [5.40, 49.289], [5.43, 49.285], [5.455, 49.275], [5.475, 49.265], [5.50, 49.25], [5.56, 49.225], [5.605, 49.185], [5.612, 49.13], [5.612, 49.10], A4]);
const MEUSE_WHY = 'the Meuse, the front from February 1916 between the Germans on the right bank north of Verdun and the French on the left (Samogneux north of the French line from Bras, 020.25, after the French were forced out of their second line on 24 February, 020.17; 030.39: the German line ran to Cumières on the left bank); drawn through points of the river';
const MA = z.est(`${MEUSE_WHY}: from Forges to the bend by Cumières, with Samogneux, Regnéville's bank and Champneuville`, [MZ, [5.2976, 49.2695], [5.3157, 49.2659], [5.3195, 49.2595], [5.3319, 49.2536], [5.3236, 49.2462], [5.3282, 49.2441], [5.3104, 49.243], [5.3001, 49.2412], [5.2979, 49.2351], MC]);
const MB1 = z.est(`${MEUSE_WHY}: from the bend by Cumières to below Vacherauville`, [MC, [5.3037, 49.2205], [5.3169, 49.2213], RV]);
const MB2 = z.est(`${MEUSE_WHY}: past Vacherauville, which the French lost in February (070.10)`, [RV, [5.3455, 49.2209], [5.352, 49.2205], [5.3624, 49.2199], R0]);
const WV = z.est(`the French front along the foot of the Meuse Heights after the Woëvre plain was given up in February 1916, from Eix to Les Éparges: the line of resistance ran by Moulainville and the Woëvre ridge (020.30), Fresnes German; ${VERDUN_WHY}`,
  [EIX, [5.51, 49.165], [5.535, 49.13], [5.565, 49.10], A4]);
const RB3 = z.est(`the front on the right bank from late February to mid-March 1916: Samogneux, Louvemont and Fort Douaumont German (020.17, 020.18, 020.19), the Haudromont quarries German, the French holding a line from Bras by the Côte du Poivre to Douaumont village (020.25, 020.30, 020.34); ${VERDUN_WHY}`,
  [R0, [5.375, 49.219], [5.388, 49.226], [5.405, 49.222], [5.413, 49.214], [5.425, 49.217], T.douaumont, [5.437, 49.2125], [5.452, 49.209], [5.468, 49.206]]);
const RB3E = z.src('020.25', [end(RB3), EIX]);   // XXX Corps to hold the line from Douaumont by Vaux to Eix
const RB6W = z.est(`the front on the right bank in late June 1916, west of Fleury: the Ouvrage de Thiaumont and Froideterre taken on 23 June (030.42), Bras French; ${VERDUN_WHY}`,
  [R0, [5.375, 49.219], [5.39, 49.21], [5.398, 49.198], [5.41, 49.193]]);
const FL = end(RB6W), SF = [5.437, 49.196];
const RB6F = z.est(`the front in late June 1916 round Fleury, overrun on 23 June, and short of Chapelle Sainte-Fine, retaken at once, the farthest point of the German offensive (030.42, 030.45); ${VERDUN_WHY}`, [FL, [5.42, 49.19], [5.432, 49.193], SF]);
const RB6E = z.est(`the front in late June 1916 before Fort Souville, which held, and past Fort Vaux, taken on 7 June (030.35, 030.42, 050.6), to Eix; ${VERDUN_WHY}`, [SF, [5.445, 49.196], [5.46, 49.195], [5.47, 49.193], [5.485, 49.19], EIX]);
const RB9F = z.est(`the front from 18 August 1916, Fleury retaken by the French and the Germans still in the Ouvrage de Thiaumont (050.35); the claims give "much of the ground lost in July and August", not a line, so only Fleury is given back`, [FL, [5.418, 49.199], [5.428, 49.20], SF]);
const RB11 = z.est(`the front of 5 November 1916 on the right bank, the front line of 24 February (060.28, 070.13): Fort Douaumont, Douaumont village, the Haudromont quarries, the Ouvrage de Thiaumont, Fort Vaux and the Damloup battery French (060.23, 060.26, 060.27), Vacherauville, the Côte du Poivre, Louvemont and Hardaumont still German (070.10); ${VERDUN_WHY}`,
  [R0, [5.375, 49.219], [5.388, 49.226], [5.405, 49.229], [5.42, 49.224], [5.432, 49.226], [5.442, 49.222], [5.452, 49.21], [5.462, 49.204], [5.472, 49.204], [5.488, 49.20], EIX]);
const RB12W = z.est(`the French line of 16/17 December 1916 from the Meuse to the Côte du Poivre: Vacherauville, the Côte du Poivre and Louvemont retaken, Champneuville and Samogneux still German (070.10); ${VERDUN_WHY}`, [RV, [5.355, 49.238], [5.385, 49.247], [5.41, 49.255]]);
const RB12 = z.src('070.10', [end(RB12W), [5.44, 49.252], [5.465, 49.244], [5.482, 49.235]]);   // the new line from the Côte du Poivre to Bezonvaux
const RB12S = z.est(`the French line of December 1916 from Bezonvaux back to the front of 24 February before Eix: Hardaumont and Bezonvaux French, Ornes German (070.10, 070.13); ${VERDUN_WHY}`, [end(RB12), [5.49, 49.215], [5.495, 49.195], EIX]);

const VERDUN_0 = [LB0, RB0];
const LB6 = z.est(`the front of late June 1916 on the left bank: the Germans north of the line from the Bois d'Avocourt by Côte 304 and Le Mort-Homme to Cumières, with Malancourt, Haucourt and Béthincourt, threatening Avocourt and Chattancourt (030.9, 030.11, 030.14, 030.24, 030.26, 030.39); Côte 304 drawn German, as 030.39 puts it, though the claims differ on its crest (030.25); ${VERDUN_WHY}`,
  [A3, [5.12, 49.22], [5.15, 49.213], [5.20, 49.215], [5.25, 49.228], [5.275, 49.225], MC]);
const VERDUN_3 = [LB0, MA, MB1, MB2, RB3, RB3E, WV];
const VERDUN_6 = [LB6, MB1, MB2, RB6W, RB6F, RB6E, WV];
const VERDUN_9 = [LB6, MB1, MB2, RB6W, RB9F, RB6E, WV];
const VERDUN_11 = [LB6, MB1, MB2, RB11, WV];
const VERDUN_12 = [LB6, MB1, RB12W, RB12, RB12S, WV];

// ---------------------------------------------------------------------------------------------------------------
// The shapes
// The German zone is the front and a line round its back, and is not cut to the countries: the build clips it to the
// story's land (France, Belgium, Luxembourg, Germany), which leaves out the Netherlands, Switzerland and the sea. A
// zone cut to the countries of Natural Earth here made `harita zones` run for half an hour.
const german = (somme, verdun) => z.region(BEL, ART, ...somme, MID, ...verdun, SOUTH, ALSACE_FRONT, OUTER);

// France in its frontier of 1914: the country of today without Alsace-Lorraine, but for the corner of Upper Alsace
// its armies held, which no German zone covers
const L1871 = z.est('the frontier of 1871 between France and the German Empire, from the Luxembourg frontier by Villerupt, west of Metz and Gravelotte, by Novéant, east of Lunéville and along the crest of the Vosges (map-design: France in its frontiers of 1914, without Alsace-Lorraine); no claim draws it',
  [[5.92, 49.48], [5.98, 49.30], [5.96, 49.15], [5.98, 49.05], [6.03, 48.96], [6.30, 48.85], [6.55, 48.73], [6.82, 48.60], [7.10, 48.52], [7.12, 48.35], J]);
const ALSACE_LORRAINE = z.region(L1871, ALSACE_FRONT,
  z.est('a line through Switzerland, Germany and Luxembourg: it only closes Alsace-Lorraine', [SWISS, [7.16, 47.30], [8.6, 47.30], [8.6, 49.70], [5.92, 49.70], start(L1871)]));
const METROPOLE = z.mask([[-6, 41], [10, 41], [10, 52], [-6, 52]]);
const FRANCE = z.diff(z.inter(z.country('France'), METROPOLE), ALSACE_LORRAINE);

// The corner of Belgium behind the Yser
const BELGIUM_FREE = z.inter(z.region(z.back(BEL),
  z.est('a line inside France and the open sea: the Belgian frontier and the coast cut it, and it only closes the free corner', [start(BEL), [2.4, 51.3], [2.3, 50.9], [2.6, 50.65], end(BEL)])), z.country('Belgium'));

// Great Britain
const GB_BOX = z.region(
  z.est('the open sea round Great Britain: the coast cuts it', [[-8.0, 58.5], [-8.0, 49.5], [2.5, 49.5], [2.5, 58.5]]),
  z.est('the north edge of the zone across Scotland, far north of every page\'s frame: no page shows the land beyond it', [[2.5, 58.5], [0.0, 58.5], [-2.0, 58.5], [-3.0, 58.5], [-4.0, 58.5], [-5.0, 58.5], [-6.0, 58.5], [-8.0, 58.5]]));
const BRITAIN = z.noIslands(z.inter(GB_BOX, z.country('United Kingdom')), [[-6.6, 54.6]]);

// ---------------------------------------------------------------------------------------------------------------
// The zones
const GERMAN_NAME = 'Germany and the land it holds';
const FAR = pick('lille', 'lens', 'roye', 'noyon', 'laon', 'craonne', 'saint_quentin', 'metz', 'strasbourg', 'mulhouse', 'luxembourg', 'brussels', 'dixmude', 'ostend', 'messines', 'wytschaete', 'berlin', 'cologne', 'saint_mihiel', 'varennes', 'etain', 'fresnes');
const FAR_OUT = pick('paris', 'chantilly', 'amiens', 'arras', 'soissons', 'reims', 'nancy', 'belfort', 'thann', 'pont_a_mousson', 'ypres', 'poperinge', 'armentieres', 'verdun', 'bar_le_duc', 'souilly', 'les_eparges', 'london');

z.zone('germany-1915', { family: 'germany', name: GERMAN_NAME }, german(SOMME_06, VERDUN_0), {
  inside: { ...FAR, ...pick('consenvoye', 'azannes', 'gommecourt', 'serre', 'beaumont_hamel', 'thiepval', 'ovillers', 'la_boisselle', 'fricourt', 'mametz', 'montauban', 'curlu', 'dompierre', 'soyecourt', 'vermandovillers', 'chilly', 'chaulnes', 'peronne', 'bapaume') },
  outside: { ...FAR_OUT, ...pick('brabant', 'haumont', 'bois_des_caures', 'samogneux', 'ornes', 'fort_douaumont', 'eix', 'forges', 'bethincourt', 'malancourt', 'avocourt', 'hebuterne', 'hamel', 'authuille', 'albert', 'carnoy', 'maricourt', 'foucaucourt', 'lihons') } });
z.zone('germany-1916-03', { family: 'germany', name: GERMAN_NAME }, german(SOMME_06, VERDUN_3), {
  inside: { ...FAR, ...pick('brabant', 'haumont', 'bois_des_caures', 'samogneux', 'champneuville', 'vacherauville', 'louvemont', 'beaumont_verdunois', 'ornes', 'bezonvaux', 'fort_douaumont', 'haudromont', 'hardaumont', 'gommecourt', 'thiepval', 'montauban') },
  outside: { ...FAR_OUT, ...pick('bras', 'thiaumont', 'froideterre', 'fleury', 'fort_vaux', 'fort_souville', 'moulainville', 'forges', 'cumieres', 'bethincourt', 'malancourt', 'avocourt', 'mort_homme', 'cote_304', 'hebuterne', 'maricourt') } });
z.zone('germany-1916-06', { family: 'germany', name: GERMAN_NAME }, german(SOMME_06, VERDUN_6), {
  inside: { ...FAR, ...pick('malancourt', 'bethincourt', 'forges', 'mort_homme', 'cote_304', 'cumieres', 'samogneux', 'vacherauville', 'fort_douaumont', 'fort_vaux', 'thiaumont', 'froideterre', 'fleury', 'gommecourt', 'serre', 'beaumont_hamel', 'thiepval', 'la_boisselle', 'fricourt', 'mametz', 'montauban', 'curlu', 'dompierre', 'soyecourt') },
  outside: { ...FAR_OUT, ...pick('avocourt', 'esnes', 'chattancourt', 'bras', 'fort_souville', 'sainte_fine', 'moulainville', 'hebuterne', 'albert', 'maricourt', 'foucaucourt', 'lihons') } });
z.zone('germany-1916-07', { family: 'germany', name: GERMAN_NAME }, german(SOMME_07, VERDUN_6), {
  inside: { ...FAR, ...pick('fleury', 'fort_vaux', 'thiaumont', 'cumieres', 'gommecourt', 'serre', 'thiepval', 'ovillers', 'pozieres', 'bazentin', 'longueval', 'delville_wood', 'high_wood', 'guillemont', 'maurepas', 'clery', 'peronne', 'barleux', 'soyecourt', 'chilly', 'combles') },
  outside: { ...FAR_OUT, ...pick('fort_souville', 'sainte_fine', 'bras', 'la_boisselle', 'contalmaison', 'mametz_wood', 'mametz', 'fricourt', 'montauban', 'hardecourt', 'hem', 'curlu', 'flaucourt', 'biaches', 'la_maisonnette', 'dompierre', 'foucaucourt') } });
z.zone('germany-1916-09', { family: 'germany', name: GERMAN_NAME }, german(SOMME_09, VERDUN_9), {
  inside: { ...FAR, ...pick('thiaumont', 'fort_vaux', 'fort_douaumont', 'cumieres', 'thiepval', 'mouquet', 'martinpuich', 'high_wood', 'flers', 'courcelette', 'combles', 'peronne', 'barleux', 'chaulnes') },
  outside: { ...FAR_OUT, ...pick('fleury', 'fort_souville', 'pozieres', 'bazentin', 'longueval', 'delville_wood', 'guillemont', 'ginchy', 'leuze_wood', 'maurepas', 'bouchavesnes', 'clery', 'biaches', 'soyecourt', 'vermandovillers', 'chilly') } });
z.zone('germany-1916-10', { family: 'germany', name: GERMAN_NAME }, german(SOMME_10, VERDUN_9), {
  inside: { ...FAR, ...pick('thiaumont', 'fort_douaumont', 'st_pierre_divion', 'beaucourt', 'grandcourt', 'beaumont_hamel', 'serre', 'butte', 'le_transloy', 'bapaume', 'peronne', 'barleux') },
  outside: { ...FAR_OUT, ...pick('fleury', 'thiepval', 'schwaben', 'mouquet', 'high_wood', 'martinpuich', 'courcelette', 'le_sars', 'flers', 'gueudecourt', 'lesboeufs', 'morval', 'combles', 'sailly_saillisel', 'bouchavesnes', 'chilly') } });
z.zone('germany-1916-11', { family: 'germany', name: GERMAN_NAME }, german(SOMME_10, VERDUN_11), {
  inside: { ...FAR, ...pick('vacherauville', 'cote_du_poivre', 'louvemont', 'hardaumont', 'bezonvaux', 'samogneux', 'cumieres', 'mort_homme', 'st_pierre_divion', 'beaucourt', 'beaumont_hamel', 'serre', 'grandcourt') },
  outside: { ...FAR_OUT, ...pick('fort_douaumont', 'douaumont', 'haudromont', 'thiaumont', 'fort_vaux', 'fleury', 'bras', 'thiepval', 'le_sars', 'combles') } });
z.zone('germany-1916-12', { family: 'germany', name: GERMAN_NAME }, german(SOMME_12, VERDUN_12), {
  inside: { ...FAR, ...pick('champneuville', 'samogneux', 'ornes', 'cumieres', 'serre', 'grandcourt', 'le_transloy', 'bapaume') },
  outside: { ...FAR_OUT, ...pick('vacherauville', 'cote_du_poivre', 'louvemont', 'hardaumont', 'bezonvaux', 'fort_douaumont', 'fort_vaux', 'beaumont_hamel', 'beaucourt', 'st_pierre_divion', 'thiepval', 'le_sars') } });

z.zone('france-1915', { family: 'france', name: 'France' }, FRANCE, {
  inside: pick('paris', 'chantilly', 'verdun', 'bar_le_duc', 'reims', 'nancy', 'belfort', 'thann', 'lille', 'saint_mihiel', 'amiens'),
  outside: pick('metz', 'strasbourg', 'mulhouse', 'luxembourg', 'london', 'ypres', 'brussels') });
z.zone('belgium-free-1915', { family: 'belgium', name: 'Free Belgium' }, BELGIUM_FREE, {
  inside: pick('ypres', 'poperinge', 'de_panne', 'nieuport'),
  outside: pick('dixmude', 'messines', 'wytschaete', 'ostend', 'brussels', 'armentieres', 'lille') });
z.zone('britain-1916', { family: 'britain', name: 'Britain' }, BRITAIN, {
  inside: pick('london', 'dover', 'edinburgh'), outside: pick('belfast', 'paris', 'ostend') });

z.write();
