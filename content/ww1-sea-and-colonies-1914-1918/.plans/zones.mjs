// The zones of ww1-sea-and-colonies-1914-1918 on the whole world (the map design): each state with its colonies in its
// frontiers of 1914, and over them the land the Central Powers held and the German colonies in Allied hands, stage by
// stage. Run from the repo root:
//   node content/ww1-sea-and-colonies-1914-1918/.plans/zones.mjs
// It writes shared/zones/<id>.geojson and .plan/ground.yaml.
//
// How it is drawn. The claims name colonies, towns and a few rivers, and give no frontier whole.
// - Every piece of land of 1914 belongs to one state, or to none the map shows. Where its frontier of 1914 is close to a
//   border of today, Natural Earth gives it, and an est line along it says so: `frontiers()` makes those lines, one for
//   each pair of countries. Where it is not (Alsace, Posen, Galicia, Kars, Kamerun, Togoland), an est line in few
//   points says from what it is inferred. Two states that meet share the line.
// - A coast is no border. Each state's land is carried 5 km out to sea, never over another state's land, and the build
//   clips it to the coast. So a zone keeps no detail of its coast.
// - What was taken is the zone of the state that lost it, cut by the line of the front. The lines that close such a cut
//   run through land it does not touch or the sea: they are no border, and stand under `cut_by` in ground.yaml.
// - The fronts in Europe are those of the sister stories, taken down to few points for the scale of this map.
import { createRequire } from 'module';
import { draw } from '../../../scripts/zones-lib.mjs';
const require = createRequire(import.meta.url), topo = require('topojson-client'), atlas = require('world-atlas/countries-10m.json');
const z = draw('ww1-sea-and-colonies-1914-1918');
const T = z.turf, end = l => l.points.at(-1), fc = l => T.featureCollection(l);

// ---- Plain geometry. The library's shapes carry their lines; the land of the states is made here without them, and
// `zone` below binds to each zone the lines that are its edge.
const polys = f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map(c => T.polygon(c));
const joined = list => T.multiPolygon(list.flatMap(f => polys(f).map(p => p.geometry.coordinates)));
const meets = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];
const boxed = list => list.map(f => ({ f, box: T.bbox(f) }));
// polygon by polygon, so that a far island never enters the reckoning
const near = (f, others) => { const b = T.bbox(f); return others.filter(o => meets(b, o.box)).map(o => o.f); };
function cut(land, by) { const bs = boxed(polys(by)); return joined(polys(land).map(p => { const n = near(p, bs); return n.length ? T.intersect(fc([p, one(n)])) : null; }).filter(Boolean)); }
function less(land, ...by) { const bs = boxed(by.flatMap(polys)); return joined(polys(land).map(p => { const n = near(p, bs); return n.length ? T.difference(fc([p, ...n])) : p; }).filter(Boolean)); }
const one = list => list.length > 1 ? T.union(fc(list)) : list[0];
const all = (...names) => joined(names.map(C));
const turn = (f, by) => joined(polys(f).map(p => T.polygon(p.geometry.coordinates.map(r => r.map(c => [c[0] + by, c[1]])))));
// A country of Natural Earth. A piece that runs over the 180th meridian, such as Chukotka, comes as one ring from edge
// to edge of the world: it is laid out past 180 and cut there in two.
const known = new Map();
function C(n) {
  if (known.has(n)) return known.get(n);
  const s = z.country(n);
  s.geometry = joined(polys(s).flatMap(p => {
    const b = T.bbox(p);
    if (b[2] - b[0] < 350 || n === 'Antarctica') return [p];
    const q = T.polygon(p.geometry.coordinates.map(r => r.map(c => [c[0] < 0 ? c[0] + 360 : c[0], c[1]])));
    const east = T.intersect(fc([q, T.bboxPolygon([0, -89, 180, 89])])), west = T.intersect(fc([q, T.bboxPolygon([180, -89, 360, 89])]));
    return [east, west && turn(west, -360)].filter(Boolean);
  })).geometry;
  known.set(n, s);
  return s;
}
const shape = f => { const s = z.country('Malta'); s.geometry = f.geometry; return s; };   // a shape of the library with no line yet

// A closing line is no border: it runs where the shape it closes meets nothing it could take
const close = (where, ...pts) => z.est(`closes the cut through ${where}: it is no border`, pts);
const region = (line, where, ...pts) => z.region(line, close(where, end(line), ...pts, line.points[0]));

// ===============================================================================================================
// The lines of 1914 that are no border of today
const DESIGN = 'no claim gives this frontier, and the map design draws it as later maps do';
// Europe
const FR_DE = z.est(`the French frontier with Germany, 1871 to 1918, Briey, Nancy and Belfort French, Metz, Thionville and Strasbourg German: ${DESIGN}`, [[5.90, 49.56], [5.93, 49.47], [5.94, 49.43], [5.92, 49.38], [6.0, 49.3], [6.02, 49.24], [5.99, 49.2], [6.01, 49.13], [5.935, 49.1], [5.97, 49.04], [6.05, 48.98], [6.14, 48.94], [6.31, 48.92], [6.30, 48.85], [6.37, 48.78], [6.56, 48.755], [6.71, 48.67], [6.87, 48.62], [6.97, 48.61], [7.15, 48.5], [7.10, 48.35], [7.20, 48.31], [7.08, 48.16], [7.08, 48.1], [6.95, 47.96], [6.92, 47.84], [6.87, 47.82], [6.89, 47.79], [7.05, 47.72], [7.03, 47.6], [7.13, 47.55], [7.14, 47.45]]);
const EUPEN = z.est(`the Belgian frontier with Germany to 1920, Eupen, Malmedy and Sankt Vith German, Verviers and Spa Belgian: ${DESIGN}`, [[5.93, 50.76], [5.98, 50.60], [5.95, 50.47], [5.98, 50.33], [6.03, 50.20], [6.03, 50.13]]);
const KONGEA = z.est(`the Danish frontier with Germany, 1864 to 1920, Ribe and Kolding Danish, Haderslev and Als German: ${DESIGN}`, [[8.62, 55.27], [8.80, 55.28], [8.88, 55.36], [9.00, 55.42], [9.30, 55.45], [9.52, 55.47], [9.75, 55.45]]);
const G_RU = z.est(`the German frontier with Russia, 1815 to 1914, Memel, Tilsit, Lyck, Thorn and Ostrowo German, Suwalki, Mlawa, Kalisz and Czestochowa Russian: ${DESIGN}`, [[21.07, 55.87], [21.60, 55.65], [22.15, 55.25], [22.45, 55.12], [22.84, 55.06], [22.86, 54.78], [22.79, 54.36], [22.62, 54.22], [22.65, 54.05], [22.62, 53.88], [22.48, 53.72], [22.15, 53.55], [21.50, 53.33], [20.65, 53.22], [20.15, 53.15], [19.65, 53.18], [19.40, 53.22], [19.05, 53.10], [18.82, 52.90], [18.45, 52.72], [18.20, 52.48], [17.83, 52.30], [17.70, 52.18], [17.85, 51.98], [18.02, 51.76], [18.13, 51.55], [18.17, 51.30], [18.38, 51.10], [18.80, 50.78], [19.02, 50.55], [19.05, 50.40], [19.17, 50.24]]);
const AH_PR = z.est(`the German frontier with Austrian Silesia, Pless German, Auschwitz and Bielitz Austrian: ${DESIGN}`, [end(G_RU), [19.20, 50.05], [19.00, 49.97], [18.78, 49.93], [18.55, 49.93], [18.33, 49.92]]);
const RU_AH = z.est(`the Austro-Hungarian frontier with Russia, Cracow, Brody and Czernowitz Austrian, Sandomierz and Chotin Russian: ${DESIGN}`, [end(G_RU), [19.45, 50.26], [19.80, 50.20], [20.38, 50.13], [20.70, 50.22], [21.30, 50.42], [21.80, 50.68], [22.10, 50.55], [22.75, 50.42], [23.10, 50.38], [23.80, 50.40], [24.10, 50.42], [24.25, 50.55], [24.50, 50.35], [25.18, 50.13], [25.45, 49.95], [26.00, 49.70], [26.12, 49.53], [26.08, 49.25], [26.15, 48.95], [26.27, 48.56], [26.32, 48.40], [26.27, 48.24]]);
const CARP = z.est(`the Austro-Hungarian frontier with Romania on the crest of the Carpathians to the Danube at Orsova: ${DESIGN}`, [end(RU_AH), [26.12, 47.95], [26.28, 47.66], [26.10, 47.50], [25.55, 47.30], [25.32, 47.15], [25.95, 46.75], [26.25, 46.38], [26.42, 46.20], [26.45, 46.00], [26.15, 45.58], [25.85, 45.45], [25.58, 45.49], [25.30, 45.42], [24.55, 45.40], [24.27, 45.48], [23.90, 45.38], [23.50, 45.33], [23.27, 45.36], [22.95, 45.25], [22.70, 45.10], [22.55, 44.92], [22.47, 44.68]]);
const SAVA = z.est(`the Austro-Hungarian frontier with Serbia on the Sava and the Danube, Belgrade Serbian, Semlin and Pancevo Hungarian: ${DESIGN}`, [[19.33, 44.92], [19.55, 44.92], [19.72, 44.77], [19.95, 44.70], [20.22, 44.67], [20.38, 44.78], [20.47, 44.83], [20.62, 44.85], [20.80, 44.80], [20.95, 44.68], [21.15, 44.75], [21.38, 44.81]]);
const CATTARO = z.est(`the Austro-Hungarian frontier with Montenegro behind Cattaro and Budua: the claims have the base at Cattaro (060.38, 070.52), and ${DESIGN}`, [[18.50, 42.57], [18.62, 42.55], [18.72, 42.52], [18.80, 42.45], [18.85, 42.35], [18.92, 42.30], [19.00, 42.22], [19.05, 42.12], [19.0, 42.05]]);
const AUSIT_W = z.est(`the Austro-Italian frontier of 1866 round the Trentino, Riva, Rovereto and Cortina Austrian: ${DESIGN}`, [[10.45, 46.53], [10.58, 46.26], [10.50, 46.05], [10.52, 45.85], [10.70, 45.80], [10.95, 45.70], [11.15, 45.80], [11.45, 45.95], [11.70, 46.00], [11.85, 46.15], [11.88, 46.40], [12.05, 46.47], [12.20, 46.45], [12.35, 46.55], [12.45, 46.68]]);
const AUSIT_J = close('Austria to Pontebba, so that the Italian land under the Carnic Alps stays out', end(AUSIT_W), [12.9, 46.95], [13.25, 46.75], [13.30, 46.52]);
const AUSIT_E = z.est(`the Austro-Italian frontier of 1866 from Pontebba to the sea west of Grado, Gorizia Austrian and Udine Italian: ${DESIGN}`, [end(AUSIT_J), [13.45, 46.36], [13.55, 46.20], [13.55, 46.05], [13.47, 45.97], [13.40, 45.90], [13.35, 45.82], [13.22, 45.70]]);
const KARS_L = z.est(`the Russian frontier with the Ottoman Empire, 1878 to 1918, Kars, Ardahan and Batum Russian, as ww1-ottoman-1914-1918 draws it: ${DESIGN}`, [[41.44, 41.48], [41.55, 41.28], [41.60, 41.10], [41.75, 40.95], [41.72, 40.78], [41.93, 40.45], [42.22, 40.33], [42.33, 40.14], [42.65, 39.97], [42.95, 39.93], [43.35, 39.95], [43.70, 39.83], [44.05, 39.76], [44.30, 39.70], [44.47, 39.62]]);
// the Russian Far East
const SAKH = z.est('the frontier of 50 degrees north on Sakhalin, the south Japanese: the map design gives Japan southern Sakhalin, and no claim gives the line', [[141.0, 50], [142.7, 50], [145.2, 50]]);
const KURIL = z.est('the sea between Kamchatka and the northernmost of the Kuriles, which are Japanese as later maps draw 1914: no claim speaks of them', [[155.3, 51.1], [156.3, 50.93], [156.6, 50.82], [157.3, 50.6]]);
// Africa
const TOGO_W = z.est('the frontier of Togoland with the Gold Coast, west of that of today: 010.9 gives the German colony a strip of eastern Ghana, Ho, Kpandu and Yendi are taken as German and the start of the British column of 010.21 near Kete Krachi lies on it. No claim gives its course', [[1.22, 6.05], [1.19, 6.12], [0.75, 6.35], [0.42, 6.48], [0.30, 6.68], [0.12, 7.0], [0.0, 7.4], [-0.09, 7.78], [-0.18, 8.2], [-0.32, 8.9], [-0.35, 9.5], [-0.25, 10.0], [-0.08, 10.4], [-0.05, 10.8], [-0.10, 11.2]]);
const KAM_NG = z.est('the frontier of Kamerun with Nigeria, west of that of today: 010.9 gives the German colony a strip of north-eastern Nigeria, and Tepe is a German post on it (010.50), Yola and Gurin Nigerian. No claim gives its course', [[14.1, 13.15], [13.75, 12.6], [13.6, 12.2], [13.3, 11.5], [13.2, 10.4], [12.98, 9.75], [12.88, 9.3], [12.75, 8.9], [12.35, 8.5], [11.8, 7.9], [11.1, 7.45], [10.62, 7.0]]);
const NEU_S = z.est('the southern edge of the land added to Kamerun in 1911, from the coast south of Spanish Guinea to the Congo at the Sangha: the map design draws the land added, and no claim gives its line', [[9.4, 0.8], [9.65, 0.68], [11.4, 0.75], [12.8, 1.1], [14.0, 1.4], [15.9, 1.55], [16.1, 0.9], [16.25, 0.2], [16.5, -0.6], [16.8, -1.3]]);
const NEU_MID = z.est('the edge of the land added to Kamerun in 1911 between its two tongues, the one to the Congo and the one to the Ubangi: the map design draws the land added, and no claim gives its line', [[17.05, -1.2], [16.8, -0.2], [16.75, 1.0], [17.2, 2.4], [17.5, 3.2], [18.65, 3.45]]);
const NEU_E = z.est('the eastern edge of the land added to Kamerun in 1911, from the Ubangi north to the Logone and down it to Lake Chad: the map design draws the land added, and no claim gives its line', [[18.7, 3.72], [18.0, 4.0], [17.2, 4.6], [16.6, 5.5], [16.2, 6.5], [16.3, 7.6], [16.35, 8.65], [16.6, 8.88], [16.22, 9.53], [15.85, 9.74], [15.14, 10.52], [15.02, 11.18], [15.12, 11.5], [15.05, 12.08]]);
const JUBA = z.est('the Juba, to which British East Africa reached as later maps draw 1914, the land east of it Italian: no claim speaks of it', [[41.85, 4.5], [41.97, 4.2], [42.38, 4.06], [42.57, 3.83], [42.49, 3.57], [42.56, 2.99], [42.34, 2.6], [42.15, 2.2], [42.41, 1.47], [42.6, 0.9], [42.75, 0.4], [42.57, -0.12], [42.65, -0.4]]);
const WALVIS = z.est('the edge of the British land of Walvis Bay, which the map design gives the Union of South Africa: no claim gives it', [[14.3, -22.86], [14.52, -22.87], [14.75, -22.95], [14.75, -23.15], [14.3, -23.17]]);
const ZANZ = z.est('the channel between Zanzibar with Pemba, British, and the German coast: the map design gives the islands to Britain, and no claim gives the line', [[39.35, -4.70], [39.38, -5.40], [39.10, -5.70], [39.05, -6.15], [39.25, -6.60], [39.75, -6.75]]);
const SAHARA = z.est('the northern edge of the Spanish Sahara, on the parallel of the frontier of today at 27 degrees 40: Corbett has Rio de Oro Spanish (navaloperations01corb 6496-6498), the map design gives Spain the whole land, and no claim gives its edge', [[-14.5, 27.667], [-13.17, 27.667], [-8.6815, 27.661]]);
// Asia and the Pacific
const TSING_N = z.est('the edge of the leased land of Tsingtao with the Lauschan, north of the town: 020.12 names Tsingtao alone, and no claim gives the extent', [[120.22, 36.20], [120.32, 36.26], [120.45, 36.28], [120.62, 36.28], [120.78, 36.27]]);
const TSING_S = z.est('the edge of the leased land on the south shore of the bay of Tsingtao: 020.12 names Tsingtao alone, and no claim gives the extent', [[120.20, 36.10], [120.14, 36.03], [120.10, 35.95], [120.14, 35.84]]);
const PAPUA = z.est('the line between German New Guinea and British Papua and the sea between their islands: 010.10 has the north-east of New Guinea, the Bismarck Archipelago and Bougainville German, and no claim gives the line', [[140.7, -5.0], [141.0, -5.0], [144.0, -6.0], [147.0, -8.0], [148.2, -8.0], [151.5, -7.9], [154.5, -8.0], [155.9, -7.2], [156.6, -6.6]]);
const GOA = z.est('the edge of Portuguese Goa along the bounds of the state of today, which the map design gives Portugal: no claim speaks of it', [[73.6, 15.74], [73.82, 15.78], [73.98, 15.61], [74.17, 15.65], [74.25, 15.59], [74.30, 15.29], [74.29, 15.18], [74.26, 15.01], [74.09, 14.89], [73.95, 14.85]]);
const ADEN = z.est('the British land round the port of Aden: the map design names Aden alone, and how far inland it is drawn is a guess', [[44.55, 12.95], [44.62, 13.12], [44.95, 13.22], [45.25, 13.15], [45.40, 12.98]]);
const VALONA = z.est('the Italian land round the bay of Valona, with Saseno offshore: 060.30 has the Italian transports near Valona, ww1-south-1914-1918 has the port held with the land round it, and no source gives the extent', [[19.15, 40.60], [19.42, 40.60], [19.58, 40.55], [19.64, 40.45], [19.60, 40.35], [19.48, 40.28], [19.25, 40.25]]);

