// The zones of ww1-road-to-war: Europe, the Mediterranean and the Asian and African pages of 020 and 030, from
// the German Empire of 1871 to the borders of July 1914. Run from the repo root:
//   node content/ww1-road-to-war/.plans/zones.mjs
// It writes content/ww1-road-to-war/shared/zones/<id>.geojson and the manifest content/ww1-road-to-war/.plan/ground.yaml.
// ottoman-1911 is an entry of shared/zones.yaml, the outline of ottoman-1881 (the map design's same_as).
//
// How it is drawn. The sources give almost no line: the Treaty of Frankfurt's line round Alsace and Metz (010.5,
// 010.6), the Enos–Midia line (040.29), the Mesta, the Maritsa and the Tutrakan–Balchik line (040.39 to 040.42),
// and the line of the Persian zones of 1907 (020.40). Every other border is a reconstruction (the map design), and
// it is drawn in one of two ways:
// - where the border of these years is a border of today, the country of Natural Earth gives it, so most edges are
//   today's lines, and each zone has at least one est line that says so;
// - where it is not (Galicia, Transylvania, Bosnia's Sanjak, Eastern Rumelia, the Balkan lines of 1878, 1881 and 1913),
//   an est line in few points says from what it is inferred.
// A state's land is made once and the stages are made from it, so two zones that meet share one edge: a neighbour's
// zone is taken away from the larger shape, never drawn again. The Ottoman lands in Europe are a box round the
// Balkans less every neighbour, so no Ottoman edge is drawn twice.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('ww1-road-to-war');
// A scratch run, never written: it only takes the course of a fetched feature, for an est line that follows it where
// no claim names that feature as a border (the Maritsa of 1913, the districts of Peć and Đakovica).
const scratch = draw('ww1-road-to-war', { out: '/dev/null/never-written', manifest: '/dev/null/never-written' });
const T = z.turf;
const end = l => l.points.at(-1);
const C = n => z.country(n);
const U = (...s) => z.union(...s);
const only = (f, ...names) => ({ ...f, list: f.list.filter(x => names.includes(x.properties.name)) });

// An est line along today's border or coast of a country, inside a box: the longest run of the outline's points in
// the box, simplified. It states that a line of these years is today's line, which no claim gives.
function trace(name, box, why) {
  const g = C(name).geometry, rings = g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map(p => p[0]);
  const inBox = p => p[0] >= box[0] && p[0] <= box[2] && p[1] >= box[1] && p[1] <= box[3];
  let best = [];
  for (const ring of rings) {
    const r = ring.slice(0, -1), n = r.length, first = r.findIndex(p => !inBox(p));
    if (first < 0) { if (r.length + 1 > best.length) best = [...r, r[0]]; continue; }
    let run = [];
    for (let i = 1; i <= n; i++) {
      const p = r[(first + i) % n];
      if (inBox(p)) run.push(p); else { if (run.length > best.length) best = run; run = []; }
    }
    if (run.length > best.length) best = run;
  }
  if (best.length < 2) throw new Error(`trace: no border of ${name} inside ${box}`);
  const pts = T.simplify(T.lineString(best), { tolerance: 0.003, highQuality: true }).geometry.coordinates.map(p => [Math.round(p[0] * 1e4) / 1e4, Math.round(p[1] * 1e4) / 1e4]);
  return z.est(why, pts);
}
// A shape with a line bound to it: the shape joined to a part of itself, the fan from the line to a point inside it.
// The outline is unchanged, and the line counts where it lies on the edge.
function edge(shape, line, inner) {
  const R = z.region(line, z.est('a helper that closes the line just drawn through a point inside its land, so the line is bound to its zone: it is no border', [end(line), inner, line.points[0]]));
  return z.union(shape, z.inter(shape, R));
}
const isle = (...pts) => z.grow(U(...pts.map(p => z.landAt(p))), 1);   // islands, grown a little to take the country's coast

// ===============================================================================================================
// The west: Alsace-Lorraine, France, Belgium, the Netherlands, Luxembourg
// Alsace-Lorraine: Bas-Rhin and Haut-Rhin, which leave Belfort out, and the Moselle of today, the Lorraine that went
// to Germany with Metz. The departments of today are the land of the treaty (010.5, 010.6).
const AL = U(z.area('010.5', z.feature('bas-rhin')), z.area('010.5', z.feature('haute-rhin')), z.area('010.6', only(z.feature('moselle'), 'Moselle')));
const FRANCE_EU = z.diff(z.inter(C('France'), z.mask([[-6, 41], [10, 41], [10, 51.5], [-6, 51.5]])), AL);

// Algeria in 1871: the coastal provinces and the high plateaus to the edge of the Sahara (the map design)
const ALG_S = z.est('the south edge of French Algeria in 1871, at the edge of the Sahara with Laghouat and Biskra inside: the map design keeps Algeria to its coastal provinces, and no claim gives a line', [[-2.0, 32.6], [1.0, 33.0], [3.0, 33.2], [5.5, 33.6], [7.0, 33.4], [8.5, 33.4]]);
const ALGERIA_1871 = z.inter(C('Algeria'), z.region(ALG_S, z.est('closes the north of Algeria through Tunisia, the sea and Morocco: the borders of today cut it', [end(ALG_S), [8.6, 37.6], [-2.2, 36.2], [-2.5, 35.0], [-2.0, 32.6]])));
const ALGERIA = C('Algeria'), TUNISIA = C('Tunisia');

// Neukamerun, the land France ceded to Kamerun on 4 November 1911 (030.41, 030.42): two tongues down to the Congo
// and the Ubangi and the Sangha basin between them. The sources give its outlets and its area, not its line.
const NEUKAM_E = z.est('Neukamerun of 4 November 1911: France ceded part of the French Congo with outlets on the Congo and the Ubangi (030.41), some 275,000 km2 (030.42); its edge drawn round the Sangha basin from the Gabon strip to the two outlets and up the Lobaye, since no source gives the line', [[11.33, 2.17], [11.33, 1.1], [13.0, 1.2], [14.3, 1.5], [15.9, 0.2], [16.6, -1.0], [17.1, -1.0], [17.0, 0.5], [17.7, 2.0], [18.6, 3.5], [18.4, 4.3], [17.6, 4.6], [16.6, 6.0], [16.0, 7.5], [15.5, 7.6]]);
const NEUKAM = z.inter(U(C('Gabon'), C('Congo'), C('Central African Rep.')), z.region(NEUKAM_E, z.est('closes Neukamerun through the old Kamerun, whose border with the French Congo is today\'s', [end(NEUKAM_E), [14.5, 3.0], [11.33, 2.17]])));
const KAMERUN = C('Cameroon');
const FR_CONGO = U(C('Gabon'), C('Congo'), C('Central African Rep.'));

// Morocco: the sultanate to the Draa, as later maps draw it (no claim gives a line); the Spanish zone of 1912 left out
const DRAA = z.est('the sultanate\'s south edge on the 27.7th parallel, as later maps draw it: no claim gives Morocco a line, and the map design draws its borders with Algeria and the Sahara as later maps do', [[-13.3, 27.67], [-8.67, 27.67]]);
const MOROCCO = z.inter(C('Morocco'), z.region(DRAA, z.est('closes the sultanate through Algeria and the Atlantic: the borders of today cut it', [end(DRAA), [-0.5, 29.0], [-0.5, 36.5], [-6.0, 36.5], [-14.0, 28.5], [-13.3, 27.67]])));
const SPAIN_ZONE_E = z.est('the edge of the Spanish zone of 1912 in the north, from south of Larache to the mouth of the Moulouya, left out of the French protectorate (the map design; 030.37 has Spain land at Larache in 1911); no claim gives it a line', [[-6.40, 34.95], [-5.60, 34.90], [-4.80, 34.95], [-4.00, 34.85], [-3.20, 34.85], [-2.50, 35.00], [-2.20, 35.12]]);
const SPAIN_ZONE = z.region(SPAIN_ZONE_E, z.est('closes the Spanish zone through the Mediterranean and the Atlantic', [end(SPAIN_ZONE_E), [-2.2, 36.2], [-6.5, 36.2], [-6.40, 34.95]]));
const MOROCCO_FR = z.diff(MOROCCO, SPAIN_ZONE);

// Belgium of 1839, with Eupen and Malmedy German until 1920
const EM_E = z.est('the edge of Eupen and Malmedy, German until 1920 (the map design): Eupen, Malmedy and Sankt Vith inside, Verviers and Spa outside; no claim gives it', [[5.93, 50.76], [5.98, 50.60], [5.95, 50.47], [5.98, 50.33], [6.03, 50.20], [6.03, 50.13]]);
const EUPEN_REG = z.region(EM_E, z.est('closes Eupen and Malmedy through Germany, whose border of today with Belgium cuts it', [end(EM_E), [6.45, 50.15], [6.45, 50.80], [5.93, 50.76]]));
const EUPEN = z.inter(C('Belgium'), EUPEN_REG);
const BELGIUM = z.diff(C('Belgium'), EUPEN_REG);
const NL_E = trace('Netherlands', [5.6, 50.7, 7.3, 53.4], 'the kingdom\'s border with Germany, the same as today\'s (the map design); no claim gives it');
const NETHERLANDS = edge(z.inter(C('Netherlands'), z.mask([[2.5, 50.5], [7.5, 50.5], [7.5, 54], [2.5, 54]])), NL_E, [5.5, 52.3]);
const LUX_E = trace('Luxembourg', [5.6, 49.4, 6.0, 50.25], 'the grand duchy\'s border of 1839, the same as today\'s (the map design); no claim gives it');
const LUXEMBOURG = edge(C('Luxembourg'), LUX_E, [6.1, 49.7]);

// North Schleswig, German from 1864 to 1920: the Kongeå line, Ribe, Kolding and Ærø Danish, Als and Rømø German
const KONGEA = z.est('the Danish border of 1864 south round Ribe and along the Kongeå to the coast south of Kolding, Ribe and Kolding Danish, Haderslev and Als German; the map design draws Denmark\'s south as German, and no claim gives the line', [[8.62, 55.27], [8.80, 55.28], [8.88, 55.36], [9.00, 55.42], [9.30, 55.45], [9.52, 55.47], [9.75, 55.45]]);
const NSCHL_REG = z.region(KONGEA, z.est('closes North Schleswig through the Little Belt, between Als and Ærø, through Germany and the North Sea south of Mandø', [end(KONGEA), [10.10, 55.20], [10.13, 54.75], [9.5, 54.6], [8.0, 54.7], [8.0, 55.20], [8.30, 55.20], [8.62, 55.27]]));
const NSCHL = z.inter(C('Denmark'), NSCHL_REG);
const OTHER = U(C('Spain'), C('Portugal'), C('Andorra'), C('Switzerland'), C('Liechtenstein'), z.diff(C('Denmark'), NSCHL_REG), C('Sweden'), C('Norway'));

