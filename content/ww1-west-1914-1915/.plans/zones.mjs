// The zones of ww1-west-1914-1915, as content/ww1-west-1914-1915/.plan/map-design.yaml lists them. Run from the
// repo root:
//   node content/ww1-west-1914-1915/.plans/zones.mjs
// It writes content/ww1-west-1914-1915/shared/zones/<id>.geojson and the manifest .plan/ground.yaml.
// shared/zones.yaml beside the zones is written by hand: each zone of the design with `same_as` (the stages of
// France, of Belgium and of Germany) takes the outline of its first zone there, since a zone is cut once for the
// whole story by every zone that shares a page with it (agents/pages.md), and each stage shares its pages with one
// stage of the occupied land alone.
//
// The states are the Natural Earth countries of today, which match the frontiers of 1914 but in two places: the
// Reichsland of Alsace-Lorraine, German from 1871, drawn by its three départements of today (Moselle, Bas-Rhin,
// Haut-Rhin), and Eupen-Malmedy, German until 1920, drawn by hand along the old frontier. Each is taken out of
// France or Belgium and given to Germany, so the neighbours keep one edge.
//
// The occupied land is one family drawn in nine stages. No source gives a line before the trenches of the end of
// 1914: each stage is drawn from the places the claims put in German or allied hands, and cut to France and
// Belgium of 1914, so it never runs into Germany, the Netherlands or the sea; Luxembourg is added whole. The lines
// that close each stage through Germany, the Netherlands and the sea are cut away and lie on no edge.
//
// No river file of Natural Earth holds the Yser or the Ypres canal, and no OpenStreetMap server answered (9 Dec
// 2026), so both are drawn through the places on their banks.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('ww1-west-1914-1915');
const end = l => l.points.at(-1);

// ---------------------------------------------------------------------------------------------------------------
// The states
// a box's sides run along parallels and meridians: points every quarter degree keep a long side on its parallel
const side = (a, b) => { const k = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 0.25)); return Array.from({ length: k }, (_, i) => [a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k]); };
const box = (why, w, s, e, n) => z.region(z.est(why, [...side([w, s], [e, s]), ...side([e, s], [e, n]), ...side([e, n], [w, n]), ...side([w, n], [w, s]), [w, s]]));

// Alsace-Lorraine, the Reichsland: the French Plan XVII "was intended to bring about the capture of Alsace–Lorraine"
// (010.3). Its frontier of 1871 is the outline of the three départements of today made of it. Cut to the France of
// Natural Earth, so the land given to Germany is the very land taken from France.
const AL_DEPTS = z.union(z.area('010.3', z.feature('moselle')), z.area('010.3', z.feature('bas-rhin')), z.area('010.3', z.feature('haut-rhin')));
const FRANCE_NE = z.inter(z.country('France'), box('metropolitan France without Corsica and the lands overseas: a box round the map, which only cuts', -6.0, 42.0, 8.3, 51.5));
// The départements of Natural Earth stop short of the Rhine and of the Swiss and Luxembourg frontiers as its
// countries draw them, and would leave strips of France along the river. So the three are grown by 1.5 km, cut back
// on the west by the French départements beside them (Meurthe-et-Moselle, Vosges, Haute-Saône, Belfort, Doubs),
// whose outlines are the same frontier of 1871, and cut to France.
const FR_WEST = z.area('010.3', z.feature('french-lorraine-vosges'));
const ALSACE_LORRAINE = z.inter(FRANCE_NE, z.diff(z.grow(AL_DEPTS, 1.5), FR_WEST));
const UPPER_ALSACE = z.inter(ALSACE_LORRAINE, z.diff(z.grow(z.area('010.3', z.feature('haut-rhin')), 1.5), FR_WEST, z.area('010.3', z.feature('bas-rhin'))));