// ===============================================================================================================
// The land of 1914, piece by piece. Every country of Natural Earth goes to one state or, whole or in part, to none.
const R = {
  alsace: region(FR_DE, 'Switzerland and Germany', [7.65, 47.5], [8.5, 48.9], [8.4, 49.9], [6.0, 49.9]),
  eupen: region(EUPEN, 'Germany', [6.45, 50.05], [6.6, 50.8]),
  schleswig: region(KONGEA, 'the Little Belt, Germany and the North Sea', [10.10, 55.20], [10.13, 54.75], [9.5, 54.6], [8.0, 54.7], [8.0, 55.20], [8.30, 55.20]),
  germanEast: z.region(G_RU, AH_PR, close('Moravia, Saxony and the Baltic', end(AH_PR), [18.0, 49.5], [15.5, 50.0], [14.0, 50.6], [14.0, 55.5], [20.5, 56.2], [21.07, 55.87])),
  habsburg: z.region(z.back(AH_PR), RU_AH, CARP, close('Serbia, Hungary and Moravia', end(CARP), [22.3, 44.3], [20.5, 44.3], [17.0, 47.0], [18.0, 49.5], [18.33, 49.92])),
  voivodina: region(SAVA, 'Romania, Hungary and Croatia', [21.42, 44.80], [21.7, 44.9], [21.6, 45.3], [21.0, 46.3], [18.7, 46.3], [18.7, 44.85], [19.30, 44.88]),
  cattaro: region(CATTARO, 'the Adriatic', [18.4, 42.2], [18.3, 42.6]),
  austrianItaly: z.region(AUSIT_W, AUSIT_J, AUSIT_E, close('the Adriatic, Austria and Switzerland', end(AUSIT_E), [13.6, 45.45], [15.0, 45.4], [15.0, 48.0], [10.0, 48.0], [10.0, 46.7], [10.45, 46.53])),
  kars: region(KARS_L, 'Persia, Armenia, Georgia and the Black Sea', [45.2, 39.5], [45.0, 40.4], [44.0, 41.5], [42.8, 41.9], [41.2, 41.8]),
  sakhalin: region(SAKH, 'the sea round southern Sakhalin', [145.2, 45.7], [141.0, 45.7]),
  kuriles: region(KURIL, 'the sea round the Kuriles', [157.5, 49.0], [147.5, 42.8], [145.2, 43.2], [145.2, 44.6], [148.5, 46.5], [152.5, 49.0]),
  togo: region(TOGO_W, 'French land and the sea', [1.0, 11.3], [1.9, 8.0], [1.7, 5.9]),
  kamerunWest: region(KAM_NG, 'Kamerun', [10.9, 6.3], [12.6, 6.5], [15.2, 9.5], [15.0, 13.2]),
  kamerunNew: z.region(NEU_S, close('the Congo', end(NEU_S), [16.95, -1.35], NEU_MID.points[0]), NEU_MID, close('the Ubangi', end(NEU_MID), [18.95, 3.6], NEU_E.points[0]), NEU_E, close('Kamerun and the Gulf of Guinea', end(NEU_E), [14.0, 11.0], [12.0, 3.0], [9.4, 2.35], [9.3, 1.2], [9.4, 0.8])),
  juba: region(JUBA, 'Kenya', [41.0, -2.0], [39.5, -1.0], [39.5, 4.5]),
  sahara: region(SAHARA, 'the desert and the Atlantic', [-8.5, 26.0], [-11.0, 20.6], [-17.6, 20.6], [-17.6, 24.5]),   // Natural Earth has the coast under Morocco
  walvis: region(WALVIS, 'the sea', [14.2, -23.0]),
  zanzibar: region(ZANZ, 'the open sea', [40.3, -6.5], [40.3, -4.70]),
  tsingtao: z.union(region(TSING_N, 'the Yellow Sea and the bay', [120.9, 36.0], [120.3, 35.99], [120.23, 36.08]), region(TSING_S, 'the mouth of the bay', [120.36, 35.84], [120.29, 36.04], [120.24, 36.09])),
  newGuinea: region(PAPUA, 'the Pacific', [157.5, -4.0], [153.5, -0.5], [140.7, -0.5]),
  goa: region(GOA, 'the sea', [73.55, 15.2]),
  aden: region(ADEN, 'the sea', [45.3, 12.6], [44.6, 12.6]),
  valona: region(VALONA, 'the sea', [19.1, 40.40]),
};
const isles = joined(polys(C('Russia')).filter(p => T.area(p) < 2e10));     // no piece of Kamchatka among the Kuriles
const PIECE = {
  alsace: cut(C('France'), R.alsace), eupen: cut(C('Belgium'), R.eupen), schleswig: cut(C('Denmark'), R.schleswig),
  germanEast: cut(all('Poland', 'Lithuania', 'Russia'), R.germanEast), habsburg: cut(all('Poland', 'Ukraine', 'Romania'), R.habsburg),
  voivodina: cut(C('Serbia'), R.voivodina), cattaro: cut(C('Montenegro'), R.cattaro), austrianItaly: cut(C('Italy'), R.austrianItaly),
  kars: cut(C('Turkey'), R.kars), sakhalin: cut(C('Russia'), R.sakhalin), kuriles: cut(isles, R.kuriles),
  togo: cut(C('Ghana'), R.togo), kamerunWest: cut(C('Nigeria'), R.kamerunWest), kamerunNew: cut(all('Gabon', 'Congo', 'Central African Rep.', 'Chad'), R.kamerunNew),
  sahara: cut(C('Morocco'), R.sahara), juba: cut(C('Somalia'), R.juba), walvis: cut(C('Namibia'), R.walvis), zanzibar: cut(C('Tanzania'), R.zanzibar),
  tsingtao: cut(C('China'), R.tsingtao), newGuinea: cut(C('Papua New Guinea'), R.newGuinea), goa: cut(C('India'), R.goa), aden: cut(C('Yemen'), R.aden), valona: cut(C('Albania'), R.valona),
};
// what is left of a country once the pieces that were another state's are off it
const LOST = {
  France: ['alsace'], Belgium: ['eupen'], Denmark: ['schleswig'], Poland: ['germanEast', 'habsburg'], Lithuania: ['germanEast'], Russia: ['germanEast', 'sakhalin', 'kuriles'],
  Ukraine: ['habsburg'], Romania: ['habsburg'], Serbia: ['voivodina'], Montenegro: ['cattaro'], Italy: ['austrianItaly'], Turkey: ['kars'], Ghana: ['togo'], Nigeria: ['kamerunWest'],
  Gabon: ['kamerunNew'], Congo: ['kamerunNew'], 'Central African Rep.': ['kamerunNew'], Chad: ['kamerunNew'], Morocco: ['sahara'], Somalia: ['juba'], Namibia: ['walvis'], Tanzania: ['zanzibar'],
  China: ['tsingtao'], 'Papua New Guinea': ['newGuinea'], India: ['goa'], Yemen: ['aden'],
};
const rest = Object.fromEntries(Object.keys(LOST).map(n => [n, less(C(n), ...LOST[n].map(k => PIECE[k]))]));