// ===============================================================================================================
// Britain, Egypt
const GIB_E = trace('Gibraltar', [-5.37, 36.135, -5.33, 36.15], 'Gibraltar, British since 1713, by its outline of today: no claim speaks of it (the map design)');
const BRITAIN_1871 = U(z.inter(C('United Kingdom'), z.mask([[-11, 49], [2.5, 49], [2.5, 61.5], [-11, 61.5]])), C('Ireland'), C('Isle of Man'), C('Jersey'), C('Guernsey'), edge(C('Gibraltar'), GIB_E, [-5.35, 36.12]), C('Malta'));
const CYPRUS = U(C('Cyprus'), C('N. Cyprus'), C('Cyprus U.N. Buffer Zone'), C('Akrotiri'), C('Dhekelia'));
const BRITAIN_1878 = U(BRITAIN_1871, CYPRUS);
const DURAND = trace('Pakistan', [60.8, 29.3, 71.7, 36.0], 'India\'s frontiers with Persia and Afghanistan, which the agreement of 1907 settles by the states beyond (020.40, 020.41): drawn as today\'s borders of Pakistan, a reconstruction');
const INDIA = U(C('India'), C('Siachen Glacier'), edge(C('Pakistan'), DURAND, [70.0, 30.0]), C('Bangladesh'), C('Myanmar'), C('Sri Lanka'));
const BRITAIN_INDIA = U(BRITAIN_1878, INDIA);
const NILE_FRONTIER = z.est('Egypt\'s frontier with the Sudan at Wadi Halfa, drawn on the 22nd parallel as later maps draw it: no claim gives a line (020.21 gives Britain\'s hold on Egypt)', [[24.9, 22.0], [37.0, 22.0]]);
const EGYPT = z.inter(C('Egypt'), z.region(NILE_FRONTIER, z.est('closes Egypt through the Red Sea, Palestine, the Mediterranean and Libya: the borders of today cut it', [end(NILE_FRONTIER), [37.0, 30.0], [34.9, 32.0], [24.5, 32.5], [24.9, 22.0]])));

// ===============================================================================================================
// Italy and the Austrian lands of Italy: Trentino and South Tyrol, Ampezzo, the Tarvisio valley, Görz and Trieste
const AUSIT_W = z.est('the Austro-Italian border of 1866 round the south of Trentino, Riva and Rovereto Austrian, Lake Idro, Limone and Primolano Italian, and round Ampezzo, Cortina Austrian: the map design draws the kingdom\'s border as a reconstruction, and no claim gives it', [[10.45, 46.53], [10.58, 46.26], [10.50, 46.05], [10.52, 45.85], [10.70, 45.80], [10.85, 45.78], [10.95, 45.70], [11.15, 45.80], [11.45, 45.95], [11.70, 46.00], [11.85, 46.15], [11.88, 46.40], [12.05, 46.47], [12.20, 46.45], [12.35, 46.55], [12.45, 46.68]]);
const AUSIT_J = z.est('runs north into Austria and back to Pontebba, so the Italian land under the Carnic Alps stays out: it is no border', [end(AUSIT_W), [12.9, 46.95], [13.25, 46.75], [13.30, 46.52]]);
const AUSIT_E = z.est('the Austro-Italian border of 1866 from Pontebba to the sea west of Grado, Tarvisio, Cormons, Cervignano and Grado Austrian, Cividale and Palmanova Italian; no claim gives it', [end(AUSIT_J), [13.45, 46.36], [13.55, 46.20], [13.55, 46.05], [13.47, 45.97], [13.40, 45.90], [13.35, 45.82], [13.22, 45.70]]);
const AUSIT_REG = z.region(AUSIT_W, AUSIT_J, AUSIT_E, z.est('closes the Austrian side through the Adriatic, Austria and Switzerland', [end(AUSIT_E), [13.6, 45.45], [15.0, 45.4], [15.0, 48.0], [10.0, 48.0], [10.0, 46.7], [10.45, 46.53]]));
const AUSIT = z.inter(C('Italy'), AUSIT_REG);
const ITALY_1871 = z.diff(C('Italy'), AUSIT_REG);

// The Italian enclaves of 1911 in Libya and the Dodecanese of 1912
const DODEC = z.inter(C('Greece'), isle([28.0, 36.2], [27.1, 36.85], [27.15, 35.6], [26.92, 35.4], [26.98, 36.97], [26.85, 37.15], [26.55, 37.32], [26.30, 36.58], [27.84, 36.6], [27.38, 36.43], [27.17, 36.59]));
const ENCLAVES = U(
  z.town('Tripoli, taken in October 1911 (030.49) and held by the Italians, shut in on the coast (030.51): no source gives the enclave\'s extent', [13.18, 32.89], 15),
  z.town('Homs, taken in October 1911 (030.49), an enclave on the coast (030.51): no source gives its extent', [14.26, 32.65], 10),
  z.town('Benghazi, taken in October 1911 (030.49), an enclave on the coast (030.51): no source gives its extent', [20.07, 32.12], 12),
  z.town('Derna, taken in October 1911 (030.49), an enclave on the coast (030.51): no source gives its extent', [22.64, 32.77], 10),
  z.town('Tobruk, taken in October 1911 (030.49), an enclave on the coast (030.51): no source gives its extent', [23.96, 32.08], 10));
const LIBYA_E = trace('Libya', [24.5, 19.5, 25.3, 32.0], 'Libya\'s border with Egypt as later maps draw it: Italy held no more than the coast in fact, and no claim gives a line (030.54)');
const LIBYA = edge(C('Libya'), LIBYA_E, [20.0, 27.0]);

// ===============================================================================================================
// Germany in the east, Russia, Galicia and the Carpathians: the lines of the three empires of 1815 to 1914
const G_RU = z.est('the border of Prussia with Russia, 1815 to 1914: Memel, Tilsit, Lyck, Soldau, Thorn and Ostrowo Prussian, Tauroggen, Suwałki, Mława, Kalisz and Częstochowa Russian, down the Drwęca and the Prosna to the corner of the three empires at Myslowitz; the map design draws the German border as a reconstruction, and no claim gives it', [[21.07, 55.87], [21.30, 55.82], [21.60, 55.65], [21.90, 55.45], [22.15, 55.25], [22.45, 55.12], [22.84, 55.06], [22.86, 54.78], [22.80, 54.55], [22.79, 54.36], [22.62, 54.22], [22.65, 54.05], [22.62, 53.88], [22.48, 53.72], [22.15, 53.55], [21.90, 53.43], [21.50, 53.33], [21.00, 53.25], [20.65, 53.22], [20.38, 53.18], [20.15, 53.15], [19.95, 53.15], [19.65, 53.18], [19.40, 53.22], [19.20, 53.15], [19.05, 53.10], [18.90, 52.98], [18.82, 52.90], [18.65, 52.80], [18.45, 52.72], [18.33, 52.62], [18.20, 52.48], [18.00, 52.38], [17.83, 52.30], [17.70, 52.18], [17.85, 51.98], [18.02, 51.76], [18.13, 51.55], [18.17, 51.30], [18.38, 51.10], [18.55, 50.98], [18.80, 50.78], [19.02, 50.55], [19.05, 50.40], [19.10, 50.30], [19.17, 50.24]]);
const AH_PRUSSIA = z.est('the border of Prussian with Austrian Silesia, down the Przemsza and the Vistula and across to the Oder at Oderberg, Pless Prussian, Auschwitz and Bielitz Austrian; no claim gives it', [end(G_RU), [19.20, 50.05], [19.00, 49.97], [18.78, 49.93], [18.55, 49.93], [18.33, 49.92]]);
const RU_AH = z.est('the border of Russia with Galicia and Bukovina, 1846 to 1914: north of Cracow, down the Vistula to the San, along the Tanew to the Bug by Sokal, past Brody to the Zbruch, and down it to the Dniester and across to the Prut, Sandomierz, Tomaszów, Radziwiłłów and Chotin Russian, Cracow, Sokal, Brody and Czernowitz Austrian; the map design draws the empires\' borders as a reconstruction, and no claim gives it', [end(G_RU), [19.45, 50.26], [19.80, 50.20], [20.10, 50.14], [20.38, 50.13], [20.70, 50.22], [20.95, 50.32], [21.30, 50.42], [21.55, 50.52], [21.80, 50.68], [21.92, 50.60], [22.10, 50.55], [22.40, 50.48], [22.75, 50.42], [23.10, 50.38], [23.45, 50.38], [23.80, 50.40], [24.10, 50.42], [24.25, 50.55], [24.50, 50.35], [24.85, 50.25], [25.18, 50.13], [25.45, 49.95], [25.75, 49.82], [26.00, 49.70], [26.12, 49.53], [26.08, 49.25], [26.15, 48.95], [26.27, 48.56], [26.32, 48.40], [26.27, 48.24]]);
const CARP = z.est('the border of Bukovina and Transylvania with Moldavia and Wallachia, on the crest of the Carpathians to the Danube at Orsova: Suceava, Câmpulung, Borsec, Brețcu, Brașov, Petroșani and Orsova Austro-Hungarian, Herța, Fălticeni, Bicaz, Sinaia and Târgu Jiu Romanian; no claim gives it', [end(RU_AH), [26.15, 48.12], [26.12, 47.95], [26.22, 47.75], [26.28, 47.66], [26.10, 47.50], [25.85, 47.40], [25.55, 47.30], [25.32, 47.15], [25.60, 46.95], [25.95, 46.75], [26.05, 46.55], [26.25, 46.38], [26.42, 46.20], [26.45, 46.00], [26.30, 45.78], [26.15, 45.58], [25.85, 45.45], [25.58, 45.49], [25.30, 45.42], [24.90, 45.40], [24.55, 45.40], [24.27, 45.48], [23.90, 45.38], [23.50, 45.33], [23.27, 45.36], [22.95, 45.25], [22.70, 45.10], [22.55, 44.92], [22.47, 44.68]]);
const GREG = z.region(G_RU, AH_PRUSSIA, z.est('closes the Prussian side through Moravia, Saxony and the Baltic: the borders of today cut it', [end(AH_PRUSSIA), [18.0, 49.5], [15.5, 50.0], [14.0, 50.6], [14.0, 55.5], [20.5, 56.2], [21.07, 55.87]]));
const AHREG = z.region(z.back(AH_PRUSSIA), RU_AH, CARP, z.est('closes the Austro-Hungarian side through Serbia, Hungary and Moravia: the borders of today cut it', [end(CARP), [22.3, 44.3], [20.5, 44.3], [17.0, 47.0], [18.0, 49.5], [18.33, 49.92]]));

