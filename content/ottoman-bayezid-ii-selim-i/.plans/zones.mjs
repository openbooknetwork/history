// The zones of ottoman-bayezid-ii-selim-i, as content/ottoman-bayezid-ii-selim-i/.plan/map-design.yaml lists them.
// Run from the repo root:
//   node content/ottoman-bayezid-ii-selim-i/.plans/zones.mjs
// It writes content/ottoman-bayezid-ii-selim-i/shared/zones/<id>.geojson and the manifest .plan/ground.yaml.
// The entries of shared/zones.yaml are written by hand: the shared zones the design names (ottomans-1481 stands as
// it is; dulkadir, knights, ragusa and cyprus take the shared outlines), and the stages of a zone that the build cuts
// back page by page (see below).
//
// How the zones fit. The build cuts every zone by the zones of a lower priority number that share any of its pages,
// once for the whole story. So a zone needs a true edge only against the families of a higher number, and may run
// over the land of a lower number where that family holds it on every page the two share:
//   - the small states (priority 0) lie on top: Venice, the Knights, Ragusa, Chios, Dulkadir, Ramazan, Karaman,
//     Herceg Novi, the Kurdish beys, the Sharifate, Granada and Algiers. Two of them must never overlap, so each is
//     cut by its neighbours of priority 0 here;
//   - the Ottoman stages (1) are drawn one by one, each the stage before with what the sultan took;
//   - a state that only loses land to a family of a lower number takes one outline, and its stages are entries of
//     shared/zones.yaml: mamluks-1516 and mamluks-1516b are mamluks-1481 cut by ottomans-1516b and ottomans-1516c;
//     safavids-1515, -1516 and -1516b are safavids-1508 cut by the Ottoman stage and the Kurdish beys of their pages;
//     aq-qoyunlu-1503 is aq-qoyunlu-1481 cut by safavids-1503; moldavia-1484 is moldavia-1481 cut by the Budjak of
//     ottomans-1484; hafsids-1519 is hafsids-1492 cut by Spain's African towns and Algiers.
//
// Where the design rests a zone on "the outline of the story before", the outline is read from the zone file of
// content/ottoman/ottoman-mehmed-ii (or of content/shared/zones) and becomes an estimate whose reason names it: those
// zones were drawn as one topology with the shared ottomans-1481, so their edges meet it. The outlines are simplified
// by some 200 m, so no zone here is a copy of the other story's file.
import fs from 'fs';
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('ottoman-bayezid-ii-selim-i');
const { turf } = z;
const end = l => l.points.at(-1);

// ---------------------------------------------------------------------------------------------------------------
// Outlines of other zone files, as estimates
const MEHMED = 'content/ottoman/ottoman-mehmed-ii/shared/zones/', SHARED = 'content/shared/zones/';
const fileOf = id => fs.existsSync(`${SHARED}${id}/zone.geojson`) ? `${SHARED}${id}/zone.geojson` : `${MEHMED}${id}.geojson`;
// the parts of a zone file, each { box, ring, holes }, simplified by `tol` degrees
function partsOf(id, tol = 0.002) {
  const g = JSON.parse(fs.readFileSync(fileOf(id), 'utf8')).geometry;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  // a small ring that simplifying would close up is kept as it is
  const simp = r => { if (!tol) return r; const s = turf.simplify(turf.lineString(r), { tolerance: tol, highQuality: true }).geometry.coordinates; return s.length >= 5 ? s : r; };
  return polys.map(p => ({ box: turf.bbox(turf.polygon([p[0]])), ring: simp(p[0]), holes: p.slice(1).filter(h => turf.area(turf.polygon([h])) > 1e6).map(simp) }));   // a hole under 1 km2 is a sliver of the other story's topology
}
// one part as a shape: its outer ring an estimate, its holes cut out
function partShape(part, why) {
  const outer = z.region(z.est(why, part.ring));
  return part.holes.length ? z.diff(outer, ...part.holes.map(h => z.region(z.est(`${why}: a hole of that outline`, h)))) : outer;
}
const holds = (part, p) => turf.booleanPointInPolygon(p, turf.polygon([part.ring.length > 3 ? part.ring : [...part.ring, part.ring[0]]]));
function outlineOf(id, why, { tol, skip = [] } = {}) {
  const parts = partsOf(id, tol).filter(pt => !skip.some(p => holds(pt, p)));
  return z.union(...parts.map(pt => partShape(pt, why)));
}
const after = (id, what) => `${what}, after the outline ${id} of ${fileOf(id).startsWith(SHARED) ? 'content/shared/zones' : 'ottoman-mehmed-ii, the story before'}; no source of this story gives the line`;

// Cutters: the zones of priority 0 that stand as shared outlines, read whole so that no other zone of priority 0
// overlaps them
const RAGUSA_CUT = outlineOf('ragusa-1451', 'the edge of the Republic of Ragusa, the shared outline ragusa-1451, read only to keep the zones of priority 0 off it', { tol: 0 });
const KNIGHTS_CUT = outlineOf('knights-1421', 'the edge of the Knights\' lands, the shared outline knights-1421, read only to keep the zones of priority 0 off it', { tol: 0 });
const DULKADIR_CUT = outlineOf('dulkadir-1451', 'the edge of Dulkadir, the shared outline dulkadir-1451, read only to keep the zones of priority 0 off it', { tol: 0 });

// ---------------------------------------------------------------------------------------------------------------
// Small states of priority 0

// Chios: the island alone
const CHIOS = z.region(z.est('the open sea round Chios, held by the Genoese Maona through these years (the design: the island alone); the coast cuts it', [[25.75, 38.12], [26.2, 38.12], [26.22, 38.4], [26.25, 38.63], [25.75, 38.65], [25.75, 38.12]]));
z.zone('chios-1481', { family: 'chios', name: 'Chios under the Genoese Maona' }, CHIOS, { inside: { Chios: [26.13, 38.37] }, outside: { Çeşme: [26.30, 38.32], Psara: [25.57, 38.58] } });