// each land: the countries it takes whole or as their rest, and the pieces of others
const LAND = {
  'germany/europe': [['Germany'], ['alsace', 'eupen', 'schleswig', 'germanEast']],
  'germany/togo': [['Togo'], ['togo']], 'germany/kamerun': [['Cameroon'], ['kamerunWest', 'kamerunNew']], 'germany/swa': [['Namibia'], []],
  'germany/gea': [['Tanzania', 'Rwanda', 'Burundi'], []], 'germany/newGuinea': [[], ['newGuinea']], 'germany/tsingtao': [[], ['tsingtao']], 'germany/samoa': [['Samoa'], []],
  'germany/islands': [['N. Mariana Is.', 'Palau', 'Micronesia', 'Marshall Is.'], []], 'germany/nauru': [['Nauru'], []],
  'belgium/all': [['Belgium', 'Dem. Rep. Congo'], []],
  'portugal/all': [['Portugal', 'Mozambique', 'Angola', 'Guinea-Bissau', 'Cabo Verde', 'São Tomé and Principe', 'Macao', 'Timor-Leste'], ['goa']],
  'france/all': [['France', 'St-Martin', 'St-Barthélemy', 'St. Pierre and Miquelon', 'Algeria', 'Tunisia', 'Morocco', 'Senegal', 'Guinea', "Côte d'Ivoire", 'Mali', 'Burkina Faso', 'Benin', 'Niger', 'Mauritania', 'Chad', 'Central African Rep.', 'Congo', 'Gabon', 'Madagascar', 'Comoros', 'Djibouti', 'Vietnam', 'Laos', 'Cambodia', 'Fr. Polynesia', 'New Caledonia', 'Wallis and Futuna Is.'], []],
  'italy/all': [['Italy', 'Libya', 'Eritrea', 'Somalia'], []],
  'japan/all': [['Japan', 'North Korea', 'South Korea', 'Taiwan'], ['sakhalin', 'kuriles']],
  'austria-hungary/all': [['Austria', 'Hungary', 'Czechia', 'Slovakia', 'Slovenia', 'Croatia', 'Bosnia and Herz.'], ['habsburg', 'voivodina', 'cattaro', 'austrianItaly']],
  'mexico/all': [['Mexico'], []],
  'usa/all': [['United States of America', 'Puerto Rico', 'Guam', 'American Samoa', 'Philippines', 'U.S. Minor Outlying Is.', 'USNB Guantanamo Bay'], []],
  'russia/all': [['Russia', 'Finland', 'Åland', 'Estonia', 'Latvia', 'Lithuania', 'Belarus', 'Ukraine', 'Moldova', 'Poland', 'Georgia', 'Armenia', 'Azerbaijan', 'Kazakhstan', 'Baikonur', 'Uzbekistan', 'Turkmenistan', 'Kyrgyzstan', 'Tajikistan'], ['kars']],
  'britain/all': [['United Kingdom', 'Ireland', 'Isle of Man', 'Jersey', 'Guernsey', 'Gibraltar', 'Malta', 'Cyprus', 'N. Cyprus', 'Cyprus U.N. Buffer Zone', 'Akrotiri', 'Dhekelia', 'Canada', 'Bermuda', 'Bahamas', 'Turks and Caicos Is.', 'Jamaica', 'Cayman Is.', 'British Virgin Is.', 'Anguilla', 'St. Kitts and Nevis', 'Antigua and Barb.', 'Montserrat', 'Dominica', 'Saint Lucia', 'St. Vin. and Gren.', 'Grenada', 'Barbados', 'Trinidad and Tobago', 'Belize', 'Guyana', 'Falkland Is.', 'S. Geo. and the Is.', 'Saint Helena', 'Egypt', 'Sudan', 'S. Sudan', 'Gambia', 'Sierra Leone', 'Ghana', 'Nigeria', 'Kenya', 'Uganda', 'Somaliland', 'Zambia', 'Zimbabwe', 'Malawi', 'Botswana', 'South Africa', 'Lesotho', 'eSwatini', 'India', 'Pakistan', 'Bangladesh', 'Siachen Glacier', 'Myanmar', 'Sri Lanka', 'Maldives', 'Br. Indian Ocean Ter.', 'Mauritius', 'Seychelles', 'Indian Ocean Ter.', 'Malaysia', 'Singapore', 'Brunei', 'Hong Kong', 'Australia', 'Norfolk Island', 'Papua New Guinea', 'New Zealand', 'Fiji', 'Solomon Is.', 'Kiribati', 'Tuvalu', 'Tonga', 'Cook Is.', 'Niue', 'Pitcairn Is.'], ['juba', 'walvis', 'zanzibar', 'aden']],
  'neutral/europe': [['Denmark', 'Iceland', 'Faeroe Is.', 'Greenland', 'Norway', 'Sweden', 'Netherlands', 'Switzerland', 'Spain', 'Eq. Guinea', 'W. Sahara'], ['sahara']],
  'neutral/overseas': [['Indonesia', 'Suriname', 'Curaçao', 'Aruba', 'Sint Maarten', 'U.S. Virgin Is.', 'Guatemala', 'Honduras', 'El Salvador', 'Nicaragua', 'Costa Rica', 'Panama', 'Cuba', 'Haiti', 'Dominican Rep.', 'Colombia', 'Venezuela', 'Ecuador', 'Peru', 'Brazil', 'Bolivia', 'Paraguay', 'Uruguay', 'Argentina', 'Chile', 'China', 'Thailand'], []],
};
const names = atlas.objects.countries.geometries.map(g => g.properties.name);
const taken = Object.values(LAND).flatMap(([n]) => n);
for (const n of taken) if (!names.includes(n) || taken.filter(m => m === n).length > 1) throw new Error(`${n}: no country, or in two lands`);
const bare = names.filter(n => !taken.includes(n));                          // the states of other stories, by the design's note
const TINY = ['San Marino', 'Vatican', 'Monaco', 'Andorra', 'Liechtenstein']; // the land the story clips to leaves them out, so no zone is cut by them
const landOf = Object.fromEntries(Object.entries(LAND).map(([k, [n, p]]) => [k, joined([...n.map(m => rest[m] ?? C(m)), ...p.map(q => PIECE[q])])]));
const bareLand = joined(bare.filter(n => !TINY.includes(n)).map(n => rest[n] ?? C(n)));

// The land carried out to sea. Islands and coasts lose their detail first: the build clips to the coast. The map's box
// ends at 70 north, and the zones run on to 72, past its edge.
const SEA = 5, WORLD = T.bboxPolygon([-180, -58, 180, 72]);
function seaward(p) {                                                         // one polygon, its outer ring
  let ring = T.polygon([p.geometry.coordinates[0]]);
  const b = T.bbox(ring), by = b[2] > 179 ? -30 : b[0] < -179 ? 30 : 0;       // off the 180th meridian while it grows
  if (T.area(ring) < 500) return [];                                          // a sliver a cut left: it is no island
  const s = T.simplify(T.lineString(ring.geometry.coordinates[0]), { tolerance: 0.015, highQuality: true }).geometry.coordinates;
  if (s.length > 4) ring = T.polygon([s]);
  const grow = (r, km = SEA) => turn(T.buffer(turn(r, by), km, { units: 'kilometers', steps: 2 }), -by);
  let grown = grow(ring);
  // a simplified ring that crosses itself loses land, and so does the buffer now and then: the outline whole, then a wider one
  for (const [tol, km] of [[0, SEA], [0, SEA + 0.5], [0.005, SEA], [0.03, SEA], [0.03, SEA + 1]]) {
    if (T.area(grown) >= T.area(p)) break;
    const r = p.geometry.coordinates[0];
    grown = grow(tol ? T.polygon([T.simplify(T.lineString(r), { tolerance: tol, highQuality: true }).geometry.coordinates]) : T.polygon([r]), km);
  }
  if (T.area(grown) < T.area(p) * 0.99) console.error(`the coast at ${p.geometry.coordinates[0][0]} did not grow`);
  return polys(grown).map(q => T.polygon([q.geometry.coordinates[0]]));
}
const inWorld = f => { const b = T.bbox(f); return b[0] >= -180 && b[1] >= -58 && b[2] <= 180 && b[3] <= 72 ? f : T.intersect(fc([f, WORLD])); };
function zoneOf(key) {
  const own = polys(landOf[key]).filter(p => { const b = T.bbox(p); return b[1] < 72 && b[3] > -58; });
  // the biggest pieces keep their own outline too: a long straight border bends while it grows
  const big = own.filter(p => T.area(p) > 1e9).map(p => T.polygon([p.geometry.coordinates[0]]));
  const grown = one([...own.flatMap(seaward), ...big]);
  const others = boxed([bareLand, ...Object.keys(landOf).filter(k => k !== key).map(k => landOf[k])].flatMap(polys));
  const out = polys(grown).map(inWorld).filter(Boolean).flatMap(polys).flatMap(p => { const n = near(p, others); const d = n.length ? T.difference(fc([p, ...n])) : p; return d ? polys(d) : []; });
  // a strip of sea cut off behind a neighbour's coast holds no land of this state: only pieces that hold some stay
  const mine = boxed(own);
  return joined(out.filter(p => near(p, mine).some(o => T.booleanIntersects(p, o) && (() => { const i = T.intersect(fc([p, o])); return i && T.area(i) > 5000; })())));
}
const Z = Object.fromEntries(Object.keys(LAND).map(k => [k, zoneOf(k)]));