// Eupen-Malmedy: the cantons of Eupen, Malmedy and Sankt Vith, Prussian until 1920. The force for Liège assembled at
// "Aachen, Eupen and Malmedy" (010.9). No claim gives the old frontier: drawn by hand between the Belgian villages
// (Welkenraedt, Baelen, Jalhay, Francorchamps, Stavelot, Vielsalm, Gouvy) and the Prussian ones (Eupen, Malmedy,
// Recht, Sankt Vith), from the Vaalserberg to the Luxembourg frontier above Huldange.
const EM_LINE = z.est('the Belgian-Prussian frontier of 1839 to 1920, from the Vaalserberg to Luxembourg: Eupen and Malmedy Prussian (010.9 has the Germans assemble there), Baelen, Francorchamps, Stavelot, Vielsalm and Gouvy Belgian; no source gives the line, drawn in few points', [[6.021, 50.754], [5.99, 50.70], [6.00, 50.65], [5.99, 50.60], [6.02, 50.53], [5.98, 50.47], [5.99, 50.41], [5.96, 50.33], [6.00, 50.24], [6.025, 50.165]]);
const EM_CLOSE = z.est('a line in the Germany of today east of the old frontier: it only closes Eupen-Malmedy, and Belgium cuts it', [end(EM_LINE), [6.10, 50.08], [6.6, 50.05], [6.6, 50.80], [6.021, 50.754]]);
const EUPEN_MALMEDY = z.inter(z.country('Belgium'), z.region(EM_LINE, EM_CLOSE));

const GERMANY_NE = z.inter(z.country('Germany'), box('Germany as far east as the Harz: a line east of anything a page shows, which only cuts', 4.0, 46.5, 10.5, 56.0));
const GERMANY = z.union(GERMANY_NE, ALSACE_LORRAINE, EUPEN_MALMEDY);
const FRANCE = z.diff(FRANCE_NE, ALSACE_LORRAINE);
const BELGIUM = z.diff(z.country('Belgium'), EUPEN_MALMEDY);
const BEFR = z.union(FRANCE, BELGIUM);
const LUX = z.inter(z.country('Luxembourg'), z.grow(z.area('030.10', z.feature('luxembourg')), 0.3));   // grown a little, so the country's own outline bounds it   // Moltke "remained at his headquarters in Luxembourg"

// The neutrals and Britain: the countries of today, with the regions that meet the map's frontiers
const NETHERLANDS = z.union(z.country('Netherlands'), z.area('050.21', z.feature('dutch-south')));   // the open flank "between the Oise and the Dutch frontier"
const SWITZERLAND = z.union(z.country('Switzerland'), z.area('070.1', z.feature('swiss-north')));    // one line of trenches "to the Swiss frontier"
const BRITAIN = z.inter(z.country('United Kingdom'), box('southern England, from which the BEF crossed (010.10): a box that cuts the island north of the Wash', -6.5, 49.8, 2.5, 52.8));

z.zone('germany-1914', { family: 'german', name: 'Germany' }, GERMANY, {
  inside: { metz: [6.18, 49.12], strasbourg: [7.75, 48.58], mulhouse: [7.34, 47.75], eupen: [6.03, 50.63], malmedy: [6.03, 50.43], aachen: [6.08, 50.78] },
  outside: { nancy: [6.18, 48.69], belfort: [6.86, 47.64], liege: [5.57, 50.63], stavelot: [5.93, 50.39], luxembourg: [6.13, 49.61] },
});
z.zone('france-1914', { family: 'french', name: 'France' }, FRANCE, {
  inside: { paris: [2.35, 48.86], nancy: [6.18, 48.69], belfort: [6.86, 47.64], lille: [3.06, 50.63], bordeaux: [-0.58, 44.84] },
  outside: { metz: [6.18, 49.12], strasbourg: [7.75, 48.58], mulhouse: [7.34, 47.75] },
});
z.zone('belgium-1914', { family: 'belgian', name: 'Belgium' }, BELGIUM, {
  inside: { brussels: [4.35, 50.85], liege: [5.57, 50.63], antwerp: [4.40, 51.22], stavelot: [5.93, 50.39] },
  outside: { eupen: [6.03, 50.63], malmedy: [6.03, 50.43] },
});
z.zone('netherlands-1914', { family: 'netherlands', name: 'The Netherlands' }, NETHERLANDS, { inside: { middelburg: [3.61, 51.50], maastricht: [5.69, 50.85] } });
z.zone('switzerland-1914', { family: 'swiss', name: 'Switzerland' }, SWITZERLAND, { inside: { basel: [7.59, 47.56], porrentruy: [7.08, 47.42] } });
z.zone('great-britain-1914', { family: 'british', name: 'Britain' }, BRITAIN, { inside: { southampton: [-1.40, 50.90], dover: [1.31, 51.13] } });