// Venice, after the outline of 1478 in the story before (the state of 1481: the towns of 040.11), with the mainland
// west of the story before's box (its outline stops at 11° E) to the Adda
const OTRANTO = [18.49, 40.15], LEPANTO = [21.83, 38.39], CORFU = [19.92, 39.62], RAVENNA = [12.2, 44.42], KOTOR = [18.77, 42.42], ZARA = [15.23, 44.12], CANDIA = [25.13, 35.34];
const O_WHY = 'the Ottoman lands at Mehmed II\'s death, the shared outline ottomans-1481 drawn for the story before (010.23, 040.12); no source of this story gives its lines';
const O81 = outlineOf('ottomans-1481', O_WHY, { skip: [OTRANTO], tol: 0 });   // without Otranto, given up in September 1481 (010.25)
// Two corners where the build's rounding made an overlap of some 1 km2. At each the Ottoman outline has a sharp corner
// with a point close beside it, so the build rounds the Ottoman side tightly and the neighbour's side widely, and the
// neighbour comes to lie over the Ottoman land. The neighbour is cut back by a small box round the corner, which leaves
// a few km2 of mountain or coast in no zone: no source gives either line.
const NOTCH_ISPIR = z.mask([[40.335, 40.512], [40.372, 40.512], [40.372, 40.566], [40.335, 40.566]]);
const NOTCH_SUDAK = z.mask([[35.09, 44.85], [35.135, 44.85], [35.135, 44.905], [35.09, 44.905]]);
// The Venetian outline of 1478 still holds the islands and coasts Venice gave up at the peace of 1479; the story
// before cut it by its Ottoman zone, so it is cut here by the Ottoman outline of 1481
const VEN_PARTS = partsOf('venetian-colonies-1478', 0);   // not simplified: its edge with the Ottoman outline stays the one line the two were drawn on
const V_WHY = after('venetian-colonies-1478', 'the lands of Venice before the war of 1499, its towns by 040.11');
const vpart = p => z.diff(partShape(VEN_PARTS.find(pt => holds(pt, p)), V_WHY), O81);
const V_MAIN = vpart(ZARA), V_RAVENNA = vpart(RAVENNA), V_ALB = vpart(KOTOR), V_CORFU = vpart(CORFU), V_LEPANTO = vpart(LEPANTO);
// the part of the Morea, Crete and the islands, which in the story before ran over the sea to Africa: kept north of
// 34.5° and west of the Dodecanese
const V_SOUTH = z.inter(vpart(CANDIA), z.mask([[18.0, 34.5], [26.65, 34.5], [26.65, 41.0], [18.0, 41.0]]));
const ADDA = z.region(z.est('the Venetian mainland west of 11° E, where the story before\'s outline stops: Verona, Brescia, Bergamo and Crema to the Adda, the design\'s "mainland to the Adda", with Mantua and Cremona left out; no source gives the line', [[11.1, 45.2], [10.75, 45.3], [10.45, 45.3], [10.1, 45.25], [9.75, 45.3], [9.53, 45.35], [9.5, 45.6], [9.42, 45.85], [9.6, 46.1], [10.2, 46.25], [10.6, 46.2], [10.9, 45.95], [11.1, 46.0], [11.1, 45.2]]));
// the towns the Ottomans take, each the part of the Venetian outline round it
const MESSENIA = z.inter(V_SOUTH, z.mask([[21.4, 36.6], [22.15, 36.6], [22.15, 37.15], [21.4, 37.15]]));      // Modon, Coron, Navarino
const DURAZZO = z.inter(V_ALB, z.mask([[19.25, 41.1], [19.75, 41.1], [19.75, 41.5], [19.25, 41.5]]));
const CEPHALONIA = z.region(z.est('the open sea round Cephalonia and Ithaca, which Venice kept at the peace of 1503 (040.58); the coast cuts it, Santa Maura to the north left out', [[20.25, 38.0], [20.85, 37.98], [20.92, 38.25], [20.8, 38.53], [20.5, 38.53], [20.3, 38.35], [20.25, 38.0]]));
const ZANTE = z.region(z.est('the open sea round Zante, Venice\'s by 1489 as the design has it (no claim gives it); the coast cuts it', [[20.55, 37.6], [21.05, 37.6], [21.05, 37.98], [20.55, 37.98], [20.55, 37.6]]));
// Cyprus: the island alone. The shared cyprus-1451 leaves the land round Nicosia out, so the island is drawn here
const CYPRUS = z.region(z.est('the open sea round Cyprus, the Lusignan kingdom to February 1489 and Venice\'s after it (the design: the island alone; no claim gives a line); the coast cuts it', [[32.1, 34.95], [32.2, 35.25], [32.9, 35.45], [33.6, 35.42], [34.3, 35.75], [34.75, 35.75], [34.55, 35.45], [34.2, 35.0], [34.2, 34.85], [33.65, 34.62], [32.95, 34.5], [32.35, 34.6], [32.1, 34.95]]));
const V_CYPRUS = CYPRUS;
z.zone('cyprus-1481', { family: 'cyprus', name: 'Kingdom of Cyprus' }, CYPRUS, { inside: { Nicosia: [33.36, 35.17], Famagusta: [33.94, 35.12], Kyrenia: [33.32, 35.34], 'Cape Greco': [34.07, 34.965] }, outside: { Silifke: [33.93, 36.38], Latakia: [35.78, 35.52] } });
const vcut = s => z.diff(s, RAGUSA_CUT, KNIGHTS_CUT, CHIOS);
const V81 = vcut(z.union(V_MAIN, ADDA, V_RAVENNA, V_ALB, V_CORFU, V_LEPANTO, V_SOUTH));
const V89 = vcut(z.union(V_MAIN, ADDA, V_RAVENNA, V_ALB, V_CORFU, V_LEPANTO, V_SOUTH, ZANTE, V_CYPRUS));
const V99 = z.diff(V89, V_LEPANTO);
const V00 = z.diff(V99, MESSENIA);
const V03 = z.union(z.diff(V00, DURAZZO), CEPHALONIA);
const VEN = 'Republic of Venice';
const vt = { Venice: [12.34, 45.44], Bergamo: [9.67, 45.7], Zara: ZARA, Kotor: KOTOR, Corfu: CORFU, Candia: CANDIA, Nauplia: [22.8, 37.57], Monemvasia: [23.05, 36.69] };
const vo = { Mantua: [10.79, 45.16], Ragusa: [18.09, 42.65], Rhodes: [28.22, 36.43], Chios: [26.13, 38.37], Benghazi: [20.07, 32.12], Alexandria: [29.92, 31.2] };
const MODON = [21.70, 36.82], CORON = [21.96, 36.80], NAVARINO = [21.67, 36.92], DURRES = [19.45, 41.32], CEPH = [20.55, 38.2], ZAKYNTHOS = [20.85, 37.78], NICOSIA = [33.36, 35.17];
z.zone('venice-1481', { family: 'venice', name: VEN }, V81, { inside: { ...vt, Lepanto: LEPANTO, Modon: MODON, Durazzo: DURRES }, outside: { ...vo, Zante: ZAKYNTHOS, Nicosia: NICOSIA } });
z.zone('venice-1489', { family: 'venice', name: VEN }, V89, { inside: { ...vt, Lepanto: LEPANTO, Modon: MODON, Zante: ZAKYNTHOS, Nicosia: NICOSIA }, outside: vo });
z.zone('venice-1499', { family: 'venice', name: VEN }, V99, { inside: { ...vt, Modon: MODON, Coron: CORON, Durazzo: DURRES }, outside: { ...vo, Lepanto: LEPANTO } });
z.zone('venice-1500', { family: 'venice', name: VEN }, V00, { inside: { ...vt, Durazzo: DURRES, Nicosia: NICOSIA }, outside: { ...vo, Lepanto: LEPANTO, Modon: MODON, Coron: CORON, Navarino: NAVARINO } });
z.zone('venice-1503', { family: 'venice', name: VEN }, V03, { inside: { ...vt, Cephalonia: CEPH, Nicosia: NICOSIA }, outside: { ...vo, Lepanto: LEPANTO, Modon: MODON, Durazzo: DURRES, 'Santa Maura': [20.66, 38.72] } });