// The Russian lands of 1878: southern Bessarabia (010.18), and Kars, Ardahan and Batum between the Black and the
// Caspian Seas (010.18), with the Surmali district round Iğdır, Russian since 1828
const SBESS_E = z.est('the edge of southern Bessarabia, Moldavian from 1856 and Russian again in 1878 (010.18): from the Prut by Cahul to the sea below Akkerman, Bolgrad and Ismail inside; no source gives the line', [[28.17, 46.47], [28.45, 46.25], [28.65, 46.05], [28.85, 45.95], [29.15, 45.92], [29.45, 45.85], [29.75, 45.75]]);
const SBESS = z.inter(U(C('Moldova'), C('Ukraine')), z.region(SBESS_E, z.est('closes southern Bessarabia through the Black Sea and the Danube delta: the borders of today cut it', [end(SBESS_E), [30.0, 45.2], [28.2, 45.2], [28.0, 45.6], [28.17, 46.47]])));
const CAUC_W = z.est('the Russo-Ottoman border of 1878, round the Batum, Artvin, Ardahan and Kars districts that Russia gained (010.18), Hopa and Erzurum Ottoman, Olti, Sarıkamış and Kağızman Russian; no source gives the line', [[41.55, 41.52], [41.45, 41.30], [41.55, 41.05], [41.75, 40.85], [42.0, 40.70], [41.95, 40.45], [42.35, 40.30], [42.80, 40.10], [43.20, 39.98], [43.45, 39.95]]);
const IGD = z.est('the border of the Surmali district round Iğdır, Russian since 1828, with the Ottoman Bayazit to Mount Ararat and Persia; no claim gives it', [end(CAUC_W), [43.70, 39.80], [44.05, 39.70], [44.30, 39.72], [44.55, 39.68], [44.80, 39.64]]);
const CAUC_REG = z.region(CAUC_W, IGD, z.est('closes the Russian side through Persia, Armenia, Georgia and the Black Sea: the borders of today cut it', [end(IGD), [45.5, 41.0], [43.0, 42.0], [41.4, 41.7], [41.55, 41.52]]));
const IGD_REG = z.region(z.est('runs from the Aras down to the corner of Kars and Bayazit: the Surmali district\'s edge before 1878, a reconstruction', [[43.38, 40.12], [43.45, 39.95]]), IGD, z.est('closes the Surmali district through Persia and Armenia', [end(IGD), [45.0, 39.8], [44.5, 40.5], [43.38, 40.5], [43.38, 40.12]]));
const AJ_E = z.est('the edge of Ajaria round Batum, Ottoman until 1878 (010.18 gives the land between the seas to Russia), at the Choloki and over the Goderdzi pass; no source gives the line', [[41.75, 41.90], [42.05, 41.82], [42.35, 41.75], [42.55, 41.60], [42.58, 41.52]]);
const AJ_REG = z.region(AJ_E, z.est('closes Ajaria through Turkey and the Black Sea', [end(AJ_E), [42.5, 41.2], [41.4, 41.3], [41.4, 41.95], [41.75, 41.90]]));

// The Kurils, Japan's from 1875, and Tuva, Chinese until 1914, which the Russia of today holds
const KURILS = z.inter(C('Russia'), z.region(z.est('round the Kuril islands, Japan\'s from the exchange of 1875, to the strait under Kamchatka: no claim gives them', [[145.2, 43.4], [146.0, 43.2], [149.5, 44.8], [153.0, 47.0], [156.0, 49.5], [156.9, 50.75], [155.8, 50.75], [155.0, 50.2], [152.0, 48.0], [148.5, 46.0], [145.0, 44.8], [145.2, 43.4]])));
const TUVA_E = z.est('the Sayan crest round Tuva, the Uriankhai land of the Qing empire until 1914: the map design draws China\'s border as later maps do, and Tuva was Chinese in 1902 and 1907', [[88.75, 50.0], [88.9, 51.0], [90.0, 51.7], [91.5, 52.1], [93.0, 52.4], [95.0, 52.8], [96.5, 53.4], [98.0, 53.6], [99.0, 53.0], [99.3, 52.2], [98.9, 51.6]]);
const TUVA_REG = z.region(TUVA_E, z.est('closes Tuva through Mongolia', [end(TUVA_E), [98.9, 49.5], [88.75, 49.5], [88.75, 50.0]]));
const TUVA = z.inter(C('Russia'), TUVA_REG);
const SAKH_E = z.est('the 50th parallel across Sakhalin: Portsmouth ceded the island\'s southern half to Japan (020.26), and the parallel is a reconstruction', [[141.5, 50.0], [144.5, 50.0]]);
const SSAKH = z.inter(C('Russia'), z.region(SAKH_E, z.est('closes southern Sakhalin through the sea', [end(SAKH_E), [144.5, 45.5], [141.5, 45.5], [141.5, 50.0]])));
const KWANTUNG = z.inter(C('China'), z.region(z.est('the leased Kwantung peninsula with Port Arthur and Dalny (020.23 gives the port alone): its line across the Liaodong peninsula north of Pulandian, a reconstruction', [[121.0, 39.45], [122.4, 39.55]]), z.est('closes the Kwantung lease through the Yellow Sea and the Bohai', [[122.4, 39.55], [122.5, 38.6], [121.0, 38.6], [121.0, 39.45]])));

const RUSSIA_CORE = U(
  z.diff(z.inter(C('Russia'), z.mask([[19, 40], [180, 40], [180, 82], [19, 82]])), GREG, KURILS, TUVA),
  C('Finland'), C('Åland'), C('Estonia'), C('Latvia'), z.diff(C('Lithuania'), GREG), C('Belarus'),
  z.diff(C('Ukraine'), AHREG), C('Moldova'), z.diff(C('Poland'), GREG, AHREG),
  C('Armenia'), C('Azerbaijan'), C('Kazakhstan'), C('Baikonur'), C('Kyrgyzstan'), C('Uzbekistan'), C('Tajikistan'));
const RUSSIA_1871 = z.diff(U(RUSSIA_CORE, z.diff(C('Georgia'), AJ_REG), z.inter(C('Turkey'), IGD_REG)), SBESS);
const RU_TR = z.inter(C('Turkey'), CAUC_REG);
const RUSSIA_1878 = U(RUSSIA_CORE, C('Georgia'), RU_TR, C('Turkmenistan'));
const RUSSIA_1902 = U(RUSSIA_1878, KWANTUNG);
const RUSSIA_1905 = z.diff(RUSSIA_1878, SSAKH);

// Germany
const GER_EAST = z.inter(U(C('Poland'), C('Lithuania'), C('Russia')), GREG);
const GERMANY_1871 = z.diff(U(C('Germany'), GER_EAST, NSCHL, EUPEN), AL);
const GERMANY_1911 = U(GERMANY_1871, KAMERUN, NEUKAM);

// ===============================================================================================================
// The Balkans
// Vojvodina, Hungarian to 1918: Serbia of 1878 ends on the Sava and the Danube
const SAVA_DANUBE = z.est('the Sava and the Danube from the mouth of the Drina to Bazias, Serbia\'s border with Hungary: Šabac, Belgrade and Smederevo Serbian, Zemun and Pančevo Hungarian; no claim gives it', [[19.33, 44.92], [19.55, 44.92], [19.72, 44.77], [19.95, 44.70], [20.22, 44.67], [20.38, 44.78], [20.47, 44.83], [20.62, 44.85], [20.80, 44.80], [20.95, 44.68], [21.15, 44.75], [21.38, 44.81]]);
const VOJREG = z.region(SAVA_DANUBE, z.est('closes the Hungarian side through Romania, Hungary and Croatia', [end(SAVA_DANUBE), [21.6, 45.3], [21.0, 46.3], [19.0, 46.3], [18.9, 45.0], [19.33, 44.92]]));
const VOJ = z.inter(C('Serbia'), VOJREG);

// Serbia's south border of 1878 with the Sanjak and Kosovo, and the Bulgarian Western Outlands of Tsaribrod and Bosilegrad
const SERB_SOUTH = z.est('Serbia\'s border of 1878 with the Sanjak of Novi Pazar and the vilayet of Kosovo, which stayed Ottoman (010.17, 010.18): Ivanjica, Raška, Kuršumlija and Vranje Serbian, Nova Varoš, Sjenica, Novi Pazar, Podujevo, Preševo and Kriva Palanka Ottoman; no source read gives the line', [[19.50, 43.80], [19.75, 43.62], [20.05, 43.52], [20.30, 43.42], [20.48, 43.30], [20.75, 43.20], [21.10, 43.08], [21.40, 42.92], [21.60, 42.72], [21.78, 42.48], [22.05, 42.33], [22.36, 42.32]]);
const SERB_REG = z.region(SAVA_DANUBE, z.est('closes Serbia through Romania and Bulgaria: the borders of today cut it', [end(SAVA_DANUBE), [22.7, 44.6], [23.2, 43.5], [22.8, 42.4], [22.36, 42.32]]), z.back(SERB_SOUTH), z.est('closes Serbia through Bosnia to the mouth of the Drina', [[19.50, 43.80], [18.9, 44.3], [19.33, 44.92]]));
const CARIB_E = z.est('the Serbo-Bulgarian border of 1878 west of Tsaribrod, which was Bulgarian until 1919; no claim gives it', [[22.75, 43.20], [22.62, 43.12], [22.55, 43.02], [22.62, 42.92], [22.80, 42.88]]);
const BOSIL_E = z.est('the Serbo-Bulgarian border of 1878 west of Bosilegrad, which was Bulgarian until 1919; no claim gives it', [[22.55, 42.62], [22.40, 42.55], [22.35, 42.42], [22.40, 42.32]]);
const OUTL_REG = U(z.region(CARIB_E, z.est('closes Tsaribrod through Bulgaria', [end(CARIB_E), [23.1, 43.0], [22.95, 43.25], [22.75, 43.20]])),
  z.region(BOSIL_E, z.est('closes Bosilegrad through Bulgaria', [end(BOSIL_E), [22.8, 42.3], [22.8, 42.65], [22.55, 42.62]])));
