// The zones of ottoman-suleyman-i, as content/ottoman-suleyman-i/.plan/map-design.yaml lists them.
// Run from the repo root:
//   node content/ottoman-suleyman-i/.plans/zones.mjs
// It writes content/ottoman-suleyman-i/shared/zones/<id>.geojson and the manifest .plan/ground.yaml.
// The entries of shared/zones.yaml are written by hand beside it: the shared zones the design names, and the stages
// that the build cuts back by the zones of a lower priority number on their pages.
//
// How the zones fit. The build cuts every zone by the zones of a lower priority number that share any of its pages,
// once for the whole story. So a zone needs a true edge only against the families of a higher number:
//   - the small states (priority 0) lie on top: the Knights, Venice, Naxos, Chios, Dulkadir, Ramazan, the Sharifate
//     and Savoy. venice-1520 is the outline of the shared venice-1503 without the islands of Naxos, and venice-1540 is it after the peace;
//   - the Ottoman state (2) is one zone a stage, each the stage before with what the sultan took;
//   - a state that only loses land to a family of a lower number keeps one outline, and its stages are entries of
//     shared/zones.yaml: hungary-1520, -1521 and -1526 are hungary-1451 cut by the Ottoman stages of their pages;
//     moldavia-1520 and -1538 are moldavia-1451 cut by the Budjak of ottomans-1520 and of ottomans-1538 on; safavids-1520
//     is safavids-1508 cut by the Ottoman east; hafsids-1520 is hafsids-1492 through shared/zones.yaml, and
//     hafsids-1534, -1535 and -1551 are entries of it; royal-hungary-1552 is
//     royal-hungary-1543 cut by Szolnok; eastern-hungary-1566 is eastern-hungary-1541 cut by the Banat.
//
// Where the design rests a zone on the outline of another story or of content/shared/zones, the outline is read from
// that file and becomes an estimate whose reason names it, as the generator of ottoman-selim-i does.
import fs from 'fs';
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('ottoman-suleyman-i');
const { turf } = z;

// ---------------------------------------------------------------------------------------------------------------
// Outlines of other zone files, as estimates
const SHARED = 'content/shared/zones/';
const STORIES = { 'ottoman-selim-i': 'content/ottoman-selim-i/shared/zones/', 'ottoman-bayezid-ii': 'content/ottoman-bayezid-ii/shared/zones/', 'hussite-wars': 'content/hussite-wars/shared/zones/' };
const fileOf = id => {
  if (fs.existsSync(`${SHARED}${id}/zone.geojson`)) return [`${SHARED}${id}/zone.geojson`, 'content/shared/zones'];
  for (const [story, dir] of Object.entries(STORIES)) if (fs.existsSync(`${dir}${id}.geojson`)) return [`${dir}${id}.geojson`, story];
  throw new Error(`no zone file ${id}`);
};
// the parts of a zone file, each { ring, holes }, simplified by `tol` degrees
function partsOf(id, tol = 0.002) {
  const g = JSON.parse(fs.readFileSync(fileOf(id)[0], 'utf8')).geometry;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  const simp = r => { if (!tol) return r; const s = turf.simplify(turf.lineString(r), { tolerance: tol, highQuality: true }).geometry.coordinates; return s.length >= 5 ? s : r; };
  return polys.map(p => ({ ring: simp(p[0]), holes: p.slice(1).filter(h => turf.area(turf.polygon([h])) > 1e6).map(simp) }));
}
function partShape(part, why) {
  const outer = z.region(z.est(why, part.ring));
  return part.holes.length ? z.diff(outer, ...part.holes.map(h => z.region(z.est(`${why}: a hole of that outline`, h)))) : outer;
}
const holds = (part, p) => turf.booleanPointInPolygon(p, turf.polygon([part.ring]));
function outlineOf(id, what, { tol = 0.002, skip = [] } = {}) {
  const why = `${what}, after the outline ${id} of ${fileOf(id)[1]}; no source of this story gives its lines`;
  const parts = partsOf(id, tol).filter(pt => !skip.some(p => holds(pt, p)));
  return z.union(...parts.map(pt => partShape(pt, why)));
}