// Herceg Novi, the last land of the Duchy of Saint Sava
const NOVI = z.region(z.est('Herceg Novi and its coast at the mouth of the Bay of Kotor, the last stronghold of the duchy (010.30, 010.31): Konavle (Ragusa\'s) to the west and Risan and Kotor (Venice\'s) to the east left out; no source gives the line', [[18.42, 42.38], [18.47, 42.48], [18.50, 42.58], [18.62, 42.56], [18.68, 42.49], [18.62, 42.44], [18.55, 42.40], [18.42, 42.38]]));
z.zone('herzegovina-1481', { family: 'herzegovina', name: 'Duchy of Saint Sava' }, z.diff(NOVI, RAGUSA_CUT, V81), { inside: { 'Herceg Novi': [18.54, 42.455] }, outside: { Kotor: KOTOR, Ragusa: [18.09, 42.65] } });

// Karaman's last ground in İçel
const ICEL = z.region(z.est('the mountains of İçel, Karaman\'s last ground under Kasım Bey to 1483 (010.45): Ermenek, Mut and Silifke inside, Mamluk Tarsus outside, inferred from Cem\'s road by Silifke and the outline of Karaman in the story before; no source gives a line', [[32.3, 35.95], [33.5, 36.0], [34.25, 36.25], [34.35, 36.6], [33.9, 37.0], [33.0, 36.95], [32.4, 36.75], [32.3, 35.95]]));
z.zone('karaman-1481', { family: 'karaman', name: 'Karaman under Kasım Bey' }, ICEL, { inside: { Silifke: [33.93, 36.38], Mut: [33.43, 36.65], Ermenek: [32.89, 36.64] }, outside: { Tarsus: [34.9, 36.92], Konya: [32.49, 37.87] } });

// Ramazan in the Cilician plain
const RAMAZAN = z.diff(z.region(z.est('the land of the Ramazan lords, Adana and Misis in the eastern Cilician plain (020.15): Mamluk Tarsus and Sis outside, Dulkadir\'s edge to the north-east; no source gives a line', [[35.0, 36.55], [35.0, 37.15], [35.55, 37.3], [36.0, 37.2], [36.15, 36.95], [36.0, 36.7], [35.8, 36.5], [35.0, 36.55]])), DULKADIR_CUT);
z.zone('ramazan-1481', { family: 'ramazan', name: 'Lords of Ramazan' }, RAMAZAN, { inside: { Adana: [35.32, 37.0], Misis: [35.63, 36.96] }, outside: { Tarsus: [34.9, 36.92], Sis: [35.82, 37.45] } });

// The Sharifate: the Hejaz, which 110.29 names, by the provinces of Mecca and Medina of today, kept to the coast and its hills
const HEJAZ = z.diff(z.union(z.area('110.29', z.feature('makkah')), z.area('110.29', z.feature('madinah'))), z.mask([[41.2, 27.5], [46.0, 27.5], [46.0, 18.0], [41.2, 18.0]]));
z.zone('sharifate-1481', { family: 'sharifate', name: 'Sharifate of Mecca' }, HEJAZ, { inside: { Mecca: [39.83, 21.42], Medina: [39.61, 24.47], Jeddah: [39.17, 21.54], Yanbu: [38.06, 24.09] }, outside: { Riyadh: [46.72, 24.69], Aqaba: [35.0, 29.53] } });

// Granada, the last of the emirate
const GRANADA = z.region(z.est('the city of Granada with its Vega and the Alpujarras, all that was left of the emirate in 1491 (030.1): Loja, Málaga, Almería and the coast towns already Castile\'s; no source gives the line', [[-3.85, 37.3], [-3.45, 37.35], [-3.15, 37.2], [-2.95, 37.0], [-2.85, 36.85], [-3.0, 36.6], [-3.55, 36.65], [-3.6, 36.85], [-3.75, 37.0], [-3.85, 37.15], [-3.85, 37.3]]));
z.zone('granada-1491', { family: 'granada', name: 'Emirate of Granada' }, GRANADA, { inside: { Granada: [-3.6, 37.18] }, outside: { Málaga: [-4.42, 36.72], Almería: [-2.46, 36.84], Loja: [-4.15, 37.17] } });

// Algiers under Hayreddin
const ALGIERS = z.region(z.est('Algiers and the coast round it, the Mitidja, which Hayreddin held after Oruç\'s death (110.19, 110.20); no source gives the line', [[2.2, 36.95], [2.3, 36.45], [3.1, 36.3], [3.9, 36.5], [4.1, 36.98], [3.1, 37.05], [2.2, 36.95]]));
z.zone('algiers-1519', { family: 'hayreddin', name: 'Algiers under Hayreddin' }, ALGIERS, { inside: { Algiers: [3.06, 36.75] }, outside: { Bejaia: [5.08, 36.75], Oran: [-0.64, 35.7] } });