// ===============================================================================================================
// The frontiers that are borders of today: a line for each pair of countries two states of the map hold, or one state
// and a land left bare
const owner = n => Object.keys(LAND).find(k => LAND[k][0].includes(n)) ?? 'bare';
const by = {};                                                                // the lines on the edge of each land
const put = (k, l) => { if (k !== 'bare') (by[k] ??= []).push(l); };
const SRC = { 'Mozambique|Tanzania': ['060.58', 36.7, 41], 'Namibia|South Africa': ['010.98', 16, 19.9] };   // a river a claim names as the frontier, between two meridians
const NOTE = { 'Dem. Rep. Congo|Tanzania': ' It runs down Lake Tanganyika: 030.99 has the Belgian Congo on the west side' };
{
  const G = atlas.objects.countries, seen = new Map();
  topo.mesh(atlas, G, (a, b) => { if (a !== b) { const [m, n] = [a.properties.name, b.properties.name].sort(); if (owner(m) !== owner(n)) seen.set(`${m}|${n}`, [m, n]); } return false; });
  for (const key of [...seen.keys()].sort()) {
    const [m, n] = seen.get(key);
    if (TINY.includes(m) || TINY.includes(n)) continue;
    if (key === 'Morocco|W. Sahara') continue;                                  // a line of today inside the Spanish land: SAHARA is the frontier
    const mesh = topo.mesh(atlas, G, (a, b) => a !== b && [a.properties.name, b.properties.name].sort().join('|') === key);
    for (const run of mesh.coordinates) {
      const pts = T.simplify(T.lineString(run), { tolerance: 0.004, highQuality: true }).geometry.coordinates.map(p => p.map(x => Math.round(x * 1e4) / 1e4));
      if (pts.length < 2 || T.length(T.lineString(pts)) < 25 || pts.every(p => p[1] > 72)) continue;
      const line = q => z.est(`the border of today between ${m} and ${n}, taken as the frontier of 1914: no claim gives its course, and the map design draws the states by those of today.${NOTE[key] ?? ''}`, q);
      const made = [];
      if (SRC[key]) {                                                         // the river part, then what lies on either side
        const [claim, w, e] = SRC[key], on = p => p[0] >= w && p[0] <= e, i = pts.findIndex(on), j = pts.findLastIndex(on);
        if (i > 0) made.push(line(pts.slice(0, i + 1)));
        made.push(z.src(claim, pts.slice(i, j + 1)));
        if (j < pts.length - 1) made.push(line(pts.slice(j)));
      } else made.push(line(pts));
      for (const l of made) for (const k of new Set([owner(m), owner(n)])) put(k, l);
    }
  }
  const G5 = 'germany/europe', AH = 'austria-hungary/all', RU = 'russia/all', KAM = 'germany/kamerun', BR = 'britain/all', FR = 'france/all';
  for (const [l, ...ks] of [[FR_DE, G5, FR], [EUPEN, G5, 'belgium/all'], [KONGEA, G5, 'neutral/europe'], [G_RU, G5, RU], [AH_PR, G5, AH], [RU_AH, AH, RU], [CARP, AH], [SAVA, AH], [CATTARO, AH], [AUSIT_W, AH, 'italy/all'], [AUSIT_E, AH, 'italy/all'], [KARS_L, RU], [SAKH, RU, 'japan/all'], [TOGO_W, 'germany/togo', BR], [KAM_NG, KAM, BR], [NEU_S, KAM, FR], [NEU_MID, KAM, FR], [NEU_E, KAM, FR], [SAHARA, FR, 'neutral/europe'], [JUBA, BR, 'italy/all'], [WALVIS, 'germany/swa', BR], [TSING_N, 'germany/tsingtao', 'neutral/overseas'], [TSING_S, 'germany/tsingtao', 'neutral/overseas'], [PAPUA, 'germany/newGuinea', BR], [GOA, 'portugal/all', BR], [ADEN, BR]]) for (const k of ks) put(k, l);
}

// ===============================================================================================================
// The front in the West. A line runs from the sea or the Dutch border to the frontier of Alsace in the Vosges
const EAST_OF = ['Alsace, Germany and the Netherlands', [7.6, 48.4], [8.0, 50.0], [7.0, 51.8], [4.6, 51.8]];
const front = (from, said, pts) => { const line = z.est(`${from}, taken down to few points: ${said}`, pts); return { line, land: region(line, ...EAST_OF) }; };
const NOFRONT = 'no claim of this story gives the front';
const VERDUN = [[3.86, 49.43], [4.20, 49.21], [4.75, 49.19], [5.45, 49.27], [5.60, 49.06], [5.53, 48.89], [5.80, 48.87], [6.10, 48.94], [6.29, 48.92], [6.38, 48.76], [6.65, 48.62], [6.92, 48.45], [7.25, 48.38]];
const COAST = [[2.55, 51.32], [2.73, 51.16]];
const W = {
  '1914-08': front('the front of 28 to 29 August 1914, as ww1-west-1914-1915 draws it in its zone germany-guise-1914, with Brussels, Cambrai, Peronne and Guise behind it', NOFRONT, [[4.98, 51.55], [5.01, 51.47], [4.77, 51.06], [4.02, 50.84], [3.70, 50.65], [3.56, 50.44], [2.85, 50.15], [2.60, 49.93], [2.64, 49.84], [3.10, 49.77], [3.42, 49.79], [3.55, 49.87], [3.75, 49.86], [3.95, 49.81], [4.38, 49.52], [5.56, 49.31], [5.78, 48.98], [6.10, 48.93], [6.50, 48.47], [6.90, 48.33], [7.25, 48.25]]),
  '1914-09': front('the front of September 1914 on the Aisne, as ww1-west-1914-1915 draws it in its zone germany-aisne-1914, with Antwerp, Ghent and Ostend Belgian: 010.96 has British transports at Ostend', NOFRONT, [[4.98, 51.55], [5.01, 51.47], [4.77, 51.06], [4.02, 50.84], [3.70, 50.65], [3.56, 50.44], [3.18, 50.22], [2.91, 49.57], [2.98, 49.49], [3.44, 49.39], ...VERDUN]),
  '1914-11': front('the front from November 1914, as ww1-west-1914-1915 draws it in its zone germany-winter-1914, Ypres, Arras, Reims and Verdun Allied', NOFRONT, [...COAST, [2.85, 51.08], [2.80, 50.96], [2.99, 50.90], [3.00, 50.85], [2.87, 50.79], [2.93, 50.70], [2.77, 50.59], [2.76, 50.44], [2.81, 50.29], [2.64, 50.14], [2.69, 50.01], [2.80, 49.97], [2.75, 49.77], [2.77, 49.65], [2.98, 49.49], [3.44, 49.39], ...VERDUN]),
  '1916-11': front('the front of the winter of 1916 to 1917 after the Somme, as ww1-west-1917 draws it in its zone german-feb-1917', NOFRONT, [...COAST, [2.86, 51.04], [2.83, 50.95], [2.95, 50.83], [2.87, 50.77], [2.92, 50.69], [2.75, 50.55], [2.81, 50.48], [2.75, 50.41], [2.81, 50.28], [2.65, 50.13], [2.72, 50.07], [2.88, 50.05], [2.93, 49.97], [2.72, 49.73], [2.81, 49.60], [3.06, 49.47], [3.47, 49.39], ...VERDUN]),
  '1917-04': front('the front of April 1917 on the Hindenburg Line, before Saint-Quentin and La Fere, as ww1-west-1917 draws it in its zone german-siegfried-1917', 'the claims have the German destroyers in Flanders (060.1) and no line', [...COAST, [2.86, 51.04], [2.83, 50.95], [2.95, 50.83], [2.86, 50.79], [2.93, 50.70], [2.75, 50.55], [2.81, 50.45], [2.75, 50.41], [2.81, 50.24], [3.17, 50.09], [3.23, 49.84], [3.35, 49.74], [3.30, 49.56], [3.44, 49.40], ...VERDUN]),
  '1918-04': front('the front of the end of April 1918, with the salients before Amiens and on the Lys, as ww1-west-1918 draws it in its zone german-held-1918-04-29', 'the claims have Zeebrugge and Ostend as German bases (070.2) and no line', [...COAST, [2.84, 51.04], [2.92, 50.82], [2.77, 50.80], [2.60, 50.62], [2.78, 50.53], [2.81, 50.42], [2.90, 50.35], [2.80, 50.20], [2.64, 50.12], [2.58, 49.92], [2.47, 49.79], [2.62, 49.60], [3.00, 49.55], [3.05, 49.47], [3.30, 49.53], ...VERDUN]),
  '1918-10-02': front('the front at the start of October 1918, as ww1-west-1918 draws it in its zone german-held-1918-10-05', 'the claims have Zeebrugge being left in the night of 1 October (070.51) and no line', [...COAST, [2.88, 51.04], [2.99, 51.01], [3.08, 50.81], [2.86, 50.73], [2.69, 50.74], [2.60, 50.62], [2.78, 50.53], [2.88, 50.33], [3.12, 50.27], [3.25, 50.08], [3.38, 50.02], [3.33, 49.80], [3.38, 49.58], [3.67, 49.45], [3.83, 49.29], [4.07, 49.29], [4.25, 49.18], [4.58, 49.32], [4.97, 49.27], [5.19, 49.34], [5.42, 49.26], [5.60, 49.09], [6.23, 48.89], [6.42, 48.73], [6.92, 48.45], [7.25, 48.38]]),
  '1918-10-21': front('the front of the second half of October 1918, after ww1-west-1918 in its zone german-held-1918-10-25 south of Tournai: Newbolt has the coast of Flanders clear and Bruges, Courtrai and Tournai in Allied hands (naval-history.net-WW1Book-RN5b.txt 21505-21511), so the north end runs just east of the three towns. No source has Ghent freed, so it stays German, against the map design', 'the claims have the bases in Flanders given up (070.51) and no line', [[3.42, 51.45], [3.42, 51.20], [3.44, 50.98], [3.42, 50.82], [3.50, 50.62], [3.62, 50.05], [3.45, 49.72], [3.38, 49.58], [3.67, 49.45], [3.83, 49.29], [4.07, 49.29], [4.25, 49.18], [4.58, 49.32], [5.19, 49.34], [5.42, 49.26], [5.60, 49.09], [6.23, 48.89], [6.42, 48.73], [6.92, 48.45], [7.25, 48.38]]),
};
const LUX = C('Luxembourg');
const inWest = k => [cut(Z['belgium/all'], W[k].land), cut(Z['france/all'], W[k].land), LUX];

