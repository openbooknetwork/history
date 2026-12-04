// The zones of texas-revolution, as content/texas-revolution/.plan/map-design.yaml lists them. Run from the repo root:
//   node content/texas-revolution/.plans/zones.mjs
// It writes content/texas-revolution/shared/zones/<id>.geojson and the manifest content/texas-revolution/.plan/ground.yaml.
// republic-of-texas-1836 is no drawing of its own: the design gives it `same_as: texas-1835`, so it is an entry in
// content/texas-revolution/shared/zones.yaml, written by hand, that takes the outline of texas-1835.
//
// One line parts Mexico from the United States on every page: the Sabine from the Gulf up to 32° N (050.13 has the
// settlers flee to the Sabine and the United States border), then due north to the Red River and up the Red River
// to the 100th meridian, the line of 1819 between Spain and the United States, which no claim gives. Natural Earth
// names the Red River, but no claim does, so it is drawn as an estimate in few points along the river.
//
// Texas ends on the south-west at the Nueces, drawn as an estimate in few points along the river. 060.55 gives only
// the coast: the province never reached on the Gulf beyond the Nueces. Almonte (memoriasparalah00almogoog, line
// 21627) says the maps of the day showed the Nueces as the line between Coahuila and Texas, and that the state
// government gave another: from the mouth of the Aransas to its source, straight to the Medina where it meets the San
// Antonio, and up the Medina (lines 21630-21641; Castañeda and Yoakum give the Medina too). That line leaves out
// Refugio and San Patricio, towns of the revolt, so the zones keep the line of the maps and their reasons name the
// dispute. The land between the Nueces and the Rio Grande is the strip the Republic claimed from 1836 (060.55).
// In 1824-1835 Coahuila held that strip above the land of Tamaulipas round Laredo (Yoakum, historyoftexasfr01yoak,
// line 3418: Coahuila "extended from the Medina southward").
//
// How the zones fit. texas (priority 0) and disputed (1) cut mexico (5); comanche (2) cuts coahuila-texas (3) and
// mexico; usa (4) meets mexico along the one line. mexico-1821 is drawn whole, Texas within it, and each zone of a
// lower priority number lies on it, as the design's notes say.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('texas-revolution');
const end = l => l.points.at(-1), start = l => l.points[0];

// ---------------------------------------------------------------------------------------------------------------
// The line between Mexico and the United States
const GULF = z.est('the mouth of the Sabine through Sabine Lake and Sabine Pass to the open Gulf: the coast cuts it', [[-93.80, 29.99], [-93.85, 29.70], [-93.85, 28.80]]);
const MX_GULF = z.est('the open Gulf off the Sabine, out to the edge of the map: the coast cuts it', [[-93.85, 25.00], end(GULF)]);
const SABINE = z.src('050.13', z.feature('sabine'), [-93.80, 29.99], [-94.0675, 31.998]);
const MERID = z.est('due north from the Sabine at 32° N to the Red River, the line of 1819 between Spain and the United States; no claim gives it', [end(SABINE), [-94.043, 33.56]]);
const RED_WHY = 'the Red River, the line of 1819 between Spain and the United States, which no claim gives: drawn along the river of Natural Earth in few points';
const RED_E = z.est(RED_WHY, [end(MERID), [-94.28, 33.60], [-94.53, 33.66], [-94.76, 33.73], [-95.05, 33.88], [-95.50, 33.88], [-95.92, 33.88], [-96.20, 33.76], [-96.54, 33.83], [-96.99, 33.90], [-97.17, 33.74]]);
const RED_W = z.est(RED_WHY, [end(RED_E), [-97.46, 33.88], [-97.95, 33.88], [-98.09, 34.11], [-98.55, 34.12], [-99.05, 34.21], [-99.30, 34.42], [-99.55, 34.41], [-99.99, 34.58]]);
const N100 = z.est('north along the 100th meridian from the Red River, the line of 1819, to the edge of the map; no claim gives it', [end(RED_W), [-99.99, 35.0]]);

// The map's own edge round each side
const MX_FRAME = z.est('the edge of the map round Mexico and the open Gulf: the box of the map design and the coast cut it', [[-93.85, 25.00], [-89.0, 25.00], [-89.0, 18.5], [-104.0, 18.5], [-104.0, 35.0], end(N100)]);
const US_FRAME = z.est('the edge of the map round the United States and the open Gulf: the box of the map design and the coast cut it', [end(N100), [-89.0, 35.0], [-89.0, 25.00], [-93.85, 25.00]]);