// ---------------------------------------------------------------------------------------------------------------
// The east: Diyarbekir, the Kurdish beys and Arab Iraq. Lines shared by the zones that meet on them
// KA: between Ottoman Amid (1516) and the Kurdish beys; KW: between the beys and Harput; AS1, AS2: Amid's south and west
const KA = z.est('the edge of Amid, Ergani and Mardin\'s town, Ottoman from 1515-1516 (080.24, 080.37), with the lands of the Kurdish beys who came over (080.27): Eğil, Silvan and Hasankeyf outside; no source gives a line', [[39.75, 38.42], [39.95, 38.2], [40.3, 38.1], [40.6, 38.0], [40.85, 37.7], [41.0, 37.45], [40.95, 37.15]]);
const KW = z.est('the edge of the Kurdish beys of Palu and Çemişkezek (080.27) with Harput, Safavid until autumn 1516 (080.38); no source gives a line', [[39.75, 38.42], [39.62, 38.62], [39.45, 38.85], [39.1, 38.95], [38.75, 38.98]]);
const AS1 = z.est('the south edge of Ottoman Mardin and Amid, on the edge of the Mesopotamian plain, the frontier of 080.45 east of the Euphrates; no source gives a line', [[40.95, 37.15], [40.9, 37.05], [40.3, 37.08], [39.75, 37.3]]);
const AS2 = z.est('the west edge of Ottoman Amid with Çermik inside (080.37), Urfa and Harput outside until autumn 1516 (080.38); no source gives a line', [[39.75, 37.3], [39.3, 37.75], [39.2, 38.0], [39.4, 38.3], [39.75, 38.42]]);
const AMID = z.region(KA, AS1, AS2);
const KN = z.est('the north edge of the Kurdish beys\' lands, Çemişkezek, Palu, Sason and Bitlis inside (080.27), inferred from the seats; no source gives a line', [[38.75, 38.98], [38.7, 39.2], [39.3, 39.3], [40.1, 39.1], [41.0, 38.95], [41.9, 38.85], [42.4, 38.75]]);
const KE = z.est('the east edge of the Kurdish beys\' lands, Bitlis and Cizre inside (080.27), Van outside; no source gives a line', [[42.4, 38.75], [42.8, 38.45], [42.75, 37.9], [42.55, 37.35], [42.35, 37.1]]);
const KS = z.est('the south edge of the Kurdish beys\' lands below Cizre and Hasankeyf (080.27), on the edge of the plain; no source gives a line', [[42.35, 37.1], [41.5, 37.15], [40.95, 37.15]]);
const KURDS = z.diff(z.region(KN, KE, KS, z.back(KA), KW), DULKADIR_CUT);
z.zone('kurdish-beys-1516', { family: 'kurdish-beys', name: 'Kurdish beys' }, KURDS, { inside: { Bitlis: [42.11, 38.4], Cizre: [42.19, 37.33], Hasankeyf: [41.42, 37.71], Siirt: [41.94, 37.93], Eğil: [40.07, 38.26], Çemişkezek: [38.91, 39.06], Silvan: [41.0, 38.14], Palu: [39.93, 38.69], Sason: [41.42, 38.33] }, outside: { Amid: [40.22, 37.91], Mardin: [40.73, 37.31], Harput: [39.25, 38.7], Ergani: [39.76, 38.27], Van: [43.38, 38.5] } });

// ---------------------------------------------------------------------------------------------------------------
// The Mamluks: the outline of 1469 in the story before (whose box stopped at 29.5° N), with Egypt to Aswan and Sinai
const MAM_REF = outlineOf('mamluks-1469', after('mamluks-1469', 'the Mamluk Sultanate by provinces and towns, its frontier with Dulkadir and the Ottomans as 020.13 and 080.45 give it'));
const EGYPT_S = z.region(z.est('Egypt west of 31° E and south of the story before\'s box, with Alexandria, to Aswan and the first cataract, and Sinai: the desert of the west at 25° E and Nubia beyond Aswan no state of the story; no source gives the line', [[31.3, 30.3], [31.3, 32.0], [25.0, 32.0], [25.0, 23.9], [35.7, 23.9]]),
  z.est('the Red Sea and the Gulf of Aqaba off Egypt and Sinai, the Hejaz coast left out: the coast cuts it', [[35.7, 23.9], [35.3, 25.5], [34.8, 27.2], [34.6, 28.0], [34.75, 28.6], [34.95, 29.45], [34.95, 30.3], [31.3, 30.3]]));
const MAM = z.union(MAM_REF, EGYPT_S);
z.zone('mamluks-1481', { family: 'mamluks', name: 'Mamluk Sultanate' }, MAM, { inside: { Cairo: [31.24, 30.04], Aswan: [32.9, 24.09], Damascus: [36.3, 33.51], Aleppo: [37.16, 36.2], Gaza: [34.46, 31.5], Tarsus: [34.9, 36.92], Malatya: [38.31, 38.35], Ayntab: [37.38, 37.07] }, outside: { Urfa: [38.79, 37.16], Amid: [40.22, 37.91], Konya: [32.49, 37.87], Mecca: [39.83, 21.42] } });

// S16: Aleppo's land after Marj Dabiq against the Syria the Mamluks kept until October 1516
const S16 = z.est('the south edge of Aleppo\'s land, which opened its gates after Marj Dabiq (090.36), against Hama, Homs and Damascus, which follow on the damascus page (090.42); Latakia and Raqqa left to the Mamluks; no source gives the line', [[35.55, 35.85], [35.85, 35.8], [36.35, 35.75], [36.8, 35.55], [37.6, 35.55], [38.3, 35.75], [38.6, 35.9], [39.2, 36.2], [40.5, 36.3]]);
const SOUTH16 = z.region(S16, z.est('a line round the south of the Mamluk lands: it only closes the land south of Aleppo\'s edge', [[40.5, 36.3], [41.5, 36.3], [41.5, 20.0], [24.0, 20.0], [24.0, 34.6], [35.55, 34.6], [35.55, 35.85]]));
const NORTH16 = z.diff(MAM, SOUTH16);
// SINAI: the edge of Egypt and Sinai with Palestine, Gaza to Syria (090.52)
const SINAI = z.est('the edge of Egypt and Sinai with Palestine, Gaza on the Syrian side (090.52) and the desert to the head of the Gulf of Aqaba; no source gives the line', [[34.15, 31.6], [34.24, 31.31], [34.6, 30.6], [34.95, 29.5], [34.85, 29.2]]);
const EGYPT_SIDE = z.region(SINAI, z.est('a line round Egypt and Sinai, by the sea and the desert: it only closes them', [[34.85, 29.2], [34.5, 22.0], [24.0, 22.0], [24.0, 32.5], [34.15, 32.5], [34.15, 31.6]]));
const SYRIA = z.diff(MAM, EGYPT_SIDE);