// The other fronts of the Central Powers
const NOEAST = 'no claim gives it, and the map design takes the front of the sister story';
const RUSS = z.est(`the front in Russia of the winter of 1916, as ww1-east-1914-1916 draws it in its zone central-powers-occupied-dec-1916, Dvinsk, Riga and Rovno Russian: ${NOEAST}`, [[24.45, 50.20], [24.55, 50.34], [24.60, 50.70], [24.85, 50.85], [25.85, 51.90], [26.21, 51.91], [26.32, 52.10], [26.15, 53.13], [26.60, 54.10], [26.60, 54.50], [26.70, 54.85], [26.35, 55.50], [26.25, 56.10], [25.75, 56.38], [25.50, 56.61], [24.99, 56.62], [24.57, 56.82], [24.00, 56.80], [23.75, 57.05], [23.40, 57.30], [23.10, 57.95]]);
const RUSS_H = region(RUSS, 'the Baltic, Germany and Galicia', [20.5, 57.95], [20.0, 55.6], [17.0, 52.5], [18.5, 50.0], [21.5, 49.9]);
const ROMA = z.est(`the front in Romania of the winter of 1916 to 1917 from the Danube to the Carpathians, as ww1-east-1914-1916 draws it: ${NOEAST}`, [[30.3, 45.15], [29.3, 45.42], [28.79, 45.27], [28.20, 45.45], [27.82, 45.41], [27.40, 45.68], [26.40, 45.87], [26.30, 46.1]]);
const ROMA_H = region(ROMA, 'Transylvania, Serbia, Bulgaria and the Black Sea', [24.5, 46.0], [22.0, 45.3], [22.0, 43.4], [28.3, 43.3], [30.3, 43.8]);
const MON = z.est(`the front in Macedonia from November 1916 to September 1918, Monastir on the Allied side, as ww1-south-1914-1918 draws it: ${NOEAST}`, [[20.55, 40.85], [20.85, 41.05], [21.05, 41.07], [21.33, 41.11], [21.60, 41.17], [21.72, 41.15], [21.85, 41.08], [22.05, 40.98]]);
const MON_S = region(MON, 'Greece and Albania', [22.0, 40.4], [20.5, 40.4]);
const VJOSA = z.est('the southern edge of the land held in Albania: the map design has it north of the Vjosa and Valona, with Koritsa outside it, 060.36 has the coast guns of Durazzo, and between the sea and Lake Ochrida the line is inferred', [[19.0, 40.66], [19.42, 40.64], [19.75, 40.52], [20.10, 40.52], [20.45, 40.72], [20.70, 40.93], [20.90, 41.05]]);
const ALB_N = region(VJOSA, 'Macedonia, Serbia, Montenegro and the Adriatic', [21.2, 43.9], [18.0, 43.9], [18.0, 41.5]);
const BALK2 = z.est('the front in Serbia and Albania at the start of October 1918, north of Skopje and south of Durazzo: inferred from Bulgaria having just given up (070.36) and Durazzo being the Austro-Hungarian port on 2 October (070.35), and no claim gives the line', [[22.7, 42.35], [22.0, 42.25], [21.45, 42.12], [21.0, 41.9], [20.6, 41.5], [20.0, 41.2], [19.0, 41.05]]);
const BALK2_N = region(BALK2, 'the Adriatic, Bosnia, Hungary and Bulgaria', [18.0, 42.5], [18.8, 45.4], [22.9, 45.0], [23.2, 43.0]);
const BALK3 = z.est('the front in Serbia and Montenegro in the second half of October 1918, Nish freed and Belgrade not yet: the map design calls it a guess between the breakthrough of September and the end, and no claim gives the line', [[22.9, 44.05], [21.9, 43.95], [21.3, 43.75], [20.5, 43.4], [20.0, 43.1], [19.4, 42.8], [18.9, 42.7], [18.3, 42.65]]);
const BALK3_N = region(BALK3, 'Bosnia, Hungary and Romania', [18.4, 45.4], [22.9, 45.0]);
const PIAVE = z.est('the front of 1918 on the Piave, over Monte Grappa and the plateau of Asiago to the frontier, as ww1-south-1914-1918 draws it: the map design has the land to the Piave held, and no claim gives the line', [[12.85, 45.42], [12.74, 45.54], [12.52, 45.68], [12.24, 45.83], [11.99, 45.88], [11.90, 45.89], [11.68, 45.90], [11.50, 45.84], [11.30, 45.89]]);
const PIAVE_E = region(PIAVE, 'the Tyrol, Carinthia, the Littoral and the Adriatic', [11.3, 46.9], [14.1, 46.9], [14.1, 45.3], [12.95, 45.25]);
// Serbia of 1913 without the lands that were Bulgarian then, and the Bulgarian lands themselves, which stay bare
const CARIB = z.est(`the Serbian frontier with Bulgaria west of Tsaribrod, Bulgarian until 1919: ${DESIGN}`, [[22.75, 43.20], [22.62, 43.12], [22.55, 43.02], [22.62, 42.92], [22.80, 42.88]]);
const BOSIL = z.est(`the Serbian frontier with Bulgaria west of Bosilegrad, Bulgarian until 1919: ${DESIGN}`, [[22.55, 42.62], [22.40, 42.55], [22.35, 42.42], [22.40, 42.32]]);
const STRUM = z.est(`the Serbian frontier with Bulgaria of 1913 round Strumica, Bulgarian until 1919: ${DESIGN}`, [[22.47, 41.30], [22.44, 41.42], [22.50, 41.53], [22.62, 41.61], [22.78, 41.59], [22.88, 41.56], [22.96, 41.50]]);
const BULG = joined([region(CARIB, 'Bulgaria', [23.1, 43.0], [22.95, 43.25]), region(BOSIL, 'Bulgaria', [22.8, 42.3], [22.8, 42.65]), region(STRUM, 'Bulgaria and Greece', [23.2, 41.5], [23.2, 41.1], [22.47, 41.1])]);
const SERBIA = less(joined([rest.Serbia, C('Kosovo'), C('Macedonia')]), BULG), MONTE = rest.Montenegro;
// the coast of Montenegro and Albania, which no zone of a state carries out to sea
const offshore = (land, ...others) => { return less(one([...polys(land).flatMap(seaward), ...polys(land)]), ...others); };
const ADRIA = offshore(joined([MONTE, C('Albania')]), landOf['austria-hungary/all'], landOf['italy/all'], bareLandWithout('Montenegro', 'Albania'));
function bareLandWithout(...out) { return joined(bare.filter(n => !TINY.includes(n) && !out.includes(n)).map(n => rest[n] ?? C(n))); }
const ROMANIA = offshore(rest.Romania, landOf['austria-hungary/all'], landOf['russia/all'], bareLandWithout('Romania'));
const VENETIA = cut(Z['italy/all'], PIAVE_E);
const HELD = {                                                                // what stays through the winter of 1916 and through 1917
  serbia: less(SERBIA, MON_S), adria: less(cut(ADRIA, ALB_N), R.valona),
  wallachia: cut(ROMANIA, ROMA_H), russia: cut(Z['russia/all'], RUSS_H),
};
const EAST17 = [HELD.serbia, HELD.adria, HELD.wallachia, HELD.russia];

// Taveta and Salaita, in British East Africa
const TAV9 = z.est('the edge of the strip with Taveta that the Germans held from August 1914: 040.1 has them on the hill of Salaita before the Taveta Gap, and the depth of the strip is a guess', [[37.55, -2.98], [37.72, -3.05], [37.77, -3.30], [37.80, -3.55], [37.72, -3.70]]);
const TAV11 = z.est('the edge of the strip with Taveta and Salaita Hill, held by the Germans until March 1916 (040.1, 040.16): the hill is inside it, and the depth beyond is a guess', [[37.55, -2.98], [37.76, -3.05], [37.92, -3.30], [37.92, -3.58], [37.72, -3.72]]);
const taveta = l => cut(Z['britain/all'], region(l, 'German East Africa', [37.40, -3.6], [37.40, -3.0]));

// ===============================================================================================================
// The German colonies in Allied hands
const GER = k => Z[`germany/${k}`];
const SWA9 = z.est('the strip of coast round Luderitz, taken on 18 or 19 September 1914 (010.99): its depth is a guess', [[14.6, -26.2], [15.45, -26.3], [15.60, -26.7], [15.50, -27.05], [15.0, -27.12]]);
const SWA11 = z.est('the south-west corner of South West Africa behind Luderitz (010.99), to the Orange River: its depth is a guess, and Sandfontein stays German', [[14.6, -26.2], [15.90, -26.3], [16.20, -26.8], [16.30, -27.6], [16.50, -28.75]]);
const SWA5 = z.est('the land the South Africans held by the end of May 1915, just north of Windhoek (030.72), the Germans gone north along the railway (030.73): between the places the line is a guess', [[13.7, -21.85], [15.9, -21.6], [17.0, -21.95], [18.5, -22.1], [20.2, -21.95], [21.3, -21.95]]);
const SWA7 = z.est('the advance up the railway to just south of Otavi before the fight of 1 July 1915, with the Waterberg (030.76, 030.79): to the coast and the east the line is a guess', [[12.8, -20.0], [15.5, -19.85], [17.0, -19.80], [17.6, -19.85], [19.0, -20.05], [21.3, -20.0]]);
const KAM11 = z.est('the coast of Kamerun the Allies held with Duala, which surrendered on 27 September 1914 (010.62), Buea and Edea, and inland Nkongsamba with Bare, surrendered on 10 December 1914 and held as the outpost, Dschang left again (njung-1.txt 7574-7583, 7705-7707). It ends south of Edea, since the French failed to clear the coast from there (navaloperations00newbgoog 11215-11219) and Dehane was German in April 1915 (njung-1.txt 7220-7222): the depth of the strip is a guess', [[8.45, 4.75], [9.10, 4.80], [9.60, 5.02], [9.90, 5.18], [10.12, 5.12], [10.16, 4.85], [10.12, 4.50], [10.30, 4.15], [10.42, 3.85], [10.30, 3.65], [9.95, 3.58], [9.5, 3.50]]);
const KRIBI = z.est('the ground round the port of Kribi, which the French held in December 1914 and January 1915 against attacks (njung-1.txt 7105-7107, 7150-7154, navaloperations00newbgoog 11223-11230): its depth is a guess. It is in no stage from May 1915, since two companies were withdrawn by February (njung-1.txt 7757-7759) and the Allies then evacuated the place on a day no source gives (njung-1.txt 9678-9682)', [[9.6, 3.10], [9.97, 3.08], [10.08, 2.93], [9.98, 2.78], [9.6, 2.76]]);
const KOUSS = z.est('the ground round Kousseri on the Logone, taken by the French from Fort Lamy on 21 September 1914 (njung-1.txt 5614-5622): its depth is a guess', [[15.25, 11.72], [14.80, 11.85], [14.68, 12.15], [14.78, 12.50], [15.10, 12.60]]);
const KAME14 = z.est('the front of the French and Belgian columns in the east of Kamerun from the winter of 1914: Nola and Carnot taken in October, Batouri and Molundu in December 1914 (njung-1.txt 6313-6355), Bertoua given up again and the line of the Kadei held to May 1915 (njung-1.txt 6512-6518): between the places it is a guess', [[14.55, 1.0], [14.75, 2.0], [14.70, 2.90], [14.15, 3.90], [14.10, 4.65], [14.90, 5.35], [15.90, 5.60], [16.9, 5.60]]);
const KAME15 = z.est('the front of the French and Belgian columns in the east of Kamerun in the summer of 1915, with Lomie, taken on 24 June (njung-1.txt 6600), and Batouri behind it: Bertoua and Dume, entered on 22 and 25 July (njung-1.txt 6565-6567), are left out for the scale of the stage, and between the places the line is a guess', [[13.30, 1.0], [13.30, 2.30], [13.35, 3.35], [13.95, 3.95], [14.10, 4.65], [14.90, 5.35], [15.90, 5.60], [16.9, 5.60]]);
const KAM7 = z.est('the line south of Ngaundere, taken on 28 to 29 June 1915 (030.71), with Garua and the north behind it (030.67, 030.70): between the borders it is a guess', [[11.0, 8.1], [11.7, 7.70], [12.6, 7.25], [13.5, 7.0], [14.6, 6.95], [16.9, 7.1]]);
const MORA = z.est('the mountain of Mora, which held out by itself until 18 February 1916 (030.70, 040.24, 040.27): a ring round it, its width a guess', [[14.00, 11.00], [14.08, 10.93], [14.22, 10.95], [14.28, 11.05], [14.20, 11.13], [14.06, 11.12], [14.00, 11.00]]);
const MAFIA = z.src('030.113', [[39.95, -7.58], [39.97, -7.78], [39.88, -8.02], [39.74, -8.14], [39.62, -8.06], [39.52, -7.95], [39.62, -7.83], [39.80, -7.68], [39.95, -7.58]]);
const swa = l => cut(GER('swa'), region(l, 'the Union, Bechuanaland and the sea', [21.3, -29.3], [14.6, -29.3]));
const SW9 = cut(GER('swa'), region(SWA9, 'the sea', [14.4, -26.7])), SW11 = cut(GER('swa'), region(SWA11, 'the sea', [15.5, -28.9], [14.4, -27.0]));
const kam = (l, ...pts) => cut(GER('kamerun'), region(l, ...pts)), KAMEAST = ['French land', [19.3, 5.0], [19.3, 3.0], [17.5, -1.8], [14.6, -1.8]];
const KRIBI_R = kam(KRIBI, 'the sea', [9.5, 2.9]), KOUSS_R = kam(KOUSS, 'French land', [15.4, 12.2]), KAMX14 = kam(KAME14, ...KAMEAST), KAMX15 = kam(KAME15, ...KAMEAST);
const KAMC = cut(GER('kamerun'), region(KAM11, 'the sea', [8.9, 3.3], [8.2, 4.3])), MORA_R = z.region(MORA);
const KAMN = less(cut(GER('kamerun'), region(KAM7, 'French land and Nigeria', [17.2, 9.5], [15.5, 13.4], [12.5, 13.4])), MORA_R);
const MAF = cut(GER('gea'), z.region(MAFIA));
const HOME = [GER('togo'), GER('samoa')];