// The corner of Upper Alsace the French kept: they left Mulhouse on 26 August for a line near Altkirch (010.35), after
// taking Thann (010.34). Cut to the Haut-Rhin, so its west edge is the frontier of 1871 on the crest of the Vosges.
const ALS_LINE = z.est('the French line in Upper Alsace from 26 August 1914: Thann French (010.34), the line "near Altkirch" (010.35) drawn west of it, Mulhouse given up (010.35); Cernay is left outside by no claim, and no source gives the line', [[6.95, 47.92], [7.10, 47.86], [7.155, 47.80], [7.17, 47.72], [7.20, 47.63], [7.18, 47.55], [7.16, 47.48], [7.15, 47.44]]);
const ALS_CLOSE = z.est('a line in France and Switzerland west of the frontier of 1871: it only closes the corner, and the Haut-Rhin cuts it', [end(ALS_LINE), [6.80, 47.45], [6.75, 47.95], [6.95, 47.92]]);
z.zone('alsace-french-1914', { family: 'french-alsace', name: 'French-held Alsace' }, z.inter(UPPER_ALSACE, z.region(ALS_LINE, ALS_CLOSE)), {
  inside: { thann: [7.103, 47.808], dannemarie: [7.13, 47.63] },
  outside: { mulhouse: [7.34, 47.75], altkirch: [7.24, 47.62], cernay: [7.18, 47.807] },
});

// ---------------------------------------------------------------------------------------------------------------
// The Yser and the flood
const YSER_WHY = 'the Yser, which 060.10 names as the dyke of the flood and 070.2 as the Belgian line: no file holds the river, drawn through the places on its banks';
const MOUTH = z.est(YSER_WHY + ': its mouth at Nieuwpoort and the open sea, which the coast cuts', [[2.68, 51.20], [2.727, 51.152], [2.752, 51.128]]);
const YSER = z.est(YSER_WHY + ': from Nieuwpoort by Sint-Joris, Schoorbakke and Tervate to Diksmuide', [end(MOUTH), [2.778, 51.112], [2.808, 51.088], [2.835, 51.060], [2.858, 51.038]]);
const YSER_S1 = z.est(YSER_WHY + ': past Diksmuide on its west bank', [end(YSER), [2.862, 51.020]]);
const YSER_S = z.est(YSER_WHY + ': from below Diksmuide up to the Drie Grachten, where the Ypres canal meets it', [end(YSER_S1), [2.855, 50.995], [2.840, 50.968]]);
// The Dixmude bridgehead east of the Yser, held by French marines, Belgian and Senegalese battalions until they were
// driven over the river on 10 November 1914 (060.16; Edmonds ii, "the garrison of the Dixmude salient ... in the
// bridgehead east of the river")
const DIXMUDE_BH = z.est('the Dixmude bridgehead east of the Yser, held until 10 November 1914 (060.16; Edmonds ii has its garrison "in the bridgehead east of the river"): drawn round the town on its east side; no source gives its trenches', [end(YSER), [2.868, 51.046], [2.882, 51.041], [2.885, 51.027], [2.873, 51.016], end(YSER_S1)]);
const RAIL = z.est('the Nieuwpoort-Diksmuide railway embankment, the west edge of the flood (060.10), with Ramskapelle on it (060.12): drawn through Ramskapelle, Pervijze and Kaaskerke', [end(MOUTH), [2.766, 51.106], [2.796, 51.074], [2.832, 51.043], end(YSER)]);
z.zone('yser-inundation', { family: 'flood', name: 'The Yser flood' }, z.region(YSER, z.back(RAIL)), {
  inside: { between_pervijze_and_schoorbakke: [2.812, 51.075] },
  outside: { diksmuide: [2.866, 51.033], ramskapelle: [2.760, 51.106] },
});
const CANAL_A = z.est('the Ypres canal, the Ieperlee, the Belgian line from the Yser to Boezinge (070.2): no file holds it, drawn from the Drie Grachten to Steenstraat', [end(YSER_S), [2.852, 50.940], [2.858, 50.920]]);
const CANAL_B = z.est('the Ypres canal from Steenstraat by Het Sas to Boezinge, where the Belgian line ended (070.2) and the line of May 1915 met the canal (the design, after 080.11 and 080.39)', [end(CANAL_A), [2.864, 50.906], [2.866, 50.894]]);