const MEXICO = z.region(z.back(N100), z.back(RED_W), z.back(RED_E), z.back(MERID), z.back(SABINE), GULF, z.back(MX_GULF), MX_FRAME);
const USA = z.region(US_FRAME, MX_GULF, z.back(GULF), SABINE, MERID, RED_E, RED_W, N100);

// ---------------------------------------------------------------------------------------------------------------
// Texas, from the Nueces to the Sabine and the Red River
const NUECES_WHY = 'the Nueces, the line between Coahuila and Texas on the maps of the day (Almonte, memoriasparalah00almogoog, line 21627; 060.55 gives only that the province never reached on the Gulf beyond it). The state government gave Almonte another line, by the Aransas and the Medina (lines 21630-21641), which would leave Refugio and San Patricio out of Texas: the line of the maps is kept. Drawn along the river of Natural Earth in few points';
const NUECES_LO = z.est(NUECES_WHY, [[-97.52, 27.87], [-97.81, 27.94], [-98.14, 28.44], [-98.88, 28.09], [-99.24, 28.42]]);   // from its mouth up to Cotulla
const NUECES_UP = z.est(NUECES_WHY, [end(NUECES_LO), [-99.72, 28.50], [-100.01, 29.39], [-100.00, 29.92], [-100.17, 30.02]]);   // on to its head
const NUECES_SEA = z.est('the mouth of the Nueces through Nueces and Corpus Christi Bays to the open Gulf: the coast cuts it', [start(NUECES_LO), [-97.20, 27.80], [-96.90, 27.75]]);
const TX_WEST = z.est('the west edge of the province above the head of the Nueces, which no source gives: drawn due north to the Red River at the 100th meridian, where the line of 1819 leaves the river', [end(NUECES_UP), [-100.0, 32.0], end(RED_W)]);
const TX_SEA = z.est('the open Gulf off the coast of Texas, from the Sabine to the Nueces: the coast cuts it', [end(GULF), [-95.50, 28.20], end(NUECES_SEA)]);
const TEXAS = z.region(NUECES_LO, NUECES_UP, TX_WEST, z.back(RED_W), z.back(RED_E), z.back(MERID), z.back(SABINE), GULF, TX_SEA, z.back(NUECES_SEA));

// The land between the Nueces and the Rio Grande
const STRIP_CLOSE = z.est('from the head of the Nueces south-west to the Rio Grande above the mouth of the Devils River: the strip\'s north-west end, which no source gives', [end(NUECES_UP), [-100.60, 29.75], [-101.04, 29.46]]);
const RG_UP = z.src('060.55', z.feature('rio-grande'), end(STRIP_CLOSE), [-99.86, 27.78]);   // down to the present-day edge of Coahuila
const RG_LO = z.src('060.55', z.feature('rio-grande'), end(RG_UP), [-97.139, 25.966]);   // on to its mouth
const STRIP_SEA = z.est('the open Gulf off the coast between the Rio Grande and the Nueces: the coast cuts it', [end(RG_LO), [-96.90, 25.97], end(NUECES_SEA)]);
const STRIP = z.region(NUECES_LO, NUECES_UP, STRIP_CLOSE, RG_UP, RG_LO, STRIP_SEA, z.back(NUECES_SEA));

// ---------------------------------------------------------------------------------------------------------------
// Coahuila and Texas, 1824 to 1835 (010.6 gives the union, and no outline)
const C_FEAT = z.feature('coahuila').list.filter(f => /Polygon/.test(f.geometry.type)).map(f => z.turf.feature(f.geometry));
const C_RING = z.turf.simplify(C_FEAT.reduce((a, b) => a ? z.turf.union(z.turf.featureCollection([a, b])) : b, null), { tolerance: 0.02, highQuality: true });
const C_OUT = z.est('the outline of the present-day state of Coahuila, which no source gives for 1824-1835: Coahuila is drawn as the state of today, south of the Rio Grande', (C_RING.geometry.type === 'Polygon' ? C_RING.geometry.coordinates[0] : C_RING.geometry.coordinates.map(p => p[0]).sort((a, b) => b.length - a.length)[0]).map(p => [+p[0].toFixed(3), +p[1].toFixed(3)]));
const TAMAULIPAS = z.est('the edge of Coahuila with the land of Tamaulipas round Laredo, which no source gives: Coahuila reached the line with Texas (Yoakum, historyoftexasfr01yoak, line 3418, "extended from the Medina southward"; Almonte, memoriasparalah00almogoog, lines 21636-21641), and is drawn from the Rio Grande where present-day Coahuila leaves it north-east to the Nueces at Cotulla, north of Laredo', [end(RG_UP), end(NUECES_LO)]);
const C_NORTH = z.region(NUECES_UP, STRIP_CLOSE, RG_UP, TAMAULIPAS);
const COAHUILA_TEXAS = z.union(z.region(C_OUT), C_NORTH, TEXAS);
// the state's outline of today and the river of Natural Earth part by a few km along the Rio Grande: the slivers
// between them are holes of the union, and no land of 1824, so they are filled
if (COAHUILA_TEXAS.geometry.type === 'Polygon') COAHUILA_TEXAS.geometry.coordinates.splice(1);

