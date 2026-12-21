// The zones of ww1-south-1914-1918 on the map's box [9, 37, 25, 47.5] (the map design): the Italian front, Serbia and
// Montenegro, Albania and Macedonia, 1914 to 1918. Run from the repo root:
//   node content/ww1-south-1914-1918/.plans/zones.mjs
// It writes content/ww1-south-1914-1918/shared/zones/<id>.geojson and the manifest
// content/ww1-south-1914-1918/.plan/ground.yaml.
//
// How it is drawn. The sources give few lines: the Drina, the Sava and the Danube against Serbia (010.4, 010.11), and
// the Piave from the sea to Monte Grappa (080.19, 080.35). Every other border is a reconstruction, drawn in one of two
// ways:
// - where the border of 1913-14 is a border of today, the country of Natural Earth gives it, and each such zone has
//   an est line that says so;
// - where it is not (the Austro-Italian frontier of 1866, the Montenegrin coast, the Metohija, the Bulgarian lands of
//   1913, the zones of occupation and the fronts of 1916 and 1917), an est line in few points says from what it is
//   inferred.
// A state's land is made once and its stages are cut from it, so two zones that meet share one edge. Every zone is
// cut at the map's box. Two zones take a shared outline through shared/zones.yaml, and this generator writes no file
// for them: albania-1913 takes the shared albania-1913, and montenegro-1914 the shared montenegro-1913. The
// ALBANIA and MONTENEGRO_1913 shapes below are still made, as the base of the Albanian stages and of
// austria-hungary-occupied-1916. The other stages the map design gives are zones of their own, and no two zones of
// one family share a page.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('ww1-south-1914-1918');
// A scratch run, never written: it only takes the course of a fetched feature, for an est line that follows it where
// no claim names that feature as a border (the Mesta of 1913).
const scratch = draw('ww1-south-1914-1918', { out: '/dev/null/never-written', manifest: '/dev/null/never-written' });
const T = z.turf;
const end = l => l.points.at(-1);
const C = n => z.country(n);
const U = (...s) => z.union(...s);
// a fetched feature cut to its longest piece of that name: the files hold tributaries and side arms too
const main = (f, name) => {
  const n = x => x.geometry.type === 'LineString' ? x.geometry.coordinates.length : x.geometry.coordinates.flat().length;
  const ps = f.list.filter(x => x.properties.name === name).sort((a, b) => n(b) - n(a));
  if (!ps.length) throw new Error(`no piece named ${name}`);
  return { ...f, list: [ps[0]] };
};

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
// the map's box, [9, 37, 25, 47.5] (the map design): every zone is cut by it, and it is no border
const EXTENT = z.mask([[9, 37], [25, 37], [25, 47.5], [9, 47.5]]);

// ===============================================================================================================
// Italy and the Austrian lands of Italy: Trentino and South Tyrol, Ampezzo, the Tarvisio valley, Görz and Trieste.
// 020.9 runs the front from the Stelvio Pass along the borders of the Tyrol, Carinthia and the Littoral to the Isonzo
// and the sea, and 020.10 has the Trentino reach south between Lombardy and Veneto; neither gives the line's course.
// Cortina d'Ampezzo is drawn Austrian, outside italy-1914, on every page to November 1917, though 050.5 has it in
// Italian hands from 29 May 1915. This is left out on purpose, as the map design's note leaves out the Italian gains
// on the Isonzo: italy-1914 is Italy in its frontier of 1914, and the design gives no stage of 1915. 050.5 names a
// town and the heights above it, Pomagagnon and Monte Cristallo, but no line round the Ampezzo basin that Italy held,
// so any such stage would be an outline no source gives. The gain is a move of the front, as the Isonzo gains are,
// and is left to the page's text and cards, not drawn as land.
const AUSIT_W = z.est('the Austro-Italian frontier of 1866 from the Stelvio Pass (020.9) round the Trentino salient (020.10), Riva and Rovereto Austrian, Lake Idro, Limone and Primolano Italian, and round Ampezzo, Cortina Austrian: 020.9 names the borders of the Tyrol and no source gives their course', [[10.45, 46.53], [10.58, 46.26], [10.50, 46.05], [10.52, 45.85], [10.70, 45.80], [10.85, 45.78], [10.95, 45.70], [11.15, 45.80], [11.45, 45.95], [11.70, 46.00], [11.85, 46.15], [11.88, 46.40], [12.05, 46.47], [12.20, 46.45], [12.35, 46.55], [12.45, 46.68]]);
const AUSIT_J = z.est('runs north into Austria and back to Pontebba, so the Italian land under the Carnic Alps stays out: the border of Carinthia (020.9) is today\'s there, and this is no border', [end(AUSIT_W), [12.9, 46.95], [13.25, 46.75], [13.30, 46.52]]);
const AUSIT_E = z.est('the Austro-Italian frontier of 1866 from Pontebba to the sea west of Grado, the border of the Littoral (020.9), Tarvisio, Caporetto, Cormons, Cervignano and Grado Austrian, Cividale and Palmanova Italian: no source gives its course', [end(AUSIT_J), [13.45, 46.36], [13.55, 46.20], [13.55, 46.05], [13.47, 45.97], [13.40, 45.90], [13.35, 45.82], [13.22, 45.70]]);
const AUSIT_REG = z.region(AUSIT_W, AUSIT_J, AUSIT_E, z.est('closes the Austrian side through the Adriatic, Austria and Switzerland', [end(AUSIT_E), [13.6, 45.45], [15.0, 45.4], [15.0, 48.0], [10.0, 48.0], [10.0, 46.7], [10.45, 46.53]]));
const ITALY_ALL = U(C('Italy'), C('San Marino'), C('Vatican'));
const AUSIT = z.inter(C('Italy'), AUSIT_REG);
const ITALY_1914 = z.diff(ITALY_ALL, AUSIT_REG);