// ---------------------------------------------------------------------------------------------------------------
// Aq Qoyunlu and the Safavids, after the outline of 1474 in the story before, whose box stopped at 53° E and 29.5° N
const AQ_REF = z.diff(outlineOf('aq-qoyunlu-1474', after('aq-qoyunlu-1474', 'the lands of the Aq Qoyunlu that Ismail took by 1508 (050.7)')), z.country('Saudi Arabia'));
const PERSIA_E = z.region(z.est('Fars and Kerman east and south of the story before\'s box, with Shiraz, Yazd and Bam, and the edge of Khorasan by Semnan and the Dasht-e Kavir, which the design never draws Safavid; no source gives the line', [[52.95, 36.9], [53.5, 36.8], [54.5, 36.0], [55.5, 33.5], [57.5, 31.5], [59.0, 30.0], [58.8, 27.0]]),
  z.est('the Persian Gulf and the Strait of Hormuz off Fars and Kerman: the coast cuts it', [[58.8, 27.0], [57.6, 25.6], [56.5, 26.4], [54.5, 26.2], [52.0, 27.0], [50.5, 28.6], [49.5, 29.55], [52.95, 29.55], [52.95, 36.9]]));
const KHUZ = z.region(z.est('Khuzistan, east of the Shatt al-Arab and below the Zagros, which the Aq Qoyunlu did not keep after Hamadan and Ismail took in 1508 (050.7, the design); no source gives the line', [[47.6, 31.0], [47.6, 32.6], [48.5, 33.0], [50.0, 32.2], [50.6, 30.6], [50.2, 29.9]]),
  z.est('the head of the Persian Gulf and the Shatt al-Arab, Basra on the Iraqi side: the coast cuts it', [[50.2, 29.9], [49.0, 29.6], [48.3, 29.8], [48.0, 30.5], [47.6, 31.0]]));
const AQ = z.diff(z.union(AQ_REF, PERSIA_E), KHUZ);
const SAF08 = z.union(AQ_REF, PERSIA_E, KHUZ);
// DI: Diyarbekir and Arab Iraq, left to the Aq Qoyunlu after Hamadan
const DI = z.region(z.est('the edge of Diyarbekir and Arab Iraq, which the Aq Qoyunlu kept after Hamadan (050.6, 050.7), with Ismail\'s lands, Erzincan, Kemah, Van and Persian Iraq: Harput and Çemişkezek inside, Kemah outside; no source gives the line', [[38.4, 38.9], [39.6, 39.05], [40.5, 38.95], [41.5, 38.7], [42.3, 38.5], [43.0, 37.6], [44.3, 37.2], [45.5, 35.5], [46.0, 34.0], [47.5, 33.0], [47.6, 32.6], [47.6, 31.0], [48.0, 30.5], [48.3, 29.8]]),
  z.est('a line round the west of Diyarbekir and Arab Iraq, in the desert and the Mamluk lands: it only closes them', [[48.3, 29.8], [47.0, 29.0], [40.0, 32.0], [38.0, 37.0], [38.4, 38.9]]));
const SAF03 = z.diff(SAF08, DI, KHUZ);
const aqIn = { Tabriz: [46.3, 38.07], Hamadan: [48.51, 34.8], Isfahan: [51.67, 32.65], Shiraz: [52.54, 29.6], Kerman: [57.08, 30.28], Kemah: [38.48, 39.6], Erzincan: [39.49, 39.75] };
const aqOut = { Mashhad: [59.6, 36.3], Riyadh: [46.72, 24.69], Aleppo: [37.16, 36.2] };
z.zone('aq-qoyunlu-1481', { family: 'aq-qoyunlu', name: 'Aq Qoyunlu' }, z.diff(AQ, NOTCH_ISPIR), { inside: { ...aqIn, Amid: [40.22, 37.91], Baghdad: [44.4, 33.3], Mosul: [43.13, 36.34] }, outside: { ...aqOut, Ahvaz: [48.67, 31.32] } });
z.zone('safavids-1503', { family: 'safavids', name: 'Safavid Iran of Shah Ismail' }, SAF03, { inside: aqIn, outside: { ...aqOut, Amid: [40.22, 37.91], Baghdad: [44.4, 33.3], Mosul: [43.13, 36.34], Harput: [39.25, 38.7], Ahvaz: [48.67, 31.32] } });
z.zone('safavids-1508', { family: 'safavids', name: 'Safavid Iran of Shah Ismail' }, SAF08, { inside: { ...aqIn, Amid: [40.22, 37.91], Harput: [39.25, 38.7], Mardin: [40.73, 37.31], Urfa: [38.79, 37.16], Baghdad: [44.4, 33.3], Mosul: [43.13, 36.34], Ahvaz: [48.67, 31.32] }, outside: aqOut });

// ---------------------------------------------------------------------------------------------------------------
// The Ottoman stages, from the shared outline of 1481
// the Budjak between the Kilia arm of the Danube and the Dniester (020.5)
const KILIA = z.src('020.5', z.feature('kilia-arm'), [28.79, 45.31], [29.66, 45.22]);
const BSEA = z.est('the open sea off the Budjak coast: the coast cuts it', [end(KILIA), [30.0, 45.4], [30.6, 46.0], [30.48, 46.1]]);
const DNIESTER = z.src('020.5', z.feature('dniester'), [30.48, 46.1], [30.1, 46.45]);
const BNORTH = z.est('the inland edge of the land of Kilia and Akkerman: with the two towns the whole Black Sea coast was the sultan\'s (020.5), and the Budjak between them is inferred from them; no source gives a line', [end(DNIESTER), [29.6, 46.1], [29.1, 45.65], [28.79, 45.31]]);
const BUDJAK = z.region(KILIA, BSEA, DNIESTER, BNORTH);
const ZETA = outlineOf('zeta-1451', 'Zeta, the Crnojević\'s land, a sanjak from 1499, after the shared outline zeta-1451 (the design: no other holder after 1499)', { tol: 0.002 });
const ERZ = z.area('080.21', z.feature('erzincan')), BAY = z.area('080.21', z.feature('bayburt'));   // the sanjaks of Erzincan and Bayburt, with Kemah (070.45)
const KELKIT = z.region(z.est('the land between the frontier of 1503 and the sanjaks of Erzincan and Bayburt (080.21), with Kelkit and Şiran; no source gives a line', [[38.3, 39.9], [39.0, 40.35], [39.6, 40.55], [40.1, 40.68], [40.3, 40.35], [39.6, 40.0], [38.6, 39.6], [38.3, 39.9]]));
const SINJAR = z.town('Sinjar, which came over after Koçhisar (080.37)', [41.87, 36.32], 15);
const BIRECIK = z.town('Birecik, which gave itself up after Koçhisar (080.37), the castle on the Euphrates crossing', [37.99, 37.03], 12);
const UH = z.region(AS2, KW, z.est('Ruha (Urfa) and Harput, which came in during the siege of Mardin or in the autumn of 1516 (080.38): the land between the Euphrates and Amid, Birecik on the river already Ottoman (080.37); no source gives a line', [[38.75, 38.98], [38.6, 38.5], [38.3, 37.8], [37.95, 37.3], [38.0, 36.75], [39.3, 36.7], [39.75, 37.3]]));
const MOSUL = z.town('Mosul, which İlhan has come in with Ruha and Harput (080.38)', [43.13, 36.34], 20);

