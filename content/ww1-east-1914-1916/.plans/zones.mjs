// The zones of ww1-east-1914-1916 on the map's box [12.0, 42.5, 33.0, 60.5] (map-design.yaml): the five states in
// their borders of 1914, and the land that changed hands drawn on top of them in three families of their own,
// russia-occupied, central-powers-occupied and romania-occupied. Run from the repo root:
//   node content/ww1-east-1914-1916/.plans/zones.mjs
// It writes content/ww1-east-1914-1916/shared/zones/<id>.geojson and the manifest .plan/ground.yaml.
//
// How it is drawn.
// - The states. No claim gives a border of 1914: the map design draws them as a reconstruction, and its notes say
//   they may start from ww1-road-to-war's zones of the same borders. The lines of the three empires (Prussia and
//   Russia, Russia and Galicia, the Carpathian crest) are drawn here with the same points as there, so the two
//   stories show one border; every other edge is a country of Natural Earth, a border of today.
// - The land held. Each occupied zone is the whole of its family's land at one date, cut out of the state's land by
//   a line: along a river where a claim names it (the San, the Dunajec, the Bzura, the Pilica, the Dvina, the Styr,
//   the Siret), through places where a claim names them, and else an estimate that says from what it is inferred.
//   Galicia and the Bukovina are the Austro-Hungarian land north and east of the crest, less Transcarpathia, which
//   was Hungarian; their line with each other is the regions of Chernivtsi and Suceava of today.
// - The Herța land, Romanian in 1914 though Ukrainian today, is cut from Ukraine along the Prut and given to Romania.
// - The rivers and lakes no server gave (the Biała, the Rawka, the Nida, the Angerapp, the Stokhid, the Tanew,
//   the Masurian Lakes, Lake Narotch) are estimates in few points, each saying so.
import { draw } from '../../../scripts/zones-lib.mjs';
const STORY = 'ww1-east-1914-1916';
const z = draw(STORY);
// A scratch run, never written: it only takes the course of a fetched feature or the outline of a fetched region,
// for an est line that follows it where no claim names that feature as a border.
const scratch = draw(STORY, { out: '/dev/null/never-written', manifest: '/dev/null/never-written' });
const T = z.turf;
const end = l => l.points.at(-1);
const C = n => z.country(n);
const U = (...s) => z.union(...s);
const only = (f, ...names) => ({ ...f, list: f.list.filter(x => names.includes(x.properties.name)) });
// the map's box (map-design.yaml): every zone is cut by it, and it is no border
const EXTENT = z.mask([[12.0, 42.5], [33.0, 42.5], [33.0, 60.5], [12.0, 60.5]]);
// a region of today, fetched, as est lines round its outline: no claim names the region
function regionOf(name, why) {
  const g = scratch.area('090.13', scratch.feature(name)).geometry;   // scratch only: the claim id is never written
  const rings = g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map(p => p[0]);
  z.feature(name);
  return U(...rings.map(r => z.region(z.est(why, T.simplify(T.lineString(r), { tolerance: 0.003, highQuality: true }).geometry.coordinates))));
}

// ===============================================================================================================
// The lines of the three empires, 1815 to 1914 (the points of ww1-road-to-war's generator)
const G_RU = z.est('the border of Prussia with Russia, 1815 to 1914: Memel, Tilsit, Lyck, Soldau, Thorn and Ostrowo Prussian, Tauroggen, Suwałki, Mława, Kalisz and Częstochowa Russian, down the Drwęca and the Prosna to the corner of the three empires at Myslowitz; the map design draws the German border of 1914 as a reconstruction, and no claim gives it', [[21.07, 55.87], [21.30, 55.82], [21.60, 55.65], [21.90, 55.45], [22.15, 55.25], [22.45, 55.12], [22.84, 55.06], [22.86, 54.78], [22.80, 54.55], [22.79, 54.36], [22.62, 54.22], [22.65, 54.05], [22.62, 53.88], [22.48, 53.72], [22.15, 53.55], [21.90, 53.43], [21.50, 53.33], [21.00, 53.25], [20.65, 53.22], [20.38, 53.18], [20.15, 53.15], [19.95, 53.15], [19.65, 53.18], [19.40, 53.22], [19.20, 53.15], [19.05, 53.10], [18.90, 52.98], [18.82, 52.90], [18.65, 52.80], [18.45, 52.72], [18.33, 52.62], [18.20, 52.48], [18.00, 52.38], [17.83, 52.30], [17.70, 52.18], [17.85, 51.98], [18.02, 51.76], [18.13, 51.55], [18.17, 51.30], [18.38, 51.10], [18.55, 50.98], [18.80, 50.78], [19.02, 50.55], [19.05, 50.40], [19.10, 50.30], [19.17, 50.24]]);
const AH_PRUSSIA = z.est('the border of Prussian with Austrian Silesia, down the Przemsza and the Vistula and across to the Oder at Oderberg, Pless Prussian, Auschwitz and Bielitz Austrian; no claim gives it', [end(G_RU), [19.20, 50.05], [19.00, 49.97], [18.78, 49.93], [18.55, 49.93], [18.33, 49.92]]);
const RU_AH = z.est('the border of Russia with Galicia and the Bukovina, 1846 to 1914: north of Cracow, down the Vistula to the San, along the Tanew to the Bug by Sokal, past Brody to the Zbruch, and down it to the Dniester and across to the Prut, Sandomierz, Tomaszów, Radziwiłłów and Chotin Russian, Cracow, Sokal, Brody and Czernowitz Austrian; the map design draws the empires\' borders as a reconstruction, and no claim gives it', [end(G_RU), [19.45, 50.26], [19.80, 50.20], [20.10, 50.14], [20.38, 50.13], [20.70, 50.22], [20.95, 50.32], [21.30, 50.42], [21.55, 50.52], [21.80, 50.68], [21.92, 50.60], [22.10, 50.55], [22.40, 50.48], [22.75, 50.42], [23.10, 50.38], [23.45, 50.38], [23.80, 50.40], [24.10, 50.42], [24.25, 50.55], [24.50, 50.35], [24.85, 50.25], [25.18, 50.13], [25.45, 49.95], [25.75, 49.82], [26.00, 49.70], [26.12, 49.53], [26.08, 49.25], [26.15, 48.95], [26.27, 48.56], [26.32, 48.40], [26.27, 48.24]]);
const CARP = z.est('the border of the Bukovina and Transylvania with Moldavia and Wallachia, on the crest of the Carpathians to the Danube at Orsova: Suceava, Câmpulung, Borsec, Brețcu, Brașov, Petroșani and Orsova Austro-Hungarian, Herța, Fălticeni, Bicaz, Sinaia and Târgu Jiu Romanian; the map design draws it as a reconstruction, and no claim gives it', [end(RU_AH), [26.15, 48.12], [26.12, 47.95], [26.22, 47.75], [26.28, 47.66], [26.10, 47.50], [25.85, 47.40], [25.55, 47.30], [25.32, 47.15], [25.60, 46.95], [25.95, 46.75], [26.05, 46.55], [26.25, 46.38], [26.42, 46.20], [26.45, 46.00], [26.30, 45.78], [26.15, 45.58], [25.85, 45.45], [25.58, 45.49], [25.30, 45.42], [24.90, 45.40], [24.55, 45.40], [24.27, 45.48], [23.90, 45.38], [23.50, 45.33], [23.27, 45.36], [22.95, 45.25], [22.70, 45.10], [22.55, 44.92], [22.47, 44.68]]);
const GREG = z.region(G_RU, AH_PRUSSIA, z.est('closes the Prussian side through Moravia, Saxony and the Baltic: the borders of today cut it', [end(AH_PRUSSIA), [18.0, 49.5], [15.5, 50.0], [14.0, 50.6], [14.0, 55.5], [20.5, 56.2], [21.07, 55.87]]));
const AHREG = z.region(z.back(AH_PRUSSIA), RU_AH, CARP, z.est('closes the Austro-Hungarian side through Serbia, Hungary and Moravia: the borders of today cut it', [end(CARP), [22.3, 44.3], [20.5, 44.3], [17.0, 47.0], [18.0, 49.5], [18.33, 49.92]]));