const OUTL = z.inter(C('Serbia'), OUTL_REG);
const SERBIA_1878 = z.diff(z.inter(C('Serbia'), SERB_REG), OUTL_REG);

// Montenegro: the Austrian coast of Dalmatia from Kotor to Spizza, and the border of 1878 with the Sanjak
const AUS_COAST_E = z.est('the border of Austrian Dalmatia with Montenegro, the Bocche di Cattaro, Budva and Spizza Austrian, Cetinje, Njeguši and Antivari Montenegrin: the map design draws Austria-Hungary as a reconstruction, and no claim gives it', [[18.50, 42.57], [18.62, 42.55], [18.72, 42.52], [18.80, 42.45], [18.85, 42.35], [18.92, 42.30], [19.00, 42.22], [19.05, 42.12], [19.0, 42.05]]);
const AUS_COAST_REG = z.region(AUS_COAST_E, z.est('closes the Austrian coast through the Adriatic', [end(AUS_COAST_E), [18.4, 42.2], [18.3, 42.6], [18.50, 42.57]]));
const AUS_COAST = z.inter(C('Montenegro'), AUS_COAST_REG);
const MNE_EAST = z.est('Montenegro\'s border of 1878 with the Sanjak and Kosovo, down the Tara and past Andrijevica, Žabljak, Kolašin and Andrijevica Montenegrin, Pljevlja, Bijelo Polje, Berane, Plav and Gusinje Ottoman (010.17 makes Montenegro a state; no source read gives the line)', [[18.84, 43.35], [19.05, 43.27], [19.35, 43.15], [19.58, 42.96], [19.70, 42.82], [19.80, 42.78], [19.78, 42.65], [19.70, 42.50]]);
const MNE_REG = z.region(MNE_EAST, z.est('closes Montenegro through Albania, the Adriatic and Herzegovina', [end(MNE_EAST), [19.4, 42.0], [19.0, 41.8], [18.3, 42.3], [18.4, 43.5], [18.84, 43.5], [18.84, 43.35]]));
const MONTENEGRO_1878 = z.diff(z.inter(C('Montenegro'), MNE_REG), AUS_COAST_REG);
// Montenegro's share of the Metohija in 1913: Ipek and Djakova (040.28), and Istok and Dečani between them
const MNE_KOS_E = z.est('the Serbo-Montenegrin line of 1913 in the Metohija: Ipek and Djakova went to the Serb states (040.28), Istok and Dečani with them, Klina, Orahovac and Prizren Serbian; drawn along the east edge of the four districts of today, since no source gives it', [[20.40, 42.84], [20.49, 42.89], [20.59, 42.87], [20.65, 42.79], [20.62, 42.70], [20.47, 42.65], [20.53, 42.50], [20.51, 42.38], [20.60, 42.32], [20.47, 42.24], [20.40, 42.24]]);
const MNE_KOS_REG = z.region(MNE_KOS_E, z.est('closes the Montenegrin Metohija through Albania and Montenegro', [end(MNE_KOS_E), [19.9, 42.3], [19.9, 42.95], [20.40, 42.95], [20.40, 42.84]]));
// Peć and Đakovica of today: 040.28 leaves Ipek and Djakova out of Albania, and no source read says which Serb state took them
const PEC_DJAK_WHY = 'the districts of Peć and Đakovica of today, Montenegrin in 1913: 040.28 leaves Ipek and Djakova out of Albania, and no source read says that Montenegro took them';
const PEC_DJAK_SCR = scratch.area('040.28', only(scratch.feature('akovica'), 'Peć', 'Đakovica'));
const PEC_DJAK_G = PEC_DJAK_SCR.geometry, PEC_DJAK_RINGS = PEC_DJAK_G.type === 'Polygon' ? [PEC_DJAK_G.coordinates[0]] : PEC_DJAK_G.coordinates.map(p => p[0]);
const PEC_DJAK = U(...PEC_DJAK_RINGS.map(r => z.region(z.est(PEC_DJAK_WHY, r))));
const MNE_KOS = U(z.inter(C('Kosovo'), MNE_KOS_REG), PEC_DJAK);

// Romania: the Carpathian line, and southern Dobruja of 1913 (040.40)
const ROMANIA_1878 = z.diff(C('Romania'), AHREG);
const TB = z.src('040.40', [[26.55, 44.07], [28.12, 43.37]]);   // from the Danube just above Tutrakan to the sea south of Balchik, drawn straight
const SDOB = z.inter(C('Bulgaria'), z.region(TB, z.est('closes southern Dobruja through the Black Sea and Romania', [end(TB), [29.0, 43.6], [28.6, 44.4], [26.55, 44.3], [26.55, 44.07]])));
const ROMANIA_1913 = U(ROMANIA_1878, SDOB);

// Bulgaria and Eastern Rumelia (010.16): the principality north of the Balkan range, the province between it and the Rhodope
const MACLINE = z.est('the principality\'s border of 1878 with Ottoman Macedonia, Kyustendil, Dupnitsa and the Rila monastery Bulgarian, Kriva Palanka and Gorna Dzhumaya Ottoman (010.16 hands Macedonia back; no source gives the line)', [[22.36, 42.32], [22.60, 42.17], [22.90, 42.15], [23.10, 42.12], [23.40, 42.08], [23.65, 42.15]]);
const BALKAN_CREST = z.est('the border of the principality and Eastern Rumelia (010.16), from Rila to the crest of the Balkan range and along it to Cape Emine, Sofia, Pirdop and Tarnovo Bulgarian, Pazardzhik, Karlovo, Kazanlak, Sliven and Aytos Rumelian; no source gives the line', [end(MACLINE), [23.75, 42.30], [23.95, 42.45], [24.15, 42.62], [24.60, 42.72], [25.00, 42.75], [25.35, 42.75], [25.80, 42.78], [26.20, 42.85], [26.60, 42.85], [27.00, 42.85], [27.40, 42.88], [27.60, 42.82], [27.90, 42.71]]);
const ER_SOUTH = z.est('the border of Eastern Rumelia with the Ottoman lands, through the Rhodope and the Strandzha, Batak, Asenovgrad, Haskovo, Harmanli and Sozopol Rumelian, Chepelare, Kardzhali, Adrianople and Malko Tarnovo Ottoman (010.16; no source gives the line)', [end(MACLINE), [23.95, 42.00], [24.20, 41.85], [24.55, 41.95], [24.90, 41.90], [25.20, 41.95], [25.60, 41.85], [25.90, 41.85], [26.20, 41.85], [26.35, 41.85], [26.60, 41.95], [26.90, 42.05], [27.30, 42.10], [27.60, 42.15], [27.78, 42.30]]);
const ER = z.inter(C('Bulgaria'), z.region(BALKAN_CREST, z.est('closes Eastern Rumelia through the Black Sea from Cape Emine to the mouth of the Ropotamo', [end(BALKAN_CREST), [28.2, 42.5], [27.78, 42.30]]), z.back(ER_SOUTH)));
const SOUTH_OF_PRINC = z.region(MACLINE, BALKAN_CREST, z.est('closes the land south of the principality through the Black Sea, Thrace and Macedonia', [end(BALKAN_CREST), [29.0, 42.5], [29.0, 40.5], [22.0, 40.5], [22.0, 42.3], [22.36, 42.32]]));
const BG_ALL = U(C('Bulgaria'), OUTL);
const BULGARIA_1878 = z.diff(BG_ALL, SOUTH_OF_PRINC);
const BULGARIA_1885 = U(BULGARIA_1878, ER);

// Bulgaria's gains of 1913: the Strumica salient, and Western Thrace from the Mesta (040.39, 040.41) to the Maritsa
const STRUM_E = z.est('the Serbo-Bulgarian line of 1913 round the Strumica salient, which Bulgaria kept beyond the Doiran–Štip–Kočani line (040.39; Treaty_of_Bucharest_(1913).wiki: "the upper valley of the Strumica remained in the possession of Bulgaria"): drawn round the four districts of today, Strumica, Vasilevo, Bosilovo and Novo Selo, since no source gives it', [[22.47, 41.30], [22.44, 41.42], [22.50, 41.53], [22.62, 41.61], [22.78, 41.59], [22.88, 41.56], [22.96, 41.50]]);
const STRUM = z.inter(C('Macedonia'), z.region(STRUM_E, z.est('closes the Strumica salient through Bulgaria and Greece', [end(STRUM_E), [23.2, 41.5], [23.2, 41.1], [22.47, 41.1], [22.47, 41.30]])));
const MESTA = z.src('040.39', z.feature('mesta'), [23.87, 41.52], [24.82, 40.86]);   // Greece to the mouth of the Mesta; Bulgaria from the Mesta (040.41)
const WTHR_REG = z.region(MESTA, z.est('the Aegean coast from the Mesta past Dedeagatch to Enos, north of Samothrace, and on into Turkey: the coast and the Maritsa, Turkey\'s border of today, cut it', [end(MESTA), [25.3, 40.80], [25.8, 40.72], [26.1, 40.60], [26.6, 40.90], [26.7, 41.8]]), z.est('closes Western Thrace through Bulgaria', [[26.7, 41.8], [24.0, 42.0], [23.87, 41.52]]));
const WTHRACE = z.inter(C('Greece'), WTHR_REG);
const BULGARIA_1913 = U(z.diff(BG_ALL, SDOB), STRUM, WTHRACE);

// Serbia and Montenegro of 1913
const SERBIA_1913 = U(z.diff(C('Serbia'), VOJREG, OUTL_REG), z.diff(C('Kosovo'), MNE_KOS), z.diff(C('Macedonia'), STRUM));
const MONTENEGRO_1913 = U(z.diff(C('Montenegro'), AUS_COAST_REG), MNE_KOS);