// German East Africa by places
const NORTH5 = z.est('the land taken by May 1916 round Moshi and Arusha with a tongue to Kondoa Irangi, taken on 19 April (040.39), the Usambara Railway and the way up from Dodoma German (040.41): between the places the line is a guess', [[37.80, -3.45], [37.62, -3.62], [37.35, -3.65], [36.80, -3.90], [36.25, -4.50], [36.05, -4.90], [35.95, -5.08], [35.65, -5.08], [35.50, -4.70], [35.75, -3.80], [35.75, -3.0], [35.90, -1.95]]);
const KIGALI = z.est('the north of Ruanda just south of Kigali, which fell on 6 May 1916 (050.32): west and east of the town the line is a guess', [[28.85, -2.25], [29.5, -2.20], [30.1, -2.13], [30.45, -2.0], [30.70, -1.6], [30.65, -0.95]]);
const WEST8 = z.est('the land taken in the west by the end of August 1916: Mwanza (050.34), Shinyanga (050.50) and St Michael (050.35) behind it, then the railway from Kigoma (050.33) to Usoke (050.36), Itaga and Tabora German: between the places the line is a guess', [[34.10, -0.90], [34.0, -2.2], [33.90, -3.3], [33.72, -3.80], [33.30, -4.0], [32.60, -4.12], [32.25, -4.5], [32.42, -4.95], [32.38, -5.25], [32.0, -5.38], [31.0, -5.4], [30.0, -5.5], [29.1, -5.5]]);
const EAST8 = z.est('the land taken in the east by the end of August 1916: Kondoa Irangi (040.39), Kilimatinde with the railway at Saranda, occupied on 31 July (London Gazette 29906, lines 1167-1169), Dodoma (050.51) and the railway to Morogoro, with Tanga, and Dar es Salaam German until 3 September (050.52): between the places the line is a guess', [[35.80, -1.90], [35.45, -3.2], [34.95, -4.8], [34.62, -5.50], [34.62, -5.95], [35.10, -6.25], [35.75, -6.45], [36.55, -6.95], [37.40, -7.10], [37.95, -6.98], [38.35, -6.72], [38.95, -6.58], [39.45, -6.50]]);
const NORTHEY8 = z.est('the land of the British force from Nyasaland and Rhodesia by the end of August 1916: the border posts with Neu Langenburg and the country of Bismarckburg from May and June (scientiamilitaria 1162-1178.txt 364-378), Lupembe on 19 August and Iringa on 29 August (London Gazette 29906, lines 1997-2001), Songea German until 20 September: between the places the line is a guess', [[30.3, -7.75], [31.3, -7.85], [32.6, -8.15], [33.8, -8.35], [34.8, -7.85], [35.55, -7.50], [35.95, -7.70], [35.85, -8.50], [35.55, -9.45], [35.0, -10.05], [34.3, -10.25]]);
const SOUTH9 = z.est('from the coast a little south of the Central Railway, the whole of which the Allies held from September 1916 with the Germans pushed south of it (050.53), then south between the British force and Mahenge: Iringa and Lupembe were British from August (London Gazette 29906, lines 1997-2001) and Songea from 20 September (AndersonPhD.txt 1816-1820). The German column from Tabora fought its way through this land in October and November and left none of it German: no German force was then west of the line from Neu Langenburg to Iringa (AndersonPhD.txt 2410). How far the line stands from the places is a guess', [[39.75, -7.10], [38.5, -7.28], [37.3, -7.38], [36.45, -7.45], [36.10, -7.85], [35.95, -8.60], [35.75, -9.40], [36.0, -10.20], [36.15, -10.85], [36.05, -11.9]]);
const CORNER = z.est('the south-eastern corner still German in October 1917: Nyangao, Mahiwa (060.43) and the road to Massassi (060.42) inside it, with Ruangwa, left on 16 to 17 October, Lindi and Ruponda outside, Ruponda British from 10 October (London Gazette 30611, lines 1105-1107, 1255-1257), and the Rovuma above the mouth of the Lugenda its end (060.58): between the places the line is a guess', [[40.05, -10.12], [39.62, -10.17], [39.30, -10.02], [38.95, -9.96], [38.80, -10.12], [38.74, -10.36], [38.20, -10.78], [37.80, -11.15], [37.50, -11.85]]);
const LIWALE = z.est('the land round Liwale and the Luwegu that the force from Mahenge still held in October 1917, cut off from the corner since Ruponda fell: the British entered Liwale only on 29 October, stood some fifty miles south of it in the middle of the month, and Mahenge was Belgian by the 9th (London Gazette 30611, lines 1105-1110, 1274-1282, 1320-1323): a ring, its width a guess', [[36.95, -9.15], [37.60, -9.20], [38.20, -9.45], [38.35, -9.80], [38.10, -10.08], [37.50, -10.10], [36.95, -9.85], [36.80, -9.45], [36.95, -9.15]]);
const gea = r => cut(GER('gea'), r);
const G5 = [gea(region(NORTH5, 'British East Africa', [36.4, -1.9], [37.8, -2.9])), gea(region(KIGALI, 'Uganda and the Congo', [29.4, -0.9], [28.7, -1.6]))];
const G8 = [gea(region(WEST8, 'the Congo and Uganda', [28.6, -4.5], [28.6, -1.0], [30.5, -0.7])), gea(region(EAST8, 'the sea and British East Africa', [39.6, -4.4], [37.6, -2.6])), gea(region(NORTHEY8, 'Nyasaland, Rhodesia and the Congo', [33.5, -10.4], [30.0, -9.3]))];
const G9 = gea(region(SOUTH9, 'Portuguese East Africa, Nyasaland, the Congo, Uganda, British East Africa and the sea', [34.0, -12.2], [33.0, -10.2], [30.0, -9.3], [28.5, -4.5], [28.6, -0.9], [34.0, -0.7], [38.0, -2.8], [39.9, -4.6]));
const G17 = less(GER('gea'), region(CORNER, 'Mozambique and the sea', [38.5, -12.0], [40.9, -11.0], [40.9, -10.1]), z.region(LIWALE));

