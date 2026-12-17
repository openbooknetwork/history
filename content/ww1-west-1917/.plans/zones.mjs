// The zones of ww1-west-1917: the German Empire with the land its armies held in the West, and the land of France
// and Belgium they did not hold, stage by stage through 1917; Britain and the neutral states beside them. Run from
// the repo root:
//   node content/ww1-west-1917/.plans/zones.mjs
// It writes content/ww1-west-1917/shared/zones/<id>.geojson and the manifest content/ww1-west-1917/.plan/ground.yaml.
//
// How it is built. One front line, FRONT, runs from the North Sea at Nieuport to the Swiss frontier as it stood in
// the winter of 1916-17. With the frontier of the German Empire of 1914 in the east it closes the land the Germans
// held in January 1917, cut to the countries of Natural Earth, so the coasts and the frontiers with the Netherlands,
// Switzerland, Austria and Bohemia are those of today, which are those of 1917 near enough for the scale. Each later
// stage is that land less the ground the Allies took (a GAIN: a region whose one edge is the new front line and
// whose other edges run on the Allied side of the old one, so they only close it) and with the ground the Germans
// took (a LOSS, closed on the German side). Every new piece of front is made once and serves every stage after it.
// The french and belgian zones of a stage are France and Belgium less the german zone of that stage, so the two meet
// on one line.
//
// No line of the front is given by a source as a line: the claims give places and depths (map-design.yaml, basis),
// and no file of the story draws the Yser, the Steenbeek, the Broombeek or the Ailette (Natural Earth lacks them and
// no OpenStreetMap server answered on 9 December 2026). So the front is drawn as estimates, each with the places it
// rests on; the src lines are those a claim gives through its own named places.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('ww1-west-1917');
const end = l => l.points.at(-1), start = l => l.points[0];
const E = (why, pts) => z.est(why, pts);

// ---------------------------------------------------------------------------------------------------------------
// The front of winter 1916-17, from the sea to Switzerland (german-feb-1917, map-design.yaml). In pieces, north to
// south; each piece begins where the last ends.
const STD = 'the front of winter 1916-17 as the standard maps draw it; no claim gives the line';
const F_NIEUPORT = E('the Allied bridgehead beyond the Yser at Nieuport: a narrow foothold in the dunes and a deeper one in the meadows to the outskirts of Lombartzyde (040.42); the line between those places is inferred', [[2.70, 51.19], [2.737, 51.162], [2.746, 51.152], [2.765, 51.141], [2.776, 51.126], [2.785, 51.115]]);
const F_YSER = E('the Yser from Nieuport past Dixmude (German) to Steenstraat, the Belgian front behind the floods (belgian-1917 basis, after 040.42); ' + STD + ', and no file draws the river', [end(F_NIEUPORT), [2.80, 51.085], [2.83, 51.055], [2.856, 51.036], [2.853, 51.00], [2.840, 50.975], [2.835, 50.955], [2.850, 50.935], [2.862, 50.922]]);
const F_YPRES = E('the Ypres salient: Steenstraat, Boesinghe and the canal, Wieltje, Hooge, Sanctuary Wood and Mount Sorrel, Hill 60 and St Eloi (belgian-1917); ' + STD, [end(F_YSER), [2.874, 50.910], [2.877, 50.895], [2.905, 50.879], [2.935, 50.871], [2.941, 50.858], [2.946, 50.846], [2.951, 50.836], [2.953, 50.828], [2.928, 50.822], [2.892, 50.808]]);
const F_MESSINES = E('the British front under the Messines ridge, from St Eloi past Wytschaete and Messines (German) to St Yves (040.11 gives the front of attack from St Yves to Mount Sorrel); ' + STD, [end(F_YPRES), [2.872, 50.795], [2.862, 50.787], [2.857, 50.775], [2.873, 50.760], [2.890, 50.746], [2.905, 50.738], [2.917, 50.728], [2.925, 50.716]]);
const F_LENS = E('the front from the Lys past Armentières (British), Fromelles, Neuve Chapelle, Givenchy and Loos to Lens (German); ' + STD, [end(F_MESSINES), [2.930, 50.700], [2.912, 50.670], [2.890, 50.645], [2.840, 50.607], [2.790, 50.586], [2.752, 50.552], [2.768, 50.533], [2.762, 50.520], [2.775, 50.505], [2.790, 50.492], [2.806, 50.478], [2.806, 50.450], [2.778, 50.425], [2.748, 50.410]]);
const F_VIMY = E('the front along the western foot of Vimy Ridge (German, 020.16) and east of Arras: Souchez, Neuville-Saint-Vaast and Roclincourt Allied; ' + STD, [end(F_LENS), [2.752, 50.394], [2.758, 50.378], [2.765, 50.358], [2.795, 50.328], [2.803, 50.300], [2.808, 50.282], [2.800, 50.265], [2.770, 50.255], [2.740, 50.240], [2.730, 50.230], [2.700, 50.210]]);
const F_SOMME = E('the front of the Somme battlefield after the battles of 1916: Monchy-au-Bois, Gommecourt and Serre German, Beaumont-Hamel, Le Sars and Gueudecourt British, Le Transloy and Péronne German, Bouchavesnes French (010.17 has Serre, Miraumont and Warlencourt German until February); ' + STD, [end(F_VIMY), [2.655, 50.180], [2.645, 50.135], [2.650, 50.100], [2.690, 50.082], [2.720, 50.068], [2.755, 50.075], [2.785, 50.072], [2.850, 50.058], [2.880, 50.048], [2.905, 50.025], [2.920, 49.995], [2.930, 49.970], [2.912, 49.925], [2.905, 49.912]]);
const F_NOYON = E('the front round the Noyon salient: Barleux, Chaulnes, Roye and Lassigny German, Lihons and Ribécourt French, across the Oise to the plateau north of Soissons (010.23 has the retreat deepest near Roye, 010.28 Nesle 9.5 miles behind the old line); ' + STD, [end(F_SOMME), [2.865, 49.890], [2.832, 49.866], [2.790, 49.850], [2.770, 49.822], [2.760, 49.780], [2.722, 49.735], [2.745, 49.703], [2.770, 49.655], [2.810, 49.600], [2.880, 49.555], [2.935, 49.520], [2.990, 49.500], [3.060, 49.470], [3.150, 49.440], [3.250, 49.425], [3.350, 49.416], [3.410, 49.405]]);
const F_AISNE = E('the front on the Aisne: the plateau north of Soissons German with the heights at Crouy (010.29), Missy French and Condé German, then the French bridgehead on the north bank from Fort Condé to Berry-au-Bac (020.27) under the Chemin des Dames, Craonne German; ' + STD, [end(F_NOYON), [3.445, 49.398], [3.472, 49.393], [3.500, 49.408], [3.520, 49.414], [3.560, 49.412], [3.600, 49.418], [3.640, 49.425], [3.660, 49.434], [3.700, 49.442], [3.735, 49.443], [3.770, 49.440], [3.798, 49.436], [3.850, 49.430], [3.885, 49.420], [3.905, 49.405]]);
const F_REIMS = E('the front round Reims: Sapigneul and Loivre French, Courcy and Brimont German (020.27, 020.33), Fort de la Pompelle French, Nogent-l\'Abbesse German; ' + STD, [end(F_AISNE), [3.935, 49.375], [3.960, 49.340], [3.990, 49.318], [4.035, 49.305], [4.075, 49.290], [4.090, 49.262], [4.115, 49.222]]);
const F_CHAMPAGNE = E('the front in Champagne: south of the Moronvilliers hills (German, 020.40) and Aubérive, north of Souain, by Tahure and the Main de Massiges to the Argonne; ' + STD, [end(F_REIMS), [4.190, 49.203], [4.300, 49.192], [4.360, 49.195], [4.420, 49.188], [4.500, 49.190], [4.560, 49.205], [4.620, 49.205], [4.680, 49.208], [4.750, 49.195], [4.790, 49.188], [4.890, 49.198], [4.950, 49.205]]);
const F_VERDUN = E('the front from the Argonne by Vauquois and Avocourt round Verdun: Hill 304 and Mort-Homme German on the left bank (050.25), Champneuville, the Côte du Talou and Samogneux German on the right bank (050.25), Louvemont and Bezonvaux French after December 1916, Vaux French and Damloup German; ' + STD, [end(F_CHAMPAGNE), [5.070, 49.205], [5.150, 49.212], [5.195, 49.215], [5.245, 49.227], [5.280, 49.218], [5.310, 49.224], [5.335, 49.231], [5.370, 49.247], [5.405, 49.261], [5.435, 49.257], [5.470, 49.243], [5.490, 49.205], [5.500, 49.180]]);
const F_STMIHIEL = E('the front round the Saint-Mihiel salient: Les Éparges, the Calonne trench, Saint-Mihiel and Chauvoncourt German, Apremont German, Seicheprey and Flirey French, to the Moselle at Pont-à-Mousson (French); ' + STD, [end(F_VERDUN), [5.560, 49.120], [5.600, 49.062], [5.580, 49.000], [5.545, 48.950], [5.525, 48.895], [5.560, 48.872], [5.620, 48.852], [5.700, 48.858], [5.790, 48.862], [5.840, 48.874], [5.920, 48.893], [6.000, 48.918], [6.070, 48.925]]);
const F_LORRAINE = E('the front in Lorraine and the Vosges, near the frontier of 1871: Nomeny, the Seille, Arracourt, Badonviller and the Ban-de-Sapt, then the crest of the Vosges, the Linge and the Hartmannswillerkopf; Thann and Masevaux French (the corner of Upper Alsace that France held, map-design.yaml), Cernay and Altkirch German, to the Swiss frontier by Pfetterhouse; ' + STD, [end(F_STMIHIEL), [6.230, 48.900], [6.360, 48.780], [6.540, 48.715], [6.710, 48.615], [6.900, 48.505], [7.000, 48.420], [7.050, 48.335], [7.130, 48.235], [7.105, 48.165], [7.150, 48.080], [7.120, 47.985], [7.160, 47.920], [7.205, 47.860], [7.150, 47.825], [7.140, 47.760], [7.200, 47.690], [7.215, 47.620], [7.180, 47.560], [7.175, 47.525], [7.165, 47.497]]);
const FRONT = [F_NIEUPORT, F_YSER, F_YPRES, F_MESSINES, F_LENS, F_VIMY, F_SOMME, F_NOYON, F_AISNE, F_REIMS, F_CHAMPAGNE, F_VERDUN, F_STMIHIEL, F_LORRAINE];