// The front of November 1917: the Piave from the sea to Monte Grappa (080.19, 080.35), then west over the Grappa and
// the Asiago plateau to the old frontier, which no source draws
const PIAVE = z.src('080.19', z.feature('piave'), [12.73, 45.54], [11.97, 45.88]);   // from the mouth up to Pederobba under Monte Tomba
const GRAPPA = z.est('the line of November 1917 from the Piave under Monte Tomba over Monte Grappa, which the Italians held (080.33, 080.35), to the Brenta and across the Asiago plateau to the frontier of 1866: inferred from the places the sources name, Feltre behind the Austro-Hungarian line and Bassano behind the Italian; no source gives its course', [end(PIAVE), [11.90, 45.89], [11.80, 45.90], [11.68, 45.90], [11.58, 45.87], [11.50, 45.84], [11.40, 45.87], [11.33, 45.89]]);
const VEN_REG = z.region(PIAVE, GRAPPA, z.est('closes Friuli and the Venetia east of the Piave through the Tyrol, Carinthia, the Littoral and the Adriatic', [end(GRAPPA), [11.33, 46.8], [14.0, 46.8], [14.0, 45.4], [12.9, 45.3], [12.73, 45.54]]));
const VENETIA = z.inter(ITALY_1914, VEN_REG);
const ITALY_1917 = z.diff(ITALY_1914, VEN_REG);

// ===============================================================================================================
// The frontier of Austria-Hungary with Serbia: the Danube, the Sava and the Drina (010.4, 010.11)
const DANUBE = z.src('010.4', main(z.feature('danube'), 'Danube'), [22.68, 44.21], [20.46, 44.83]);   // from the mouth of the Timok up to Belgrade
const SAVA = z.src('010.4', main(z.feature('sava'), 'Sava'), end(DANUBE), [19.35, 44.90]);           // from Belgrade up to the mouth of the Drina
const DRINA = z.src('010.11', main(z.feature('drina'), 'Drina'), end(SAVA), [19.55, 43.98]);        // up the Drina to Bajina Bašta
const SERB_REG = z.region(DANUBE, SAVA, DRINA, z.est('closes Serbia through Bosnia, the Adriatic, Albania, Greece and Bulgaria to the mouth of the Timok: the borders of today cut it', [end(DRINA), [18.5, 43.9], [18.0, 41.0], [20.0, 39.0], [24.5, 39.0], [24.5, 43.5], [23.2, 44.0], [22.68, 44.21]]));
// Vojvodina and Syrmia, Hungarian to 1918, and any strip of today's Serbia west of the Drina: Austro-Hungarian
const VOJ = z.inter(z.diff(C('Serbia'), SERB_REG), z.mask([[18.8, 43.9], [21.40, 43.9], [21.40, 46.3], [18.8, 46.3]]));