const O82 = z.union(O81, NOVI);
const O84 = z.union(O82, BUDJAK);
const O99 = z.union(O84, V_LEPANTO, ZETA);
const O00 = z.union(O99, MESSENIA);
const O03 = z.diff(z.union(O00, DURAZZO), CEPHALONIA);
const O15 = z.union(O03, ERZ, BAY, KELKIT);
const O16 = z.union(O15, AMID, SINJAR, BIRECIK);
const O16b = z.union(O16, NORTH16, UH, MOSUL);
const O16c = z.union(O16b, SYRIA);
const O17 = z.union(O16b, MAM);
const OTT = 'Ottoman state';
const oIn = { Istanbul: [28.97, 41.01], Bursa: [29.06, 40.19], Edirne: [26.56, 41.68], Trebizond: [39.72, 41.0], Caffa: [35.38, 45.03] };
const oOut = { Otranto: OTRANTO, Tabriz: [46.3, 38.07], Belgrade: [20.46, 44.82], Rhodes: [28.22, 36.43] };
z.zone('ottomans-1482', { family: 'ottomans', name: OTT }, O82, { inside: { ...oIn, 'Herceg Novi': [18.54, 42.455] }, outside: { ...oOut, Kilia: [29.26, 45.43], Lepanto: LEPANTO } });
z.zone('ottomans-1484', { family: 'ottomans', name: OTT }, O84, { inside: { ...oIn, Kilia: [29.26, 45.43], Akkerman: [30.35, 46.2] }, outside: { ...oOut, Lepanto: LEPANTO } });
z.zone('ottomans-1499', { family: 'ottomans', name: OTT }, O99, { inside: { ...oIn, Lepanto: LEPANTO, Cetinje: [18.92, 42.39] }, outside: { ...oOut, Modon: MODON } });
z.zone('ottomans-1500', { family: 'ottomans', name: OTT }, O00, { inside: { ...oIn, Lepanto: LEPANTO, Modon: MODON, Coron: CORON, Navarino: NAVARINO }, outside: { ...oOut, Durazzo: DURRES } });
z.zone('ottomans-1503', { family: 'ottomans', name: OTT }, O03, { inside: { ...oIn, Modon: MODON, Durazzo: DURRES, 'Santa Maura': [20.66, 38.72] }, outside: { ...oOut, Cephalonia: CEPH, Nauplia: [22.8, 37.57], Kemah: [38.48, 39.6] } });
z.zone('ottomans-1515', { family: 'ottomans', name: OTT }, O15, { inside: { ...oIn, Kemah: [38.48, 39.6], Erzincan: [39.49, 39.75], Bayburt: [40.23, 40.26] }, outside: { ...oOut, Amid: [40.22, 37.91], Malatya: [38.31, 38.35] } });
z.zone('ottomans-1516', { family: 'ottomans', name: OTT }, O16, { inside: { ...oIn, Amid: [40.22, 37.91], Mardin: [40.73, 37.31], Ergani: [39.76, 38.27], Çermik: [39.45, 38.14], Sinjar: [41.87, 36.32], Birecik: [37.99, 37.03] }, outside: { ...oOut, Urfa: [38.79, 37.16], Harput: [39.25, 38.7], Aleppo: [37.16, 36.2], Malatya: [38.31, 38.35] } });
z.zone('ottomans-1516b', { family: 'ottomans', name: OTT }, O16b, { inside: { ...oIn, Aleppo: [37.16, 36.2], Malatya: [38.31, 38.35], Ayntab: [37.38, 37.07], Urfa: [38.79, 37.16], Harput: [39.25, 38.7], Mosul: [43.13, 36.34] }, outside: { ...oOut, Hama: [36.75, 35.13], Damascus: [36.3, 33.51], Baghdad: [44.4, 33.3] } });
z.zone('ottomans-1516c', { family: 'ottomans', name: OTT }, O16c, { inside: { ...oIn, Damascus: [36.3, 33.51], Tripoli: [35.84, 34.43], Beirut: [35.5, 33.89], Gaza: [34.46, 31.5], Jerusalem: [35.23, 31.78] }, outside: { ...oOut, Cairo: [31.24, 30.04], 'El Arish': [33.8, 31.13] } });
z.zone('ottomans-1517', { family: 'ottomans', name: OTT }, O17, { inside: { ...oIn, Cairo: [31.24, 30.04], Alexandria: [29.92, 31.2], Aswan: [32.9, 24.09], Damascus: [36.3, 33.51] }, outside: { ...oOut, Baghdad: [44.4, 33.3] } });

// ---------------------------------------------------------------------------------------------------------------
// Georgia, the north and Europe, after the outlines of the story before
z.zone('georgia-1481', { family: 'georgia', name: 'Georgian kingdoms' }, outlineOf('georgia-1451', after('georgia-1451', 'the Georgian lands Selim raided from Trebizond (060.5)')), { inside: { Tbilisi: [44.79, 41.72], Kutaisi: [42.7, 42.27] }, outside: { Trebizond: [39.72, 41.0], Tabriz: [46.3, 38.07] } });
z.zone('crimea-1481', { family: 'crimea', name: 'Crimean Khanate' }, z.diff(outlineOf('crimea-1451', after('crimea-1451', 'the Crimean Khanate, the sultan\'s ally (020.4, 060.6)')), NOTCH_SUDAK), { inside: { Bakhchysarai: [33.86, 44.75], Perekop: [33.69, 46.16] }, outside: { Caffa: [35.38, 45.03] } });
const POL_EAST = z.region(z.est('the Lithuanian lands of the steppe to the Dnieper, with Kiev and Bratslav, east of the story before\'s Poland: the Dnieper drawn in few points through Kiev and Cherkasy; no source of this story gives the line', [[27.3, 52.3], [30.6, 52.3], [30.5, 51.2], [30.52, 50.45], [31.4, 49.8], [32.06, 49.44], [33.4, 49.07]]),
  z.est('the steppe edge of the Lithuanian lands with the Crimean Khanate and Moldavia, on the Dniester and in the open steppe; no source gives the line', [[33.4, 49.07], [33.0, 48.5], [31.0, 47.8], [29.5, 48.2], [27.3, 48.4], [27.3, 52.3]]));