// Vojvodina, Hungarian to 1918: Serbia ends on the Sava and the Danube
const SAVA_DANUBE = z.est('the Sava and the Danube from the mouth of the Drina to Bazias, Serbia\'s border with Hungary in 1914: Šabac, Belgrade and Smederevo Serbian, Zemun and Pančevo Hungarian; the map design draws Austria-Hungary as a reconstruction, and no claim gives it', [[19.33, 44.92], [19.55, 44.92], [19.72, 44.77], [19.95, 44.70], [20.22, 44.67], [20.38, 44.78], [20.47, 44.83], [20.62, 44.85], [20.80, 44.80], [20.95, 44.68], [21.15, 44.75], [21.38, 44.81]]);
const VOJREG = z.region(SAVA_DANUBE, z.est('closes the Hungarian side through Romania, Hungary and Croatia', [end(SAVA_DANUBE), [21.6, 45.3], [21.0, 46.3], [19.0, 46.3], [18.9, 45.0], [19.33, 44.92]]));
// The Austrian lands of Italy as far as the box goes: Görz and Trieste
const AUSIT_E = z.est('the Austro-Italian border of 1866 from the Carnic Alps to the sea west of Grado, Tarvisio, Cormons, Cervignano and Grado Austrian, Cividale and Palmanova Italian; the map design draws it as a reconstruction, and no claim gives it', [[12.0, 46.62], [12.45, 46.68], [12.9, 46.62], [13.30, 46.52], [13.45, 46.36], [13.55, 46.20], [13.55, 46.05], [13.47, 45.97], [13.40, 45.90], [13.35, 45.82], [13.22, 45.70]]);
const AUSIT_REG = z.region(AUSIT_E, z.est('closes the Austrian side through the Adriatic, Slovenia and Austria', [end(AUSIT_E), [13.6, 45.45], [15.0, 45.4], [15.0, 48.0], [12.0, 48.0], [12.0, 46.62]]));
// Southern Dobruja, Romanian from 1913: Turtucaia a Romanian fortress (090.13)
const DOB_LINE = z.est('the Romanian–Bulgarian border of 1913 from the Danube just above Turtucaia to the Black Sea south of Balchik, Turtucaia, Silistra, Dobrich and Balchik Romanian (090.13 has Turtucaia a Romanian fortress), Ruse and Varna Bulgarian; no claim gives the line', [[26.45, 44.06], [26.70, 43.97], [27.40, 43.70], [28.12, 43.37]]);
const SDOB_REG = z.region(DOB_LINE, z.est('closes southern Dobruja through the Black Sea and Romania', [end(DOB_LINE), [29.0, 43.6], [28.6, 44.4], [26.45, 44.3], [26.45, 44.06]]));
// Bulgaria's Western Outlands of Tsaribrod and Bosilegrad, Bulgarian until 1919
const CARIB_E = z.est('the Serbo-Bulgarian border of 1878 to 1919 west of Tsaribrod, which was Bulgarian; no claim gives it', [[22.75, 43.20], [22.62, 43.12], [22.55, 43.02], [22.62, 42.92], [22.80, 42.88]]);
const BOSIL_E = z.est('the Serbo-Bulgarian border of 1878 to 1919 west of Bosilegrad, which was Bulgarian; no claim gives it', [[22.55, 42.62], [22.40, 42.55], [22.35, 42.42], [22.40, 42.32]]);
const OUTL_REG = U(z.region(CARIB_E, z.est('closes Tsaribrod through Bulgaria', [end(CARIB_E), [23.1, 43.0], [22.95, 43.25], [22.75, 43.20]])),
  z.region(BOSIL_E, z.est('closes Bosilegrad through Bulgaria', [end(BOSIL_E), [22.8, 42.3], [22.8, 42.65], [22.55, 42.62]])));