// The Romanian border of Transylvania and the Banat, on the crest of the Carpathians to the Danube at Orsova
const CARP = z.est('the border of Transylvania and the Banat with Wallachia on the crest of the Carpathians to the Danube at Orsova, Petroșani and Orsova Austro-Hungarian, Târgu Jiu and Craiova Romanian: the map design draws Austria-Hungary in its borders of 1914, and no claim gives this one', [[25.30, 45.42], [24.90, 45.40], [24.55, 45.40], [24.27, 45.48], [23.90, 45.38], [23.50, 45.33], [23.27, 45.36], [22.95, 45.25], [22.70, 45.10], [22.55, 44.92], [22.47, 44.68]]);
const TRANS = z.inter(C('Romania'), z.region(CARP, z.est('closes the Austro-Hungarian side through Serbia, Hungary and Ukraine', [end(CARP), [22.0, 44.4], [21.3, 44.5], [21.0, 46.5], [21.0, 48.0], [25.3, 48.0], [25.30, 45.42]])));

// Montenegro: the Austrian coast of Dalmatia from Kotor to Spizza
const AUS_COAST_E = z.est('the border of Austrian Dalmatia with Montenegro, the Bocche di Cattaro, Budva and Spizza Austrian, Cetinje, Njeguši and Antivari Montenegrin: the map design draws Austria-Hungary in its borders of 1914, and no claim gives this one', [[18.50, 42.57], [18.62, 42.55], [18.72, 42.52], [18.80, 42.45], [18.85, 42.35], [18.92, 42.30], [19.00, 42.22], [19.05, 42.12], [19.0, 42.05]]);
const AUS_COAST_REG = z.region(AUS_COAST_E, z.est('closes the Austrian coast through the Adriatic', [end(AUS_COAST_E), [18.4, 42.2], [18.3, 42.6], [18.50, 42.57]]));
const AUS_COAST = z.inter(C('Montenegro'), AUS_COAST_REG);

const AH_1914 = U(C('Austria'), C('Hungary'), C('Slovenia'), C('Croatia'), C('Bosnia and Herz.'), VOJ, TRANS, AUSIT, AUS_COAST);

// ===============================================================================================================
// Serbia, Montenegro and Bulgaria of 1913
// The Bulgarian Western Outlands of Tsaribrod and Bosilegrad, Bulgarian until 1919: the western Bulgarian border that
// 030.14 names, which no source draws
const CARIB_E = z.est('the Serbo-Bulgarian border west of Tsaribrod, which was Bulgarian until 1919: the western Bulgarian border that 030.14 names, which no source draws', [[22.75, 43.20], [22.62, 43.12], [22.55, 43.02], [22.62, 42.92], [22.80, 42.88]]);
const BOSIL_E = z.est('the Serbo-Bulgarian border west of Bosilegrad, which was Bulgarian until 1919: the western Bulgarian border that 030.14 names, which no source draws', [[22.55, 42.62], [22.40, 42.55], [22.35, 42.42], [22.40, 42.32]]);
const OUTL_REG = U(z.region(CARIB_E, z.est('closes Tsaribrod through Bulgaria', [end(CARIB_E), [23.1, 43.0], [22.95, 43.25], [22.75, 43.20]])),
  z.region(BOSIL_E, z.est('closes Bosilegrad through Bulgaria', [end(BOSIL_E), [22.8, 42.3], [22.8, 42.65], [22.55, 42.62]])));
const OUTL = z.inter(C('Serbia'), OUTL_REG);

// Montenegro's share of the Metohija in 1913, Peć and Đakovica: 040.13 sends a Serbian route through Montenegro by
// Peć, and no source draws the line
const MNE_KOS_E = z.est('the Serbo-Montenegrin line of 1913 in the Metohija: Peć, which 040.13 puts on the route through Montenegro, Istok, Dečani and Đakovica Montenegrin, Mitrovica, Klina, Orahovac and Prizren Serbian; drawn along the east edge of those districts of today, since no source gives it', [[20.40, 42.84], [20.49, 42.89], [20.59, 42.87], [20.65, 42.79], [20.62, 42.70], [20.47, 42.65], [20.53, 42.50], [20.51, 42.38], [20.60, 42.32], [20.47, 42.24], [20.40, 42.24]]);
const MNE_KOS_REG = z.region(MNE_KOS_E, z.est('closes the Montenegrin Metohija through Albania and Montenegro', [end(MNE_KOS_E), [19.9, 42.3], [19.9, 42.95], [20.40, 42.95], [20.40, 42.84]]));
const MNE_KOS = z.inter(C('Kosovo'), MNE_KOS_REG);