// The frontier of the German Empire of 1914 in the east, and lines that only close the shape
const SOUTH = E('a line through Switzerland, Austria and Bohemia, which are no land of this zone: the countries\' outlines give the Empire\'s frontier there', [end(F_LORRAINE), [7.60, 47.00], [10.50, 46.60], [13.50, 46.80], [16.00, 47.80], [17.50, 48.80], [18.30, 49.60], [18.33, 49.93]]);
const SILESIA = E('the frontier of 1914 between Prussian Upper Silesia and Austria, along the Olza and the Vistula to the Three Emperors\' Corner at Myslowitz (the German Empire in its borders of 1914, map-design.yaml); no claim gives it, drawn from the frontier as the standard maps draw it', [end(SOUTH), [18.55, 49.93], [18.85, 49.98], [19.12, 50.05], [19.18, 50.24]]);
const RUSSIA = E('the frontier of 1914 with the Russian Empire, from the Three Emperors\' Corner to the Baltic at Nimmersatt: Kalisz, Mława, Grajewo and Tauroggen Russian, Ostrowo, Thorn, Soldau, Lyck and Memel German (map-design.yaml); no claim gives it, drawn from the frontier as the standard maps draw it', [end(SILESIA), [19.15, 50.40], [19.05, 50.55], [18.90, 50.75], [18.65, 50.85], [18.40, 51.00], [18.15, 51.10], [18.10, 51.25], [18.07, 51.40], [18.05, 51.55], [18.00, 51.70], [17.95, 51.80], [17.80, 51.88], [17.62, 52.05], [17.75, 52.20], [17.85, 52.30], [18.00, 52.33], [18.25, 52.40], [18.35, 52.55], [18.40, 52.70], [18.55, 52.82], [18.72, 52.92], [18.85, 52.98], [19.05, 53.10], [19.40, 53.18], [19.75, 53.12], [20.20, 53.17], [20.45, 53.20], [20.85, 53.31], [21.25, 53.30], [21.60, 53.30], [22.00, 53.47], [22.25, 53.60], [22.45, 53.72], [22.50, 54.00], [22.55, 54.15], [22.72, 54.33], [22.80, 54.42], [22.89, 54.63], [22.85, 54.77], [22.80, 54.90], [22.72, 55.06], [22.40, 55.10], [22.15, 55.20], [21.95, 55.30], [21.70, 55.45], [21.45, 55.62], [21.25, 55.80], [21.07, 55.87]]);
const BALTIC = E('the open sea round the Empire\'s coasts and the North Sea to Nieuport: the coast cuts it', [end(RUSSIA), [20.90, 55.88], [20.00, 56.30], [14.50, 55.90], [11.00, 56.20], [8.00, 56.00], [3.50, 53.80], [2.60, 51.40], start(F_NIEUPORT)]);
const EAST = [SOUTH, SILESIA, RUSSIA, BALTIC];

// North Schleswig, Prussian from 1864 to 1920: the Danish frontier of 1914 on the Königsau
const KONGEAA = E('the frontier of 1914 with Denmark along the Königsau, Ribe and Kolding Danish (the German Empire in its borders of 1914, map-design.yaml); no claim gives it, drawn from the frontier as the standard maps draw it', [[8.05, 55.33], [8.55, 55.30], [8.80, 55.31], [8.95, 55.42], [9.20, 55.45], [9.47, 55.465], [9.70, 55.45]]);
const SCHLESWIG = z.inter(z.country('Denmark'), z.region(KONGEAA,
  E('the Little Belt and the sea south of Fyn, then the frontier of today: it only closes North Schleswig', [end(KONGEAA), [9.75, 55.25], [9.85, 55.12], [10.08, 55.00], [10.10, 54.70], [8.00, 54.70], start(KONGEAA)])));

const box = (w, s, e, n) => z.mask([[w, s], [e, s], [e, n], [w, n]]);
const LANDS = z.union(z.country('Germany'), z.inter(z.country('France'), box(-6, 42, 8.5, 51.5)), z.country('Belgium'), z.country('Luxembourg'),
  z.country('Poland'), z.inter(z.country('Russia'), box(19, 54, 23.5, 55.5)), z.country('Lithuania'));
const HELD = z.union(z.inter(LANDS, z.region(...FRONT, ...EAST)), SCHLESWIG);