// places for the tests
const T = {
  Istanbul: [28.97, 41.01], Cairo: [31.24, 30.04], Damascus: [36.3, 33.51], Algiers: [3.06, 36.75], Kilia: [29.27, 45.45], Akkerman: [30.35, 46.2],
  Amid: [40.22, 37.91], Bitlis: [42.11, 38.4], Erzincan: [39.49, 39.75], Belgrade: [20.46, 44.82], Sabac: [19.7, 44.75], Zemun: [20.41, 44.84],
  Rhodes: [28.0, 36.2], Kos: [27.1, 36.85], Bodrum: [27.43, 37.03], Elbistan: [37.2, 38.2], Petrovaradin: [19.86, 45.25], Ilok: [19.38, 45.22],
  Osijek: [18.69, 45.55], Buda: [19.04, 47.5], Pest: [19.07, 47.5], Tunis: [10.18, 36.8], Bizerte: [9.87, 37.27], Baghdad: [44.4, 33.3],
  Kirkuk: [44.39, 35.47], Sulaymaniyah: [45.43, 35.56], Erzurum: [41.27, 39.9], Basra: [47.81, 30.51], Tabriz: [46.3, 38.07], Van: [43.38, 38.5],
  Kars: [43.1, 40.6], Tighina: [29.48, 46.84], Suceava: [26.25, 47.65], Aden: [45.03, 12.8], Zabid: [43.32, 14.2], Nauplia: [22.8, 37.57],
  Monemvasia: [23.05, 36.69], Vrana: [15.55, 43.95], Nadin: [15.5, 44.07], Aegina: [23.43, 37.75], Skyros: [24.56, 38.88], Tinos: [25.15, 37.55],
  Naxos: [25.45, 37.05], Zara: [15.23, 44.12], Esztergom: [18.74, 47.79], Szekesfehervar: [18.41, 47.19], Pecs: [18.23, 46.07], Siklos: [18.3, 45.85],
  Valpo: [18.42, 45.66], Szigetvar: [17.8, 46.05], Gyor: [17.63, 47.68], Komarom: [18.12, 47.74], Szolnok: [20.19, 47.175], Eger: [20.38, 47.9],
  Temesvar: [21.23, 45.75], Lippa: [21.69, 46.09], Lugos: [21.9, 45.69], Tripoli: [13.18, 32.89], Djerba: [10.9, 33.8], Chios: [26.0, 38.4],
  Pozsony: [17.11, 48.15], Zagreb: [15.98, 45.81], Sopron: [16.59, 47.68], Kassa: [21.26, 48.72], Kolozsvar: [23.6, 46.77], Debrecen: [21.63, 47.53],
  Varad: [21.92, 47.06], Szatmar: [22.88, 47.79], Vienna: [16.37, 48.21], Graz: [15.44, 47.07], Ljubljana: [14.5, 46.05], Innsbruck: [11.4, 47.27],
  Prague: [14.42, 50.08], Brno: [16.6, 49.2], Wroclaw: [17.03, 51.1], Krakow: [19.94, 50.06], Kiev: [30.52, 50.45], Lisbon: [-9.14, 38.72],
  Madrid: [-3.7, 40.42], Palermo: [13.36, 38.12], Naples: [14.25, 40.85], Oran: [-0.64, 35.7], Bejaia: [5.08, 36.75], Valletta: [14.51, 35.9],
  Gozo: [14.25, 36.04], Nice: [7.27, 43.7], Toulon: [5.93, 43.12], Genoa: [8.93, 44.41], Venice: [12.34, 45.44], Corfu: [19.92, 39.62],
  Candia: [25.13, 35.34], Nicosia: [33.36, 35.17], Cerigo: [22.99, 36.25], Paros: [25.15, 37.08], Santorini: [25.43, 36.42], Milos: [24.43, 36.72],
  Mykonos: [25.33, 37.45], Isfahan: [51.67, 32.65], Kairouan: [10.1, 35.68], Ragusa: [18.09, 42.65], Hatvan: [19.68, 47.67],
  Karpathos: [27.13, 35.6], Kasos: [26.92, 35.4],
};
const pick = (...names) => Object.fromEntries(names.map(n => [n, T[n]]));

// ---------------------------------------------------------------------------------------------------------------
// The small states of priority 0

// Naxos: the Cyclades of its dukes (050.10 names the duchy, and Naxos, Paros, Antiparos and Syros among the islands struck, but not the duchy's extent)
const NAXOS = z.region(z.est('the open sea round the Cyclades of the dukes of Naxos as the design gives them: Naxos, Paros, Antiparos, Ios, Santorini, Milos, Sifnos, Syros and Amorgos, Tinos and Mykonos (Venice\'s) and Andros left out; 050.10 names the duchy and Naxos, Paros, Antiparos and Syros, but no source gives the duchy\'s extent or a line; the coasts cut it',
  [[24.25, 36.55], [24.25, 37.25], [24.8, 37.3], [24.85, 37.52], [25.02, 37.52], [25.1, 37.3], [25.3, 37.25], [25.65, 37.22], [26.05, 36.95], [26.05, 36.7], [25.95, 36.25], [25.3, 36.25], [24.9, 36.5], [24.25, 36.55]]));
z.zone('naxos-1520', { family: 'naxos', name: 'Duchy of Naxos' }, NAXOS, { inside: pick('Naxos', 'Paros', 'Santorini', 'Milos'), outside: pick('Tinos', 'Mykonos', 'Chios') });

// Venice: the shared venice-1503; venice-1540 drops the islands of Naxos, which it holds as sea round the Cyclades
const VEN03 = outlineOf('venice-1503', 'the lands of the Republic of Venice at the peace of 1503, its last places in the Morea and the islands Venetian until 1540 (050.48)', { tol: 0 });
const V20 = z.diff(VEN03, NAXOS);
// venice-1520 is that outline without the duchy's islands: Venice and Naxos have one priority, so the build cuts
// neither by the other, and the whole outline overlapped naxos-1520 by 1540 km2 on the pages that show both
z.zone('venice-1520', { family: 'venice', name: 'Republic of Venice' }, V20, { inside: pick('Venice', 'Zara', 'Corfu', 'Candia', 'Nicosia', 'Cerigo', 'Tinos', 'Nauplia', 'Monemvasia'), outside: pick('Naxos') });
// what Venice gave up by the peace of 1540 (050.48): Nauplia, Monemvasia, Nadin and Vrana, and the islands Hayreddin took
// (050.10); Tinos, Cerigo and Crete stay Venetian, and so do the duchy's islands, which are Naxos's
const NAUPLIA = z.inter(V20, z.mask([[22.55, 37.4], [23.05, 37.4], [23.05, 37.75], [22.55, 37.75]]));
const MONEM = z.inter(V20, z.mask([[22.9, 36.55], [23.2, 36.55], [23.2, 36.85], [22.9, 36.85]]));
const DALM = z.inter(V20, z.mask([[15.38, 43.85], [15.75, 43.85], [15.75, 44.12], [15.38, 44.12]]));
const TINOS = z.region(z.est('the open sea round Tinos, kept Venetian after 1540: Lane-Poole alone names it among the islands overwhelmed in 1537, Turan\'s list of 1538 lacks it (050.10), and the peace names no island it gave up (050.48); the coast cuts it', [[24.95, 37.5], [25.3, 37.5], [25.3, 37.72], [24.95, 37.72], [24.95, 37.5]]));
const AEGEAN = z.diff(z.inter(V20, z.mask([[23.3, 35.8], [26.7, 35.8], [26.7, 40.0], [23.3, 40.0]])), TINOS);
const V_LOST = z.union(NAUPLIA, MONEM, DALM, AEGEAN);
z.zone('venice-1540', { family: 'venice', name: 'Republic of Venice' }, z.diff(V20, V_LOST), { inside: pick('Venice', 'Zara', 'Corfu', 'Candia', 'Nicosia', 'Cerigo', 'Tinos'), outside: pick('Nauplia', 'Monemvasia', 'Vrana', 'Nadin', 'Aegina', 'Skyros', 'Naxos') });