// Bulgaria's gains of 1913: the Strumica salient, and Western Thrace east of the Mesta
const STRUM_E = z.est('the Serbo-Bulgarian line of 1913 round the Strumica salient, which Bulgaria held in 1914: drawn round the districts of today of Strumica, Vasilevo, Bosilovo and Novo Selo, since no source read gives it', [[22.47, 41.30], [22.44, 41.42], [22.50, 41.53], [22.62, 41.61], [22.78, 41.59], [22.88, 41.56], [22.96, 41.50]]);
const STRUM = z.inter(C('Macedonia'), z.region(STRUM_E, z.est('closes the Strumica salient through Bulgaria and Greece', [end(STRUM_E), [23.2, 41.5], [23.2, 41.1], [22.47, 41.1], [22.47, 41.30]])));
const MESTA = z.est('the Mesta from the Bulgarian border of today to the sea, the Greco-Bulgarian border of 1913 to 1919, Kavala Greek, Xanthi Bulgarian: the map design draws Bulgaria in its borders of 1914, and no claim names the river', scratch.src('030.14', scratch.feature('mesta'), [23.87, 41.52], [24.82, 40.86]).points);
const WTHR_REG = z.region(MESTA, z.est('the Aegean coast from the Mesta into Turkey, beyond the map\'s box, and back through Bulgaria: the coast and the box cut it', [end(MESTA), [25.3, 40.80], [26.1, 40.60], [26.7, 41.8]]), z.est('closes Western Thrace through Bulgaria', [[26.7, 41.8], [24.0, 42.0], [23.87, 41.52]]));
const WTHRACE = z.inter(C('Greece'), WTHR_REG);
const BULGARIA_1914 = U(C('Bulgaria'), OUTL, STRUM, WTHRACE);

const SERBIA_1913 = U(z.diff(z.inter(C('Serbia'), SERB_REG), OUTL_REG), z.diff(C('Kosovo'), MNE_KOS), z.diff(C('Macedonia'), STRUM));
const MONTENEGRO_1913 = U(z.diff(C('Montenegro'), AUS_COAST_REG), MNE_KOS);

// Greece of 1913, bound to the border with Serbia at Kaymakchalan (060.5)
const GR_SERB_E = trace('Greece', [20.95, 40.85, 22.9, 41.40], 'the Greco-Serbian border of 1913, on which Kaymakchalan stood (060.5): drawn as today\'s border of Greece and North Macedonia, which follows it; no source gives its course');
const GREECE_1914 = edge(z.diff(C('Greece'), WTHR_REG), GR_SERB_E, [22.0, 40.3]);

// ===============================================================================================================
// Albania, Northern Epirus and Valona
const ALB_E = trace('Albania', [19.6, 41.0, 20.8, 42.7], 'Albania\'s frontier of 1913 with Montenegro and Serbia, which 020.3 and 020.4 take as standing: drawn as today\'s, as later maps do');
const ALBANIA = edge(C('Albania'), ALB_E, [20.0, 41.0]);
const VALONA = U(
  z.town('the port of Valona with the land round its bay, which the Italian marines held from December 1914 (020.5, 040.17): no source gives its extent', [19.49, 40.47], 12),
  z.town('the island of Saseno, taken on 31 October 1914 (020.5): a circle round it, since the land data may hold no such small island', [19.28, 40.50], 4));
const NEP_E = z.est('the northern edge of Northern Epirus, which the Greek V Army Corps held from October 1914 (020.4): from the coast south of the Llogara, Himara inside, north of Tepelenë and round Korçë to Lake Prespa, Valona, Berat and Pogradec outside; inferred from the frontier of 1913 and the exclusion of Valona, since no source gives a line', [[19.60, 40.22], [19.85, 40.30], [20.10, 40.40], [20.35, 40.55], [20.55, 40.82], [20.75, 40.90], [21.05, 40.90]]);
const NEP_REG = z.region(NEP_E, z.est('closes Northern Epirus through Greece and the Ionian Sea', [end(NEP_E), [21.0, 39.3], [19.3, 39.6], [19.60, 40.22]]));
const NEPIRUS = z.diff(z.inter(ALBANIA, NEP_REG), VALONA);