// ---------------------------------------------------------------------------------------------------------------
// The ground the Allies took (gains) and the Germans took (losses). A gain is the new front and a line on the
// Allied side that only closes it; a loss is the new front and a line on the German side.
const BEHIND = 'a line on the Allied side of the old front: it only closes the ground taken';
const AHEAD = 'a line on the German side of the front: it only closes the ground the Germans took';
const gain = (line, ...back) => z.region(line, E(BEHIND, [end(line), ...back, start(line)]));
const loss = (line, ...back) => z.region(line, E(AHEAD, [end(line), ...back, start(line)]));

// 010: the Ancre, 22 February
const RI = E('the R.I line from Essarts to Le Transloy (010.16), with Serre, Miraumont and Warlencourt given up (010.17) and Loupart Wood still held until 11 March (010.18, not drawn: map-design.yaml); the line between those places is inferred', [[2.630, 50.140], [2.685, 50.145], [2.720, 50.118], [2.765, 50.100], [2.780, 50.092], [2.810, 50.077], [2.850, 50.066], [2.885, 50.052], [2.875, 50.038]]);
const G_ANCRE = gain(RI, [2.800, 50.045], [2.660, 50.060], [2.600, 50.120]);
// 010: the retreat, 20 March. The outposts in front of the Siegfried position still German (010.31, 010.33)
const OUTPOSTS = E('the German outposts in front of the Siegfried position on 20 March: Croisilles, Ecoust, Noreuil, Épehy and Savy still German (010.31), the positions west of Saint-Quentin too (010.33); Bapaume, Péronne, Nesle, Ham, Noyon and Lassigny behind the Allied line (010.28); the Siegfried position from Neuville-Vitasse past Saint-Quentin and La Fère to the Aisne east of Soissons (010.8) and the heights at Crouy given up (010.29); the line between the outposts is inferred', [[2.785, 50.268], [2.812, 50.247], [2.815, 50.230], [2.840, 50.210], [2.865, 50.200], [2.885, 50.170], [2.912, 50.155], [2.950, 50.140], [3.000, 50.128], [3.020, 50.110], [3.050, 50.090], [3.060, 50.060], [3.090, 50.030], [3.110, 50.000], [3.140, 49.980], [3.150, 49.950], [3.160, 49.900], [3.170, 49.830], [3.200, 49.800], [3.250, 49.760], [3.330, 49.720], [3.335, 49.665]]);
const SIEG_S = E('the Siegfried position from La Fère by the forest of Saint-Gobain, Coucy and Vauxaillon to Laffaux and down to the Aisne east of Soissons (010.8; 010.36 has the French at the outskirts of Laffaux on 1 April); the line between those places is inferred', [end(OUTPOSTS), [3.300, 49.620], [3.300, 49.560], [3.345, 49.515], [3.385, 49.472], [3.420, 49.452], [3.432, 49.420], [3.440, 49.400], [3.440, 49.385]]);
const G_MARCH = z.region(OUTPOSTS, SIEG_S, E(BEHIND, [end(SIEG_S), [3.300, 49.370], [3.000, 49.420], [2.880, 49.480], [2.700, 49.560], [2.660, 49.720], [2.690, 49.860], [2.740, 50.000], [2.700, 50.050], [2.600, 50.130], [2.600, 50.200], [2.700, 50.260], start(OUTPOSTS)]));
// 010: closed up to the Siegfried position, early April
const SIEGFRIED = E('the front just in front of the Siegfried position (010.8) once the outposts were taken: Croisilles, Ecoust and Noreuil on 2 April, Épehy by 1 April, Savy in early April (010.31), the German positions west of Saint-Quentin by 4 April (010.33); Neuville-Vitasse, Bullecourt, Quéant, Havrincourt, Bellicourt and Saint-Quentin German; the line is inferred', [[2.800, 50.245], [2.822, 50.238], [2.842, 50.222], [2.875, 50.210], [2.895, 50.200], [2.912, 50.186], [2.940, 50.172], [2.955, 50.163], [2.985, 50.160], [3.000, 50.168], [3.020, 50.163], [3.040, 50.145], [3.045, 50.128], [3.060, 50.115], [3.075, 50.105], [3.100, 50.090], [3.135, 50.087], [3.165, 50.085], [3.172, 50.060], [3.172, 50.040], [3.190, 50.020], [3.200, 49.980], [3.210, 49.955], [3.220, 49.925], [3.222, 49.890], [3.232, 49.870], [3.228, 49.855], [3.235, 49.835], [3.245, 49.818], [3.270, 49.790], [3.300, 49.760], [3.350, 49.740], [3.355, 49.700], [3.338, 49.668], [3.300, 49.660]]);
const G_SIEG = gain(SIEGFRIED, [3.150, 49.800], [3.050, 50.000], [2.900, 50.150], [2.780, 50.230]);

// 020: Arras, evening of 9 April
const VIMY9 = E('the front on the evening of 9 April: most of Vimy Ridge Canadian without the Pimple and Hill 145 (020.16), the Third Army some kilometres forward astride the Scarpe (020.14, 020.15), with Fampoux and Neuville-Vitasse, which no claim names, drawn behind it; no claim gives the line, which is inferred from the depth', [[2.740, 50.388], [2.762, 50.388], [2.766, 50.372], [2.782, 50.358], [2.792, 50.352], [2.812, 50.343], [2.832, 50.328], [2.852, 50.310], [2.875, 50.300], [2.877, 50.285], [2.862, 50.270], [2.855, 50.255], [2.845, 50.238], [2.830, 50.225], [2.815, 50.225]]);
const G_VIMY = gain(VIMY9, [2.760, 50.250], [2.730, 50.330]);
// 020: Arras, 14 April
const ARRAS14 = E('the front from 14 April: all of Vimy Ridge with Thélus, Hill 145 and the Pimple (020.16, 020.17), Monchy-le-Preux a marker of the section, Héninel, Wancourt and 2,000 yards of the Hindenburg Line south of the Cojeul (020.25), Bullecourt German; the break-in about 6 km deep (020.15); the line between those places is inferred', [[2.735, 50.398], [2.755, 50.402], [2.790, 50.392], [2.805, 50.375], [2.840, 50.360], [2.850, 50.335], [2.870, 50.328], [2.888, 50.306], [2.900, 50.293], [2.905, 50.270], [2.870, 50.260], [2.885, 50.245], [2.878, 50.228], [2.882, 50.212], [2.870, 50.200]]);
const G_ARRAS = gain(ARRAS14, [2.800, 50.220], [2.720, 50.300], [2.700, 50.390]);
// 020: Arras, 17 May
const ARRAS_MAY = E('the front from 17 May: Arleux (020.47, 020.48) and Gavrelle (020.45) British, Fresnoy German (020.49: no claim says how long it was held), Roeux German (020.45, 020.48), the line through Guémappe (020.45), Bullecourt village and the foothold in the Hindenburg Line towards Riencourt British (020.50, 020.51); the line between those places is inferred', [[2.800, 50.380], [2.825, 50.378], [2.888, 50.378], [2.884, 50.364], [2.882, 50.345], [2.897, 50.327], [2.893, 50.306], [2.902, 50.293], [2.912, 50.270], [2.875, 50.255], [2.905, 50.232], [2.905, 50.212], [2.937, 50.194], [2.945, 50.186], [2.930, 50.172]]);
const G_ARRAS_MAY = gain(ARRAS_MAY, [2.850, 50.200], [2.780, 50.300]);