z.zone('poland-1481', { family: 'poland', name: 'Poland and Lithuania' }, z.union(outlineOf('poland-1451', after('poland-1451', 'Poland with Red Ruthenia and Podolia')), POL_EAST), { inside: { Kraków: [19.94, 50.06], Lwów: [24.03, 49.84], Kiev: [30.5, 50.45], Kamianets: [26.58, 48.68] } });
z.zone('hungary-1481', { family: 'hungary', name: 'Kingdom of Hungary' }, outlineOf('hungary-1480', after('hungary-1480', 'Hungary with Croatia, Slavonia, Transylvania, Jajce, Srebrenik and Belgrade; Jajce held in 1493 (030.7) and Krbava gained the Ottomans no land (030.14)')), { inside: { Buda: [19.04, 47.5], Belgrade: [20.46, 44.82], Jajce: [17.27, 44.34], Srebrenik: [18.49, 44.70], Zagreb: [15.98, 45.81] }, outside: { Sarajevo: [18.41, 43.86] } });
z.zone('moldavia-1481', { family: 'moldavia', name: 'Principality of Moldavia' }, outlineOf('moldavia-1465', after('moldavia-1465', 'Moldavia between the Carpathians, the Dniester and the Black Sea, with Kilia and Akkerman until 1484 (020.5)')), { inside: { Suceava: [26.25, 47.65], Kilia: [29.26, 45.43], Akkerman: [30.35, 46.2] } });
z.zone('wallachia-1481', { family: 'wallachia', name: 'Wallachia' }, outlineOf('wallachia-1462', after('wallachia-1462', 'Wallachia between the southern Carpathians and the Danube')), { inside: { Târgoviște: [25.46, 44.93] }, outside: { Giurgiu: [25.97, 43.9] } });
const NAPLES = outlineOf('naples-1480', after('naples-1480', 'the Kingdom of Naples, the south of Italy below the Papal States (010.25 for Otranto)'));
z.zone('naples-1481', { family: 'naples', name: 'Kingdom of Naples' }, NAPLES, { inside: { Naples: [14.25, 40.85], Bari: [16.87, 41.12] }, outside: { Rome: [12.5, 41.9], Palermo: [13.36, 38.12] } });
z.zone('papal-states-1481', { family: 'papacy', name: 'Papal States' }, outlineOf('papal-states-1451', after('papal-states-1451', 'the Papal States, from Rome across Umbria and the Marches to Romagna')), { inside: { Rome: [12.5, 41.9], Perugia: [12.39, 43.11], Ancona: [13.52, 43.62] }, outside: { Naples: [14.25, 40.85], Florence: [11.25, 43.77] } });

// France: the kingdom of today without the lands of the Empire and Savoy and Corsica; with Roussillon until September 1493
const KEDGE = z.est('the kingdom\'s edge on the east, with Lorraine, Alsace, the county of Burgundy, Bresse, Savoy and Nice outside: along the Meuse, the Saône and the Rhône to Lyon, then between Dauphiné and Provence and Savoy to the Var (the design: France without Savoy and Nice); no source gives the line', [[5.0, 50.2], [5.3, 49.5], [5.65, 48.6], [5.6, 48.0], [5.6, 47.6], [5.3, 47.2], [5.1, 46.6], [4.85, 46.2], [4.85, 45.75], [5.1, 45.6], [5.7, 45.5], [6.0, 45.3], [6.6, 45.0], [6.9, 44.6], [6.95, 44.2], [7.0, 43.85], [6.95, 43.6], [7.2, 43.0]]);
const EMPIRE = z.region(KEDGE, z.est('a line east of the kingdom, in the sea and the lands of the Empire: it only closes them', [[7.2, 43.0], [10.0, 43.0], [10.0, 51.5], [5.0, 51.5], [5.0, 50.2]]));
const CORB = z.est('the edge of Roussillon and the Cerdagne along the Corbières, held by France from 1463 and given back to Aragon in 1493 (no claim gives it), after the Pyrénées-Orientales of today; no source gives the line', [[3.2, 42.93], [2.86, 42.91], [2.38, 42.85], [2.33, 42.71], [2.10, 42.66], [1.96, 42.60], [1.72, 42.50]]);
const ROUSSILLON = z.region(CORB, z.est('south of the Pyrenees and the open sea: Spain and the coast cut it, and it only closes Roussillon', [[1.72, 42.50], [1.6, 42.2], [3.6, 42.2], [3.6, 42.93], [3.2, 42.93]]));
const BRITTANY = z.region(z.est('the march of Brittany with Normandy, Maine, Anjou and Poitou, Nantes inside, the duchy outside the kingdom until Anne\'s marriage to Charles VIII in December 1491 (the design); no source gives the line', [[-1.5, 48.75], [-1.05, 48.6], [-1.05, 48.3], [-1.1, 47.9], [-1.05, 47.6], [-1.2, 47.3], [-1.9, 46.95], [-2.3, 46.95]]),
  z.est('the open sea round Brittany: the coast cuts it', [[-2.3, 46.95], [-5.5, 47.5], [-5.5, 48.9], [-1.5, 48.75]]));