// Comanchería
const C_SOUTH = z.est('the edge of Comanchería with the settled land, which no source gives (010.4 says only "across north-western Texas and the southern plains"): drawn north and west of Béxar, Gonzales and the upper Brazos, from the map\'s west edge to the Red River', [[-104.0, 30.40], [-101.0, 30.30], [-99.20, 29.95], [-98.30, 30.25], [-97.75, 31.00], [-97.40, 32.20], start(RED_W)]);
const C_WEST = z.est('the edge of the map north and west of the plains: the box of the map design cuts Comanchería', [end(N100), [-104.0, 35.0], start(C_SOUTH)]);
const COMANCHERIA = z.region(C_SOUTH, RED_W, N100, C_WEST);

// ---------------------------------------------------------------------------------------------------------------
// The zones
const T = {
  bexar: [-98.49, 29.42], goliad: [-97.39, 28.67], gonzales: [-97.45, 29.50], nacogdoches: [-94.66, 31.60],
  san_felipe: [-96.10, 29.80], washington: [-96.15, 30.33], harrisburg: [-95.27, 29.72], san_jacinto: [-95.08, 29.75],
  velasco: [-95.35, 28.95], refugio: [-97.27, 28.31], victoria: [-97.00, 28.80], anahuac: [-94.68, 29.77],
  san_patricio: [-97.77, 28.02], saltillo: [-101.00, 25.42], monclova: [-101.42, 26.91], guerrero: [-100.37, 28.31],
  matamoros: [-97.50, 25.88], laredo: [-99.50, 27.53], mexico_city: [-99.13, 19.43], zacatecas: [-102.57, 22.77],
  natchitoches: [-93.09, 31.76], new_orleans: [-90.07, 29.95], little_rock: [-92.29, 34.75],
  llano_estacado: [-101.85, 33.58], upper_brazos: [-99.0, 33.0], nueces_head: [-100.30, 29.80], carrizo: [-99.86, 28.52],
};
const pick = (...ks) => Object.fromEntries(ks.map(k => [k, T[k]]));

z.zone('mexico-1821', { family: 'mexico', name: 'Mexico' }, MEXICO, {
  inside: pick('mexico_city', 'zacatecas', 'saltillo', 'matamoros', 'laredo', 'bexar', 'nacogdoches', 'llano_estacado'),
  outside: pick('natchitoches', 'new_orleans', 'little_rock') });
z.zone('united-states-1821', { family: 'usa', name: 'The United States' }, USA, {
  inside: pick('natchitoches', 'new_orleans', 'little_rock'), outside: pick('nacogdoches', 'bexar', 'anahuac') });
z.zone('coahuila-and-texas', { family: 'coahuila-texas', name: 'Coahuila and Texas' }, COAHUILA_TEXAS, {
  inside: pick('saltillo', 'monclova', 'guerrero', 'bexar', 'goliad', 'nacogdoches', 'san_felipe', 'nueces_head', 'carrizo'),
  outside: pick('matamoros', 'laredo', 'zacatecas', 'natchitoches', 'mexico_city') });
z.zone('comancheria', { family: 'comanche', name: 'Comanchería' }, COMANCHERIA, {
  inside: pick('llano_estacado', 'upper_brazos'), outside: pick('bexar', 'gonzales', 'san_felipe', 'nacogdoches', 'little_rock') });
z.zone('texas-1835', { family: 'texas', name: 'Texas in revolt' }, TEXAS, {
  inside: pick('bexar', 'goliad', 'gonzales', 'nacogdoches', 'san_felipe', 'washington', 'harrisburg', 'san_jacinto', 'velasco', 'refugio', 'victoria', 'anahuac', 'san_patricio'),
  outside: pick('laredo', 'matamoros', 'saltillo', 'natchitoches') });
z.zone('nueces-strip', { family: 'disputed', name: 'Land in dispute' }, STRIP, {
  inside: pick('laredo'), outside: pick('san_patricio', 'bexar', 'matamoros', 'guerrero') });

z.write();