// ---------------------------------------------------------------------------------------------------------------
// The occupied land, stage by stage. Each stage's lines run from its northern end round its western and southern
// edge to German land; a closing line takes it back through Germany, the Netherlands or the sea.
const occupied = (id, edge, start, tests, cut) => {
  const last = end(edge.at(-1));
  const close = z.est('a line through Germany, the Netherlands and the sea: it only closes the stage, and France and Belgium of 1914 cut it', [last, [7.8, last[1]], [7.8, 51.75], [start[0], 51.75], start]);
  let land = z.inter(BEFR, z.region(...edge, close));
  if (cut) land = z.diff(land, cut);
  z.zone(id, { family: 'occupied', name: 'Occupied by Germany' }, z.union(land, LUX), tests);
};
const MAUBEUGE = z.town('the entrenched camp of Maubeuge, held by its French garrison from 24 August to 7 September 1914 (030.16, 030.14)', [3.97, 50.28], 9);

// 4 August: Luxembourg alone
z.zone('occupied-1914-08-04', { family: 'occupied', name: 'Occupied by Germany' }, LUX, { inside: { luxembourg: [6.13, 49.61] }, outside: { liege: [5.57, 50.63] } });

// 20 August
const N20 = z.est('the edge of the German advance on 20 August 1914 in the north: the Belgian army gone back into Antwerp (010.27), Brussels and Louvain entered (010.28), Malines still Belgian (030.13); drawn through the Kempen south of the fortress, by no line a source gives', [[5.24, 51.45], [5.24, 51.25], [5.05, 51.10], [4.80, 51.02], [4.60, 50.98], [4.42, 50.97]]);
const W20 = z.est('the edge on 20 August west and south of Brussels, down to the Sambre east of Charleroi: Brussels German (010.28); no source gives the line', [end(N20), [4.27, 50.92], [4.18, 50.82], [4.25, 50.65], [4.40, 50.52], [4.62, 50.47]]);
const S20 = z.est('the edge on 20 August round the north of the forts of Namur, which the Germans had reached (010.29), and along the Meuse and the south of the province of Liège, taken (010.19, 010.22); the Ardennes still Belgian. No source gives the line', [end(W20), [4.76, 50.52], [4.90, 50.545], [5.00, 50.50], [5.05, 50.47], [5.25, 50.50], [5.38, 50.40], [5.55, 50.32], [5.75, 50.25], [5.95, 50.18], [6.20, 50.10]]);
occupied('occupied-1914-08-20', [N20, W20, S20], N20.points[0], {
  inside: { liege: [5.57, 50.63], brussels: [4.35, 50.85], louvain: [4.70, 50.88], hasselt: [5.34, 50.93], luxembourg: [6.13, 49.61] },
  outside: { antwerp: [4.40, 51.22], malines: [4.48, 51.03], namur: [4.867, 50.465], charleroi: [4.44, 50.41], mons: [3.95, 50.45], dinant: [4.91, 50.26] },
});

// 26 August and after: the Belgian edge on the Dendre and the Scheldt below Antwerp
const DENDRE = z.est('the edge of the German-held land in Belgium from late August 1914, "east of the Antwerp fortress and of the Scheldt and the Dendre" (the design, after the corps left to watch Antwerp, 030.14, and the sortie of 25-26 August from Malines, 030.13): south of Malines, by Dendermonde, Aalst, Ninove and Geraardsbergen to Ath, and on to the French frontier at Condé; Ghent and Tournai unheld. No source gives the line', [end(N20), [4.25, 50.98], [4.10, 51.02], [4.04, 50.94], [4.02, 50.83], [3.88, 50.77], [3.78, 50.63], [3.65, 50.50], [3.59, 50.45]]);
const F26 = z.est('the edge in France on 26 August 1914: Valenciennes, Le Cateau (030.22, 030.23) and Landrecies German, Maubeuge besieged (030.16), the Fifth Army gone south of Givet, Philippeville and Beaumont (020.26), Rocroi, the Meuse at Mézières and Sedan, Longwy fallen (020.18); no source gives the line', [end(DENDRE), [3.48, 50.38], [3.45, 50.25], [3.50, 50.12], [3.55, 50.08], [3.69, 50.10], [3.85, 50.08], [3.93, 50.10], [4.15, 49.93], [4.52, 49.90], [4.72, 49.80], [4.95, 49.69], [5.20, 49.56], [5.45, 49.47], [5.77, 49.48], [6.30, 49.40]]);
occupied('occupied-1914-08-26', [N20, DENDRE, F26], N20.points[0], {
  inside: { mons: [3.95, 50.45], namur: [4.867, 50.465], valenciennes: [3.52, 50.36], le_cateau: [3.54, 50.10], longwy: [5.76, 49.52], brussels: [4.35, 50.85], luxembourg: [6.13, 49.61] },
  outside: { maubeuge: [3.97, 50.28], lille: [3.06, 50.63], tournai: [3.39, 50.61], ghent: [3.72, 51.05], antwerp: [4.40, 51.22], cambrai: [3.24, 50.17], verdun: [5.38, 49.16] },
}, MAUBEUGE);