// The Herța land, Romanian until 1940 (Brusilov_offensive.wiki:72 has a Russian patrol interned at Herța in June 1916,
// in Romanian territory): the land of Ukraine of today south of the Prut and east of the Bukovina
const PRUT_H = z.est('the Prut from the end of the Russo-Austrian border down to the corner of Moldova of today, the line of Romania with Bessarabia in 1914: Herța Romanian, Novoselytsia Russian; no claim names the river as a line', scratch.src('090.13', only(scratch.feature('prut'), 'Prut'), end(RU_AH), [26.63, 48.26]).points);
z.feature('prut');
const HERTA_REG = z.region(PRUT_H, z.est('closes the Herța land through Moldova, Romania and the Bukovina', [end(PRUT_H), [26.75, 48.0], [26.0, 48.0], [26.0, 48.24], end(RU_AH)]));
const HERTA = z.diff(z.inter(C('Ukraine'), HERTA_REG), AHREG);

// ===============================================================================================================
// The states of 1914
const GER_EAST = z.inter(U(C('Poland'), C('Lithuania'), C('Russia')), GREG);
const GERMANY = z.inter(U(C('Germany'), GER_EAST), EXTENT);
const RUSSIA = z.inter(U(
  z.diff(C('Russia'), GREG), C('Finland'), C('Åland'), C('Estonia'), C('Latvia'), z.diff(C('Lithuania'), GREG), C('Belarus'),
  z.diff(C('Ukraine'), AHREG, HERTA_REG), C('Moldova'), z.diff(C('Poland'), GREG, AHREG)), EXTENT);
const AH = z.inter(U(C('Austria'), C('Czechia'), C('Slovakia'), C('Hungary'), C('Slovenia'), C('Croatia'), C('Bosnia and Herz.'),
  z.inter(U(C('Poland'), C('Ukraine'), C('Romania')), AHREG), z.inter(C('Serbia'), VOJREG), z.inter(C('Italy'), AUSIT_REG)), EXTENT);
const ROMANIA = U(z.diff(C('Romania'), AHREG), HERTA, z.inter(C('Bulgaria'), SDOB_REG));
const BULGARIA = z.inter(U(z.diff(C('Bulgaria'), SDOB_REG), z.inter(C('Serbia'), OUTL_REG)), EXTENT);

// Galicia and the Bukovina: the Austro-Hungarian land of Poland and Ukraine less Transcarpathia, which was
// Hungarian; the Bukovina is the Austro-Hungarian land of the regions of Chernivtsi and Suceava of today
const ZAK = regionOf('zakarpattia', 'Transcarpathia of today, Hungarian in 1914, by its outline: it parts Galicia from Hungary along the Carpathian crest, and no claim gives that line');
const BUK_REG = U(regionOf('chernivtsi', 'the region of Chernivtsi of today, by its outline: with Suceava it holds the Bukovina, whose line with Galicia no claim gives'),
  regionOf('suceava', 'the county of Suceava of today, by its outline: with Chernivtsi it holds the Bukovina, whose line with Moldavia is the Carpathian border drawn above'));
const BUKOVINA = z.inter(AHREG, BUK_REG);
const GALICIA = z.diff(z.inter(U(C('Poland'), C('Ukraine')), AHREG), ZAK, BUK_REG);
const TRANSYLVANIA = z.diff(z.inter(C('Romania'), AHREG), BUK_REG);