// ===============================================================================================================
// The zones
// Binds lines to a zone, so the manifest counts those on its edge: the library reckons how many km of each lie there. A
// line is carried by a small shape inside the cover of the whole map, so the outline stays as it was.
const COVER = z.region(close('nothing: the whole map, which only carries the lines of a zone', [-180, -58], [180, -58], [180, 72], [-180, 72], [-180, -58]));
const carry = l => z.region({ ...l, points: [[0, 0], [0.05, 0], [0, 0.05]] });
// slivers that two outlines of one border leave: a part or a hole thinner than some 30 m or under 2 hectares
function tidy(f) {
  const ok = r => { if (new Set(r.map(c => `${c[0].toFixed(4)},${c[1].toFixed(4)}`)).size < 4) return false; const a = T.area(T.polygon([r])), per = T.length(T.lineString(r), { units: 'meters' }); return a > 20000 && 2 * a / per > 30; };
  return T.multiPolygon(polys(f).map(p => p.geometry.coordinates).filter(p => ok(p[0])).map(p => [p[0], ...p.slice(1).filter(ok)]));
}
function zone(id, family, name, parts, lines, inside, outside, clip) {
  const land = tidy(joined([parts].flat()));
  const u = parts.length > 1 ? one(polys(land)) : land;               // parts that touch become one
  z.zone(id, { family, name, clip }, z.inter(shape(u), [...new Set(lines)].reduce((c, l) => z.union(c, carry(l)), COVER)), { inside: at(inside), outside: at(outside) });
}
const P = {   // towns and sites, by the plan's markers where they give a place
  berlin: [13.38, 52.52], metz: [6.18, 49.12], strasbourg: [7.75, 48.58], posen: [16.93, 52.41], konigsberg: [20.51, 54.71], heligoland: [7.89, 54.18], kiel: [10.14, 54.32], wilhelmshaven: [8.13, 53.52], kamina: [1.13, 7.47], lome: [1.22, 6.13], khra: [1.17, 7.17], kete: [-0.05, 7.79], garua: [13.40, 9.30], mora: [14.14, 11.05], duala: [9.70, 4.05], ngaundere: [13.58, 7.32], tepe: [13.05, 9.45], jaunde: [11.52, 3.87], buea: [9.24, 4.15], edea: [10.13, 3.80], windhoek: [17.08, -22.56], sandfontein: [18.52, -28.68], otavi: [17.34, -19.64], tsumeb: [17.72, -19.25], khorab: [17.4, -19.5], namutoni: [16.94, -18.81], waterberg: [17.3, -20.4], luderitz: [15.16, -26.65], swakopmund: [14.53, -22.68],
  tanga: [39.10, -5.07], dar: [39.27, -6.82], tabora: [32.80, -5.02], itaga: [32.80, -4.85], kigoma: [29.63, -4.88], ujiji: [29.67, -4.91], igalulu: [33.0, -5.23], mwanza: [32.90, -2.52], usoke: [32.30, -5.10], kigali: [30.06, -1.95], usumbura: [29.36, -3.38], moshi: [37.34, -3.35], arusha: [36.68, -3.37], kondoa: [35.79, -4.90], dodoma: [35.74, -6.17], morogoro: [37.66, -6.82], shinyanga: [33.42, -3.66], mahenge: [36.71, -8.68], kilwa: [39.40, -8.93], lindi: [39.71, -10.00], mahiwa: [39.25, -10.42], massassi: [38.80, -10.73], mafia: [39.78, -7.85], taveta: [37.68, -3.40], salaita: [37.79, -3.39], ngomano: [38.49, -11.43],
  // the places of the audit, by OpenStreetMap: Neu Langenburg is Tukuyu, Bismarckburg Kasanga
  kribi: [9.91, 2.94], nkongsamba: [9.94, 4.95], bare: [9.96, 5.01], dschang: [10.05, 5.45], dehane: [10.08, 3.49], kousseri: [15.02, 12.08], molundu: [15.22, 2.04], batouri: [14.36, 4.44], lomie: [13.62, 3.16], bertoua: [13.68, 4.58], carnot: [15.87, 4.94], nola: [16.05, 3.52],
  iringa: [35.70, -7.78], neulangenburg: [33.65, -9.26], bismarckburg: [31.14, -8.46], lupembe: [35.24, -9.27], songea: [35.65, -10.68], liwale: [37.92, -9.80], kilimatinde: [34.82, -5.75], saranda: [34.98, -5.71], ruponda: [38.70, -10.25], ruangwa: [38.93, -10.07], tunduru: [37.34, -11.04],
  riodeoro: [-15.93, 23.70], aaiun: [-13.20, 27.15], tantan: [-11.10, 28.44], tournai: [3.39, 50.61], courtrai: [3.27, 50.83],
  tsingtao: [120.35, 36.09], rabaul: [152.17, -4.20], herbertshohe: [152.27, -4.35], bougainville: [155.3, -6.2], ponape: [158.21, 6.90], apia: [-171.77, -13.85], lungkow: [120.33, 37.6],
  london: [-0.13, 51.51], scapa: [-3.0, 58.98], dublin: [-6.26, 53.35], capetown: [18.45, -33.95], yola: [12.48, 9.21], zanzibar: [39.21, -6.16], penang: [100.30, 5.42], cocos: [96.83, -12.16], stanley: [-57.85, -51.7], cairo: [31.24, 30.05], ottawa: [-75.7, 45.42], bombay: [72.85, 19.0], sydney: [151.0, -33.8], walvis: [14.52, -22.96], portmoresby: [147.2, -9.45], abercorn: [31.38, -8.84], nairobi: [36.82, -1.29], colombo: [79.88, 6.92], aden: [45.03, 12.80],
  paris: [2.35, 48.86], calais: [1.86, 50.95], dieppe: [1.08, 49.91], verdun: [5.38, 49.16], reims: [4.03, 49.25], nancy: [6.18, 48.69], belfort: [6.86, 47.64], papeete: [-149.55, -17.56], algiers: [3.05, 36.75], brazzaville: [15.24, -4.26], dahomey: [2.10, 7.80], hanoi: [105.85, 21.03],
  brussels: [4.35, 50.85], ostend: [2.93, 51.21], zeebrugge: [3.20, 51.31], bruges: [3.22, 51.21], ghent: [3.72, 51.05], antwerp: [4.40, 51.22], ypres: [2.88, 50.85], liege: [5.57, 50.63], namur: [4.87, 50.47], eupen: [6.03, 50.63], lukuga: [29.17, -5.93], elisabethville: [27.48, -11.66], luxembourg: [6.13, 49.61], cambrai: [3.23, 50.18], peronne: [2.93, 49.93], guise: [3.63, 49.90], lille: [3.06, 50.63], arras: [2.78, 50.29], noyon: [3.00, 49.58], saintquentin: [3.29, 49.85], amiens: [2.30, 49.89], lafere: [3.37, 49.66], sedan: [4.94, 49.70],
  lisbon: [-9.14, 38.72], beira: [34.85, -19.80], luanda: [13.25, -8.84], goa: [73.95, 15.45], washington: [-77.04, 38.90], honolulu: [-157.85, 21.33], manila: [121.0, 14.6], austin: [-97.74, 30.27], phoenix: [-112.07, 33.45], santafe: [-105.94, 35.69], mexico: [-99.13, 19.43], tokyo: [139.75, 35.7], seoul: [126.98, 37.57], taihoku: [121.5, 25.05], toyohara: [142.73, 46.96],
  petrograd: [30.32, 59.94], warsaw: [21.0, 52.23], riga: [24.11, 56.95], kiev: [30.52, 50.45], helsinki: [24.95, 60.19], kars: [43.1, 40.6], tashkent: [69.25, 41.3], vladivostok: [131.9, 43.15], wilna: [25.28, 54.69], brest: [23.68, 52.09], dvinsk: [26.53, 55.87], rovno: [26.25, 50.62], kovel: [24.71, 51.21],
  vienna: [16.37, 48.21], pola: [13.85, 44.87], trieste: [13.80, 45.65], cattaro: [18.77, 42.42], sarajevo: [18.41, 43.86], lemberg: [24.03, 49.84], trento: [11.12, 46.07], prague: [14.43, 50.08], kronstadt: [25.59, 45.65],
  rome: [12.50, 41.90], brindisi: [17.93, 40.63], venice: [12.33, 45.44], udine: [13.24, 46.06], tripoli: [13.19, 32.87], mogadishu: [45.32, 2.05], kismayu: [42.52, -0.36], valona: [19.49, 40.47], durazzo: [19.45, 41.32],
  baikonur: [63.4, 46.0], copenhagen: [12.55, 55.68], ymuiden: [4.63, 52.46], oslo: [10.75, 59.91], stockholm: [18.03, 59.33], bern: [7.45, 46.95], madrid: [-3.70, 40.42], fernandopoo: [8.78, 3.5], bata: [9.80, 1.86], batavia: [106.85, -6.25], santiago: [-70.65, -33.45], masatierra: [-78.83, -33.64], buenosaires: [-58.45, -34.62], peking: [116.4, 39.9], bangkok: [100.52, 13.75], havana: [-82.37, 23.1], reykjavik: [-21.9, 64.13], schleswig: [9.49, 55.25],
  belgrade: [20.46, 44.80], nish: [21.90, 43.32], skopje: [21.43, 42.00], monastir: [21.33, 41.03], cetinje: [18.92, 42.39], bucharest: [26.1, 44.43], constanza: [28.63, 44.18], jassy: [27.6, 47.16], strumica: [22.64, 41.44], koritsa: [20.78, 40.62], athens: [23.73, 37.98], constantinople: [28.97, 41.05], sofia: [23.32, 42.7],
};
function at(names) { return Object.fromEntries(names.map(n => { if (!P[n]) throw new Error(`no place ${n}`); return [n, P[n]]; })); }
const on = (...ks) => ks.flatMap(k => by[k] ?? []);
const COL = ['togo', 'kamerun', 'swa', 'gea', 'newGuinea', 'tsingtao', 'islands', 'nauru', 'samoa'].map(k => `germany/${k}`);
const RUSCLIP = [...LAND['russia/all'][0].filter(n => n !== 'Baikonur'), 'Turkey'];   // the engine joins Baikonur to Kazakhstan, and refuses a clip that names it

zone('germany-1914', 'germany', 'Germany', ['germany/europe', ...COL].map(k => Z[k]), on('germany/europe', ...COL), ['berlin', 'metz', 'strasbourg', 'posen', 'konigsberg', 'heligoland', 'kiel', 'wilhelmshaven', 'eupen', 'schleswig', 'kamina', 'lome', 'khra', 'garua', 'mora', 'duala', 'ngaundere', 'tepe', 'jaunde', 'windhoek', 'sandfontein', 'otavi', 'luderitz', 'swakopmund', 'tanga', 'dar', 'tabora', 'kigoma', 'mwanza', 'kigali', 'usumbura', 'moshi', 'massassi', 'mafia', 'tsingtao', 'rabaul', 'bougainville', 'ponape', 'apia'], ['nancy', 'belfort', 'warsaw', 'trento', 'yola', 'walvis', 'zanzibar', 'taveta', 'lukuga', 'ngomano', 'portmoresby', 'copenhagen', 'bata', 'lungkow', 'abercorn', 'dahomey']);
zone('britain-1914', 'britain', 'British Empire', [Z['britain/all']], on('britain/all'), ['london', 'scapa', 'dublin', 'capetown', 'yola', 'zanzibar', 'penang', 'cocos', 'stanley', 'cairo', 'ottawa', 'bombay', 'sydney', 'walvis', 'portmoresby', 'abercorn', 'nairobi', 'colombo', 'aden', 'taveta', 'salaita', 'kismayu'], ['kamina', 'tepe', 'tanga', 'rabaul', 'goa', 'mogadishu', 'calais', 'washington', 'ngomano']);
zone('france-1914', 'france', 'France', [Z['france/all']], on('france/all'), ['paris', 'calais', 'dieppe', 'verdun', 'nancy', 'belfort', 'papeete', 'algiers', 'brazzaville', 'dahomey', 'hanoi', 'tantan'], ['riodeoro', 'aaiun', 'metz', 'strasbourg', 'kamina', 'garua', 'tripoli', 'bangkok']);
zone('belgium-1914', 'belgium', 'Belgium', [Z['belgium/all']], on('belgium/all'), ['brussels', 'ostend', 'zeebrugge', 'antwerp', 'liege', 'lukuga', 'elisabethville'], ['eupen', 'kigoma', 'kigali', 'brazzaville', 'luxembourg', 'lille']);
zone('portugal-1914', 'portugal', 'Portugal', [Z['portugal/all']], on('portugal/all'), ['lisbon', 'beira', 'luanda', 'goa', 'ngomano'], ['madrid', 'massassi', 'windhoek', 'bombay']);
zone('usa-1914', 'usa', 'United States', [Z['usa/all']], on('usa/all'), ['washington', 'honolulu', 'manila', 'austin', 'phoenix', 'santafe'], ['mexico', 'ottawa', 'havana', 'apia']);
zone('mexico-1914', 'mexico', 'Mexico', [Z['mexico/all']], on('mexico/all'), ['mexico'], ['austin', 'phoenix', 'santafe']);
zone('japan-1914', 'japan', 'Japan', [Z['japan/all']], on('japan/all'), ['tokyo', 'seoul', 'taihoku', 'toyohara'], ['tsingtao', 'vladivostok', 'peking']);
zone('russia-1914', 'russia', 'Russian Empire', [Z['russia/all']], on('russia/all'), ['petrograd', 'warsaw', 'riga', 'kiev', 'helsinki', 'kars', 'tashkent', 'vladivostok', 'wilna', 'baikonur'], ['konigsberg', 'posen', 'lemberg', 'toyohara', 'peking'], RUSCLIP);   // Kars lies in Turkey today, which the story's land leaves out
zone('austria-hungary-1914', 'austria-hungary', 'Austria-Hungary', [Z['austria-hungary/all']], on('austria-hungary/all'), ['vienna', 'pola', 'trieste', 'cattaro', 'sarajevo', 'lemberg', 'trento', 'prague', 'kronstadt'], ['belgrade', 'cetinje', 'udine', 'venice', 'warsaw']);
zone('italy-1914', 'italy', 'Italy', [Z['italy/all']], on('italy/all'), ['rome', 'brindisi', 'venice', 'udine', 'tripoli', 'mogadishu'], ['trento', 'trieste', 'kismayu', 'valona', 'cairo']);
const VAL = less(offshore(PIECE.valona, bareLandWithout('Albania')), less(C('Albania'), PIECE.valona));
zone('italy-1915', 'italy', 'Italy', [Z['italy/all'], VAL], [...on('italy/all'), VALONA], ['rome', 'brindisi', 'venice', 'udine', 'tripoli', 'valona'], ['trento', 'trieste', 'durazzo']);
zone('neutral-1914', 'neutral', 'Neutral states', [Z['neutral/europe'], Z['neutral/overseas']], on('neutral/europe', 'neutral/overseas'), ['copenhagen', 'ymuiden', 'oslo', 'stockholm', 'bern', 'madrid', 'riodeoro', 'aaiun', 'bata', 'fernandopoo', 'batavia', 'santiago', 'masatierra', 'buenosaires', 'peking', 'lungkow', 'bangkok', 'havana', 'reykjavik'], ['schleswig', 'tsingtao', 'mexico', 'luxembourg', 'stanley']);
const EUR17 = joined(polys(Z['neutral/europe']).filter(p => { const b = T.bbox(p); return !(b[0] < -60 && b[3] < 20); }));   // without the Dutch islands of the West Indies, which are in today's Netherlands
zone('neutral-1917', 'neutral', 'Neutral states', [EUR17], on('neutral/europe'), ['copenhagen', 'ymuiden', 'oslo', 'stockholm', 'bern', 'madrid', 'riodeoro', 'aaiun', 'bata', 'fernandopoo', 'reykjavik'], ['schleswig', 'batavia', 'santiago', 'peking', 'luxembourg']);