// ===============================================================================================================
// Occupied Serbia and Montenegro, 1915 to 1918
// The line between the Austro-Hungarian north-west and the Bulgarian east and south (040.27): by districts, which no
// source draws
const SPLIT_E = z.est('the line between the Austro-Hungarian and the Bulgarian zones of occupied Serbia (040.27): Belgrade, Smederevo, Kragujevac, Kruševac and Mitrovica Austro-Hungarian, Zaječar, Niš, Prokuplje, Priština and Macedonia Bulgarian; western Kosovo Austro-Hungarian, eastern Kosovo Bulgarian, as the split of the Wikipedia article after Mitrović; drawn by districts, since no source gives a line', [[21.75, 44.70], [21.70, 44.30], [21.60, 43.95], [21.45, 43.65], [21.30, 43.45], [21.10, 43.30], [20.95, 43.10], [20.98, 42.80], [20.85, 42.50], [20.62, 42.30]]);
const WEST_REG = z.region(SPLIT_E, z.est('closes the Austro-Hungarian side through Albania, Montenegro, Bosnia and Hungary', [end(SPLIT_E), [19.0, 41.5], [18.0, 43.0], [18.5, 45.3], [21.75, 45.0], [21.75, 44.70]]));
// The Allied gains of November 1916 north of the Greek border, to the heights north of Monastir and the Crna bend
const MON_E = z.est('the front from November 1916 to September 1918, from Lake Prespa over the heights a few km north of Monastir that 060.17 names, Chervena Stena, Hill 1248 and Hill 1050, to the bend of the Crna and back to the Greek border east of Kaymakchalan, Monastir and Kaymakchalan on the Allied side: the heights are placed by the sources\' "a few kilometres north", and the line between them is inferred', [[20.85, 41.05], [21.05, 41.07], [21.20, 41.10], [21.33, 41.11], [21.45, 41.13], [21.60, 41.17], [21.72, 41.15], [21.85, 41.08], [21.97, 41.02]]);
const MON_REG = z.region(MON_E, z.est('closes the strip through Greece and Albania', [end(MON_E), [22.0, 40.6], [20.8, 40.6], [20.85, 41.05]]));

const AH_OCC_SERBIA = z.inter(SERBIA_1913, WEST_REG);
const BG_OCC_1915 = z.diff(SERBIA_1913, WEST_REG);
const SERBIA_MONASTIR = z.inter(BG_OCC_1915, MON_REG);
const BG_OCC_1916 = z.diff(BG_OCC_1915, MON_REG);
const AH_OCC_1916 = U(AH_OCC_SERBIA, MONTENEGRO_1913);