// the French part of Roussillon and the Cerdagne, French until Charles VIII gave Perpignan back to Ferdinand on the eve
// of the Italian war (Charles_VIII_of_France.wiki line 86), by the treaty of Barcelona in 1493
const R_FR = z.inter(ROUSSILLON, z.country('France'));
const FR92 = z.noIslands(z.diff(z.country('France'), EMPIRE), [[9.1, 42.15]]);
const FR93 = z.diff(FR92, R_FR);
z.zone('france-1481', { family: 'france', name: 'Kingdom of France' }, z.diff(FR92, BRITTANY), { inside: { Paris: [2.35, 48.86], Marseille: [5.37, 43.3], Lyon: [4.83, 45.76], Perpignan: [2.9, 42.7] }, outside: { Nantes: [-1.55, 47.22], Nice: [7.27, 43.7], Chambéry: [5.92, 45.57], Ajaccio: [8.74, 41.92] } });
z.zone('france-1492', { family: 'france', name: 'Kingdom of France' }, FR92, { inside: { Paris: [2.35, 48.86], Nantes: [-1.55, 47.22], Rennes: [-1.68, 48.11], Perpignan: [2.9, 42.7] }, outside: { Nice: [7.27, 43.7], Ajaccio: [8.74, 41.92] } });
z.zone('france-1493', { family: 'france', name: 'Kingdom of France' }, FR93, { inside: { Paris: [2.35, 48.86], Nantes: [-1.55, 47.22], Rennes: [-1.68, 48.11] }, outside: { Nice: [7.27, 43.7], Perpignan: [2.9, 42.7], Ajaccio: [8.74, 41.92] } });

// Castile and Aragon: the kingdoms of today, with Roussillon from September 1493, and Sicily, Sardinia and Malta
const SP_WHY = 'the crowns of Ferdinand and Isabella, which no source of the story bounds: the kingdom of today with Roussillon and the Balearics';
const PENINSULA = z.diff(z.region(z.est(`${SP_WHY}; the open sea round the peninsula, Africa left out, the coast cuts it`, [[-1.0, 44.0], [-9.8, 44.0], [-9.8, 37.0], [-7.4, 37.0], [-6.5, 36.5], [-5.6, 36.0], [-4.5, 36.3], [-2.0, 36.55], [-1.0, 37.3], [0.5, 38.3], [4.5, 39.2], [4.6, 40.1], [3.6, 42.9]]),
  z.est(`${SP_WHY}; a line inside France north of the Pyrenees: France cuts it, and it only closes the peninsula`, [[3.6, 42.9], [3.0, 43.2], [-1.0, 44.0]])), z.country('Portugal'), z.diff(z.country('France'), ROUSSILLON), z.country('Andorra'));
const ISLES = z.region(z.est('the open sea round Sicily, Sardinia and Malta, the crown of Aragon\'s (the design; 030.3 has Kemal Reis strike the Balearics and Malta); the coasts cut it, Corsica, Calabria and Tunisia left out', [[7.9, 38.7], [8.0, 41.3], [9.9, 41.3], [10.0, 39.0], [12.2, 38.5], [15.0, 38.6], [15.62, 38.27], [15.45, 37.0], [15.2, 36.6], [14.7, 35.7], [14.2, 35.7], [12.2, 37.4], [7.9, 38.7]]));
const SPAIN = z.union(PENINSULA, ISLES);
const spIn = { Toledo: [-4.02, 39.86], Barcelona: [2.17, 41.39], Palermo: [13.36, 38.12], Cagliari: [9.11, 39.22], Palma: [2.65, 39.57], Valletta: [14.51, 35.9], Málaga: [-4.42, 36.72] };
z.zone('spain-1481', { family: 'spain', name: 'Castile and Aragon' }, z.diff(SPAIN, GRANADA, R_FR), { inside: { ...spIn, Girona: [2.82, 41.98] }, outside: { Granada: [-3.6, 37.18], Lisbon: [-9.14, 38.72], Naples: [14.25, 40.85], Perpignan: [2.9, 42.7] } });
// spain-1492 is shown only from 1494 (030, the pages of Charles VIII's Italian war), with Roussillon given back
z.zone('spain-1492', { family: 'spain', name: 'Spain' }, SPAIN, { inside: { ...spIn, Granada: [-3.6, 37.18], Perpignan: [2.9, 42.7] }, outside: { Lisbon: [-9.14, 38.72], Naples: [14.25, 40.85] } });
const ORAN = z.town('Oran, Spain\'s from 1509 (the design: the African towns taken by 1510)', [-0.64, 35.7], 12);
const BEJAIA = z.town('Bejaia, Spain\'s from 1510 (the design: the African towns taken by 1510)', [5.08, 36.75], 12);
const TRIPOLI = z.town('Tripoli in Africa, Spain\'s from 1510 (the design: the African towns taken by 1510)', [13.18, 32.89], 12);
z.zone('spain-1504', { family: 'spain', name: 'Spain' }, z.union(SPAIN, NAPLES, ORAN, BEJAIA, TRIPOLI), { inside: { ...spIn, Granada: [-3.6, 37.18], Perpignan: [2.9, 42.7], Naples: [14.25, 40.85], Oran: [-0.64, 35.7], Tripoli: [13.18, 32.89] }, outside: { Lisbon: [-9.14, 38.72], Algiers: [3.06, 36.75], Tunis: [10.18, 36.8] } });

// Portugal: the kingdom within its lasting borders, the border of today with Castile
const PORTUGAL = z.diff(z.region(z.est('the open sea off Portugal and a line inside Castile beyond the border of today, which is the kingdom\'s lasting border (the design); Castile cuts it', [[-10.5, 36.6], [-6.0, 36.6], [-6.0, 42.3], [-10.5, 42.3], [-10.5, 36.6]])), z.country('Spain'));
z.zone('portugal-1481', { family: 'portugal', name: 'Kingdom of Portugal' }, PORTUGAL, { inside: { Lisbon: [-9.14, 38.72], Porto: [-8.61, 41.15] }, outside: { Badajoz: [-6.97, 38.88], Seville: [-5.98, 37.39] } });

// The Hafsids of Tunis
const HAFSIDS = z.region(z.est('the Hafsid kingdom west to Bejaia and Constantine, Bejaia and Bône its ports for Kemal Reis (030.3); its land edge from the kingdom\'s lasting extent, no source gives the line', [[4.6, 37.2], [4.6, 36.5], [4.9, 35.0], [6.0, 33.0], [9.0, 31.5], [11.5, 31.5], [13.6, 32.0], [14.5, 32.3]]),
  z.est('the open sea off Tripoli and Tunis: the coast cuts it', [[14.5, 32.3], [14.6, 33.2], [11.5, 34.5], [11.5, 37.6], [8.5, 37.6], [4.6, 37.2]]));
z.zone('hafsids-1492', { family: 'hafsids', name: 'Hafsid kingdom of Tunis' }, HAFSIDS, { inside: { Tunis: [10.18, 36.8], Constantine: [6.61, 36.36], Bejaia: [5.08, 36.75], Tripoli: [13.18, 32.89] }, outside: { Algiers: [3.06, 36.75] } });

z.write();