// Greece: the border of 1832 from the Gulf of Arta to the Gulf of Volos, and the line of 1881 with Thessaly and Arta
const NAEG = isle([24.7, 40.68], [25.55, 40.47], [25.15, 39.92], [24.98, 39.53], [26.54, 39.12], [26.0, 38.4], [25.57, 38.58], [26.75, 37.73], [26.15, 37.6]);
const CRETE = isle([24.9, 35.25]);
const ARTA_VOLOS = z.est('the Greek border of 1832 to 1881, from the Gulf of Arta along the Othrys to the Gulf of Volos, Lamia Greek, Arta, Larissa and Volos Ottoman: the map design draws Greece before 1881 as a reconstruction, and no claim gives it', [[21.12, 38.98], [21.40, 39.05], [21.80, 39.07], [22.20, 39.02], [22.50, 39.05], [22.85, 39.00]]);
const G64_REG = z.region(ARTA_VOLOS, z.est('closes old Greece through the Trikeri strait, round Skiathos and the Sporades, the Aegean, the Ionian Sea and the strait of Preveza, Corfu and Paxoi inside; the islands of the north and east Aegean, Crete and the Dodecanese are taken out by their coasts', [end(ARTA_VOLOS), [23.05, 39.05], [23.25, 39.08], [23.34, 39.12], [23.36, 39.22], [23.60, 39.45], [26.5, 39.5], [26.5, 34.5], [19.0, 34.5], [19.0, 40.0], [19.90, 39.85], [20.05, 39.70], [20.13, 39.50], [20.25, 39.30], [20.50, 39.05], [20.73, 38.93], [21.12, 38.98]]));
const GREECE_1864 = z.diff(z.inter(C('Greece'), G64_REG), NAEG, CRETE, DODEC);
const ARTA_1881 = z.est('the Greek border of 1881 to 1912 with Epirus and Macedonia, up the Arachthos, past the Meluna pass and along the Olympus range to the sea north of Tempe, Arta, Trikala and Larissa Greek, Preveza, Janina, Metsovo and Elassona Ottoman: the map design draws it as a reconstruction, and no claim gives it', [[20.95, 39.04], [20.95, 39.15], [20.97, 39.25], [21.03, 39.45], [21.15, 39.65], [21.35, 39.80], [21.60, 39.82], [21.85, 39.80], [22.05, 39.80], [22.25, 39.82], [22.45, 39.87], [22.68, 39.92]]);
const THESSALY = z.inter(C('Greece'), z.region(ARTA_1881, z.est('closes Thessaly through the Aegean east of Pelion to the Gulf of Volos', [end(ARTA_1881), [23.5, 39.6], [23.36, 39.22], [23.25, 39.08], [22.85, 39.00]]), z.back(ARTA_VOLOS), z.est('crosses the water of the Gulf of Arta', [[21.12, 38.98], [20.95, 39.04]])));
const GREECE_1881 = U(GREECE_1864, THESSALY);
const GREECE_1913 = z.diff(C('Greece'), WTHR_REG, DODEC);

// Bosnia and Herzegovina, without the Sanjak, which stayed Ottoman (010.18)
const SANJAK_E = trace('Bosnia and Herz.', [18.6, 42.8, 19.65, 43.8], 'the edge of Bosnia and Herzegovina with the Sanjak of Novi Pazar, which stayed Ottoman (010.18): drawn as today\'s border with Montenegro and Serbia, which follows the old line');
const BOSNIA = edge(C('Bosnia and Herz.'), SANJAK_E, [18.0, 44.0]);

// Austria-Hungary
const AH_1867 = U(C('Austria'), C('Czechia'), C('Slovakia'), C('Hungary'), C('Slovenia'), C('Croatia'),
  z.inter(U(C('Poland'), C('Ukraine'), C('Romania')), AHREG), VOJ, AUSIT, AUS_COAST);
const AH_1908 = U(AH_1867, BOSNIA);

// ===============================================================================================================
// The Ottoman Empire
// Arabia: the Hejaz, Asir and Yemen, and al-Hasa until 1913. The map design names the Arab provinces; no claim gives a line.
const ARAB_E = z.est('the edge of the Ottoman Hejaz, Asir and Yemen inland, Medina, Mecca and Sana\'a inside, the Nejd outside, and the Anglo-Ottoman line of Aden on the south: the map design names the Arab provinces, and no claim gives a line', [[37.5, 30.5], [38.6, 27.5], [40.0, 25.0], [40.6, 23.5], [41.5, 21.0], [43.0, 18.5], [44.5, 17.4], [46.2, 15.5], [45.65, 15.05], [45.30, 14.55], [45.05, 14.10], [44.75, 13.80], [44.40, 13.55], [43.95, 13.05], [43.50, 12.66]]);
const HEJAZ = z.inter(U(C('Saudi Arabia'), C('Yemen')), z.region(ARAB_E, z.est('closes the Hejaz and Yemen through the Red Sea and Sinai', [end(ARAB_E), [42.0, 12.0], [38.0, 20.0], [34.5, 28.0], [35.0, 30.5], [37.5, 30.5]])));
const HASA_E = z.est('al-Hasa, Ottoman from 1871 to 1913, along the Gulf coast with Hofuf, Kuwait left out: no claim gives it', [[48.4, 28.5], [47.7, 28.3], [48.3, 27.0], [49.0, 25.3], [49.2, 24.8], [50.8, 24.7]]);
const HASA = z.inter(C('Saudi Arabia'), z.region(HASA_E, z.est('closes al-Hasa through the Gulf', [end(HASA_E), [51.5, 25.5], [50.5, 27.5], [49.0, 29.0], [48.4, 28.5]])));
const ARAB = U(C('Syria'), C('Lebanon'), C('Israel'), C('Palestine'), C('Jordan'), C('Iraq'), HEJAZ);
const TURKEY_1878 = z.diff(C('Turkey'), CAUC_REG);

// Ottoman Europe: a box round the Balkans and the Aegean, less every neighbour
const BOX = z.region(z.est('a box round the Balkans, the Aegean and Crete, east of Italy and north of Libya: every neighbour of the Ottomans is taken out of it, and the coast cuts it, so none of its edge is a border', [[14.0, 45.4], [29.6, 45.2], [29.6, 34.5], [22.0, 34.5], [17.5, 37.0], [19.0, 39.0], [19.0, 40.3], [18.6, 40.45], [17.0, 42.0], [14.2, 44.0], [14.0, 45.4]]));
// the box cut to the land of the countries it covers, so no sea of it lies along a neighbour's coast
const BOX_LAND = z.inter(BOX, U(C('Croatia'), C('Bosnia and Herz.'), C('Serbia'), C('Montenegro'), C('Kosovo'), C('Albania'), C('Macedonia'), C('Greece'), C('Bulgaria'), C('Romania'), C('Turkey'), C('Ukraine')));
const OTTOMAN_1878 = z.diff(U(BOX_LAND, TURKEY_1878, ARAB, HASA, LIBYA), AH_1867, BOSNIA, SERBIA_1878, MONTENEGRO_1878, BULGARIA_1878, ER, ROMANIA_1878, GREECE_1864, RUSSIA_1878, CYPRUS);
const OTTOMAN_1881 = z.diff(OTTOMAN_1878, THESSALY);
const OTTOMAN_1912 = z.diff(OTTOMAN_1881, LIBYA, DODEC);

// The parts of 1912: the mainland of Europe, the islands, and Asia and Africa, split at the Straits
const EMASK = z.mask([[29.13, 41.25], [29.10, 41.22], [29.06, 41.15], [29.04, 41.08], [29.00, 41.02], [28.95, 40.90], [27.6, 40.55], [26.95, 40.45], [26.75, 40.40], [26.62, 40.32], [26.50, 40.24], [26.40, 40.145], [26.30, 40.07], [26.20, 40.00], [25.5, 39.5], [26.6, 35.0], [26.6, 34.0], [13.0, 34.0], [13.0, 47.0], [29.5, 47.0], [29.8, 41.6]]);
const ISL_1912 = z.inter(OTTOMAN_1912, U(NAEG, CRETE));
const NAEG_1912 = z.inter(OTTOMAN_1912, NAEG);
const CRETE_1912 = z.inter(OTTOMAN_1912, CRETE);
const EUR = z.diff(z.inter(OTTOMAN_1912, EMASK), U(NAEG, CRETE));
const ASIA_1912 = z.diff(z.diff(OTTOMAN_1912, EMASK), U(NAEG, CRETE));
const ASIA_1913 = z.diff(ASIA_1912, HASA);

// What held out at the armistice of 3 December 1912 (040.13 to 040.19): no source gives a line
const CHATALDZHA = z.est('the Chataldzha lines from Büyükçekmece to the Black Sea by Lake Terkos, behind which the Ottomans held (040.13, 040.17): no source gives their course', [[28.55, 41.00], [28.55, 41.15], [28.58, 41.28], [28.60, 41.36]]);
const ETHR = z.inter(EUR, z.region(CHATALDZHA, z.est('closes the land behind the lines through the Black Sea, the Bosphorus and the Marmara', [end(CHATALDZHA), [29.3, 41.6], [29.3, 40.8], [28.55, 40.85], [28.55, 41.00]])));
const BULAIR = z.est('the neck of the Gallipoli peninsula at Bulair, which the Ottomans held: no source gives a line, and the peninsula is drawn whole', [[26.68, 40.50], [26.77, 40.55], [26.84, 40.60]]);
const GALL = z.inter(EUR, z.region(BULAIR, z.est('closes the Gallipoli peninsula through the Marmara, the Dardanelles and the Aegean', [end(BULAIR), [27.0, 40.3], [26.2, 39.8], [25.9, 40.3], [26.68, 40.50]])));
const ADR = z.inter(EUR, z.town('the ground round Adrianople, besieged and holding until March 1913 (040.15, 040.26): a circle, since no source gives the lines', [26.56, 41.68], 15));
const JAN = z.inter(EUR, z.town('the ground round Janina, besieged and holding until March 1913 (040.15, 040.25): a circle, since no source gives the lines', [20.85, 39.67], 15));
const SCU = z.inter(EUR, z.town('the ground round Scutari, besieged and holding at the armistice (040.15, 040.28): a circle, since no source gives the lines', [19.51, 42.07], 12));
const VALONA_E = z.est('central Albania round Valona and Berat, which no allied army reached by the armistice (the map design, after 040.13 to 040.19): Durazzo, Elbasan and Korçë left to the allies; no source gives a line, or says which army held each town', [[19.42, 41.05], [19.95, 41.10], [20.20, 40.90], [20.30, 40.55], [20.10, 40.25], [19.80, 40.05], [19.40, 40.05]]);
const VALONA = z.inter(EUR, z.region(VALONA_E, z.est('closes central Albania through the Adriatic', [end(VALONA_E), [19.0, 40.3], [19.1, 41.05], [19.42, 41.05]])));
const ARM_EUR = U(ETHR, GALL, ADR, JAN, SCU, VALONA);
const OTTOMAN_ARMISTICE = U(ASIA_1912, ARM_EUR, CRETE_1912);
const LEAGUE_1912 = U(z.diff(EUR, ARM_EUR), NAEG_1912);