// 5 September: the furthest line
const N05 = z.est('the west edge of the German-held land early in September 1914 north of the Oise: Cambrai German, Lille and Douai unheld; west of Albert and of Amiens, which the IV Reserve Corps marched through on 31 August (Kluck, The March on Paris: it "in its march through Amiens had captured an enormous quantity of supplies"), and of its road south by Quinquempoix (Kluck), to the Oise west of Compiègne, which Kluck crossed (030.37). No source says when Amiens was left, nor gives the line', [end(DENDRE), [3.48, 50.38], [3.30, 50.30], [3.05, 50.15], [2.60, 50.06], [2.18, 49.93], [2.20, 49.78], [2.35, 49.60], [2.48, 49.42]]);
const S05 = z.est('the furthest German line on the eve of the Marne, 5 September 1914: from the Oise west of Compiègne (030.37), west of Creil, which the IV Reserve Corps was ordered to reach early on 3 September (Kluck, The March on Paris), by Senlis to Saint-Soupplets north of Meaux, where the Sixth Army met the flank guard (040.13), over the Marne (030.40) and beyond the Grand Morin (040.2), by Esternay and the marshes of Saint-Gond, where the Ninth Army stood (040.3), to Vitry and Revigny; the allies south of it from Paris to Verdun (040.3). No source gives the line', [end(N05), [2.42, 49.27], [2.58, 49.20], [2.81, 49.04], [2.95, 48.96], [3.05, 48.82], [3.05, 48.75], [3.40, 48.68], [3.60, 48.70], [3.80, 48.79], [4.00, 48.78], [4.30, 48.75], [4.58, 48.72], [4.98, 48.83]]);
const E05 = z.est('the German line early in September 1914 from Revigny round the north and east of Verdun, through the Woëvre to the Grand Couronné, which the French Second Army held (040.9), past Lunéville, German until 12 September (040.9), and Saint-Dié to the frontier on the Vosges; no source gives the line', [end(S05), [5.10, 48.97], [5.22, 49.12], [5.30, 49.24], [5.46, 49.25], [5.58, 49.12], [5.75, 48.98], [5.98, 48.86], [6.18, 48.78], [6.30, 48.70], [6.42, 48.60], [6.60, 48.42], [6.85, 48.25], [7.10, 48.20]]);
occupied('occupied-1914-09-05', [N20, DENDRE, N05, S05, E05], N20.points[0], {
  inside: { reims: [4.03, 49.255], laon: [3.62, 49.56], chateau_thierry: [3.40, 49.05], luneville: [6.49, 48.59], saint_die: [6.95, 48.285], cambrai: [3.24, 50.17], amiens: [2.30, 49.89], quinquempoix: [2.43, 49.62], creil: [2.475, 49.26], luxembourg: [6.13, 49.61] },
  outside: { paris: [2.35, 48.86], meaux: [2.88, 48.96], nancy: [6.18, 48.69], verdun: [5.38, 49.16], lille: [3.06, 50.63], douai: [3.08, 50.37], maubeuge: [3.97, 50.28], epinal: [6.45, 48.17] },
}, MAUBEUGE);