// 020: the Aisne, evening of 16 April
const AISNE16 = E('the front on the evening of 16 April: the foremost German line taken along the slope of the Chemin des Dames (020.32), half a mile by the Sixth Army (020.34; the few hundred yards near Laffaux are too little to draw, and Condé stays German until 17 April, 020.38), the 153rd Division to the Chemin des Dames south of Courtecon (020.34), stopped near Braye, Vauclerc and Craonne (020.32), and north of Berry-au-Bac the second position between the Aisne and the Miette (020.33); the line is inferred from those depths', [[3.485, 49.395], [3.490, 49.415], [3.520, 49.425], [3.560, 49.422], [3.598, 49.420], [3.625, 49.421], [3.635, 49.440], [3.665, 49.442], [3.730, 49.450], [3.785, 49.442], [3.830, 49.442], [3.880, 49.447], [3.920, 49.440], [3.945, 49.428], [3.952, 49.405], [3.958, 49.388], [3.945, 49.368]]);
const G_AISNE = gain(AISNE16, [3.900, 49.380], [3.700, 49.410], [3.500, 49.390]);
const COURCY = E('Courcy, taken by the Russian 1st Brigade on 16 April (020.33); the line round it is inferred', [[3.982, 49.330], [3.998, 49.330], [4.012, 49.318], [4.002, 49.304]]);
const G_COURCY = gain(COURCY, [3.975, 49.315]);
// 020: the Aisne, 17 April: the Germans fall back to the Siegfried position from Laffaux Mill to Courtecon
const LAFFAUX_W = E('the front west of Laffaux on the German withdrawal of 17 April, from the old line to Laffaux; inferred', [[3.410, 49.442], [3.440, 49.452]]);
const MILL_COURTECON = z.src('020.38', [end(LAFFAUX_W), [3.613, 49.452]]);
const COURTECON_E = E('the front east of Courtecon, from the Siegfried position back to the line of 16 April; inferred', [end(MILL_COURTECON), [3.640, 49.437]]);
const G_APRIL = z.region(LAFFAUX_W, MILL_COURTECON, COURTECON_E, E(BEHIND, [end(COURTECON_E), [3.660, 49.420], [3.600, 49.400], [3.480, 49.380], [3.420, 49.380], [3.400, 49.420], start(LAFFAUX_W)]));
const HILLS = E('the Moronvilliers hills taken on 17 April: Mont Cornillet, Mont Blond and Mont sans Nom (020.40); the line beyond their crests is inferred', [[4.290, 49.185], [4.300, 49.205], [4.318, 49.222], [4.345, 49.226], [4.380, 49.222], [4.405, 49.207], [4.410, 49.185]]);
const G_HILLS = gain(HILLS, [4.350, 49.170]);
// 020: the Aisne, 4 and 5 May
const MILL = E('Laffaux Mill and Moisy Farm, taken on 5 May (020.54); the line round them is inferred', [[3.405, 49.448], [3.420, 49.468], [3.440, 49.470], [3.460, 49.460], [3.470, 49.448]]);
const G_MILL = gain(MILL, [3.430, 49.435]);
const CRAONNE = E('Craonne, the edge of the Californie plateau and Vauclair, taken on 4 and 5 May (020.54); the Germans keep the middle of the ridge and the Ailette; the line is inferred', [[3.700, 49.440], [3.735, 49.460], [3.770, 49.457], [3.792, 49.452], [3.812, 49.448], [3.820, 49.435]]);
const G_CRAONNE = gain(CRAONNE, [3.760, 49.425]);

// 040: Messines and Nieuport
const RIDGE = E('the crest of the Messines ridge from Mount Sorrel to St Yves (040.11), with Messines and Wytschaete (040.19), taken by 5 a.m. on 7 June, posts on the eastern slope (040.22); the line on the slope is inferred', [[2.945, 50.831], [2.956, 50.824], [2.940, 50.813], [2.915, 50.797], [2.902, 50.790], [2.905, 50.775], [2.910, 50.765], [2.915, 50.750], [2.912, 50.738], [2.903, 50.734]]);
const G_RIDGE = gain(RIDGE, [2.840, 50.760], [2.850, 50.810]);
const MESS_N = E('the front of 14 June from Mount Sorrel to the German line at Klein Zillebeke, the Oosttaverne line and the Blauwepoortbeek in British hands (040.25, 040.27, 040.29); inferred, west of Klein Zillebeke, which stays German (040.28), and west of Hollebeke, which IX and X Corps take only on 31 July (050.12)', [[2.945, 50.831], [2.946, 50.813], [2.936, 50.803]]);
const MESS_LINE = z.src('040.28', [end(MESS_N), [2.962, 50.785], [2.962, 50.757]]);
const BASSEVILLE = E('from Bas Warneton round La Basse Ville to Deulemont: La Basse Ville, a southern outlier of Warneton, stays German until the New Zealanders take it on 31 July, their attacks of June having failed (050.12; Bean, RCDIG1069507); the line round it is inferred', [end(MESS_LINE), [2.930, 50.755], [2.928, 50.743], [2.951, 50.733]]);
const MESS_S = E('from Deulemont along the Lys to the old front at Le Touquet: the French bank of the Lys stays as it was (map-design.yaml); inferred', [end(BASSEVILLE), [2.940, 50.725], [2.930, 50.719], [2.912, 50.726]]);
const G_MESS = z.region(MESS_N, MESS_LINE, BASSEVILLE, MESS_S, E(BEHIND, [end(MESS_S), [2.840, 50.750], [2.850, 50.810], start(MESS_N)]));
const DUNES = E('the bridgehead in the dunes beyond the Yser at Nieuport, taken by the German 3rd Marine Division on 10 July between Lombartzyde and the sea (040.42, 040.43); the meadows towards Lombartzyde stay Allied; the line along the river is inferred', [[2.690, 51.180], [2.722, 51.150], [2.735, 51.144], [2.752, 51.146], [2.758, 51.149]]);
const L_DUNES = loss(DUNES, [2.762, 51.170], [2.730, 51.200]);