// The Treaty of London (040.29) and the Treaty of Constantinople (040.42)
const ENOS_MIDIA = z.src('040.29', [[26.08, 40.72], [28.08, 41.62]]);   // from Enos to Midia, drawn straight
const EM_REG = z.region(ENOS_MIDIA, z.est('closes the land east of the Enos–Midia line through the Black Sea, the Bosphorus, the Marmara and the Aegean', [end(ENOS_MIDIA), [29.5, 41.8], [29.5, 40.0], [26.0, 39.8], [25.6, 39.95], [25.6, 40.35], [25.95, 40.62], [26.08, 40.72]]));
const ALB_E = trace('Albania', [19.6, 41.0, 20.8, 42.7], 'Albania\'s border with Montenegro, Serbia and Greece as the commissions of 1913 fixed it, Scutari inside (040.28), Dibra and Djakova outside (040.28, 040.47): drawn as today\'s, as later maps do');
const ALBANIA = edge(C('Albania'), ALB_E, [20.0, 41.0]);
const OTTOMAN_LONDON = U(ASIA_1913, z.inter(EUR, EM_REG));
const LEAGUE_1913 = U(z.diff(EUR, EM_REG, ALBANIA), ISL_1912);
const MARITSA = z.est('the Maritsa from Enos up past Adrianople, Turkey\'s border of today, as later maps draw it: 040.42 gives Adrianople back to the Ottomans and 040.41 the coast to Bulgaria, but no source read names the river as the border', scratch.src('040.42', scratch.feature('maritsa'), [26.04, 40.74], [26.36, 41.71]).points);   // from Enos up the Maritsa
const MAR_REG = z.region(MARITSA, z.est('round beyond Adrianople to the Black Sea (040.42), drawn north of the line so that Turkey\'s border of today, as later maps draw it, cuts it', [end(MARITSA), [26.45, 41.95], [26.9, 42.15], [27.5, 42.15], [28.05, 42.10]]), z.est('closes eastern Thrace through the Black Sea, the Bosphorus, the Marmara and the Aegean', [[28.05, 42.10], [29.5, 41.8], [29.5, 40.0], [26.0, 39.8], [25.6, 39.95], [25.6, 40.35], [25.95, 40.62], [26.04, 40.74]]));
const OTTOMAN_1913 = U(ASIA_1913, z.inter(C('Turkey'), MAR_REG));

// ===============================================================================================================
// Asia: Japan, Korea, China, Persia, Afghanistan
const TAIWAN_E = trace('Taiwan', [119.5, 22.0, 120.5, 25.0], 'Taiwan, ceded by China to Japan in 1895, by its coast: no claim gives it (the map design)');
const JAPAN = U(C('Japan'), edge(C('Taiwan'), TAIWAN_E, [121.0, 23.8]), KURILS);
const KOREA_E = trace('North Korea', [124.0, 39.7, 131.0, 43.1], 'Korea\'s border with China on the Yalu and the Tumen, drawn as today\'s: no claim gives a line (the map design)');
const KOREA = U(edge(C('North Korea'), KOREA_E, [127.0, 40.0]), C('South Korea'));
const CHINA = U(C('China'), C('Mongolia'), TUVA);
const PERSIA_E = trace('Iran', [43.9, 29.0, 48.6, 39.5], 'Persia\'s border with the Ottoman Empire, drawn as today\'s, as later maps do: no claim gives it (020.40 gives the zones inside it)');
const PERSIA = edge(C('Iran'), PERSIA_E, [53.0, 32.0]);
// Persia's narrow north-western corner by Mount Ararat, as Natural Earth draws it, breaks harita's comparison of zones
// once the land is simplified, so the zone takes a box over it. On its one page, two-camps, the Ottoman and Russian
// zones, of lower priority numbers, cut the box back to the border; the zones of the spheres keep Persia's own outline.
const ARARAT_BOX = z.region(z.est('a helper over the Ottoman and Russian borders round Maku and Mount Ararat, which the Ottoman and Russian zones cut back on the page: it is no border', [[44.0, 39.3], [45.0, 39.3], [45.0, 39.85], [44.0, 39.85], [44.0, 39.3]]));
const PERSIA_ZONE = U(PERSIA, ARARAT_BOX);
const RUS_LINE = z.src('020.40', [[45.58, 34.52], [51.67, 32.65], [54.37, 31.90], [58.65, 34.15], [61.27, 35.62]]);   // Kasr-i-Shirin, Isfahan, Yezd, Kakhk, the meeting of the Russian and Afghan frontiers
const RUS_SPHERE = z.inter(PERSIA, z.region(RUS_LINE, z.est('closes the Russian zone through Russia, the Caspian and the Ottoman Empire', [end(RUS_LINE), [62.0, 37.5], [48.0, 40.5], [44.0, 39.5], [43.5, 37.0], [45.0, 34.4], [45.58, 34.52]])));
const BRIT_LINE = z.src('020.40', [[60.65, 33.10], [60.23, 33.03], [59.22, 32.87], [57.08, 30.28], [56.27, 27.18]]);   // the Afghan frontier, Gazik, Birjand, Kerman, Bandar Abbas
const BRIT_SPHERE = z.inter(PERSIA, z.region(BRIT_LINE, z.est('closes the British zone through the Gulf of Oman, Baluchistan and Afghanistan', [end(BRIT_LINE), [56.0, 26.0], [61.8, 24.5], [62.5, 33.0], [60.65, 33.10]])));
const AFGHAN_E = trace('Afghanistan', [60.5, 35.0, 75.0, 38.6], 'the emirate\'s border, the Durand line and the Russian frontier, as later maps draw it: no claim gives it (020.41 puts Afghanistan outside Russia\'s sphere)');
const AFGHANISTAN = edge(C('Afghanistan'), AFGHAN_E, [66.0, 34.0]);