// 14 September and after: the line of the Aisne, from the Oise to the frontier north of Pont-à-Mousson
const AISNE = z.est('the German line from mid-September 1914: over the Oise at Ribécourt, by Carlepont, where the French were halted (050.22), along the heights north of the Aisne above Soissons and on the Chemin des Dames to Craonne (040.36, 050.3, 050.8, 050.16), north of Reims (090.10), across Champagne by Souain, Perthes and Massiges, through the Argonne by Vauquois, and north and east of Verdun to Les Éparges; the line "settled where it was to remain" (040.41). The places are the front of 1914-1915; no source gives its course', [[2.925, 49.505], [3.02, 49.50], [3.12, 49.44], [3.22, 49.43], [3.36, 49.415], [3.52, 49.43], [3.68, 49.445], [3.79, 49.445], [3.90, 49.405], [4.00, 49.33], [4.08, 49.29], [4.15, 49.24], [4.30, 49.21], [4.53, 49.185], [4.65, 49.19], [4.76, 49.185], [4.88, 49.18], [5.00, 49.215], [5.07, 49.205], [5.17, 49.235], [5.27, 49.28], [5.33, 49.28], [5.43, 49.26], [5.52, 49.18], [5.58, 49.10], [5.59, 49.06]]);
const WOEVRE14 = z.est('the line in the Woëvre in September 1914, before the Saint-Mihiel salient, to the frontier north of Pont-à-Mousson, which the French took back on 13 September (040.9); the land behind it back to the frontier. No source gives the line', [end(AISNE), [5.75, 49.00], [5.95, 49.00], [6.20, 49.05]]);
const N14 = z.est('the open west edge of the German-held land in the second half of September 1914, up the Oise by Noyon and by Saint-Quentin and Cambrai to the Scheldt (the design, after the open flank between the Oise and the Dutch frontier, 050.21); Picardy, Artois, Lille and Flanders unheld. No source gives the line', [end(DENDRE), [3.48, 50.38], [3.30, 50.32], [3.15, 50.17], [3.18, 49.88], [3.05, 49.75], [2.95, 49.60], AISNE.points[0]]);
occupied('occupied-1914-09-14', [N20, DENDRE, N14, AISNE, WOEVRE14], N20.points[0], {
  inside: { laon: [3.62, 49.56], noyon: [3.00, 49.58], saint_quentin: [3.29, 49.85], maubeuge: [3.97, 50.28], montfaucon: [5.13, 49.27], luxembourg: [6.13, 49.61] },
  outside: { reims: [4.03, 49.255], soissons: [3.32, 49.38], compiegne: [2.83, 49.42], verdun: [5.38, 49.16], pont_a_mousson: [6.055, 48.905], luneville: [6.49, 48.59], amiens: [2.30, 49.89], lille: [3.06, 50.63] },
});