// 050: Pilckem Ridge, 31 July; Langemarck and Hill 70, 16 August; Verdun, 20 to 26 August
const STEENBEEK = E('the front of 2 August in the north: Bixschoote taken by the French (050.9), Pilckem ridge and the Steenbeek reached (050.9), St Julien retaken by the Germans and the British dug in along the Steenbeek (050.10), Westhoek reached and the plateau held, Bellewaarde ridge and Stirling Castle taken (050.11, 050.38); no file draws the Steenbeek, so the line is inferred', [[2.850, 50.925], [2.868, 50.942], [2.885, 50.932], [2.905, 50.915], [2.925, 50.896], [2.934, 50.886], [2.945, 50.875], [2.955, 50.862], [2.968, 50.855], [2.962, 50.845], [2.966, 50.835], [2.945, 50.830]]);
const G_PILCKEM_N = gain(STEENBEEK, [2.900, 50.860], [2.860, 50.900]);
const HOLLEBEKE = E('the front of 2 August in the south: Klein Zillebeke, Hollebeke and La Basse Ville taken and posts near Gapaard (050.12); the line is inferred', [[2.945, 50.831], [2.966, 50.812], [2.970, 50.795], [2.968, 50.778], [2.962, 50.760], [2.952, 50.745], [2.940, 50.730]]);
const G_PILCKEM_S = gain(HOLLEBEKE, [2.880, 50.760], [2.900, 50.810]);
const BROOMBEEK = E('the front of 16 August in the north: the French past Drie Grachten to the south bank of the Broombeek, Langemarck and the Wilhelmstellung north of the Ypres-Staden railway taken (050.17, 050.40), the north end of St Julien held (050.18); no file draws the Broombeek, so the line is inferred', [[2.825, 50.960], [2.840, 50.964], [2.870, 50.957], [2.900, 50.942], [2.930, 50.925], [2.941, 50.905], [2.950, 50.890], [2.955, 50.876], [2.945, 50.868]]);
const G_LANGEMARCK = gain(BROOMBEEK, [2.900, 50.880], [2.840, 50.930]);
const HILL70 = E('Hill 70 on the north side of Lens, taken by the Canadians on 15 August, Lens itself German (050.27, 050.31); the line is inferred', [[2.795, 50.458], [2.815, 50.462], [2.832, 50.450], [2.826, 50.437], [2.800, 50.435]]);
const G_HILL70 = gain(HILL70, [2.780, 50.445]);
const VERDUN = E('the front of 26 August at Verdun: Mort-Homme and Hill 304 on the left bank, Bois Talou, Champneuville, Côte 344 and Samogneux on the right bank, to the outskirts of Beaumont (050.25), on a front of about 18 km (050.42); the line is inferred', [[5.120, 49.200], [5.140, 49.222], [5.190, 49.238], [5.222, 49.247], [5.255, 49.256], [5.290, 49.258], [5.315, 49.264], [5.360, 49.268], [5.390, 49.277], [5.405, 49.268], [5.400, 49.252]]);
const G_VERDUN = gain(VERDUN, [5.300, 49.200]);

// 060: Plumer's steps
const MENIN = E('the front of 20 September: the near edge of the Gheluvelt plateau astride the Menin Road, without part of Tower Hamlets spur (060.7), the main ridge to the west edge of Polygon Wood and the Anzac spur to Garter Point, the Zonnebeke spur, the Gravenstafel and Poelcappelle spurs (060.8), steps of no more than about 1,500 yards (060.4); the line is inferred', [[2.955, 50.810], [2.978, 50.826], [2.990, 50.840], [2.992, 50.855], [2.990, 50.866], [2.975, 50.875], [2.965, 50.890], [2.955, 50.905], [2.940, 50.916], [2.925, 50.915]]);
const G_MENIN = gain(MENIN, [2.940, 50.880], [2.945, 50.830]);
const POLYGON = E('the front of 26 September: Tower Hamlets passed, the rest of Polygon Wood, the Butte and part of Flandern I, the Tokio spur to the edge of Zonnebeke, the western slope of Hill 40 (060.13); the line is inferred', [[2.970, 50.820], [2.995, 50.828], [3.005, 50.840], [3.012, 50.858], [3.008, 50.866], [2.998, 50.869], [2.982, 50.878], [2.965, 50.878]]);
const G_POLYGON = gain(POLYGON, [2.960, 50.850]);
const BROODSEINDE = E('the front of 4 October: the whole Gheluvelt plateau and the Broodseinde ridge taken but a dent at Daisy Wood, Passchendaele and the Bellevue spur German, Poelcappelle entered (060.17); the line is inferred', [[2.990, 50.820], [3.020, 50.830], [3.026, 50.850], [3.032, 50.875], [3.022, 50.884], [3.010, 50.888], [2.995, 50.895], [2.980, 50.900], [2.958, 50.917], [2.945, 50.925], [2.930, 50.918]]);
const G_BROOD = gain(BROODSEINDE, [2.960, 50.890], [2.980, 50.850]);
const HOUTHULST = E('the front of 9 October in the north: the British left and the French gain ground towards Houthulst Forest (060.27); the main attacks are thrown back to their start (060.25, 060.29); the line is inferred', [[2.860, 50.955], [2.880, 50.966], [2.910, 50.956], [2.930, 50.946], [2.945, 50.935], [2.935, 50.915]]);
const G_HOUTHULST = gain(HOUTHULST, [2.900, 50.935]);

// 070: Passchendaele and the Ailette
const CREST = E('the front of 30 October: the Bellevue spur and Wolf Copse (070.23), Decline Copse by the Roulers railway (070.23), Crest Farm, Source, Vapour and Furst Farms and the Meetcheele crossroads (070.24), the village German; the line is inferred', [[3.020, 50.875], [3.030, 50.887], [3.016, 50.896], [3.009, 50.899], [3.004, 50.908], [2.995, 50.913], [2.985, 50.914], [2.978, 50.909], [2.968, 50.906], [2.975, 50.895]]);
const G_CREST = gain(CREST, [2.990, 50.885]);
const VILLAGE = E('the front of 10 November: Passchendaele, Mosselmarkt and Goudberg (070.26), the crossroads and Venture Farm on the Westrozebeke road without Hill 52 (070.27), short of Westrozebeke (070.32); the line is inferred', [[3.025, 50.885], [3.036, 50.896], [3.031, 50.910], [3.022, 50.919], [3.008, 50.924], [2.997, 50.923], [2.985, 50.918], [2.980, 50.910]]);
const G_VILLAGE = gain(VILLAGE, [3.000, 50.900]);
const AILETTE = E('the Ailette, to whose north bank the Germans left the Chemin des Dames in the night of 1/2 November (070.10), after losing Fort de la Malmaison (070.7), Allemant, Vaudesson, Chavignon and Pinon (070.8); no file draws the river, so the line is inferred', [[3.395, 49.460], [3.395, 49.478], [3.440, 49.500], [3.480, 49.505], [3.520, 49.497], [3.570, 49.490], [3.620, 49.485], [3.670, 49.480], [3.720, 49.480], [3.770, 49.474], [3.800, 49.465], [3.805, 49.450], [3.800, 49.440]]);
const G_AILETTE = gain(AILETTE, [3.600, 49.420], [3.420, 49.440]);