// The knights at Malta and Gozo, with Tripoli to 1551 (010.57, 070.15)
const MALTA = z.region(z.est('the open sea round Malta, Gozo and Comino, granted to the knights in 1530 (010.57); the coasts cut it', [[14.1, 35.75], [14.65, 35.75], [14.65, 36.12], [14.1, 36.12], [14.1, 35.75]]));
const TRIPOLI_K = z.town('Tripoli on the African shore, held by the knights from 1530 to August 1551 (070.15, 070.17); no source gives its land beyond the town', T.Tripoli, 12);
z.zone('knights-1530', { family: 'knights', name: 'Knights of Malta' }, z.union(MALTA, TRIPOLI_K), { inside: pick('Valletta', 'Gozo', 'Tripoli'), outside: pick('Palermo', 'Djerba') });
z.zone('knights-1551', { family: 'knights', name: 'Knights of Malta' }, MALTA, { inside: pick('Valletta', 'Gozo'), outside: pick('Tripoli', 'Palermo') });

// Savoy: the county of Nice, the duke's town in 1543 (060.37)
const NICE = z.region(z.est('the county of Nice east of the Var, the Duke of Savoy\'s town in 1543 (060.37): the Var to the west, the Alps above it and Monaco left out; no source gives the line',
  [[7.19, 43.62], [7.17, 43.9], [6.95, 44.1], [7.0, 44.28], [7.4, 44.15], [7.55, 43.95], [7.5, 43.77], [7.4, 43.72], [7.4, 43.55], [7.19, 43.62]]));
z.zone('savoy-1543', { family: 'savoy', name: 'Duchy of Savoy' }, NICE, { inside: pick('Nice'), outside: pick('Toulon', 'Genoa') });

// ---------------------------------------------------------------------------------------------------------------
// The Ottoman state, stage by stage

// A drawn edge pulled `km` across a neighbour's edge inside the box [west, south, east, north]. An outline taken
// from another story lies on the shared outline of its neighbour within some metres, at other points (four
// decimals against five), so the build's cut leaves the two edges side by side, crossing each other, and rounds
// each apart: the rounded corners then overlap. Pulled across, the edge is made by the cut and both zones hold it.
const across = (shape, km, [w, s, e, n]) => z.union(shape, z.inter(z.grow(z.inter(shape, z.mask([[w - 0.1, s - 0.1], [e + 0.1, s - 0.1], [e + 0.1, n + 0.1], [w - 0.1, n + 0.1]])), km), z.mask([[w, s], [e, s], [e, n], [w, n]])));

// 1520: the state Selim left, the outline ottomans-1517 of ottoman-selim-i (010.5), with the Kurdish beys of Diyarbekir,
// who came over in 1515 and 1516 and were in that story a zone of their own, and Algiers under Hayreddin (040.42)
const O20_OUTLINE = z.union(
  outlineOf('ottomans-1517', 'the Ottoman state at Selim I\'s death, the conquests of 1514 to 1517 that doubled it (010.5)', { tol: 0 }),
  outlineOf('kurdish-beys-1516', 'the lands of the Kurdish beys of Diyarbekir, who came over to Selim in 1515 and 1516, part of the eastern Anatolia he annexed (010.5)', { tol: 0 }),
  outlineOf('algiers-1519', 'Algiers and the Mitidja, Ottoman land under Hayreddin as beylerbey since 1519 and 1520 (040.42)', { tol: 0 }));
// Two repairs of overlaps the build found, both where this outline ran on a neighbour's edge without its points:
//   - round Dulkadir, from its west side by the south and the north to 37.93 E, the edge goes 1 km into the beylik.
//     dulkadir-1520 lies on top and cuts it back to its own edge, so no border moves (the build counted 8.0 km2);
//   - on the Danube below Smederevo the edge goes 300 m across the river into Hungary, which the Ottoman stages cut:
//     a corner of 1.4 km2 there was rounded on the Hungarian side alone.
const O20 = across(across(O20_OUTLINE, 1, [36.2, 37.0, 37.93, 39.8]), 0.3, [21.28, 44.775, 21.45, 44.84]);
const oIn = pick('Istanbul', 'Cairo', 'Damascus', 'Algiers', 'Kilia', 'Akkerman', 'Amid', 'Bitlis', 'Erzincan');
z.zone('ottomans-1520', { family: 'ottomans', name: 'Ottoman Empire' }, O20, { inside: oIn, outside: pick('Belgrade', 'Rhodes', 'Baghdad', 'Tunis', 'Elbistan', 'Erzurum', 'Van', 'Tighina') });

// 1521: Šabac, Zemun and Belgrade (010.19, 010.20, 030.52)
const BELGRADE = z.town('Belgrade with Zemun across the Sava, taken in July and August 1521 (010.20, 030.52); no source gives the land round them', T.Belgrade, 14);
const SABAC = z.town('Šabac on the Sava, taken in July 1521 (010.19); no source gives the land round it', T.Sabac, 10);
const O21 = z.union(O20, BELGRADE, SABAC);
z.zone('ottomans-1521', { family: 'ottomans', name: 'Ottoman Empire' }, O21, { inside: { ...oIn, ...pick('Belgrade', 'Zemun', 'Sabac') }, outside: pick('Rhodes', 'Petrovaradin', 'Baghdad') });