// ===============================================================================================================
// The land the Russians held
const PRZ = z.town('the fortress of Przemyśl, besieged and holding out (020.33, 030.33): no source gives the ring of its forts', [22.77, 49.78], 12);
const SAN = z.src('020.29', only(z.feature('san'), 'San'), [21.84, 50.74], [22.86, 49.03]);   // from its mouth up to its source
const EAST_SAN = z.region(SAN, z.est('closes the land east of the San through Hungary, the Bukovina and Russia', [end(SAN), [23.5, 48.0], [27.5, 48.0], [27.5, 51.0], [21.84, 51.0], [21.84, 50.74]]));
const DUNAJEC = z.src('030.31', z.feature('dunajec'), [20.73, 50.24], [20.04, 49.17]);   // from its mouth up to the Tatra
const EAST_DUNAJEC = z.region(DUNAJEC, z.est('closes the land east of the Dunajec through Hungary, Romania and Russia', [end(DUNAJEC), [20.0, 47.5], [27.5, 47.5], [27.5, 51.0], [20.73, 51.0], [20.73, 50.24]]));
// late September 1914: the Dunajec and the Biała, and the edge of the foothills
const DUN_LOW = z.src('020.32', z.feature('dunajec'), [20.73, 50.24], [20.93, 50.06]);   // from its mouth up to the Biała
const BIALA = z.est('the Biała from its mouth on the Dunajec by Tarnów up to the hills below Grybów: 020.32 names it as the line the Austro-Hungarian armies went back to, and no server gave its course', [end(DUN_LOW), [20.98, 49.88], [21.02, 49.68], [21.00, 49.52]]);
const FOOTHILLS = z.est('the edge of the Carpathian foothills, into which the Austro-Hungarian armies went back (020.32): Gorlice, Krosno and Sanok behind it, Przemyśl, Sambor and Stryj before it; no source draws the line', [end(BIALA), [21.40, 49.60], [21.90, 49.60], [22.30, 49.50], [22.80, 49.40], [23.30, 49.20], [23.80, 49.00], [24.30, 48.75], [24.80, 48.45], [25.20, 48.20]]);
const EAST_FOOT = z.region(DUN_LOW, BIALA, FOOTHILLS, z.est('closes the land north of the foothills through the Bukovina and Russia', [end(FOOTHILLS), [26.5, 48.0], [26.5, 51.0], [20.73, 51.0], [20.73, 50.24]]));
// East Prussia east of the Angerapp and the Masurian Lakes (030.34)
const ANGERAPP = z.est('the Angerapp from Insterburg up to Lake Mamry, and the chain of the Masurian Lakes south to Lake Śniardwy and on to the frontier: 030.34 names them as the German line of the winter, and no server gave their course; from the frontier on the Niemen to Insterburg no source gives the line', [[22.15, 55.25], [21.85, 54.85], [21.80, 54.63], [21.78, 54.45], [21.75, 54.25], [21.78, 54.05], [21.65, 53.80], [21.75, 53.60], [21.90, 53.43]]);
const EAST_ANG = z.region(ANGERAPP, z.est('closes East Prussia east of the Angerapp through Russia', [end(ANGERAPP), [23.5, 53.4], [23.5, 55.5], [22.15, 55.25]]));
// the Kolomea corner: Kolomea and Czernowitz lost on 18 February 1915 (040.4), Stanislau Russian (040.5)
const KOL_LINE = z.est('the line between Stanislau, which no source has taken (040.5), and Kolomea, lost on 18 February 1915 (040.4), from the Carpathian crest to the Zbruch: no source gives it', [[24.20, 48.35], [24.60, 48.65], [24.95, 48.80], [25.50, 48.80], [26.00, 48.70], [26.40, 48.60]]);
const KOLOMEA = z.region(KOL_LINE, z.est('closes the Kolomea corner through the Bukovina and Hungary', [end(KOL_LINE), [26.4, 47.5], [24.2, 47.5], [24.20, 48.35]]));
// June 1915: the Tanew and the Gródek lakes (050.24)
const GRODEK = z.est('the Russian line of early June 1915, from the Tanew, towards which the Third Army stood back, by the Gródek lakes before Lemberg, where the Eighth Army held (050.24); no server gave the Tanew or the lakes, and the south end to the Dniester and on to the crest is a reconstruction', [[23.20, 50.38], [23.45, 50.10], [23.60, 49.80], [23.75, 49.55], [24.10, 49.25], [24.30, 49.00], [24.40, 48.60], [24.40, 48.20]]);
const EAST_GRODEK = z.region(GRODEK, z.est('closes the land east of the line through Hungary and Russia', [end(GRODEK), [24.4, 47.5], [27.0, 47.5], [27.0, 51.0], [23.2, 51.0], [23.20, 50.38]]));
// July 1915 to May 1916: the Tarnopol bridgehead (070.6, 070.24)
const TARN = z.est('the west edge of the Russian ground about Tarnopol, the bridgehead of 070.6 and 070.24: how far west it ran no source gives, and it is drawn some 15 km west of the town, from the frontier south of Brody to the Dniester', [[25.35, 50.03], [25.40, 49.70], [25.42, 49.40], [25.60, 49.00], [25.75, 48.70]]);
const EAST_TARN = z.region(TARN, z.est('closes the Tarnopol ground through the Bukovina and Russia', [end(TARN), [26.6, 48.5], [26.6, 50.3], [25.35, 50.3], [25.35, 50.03]]));
// August 1916: by Brody, Stanislau, Kolomea and Kimpolung (080.37, 080.27)
const BRODY_N = z.est('from the frontier to Brody, taken on 28 July 1916 (080.37): no source gives the line', [[24.95, 50.22], [25.08, 50.08]]);
const BRODY_ST = z.est('from Brody, taken on 28 July 1916, to Stanislau, taken on 10 and 11 August (080.37): the claim names the two towns and no line between them, drawn straight some 5 km west of both so that they stand on the Russian side', [[25.08, 50.08], [24.63, 48.92]]);
const ST_KOL = z.est('from Stanislau, taken on 10 and 11 August 1916 (080.37), to Kolomea, on the line of the end of June (080.27): drawn straight some 5 km west of both, so that they stand on the Russian side', [[24.63, 48.92], [24.97, 48.53]]);
const KOL_KIM = z.est('the line through Kolomea and Kimpolung that the Russians held by the end of June 1916 (080.27), drawn some 5 km west of the two towns so that both stand on the Russian side: the claim names the towns, not where the line ran by them', [[24.97, 48.53], [25.48, 47.53]]);
const KIM_PASS = z.est('from Kimpolung to the Carpathian passes, towards which the Russians pushed (080.27): no source gives the line', [[25.48, 47.53], [25.32, 47.20]]);
const EAST_AUG = z.region(BRODY_N, BRODY_ST, ST_KOL, KOL_KIM, KIM_PASS, z.est('closes the land east of the line through Moldavia and Russia', [end(KIM_PASS), [26.5, 46.9], [27.5, 47.0], [27.5, 50.5], [24.95, 50.5], [24.95, 50.22]]));

const RO_SEP_1914 = z.diff(z.inter(GALICIA, EAST_SAN), PRZ);
const RO_LATE_SEP_1914 = z.diff(z.inter(GALICIA, EAST_FOOT), PRZ);
const RO_DEC_1914 = U(z.diff(z.inter(U(GALICIA, BUKOVINA), EAST_DUNAJEC), PRZ), z.inter(GERMANY, EAST_ANG));
const RO_MAR_1915 = z.diff(z.inter(GALICIA, EAST_DUNAJEC), KOLOMEA);
const RO_MAY_1915 = z.diff(z.inter(GALICIA, EAST_SAN), KOLOMEA);
const RO_JUN_1915 = z.diff(z.inter(GALICIA, EAST_GRODEK), KOLOMEA);
const RO_1915 = z.inter(GALICIA, EAST_TARN);
const RO_JUN_1916 = U(RO_1915, BUKOVINA);
const RO_AUG_1916 = z.inter(U(GALICIA, BUKOVINA), EAST_AUG);