// 080: Cambrai
const CAMBRAI_W = E('the front on the evening of 20 November in the west: Havrincourt, Graincourt and the Bapaume-Cambrai road before Bourlon Wood (080.46), Flesquières held at the first objective (080.11), Ribécourt taken (080.47), between the Canal du Nord and the St Quentin canal (080.1); the line is inferred, the break-in several kilometres deep (080.10)', [[3.045, 50.120], [3.065, 50.135], [3.060, 50.150], [3.090, 50.160], [3.120, 50.160], [3.126, 50.148], [3.130, 50.138], [3.124, 50.130], [3.110, 50.122], [3.118, 50.111], [3.135, 50.118], [3.170, 50.130]]);
const CAMBRAI_E = E('the front on the evening of 20 November in the east: Marcoing (080.47), Masnières entered at midday (080.47), Lateau Wood (080.46), to the St Quentin canal at Banteux (080.1); the line is inferred', [end(CAMBRAI_W), [3.180, 50.126], [3.215, 50.120], [3.220, 50.100], [3.212, 50.075], [3.205, 50.060], [3.168, 50.064]]);
const G_CAMBRAI = z.region(CAMBRAI_W, CAMBRAI_E, E(BEHIND, [end(CAMBRAI_E), [3.100, 50.080], start(CAMBRAI_W)]));
const BOURLON = E('the front of 28 November: Flesquières left by the Germans in the night of 20/21 November (080.16), the salient into Bourlon Wood to the crest of the ridge with Bourlon village and the northern tip of the wood German (080.20), Fontaine retaken by the Germans (080.18), Moeuvres German; a salient some nine miles wide and four deep (080.49); the line is inferred', [[3.045, 50.120], [3.062, 50.145], [3.080, 50.155], [3.100, 50.165], [3.122, 50.170], [3.140, 50.165], [3.152, 50.160], [3.162, 50.145], [3.178, 50.138], start(CAMBRAI_E)]);
const G_BOURLON = gain(BOURLON, [3.150, 50.100], [3.080, 50.100]);
const DEC_N = E('the front of 7 December in the north: the strip of the Hindenburg Line round Havrincourt, Ribécourt and Flesquières kept by the British (080.31, as Wikipedia, Fasse, the NAM and LoCicero give it; the AWM, that all was retaken, is not drawn: map-design.yaml); the line is inferred', [[3.045, 50.120], [3.060, 50.135], [3.090, 50.140], [3.115, 50.135], [3.140, 50.125], [3.145, 50.105], [3.145, 50.090], [3.130, 50.075]]);
const G_DEC = gain(DEC_N, [3.100, 50.080], [3.040, 50.100]);
const DEC_S = E('the front of 7 December in the south: the sector the Germans took south of Welsh Ridge (080.31) with La Vacquerie (080.29), Gonnelieu and Villers-Guislain, Gouzeaucourt retaken by the British (080.26); the line is inferred', [end(DEC_N), [3.130, 50.060], [3.140, 50.045], [3.135, 50.030], [3.150, 50.015], [3.205, 50.000]]);
const L_DEC = loss(DEC_S, [3.210, 50.060], [3.170, 50.090]);

// ---------------------------------------------------------------------------------------------------------------
// The stages: the land the Germans held, less what the Allies took, with what the Germans took
const held = (gains, losses = []) => {
  const g = gains.length ? z.diff(HELD, ...gains) : HELD;
  return losses.length ? z.union(g, ...losses) : g;
};
const S_ANCRE = [G_ANCRE], S_MARCH = [...S_ANCRE, G_MARCH], S_SIEG = [...S_MARCH, G_SIEG];
const S_VIMY = [...S_SIEG, G_VIMY], S_ARRAS = [...S_SIEG, G_VIMY, G_ARRAS];
const S_AISNE = [...S_ARRAS, G_AISNE, G_COURCY], S_APRIL = [...S_AISNE, G_APRIL, G_HILLS];
const S_MAY = [...S_APRIL, G_ARRAS_MAY, G_MILL, G_CRAONNE];
const S_RIDGE = [...S_MAY, G_RIDGE], S_MESS = [...S_RIDGE, G_MESS];
const S_PILCKEM = [...S_MESS, G_PILCKEM_N, G_PILCKEM_S], S_LANGEMARCK = [...S_PILCKEM, G_LANGEMARCK, G_HILL70];
const S_VERDUN = [...S_LANGEMARCK, G_VERDUN];
const S_MENIN = [...S_VERDUN, G_MENIN], S_POLYGON = [...S_MENIN, G_POLYGON], S_BROOD = [...S_POLYGON, G_BROOD];
const S_POEL = [...S_BROOD, G_HOUTHULST], S_AILETTE = [...S_POEL, G_AILETTE];
const S_CREST = [...S_AILETTE, G_CREST], S_VILLAGE = [...S_CREST, G_VILLAGE];
const S_CAMBRAI = [...S_VILLAGE, G_CAMBRAI], S_BOURLON = [...S_CAMBRAI, G_BOURLON], S_DEC = [...S_VILLAGE, G_DEC];
const D = [L_DUNES], NONE = [];

const FRANCE = z.inter(z.country('France'), box(-6, 42, 8.5, 51.5)), BELGIUM = z.country('Belgium');
const GERMAN = { name: 'Germany and the land it holds' }, FRENCH = { name: 'France' }, BELGIAN = { name: 'Belgium' };

// places each stage must hold or leave: [lng, lat]
const P = {
  berlin: [13.40, 52.52], strasbourg: [7.75, 48.58], metz: [6.18, 49.12], luxembourg: [6.13, 49.61], brussels: [4.35, 50.85],
  lille: [3.06, 50.63], posen: [16.93, 52.41], konigsberg: [20.51, 54.71], memel: [21.14, 55.71], breslau: [17.04, 51.11], haderslev: [9.49, 55.25],
  warsaw: [21.01, 52.23], kalisz: [18.09, 51.76], krakow: [19.94, 50.06], ribe: [8.76, 55.33], kolding: [9.47, 55.50], basel: [7.59, 47.56], amsterdam: [4.90, 52.37],
  paris: [2.35, 48.86], arras: [2.78, 50.29], amiens: [2.30, 49.89], reims: [4.03, 49.26], verdun: [5.38, 49.16], nancy: [6.18, 48.69], belfort: [6.86, 47.64],
  thann: [7.10, 47.81], masevaux: [7.00, 47.77], cernay: [7.18, 47.81], altkirch: [7.24, 47.62], soissons: [3.32, 49.38], compiegne: [2.83, 49.42],
  ypres: [2.885, 50.851], poperinge: [2.72, 50.855], furnes: [2.66, 51.07], nieuport: [2.751, 51.128], dixmude: [2.866, 51.033], ostend: [2.92, 51.22], roulers: [3.12, 50.95],
  armentieres: [2.88, 50.69], lens: [2.83, 50.43], laon: [3.62, 49.56], saintquentin: [3.29, 49.85], cambrai: [3.235, 50.175], stmihiel: [5.54, 48.89], pontamousson: [6.05, 48.905],
  // 010
  serre: [2.66, 50.10], miraumont: [2.73, 50.09], warlencourt: [2.79, 50.08], loupart: [2.785, 50.092], bapaume: [2.85, 50.10], peronne: [2.93, 49.93],
  nesle: [2.91, 49.76], ham: [3.07, 49.75], noyon: [3.00, 49.58], lassigny: [2.85, 49.59], roye: [2.79, 49.70], crouy: [3.36, 49.42],
  croisilles: [2.88, 50.20], ecoust: [2.905, 50.172], noreuil: [2.932, 50.165], epehy: [3.13, 50.00], savy: [3.19, 49.83],
  bullecourt: [2.928, 50.192], queant: [3.01, 50.18], havrincourt: [3.09, 50.11], neuvillevitasse: [2.83, 50.245],
  // 020
  thelus: [2.80, 50.355], pimple: [2.776, 50.390], hill145: [2.774, 50.371], fampoux: [2.87, 50.30], monchy: [2.89, 50.27], heninel: [2.86, 50.235], wancourt: [2.872, 50.245],
  guemappe: [2.876, 50.258], roeux: [2.905, 50.300], gavrelle: [2.885, 50.326], arleux: [2.876, 50.372], fresnoy: [2.895, 50.358],
  craonne: [3.792, 49.445], courcy: [4.00, 49.318], brimont: [4.025, 49.32], malmaison: [3.50, 49.47], laffauxmill: [3.437, 49.462], braye: [3.62, 49.427], conde: [3.465, 49.402],
  cornillet: [4.318, 49.212], montblond: [4.343, 49.216], sansnom: [4.378, 49.212], vauclair: [3.735, 49.453], chavignon: [3.52, 49.48], pinon: [3.447, 49.488], allemant: [3.452, 49.470],
  // 040
  messines: [2.896, 50.765], wytschaete: [2.882, 50.788], oosttaverne: [2.920, 50.782], houthem: [2.975, 50.782], lombartzyde: [2.755, 51.155], dunes: [2.732, 51.152], meadows: [2.762, 51.137],
  // 050
  bixschoote: [2.865, 50.935], pilckem: [2.895, 50.903], stjulien: [2.940, 50.888], langemarck: [2.917, 50.912], westhoek: [2.962, 50.854], gheluvelt: [3.018, 50.836],
  kleinzillebeke: [2.950, 50.815], hollebeke: [2.942, 50.802], labasseville: [2.938, 50.750], hill70: [2.818, 50.447], morthomme: [5.24, 49.236], hill304: [5.20, 49.222], samogneux: [5.305, 49.252], champneuville: [5.318, 49.236], beaumont: [5.40, 49.285],
  // 060
  polygonwood: [3.002, 50.860], zonnebeke: [2.990, 50.872], broodseinde: [3.020, 50.876], passchendaele: [3.020, 50.900], bellevue: [2.995, 50.903], houthulst: [2.95, 50.965], poelcappelle: [2.952, 50.918],
  // 070
  mosselmarkt: [3.018, 50.912], westrozebeke: [2.990, 50.935], crestfarm: [3.012, 50.893],
  // 080
  graincourt: [3.074, 50.142], flesquieres: [3.118, 50.120], ribecourt: [3.120, 50.100], marcoing: [3.175, 50.120], masnieres: [3.205, 50.112], bourlon: [3.114, 50.178],
  fontaine: [3.160, 50.170], moeuvres: [3.067, 50.158], lavacquerie: [3.150, 50.080], gonnelieu: [3.155, 50.060], villersguislain: [3.155, 50.040], gouzeaucourt: [3.115, 50.058],
};
const pick = (...names) => Object.fromEntries(names.map(n => [n, P[n]]));
const ALWAYS_IN = ['berlin', 'strasbourg', 'metz', 'luxembourg', 'brussels', 'lille', 'posen', 'konigsberg', 'memel', 'breslau', 'haderslev', 'cernay', 'altkirch', 'dixmude', 'ostend', 'roulers', 'lens', 'laon', 'saintquentin', 'cambrai', 'stmihiel'];
const ALWAYS_OUT = ['warsaw', 'kalisz', 'krakow', 'ribe', 'kolding', 'basel', 'amsterdam', 'paris', 'arras', 'amiens', 'reims', 'verdun', 'nancy', 'belfort', 'thann', 'masevaux', 'soissons', 'compiegne', 'ypres', 'poperinge', 'furnes', 'nieuport', 'armentieres', 'pontamousson'];