// ===============================================================================================================
// The zones
const P = {
  berlin: [13.40, 52.52], posen: [16.93, 52.41], konigsberg: [20.51, 54.71], memel: [21.13, 55.71], breslau: [17.04, 51.11], kattowitz: [19.02, 50.26], haderslev: [9.49, 55.25], eupen: [6.03, 50.63], malmedy: [6.03, 50.43], thorn: [18.60, 53.01],
  strasbourg: [7.75, 48.58], metz: [6.18, 49.12], colmar: [7.36, 48.08], mulhouse: [7.34, 47.75], belfort: [6.86, 47.64], nancy: [6.18, 48.69], warsaw: [21.01, 52.23], cracow: [19.94, 50.06], kalisz: [18.09, 51.76], sosnowiec: [19.13, 50.29], kolding: [9.47, 55.49], ribe: [8.76, 55.33],
  paris: [2.35, 48.86], algiers: [3.06, 36.75], corte: [9.15, 42.31], tunis: [10.18, 36.81], oran: [-0.64, 35.70], brazzaville: [15.27, -4.27], bangui: [18.56, 4.36], ouesso: [16.05, 1.61], duala: [9.70, 4.05], ndjamena: [15.05, 12.11], fez: [-5.00, 34.03], tetuan: [-5.37, 35.57], agadir: [-9.60, 30.42], tangier: [-5.81, 35.77], marrakesh: [-7.99, 31.63],
  london: [-0.13, 51.51], dublin: [-6.26, 53.35], valletta: [14.51, 35.90], gibraltar: [-5.35, 36.14], nicosia: [33.36, 35.17], delhi: [77.20, 28.60], rangoon: [96.16, 16.80], quetta: [67.00, 30.18], cairo: [31.24, 30.04], alexandria: [29.92, 31.20], khartoum: [32.53, 15.60],
  vienna: [16.37, 48.21], budapest: [19.04, 47.50], prague: [14.42, 50.09], lemberg: [24.03, 49.84], czernowitz: [25.94, 48.29], trieste: [13.77, 45.65], trento: [11.12, 46.07], bolzano: [11.35, 46.50], riva: [10.84, 45.89], cortina: [12.14, 46.54], tarvisio: [13.58, 46.50], gorizia: [13.62, 45.94], zagreb: [15.98, 45.81], kotor: [18.77, 42.42], budva: [18.84, 42.29], brasov: [25.60, 45.65], timisoara: [21.23, 45.75], novisad: [19.84, 45.25], sarajevo: [18.41, 43.86], mostar: [17.81, 43.34], venice: [12.33, 45.44], udine: [13.24, 46.06], rome: [12.50, 41.90], palermo: [13.36, 38.12],
  stpetersburg: [30.31, 59.94], moscow: [37.62, 55.75], helsinki: [24.94, 60.17], tiflis: [44.80, 41.72], kishinev: [28.86, 47.01], vilna: [25.28, 54.69], igdir: [44.04, 39.92], batum: [41.64, 41.64], kars: [43.10, 40.60], ardahan: [42.70, 41.11], izmail: [28.83, 45.35], erzurum: [41.27, 39.90], hopa: [41.43, 41.39], iasi: [27.59, 47.16], portarthur: [121.25, 38.81], toyohara: [142.74, 46.96], alexandrovsk: [142.16, 50.90], kyzyl: [94.45, 51.72],
  tripoli: [13.18, 32.89], benghazi: [20.07, 32.12], homs: [14.26, 32.65], derna: [22.64, 32.77], tobruk: [23.96, 32.08], thionville: [6.17, 49.36], corlu: [27.80, 41.16], rhodes: [28.22, 36.44], bodrum: [27.43, 37.03], kufra: [23.30, 24.20],
  constantinople: [28.97, 41.01], salonika: [22.94, 40.64], adrianople: [26.56, 41.68], skopje: [21.43, 42.00], janina: [20.85, 39.67], larissa: [22.42, 39.64], novipazar: [20.51, 43.14], pljevlja: [19.36, 43.36], pristina: [21.17, 42.67], scutari: [19.51, 42.07], baghdad: [44.37, 33.31], damascus: [36.29, 33.51], medina: [39.61, 24.47], sanaa: [44.20, 15.35], heraklion: [25.14, 35.34], mytilene: [26.55, 39.11], aden: [45.03, 12.80], hofuf: [49.58, 25.38], kuwait: [47.98, 29.37],
  sofia: [23.32, 42.70], plovdiv: [24.75, 42.15], athens: [23.73, 37.98], belgrade: [20.46, 44.82], nis: [21.90, 43.32], bucharest: [26.10, 44.43], arta: [20.98, 39.16], preveza: [20.73, 39.02], elassona: [22.19, 39.89], gallipoli: [26.45, 40.30], valona: [19.49, 40.47], kirkkilisse: [27.22, 41.73], luleburgas: [27.35, 41.40], durazzo: [19.45, 41.32], catalca: [28.46, 41.14], dedeagatch: [25.87, 40.85], kavala: [24.40, 40.98], xanthi: [24.88, 41.14],
  starazagora: [25.63, 42.43], burgas: [27.47, 42.50], sliven: [26.32, 42.68], kardzhali: [25.37, 41.65], tarnovo: [25.63, 43.08], malkotarnovo: [27.53, 41.98], varna: [27.91, 43.21], vidin: [22.88, 43.99], ruse: [25.97, 43.85], tsaribrod: [22.78, 43.02], bosilegrad: [22.47, 42.50], kyustendil: [22.69, 42.28], constanta: [28.63, 44.17], blagoevgrad: [23.10, 42.02], silistra: [27.26, 44.10], balchik: [28.16, 43.41], dobrich: [27.83, 43.57], tutrakan: [26.61, 44.05], strumica: [22.64, 41.44], stip: [22.20, 41.74], kocani: [22.41, 41.92],
  kragujevac: [20.91, 44.01], vranje: [21.90, 42.55], pirot: [22.59, 43.15], kursumlija: [21.27, 43.14], prizren: [20.74, 42.21], bitola: [21.33, 41.03], ohrid: [20.80, 41.12], debar: [20.52, 41.52], pec: [20.29, 42.66], djakova: [20.43, 42.38],
  cetinje: [18.92, 42.39], podgorica: [19.26, 42.44], niksic: [18.94, 42.77], antivari: [19.10, 42.09], bijelopolje: [19.75, 43.04], plav: [19.95, 42.60], galati: [28.05, 45.44], craiova: [23.80, 44.32], cluj: [23.59, 46.77], suceava: [26.25, 47.65],
  patras: [21.77, 38.22], corfu: [19.92, 39.62], lamia: [22.43, 38.90], syros: [24.94, 37.45], skiathos: [23.45, 39.15], volos: [22.95, 39.36], trikala: [21.77, 39.56], metsovo: [21.18, 39.77], chios: [26.14, 38.37], samos: [26.98, 37.76], korce: [20.78, 40.62], gjirokaster: [20.14, 40.08], tirana: [19.82, 41.33],
  brussels: [4.35, 50.85], liege: [5.57, 50.63], amsterdam: [4.90, 52.37], maastricht: [5.69, 50.85], luxembourg: [6.13, 49.61], madrid: [-3.70, 40.42], lisbon: [-9.14, 38.72], bern: [7.45, 46.95], copenhagen: [12.45, 55.68], stockholm: [18.07, 59.33], oslo: [10.75, 59.91], flensburg: [9.44, 54.79],
  tokyo: [139.69, 35.69], taipei: [121.56, 25.04], seoul: [126.98, 37.57], vladivostok: [131.89, 43.12], beijing: [116.40, 39.90], lhasa: [91.10, 29.65], urga: [106.92, 47.92], tehran: [51.39, 35.69], isfahan: [51.67, 32.65], tabriz: [46.29, 38.08], mashhad: [59.60, 36.30], shiraz: [52.53, 29.60], zahedan: [60.86, 29.50], kabul: [69.17, 34.53], herat: [62.20, 34.35],
};
// The slivers two outlines of one border leave between them, such as the departments of Alsace-Lorraine and the
// France of Natural Earth, or the districts of the Metohija and Kosovo: each part or hole of a zone thinner than some
// 30 m, or under 2 hectares, is dropped before the zone is written. It takes land away and never adds any, and a
// sliver that the rounding of the written coordinates collapses would break the build's and harita zones' cuts.
// A zone that harita zones compares with a zone of another story of about its size is also simplified, by the
// tolerance given in degrees: the slivers its outline of 1:10m leaves against the countries of 1:50m that harita
// cuts it with would break that comparison. The outline moves by less than the tolerance, which no page shows.
function tidy(shape, tolerance = 0) {
  if (tolerance) shape.geometry = T.simplify(T.feature(shape.geometry), { tolerance, highQuality: true }).geometry;
  const g = shape.geometry, polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  const ok = r => { if (new Set(r.map(c => `${c[0].toFixed(4)},${c[1].toFixed(4)}`)).size < 4) return false; const a = T.area(T.polygon([r])), per = T.length(T.lineString(r), { units: 'meters' }); return a > 20000 && 2 * a / per > 30; };
  const kept = polys.filter(p => ok(p[0])).map(p => [p[0], ...p.slice(1).filter(ok)]);
  shape.geometry = kept.length === 1 ? { type: 'Polygon', coordinates: kept[0] } : { type: 'MultiPolygon', coordinates: kept };
  return shape;
}
const pick = (...ks) => Object.fromEntries(ks.map(k => { if (!P[k]) throw new Error(`no place ${k}`); return [k, P[k]]; }));
const SIMPLIFY = { 'france-1871': 0.004, 'balkan-league-1913': 0.002 };
const Z = (id, family, name, shape, inside, outside) => z.zone(id, { family, name }, tidy(shape, SIMPLIFY[id]), { inside: pick(...inside), outside: pick(...outside) });