// ===============================================================================================================
// The land the Central Powers held
// December 1914: west of the Bzura, the Rawka, the Pilica and the Nida (030.31)
const VISTULA_W = z.est('the Vistula from the German frontier below Nieszawa up to the mouth of the Bzura: the north edge of the land held at the end of 1914, which no claim gives; the land north of the river is left Russian', [[18.85, 52.85], [19.05, 52.70], [19.30, 52.60], [19.70, 52.52], [20.20, 52.38]]);
const BZURA = z.src('030.31', only(z.feature('bzura'), 'Bzura'), [20.20, 52.38], [20.13, 52.20]);   // from its mouth up to the Rawka
const RAWKA = z.est('the Rawka from its mouth on the Bzura up past Rawa to its source: 030.31 names it as the Russian line, and no server gave its course', [end(BZURA), [20.15, 52.05], [20.20, 51.90], [20.25, 51.76], [20.20, 51.60]]);
const TO_PILICA = z.est('from the head of the Rawka across to the Pilica below Tomaszów: 030.31 runs the line south from the one river to the other, and no source gives where', [end(RAWKA), [20.05, 51.50]]);
const PILICA = z.src('030.31', only(z.feature('pilica'), 'Pilica'), [20.05, 51.50], [19.70, 50.80]);   // up the Pilica past Sulejów
const NIDA = z.est('from the upper Pilica to the Nida and down it past Pińczów to its mouth on the Vistula at the Galician frontier: 030.31 names the Nida, and no server gave its course', [end(PILICA), [20.05, 50.70], [20.40, 50.60], [20.55, 50.45], [20.75, 50.30]]);
const WEST_PL = z.region(VISTULA_W, BZURA, RAWKA, TO_PILICA, PILICA, NIDA, z.est('closes Russian Poland west of the line through Galicia and Germany', [end(NIDA), [20.75, 50.0], [17.5, 50.0], [17.5, 53.0], [18.85, 53.0], [18.85, 52.85]]));
const CP_DEC_1914 = z.inter(RUSSIA, WEST_PL);

// August 1915: west of the Narew and the Vistula with Warsaw, the land between the Vistula and the Bug, western Courland
const NOVO = z.town('the fortress of Novogeorgievsk, holding out to 20 August 1915 (060.25): no source gives the ring of its forts', [20.70, 52.43], 10);
const LOMZA = z.est('from the East Prussian frontier south to the Narew at Łomża: no source gives the line', [[22.15, 53.50], [22.07, 53.18]]);
const NAREW = z.est('the Narew from Łomża down to Serock: the map design draws the land west of it as held in August 1915, by Warsaw (060.21), and no claim names the river as a line', scratch.src('060.21', only(scratch.feature('narew'), 'Narew'), [22.07, 53.18], [21.09, 52.51]).points);
const BUG = z.est('the Bug from Serock up past Brest-Litovsk to the Galician frontier: the map design draws the land between the Vistula and the Bug as held in August 1915, with Ivangorod, Lublin and Chełm (060.19, 060.20, 060.23), and no claim names the river as a line; Brest, on its east bank, held to 25 August (060.30)', scratch.src('060.23', only(scratch.feature('bug'), 'Bug'), [21.09, 52.51], [24.15, 50.45]).points);
z.feature('narew'); z.feature('bug');
const WEST_BUG = z.region(LOMZA, NAREW, BUG, z.est('closes the land west of the Bug and the Narew through Galicia, Germany and East Prussia', [end(BUG), [24.2, 50.0], [17.5, 50.0], [17.5, 54.0], [22.15, 54.0], [22.15, 53.50]]));
const COURLAND_W = z.est('the edge of western Courland held from May 1915 with Libau (060.16): from the coast between Libau and Windau to the East Prussian frontier; no source gives the line', [[21.35, 56.90], [21.70, 56.70], [22.00, 56.40], [22.10, 56.00], [21.90, 55.45]]);
const COURLAND = z.region(COURLAND_W, z.est('closes western Courland through East Prussia and the Baltic', [end(COURLAND_W), [20.5, 55.5], [20.5, 56.9], [21.35, 56.90]]));
const CP_AUG_1915 = z.inter(RUSSIA, U(z.diff(WEST_BUG, NOVO), COURLAND));

// September 1915: the whole Polish salient, Courland and Lithuania to the Dvina between Uxküll and Friedrichstadt
const RIGA_BH = z.est('the edge of the Russian bridgehead south of Riga (060.12), from the Gulf of Riga west of the town round to the Dvina at Uxküll: no source gives its line', [[23.40, 57.10], [23.70, 56.95], [24.00, 56.78], [24.30, 56.72], [24.50, 56.80]]);
const DVINA_1915 = z.src('060.12', only(z.feature('daugava'), 'Daugava'), [24.50, 56.80], [25.08, 56.61]);   // Uxküll to Friedrichstadt
const SEP_EAST = z.est('the German and Austro-Hungarian line east of Kovno (17 August, 060.12), Brest-Litovsk (25 and 26 August, 060.30) and Kovel (21 August, 060.31), from the Dvina at Friedrichstadt to the Galician frontier: the map design gives it as a reconstruction, and no source gives its course', [end(DVINA_1915), [25.20, 56.00], [24.60, 55.30], [24.40, 54.50], [24.20, 53.70], [24.50, 53.00], [24.60, 52.40], [25.20, 51.80], [25.30, 51.20], [25.20, 50.60], [24.85, 50.25]]);
const WEST_SEP = z.region(RIGA_BH, DVINA_1915, SEP_EAST, z.est('closes the land west of the line through Galicia, Germany and the Baltic', [end(SEP_EAST), [22.0, 49.5], [14.0, 52.0], [14.0, 57.5], [23.4, 57.5], [23.40, 57.10]]));
const CP_SEP_1915 = z.inter(RUSSIA, WEST_SEP);