const stage = (key, gains, losses, ins, outs) => {
  const shape = held(gains, losses);
  return { shape, tests: { inside: pick(...ALWAYS_IN, ...ins), outside: pick(...ALWAYS_OUT, ...outs) } };
};
const ST = {
  feb: stage('feb', NONE, NONE, ['serre', 'miraumont', 'warlencourt', 'bapaume', 'peronne', 'nesle', 'noyon', 'lassigny', 'roye', 'crouy', 'morthomme', 'hill304', 'champneuville', 'samogneux', 'messines', 'courcy', 'brimont', 'craonne', 'cornillet'], ['dunes', 'meadows']),
  ancre: stage('ancre', S_ANCRE, NONE, ['loupart', 'bapaume', 'peronne', 'noyon'], ['serre', 'miraumont', 'warlencourt']),
  march: stage('march', S_MARCH, NONE, ['croisilles', 'ecoust', 'noreuil', 'epehy', 'savy', 'bullecourt', 'queant', 'neuvillevitasse'], ['bapaume', 'peronne', 'nesle', 'ham', 'noyon', 'lassigny', 'crouy']),
  sieg: stage('sieg', S_SIEG, NONE, ['bullecourt', 'queant', 'havrincourt', 'neuvillevitasse', 'conde', 'braye'], ['croisilles', 'ecoust', 'noreuil', 'epehy', 'savy', 'crouy']),
  vimy: stage('vimy', S_VIMY, NONE, ['pimple', 'hill145', 'monchy', 'wancourt', 'heninel', 'bullecourt'], ['neuvillevitasse', 'fampoux']),
  arras: stage('arras', S_ARRAS, NONE, ['bullecourt', 'roeux', 'gavrelle', 'arleux', 'craonne'], ['thelus', 'pimple', 'hill145', 'monchy', 'heninel', 'wancourt']),
  aisne: stage('aisne', S_AISNE, NONE, ['craonne', 'braye', 'conde', 'malmaison', 'laffauxmill', 'cornillet'], ['courcy']),
  april: stage('april', S_APRIL, NONE, ['laffauxmill', 'malmaison', 'craonne'], ['braye', 'conde', 'cornillet', 'montblond', 'sansnom']),
  may: stage('may', S_MAY, NONE, ['roeux', 'fresnoy', 'malmaison', 'chavignon', 'messines', 'lombartzyde'], ['gavrelle', 'arleux', 'guemappe', 'bullecourt', 'craonne', 'vauclair', 'laffauxmill', 'dunes', 'meadows']),
  ridge: stage('ridge', S_RIDGE, NONE, ['oosttaverne', 'houthem', 'kleinzillebeke', 'hollebeke', 'labasseville'], ['messines', 'wytschaete']),
  mess: stage('mess', S_MESS, NONE, ['houthem', 'lombartzyde', 'kleinzillebeke', 'hollebeke', 'labasseville'], ['messines', 'oosttaverne', 'dunes']),
  nieuport: stage('nieuport', S_MESS, D, ['dunes', 'lombartzyde', 'bixschoote', 'pilckem', 'kleinzillebeke', 'hollebeke', 'labasseville'], ['meadows', 'oosttaverne']),
  pilckem: stage('pilckem', S_PILCKEM, D, ['stjulien', 'langemarck', 'gheluvelt', 'dunes'], ['bixschoote', 'pilckem', 'westhoek', 'kleinzillebeke', 'hollebeke', 'labasseville']),
  langemarck: stage('langemarck', S_LANGEMARCK, D, ['gheluvelt', 'lens', 'morthomme'], ['langemarck', 'stjulien', 'hill70']),
  verdun: stage('verdun', S_VERDUN, D, ['beaumont', 'polygonwood'], ['morthomme', 'hill304', 'samogneux', 'champneuville', 'hill70']),
  menin: stage('menin', S_MENIN, D, ['polygonwood', 'zonnebeke'], []),
  polygon: stage('polygon', S_POLYGON, D, ['broodseinde', 'passchendaele'], ['polygonwood']),
  brood: stage('brood', S_BROOD, D, ['passchendaele', 'bellevue', 'houthulst'], ['broodseinde', 'polygonwood']),
  poel: stage('poel', S_POEL, D, ['passchendaele', 'bellevue', 'houthulst', 'malmaison'], ['broodseinde']),
  ailette: stage('ailette', S_AILETTE, D, ['passchendaele', 'bellevue', 'laon'], ['malmaison', 'chavignon', 'pinon', 'allemant', 'craonne']),
  crest: stage('crest', S_CREST, D, ['passchendaele', 'westrozebeke'], ['bellevue', 'crestfarm', 'malmaison']),
  village: stage('village', S_VILLAGE, D, ['westrozebeke', 'havrincourt', 'flesquieres'], ['passchendaele', 'mosselmarkt']),
  cambrai: stage('cambrai', S_CAMBRAI, D, ['flesquieres', 'bourlon', 'fontaine', 'moeuvres'], ['havrincourt', 'graincourt', 'ribecourt', 'marcoing', 'masnieres', 'passchendaele']),
  bourlon: stage('bourlon', S_BOURLON, D, ['bourlon', 'fontaine', 'moeuvres'], ['flesquieres', 'havrincourt', 'graincourt', 'ribecourt', 'marcoing']),
  dec: stage('dec', S_DEC, [L_DUNES, L_DEC], ['lavacquerie', 'gonnelieu', 'villersguislain', 'marcoing', 'bourlon'], ['havrincourt', 'ribecourt', 'flesquieres', 'gouzeaucourt', 'passchendaele']),
};