// 1523: Rhodes with the order's islands and Bodrum (010.54), and Dulkadir, whose outline is the shared one
const KNIGHTS_LAND = outlineOf('knights-1421', 'Rhodes, Kos and the order\'s other islands with the castle of St Peter at Bodrum, which went with Rhodes in 1522 (010.54)', { tol: 0 });
const DULKADIR = outlineOf('dulkadir-1451', 'the beylik of Dulkadir, the sultan\'s vassal in 1521 (010.13), drawn Ottoman after Ali Bey\'s end in 1522, which no claim gives', { tol: 0 });
const O23 = z.union(O21, KNIGHTS_LAND, DULKADIR);
z.zone('ottomans-1523', { family: 'ottomans', name: 'Ottoman Empire' }, O23, { inside: { ...oIn, ...pick('Belgrade', 'Rhodes', 'Kos', 'Bodrum', 'Elbistan') }, outside: pick('Osijek', 'Petrovaradin', 'Baghdad') });

// 1526: Syrmia between the Danube and the Sava, Petrovaradin and Ilok, and Osijek on the Drava (020.19 to 020.21, 050.11).
// Its south lies in the land Ottoman since 1463, so only the rivers and the west edge make its border
const SY_DANUBE = z.src('020.19', z.feature('danube'), [20.45, 44.83], [18.93, 45.55]);              // Belgrade up the Danube by Petrovaradin and Ilok to the Drava
const SY_DRAVA = z.src('020.21', z.feature('drava'), SY_DANUBE.points.at(-1), [18.58, 45.6]);       // up the Drava past Osijek
const SY_WEST = z.est('the west edge of the land of Osijek, Ilok and Petrovaradin, taken in July and August 1526 (020.19 to 020.21) and the Ottoman base of 1537 (050.11): inferred from the towns, Vukovar and Vinkovci inside; no source gives the line', [SY_DRAVA.points.at(-1), [18.55, 45.3], [18.5, 45.0]]);
const SY_CLOSE = z.est('a line in the Ottoman Bosnia and Serbia of 1463 south of the Sava: it only closes Syrmia', [[18.5, 45.0], [19.5, 44.6], [20.45, 44.7], [20.45, 44.83]]);
const SYRMIA = z.region(SY_DANUBE, SY_DRAVA, SY_WEST, SY_CLOSE);
const O26 = z.union(O23, SYRMIA);
z.zone('ottomans-1526', { family: 'ottomans', name: 'Ottoman Empire' }, O26, { inside: { ...oIn, ...pick('Belgrade', 'Rhodes', 'Osijek', 'Ilok', 'Petrovaradin') }, outside: pick('Buda', 'Baghdad', 'Tunis') });

// 1534: Tunis and its coast (040.8), Baghdad and Arab Iraq with Şehrizor (040.22), and Erzurum (040.23)
const TUNIS = z.region(z.est('Tunis, Bizerte and La Goletta, which Hayreddin took in August 1534 (040.8), with the coast between them; how far inland his hold reached no source gives, so Kairouan is left out',
  [[9.6, 37.4], [9.5, 37.0], [9.7, 36.6], [10.2, 36.3], [10.6, 36.3], [11.2, 36.6], [11.2, 37.2], [10.3, 37.4], [9.6, 37.4]]));
const BASRA = z.area('070.44', z.feature('basra'));     // the Basra the shah recognised Ottoman at Amasya, as the region of today
const IQ_NORTH = z.est('the north edge of Arab Iraq and Şehrizor, the province of Baghdad of 1535 (040.22), against the Kurdish beys of Diyarbekir, Ottoman since 1516, and Hakkari: Mosul, Erbil and Kirkuk inside; no source gives the line', [[41.0, 36.9], [42.4, 37.1], [43.3, 37.25], [44.3, 37.15]]);
const IQ_EAST = z.est('the edge of Arab Iraq and Şehrizor against Iran, along the foot of the Zagros, as the peace of Amasya left it (070.44): Şehrizor and Baghdad Ottoman, the Iranian plateau Safavid; no source gives the line',
  [[44.3, 37.15], [44.85, 36.75], [45.35, 36.1], [45.85, 35.6], [46.1, 35.1], [45.7, 34.6], [45.45, 34.3], [46.0, 33.7], [46.6, 33.1], [47.1, 32.7], [47.5, 32.3], [47.75, 31.75], [47.6, 31.35], [47.54, 31.27]]);
const IQ_SOUTH = z.src('070.44', z.feature('basra'), [47.54, 31.27], [46.59, 30.45]);                // against Basra, ruled apart until 1546 (040.24)
const IQ_WEST = z.est('the desert edge of Arab Iraq along the Euphrates, with Najaf, Karbala and Hit, from Basra\'s edge to the Ottoman Syria of 1517: no state of the story holds the desert beyond; no source gives the line', [IQ_SOUTH.points.at(-1), [45.5, 30.6], [44.3, 31.2], [43.3, 31.9], [42.4, 32.6], [41.2, 33.6], [40.7, 34.4], [40.9, 35.5], [41.0, 36.9]]);
const IRAQ = z.region(IQ_NORTH, IQ_EAST, IQ_SOUTH, IQ_WEST);
const ERZURUM = z.area('040.23', z.feature('erzurum'));  // the new beylerbeylik of Erzurum, as the province of today
const O34 = z.union(O26, TUNIS, IRAQ, ERZURUM);
z.zone('ottomans-1534', { family: 'ottomans', name: 'Ottoman Empire' }, O34, { inside: { ...oIn, ...pick('Belgrade', 'Osijek', 'Tunis', 'Bizerte', 'Baghdad', 'Kirkuk', 'Sulaymaniyah', 'Erzurum') }, outside: pick('Basra', 'Tabriz', 'Van', 'Kairouan', 'Kars') });

// 1535: without Tunis, lost in July 1535 (040.33, 040.42)
const O35 = z.union(O26, IRAQ, ERZURUM);
z.zone('ottomans-1535', { family: 'ottomans', name: 'Ottoman Empire' }, O35, { inside: { ...oIn, ...pick('Baghdad', 'Erzurum') }, outside: pick('Tunis', 'Basra', 'Tighina') });