// 6 October and after: the line carried north to Souchez, and the Saint-Mihiel salient
const ST_MIHIEL = z.est('the Saint-Mihiel salient on the Meuse, "except near St. Mihiel" the line settled (040.41): from Les Éparges to Chauvoncourt over the river, back by Apremont, Seicheprey and the Bois-le-Prêtre north of Pont-à-Mousson to the frontier. The shape is the salient of 1914-1918; no source gives it', [end(AISNE), [5.555, 48.98], [5.51, 48.90], [5.535, 48.875], [5.62, 48.86], [5.75, 48.865], [5.88, 48.885], [6.00, 48.93], [6.04, 48.975], [6.20, 49.05]]);
const ARTOIS = z.src('050.45', [[2.745, 50.390], [2.812, 50.372], [2.850, 50.336], [2.800, 50.290], [2.720, 50.222], [2.648, 50.140], [2.686, 50.053]]);   // Souchez, Vimy, Bailleul, the eastern edge of Arras, Blairville, Gommecourt, Thiepval
const SOMME = z.src('050.25', [end(ARTOIS), [2.714, 49.998], [2.788, 49.980]]);   // Thiepval, Fricourt, Maricourt
const ROYE = z.est('the line from the Somme to the Oise: over the river at Frise, west of Chaulnes and of Roye, where the Germans broke off on 9 October (050.45), by Lassigny to the Oise at Ribécourt, above Carlepont (050.22); the places are the front of 1914-1915 and no source gives its course', [end(SOMME), [2.82, 49.94], [2.77, 49.85], [2.73, 49.75], [2.80, 49.65], [2.83, 49.585], AISNE.points[0]]);
const ANTWERP06 = z.est('the edge round Antwerp about 6 October 1914: the outer forts of the south-east fallen and the Belgians behind the Nethe, with bridgeheads at Lier and Duffel (050.27, 050.31); the fortress and the land to the Dutch frontier still Belgian. No source gives the line', [[4.60, 51.52], [4.62, 51.38], [4.66, 51.27], [4.65, 51.17], [4.56, 51.12], [4.50, 51.095], [4.44, 51.095], [4.30, 51.09], [4.20, 51.06], DENDRE.points[2]]);
const DENDRE06 = z.est('the edge in Belgium about 6 October 1914 on the Dendre, as from late August: Ghent and Tournai unheld; no source gives the line', [end(ANTWERP06), ...DENDRE.points.slice(3)]);
const LENS06 = z.est('the edge from the French frontier at Condé to Souchez about 6 October 1914: Douai behind the German line (050.44) and Lens behind its line by Vimy and Souchez (050.45), though Edmonds has Lens still French about 2 October; Lille and the land north of Lens unheld; no source gives the line', [end(DENDRE06), [3.45, 50.45], [3.20, 50.44], [3.00, 50.45], [2.85, 50.47], [2.76, 50.43], ARTOIS.points[0]]);
occupied('occupied-1914-10-06', [ANTWERP06, DENDRE06, LENS06, ARTOIS, SOMME, ROYE, AISNE, ST_MIHIEL], ANTWERP06.points[0], {
  inside: { lens: [2.83, 50.43], douai: [3.08, 50.37], bapaume: [2.85, 50.10], roye: [2.79, 49.70], saint_mihiel: [5.543, 48.894], fort_waelhem: [4.43, 51.08], mons: [3.95, 50.45], luxembourg: [6.13, 49.61] },
  outside: { arras: [2.765, 50.292], albert: [2.65, 50.00], lille: [3.06, 50.63], antwerp: [4.40, 51.22], lier: [4.57, 51.13], ghent: [3.72, 51.05], pont_a_mousson: [6.055, 48.905], soissons: [3.32, 49.38] },
});

// 19 October: Flanders. The French line south of Souchez stays as on 6 October
const ZONNEBEKE = z.est('from the Yser at the Drie Grachten to Bixschoote, the north end of the I Corps line of 21 October (060.24); no source gives the line', [end(YSER_S), [2.870, 50.925]]);
const I_CORPS = z.src('060.24', [end(ZONNEBEKE), [2.917, 50.912], [2.987, 50.872]]);   // Bixschoote, Langemarck, Zonnebeke
const SEVENTH = z.src('060.24', [end(I_CORPS), [3.033, 50.836], [2.983, 50.812]]);    // Zonnebeke, Gheluvelt, Zandvoorde
const LYS19 = z.est('the allied line in the second half of October 1914 south of Zandvoorde: Wytschaete and Messines held (050.52), the BEF in Armentières and stopped on the Pérenchies ridge west of Lille (050.51), Lille German (050.47), short of La Bassée (050.57), and the French line by Vermelles to Souchez (050.45); no source gives the line', [end(SEVENTH), [2.935, 50.800], [2.910, 50.785], [2.912, 50.762], [2.935, 50.735], [2.925, 50.700], [2.935, 50.665], [2.880, 50.625], [2.830, 50.600], [2.790, 50.540], [2.750, 50.490], [2.755, 50.450], ARTOIS.points[0]]);
occupied('occupied-1914-10-19', [MOUTH, YSER, DIXMUDE_BH, YSER_S, ZONNEBEKE, I_CORPS, SEVENTH, LYS19, ARTOIS, SOMME, ROYE, AISNE, ST_MIHIEL], MOUTH.points[0], {
  inside: { ghent: [3.72, 51.05], ostend: [2.92, 51.23], antwerp: [4.40, 51.22], lille: [3.06, 50.63], menin: [3.12, 50.80], la_bassee: [2.807, 50.535], roulers: [3.12, 50.95] },
  outside: { diksmuide: [2.866, 51.033], ypres: [2.885, 50.851], nieuwpoort: [2.745, 51.13], furnes: [2.66, 51.07], messines: [2.896, 50.766], wytschaete: [2.882, 50.785], armentieres: [2.88, 50.69], arras: [2.765, 50.292] },
});