// the great powers
Z('germany-1871', 'germany', 'German Empire', GERMANY_1871, ['berlin', 'posen', 'konigsberg', 'memel', 'breslau', 'kattowitz', 'haderslev', 'eupen', 'malmedy', 'thorn'], ['strasbourg', 'metz', 'warsaw', 'cracow', 'kalisz', 'sosnowiec', 'kolding', 'ribe']);
Z('germany-1911', 'germany', 'German Empire', GERMANY_1911, ['berlin', 'konigsberg', 'duala', 'ouesso'], ['strasbourg', 'metz', 'brazzaville', 'bangui', 'ndjamena']);
Z('alsace-lorraine-1871', 'alsace-lorraine', 'Alsace-Lorraine', AL, ['strasbourg', 'metz', 'colmar', 'mulhouse', 'thionville'], ['belfort', 'nancy']);
Z('france-1871', 'france', 'France', U(FRANCE_EU, ALGERIA_1871), ['paris', 'belfort', 'nancy', 'algiers', 'oran', 'corte'], ['metz', 'strasbourg', 'tunis']);
Z('france-1881', 'france', 'France', U(FRANCE_EU, ALGERIA, TUNISIA), ['paris', 'belfort', 'algiers', 'tunis'], ['metz', 'strasbourg', 'fez']);
Z('france-africa-1898', 'france', 'France', U(FRANCE_EU, ALGERIA, TUNISIA, FR_CONGO), ['paris', 'algiers', 'tunis', 'brazzaville', 'bangui'], ['metz', 'duala', 'khartoum']);
Z('france-1911', 'france', 'France', U(FRANCE_EU, ALGERIA, TUNISIA, z.diff(U(FR_CONGO, C('Chad')), NEUKAM)), ['paris', 'algiers', 'tunis', 'brazzaville', 'bangui', 'ndjamena'], ['metz', 'ouesso', 'duala', 'fez']);
Z('france-1912', 'france', 'France', U(FRANCE_EU, ALGERIA, TUNISIA, MOROCCO_FR), ['paris', 'algiers', 'tunis', 'fez', 'agadir', 'marrakesh'], ['metz', 'strasbourg', 'tetuan']);
Z('britain-1871', 'britain', 'Britain', BRITAIN_1871, ['london', 'dublin', 'valletta', 'gibraltar'], ['nicosia', 'paris']);
Z('britain-1878', 'britain', 'Britain', BRITAIN_1878, ['london', 'dublin', 'valletta', 'gibraltar', 'nicosia'], ['paris', 'cairo']);
Z('britain-india-1907', 'britain', 'Britain', BRITAIN_INDIA, ['london', 'dublin', 'valletta', 'nicosia', 'delhi', 'rangoon', 'quetta'], ['kabul', 'lhasa', 'tehran']);
Z('egypt-1882', 'egypt', 'Egypt', EGYPT, ['cairo', 'alexandria'], ['khartoum', 'benghazi']);
Z('austria-hungary-1867', 'austria-hungary', 'Austria-Hungary', AH_1867, ['vienna', 'budapest', 'prague', 'cracow', 'lemberg', 'czernowitz', 'trieste', 'trento', 'bolzano', 'riva', 'cortina', 'tarvisio', 'gorizia', 'zagreb', 'kotor', 'budva', 'brasov', 'timisoara', 'novisad', 'cluj', 'suceava'], ['sarajevo', 'venice', 'udine', 'belgrade', 'warsaw', 'bucharest', 'iasi', 'cetinje', 'kattowitz', 'sosnowiec']);
Z('bosnia-occupied-1878', 'bosnia-occupied', 'Bosnia and Herzegovina, occupied by Austria-Hungary', BOSNIA, ['sarajevo', 'mostar'], ['novipazar', 'pljevlja', 'belgrade']);
Z('austria-hungary-1908', 'austria-hungary', 'Austria-Hungary', AH_1908, ['vienna', 'budapest', 'cracow', 'lemberg', 'trieste', 'trento', 'sarajevo', 'mostar', 'kotor'], ['novipazar', 'pljevlja', 'belgrade', 'venice', 'cetinje']);
Z('russia-1871', 'russia', 'Russian Empire', RUSSIA_1871, ['stpetersburg', 'moscow', 'warsaw', 'helsinki', 'tiflis', 'kishinev', 'vilna', 'igdir'], ['batum', 'kars', 'izmail', 'konigsberg', 'memel', 'lemberg', 'cracow', 'iasi']);
Z('russia-1878', 'russia', 'Russian Empire', RUSSIA_1878, ['stpetersburg', 'warsaw', 'tiflis', 'kishinev', 'igdir', 'batum', 'kars', 'ardahan', 'izmail', 'alexandrovsk', 'toyohara'], ['erzurum', 'hopa', 'konigsberg', 'lemberg', 'iasi', 'kyzyl', 'portarthur']);
Z('russia-1902', 'russia', 'Russian Empire', RUSSIA_1902, ['stpetersburg', 'warsaw', 'kars', 'portarthur', 'toyohara'], ['erzurum', 'konigsberg', 'seoul', 'beijing']);
Z('russia-1905', 'russia', 'Russian Empire', RUSSIA_1905, ['stpetersburg', 'warsaw', 'kars', 'izmail', 'alexandrovsk'], ['toyohara', 'portarthur', 'konigsberg', 'lemberg', 'kyzyl']);
Z('italy-1871', 'italy', 'Italy', ITALY_1871, ['rome', 'venice', 'udine', 'palermo'], ['trento', 'trieste', 'gorizia', 'bolzano', 'riva', 'cortina', 'tarvisio']);
Z('italy-1911', 'italy', 'Italy', U(ITALY_1871, ENCLAVES, DODEC), ['rome', 'venice', 'tripoli', 'benghazi', 'homs', 'derna', 'tobruk', 'rhodes'], ['trento', 'trieste', 'bodrum', 'kufra']);
Z('italy-1912', 'italy', 'Italy', U(ITALY_1871, LIBYA, DODEC), ['rome', 'venice', 'tripoli', 'benghazi', 'kufra', 'rhodes'], ['trento', 'trieste', 'bodrum', 'cairo', 'tunis']);
// the Ottoman Empire
Z('ottoman-1878', 'ottoman', 'Ottoman Empire', OTTOMAN_1878, ['constantinople', 'salonika', 'adrianople', 'skopje', 'janina', 'larissa', 'novipazar', 'pljevlja', 'pristina', 'scutari', 'baghdad', 'damascus', 'tripoli', 'medina', 'sanaa', 'heraklion', 'mytilene', 'rhodes', 'hofuf', 'kardzhali'], ['nicosia', 'sofia', 'plovdiv', 'sarajevo', 'kars', 'batum', 'athens', 'cairo', 'tunis', 'belgrade', 'nis', 'bucharest', 'aden', 'kuwait', 'cetinje', 'kotor']);
Z('ottoman-1881', 'ottoman', 'Ottoman Empire', OTTOMAN_1881, ['constantinople', 'salonika', 'janina', 'preveza', 'elassona', 'metsovo', 'tripoli', 'heraklion', 'rhodes'], ['larissa', 'arta', 'trikala', 'nicosia', 'sofia', 'plovdiv', 'kars']);
Z('ottoman-1912', 'ottoman', 'Ottoman Empire', OTTOMAN_1912, ['constantinople', 'salonika', 'skopje', 'janina', 'heraklion', 'mytilene', 'baghdad'], ['tripoli', 'benghazi', 'rhodes', 'larissa', 'plovdiv']);
Z('ottoman-1912-armistice', 'ottoman', 'Ottoman Empire', OTTOMAN_ARMISTICE, ['constantinople', 'adrianople', 'janina', 'scutari', 'gallipoli', 'valona', 'heraklion', 'baghdad'], ['salonika', 'skopje', 'kirkkilisse', 'luleburgas', 'durazzo', 'catalca', 'korce', 'mytilene']);
Z('ottoman-1913-london', 'ottoman', 'Ottoman Empire', OTTOMAN_LONDON, ['constantinople', 'gallipoli', 'baghdad'], ['adrianople', 'kirkkilisse', 'salonika', 'heraklion', 'hofuf']);
Z('ottoman-1913', 'ottoman', 'Ottoman Empire', OTTOMAN_1913, ['constantinople', 'adrianople', 'kirkkilisse', 'luleburgas', 'corlu', 'gallipoli'], ['dedeagatch', 'salonika', 'kavala', 'heraklion', 'hofuf']);
// the Balkan states
Z('eastern-rumelia-1878', 'eastern-rumelia', 'Eastern Rumelia', ER, ['plovdiv', 'starazagora', 'burgas', 'sliven'], ['sofia', 'kardzhali', 'adrianople', 'tarnovo', 'malkotarnovo']);
Z('bulgaria-1878', 'bulgaria', 'Principality of Bulgaria', BULGARIA_1878, ['sofia', 'tarnovo', 'varna', 'vidin', 'ruse', 'tsaribrod', 'bosilegrad', 'kyustendil', 'silistra'], ['plovdiv', 'burgas', 'constanta', 'nis', 'blagoevgrad', 'pirot']);
Z('bulgaria-1885', 'bulgaria', 'Bulgaria', BULGARIA_1885, ['sofia', 'plovdiv', 'burgas', 'varna', 'tsaribrod', 'silistra'], ['kardzhali', 'blagoevgrad', 'malkotarnovo', 'adrianople', 'constanta']);
Z('bulgaria-1913', 'bulgaria', 'Bulgaria', BULGARIA_1913, ['sofia', 'plovdiv', 'dedeagatch', 'xanthi', 'strumica', 'kardzhali', 'blagoevgrad', 'malkotarnovo', 'tsaribrod'], ['silistra', 'balchik', 'dobrich', 'tutrakan', 'kavala', 'adrianople', 'stip', 'kocani']);
Z('serbia-1878', 'serbia', 'Serbia', SERBIA_1878, ['belgrade', 'nis', 'kragujevac', 'vranje', 'pirot', 'kursumlija'], ['novisad', 'novipazar', 'pristina', 'skopje', 'tsaribrod', 'bosilegrad', 'sarajevo']);
Z('serbia-1913', 'serbia', 'Serbia', SERBIA_1913, ['belgrade', 'nis', 'skopje', 'novipazar', 'pristina', 'prizren', 'bitola', 'ohrid', 'stip', 'kocani', 'debar'], ['strumica', 'pec', 'djakova', 'pljevlja', 'novisad', 'scutari', 'tsaribrod']);
Z('montenegro-1878', 'montenegro', 'Montenegro', MONTENEGRO_1878, ['cetinje', 'podgorica', 'niksic', 'antivari'], ['kotor', 'budva', 'pljevlja', 'bijelopolje', 'scutari', 'plav']);
Z('montenegro-1913', 'montenegro', 'Montenegro', MONTENEGRO_1913, ['cetinje', 'podgorica', 'pljevlja', 'bijelopolje', 'plav', 'pec', 'djakova'], ['scutari', 'kotor', 'prizren', 'novipazar']);
Z('romania-1878', 'romania', 'Romania', ROMANIA_1878, ['bucharest', 'iasi', 'constanta', 'galati', 'craiova'], ['brasov', 'cluj', 'czernowitz', 'suceava', 'kishinev', 'izmail', 'silistra', 'timisoara']);
Z('romania-1913', 'romania', 'Romania', ROMANIA_1913, ['bucharest', 'constanta', 'silistra', 'balchik', 'dobrich', 'tutrakan'], ['varna', 'ruse', 'brasov', 'izmail']);
Z('greece-1864', 'greece', 'Greece', GREECE_1864, ['athens', 'patras', 'corfu', 'lamia', 'syros', 'skiathos'], ['larissa', 'volos', 'arta', 'preveza', 'heraklion', 'mytilene', 'rhodes']);
Z('greece-1881', 'greece', 'Greece', GREECE_1881, ['athens', 'corfu', 'larissa', 'volos', 'arta', 'trikala'], ['preveza', 'elassona', 'janina', 'salonika', 'heraklion', 'metsovo', 'mytilene']);
Z('greece-1913', 'greece', 'Greece', GREECE_1913, ['athens', 'salonika', 'janina', 'kavala', 'heraklion', 'mytilene', 'chios', 'samos'], ['dedeagatch', 'xanthi', 'rhodes', 'korce', 'gjirokaster', 'bitola']);
Z('albania-1913', 'albania', 'Albania', ALBANIA, ['scutari', 'durazzo', 'valona', 'tirana', 'korce', 'gjirokaster'], ['debar', 'djakova', 'pec', 'prizren', 'janina', 'ohrid']);
Z('balkan-league-1912', 'balkan-league', 'Held by the Balkan League', LEAGUE_1912, ['salonika', 'skopje', 'bitola', 'pristina', 'novipazar', 'kirkkilisse', 'luleburgas', 'durazzo', 'kavala', 'mytilene'], ['adrianople', 'janina', 'scutari', 'constantinople', 'valona', 'gallipoli', 'heraklion']);
Z('balkan-league-1913', 'balkan-league', 'Held by the Balkan League', LEAGUE_1913, ['adrianople', 'janina', 'salonika', 'skopje', 'kirkkilisse', 'heraklion', 'mytilene'], ['scutari', 'durazzo', 'constantinople', 'gallipoli', 'valona']);
// the smaller states of the west
Z('belgium-1839', 'belgium', 'Belgium', BELGIUM, ['brussels', 'liege'], ['eupen', 'malmedy', 'luxembourg']);
Z('netherlands-1839', 'netherlands', 'Netherlands', NETHERLANDS, ['amsterdam', 'maastricht'], ['brussels']);
Z('luxembourg-1867', 'luxembourg', 'Luxembourg', LUXEMBOURG, ['luxembourg'], ['metz']);
Z('other-states-1871', 'other-states', 'Other states', OTHER, ['madrid', 'lisbon', 'bern', 'copenhagen', 'stockholm', 'oslo', 'ribe', 'kolding'], ['haderslev', 'gibraltar', 'flensburg']);
// Africa and Asia
Z('morocco-1905', 'morocco', 'Morocco', MOROCCO, ['fez', 'tangier', 'agadir', 'marrakesh', 'tetuan'], ['oran', 'algiers']);
Z('japan-1895', 'japan', 'Japan', JAPAN, ['tokyo', 'taipei'], ['seoul', 'toyohara']);
Z('korea-1902', 'korea', 'Korea', KOREA, ['seoul'], ['portarthur', 'vladivostok']);
Z('china-1902', 'china', 'China', CHINA, ['beijing', 'lhasa', 'urga', 'kyzyl'], ['seoul', 'taipei', 'vladivostok']);
Z('persia-1907', 'persia', 'Persia', PERSIA_ZONE, ['tehran', 'isfahan', 'shiraz'], ['herat', 'baghdad']);
Z('russian-sphere-1907', 'russian-sphere', 'Russian zone', RUS_SPHERE, ['tehran', 'tabriz', 'mashhad'], ['shiraz', 'zahedan', 'baghdad']);
Z('british-sphere-1907', 'british-sphere', 'British zone', BRIT_SPHERE, ['zahedan'], ['tehran', 'shiraz', 'mashhad', 'herat']);
Z('afghanistan-1907', 'afghanistan', 'Afghanistan', AFGHANISTAN, ['kabul', 'herat'], ['tehran', 'quetta']);

z.write();