// October 1915 to June 1916: the winter line by its places (070.23, 070.24)
const WIN_N = RIGA_BH;   // round the Riga bridgehead to the Dvina: 070.23 names the bridgehead, not its line
const WIN_DV = z.src('070.23', only(z.feature('daugava'), 'Daugava'), [24.50, 56.80], [25.60, 56.55]);   // up the Dvina towards Jacobstadt
const WIN_MID = z.src('070.23', [end(WIN_DV), [25.75, 56.38], [26.05, 56.30], [26.25, 56.10], [26.25, 55.80], [26.35, 55.50], [26.55, 55.15], [26.70, 54.85], [26.60, 54.50], [26.60, 54.10], [26.30, 53.40], [26.15, 53.13], [26.20, 52.70], [26.32, 52.10]]);   // round the Jacobstadt bridgehead, west of Dvinsk, by Lake Narotch, to the Beresina, near Baranovichi and by Pinsk
const WIN_STYR = z.src('070.24', only(z.feature('styr'), 'Styr'), [26.32, 52.10], [25.40, 50.80]);   // up the Styr to Lutsk
const WIN_S = z.src('070.24', [end(WIN_STYR), [25.55, 50.70], [25.90, 50.45], [25.95, 50.15], [25.70, 49.90]]);   // east of Lutsk and Dubno to the Tarnopol bridgehead
const WEST_WIN = z.region(WIN_N, WIN_DV, WIN_MID, WIN_STYR, WIN_S, z.est('closes the land west of the winter line through Galicia, Germany and the Baltic', [end(WIN_S), [22.0, 49.5], [14.0, 52.0], [14.0, 57.5], [23.4, 57.5], [23.40, 57.10]]));
const CP_1915 = z.inter(RUSSIA, WEST_WIN);
// June to December 1916: Volhynia lost, the line on the Stokhid before Kovel (080.22, 080.34, 080.35)
const STOKHID = z.est('the Stokhid from its mouth on the Pripyat up past Kovel, on which the line held through the attacks on Kovel (080.34, 080.35), and on west of Lutsk to the Galician frontier before Vladimir-Volynsky (080.35): no server gave the river, and the south end is a reconstruction', [[25.85, 51.90], [25.55, 51.55], [25.25, 51.30], [25.00, 51.05], [24.85, 50.85], [24.60, 50.70], [24.55, 50.33]]);
const VOLHYNIA = z.region(STOKHID, z.est('closes the land Brusilov\'s armies took east of the Stokhid through Galicia and Russia', [end(STOKHID), [27.0, 50.0], [27.0, 51.92], [25.85, 51.90]]));
const CP_1916 = z.diff(CP_1915, VOLHYNIA);

// Romania, from September 1916
// The Dobruja held: southern Dobruja whole (Bulgaria of today), and north of it the land to the Danube, which holds
// the right bank only: the Danube Army first gained a footing on the north bank on 23 November (090.26)
const DOB_S = z.inter(C('Bulgaria'), SDOB_REG);
const DAN_A = z.src('090.26', z.feature('danube'), [27.27, 44.14], [27.79, 44.24]);   // down the Danube from Silistra towards Rasova
const DAN_B = z.src('090.26', z.feature('danube'), end(DAN_A), [28.02, 44.52]);   // on past Cernavodă to some 20 km north of the railway
const RCT = z.est('the Rasova–Cobadin–Tuzla line, which the Romanian–Russian Army of the Dobruja held through the battle (090.18), from the Danube above Rasova and drawn some 4 km south of the three towns so that they stand on the Romanian side: the claim names the towns, not where the line ran by them', [end(DAN_A), [27.92, 44.21], [28.22, 44.045], [28.63, 43.955], [28.75, 43.955]]);
const DOB_SEP = z.inter(ROMANIA, U(DOB_S, z.region(DAN_A, RCT, z.est('closes the Dobruja south of the Rasova–Cobadin–Tuzla line through the Black Sea and Bulgaria to the Danube east of Silistra', [end(RCT), [29.0, 43.0], [27.27, 43.0], DAN_A.points[0]]))));
const RAIL = z.src('090.22', [end(DAN_B), [28.30, 44.43], [28.66, 44.35], [28.80, 44.35]]);   // some 20 km north of the Cernavodă–Medgidia–Constanța railway, where the pursuit stopped, from the Danube to the sea
const DOB_OCT = z.inter(ROMANIA, U(DOB_S, z.region(DAN_A, DAN_B, RAIL, z.est('closes the Dobruja south of the line through the Black Sea and Bulgaria to the Danube east of Silistra', [end(RAIL), [29.0, 43.0], [27.27, 43.0], DAN_A.points[0]]))));
const OLT = z.est('the east edge of Oltenia held in late November 1916, from the Carpathians east of the Jiu valley, where Kühne\'s group came through (090.24), past Craiova, taken on 21 November (090.24), to the Danube: the front before the Argeș is a reconstruction', [[24.05, 45.40], [24.05, 44.80], [24.05, 44.30], [24.10, 43.70]]);
const OLTENIA = z.inter(ROMANIA, z.region(OLT, z.est('closes Oltenia through Bulgaria, Serbia and Transylvania', [end(OLT), [22.3, 43.7], [22.3, 45.4], [24.05, 45.40]])));
const ZIMNICEA = z.inter(ROMANIA, z.town('the bank at Zimnicea, where the Danube Army crossed on 23 November 1916 (090.26): no source gives the bridgehead\'s size', [25.37, 43.66], 15));
const SIRET_W = z.est('from the Carpathian frontier east to the Siret: 090.33 puts the new line on the Siret, and where it ran from the mountains to the river no source gives', [[26.40, 45.85], [26.90, 45.75], [27.30, 45.65]]);
const SIRET = z.src('090.33', z.feature('siret'), [27.30, 45.65], [28.03, 45.40]);   // down the Siret to its mouth
const DANUBE_E = z.est('from the mouth of the Siret down the Danube to the sea: the map design draws the Dobruja as taken to the Danube, and how much of it was taken no source gives', [end(SIRET), [28.20, 45.45], [28.80, 45.30], [29.70, 45.20]]);
const WALLACHIA = z.inter(ROMANIA, z.region(SIRET_W, SIRET, DANUBE_E, z.est('closes Wallachia and the Dobruja through the Black Sea, Bulgaria, Serbia and Transylvania', [end(DANUBE_E), [29.8, 43.5], [22.3, 43.5], [22.3, 46.0], [26.40, 46.0], [26.40, 45.85]])));

const CP_SEP_1916 = U(CP_1916, DOB_SEP);
const CP_OCT_1916 = U(CP_1916, DOB_OCT);
const CP_NOV_1916 = U(CP_1916, DOB_OCT, OLTENIA, ZIMNICEA);
const CP_DEC_1916 = U(CP_1916, WALLACHIA);

// ===============================================================================================================
// The land the Romanians held, September 1916 (090.4)
const TRANS_LINE = z.est('the edge of the Romanian advance into Transylvania in September 1916, from the Red Tower pass to the edge of Sibiu, past Făgăraș and round Brașov, taken (090.4), and north up the eastern Carpathians: no source gives a line', [[24.27, 45.48], [24.35, 45.72], [24.90, 45.88], [25.40, 46.05], [25.55, 46.40], [25.50, 46.80], [25.60, 46.95]]);
const RO_TRANS = z.inter(TRANSYLVANIA, z.region(TRANS_LINE, z.est('closes south-eastern Transylvania through Moldavia and Wallachia', [end(TRANS_LINE), [26.6, 46.6], [26.6, 45.0], [24.27, 45.0], [24.27, 45.48]])));