const HB = 'Held by the Central Powers', CP = 'central-powers-occupied';
const WEST_EDGE = [FR_DE, EUPEN, ...by['belgium/all'].filter(l => /Belgium and (Germany|Netherlands|Luxembourg)/.test(l.why ?? ''))];
const RU_EDGE = [G_RU, RU_AH], BK_EDGE = [SAVA, CATTARO, CARIB, BOSIL, STRUM, CARP, MON, VJOSA, VALONA];
const heldZone = (id, when, places, bad, lines, ...parts) => zone(id, CP, HB, [...inWest(when), ...parts.flat()], [W[when].line, ...WEST_EDGE, ...lines], places, bad);
heldZone(`${CP}-1914-08`, '1914-08', ['brussels', 'liege', 'namur', 'luxembourg', 'cambrai', 'peronne', 'guise', 'sedan'], ['antwerp', 'ostend', 'ghent', 'lille', 'arras', 'verdun', 'reims', 'metz', 'eupen'], []);
heldZone(`${CP}-1914-09`, '1914-09', ['brussels', 'liege', 'luxembourg', 'sedan', 'guise', 'taveta'], ['antwerp', 'ostend', 'ghent', 'reims', 'verdun', 'salaita', 'nairobi', 'moshi'], [TAV9], taveta(TAV9));
heldZone(`${CP}-1914-11`, '1914-11', ['brussels', 'antwerp', 'ostend', 'zeebrugge', 'bruges', 'lille', 'luxembourg', 'noyon', 'peronne', 'taveta', 'salaita'], ['ypres', 'arras', 'amiens', 'reims', 'verdun', 'calais', 'nairobi', 'moshi'], [TAV11], taveta(TAV11));
heldZone(`${CP}-1916-03`, '1914-11', ['brussels', 'antwerp', 'ostend', 'zeebrugge', 'lille', 'luxembourg', 'noyon', 'peronne'], ['ypres', 'arras', 'reims', 'verdun', 'calais', 'taveta', 'salaita'], []);
const EASTIN = ['warsaw', 'wilna', 'brest', 'kovel', 'belgrade', 'nish', 'skopje', 'cetinje', 'durazzo', 'bucharest', 'constanza'], EASTOUT = ['riga', 'dvinsk', 'rovno', 'monastir', 'valona', 'koritsa', 'jassy', 'strumica', 'sofia', 'athens', 'cattaro', 'lemberg', 'konigsberg'];
heldZone(`${CP}-1916-11`, '1916-11', ['brussels', 'zeebrugge', 'lille', 'saintquentin', 'peronne', ...EASTIN], ['ypres', 'arras', 'verdun', ...EASTOUT], [RUSS, ROMA, ...RU_EDGE, ...BK_EDGE], EAST17);
heldZone(`${CP}-1917-04`, '1917-04', ['brussels', 'zeebrugge', 'lille', 'saintquentin', 'lafere', ...EASTIN], ['ypres', 'arras', 'peronne', 'noyon', 'verdun', ...EASTOUT], [RUSS, ROMA, ...RU_EDGE, ...BK_EDGE], EAST17);
heldZone(`${CP}-1918-04`, '1918-04', ['brussels', 'zeebrugge', 'ostend', 'bruges', 'lille', 'peronne', 'noyon', 'udine', 'belgrade', 'skopje', 'cetinje', 'durazzo'], ['ypres', 'amiens', 'arras', 'venice', 'monastir', 'valona', 'warsaw', 'bucharest', 'trento'], [PIAVE, AUSIT_W, AUSIT_E, ...BK_EDGE], VENETIA, HELD.serbia, HELD.adria);
heldZone(`${CP}-1918-10-02`, '1918-10-02', ['brussels', 'zeebrugge', 'ostend', 'lille', 'luxembourg', 'udine', 'belgrade', 'nish', 'cetinje', 'durazzo'], ['ypres', 'peronne', 'saintquentin', 'venice', 'skopje', 'monastir', 'valona'], [PIAVE, AUSIT_W, AUSIT_E, BALK2, ...BK_EDGE], VENETIA, cut(SERBIA, BALK2_N), cut(ADRIA, BALK2_N));
heldZone(`${CP}-1918-10-21`, '1918-10-21', ['brussels', 'antwerp', 'luxembourg', 'sedan', 'udine', 'belgrade'], ['zeebrugge', 'ostend', 'bruges', 'courtrai', 'tournai', 'lille', 'cambrai', 'venice', 'nish', 'skopje', 'durazzo', 'cetinje'], [PIAVE, AUSIT_W, AUSIT_E, BALK3, ...BK_EDGE], VENETIA, cut(SERBIA, BALK3_N), cut(ADRIA, BALK3_N));

const AO = 'allies-occupied', HA = 'Held by the Allies';
const SMALL = on('germany/togo', 'germany/newGuinea', 'germany/tsingtao');
const won = (stage, parts, lines, inside, outside) => zone(`${AO}-${stage}`, AO, HA, parts, lines, inside, outside);
const EARLY = ['kamina', 'lome', 'apia'], PAC = ['rabaul', 'bougainville', 'ponape', 'tsingtao'], MOST = [...HOME, GER('tsingtao'), GER('newGuinea'), GER('islands'), GER('nauru')];
const OLD = [...EARLY, ...PAC], EAST_AFRICA = on('germany/gea');
won('1914-08', HOME, on('germany/togo'), EARLY, ['garua', 'rabaul', 'tsingtao', 'dahomey']);
won('1914-09', [...HOME, GER('newGuinea'), SW9], [...on('germany/togo', 'germany/newGuinea'), SWA9], [...EARLY, 'rabaul', 'bougainville', 'luderitz'], ['duala', 'tsingtao', 'ponape', 'sandfontein', 'windhoek', 'portmoresby']);
won('1914-11', [...MOST, SW11, KAMC, KRIBI_R, KOUSS_R, KAMX14], [...SMALL, SWA11, KAM11, KRIBI, KOUSS, KAME14, ...on('germany/swa', 'germany/kamerun')], [...OLD, 'luderitz', 'duala', 'buea', 'edea', 'nkongsamba', 'bare', 'kribi', 'kousseri', 'molundu', 'batouri', 'nola', 'carnot'], ['dschang', 'dehane', 'lomie', 'bertoua', 'sandfontein', 'windhoek', 'garua', 'jaunde', 'mafia', 'tanga']);
won('1915-05', [...MOST, swa(SWA5), KAMC, KOUSS_R, KAMX14, MAF], [...SMALL, SWA5, KAM11, KOUSS, KAME14, MAFIA, ...on('germany/swa', 'germany/kamerun')], [...OLD, 'luderitz', 'windhoek', 'sandfontein', 'swakopmund', 'duala', 'nkongsamba', 'bare', 'kousseri', 'molundu', 'batouri', 'nola', 'carnot', 'mafia'], ['dschang', 'dehane', 'lomie', 'bertoua', 'otavi', 'waterberg', 'garua', 'ngaundere', 'jaunde', 'dar', 'walvis']);
won('1915-07', [...MOST, swa(SWA7), KAMC, KAMX15, KAMN, MAF], [...SMALL, SWA7, KAM11, KAME15, KAM7, MORA, MAFIA, ...on('germany/swa', 'germany/kamerun')], [...OLD, 'windhoek', 'waterberg', 'duala', 'nkongsamba', 'bare', 'kousseri', 'molundu', 'lomie', 'batouri', 'garua', 'ngaundere', 'mafia'], ['dschang', 'otavi', 'tsumeb', 'khorab', 'namutoni', 'mora', 'jaunde', 'dar', 'yola']);
won('1915-07-09', [...MOST, GER('swa'), KAMC, KAMX15, KAMN, MAF], [...SMALL, KAM11, KAME15, KAM7, MORA, MAFIA, ...on('germany/swa', 'germany/kamerun')], [...OLD, 'windhoek', 'otavi', 'tsumeb', 'khorab', 'namutoni', 'duala', 'nkongsamba', 'bare', 'kousseri', 'molundu', 'lomie', 'batouri', 'garua', 'ngaundere', 'mafia'], ['dschang', 'mora', 'jaunde', 'dar', 'walvis']);
const WHOLE = [...MOST, GER('swa'), GER('kamerun')], WHOLE_L = [...SMALL, ...on('germany/swa', 'germany/kamerun')], WHOLE_P = [...OLD, 'windhoek', 'tsumeb', 'duala', 'garua', 'jaunde', 'ngaundere'];
won('1916-01', [...MOST, GER('swa'), less(GER('kamerun'), MORA_R), MAF], [...WHOLE_L, MORA, MAFIA], [...WHOLE_P, 'mafia'], ['mora', 'bata', 'dar', 'moshi']);
won('1916-05', [...WHOLE, MAF, ...G5], [...WHOLE_L, MAFIA, NORTH5, KIGALI, ...EAST_AFRICA], [...WHOLE_P, 'mora', 'mafia', 'moshi', 'arusha', 'kondoa', 'kigali'], ['tanga', 'mwanza', 'dodoma', 'tabora', 'usumbura', 'dar', 'taveta']);
won('1916-08', [...WHOLE, MAF, ...G8], [...WHOLE_L, MAFIA, WEST8, EAST8, NORTHEY8, ...EAST_AFRICA], [...WHOLE_P, 'mafia', 'kigali', 'usumbura', 'kigoma', 'ujiji', 'usoke', 'mwanza', 'shinyanga', 'tanga', 'moshi', 'kondoa', 'dodoma', 'morogoro', 'kilimatinde', 'saranda', 'iringa', 'lupembe', 'neulangenburg', 'bismarckburg'], ['tabora', 'itaga', 'dar', 'songea', 'mahenge', 'zanzibar']);
won('1916-09', [...WHOLE, MAF, G9], [...WHOLE_L, MAFIA, SOUTH9, ...EAST_AFRICA], [...WHOLE_P, 'mafia', 'tabora', 'igalulu', 'dodoma', 'morogoro', 'dar', 'kigoma', 'ujiji', 'mwanza', 'tanga', 'iringa', 'lupembe', 'neulangenburg', 'bismarckburg', 'songea'], ['mahenge', 'liwale', 'kilwa', 'lindi', 'mahiwa']);
won('1917-10', [...WHOLE, G17], [...WHOLE_L, CORNER, LIWALE, ...EAST_AFRICA], [...WHOLE_P, 'mafia', 'tabora', 'dar', 'mahenge', 'kilwa', 'lindi', 'ruponda', 'tunduru', 'songea'], ['liwale', 'ruangwa', 'mahiwa', 'massassi', 'ngomano']);
won('1917-11', [...WHOLE, GER('gea')], [...WHOLE_L, ...EAST_AFRICA], [...WHOLE_P, 'mafia', 'tabora', 'dar', 'mahenge', 'lindi', 'mahiwa', 'massassi'], ['ngomano', 'zanzibar', 'bata']);

z.write();