// 22 November 1914 to 7 May 1915: the line of trenches from the sea at Nieuwpoort to Switzerland (070.1)
const POELCAPPELLE = z.src('080.11', [end(CANAL_A), [2.950, 50.903]]);   // the French front of 22 April 1915, from the canal at Steenstraat to the Poelcappelle road
const SALIENT_A = z.est('the front of the Ypres salient as on 22 April 1915 (080.11), which the design takes for the winter (060.47): by Gravenstafel, Broodseinde and the east of Polygon Wood, Gheluvelt German, to Hill 60; no source gives the line', [end(POELCAPPELLE), [2.995, 50.893], [3.015, 50.873], [3.005, 50.850], [2.975, 50.835], [2.930, 50.823]]);
const SALIENT_B = z.est('the line from Hill 60 by St Eloi to the point opposite Wytschaete where the BEF front began (060.47, 070.2); no source gives the line', [end(SALIENT_A), [2.890, 50.808], [2.865, 50.790]]);
const BEF = z.est('the BEF front of 21 miles at the end of November 1914 "from Givenchy, near the La Bassee canal, to a point opposite Wytschaete" (070.2, 060.47): Messines and Wytschaete German, west of Messines and round Ploegsteert, east of Armentières, by Bois-Grenier, Fromelles German, Neuve Chapelle German, Festubert; the course is the front of that winter, which no source gives', [end(SALIENT_B), [2.862, 50.765], [2.880, 50.740], [2.915, 50.720], [2.935, 50.690], [2.905, 50.655], [2.860, 50.630], [2.815, 50.605], [2.775, 50.585], [2.755, 50.565], [2.748, 50.545], [2.762, 50.528]]);
const CUINCHY = z.est('the line from Givenchy over the La Bassée canal at Cuinchy (070.14), Auchy and Loos German, by Vermelles and the Lorette spur to Souchez (050.45); no source gives the line', [end(BEF), [2.775, 50.515], [2.760, 50.490], [2.765, 50.455], [2.735, 50.415], ARTOIS.points[0]]);
const TESTS_22 = {
  inside: { diksmuide: [2.870, 51.033], messines: [2.896, 50.766], wytschaete: [2.882, 50.785], gheluvelt: [3.033, 50.836], lille: [3.06, 50.63], noyon: [3.00, 49.58], saint_mihiel: [5.543, 48.894], brussels: [4.35, 50.85] },
  outside: { ypres: [2.885, 50.851], nieuwpoort: [2.745, 51.13], furnes: [2.66, 51.07], armentieres: [2.88, 50.69], bethune: [2.64, 50.53], arras: [2.765, 50.292], soissons: [3.32, 49.38], reims: [4.03, 49.255], verdun: [5.38, 49.16] },
};
occupied('occupied-1914-11-22', [MOUTH, YSER, YSER_S1, YSER_S, CANAL_A, POELCAPPELLE, SALIENT_A, SALIENT_B, BEF, CUINCHY, ARTOIS, SOMME, ROYE, AISNE, ST_MIHIEL], MOUTH.points[0], {
  inside: { ...TESTS_22.inside, langemarck: [2.917, 50.912] },
  outside: { ...TESTS_22.outside, zonnebeke: [2.987, 50.872] },
});

// From 8 May 1915: the salient drawn back to the Frezenberg line
const FREZENBERG = z.est('the Frezenberg line of 4 May 1915, "a semicircle of three miles\' radius round Ypres" (080.39), less the slice of about a thousand yards lost between Hooge and Mouse Trap Farm from 8 May (080.41), about three miles nearer Ypres in all (080.45): from the canal at Boezinge by Mouse Trap Farm and Hooge to Hill 60; no source gives its course', [end(CANAL_B), [2.895, 50.888], [2.925, 50.880], [2.945, 50.862], [2.950, 50.845], [2.940, 50.830], end(SALIENT_A)]);
occupied('occupied-1915-05', [MOUTH, YSER, YSER_S1, YSER_S, CANAL_A, CANAL_B, FREZENBERG, SALIENT_B, BEF, CUINCHY, ARTOIS, SOMME, ROYE, AISNE, ST_MIHIEL], MOUTH.points[0], {
  inside: { ...TESTS_22.inside, zonnebeke: [2.987, 50.872], st_julien: [2.94, 50.89], langemarck: [2.917, 50.912], steenstraat_east: [2.875, 50.915] },
  outside: TESTS_22.outside,
});

z.write();