// the german zones, and the french and belgian zones each cut by the german zone of its own stage
const GZ = { feb: 'german-feb-1917', ancre: 'german-ancre-1917', march: 'german-march-1917', sieg: 'german-siegfried-1917', vimy: 'german-vimy-1917',
  arras: 'german-arras-1917', aisne: 'german-aisne-1917', april: 'german-april-1917', may: 'german-may-1917', ridge: 'german-messines-ridge-1917',
  mess: 'german-messines-1917', nieuport: 'german-nieuport-1917', pilckem: 'german-pilckem-1917', langemarck: 'german-langemarck-1917',
  verdun: 'german-verdun-1917', menin: 'german-menin-road-1917', polygon: 'german-polygon-wood-1917', brood: 'german-broodseinde-1917',
  poel: 'german-poelcappelle-1917', ailette: 'german-ailette-1917', crest: 'german-passchendaele-oct-1917', village: 'german-passchendaele-1917',
  cambrai: 'german-cambrai-1917', bourlon: 'german-bourlon-1917', dec: 'german-december-1917' };
for (const [k, id] of Object.entries(GZ)) z.zone(id, { family: 'german', ...GERMAN }, ST[k].shape, ST[k].tests);

const FZ = { feb: 'french-feb-1917', ancre: 'french-ancre-1917', march: 'french-march-1917', sieg: 'french-siegfried-1917', vimy: 'french-vimy-1917',
  arras: 'french-arras-1917', aisne: 'french-aisne-1917', april: 'french-april-1917', may: 'french-may-1917', mess: 'french-messines-1917', langemarck: 'french-hill-70-1917',
  verdun: 'french-verdun-1917', ailette: 'french-ailette-1917', cambrai: 'french-cambrai-1917', bourlon: 'french-bourlon-1917', dec: 'french-december-1917' };
const swap = t => ({ inside: Object.fromEntries(Object.entries(t.outside).filter(([n, p]) => z.turf.booleanPointInPolygon(p, FRANCE))), outside: Object.fromEntries(Object.entries(t.inside).filter(([n, p]) => z.turf.booleanPointInPolygon(p, FRANCE))) });
for (const [k, id] of Object.entries(FZ)) z.zone(id, { family: 'french', ...FRENCH }, z.diff(FRANCE, ST[k].shape), swap(ST[k].tests));

const BZ = { feb: 'belgian-1917', ridge: 'belgian-messines-ridge-1917', mess: 'belgian-messines-1917', nieuport: 'belgian-nieuport-1917',
  pilckem: 'belgian-pilckem-1917', langemarck: 'belgian-langemarck-1917', menin: 'belgian-menin-road-1917', polygon: 'belgian-polygon-wood-1917',
  brood: 'belgian-broodseinde-1917', poel: 'belgian-poelcappelle-1917', crest: 'belgian-passchendaele-oct-1917', village: 'belgian-passchendaele-1917' };
const swapB = t => ({ inside: Object.fromEntries(Object.entries(t.outside).filter(([n, p]) => z.turf.booleanPointInPolygon(p, BELGIUM))), outside: Object.fromEntries(Object.entries(t.inside).filter(([n, p]) => z.turf.booleanPointInPolygon(p, BELGIUM))) });
for (const [k, id] of Object.entries(BZ)) z.zone(id, { family: 'belgian', ...BELGIAN }, z.diff(BELGIUM, ST[k].shape), swapB(ST[k].tests));

// ---------------------------------------------------------------------------------------------------------------
// Britain and the neutral states
const BRITAIN = z.inter(z.country('United Kingdom'), z.region(
  E('the map\'s own edge in Scotland: the box of the story stops at 56 degrees north, so the island is drawn to some way beyond it', [[-5.30, 56.50], [2.50, 56.50]]),
  E('the open sea round Great Britain, leaving out Ireland: the coast cuts it', [[2.50, 56.50], [2.50, 49.80], [-5.30, 49.80], [-5.30, 56.50]])));
z.zone('britain-1917', { family: 'british', name: 'Britain' }, BRITAIN, { inside: { london: [-0.13, 51.51], dover: [1.31, 51.13] }, outside: { calais: [1.86, 50.95], belfast: [-5.93, 54.60] } });

// The frontiers of the Netherlands and Switzerland, which were those of 1917 near enough for the scale: taken from
// Natural Earth's countries, the line where each meets its neighbours
const t = z.turf;
const outer = name => { const g = z.country(name).geometry; const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; return polys.map(p => p[0]).sort((a, b) => b.length - a.length)[0]; };
// the longest run of a country's outline that lies within 500 m of the named neighbours' outlines
function frontier(name, neighbours) {
  const edges = neighbours.flatMap(n => { const g = z.country(n).geometry; return (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map(p => t.lineString(p[0])); });
  const r = outer(name).slice(0, -1), on = r.map(p => edges.some(l => t.pointToLineDistance(t.point(p), l, { units: 'kilometers' }) < 0.5));
  const k = on.findIndex(x => !x);
  const rot = r.slice(k).concat(r.slice(0, k)), onr = on.slice(k).concat(on.slice(0, k));
  let best = [], cur = [];
  rot.forEach((p, i) => { if (onr[i]) cur.push(p); else { if (cur.length > best.length) best = cur; cur = []; } });
  if (cur.length > best.length) best = cur;
  return best;
}
let NL_LAND = frontier('Netherlands', ['Germany', 'Belgium']);
if (NL_LAND[0][1] < NL_LAND.at(-1)[1]) NL_LAND = NL_LAND.slice().reverse();   // from the Dollart in the north to the Scheldt in the south
const NL_FRONTIER = E('the frontier of the Netherlands with Germany and Belgium, the same in 1917 as today near enough for the scale (map-design.yaml); no claim names the Netherlands, so it is Natural Earth\'s line of today', NL_LAND);
const NL = z.inter(z.country('Netherlands'), z.region(NL_FRONTIER, E('the open sea off the Netherlands: the coast cuts it', [end(NL_FRONTIER), [3.00, 51.30], [3.00, 54.00], [7.30, 54.00], start(NL_FRONTIER)])));
const CH_FRONTIER = E('the frontier of Switzerland, which 040.39 names, the same in 1917 as today near enough for the scale (map-design.yaml): Natural Earth\'s line of today', [...outer('Switzerland')]);
const CH = z.region(CH_FRONTIER);
z.zone('neutral-1917', { family: 'neutral', name: 'Neutral states' }, z.union(NL, CH), { inside: { amsterdam: [4.90, 52.37], bern: [7.45, 46.95], maastricht: [5.69, 50.85] }, outside: { aachen: [6.08, 50.78], basel_de: [7.66, 47.60] } });

z.write();