// ===============================================================================================================
// The zones
const P = {
  berlin: [13.40, 52.52], posen: [16.93, 52.41], konigsberg: [20.51, 54.71], memel: [21.13, 55.71], breslau: [17.04, 51.11], kattowitz: [19.02, 50.26], thorn: [18.60, 53.01], allenstein: [20.48, 53.78],
  gumbinnen: [22.19, 54.60], stalluponen: [22.57, 54.63], lyck: [22.36, 53.83],
  vienna: [16.37, 48.21], budapest: [19.04, 47.50], prague: [14.42, 50.09], trieste: [13.77, 45.65], zagreb: [15.98, 45.81], sarajevo: [18.41, 43.86], novisad: [19.84, 45.25], cluj: [23.59, 46.77], brasov: [25.60, 45.65], sibiu: [24.15, 45.79], sfantugheorghe: [25.79, 45.86],
  cracow: [19.94, 50.06], tarnow: [20.99, 50.01], rzeszow: [22.00, 50.04], gorlice: [21.16, 49.66], przemysl: [22.77, 49.78], jaroslau: [22.68, 50.02], lemberg: [24.03, 49.84], stanislau: [24.71, 48.92], kolomea: [25.04, 48.53], tarnopol: [25.59, 49.55], brody: [25.15, 50.08], czernowitz: [25.94, 48.29], herta: [26.25, 48.15], kimpolung: [25.55, 47.53], suceava: [26.25, 47.65],
  warsaw: [21.01, 52.23], lodz: [19.46, 51.76], lowicz: [19.94, 52.11], kalisz: [18.09, 51.76], radom: [21.15, 51.40], lublin: [22.57, 51.25], chelm: [23.47, 51.13], ivangorod: [21.85, 51.56], novogeorgievsk: [20.70, 52.43], siedlce: [22.27, 52.17],
  libau: [21.01, 56.51], kovno: [23.90, 54.90], brest: [23.66, 52.08], kovel: [24.72, 51.21], grodno: [23.83, 53.68], vilna: [25.28, 54.69], riga: [24.11, 56.95], dvinsk: [26.53, 55.87], minsk: [27.56, 53.90], pinsk: [26.10, 52.12], lutsk: [25.33, 50.75], dubno: [25.73, 50.42], rovno: [26.25, 50.62], vladimirvolynsky: [24.32, 50.85],
  stpetersburg: [30.31, 59.94], helsinki: [24.94, 60.17], kishinev: [28.86, 47.01], izmail: [28.83, 45.35], mogilev: [30.33, 53.90], kiev: [30.52, 50.45],
  bucharest: [26.10, 44.43], ploiesti: [26.02, 44.94], craiova: [23.80, 44.32], targujiu: [23.27, 45.04], iasi: [27.59, 47.16], galati: [28.05, 45.44], constanta: [28.63, 44.17], medgidia: [28.27, 44.25], cobadin: [28.22, 44.08], tuzla: [28.63, 43.99], rasova: [27.94, 44.25], oltenita: [26.64, 44.10], calarasi: [27.33, 44.20], fetesti: [27.83, 44.38], turtucaia: [26.61, 44.05], silistra: [27.26, 44.10], balchik: [28.16, 43.41], zimnicea: [25.37, 43.66], pitesti: [24.87, 44.86],
  sofia: [23.32, 42.70], varna: [27.91, 43.21], ruse: [25.97, 43.85], tsaribrod: [22.78, 43.02], belgrade: [20.46, 44.82],
};
// Oltenița is tested at the north of the town, [26.64, 44.10]: Natural Earth's Danube runs some 2 km north of the true
// bank there, through the town's centre, and puts that centre on the Bulgarian side.
// The slivers two outlines of one border leave between them, such as Natural Earth's countries and its regions:
// each part or hole of a zone thinner than some 30 m, or under 2 hectares, is dropped before the zone is written.
function tidy(shape) {
  const g = shape.geometry, polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  const ok = r => { if (new Set(r.map(c => `${c[0].toFixed(4)},${c[1].toFixed(4)}`)).size < 4) return false; const a = T.area(T.polygon([r])), per = T.length(T.lineString(r), { units: 'meters' }); return a > 20000 && 2 * a / per > 30; };
  const kept = polys.filter(p => ok(p[0])).map(p => [p[0], ...p.slice(1).filter(ok)]);
  shape.geometry = kept.length === 1 ? { type: 'Polygon', coordinates: kept[0] } : { type: 'MultiPolygon', coordinates: kept };
  return shape;
}
const pick = (...ks) => Object.fromEntries(ks.map(k => { if (!P[k]) throw new Error(`no place ${k}`); return [k, P[k]]; }));
const Z = (id, family, name, shape, inside, outside) => z.zone(id, { family, name }, tidy(z.inter(shape, EXTENT)), { inside: pick(...inside), outside: pick(...outside) });