// ===============================================================================================================
// The zones
const P = {
  vienna: [16.37, 48.21], zagreb: [15.98, 45.81], sarajevo: [18.41, 43.86], mostar: [17.81, 43.34], trieste: [13.77, 45.65], trento: [11.12, 46.07], bolzano: [11.35, 46.50], riva: [10.84, 45.89], cortina: [12.14, 46.54], tarvisio: [13.58, 46.50], gorizia: [13.62, 45.94], kotor: [18.77, 42.42], budva: [18.84, 42.29], timisoara: [21.23, 45.75], novisad: [19.84, 45.25], cluj: [23.59, 46.77], ljubljana: [14.51, 46.05], ruma: [19.82, 45.01], pancevo: [20.64, 44.87], caporetto: [13.55, 46.25],
  rome: [12.50, 41.90], venice: [12.33, 45.44], udine: [13.24, 46.06], palermo: [13.36, 38.12], cividale: [13.43, 46.09], milan: [9.19, 45.46], treviso: [12.24, 45.67], bassano: [11.73, 45.77], belluno: [12.22, 46.14], feltre: [11.91, 46.02], pordenone: [12.66, 45.96], vittorioveneto: [12.30, 45.99], vicenza: [11.55, 45.55],
  belgrade: [20.46, 44.82], nis: [21.90, 43.32], kragujevac: [20.91, 44.01], vranje: [21.90, 42.55], pirot: [22.59, 43.15], sabac: [19.69, 44.75], loznica: [19.22, 44.53], valjevo: [19.89, 44.27], zajecar: [22.29, 43.90], novipazar: [20.51, 43.14], pristina: [21.17, 42.67], prizren: [20.74, 42.21], skopje: [21.43, 42.00], bitola: [21.33, 41.03], ohrid: [20.80, 41.12], stip: [22.20, 41.74], kocani: [22.41, 41.92], debar: [20.52, 41.52], prilep: [21.55, 41.35], veles: [21.78, 41.72], kaymakchalan: [21.81, 40.96],
  pec: [20.29, 42.66], djakova: [20.43, 42.38], cetinje: [18.92, 42.39], podgorica: [19.26, 42.44], niksic: [18.94, 42.77], antivari: [19.10, 42.09], pljevlja: [19.36, 43.36], bijelopolje: [19.75, 43.04], plav: [19.95, 42.60],
  sofia: [23.32, 42.70], plovdiv: [24.75, 42.15], xanthi: [24.88, 41.14], strumica: [22.64, 41.44], tsaribrod: [22.78, 43.02], bosilegrad: [22.47, 42.50], kyustendil: [22.69, 42.28], blagoevgrad: [23.10, 42.02], vidin: [22.88, 43.99],
  athens: [23.73, 37.98], salonika: [22.94, 40.64], janina: [20.85, 39.67], kavala: [24.40, 40.94], corfu: [19.92, 39.62], larissa: [22.42, 39.64], florina: [21.41, 40.78],
  scutari: [19.51, 42.07], durazzo: [19.45, 41.32], valona: [19.49, 40.47], tirana: [19.82, 41.33], korce: [20.78, 40.62], gjirokaster: [20.14, 40.08], elbasan: [20.08, 41.11], berat: [19.95, 40.70], saseno: [19.28, 40.50],
};
// The slivers two outlines of one border leave between them, such as the Drina of Natural Earth's rivers and its
// countries: each part or hole of a zone thinner than some 30 m, or under 2 hectares, is dropped before the zone is
// written. It takes land away and never adds any.
function tidy(shape) {
  const g = shape.geometry, polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  const ok = r => { if (new Set(r.map(c => `${c[0].toFixed(4)},${c[1].toFixed(4)}`)).size < 4) return false; const a = T.area(T.polygon([r])), per = T.length(T.lineString(r), { units: 'meters' }); return a > 20000 && 2 * a / per > 30; };
  const kept = polys.filter(p => ok(p[0])).map(p => [p[0], ...p.slice(1).filter(ok)]);
  shape.geometry = kept.length === 1 ? { type: 'Polygon', coordinates: kept[0] } : { type: 'MultiPolygon', coordinates: kept };
  return shape;
}
const pick = (...ks) => Object.fromEntries(ks.map(k => { if (!P[k]) throw new Error(`no place ${k}`); return [k, P[k]]; }));
const Z = (id, family, name, shape, inside, outside) => z.zone(id, { family, name }, tidy(z.inter(shape, EXTENT)), { inside: pick(...inside), outside: pick(...outside) });