// 1538: the Budjak with Tighina (050.29), and Aden (050.19)
const BJ_DANUBE = z.src('050.29', z.feature('danube'), [28.21, 45.47], [28.8, 45.33]);     // the Danube from the Prut's mouth past Izmail
const BJ_CLOSE = z.est('a line inside the Budjak coast Ottoman since 1484, from the Danube to the Dniester: it only closes the land taken in 1538', [BJ_DANUBE.points.at(-1), [29.6, 46.0], [30.1, 46.43]]);
const BJ_DNIESTER = z.src('050.29', z.feature('dniester'), [30.1, 46.43], [29.47, 46.86]);  // up the Dniester to Tighina, where Bender was built
const BJ_NORTH = z.est('the north edge of the Budjak, from Tighina on the Dniester to the Prut, the land of Kilia and Akkerman of 1538 (050.29) inferred from Tighina; no source gives the line', [BJ_DNIESTER.points.at(-1), [29.2, 46.75], [28.9, 46.6], [28.25, 46.45]]);
const BJ_WEST = z.est('the west edge of the Budjak near the Prut, which stayed Moldavian: the land "between the Dniester, the Danube and the sea" (050.29) drawn in few points; no source gives the line', [[28.25, 46.45], [28.15, 46.0], [28.21, 45.47]]);
const BUDJAK = z.region(BJ_DANUBE, BJ_CLOSE, BJ_DNIESTER, BJ_NORTH, BJ_WEST);
const ADEN = z.town('Aden, taken on 3 August 1538 (050.19); no source gives its land', T.Aden, 15);
const O38 = z.union(O35, BUDJAK, ADEN);
z.zone('ottomans-1538', { family: 'ottomans', name: 'Ottoman Empire' }, O38, { inside: { ...oIn, ...pick('Baghdad', 'Tighina', 'Aden') }, outside: pick('Suceava', 'Tunis', 'Buda', 'Zabid') });

// 1541: what Venice gave up in 1540 (050.48), the province of Yemen (050.24), and the province of Buda (060.14), its
// edge against John Sigismund the Tisza (060.16). The Tisza is in no file of Natural Earth, and no OpenStreetMap server
// answered for it: it is drawn in points through the towns on its banks, and its pieces serve the zones of Hungary too
const TISZA = 'the Tisza, which no file fetched for this story draws, in points through Tokaj, Tiszafüred, Szolnok, Csongrád, Szeged and Titel';
const TZ_UP = z.est('the edge of the lands east of the Tisza (060.16) north of Tokaj, from the Polish border by Záhony on the upper Tisza: Kassa left to Ferdinand, Ung and Bereg beyond it; no source gives the line', [[22.55, 49.2], [22.3, 48.7], [22.17, 48.41], [21.75, 48.3], [21.41, 48.12]]);
const TZ_A1 = z.est(`${TISZA}: the river from Tokaj to above Szolnok`, [[21.41, 48.12], [21.25, 48.0], [21.08, 47.93], [20.95, 47.75], [20.77, 47.62], [20.6, 47.5], [20.4, 47.4]]);
const TZ_A2 = z.est(`${TISZA}: the river past Szolnok, kept east of the castle, which stands on its right bank`, [[20.4, 47.4], [20.3, 47.27], [20.23, 47.17], [20.2, 47.0]]);
const TZ_B = z.est(`${TISZA}: the river from below Szolnok to Szeged and the mouth of the Maros`, [[20.2, 47.0], [20.12, 46.85], [20.14, 46.71], [20.18, 46.5], [20.17, 46.26]]);
const TZ_C = z.est(`${TISZA}: the river from the mouth of the Maros to its own mouth in the Danube by Titel`, [[20.17, 46.26], [20.08, 46.07], [20.08, 45.93], [20.13, 45.6], [20.25, 45.35], [20.3, 45.2], [20.27, 45.14]]);
const N41 = z.est('the north edge of the province of Buda of 1541 (060.14), against Ferdinand\'s part, inferred: from the Danube above Buda to the Tisza, Hatvan and Szolnok left to Ferdinand (Szolnok fell in 1552, 070.32); no source gives the line', [[19.02, 47.62], [19.45, 47.5], [19.8, 47.25], [20.2, 47.0]]);
const W41 = z.est('the west edge of the province of Buda in its first year, along the Danube in few points with Buda on its right bank (060.14): Pécs, Siklós and Valpó were taken only in 1543 (060.44); no source gives the line', [[18.92, 45.55], [18.85, 45.8], [18.8, 46.1], [18.88, 46.5], [18.9, 46.9], [18.93, 47.2], [18.95, 47.45], [19.02, 47.62]]);
const B41_CLOSE = z.est('a line inside Syrmia, Ottoman since 1526, from the mouth of the Tisza to the mouth of the Drava: it only closes the province of Buda', [[20.27, 45.14], [19.6, 45.15], [18.92, 45.55]]);
const BUDA = z.region(N41, TZ_B, TZ_C, B41_CLOSE, W41);
const YEMEN = z.region(z.est('the province of Yemen set up in 1539 with Zabid and Aden (050.24): the Tihama coast from Zabid to Mocha and Aden, Sana\'a in the hills left out; no source gives the line; the coast cuts it',
  [[42.7, 16.2], [43.5, 16.2], [43.7, 15.0], [44.0, 14.0], [44.6, 13.5], [45.3, 13.1], [45.3, 12.6], [43.4, 12.5], [42.5, 13.2], [42.6, 15.0], [42.7, 16.2]]));
// Karpathos and Kasos, which Turan names among the islands taken in the spring of 1538 (050.10), and which the peace
// left with the islands Hayreddin had taken (050.48); the outline venice-1503 lacks them, so they are drawn here
const KARPATHOS = z.region(z.est('the open sea round Karpathos and Kasos, which Turan alone names among the islands taken in the spring of 1538 (050.10, disputed), kept by the peace with the islands Hayreddin had taken (050.48), drawn Ottoman from 1541 with Aegina and Skyros; no source gives a line; the coasts cut it',
  [[26.75, 35.28], [27.3, 35.28], [27.3, 35.95], [26.75, 35.95], [26.75, 35.28]]));