// the states
Z('germany-1914', 'germany', 'German Empire', GERMANY, ['berlin', 'posen', 'konigsberg', 'memel', 'breslau', 'kattowitz', 'thorn', 'gumbinnen', 'lyck'], ['warsaw', 'cracow', 'kalisz', 'kovno', 'prague']);
Z('austria-hungary-1914', 'austria-hungary', 'Austria-Hungary', AH, ['vienna', 'budapest', 'prague', 'cracow', 'lemberg', 'czernowitz', 'trieste', 'zagreb', 'sarajevo', 'novisad', 'brasov', 'cluj', 'suceava', 'przemysl'], ['warsaw', 'kattowitz', 'belgrade', 'bucharest', 'iasi', 'kishinev', 'lublin']);
Z('russia-1914', 'russia', 'Russian Empire', RUSSIA, ['stpetersburg', 'helsinki', 'warsaw', 'lodz', 'kalisz', 'vilna', 'riga', 'kovno', 'kishinev', 'izmail', 'lutsk', 'kiev', 'mogilev'], ['herta', 'konigsberg', 'memel', 'cracow', 'lemberg', 'brody', 'czernowitz', 'iasi', 'thorn']);
Z('romania-1914', 'romania', 'Romania', ROMANIA, ['bucharest', 'iasi', 'craiova', 'constanta', 'galati', 'turtucaia', 'silistra', 'balchik', 'herta'], ['brasov', 'cluj', 'czernowitz', 'suceava', 'kishinev', 'izmail', 'varna', 'ruse']);
Z('bulgaria-1914', 'bulgaria', 'Bulgaria', BULGARIA, ['sofia', 'varna', 'ruse', 'tsaribrod'], ['turtucaia', 'silistra', 'balchik', 'bucharest', 'belgrade']);
// the land the Russians held
const RO = 'russia-occupied', RN = 'Held by Russia';
Z('russia-occupied-sep-1914', RO, RN, RO_SEP_1914, ['lemberg', 'stanislau', 'tarnopol', 'kolomea'], ['przemysl', 'rzeszow', 'tarnow', 'czernowitz', 'cracow']);
Z('russia-occupied-late-sep-1914', RO, RN, RO_LATE_SEP_1914, ['rzeszow', 'jaroslau', 'lemberg', 'stanislau', 'tarnopol'], ['przemysl', 'cracow', 'czernowitz']);
Z('russia-occupied-dec-1914', RO, RN, RO_DEC_1914, ['tarnow', 'gorlice', 'lemberg', 'czernowitz', 'kolomea', 'gumbinnen', 'stalluponen', 'lyck'], ['cracow', 'przemysl', 'konigsberg', 'allenstein']);
Z('russia-occupied-mar-1915', RO, RN, RO_MAR_1915, ['tarnow', 'przemysl', 'lemberg', 'stanislau'], ['cracow', 'kolomea', 'czernowitz', 'gumbinnen']);
Z('russia-occupied-may-1915', RO, RN, RO_MAY_1915, ['przemysl', 'lemberg', 'stanislau'], ['rzeszow', 'tarnow', 'kolomea', 'czernowitz']);
Z('russia-occupied-jun-1915', RO, RN, RO_JUN_1915, ['lemberg', 'tarnopol', 'stanislau'], ['przemysl', 'jaroslau', 'kolomea', 'czernowitz']);
Z('russia-occupied-1915', RO, RN, RO_1915, ['tarnopol'], ['lemberg', 'brody', 'stanislau', 'czernowitz']);
Z('russia-occupied-jun-1916', RO, RN, RO_JUN_1916, ['tarnopol', 'czernowitz', 'suceava'], ['lemberg', 'stanislau', 'brasov']);
Z('russia-occupied-aug-1916', RO, RN, RO_AUG_1916, ['tarnopol', 'czernowitz', 'suceava', 'brody', 'stanislau', 'kolomea', 'kimpolung'], ['lemberg', 'przemysl', 'brasov']);
// the land the Central Powers held
const CO = 'central-powers-occupied', CN = 'Held by the Central Powers';
Z('central-powers-occupied-dec-1914', CO, CN, CP_DEC_1914, ['lodz', 'lowicz', 'kalisz'], ['warsaw', 'radom', 'konigsberg', 'cracow']);
Z('central-powers-occupied-aug-1915', CO, CN, CP_AUG_1915, ['warsaw', 'lodz', 'ivangorod', 'lublin', 'chelm', 'libau'], ['novogeorgievsk', 'brest', 'kovno', 'riga', 'konigsberg', 'lemberg']);
Z('central-powers-occupied-sep-1915', CO, CN, CP_SEP_1915, ['warsaw', 'novogeorgievsk', 'brest', 'kovno', 'kovel', 'libau', 'grodno'], ['riga', 'dvinsk', 'minsk', 'rovno', 'lemberg', 'konigsberg']);
Z('central-powers-occupied-1915', CO, CN, CP_1915, ['warsaw', 'kovno', 'vilna', 'grodno', 'brest', 'kovel', 'pinsk', 'lutsk', 'dubno', 'libau'], ['riga', 'dvinsk', 'minsk', 'rovno', 'tarnopol', 'lemberg']);
Z('central-powers-occupied-1916', CO, CN, CP_1916, ['warsaw', 'vilna', 'brest', 'kovel', 'pinsk', 'vladimirvolynsky'], ['lutsk', 'dubno', 'rovno', 'riga', 'dvinsk', 'bucharest']);
Z('central-powers-occupied-sep-1916', CO, CN, CP_SEP_1916, ['warsaw', 'kovel', 'turtucaia', 'silistra', 'balchik'], ['lutsk', 'constanta', 'medgidia', 'cobadin', 'tuzla', 'rasova', 'bucharest', 'oltenita', 'calarasi']);
Z('central-powers-occupied-oct-1916', CO, CN, CP_OCT_1916, ['warsaw', 'kovel', 'turtucaia', 'constanta', 'medgidia', 'cobadin'], ['lutsk', 'bucharest', 'craiova', 'galati', 'oltenita', 'calarasi', 'fetesti']);
Z('central-powers-occupied-nov-1916', CO, CN, CP_NOV_1916, ['warsaw', 'kovel', 'constanta', 'craiova', 'targujiu', 'zimnicea'], ['lutsk', 'bucharest', 'pitesti', 'galati', 'oltenita', 'calarasi', 'fetesti']);
Z('central-powers-occupied-dec-1916', CO, CN, CP_DEC_1916, ['warsaw', 'kovel', 'bucharest', 'ploiesti', 'craiova', 'constanta', 'pitesti'], ['lutsk', 'iasi', 'galati', 'kishinev', 'izmail']);
// the land the Romanians held
Z('romania-occupied-sep-1916', 'romania-occupied', 'Held by Romania', RO_TRANS, ['brasov', 'sfantugheorghe'], ['sibiu', 'cluj', 'bucharest', 'czernowitz']);

z.write();