// the two empires of the Italian front
Z('austria-hungary-1914', 'austria-hungary', 'Austria-Hungary', AH_1914, ['zagreb', 'sarajevo', 'mostar', 'trieste', 'trento', 'bolzano', 'riva', 'cortina', 'tarvisio', 'gorizia', 'caporetto', 'ljubljana', 'kotor', 'budva', 'timisoara', 'novisad', 'ruma', 'pancevo', 'cluj'], ['vienna', 'venice', 'udine', 'cividale', 'belgrade', 'sabac', 'loznica', 'cetinje', 'pljevlja', 'antivari']);
Z('italy-1914', 'italy', 'Italy', ITALY_1914, ['rome', 'milan', 'venice', 'udine', 'cividale', 'palermo', 'belluno'], ['trento', 'trieste', 'gorizia', 'bolzano', 'riva', 'cortina', 'tarvisio', 'caporetto']);
Z('italy-1917', 'italy', 'Italy', ITALY_1917, ['rome', 'milan', 'venice', 'treviso', 'bassano', 'vicenza'], ['udine', 'belluno', 'feltre', 'pordenone', 'vittorioveneto', 'trento']);
Z('austria-hungary-occupied-venetia', 'austria-hungary-occupied', 'Held by Austria-Hungary', VENETIA, ['udine', 'belluno', 'feltre', 'pordenone', 'vittorioveneto', 'cividale'], ['venice', 'treviso', 'bassano', 'vicenza', 'trento', 'gorizia']);
// Serbia
Z('serbia-1914', 'serbia', 'Serbia', SERBIA_1913, ['belgrade', 'nis', 'kragujevac', 'sabac', 'loznica', 'valjevo', 'vranje', 'pirot', 'novipazar', 'pristina', 'prizren', 'skopje', 'bitola', 'ohrid', 'stip', 'kocani', 'debar'], ['novisad', 'ruma', 'pancevo', 'sarajevo', 'pec', 'djakova', 'strumica', 'tsaribrod', 'bosilegrad', 'pljevlja', 'salonika', 'scutari']);
Z('serbia-monastir-1916', 'serbia', 'Serbia', SERBIA_MONASTIR, ['bitola'], ['prilep', 'ohrid', 'florina', 'skopje']);
Z('austria-hungary-occupied-serbia-1915', 'austria-hungary-occupied', 'Held by Austria-Hungary', AH_OCC_SERBIA, ['belgrade', 'sabac', 'valjevo', 'kragujevac', 'novipazar'], ['nis', 'zajecar', 'pristina', 'skopje', 'pec', 'cetinje', 'sarajevo']);
Z('austria-hungary-occupied-1916', 'austria-hungary-occupied', 'Held by Austria-Hungary', AH_OCC_1916, ['belgrade', 'kragujevac', 'novipazar', 'cetinje', 'podgorica', 'pljevlja', 'pec'], ['nis', 'skopje', 'pristina', 'kotor', 'scutari']);
Z('bulgaria-occupied-serbia-1915', 'bulgaria-occupied', 'Held by Bulgaria', BG_OCC_1915, ['nis', 'zajecar', 'vranje', 'pristina', 'skopje', 'bitola', 'prilep', 'stip'], ['belgrade', 'kragujevac', 'strumica', 'sofia', 'florina']);
Z('bulgaria-occupied-serbia-1916', 'bulgaria-occupied', 'Held by Bulgaria', BG_OCC_1916, ['nis', 'skopje', 'prilep', 'veles', 'ohrid'], ['bitola', 'kaymakchalan', 'belgrade', 'strumica']);
// the other Balkan states
Z('montenegro-1914', 'montenegro', 'Montenegro', MONTENEGRO_1913, ['cetinje', 'podgorica', 'niksic', 'antivari', 'pljevlja', 'bijelopolje', 'plav', 'pec', 'djakova'], ['kotor', 'budva', 'scutari', 'prizren', 'novipazar']);
Z('bulgaria-1914', 'bulgaria', 'Bulgaria', BULGARIA_1914, ['sofia', 'plovdiv', 'xanthi', 'strumica', 'tsaribrod', 'bosilegrad', 'kyustendil', 'blagoevgrad', 'vidin'], ['nis', 'pirot', 'skopje', 'stip', 'kocani', 'kavala', 'salonika']);
Z('greece-1914', 'greece', 'Greece', GREECE_1914, ['athens', 'salonika', 'janina', 'kavala', 'corfu', 'larissa', 'florina'], ['xanthi', 'bitola', 'strumica', 'korce', 'gjirokaster']);
Z('albania-1913', 'albania', 'Albania', ALBANIA, ['scutari', 'durazzo', 'valona', 'tirana', 'korce', 'gjirokaster', 'elbasan'], ['debar', 'djakova', 'prizren', 'janina', 'ohrid']);
Z('albania-1914', 'albania', 'Albania', z.diff(ALBANIA, NEP_REG, VALONA), ['scutari', 'durazzo', 'tirana', 'elbasan', 'berat'], ['valona', 'saseno', 'korce', 'gjirokaster', 'debar']);
Z('albania-1915', 'albania', 'Albania', z.diff(ALBANIA, VALONA), ['scutari', 'durazzo', 'tirana', 'korce', 'gjirokaster', 'berat'], ['valona', 'saseno', 'debar', 'janina']);
Z('italy-valona-1914', 'italy-occupied', 'Held by Italy', VALONA, ['valona', 'saseno'], ['durazzo', 'berat', 'gjirokaster']);
Z('greece-northern-epirus', 'greece-occupied', 'Held by Greece', NEPIRUS, ['korce', 'gjirokaster'], ['valona', 'berat', 'tirana', 'janina', 'elbasan']);

z.write();