const O41 = z.union(O38, V_LOST, YEMEN, BUDA, KARPATHOS);
z.zone('ottomans-1541', { family: 'ottomans', name: 'Ottoman Empire' }, O41, { inside: { ...oIn, ...pick('Baghdad', 'Tighina', 'Buda', 'Pest', 'Nauplia', 'Monemvasia', 'Vrana', 'Nadin', 'Aegina', 'Skyros', 'Karpathos', 'Kasos', 'Zabid', 'Aden') }, outside: pick('Esztergom', 'Szolnok', 'Tinos', 'Naxos', 'Zara', 'Debrecen', 'Pecs', 'Hatvan') });

// 1543: Valpó, Pécs and Siklós (060.44), Esztergom (060.45) and Székesfehérvár (060.46)
const W43 = z.est('the edge of the land taken in 1543 against Ferdinand\'s part: Esztergom, Székesfehérvár, Pécs, Siklós and Valpó inside (060.44 to 060.46), Komárom, Győr and Szigetvár outside (Szigetvár held to 1566, 080.85), the line left by the truce of 1547 (060.52) inferred from them; no source gives it',
  [[18.62, 47.85], [18.45, 47.55], [18.2, 47.3], [18.05, 47.0], [17.95, 46.7], [18.0, 46.35], [18.0, 46.1], [18.05, 45.8], [18.2, 45.55]]);
const T43_CLOSE = z.est('a line inside the Ottoman land of 1541 and of Syrmia: it only closes the land taken in 1543', [[18.2, 45.55], [18.65, 45.45], [18.95, 45.6], [19.15, 46.5], [19.1, 47.0], [19.05, 47.65]]);
const T43_N = z.est('the Danube at Esztergom, the castle on its right bank taken with the town in 1543 (060.45); no source gives the line', [[19.05, 47.65], [18.85, 47.82], [18.62, 47.85]]);
const T43 = z.region(W43, T43_CLOSE, T43_N);
const O43 = z.union(O41, T43);
z.zone('ottomans-1543', { family: 'ottomans', name: 'Ottoman Empire' }, O43, { inside: { ...oIn, ...pick('Buda', 'Esztergom', 'Szekesfehervar', 'Pecs', 'Siklos', 'Valpo', 'Nauplia') }, outside: pick('Szigetvar', 'Gyor', 'Komarom', 'Szolnok', 'Eger', 'Basra') });

// 1546: Basra (040.24, 070.44)
const O46 = z.union(O43, BASRA);
z.zone('ottomans-1546', { family: 'ottomans', name: 'Ottoman Empire' }, O46, { inside: { ...oIn, ...pick('Baghdad', 'Basra', 'Buda') }, outside: pick('Van', 'Tabriz', 'Kars') });

// 1548: Van (070.7, 070.44), as the province of today
const VAN = z.area('070.44', z.feature('van'));
const O48 = z.union(O46, VAN);
z.zone('ottomans-1548', { family: 'ottomans', name: 'Ottoman Empire' }, O48, { inside: { ...oIn, ...pick('Baghdad', 'Basra', 'Van') }, outside: pick('Tabriz', 'Kars', 'Tripoli') });

// 1551: Tripoli (070.17, 070.20)
const TRIPOLI_O = z.region(z.est('Tripoli and its coast with Tajura, an Ottoman province from August 1551 (070.20); how far inland it reached no source gives; the coast cuts it', [[12.6, 33.0], [12.7, 32.6], [13.6, 32.5], [14.0, 32.75], [13.8, 33.1], [12.6, 33.0]]));
const O51 = z.union(O48, TRIPOLI_O);
z.zone('ottomans-1551', { family: 'ottomans', name: 'Ottoman Empire' }, O51, { inside: { ...oIn, ...pick('Van', 'Tripoli') }, outside: pick('Temesvar', 'Szolnok', 'Djerba') });

// 1552: Temesvár with the Banat, Lippa and Solymos (070.30), and Szolnok (070.32)
const BN_MAROS = z.src('070.30', z.feature('mures'), [21.5, 46.13], [20.2, 46.2]);               // the Maros, the Banat's north edge, down to the Tisza
const BN_DANUBE = z.src('070.30', z.feature('danube'), [20.27, 45.14], [21.6, 44.75]);           // the Danube, its south edge, from the Tisza's mouth
const BN_EAST = z.est('the east edge of the province of Temeşvar of 1552 (070.30): Lugos and Karánsebes, which no source puts in it, left out; no source gives the line', [BN_DANUBE.points.at(-1), [21.75, 45.3], [21.78, 45.75], [21.95, 46.05]]);
const BN_LIPPA = z.est('round Lippa and Solymos on the Maros, taken with Temesvár in 1552 (070.30); no source gives the line', [[21.95, 46.05], [21.95, 46.2], [21.55, 46.2], [21.5, 46.13]]);
const BANAT = z.region(BN_MAROS, TZ_C, BN_DANUBE, BN_EAST, BN_LIPPA);
const SZ_N = z.est('the land of Szolnok, taken after Temesvár in 1552 (070.32), between the province of Buda and the Tisza: Hatvan and Eger outside (Eger held for Ferdinand, 070.33); no source gives the line', [[19.45, 47.5], [19.9, 47.55], [20.4, 47.4]]);
const SZ_CLOSE = z.est('a line inside the province of Buda of 1541: it only closes the land of Szolnok', [[20.2, 47.0], [19.6, 47.2], [19.45, 47.5]]);
const SZOLNOK = z.region(SZ_N, TZ_A2, SZ_CLOSE);
const O52 = z.union(O51, BANAT, SZOLNOK);
z.zone('ottomans-1552', { family: 'ottomans', name: 'Ottoman Empire' }, O52, { inside: { ...oIn, ...pick('Van', 'Basra', 'Baghdad', 'Erzurum', 'Bitlis', 'Tripoli', 'Temesvar', 'Lippa', 'Szolnok', 'Buda') }, outside: pick('Eger', 'Lugos', 'Kars', 'Tabriz', 'Szigetvar', 'Djerba') });

// 1560: Djerba under the beylerbey of Tripoli (080.12, 080.85)
const DJERBA = z.inter(z.landAt(T.Djerba), z.region(z.est('Djerba, the island whose fort surrendered on 30 or 31 July 1560 and which was put under Tripoli (080.12, 080.85): the island alone, the coast its edge', [[10.6, 33.55], [11.2, 33.55], [11.2, 34.0], [10.6, 34.0], [10.6, 33.55]])));
const O60 = z.union(O52, DJERBA);
z.zone('ottomans-1560', { family: 'ottomans', name: 'Ottoman Empire' }, O60, { inside: { ...oIn, ...pick('Temesvar', 'Tripoli', 'Djerba') }, outside: pick('Chios', 'Valletta', 'Szigetvar') });

// 1566: Chios, a sanjak from April 1566 (080.55)
const CHIOS = outlineOf('chios-1481', 'Chios, made a sanjak of its own in April 1566 (080.55)', { tol: 0 });
const O66 = z.union(O60, CHIOS);
z.zone('ottomans-1566', { family: 'ottomans', name: 'Ottoman Empire' }, O66, { inside: { ...oIn, ...pick('Temesvar', 'Djerba', 'Chios', 'Buda', 'Belgrade', 'Rhodes', 'Baghdad', 'Tripoli', 'Karpathos', 'Kasos') }, outside: pick('Szigetvar', 'Eger', 'Valletta', 'Tabriz', 'Kars', 'Naxos') });

// ---------------------------------------------------------------------------------------------------------------
// Safavid Iran: the shared safavids-1508, cut by the Ottoman stages on its pages. It holds Basra, which is no state's
// zone from 1534 to 1546 (the design), and Kars, which is left out of both states after Amasya (070.45)
const SAF08 = outlineOf('safavids-1508', 'Safavid Iran after Chaldiran, Azerbaijan with Tabriz and Persian Iraq (040.22)', { tol: 0 });
const SAF34 = z.diff(SAF08, BASRA);
z.zone('safavids-1534', { family: 'safavids', name: 'Safavid Iran' }, SAF34, { inside: pick('Tabriz', 'Isfahan', 'Van'), outside: pick('Basra', 'Istanbul') });
const KARS = z.area('070.45', z.feature('kars'));
z.zone('safavids-1548', { family: 'safavids', name: 'Safavid Iran' }, z.diff(SAF34, KARS), { inside: pick('Tabriz', 'Isfahan'), outside: pick('Basra', 'Kars') });

// ---------------------------------------------------------------------------------------------------------------
// Hungary in parts. The kingdom is the shared hungary-1451 (without its piece at Kilia, Ottoman since 1484); its
// parts are cut from it by the lines below. The eastern kingdom has the lower priority number, so it cuts royal
// Hungary; both are cut by the Ottoman stages.
const H = outlineOf('hungary-1451', 'the Kingdom of Hungary with Croatia, Slavonia and Transylvania', { tol: 0, skip: [T.Kilia] });
// the line between Ferdinand's part and Zápolya's: the north and the south are one line in 1529 and 1530
const LN = z.est('the edge of Ferdinand\'s part in the north, the counties along the Moravian border with Pozsony (030.8, 030.48), inferred; no source gives the line', [[18.95, 50.2], [18.9, 49.5], [18.75, 49.0]]);
const M29 = z.est('the edge of Ferdinand\'s part in 1529, after the campaign stripped him of Buda and his other gains (030.8): the counties along the Austrian and Moravian border with Pozsony, Komárom and Győr, Esztergom and Buda to Zápolya; no source gives the line', [[18.75, 49.0], [18.55, 48.45], [18.3, 48.0], [18.25, 47.75], [18.0, 47.4], [17.75, 47.0], [17.5, 46.7]]);
const M30 = z.est('the edge of Ferdinand\'s part from 1530, with Esztergom and the forts along the Danube he took back (030.29) and held by the terms of 1533 (030.48), and Székesfehérvár, which the design has him lose in 1543 (060.46): Visegrád and Buda to Zápolya; no source gives the line', [[18.75, 49.0], [18.95, 48.45], [18.95, 48.05], [18.88, 47.8], [18.7, 47.5], [18.55, 47.15], [18.15, 46.9], [17.5, 46.7]]);
const LS = z.est('the edge of Ferdinand\'s part in the south, with Croatia and western Slavonia, which no claim gives apart (the design); Szigetvár and Pécs to Zápolya; no source gives the line', [[17.5, 46.7], [17.35, 46.35], [17.45, 45.96], [17.6, 45.6], [17.8, 45.15], [17.8, 43.5]]);
const WCLOSE = z.est('a line through Ottoman Bosnia, Venice, Austria and Moravia: it only closes the west of Hungary', [[17.8, 43.5], [13.0, 43.5], [13.0, 50.2], [18.95, 50.2]]);
const WEST29 = z.region(LN, M29, LS, WCLOSE), WEST30 = z.region(LN, M30, LS, WCLOSE);
const TCLOSE = z.est('a line through Ottoman Serbia and Bosnia, Venice, Austria, Moravia and Poland: it only closes the land west of the Tisza', [[20.27, 45.14], [20.27, 44.65], [19.0, 44.65], [19.0, 43.0], [13.0, 43.0], [13.0, 50.2], [22.55, 50.2], [22.55, 49.2]]);
const WEST_TISZA = z.region(TZ_UP, TZ_A1, TZ_A2, TZ_B, TZ_C, TCLOSE);

z.zone('royal-hungary-1529', { family: 'royal-hungary', name: 'Royal Hungary' }, z.inter(H, WEST29), { inside: pick('Pozsony', 'Zagreb', 'Gyor', 'Sopron', 'Komarom'), outside: pick('Buda', 'Esztergom', 'Kassa', 'Kolozsvar', 'Vienna') });
z.zone('royal-hungary-1530', { family: 'royal-hungary', name: 'Royal Hungary' }, z.inter(H, WEST30), { inside: pick('Pozsony', 'Zagreb', 'Gyor', 'Esztergom', 'Szekesfehervar'), outside: pick('Buda', 'Kassa', 'Kolozsvar', 'Pecs') });
z.zone('royal-hungary-1543', { family: 'royal-hungary', name: 'Royal Hungary' }, z.inter(H, WEST_TISZA), { inside: pick('Pozsony', 'Zagreb', 'Gyor', 'Eger', 'Kassa', 'Szigetvar'), outside: pick('Kolozsvar', 'Debrecen', 'Temesvar', 'Varad', 'Vienna') });
z.zone('eastern-hungary-1529', { family: 'eastern-hungary', name: 'Eastern Hungarian Kingdom' }, z.diff(H, WEST29), { inside: pick('Buda', 'Esztergom', 'Kassa', 'Kolozsvar', 'Temesvar', 'Pecs'), outside: pick('Pozsony', 'Zagreb', 'Gyor') });
z.zone('eastern-hungary-1530', { family: 'eastern-hungary', name: 'Eastern Hungarian Kingdom' }, z.diff(H, WEST30), { inside: pick('Buda', 'Kassa', 'Kolozsvar', 'Temesvar'), outside: pick('Esztergom', 'Szekesfehervar', 'Pozsony', 'Zagreb') });
z.zone('eastern-hungary-1541', { family: 'eastern-hungary', name: 'Eastern Hungarian Kingdom' }, z.diff(H, WEST_TISZA), { inside: pick('Kolozsvar', 'Temesvar', 'Debrecen', 'Varad', 'Szatmar', 'Lippa'), outside: pick('Buda', 'Eger', 'Kassa', 'Pozsony', 'Szolnok') });

// ---------------------------------------------------------------------------------------------------------------
// Ferdinand's other lands, Poland and the west, after the outlines of the stories before
const AUSTRIA = 'the Austrian duchies of the house of Habsburg, Austria, Styria, Carinthia, Carniola and Tyrol, the archduchy Ferdinand held (020.57)';
z.zone('habsburgs-1520', { family: 'habsburgs', name: 'Habsburg lands' }, outlineOf('austria-1400', AUSTRIA, { tol: 0.003 }), { inside: pick('Vienna', 'Graz', 'Ljubljana', 'Innsbruck'), outside: pick('Prague', 'Venice', 'Pozsony') });
const BOHEMIA = 'the lands of the crown of Bohemia, Bohemia, Moravia, Silesia and Lusatia, whose king Ferdinand was elected on 24 October 1526 (020.57)';
z.zone('habsburgs-1526', { family: 'habsburgs', name: 'Habsburg lands' },
  z.union(outlineOf('austria-1400', AUSTRIA, { tol: 0 }), outlineOf('bohemia-1458', BOHEMIA, { tol: 0 }), outlineOf('moravia-1400', BOHEMIA, { tol: 0 }), outlineOf('silesia-1400', BOHEMIA, { tol: 0 }), outlineOf('lusatia-1400', BOHEMIA, { tol: 0 })),
  { inside: pick('Vienna', 'Graz', 'Innsbruck', 'Prague', 'Brno', 'Wroclaw'), outside: pick('Krakow', 'Pozsony', 'Venice') });
// A repair of an overlap the build found: at the corner of the Moldavian border north of the Prut (25.21 E, 48.80 N) the
// edge goes 500 m into Moldavia, which cuts Poland back to its own edge, so no border moves. The corner of 1.8 km2
// was rounded on the Moldavian side alone.
z.zone('poland-1520', { family: 'poland', name: 'Kingdom of Poland' }, across(outlineOf('poland-1481', 'the Kingdom of Poland with the Grand Duchy of Lithuania, Zápolya\'s refuge in 1528 (020.60)', { tol: 0.005 }), 0.5, [25.15, 48.76, 25.36, 48.85]), { inside: pick('Krakow', 'Kiev'), outside: pick('Wroclaw', 'Kassa', 'Suceava') });
z.zone('portugal-1520', { family: 'portugal', name: 'Portugal' }, outlineOf('portugal-1481', 'the Kingdom of Portugal in Iberia, whose fleets the Ottomans met in the Indian Ocean (050.15)'), { inside: pick('Lisbon'), outside: pick('Madrid') });

// Spain: the crowns of Charles V in the south, the outline spain-1504 of ottoman-selim-i, with Tripoli (070.15), Malta and
// Gozo (010.57) and Bejaia (060.30); from 1530 without Malta, Gozo and Tripoli (010.57)
const SP20 = outlineOf('spain-1504', 'the crowns of Spain with Navarre, the Balearics, Sardinia, Sicily and Naples, Malta, and the African towns of Oran, Bejaia (060.30) and Tripoli (070.15)');
z.zone('spain-1520', { family: 'spain', name: 'Spain' }, SP20, { inside: pick('Madrid', 'Palermo', 'Naples', 'Oran', 'Bejaia', 'Tripoli', 'Valletta'), outside: pick('Lisbon', 'Algiers', 'Tunis') });
const TRIPOLI_S = z.town('Tripoli on the African shore, granted to the knights in 1530 (010.57, 070.15): taken out of Spain\'s lands', T.Tripoli, 16);
z.zone('spain-1530', { family: 'spain', name: 'Spain' }, z.diff(SP20, MALTA, TRIPOLI_S), { inside: pick('Madrid', 'Palermo', 'Naples', 'Oran', 'Bejaia'), outside: pick('Valletta', 'Gozo', 'Tripoli', 'Lisbon') });

// The Hafsids are the shared hafsids-1492, taken through shared/zones.yaml as the design asks (shared: hafsids-1492);
// Spain's African towns, the Ottoman Tunis of 1534 and the Ottoman Tripoli of 1551 cut it on its pages, through the
// entries hafsids-1534, -1535 and -1551. Djerba stays in that outline: an entry cannot leave it out, and the task's
// check holds a zone the design gives as shared to the shared outline whole.

z.write();
