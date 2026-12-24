// The zones of ww1-ottoman-1914-1918 on the map's box [12, 17.5, 54.5, 48.5] (the map design): the Ottoman Empire and
// its neighbours in their frontiers of 1914, and the land each side held over them to October 1918. Run from the root:
//   node content/ww1-ottoman-1914-1918/.plans/zones.mjs
// It writes shared/zones/<id>.geojson and .plan/ground.yaml. The stages in shared/zones.yaml are written by hand.
//
// How it is drawn. The sources give towns and rivers and few lines, so most lines are estimates in few points.
// - The states: no claim gives a frontier of 1914 whole. Where it is close to a border of today, the countries of
//   Natural Earth give it, and an est line that follows it says so. Where it is not (the Caucasus frontier west of
//   Sarikamish, the Maritsa, western Thrace, inner Arabia), an est line in few points says from what it is inferred.
// - The land of every state is made once, as parts that do not overlap. Each is then grown a few km out to sea, never
//   over a neighbour's land, so the rounding of the build takes nothing off a coast.
// - Land held in the war is a region cut by the state it lies in. So a region may overrun a frontier or a coast: those
//   closing lines are no border and stand under `cut_by` in ground.yaml.
import { draw } from '../../../scripts/zones-lib.mjs';
const STORY = 'ww1-ottoman-1914-1918';
const z = draw(STORY);
// never written: it only takes the course of a fetched river for an est line no claim names as a border
const scratch = draw(STORY, { out: '/dev/null/never-written', manifest: '/dev/null/never-written' });
const T = z.turf, end = l => l.points.at(-1), C = n => z.country(n), U = (...s) => z.union(...s);
const r4 = p => [Math.round(p[0] * 1e4) / 1e4, Math.round(p[1] * 1e4) / 1e4];

// the lines closed into one shape, each turned to meet the one before it
function ring(...ls) {
  const d = (a, b) => T.distance(a, b), out = [];
  ls.forEach((l, i) => {
    if (!i) { const n = ls[1]; out.push(n && Math.min(d(l.points[0], n.points[0]), d(l.points[0], end(n))) < Math.min(d(end(l), n.points[0]), d(end(l), end(n))) ? z.back(l) : l); return; }
    const at = end(out.at(-1)); out.push(d(at, l.points[0]) <= d(at, end(l)) ? l : z.back(l));
  });
  return z.region(...out);
}
// binds lines to a zone whose edge they already are, so the manifest counts them. The zone is cut by a cover far wider
// than the map, which the lines are joined to: its outline stays point for point as it was, and no land is added.
const COVER = z.grow(z.mask([[5, 10], [62, 10], [62, 55], [5, 55]]), 10);
const bind = (shape, ...ls) => z.inter(shape, ls.reduce((c, l) => U(c, z.region(l, z.back(l))), COVER));

// the border two countries of Natural Earth share inside the map's box, its longest run, as an est line
const BOX = [12, 17.5, 54.5, 48.5];
const ringsOf = name => { const g = C(name).geometry; return g.type === 'Polygon' ? g.coordinates : g.coordinates.flat(); };
function border(a, bs, why, box = BOX) {
  const key = p => p.join(), other = new Set(bs.flatMap(ringsOf).flat().map(key));
  const on = p => other.has(key(p)) && p[0] >= box[0] && p[0] <= box[2] && p[1] >= box[1] && p[1] <= box[3];
  let best = [];
  for (const whole of ringsOf(a)) {
    const r = whole.slice(0, -1), first = r.findIndex(p => !on(p));
    let run = [];
    for (let i = 1; i <= r.length; i++) { const p = r[(Math.max(first, 0) + i) % r.length]; if (on(p)) run.push(p); else { if (run.length > best.length) best = run; run = []; } }
    if (run.length > best.length) best = run;
  }
  if (best.length < 2) throw new Error(`no border of ${a} with ${bs}`);
  return z.est(why, T.simplify(T.lineString(best), { tolerance: 0.003, highQuality: true }).geometry.coordinates.map(r4));
}

// ===============================================================================================================
// The land of the states in 1914
const M = z.mask([[12, 17.5], [54.5, 17.5], [54.5, 48.5], [12, 48.5]]);
const cut = (...names) => names.map(n => z.inter(C(n), M)).reduce((a, b) => U(a, b));

// The Caucasus: the frontier between the Ottoman Empire and Russia
const CAUC = z.est('the Russian frontier of 1914 from the Black Sea to Little Ararat: no claim gives its course. Sarikamish, Bardız, Ardahan and Oltu lie on the Russian side (020.1, 020.19), Azap and Köprüköy on the Ottoman side with the front of November 1914 about 25 km inside it (010.47), Hopa and Id Ottoman, Batum and Kaghyzman Russian', [[41.44, 41.48], [41.50, 41.38], [41.55, 41.28], [41.60, 41.10], [41.75, 40.95], [41.72, 40.78], [41.84, 40.62], [41.93, 40.45], [42.10, 40.40], [42.22, 40.33], [42.25, 40.22], [42.33, 40.14], [42.42, 40.06], [42.65, 39.97], [42.95, 39.93], [43.35, 39.95], [43.70, 39.83], [44.05, 39.76], [44.30, 39.70], [44.47, 39.62]]);
const KARS_REG = z.region(CAUC, z.est('closes the Russian side of the frontier through Persia, Armenia, Georgia and the Black Sea: it is no border', [end(CAUC), [45.2, 39.5], [45.0, 40.4], [44.0, 41.5], [42.8, 41.9], [41.2, 41.8], [41.44, 41.48]]));
const KARS = z.inter(C('Turkey'), KARS_REG);

// Thrace: the Ottoman land west of today's Turkish border, and the Bulgarian coast between the Maritsa and the Nestos
const MARITSA = z.est('the Ottoman frontier with Bulgaria west of the Maritsa, Adrianople and Dimetoka Ottoman, Dedeagach Bulgarian: the map design draws eastern Thrace to the Maritsa in the borders of 1914, and no claim gives them', [[26.36, 41.74], [26.20, 41.64], [26.15, 41.40], [26.28, 41.20], [26.30, 40.97], [26.02, 40.70]]);
const DIMO = z.inter(C('Greece'), z.region(MARITSA, z.est('closes the Ottoman side of the frontier through Turkish Thrace of today: it is no border', [end(MARITSA), [26.3, 40.65], [26.9, 41.0], [26.8, 41.75], [26.36, 41.74]])));
const NESTOS = z.est('the Greek frontier with Bulgaria of 1913 by the lower Nestos, Kavala Greek and Xanthi Bulgarian: the map design gives Bulgaria the Aegean coast to the Maritsa, and no claim gives the line', [[24.82, 40.78], [24.75, 41.02], [24.55, 41.33], [24.50, 41.60]]);
const WTHRACE = z.diff(z.inter(C('Greece'), z.region(NESTOS, z.est('closes western Thrace through Bulgaria, Turkey and the Aegean Sea north of Samothrace: it is no border', [end(NESTOS), [26.0, 42.0], [27.0, 41.8], [26.6, 40.62], [25.5, 40.72], [24.82, 40.78]]))), DIMO);

// The Aegean islands
const DODEC = z.inter(C('Greece'), U(
  z.region(z.est('the open sea round Patmos, Leros, Kos, Rhodes and Karpathos: the map design draws the Dodecanese Italian, no claim speaks of them, and the coasts cut the line', [[26.35, 37.40], [26.75, 37.47], [27.05, 37.12], [27.40, 36.95], [27.42, 36.75], [28.00, 36.55], [28.35, 36.50], [28.35, 36.00], [27.45, 35.60], [27.30, 35.30], [26.80, 35.28], [26.75, 35.60], [26.15, 36.45], [26.35, 37.40]]))));
const ISLES_TR = z.inter(C('Turkey'), U(
  z.region(z.est('the open sea round Imbros: the islands before the Dardanelles are Greek in the map design, the Allies used them as bases (090.68 has Lemnos), and the coast cuts the line', [[25.60, 40.08], [25.70, 40.22], [25.95, 40.30], [26.06, 40.22], [26.02, 40.10], [25.60, 40.08]])),
  z.region(z.est('the open sea round Tenedos, drawn Greek with Imbros and Lemnos after the map design: the coast cuts the line', [[25.93, 39.78], [25.95, 39.87], [26.08, 39.875], [26.095, 39.80], [26.05, 39.76], [25.93, 39.78]]))));

const GREECE = U(z.diff(z.inter(C('Greece'), M), WTHRACE, DIMO, DODEC), ISLES_TR);
const PERSIA = cut('Iran'), EGYPT = cut('Egypt', 'Sudan');
const CYPRUS = z.region(z.est('the open sea round Cyprus, which the map design draws British by its coast: no claim speaks of it', [[32.10, 35.10], [32.25, 34.65], [32.70, 34.50], [33.10, 34.48], [33.70, 34.72], [34.15, 34.88], [34.12, 35.25], [34.70, 35.72], [34.50, 35.76], [33.60, 35.48], [32.90, 35.50], [32.80, 35.25], [32.30, 35.20], [32.10, 35.10]]));
const MALTA = z.region(z.est('the open sea round Malta and Gozo, which the map design draws British by their coast: no claim speaks of them', [[14.10, 36.05], [14.25, 36.15], [14.45, 36.05], [14.65, 35.90], [14.62, 35.76], [14.30, 35.76], [14.10, 36.05]]));
const BRITAIN = U(CYPRUS, MALTA);

// Austria-Hungary's frontiers with Italy and with Russia
const AUSIT = z.est('the Austro-Italian frontier of 1914 from the Alps to the Adriatic, Cortina, Gorizia and Trieste Austrian: the map design draws the frontiers of 1914, and no claim gives this one', [[11.9, 46.42], [12.10, 46.47], [12.38, 46.62], [12.75, 46.64], [13.40, 46.56], [13.65, 46.50], [13.45, 46.20], [13.50, 45.97], [13.40, 45.85], [13.25, 45.60]]);
const AUST_REG = z.region(AUSIT, z.est('closes the Austrian side through the Adriatic, Croatia and Austria: it is no border', [end(AUSIT), [13.3, 45.0], [15.0, 45.0], [15.0, 47.5], [11.9, 47.5], [11.9, 46.42]]));
const ITALY = U(z.diff(cut('Italy', 'San Marino'), AUST_REG), cut('Libya'), DODEC);
const BUKOVINA = z.est('the frontier of Austria-Hungary and Romania with Russian Bessarabia from the map\'s edge to the Prut, Khotin Russian and Czernowitz Austrian: the map design draws the frontiers of 1914, and no claim gives this one', [[26.25, 48.55], [26.30, 48.35], [26.32, 48.22], [26.64, 48.25]]);
const WUKR = z.inter(C('Ukraine'), z.region(BUKOVINA, z.est('closes the Austrian side through Moldavia, Hungary and Galicia: it is no border', [end(BUKOVINA), [26.5, 47.7], [21.5, 47.5], [21.5, 48.9], [26.25, 48.55]])));

const RUS_PARTS = cut('Russia', 'Kazakhstan', 'Turkmenistan'), UKR = z.diff(cut('Ukraine', 'Moldova'), WUKR), SOUTHCAUC = U(cut('Georgia', 'Armenia', 'Azerbaijan'), KARS);
const RUSSIA14 = U(RUS_PARTS, UKR, SOUTHCAUC);

// Arabia: the edge of the Ottoman provinces against the inner emirates
const INNER = z.est('the desert edge between the Ottoman provinces and the emirates of Hail and Nejd: the map design calls it a rough line. Medina, the railway, Mecca, Taif (060.20) and Basra lie on the Ottoman side, Kuwait outside it; no claim gives a line', [[44.5, 17.3], [44.3, 18.2], [43.8, 19.2], [43.2, 20.3], [42.8, 21.3], [42.4, 22.3], [41.8, 23.3], [41.3, 24.5], [40.9, 25.6], [40.0, 26.4], [39.2, 27.3], [38.6, 28.3], [38.0, 29.3], [38.2, 30.2], [39.0, 30.9], [40.0, 31.3], [42.0, 31.1], [44.0, 30.7], [45.5, 30.15], [46.6, 29.95], [47.1, 30.0]]);
const INNER_REG = z.region(INNER, z.est('closes the emirates through Kuwait, the Gulf and the map\'s southern and eastern edges: it is no border', [end(INNER), [47.95, 29.95], [48.6, 29.6], [50.0, 28.6], [52.0, 27.0], [54.6, 26.6], [54.6, 17.3], [44.5, 17.3]]));
const PENINSULA = cut('Saudi Arabia', 'Kuwait', 'Qatar', 'Bahrain', 'United Arab Emirates', 'Oman', 'Yemen', 'Iraq', 'Jordan');
const ARABIA = U(z.inter(PENINSULA, INNER_REG), cut('Kuwait'));

const OTTOMAN = U(z.diff(cut('Turkey'), KARS, ISLES_TR), DIMO, cut('Syria', 'Lebanon', 'Israel', 'Palestine'), z.diff(PENINSULA, ARABIA));
const BALKANS = U(cut('Austria', 'Slovakia', 'Hungary', 'Slovenia', 'Croatia', 'Bosnia and Herz.', 'Serbia', 'Montenegro', 'Kosovo', 'Albania', 'Macedonia', 'Bulgaria', 'Romania'), WUKR, WTHRACE, z.inter(cut('Italy'), AUST_REG));
const OTHER14 = U(BALKANS, ARABIA);

// 1918: the Russian land in two, and the west that had left it
const CRIMEA = z.inter(cut('Russia'), z.mask([[32.2, 44.2], [36.3, 44.6], [36.62, 45.2], [36.62, 45.5], [36.0, 46.3], [32.2, 46.3]]));
const RUSSIA18 = z.diff(RUS_PARTS, CRIMEA), OTHER18 = U(OTHER14, UKR, CRIMEA);

// The states, each grown out to sea over no neighbour's land. The first of two takes the water between them.
const REST = cut('Chad', 'Eritrea', 'Germany');
// Cyprus and Malta are drawn from the open sea already
const SEA = 5, inBox = s => z.inter(s, M);
function states(list, before = []) {
  const all = [...list.map(([, s]) => s), ...before.map(b => b.land), REST], out = {}, done = before.map(b => b.zone);
  for (const [id, land] of list) { const zone = inBox(z.diff(id === 'britain' ? land : z.grow(land, SEA), ...all.filter(s => s !== land), ...done)); out[id] = { land, zone }; done.push(zone); }
  return out;
}
const S = states([['ottoman', OTTOMAN], ['persia', PERSIA], ['egypt', EGYPT], ['greece', GREECE], ['italy', ITALY], ['britain', BRITAIN], ['russia', RUSSIA14], ['other', OTHER14]]);
const same = ['ottoman', 'persia', 'egypt', 'greece', 'italy', 'britain'].map(k => S[k]);
const E = states([['trans', SOUTHCAUC], ['russia', RUSSIA18], ['other', OTHER18]], same);
const OTT = S.ottoman.zone, TRANS = E.trans.zone, EGY = S.egypt.zone;

// the frontiers that are borders of today
const NOW = 'the map design draws the frontiers of 1914, no claim gives this one, and it is taken as close to the border of today';
const P_IRAQ = border('Iran', ['Iraq'], `the Ottoman frontier with Persia from the Gulf up the Shatt al-Arab to the mountains, Abadan and Muhammera Persian: ${NOW}`);
const P_TURK = border('Iran', ['Turkey'], `the Ottoman frontier with Persia east of Van, Urmia Persian and Bayezid Ottoman: ${NOW}`);
const P_AZER = border('Iran', ['Azerbaijan', 'Armenia'], `the Russian frontier with Persia along the Aras and over the Mughan steppe: ${NOW}`);
const P_TURKM = border('Iran', ['Turkmenistan'], `the Russian frontier with Persia by the Atrek east of the Caspian Sea: ${NOW}`);
const E_SINAI = border('Egypt', ['Israel', 'Palestine'], 'the frontier from Rafa to the Gulf of Aqaba: 060.76 has the British at the frontier of Palestine once Rafa was taken, no claim gives its course to the Gulf, and it is taken as the border of today');
const E_LIBYA = border('Egypt', ['Libya'], `the border of Egypt with Libya: ${NOW}`);
const MOLD = border('Moldova', ['Romania'], `the Russian frontier with Romania along the Prut, Bessarabia Russian: ${NOW}`);
const G_NORTH = border('Greece', ['Albania', 'Macedonia', 'Bulgaria'], `the Greek frontier of 1913 with Albania, Serbia and Bulgaria: ${NOW}`);
const BULG = border('Turkey', ['Bulgaria'], `the Ottoman frontier with Bulgaria from the Black Sea to the Maritsa: ${NOW}`);
const CREST = border('Russia', ['Georgia', 'Azerbaijan'], 'the crest of the Caucasus and the Samur, the southern edge of the Russian land in 1918: inferred from the government at Tiflis (080.61) and the Russian army\'s leaving (080.63), and taken along the border of today');
const UKR_E = border('Ukraine', ['Russia'], 'the Ukraine of 1918 against Russia by the later border, as the map design says: no claim speaks of it');

const NAME = { b: 'Held by Britain', r: 'Held by Russia', o: 'Held by the Ottoman Empire' };
const P = { // towns and sites, from the plan's markers where they give a place and else from OpenStreetMap. Julfa is set 3 km north: Natural Earth draws the Aras, on whose bank it lies, too far north
  constantinople: [28.97, 41.01], sarikamish: [42.577, 40.336], bardiz: [42.348, 40.429], oltu: [41.996, 40.546], ardahan: [42.746, 41.037], kars: [43.1, 40.6], batum: [41.65, 41.63], hopa: [41.43, 41.38], id: [41.871, 40.345], azap: [42.08, 40.07], koprukoy: [41.868, 39.968], hasankale: [41.674, 39.977], erzurum: [41.28, 39.91], hinis: [41.7, 39.358], karaKillisse: [43.05, 39.72], bayezid: [44.079, 39.548], manzikert: [42.544, 39.148], kop: [42.271, 39.092], adilcevaz: [42.735, 38.804], van: [43.38, 38.494], mush: [41.49, 38.74], bitlis: [42.11, 38.4], trabzon: [39.73, 40.99], rize: [40.52, 41.01], bayburt: [40.23, 40.26], mamahatun: [40.383, 39.776], erzincan: [39.49, 39.75], eleskirt: [42.675, 39.798], diyadin: [43.671, 39.54], tutak: [42.773, 39.539], saray: [44.17, 38.65], baskale: [44.02, 38.05],
  basra: [47.82, 30.5], shaiba: [47.65, 30.4], abadan: [48.28, 30.35], fao: [48.47, 29.974], qurna: [47.433, 31.015], amara: [47.15, 31.85], aliGharbi: [46.688, 32.462], nasiriya: [46.24, 31.044], kut: [45.82, 32.51], hanna: [46.12, 32.65], dujaila: [45.95, 32.49], sannaiyat: [46.05, 32.62], ctesiphon: [44.57, 33.09], baghdad: [44.39, 33.34], falluja: [43.788, 33.353], ramadi: [43.3, 33.426], samarra: [43.87, 34.2], tikrit: [43.679, 34.616], kirkuk: [44.395, 35.472], fatha: [43.4, 35.05], sharqat: [43.24, 35.47], huwaish: [43.25, 35.57], mosul: [43.13, 36.34], kuwait: [47.98, 29.35], shahraban: [44.935, 33.978], baladRuz: [45.062, 33.689], mandali: [45.552, 33.746], qizilRibat: [45.123, 34.191], khaniqin: [45.392, 34.348], kifri: [44.96, 34.687], tuz: [44.628, 34.892], hit: [42.828, 33.639],
  gaza: [34.46, 31.5], aliMuntar: [34.48, 31.49], sheikhAbbas: [34.5, 31.44], hareira: [34.61, 31.38], beersheba: [34.79, 31.24], khuweilfe: [34.87, 31.39], huj: [34.62, 31.51], junction: [34.84, 31.81], jaffa: [34.76, 32.05], jerusalem: [35.23, 31.776], hebron: [35.1, 31.53], bethlehem: [35.207, 31.707], jericho: [35.46, 31.86], amman: [35.93, 31.95], esSalt: [35.73, 32.04], tabsor: [34.87, 32.19], nablus: [35.26, 32.22], nazareth: [35.3, 32.7], beisan: [35.5, 32.5], haifa: [34.998, 32.8], acre: [35.076, 32.928], tiberias: [35.533, 32.794], samakh: [35.587, 32.703], deraa: [36.1, 32.62], damascus: [36.3, 33.51], homs: [36.72, 34.73], hama: [36.75, 35.13], tripoli: [35.85, 34.43], beirut: [35.52, 33.88], aleppo: [37.16, 36.2],
  elArish: [33.798, 31.124], nekhl: [33.746, 29.911], katia: [32.746, 30.954], birElAbd: [33.012, 31.018], romani: [32.65, 30.99], magdhaba: [34.02, 30.89], suez: [32.54, 29.98], rafaPlace: [34.235, 31.265], aqaba: [35.0, 29.55], maan: [35.73, 30.19], wejh: [36.46, 26.23], yenbo: [38.069, 24.095], rabegh: [39.034, 22.799], jidda: [39.2, 21.5], mecca: [39.83, 21.42], taif: [40.416, 21.27], medina: [39.611, 24.471],
  yerevan: [44.51, 40.18], sardarabad: [43.95, 40.09], alexandropol: [43.85, 40.79], bashAbaran: [44.357, 40.591], tiflis: [44.8, 41.7], ganja: [46.36, 40.68], goychay: [47.74, 40.65], kurdamir: [48.16, 40.34], baku: [49.85, 40.38], tabriz: [46.29, 38.07], enzeli: [49.46, 37.45], urmia: [45.07, 37.55], odessa: [30.72, 46.47], akhaltsikhe: [42.986, 41.64], akhalkalaki: [43.485, 41.408], karakilise: [44.485, 40.811], etchmiadzin: [44.293, 40.163], uluhanlu: [44.443, 40.062], nakhchivan: [45.409, 39.218], julfa: [45.627, 38.98], sevastopol: [33.55, 44.6], novorossiysk: [37.8, 44.73],
  krithia: [26.227, 40.095], achiBaba: [26.257, 40.107], secondKrithia: [26.204, 40.079], anzac: [26.28, 40.238], lonePine: [26.287, 40.23], chunukBair: [26.309, 40.252], scimitar: [26.297, 40.296], greenHill: [26.281, 40.293], tekkeTepe: [26.325, 40.317], suvla: [26.235, 40.315], gabaTepe: [26.29, 40.2],
  mudros: [25.27, 39.88], messina: [15.55, 38.19], rhodes: [28.1, 36.3], benghazi: [20.2, 32.1], cairo: [31.24, 30.05], valletta: [14.5, 35.89], nicosia: [33.36, 35.17], sofia: [23.32, 42.7], bucharest: [26.1, 44.43], hail: [41.7, 27.5], athens: [23.73, 37.98], adrianople: [26.55, 41.68],
};
const at = (...names) => Object.fromEntries(names.map(n => { if (!P[n]) throw new Error(`no place ${n}`); return [n, P[n]]; }));
const zone = (id, family, name, shape, inside, outside, clip) => z.zone(id, { family, name, clip }, shape, { inside: at(...inside), outside: at(...outside) });

zone('ottoman-1914', 'ottoman', 'Ottoman Empire', bind(OTT, CAUC, MARITSA, BULG, P_IRAQ, P_TURK, INNER, E_SINAI), ['constantinople', 'adrianople', 'koprukoy', 'azap', 'hopa', 'id', 'van', 'bayezid', 'basra', 'fao', 'mosul', 'aleppo', 'jerusalem', 'gaza', 'medina', 'mecca', 'taif', 'aqaba', 'krithia'], ['sarikamish', 'bardiz', 'oltu', 'ardahan', 'batum', 'abadan', 'kuwait', 'hail', 'elArish', 'nicosia', 'mudros', 'rhodes']);
zone('russia-1914', 'russia', 'Russian Empire', bind(S.russia.zone, CAUC, P_AZER, P_TURKM, MOLD, BUKOVINA), ['sarikamish', 'bardiz', 'oltu', 'ardahan', 'kars', 'batum', 'baku', 'yerevan', 'tiflis', 'odessa', 'sevastopol', 'novorossiysk'], ['hopa', 'id', 'azap', 'bayezid', 'tabriz', 'bucharest'], ['Russia', 'Ukraine', 'Moldova', 'Georgia', 'Armenia', 'Azerbaijan', 'Kazakhstan', 'Turkmenistan', 'Turkey']);   // cut to the countries its land lies in, as greece-1914 is
zone('russia-1918', 'russia', 'Russia', bind(E.russia.zone, CREST, UKR_E, P_TURKM), ['novorossiysk'], ['tiflis', 'baku', 'odessa', 'sevastopol']);
zone('persia-1914', 'persia', 'Persia', bind(S.persia.zone, P_IRAQ, P_TURK, P_AZER, P_TURKM), ['abadan', 'urmia', 'tabriz', 'enzeli'], ['basra', 'baku', 'bayezid']);
zone('egypt-1914', 'egypt', 'Egypt', bind(EGY, E_SINAI, E_LIBYA), ['cairo', 'elArish', 'nekhl', 'romani', 'magdhaba'], ['gaza', 'aqaba', 'benghazi']);
zone('britain-1914', 'britain', 'Britain', S.britain.zone, ['nicosia', 'valletta'], []);
zone('greece-1914', 'greece', 'Greece', bind(S.greece.zone, G_NORTH, NESTOS), ['athens', 'mudros'], ['rhodes', 'krithia', 'adrianople'], ['Greece', 'Turkey']);   // cut to the two countries its land lies in: without that, slivers along the Albanian border stop `harita zones`
zone('italy-1914', 'italy', 'Italy', bind(S.italy.zone, AUSIT, E_LIBYA), ['messina', 'rhodes', 'benghazi'], ['valletta', 'athens']);
zone('other-states-1914', 'other-states', 'Other states', bind(S.other.zone, INNER, NESTOS, MARITSA, BULG, G_NORTH, MOLD, BUKOVINA, AUSIT), ['sofia', 'bucharest', 'hail', 'kuwait'], ['odessa', 'medina', 'adrianople', 'basra']);
zone('other-states-1918', 'other-states', 'Other states', bind(E.other.zone, INNER, NESTOS, MARITSA, BULG, G_NORTH, AUSIT, UKR_E), ['sofia', 'bucharest', 'hail', 'kuwait', 'odessa', 'sevastopol'], ['novorossiysk', 'medina', 'adrianople', 'basra']);

// ===============================================================================================================
// Gallipoli. The coast of Natural Earth lies up to a kilometre or so from the true one here, and it cuts each line.
const held = (...shapes) => z.inter(shapes.reduce((a, b) => U(a, b)), OTT);
const SEAWARD = 'the open sea off the beachhead: the coast cuts it, and it is no border';
const HELLES_APR = z.est('the Allied line at Helles on 27 April 1915: 030.79 gives it as three miles long and two inland, before Krithia; its ends on the two shores are inferred', [[26.165, 40.090], [26.190, 40.083], [26.210, 40.076], [26.230, 40.068], [26.247, 40.055]]);
const HELLES_SEA = z.est(SEAWARD, [end(HELLES_APR), [26.23, 40.03], [26.17, 40.02], [26.13, 40.05], [26.14, 40.085], [26.165, 40.090]]);
const HELLES_SUM = z.est('the Allied line at Helles from June 1915, about 1,200 metres south of Krithia (040.17), forward on the coast beside Gully Ravine (040.15) and back above Kereves Dere (040.13): the course between is inferred', [[26.165, 40.107], [26.196, 40.101], [26.206, 40.091], [26.216, 40.085], [26.230, 40.083], [26.242, 40.076], [26.262, 40.062]]);
const HELLES_SUM_SEA = z.est(SEAWARD, [end(HELLES_SUM), [26.23, 40.03], [26.17, 40.02], [26.13, 40.05], [26.14, 40.10], [26.165, 40.107]]);
const HELLES_1 = z.region(HELLES_APR, HELLES_SEA), HELLES_2 = z.region(HELLES_SUM, HELLES_SUM_SEA);

const SECOND_RIDGE = z.src('030.74', [[26.276, 40.216], [26.2835, 40.2280], [26.2915, 40.234], [26.295, 40.239]]);   // Bolton's Ridge, 400 Plateau, MacLaurin's Hill, the head of Monash Gully
const WALKERS = z.src('030.74', [end(SECOND_RIDGE), [26.290, 40.2445], [26.278, 40.250]]);                          // by Walker's Ridge to the beach
const ANZAC_SEA = z.est(SEAWARD, [end(WALKERS), [26.24, 40.255], [26.24, 40.215], [26.276, 40.216]]);
const ANZAC = z.region(SECOND_RIDGE, WALKERS, ANZAC_SEA);

const ANZAC_AUG = z.est('the old Anzac line (030.74) with the Lone Pine trenches, which the map design counts to the land held from August 1915; it is drawn a few hundred metres further forward on 400 Plateau', [[26.276, 40.216], [26.284, 40.222], [26.2905, 40.2285], [26.2925, 40.234], [26.295, 40.239]]);
const SUVLA_LINE = z.est('the line of late August 1915 from the old Anzac line by the Apex, which held (040.54), below Chunuk Bair and Hill 971, which stayed Ottoman (040.56), over the plain east of Green Hill, taken on 7 August (GallipoliV2Pt19), to the foot of Scimitar Hill, which stayed Ottoman (040.67), by the British line at Sulajik (GallipoliV2Pt25), short of Tekke Tepe (040.64), to the old line on Kiretch Tepe (040.65): the sources give the places and no line', [end(ANZAC_AUG), [26.297, 40.244], [26.303, 40.2495], [26.301, 40.256], [26.296, 40.268], [26.289, 40.280], [26.287, 40.287], [26.2885, 40.292], [26.2925, 40.297], [26.293, 40.305], [26.290, 40.313], [26.284, 40.321], [26.276, 40.331], [26.262, 40.340], [26.255, 40.365]]);
const SUVLA_SEA = z.est(SEAWARD, [end(SUVLA_LINE), [26.18, 40.35], [26.18, 40.28], [26.24, 40.25], [26.24, 40.215], [26.276, 40.216]]);
const ANZAC_SUVLA = z.region(ANZAC_AUG, SUVLA_LINE, SUVLA_SEA);

const B = 'britain-occupied';
zone('britain-gallipoli-1915-04', B, NAME.b, held(HELLES_1, ANZAC), ['anzac'], ['krithia', 'achiBaba', 'chunukBair', 'lonePine', 'gabaTepe']);
zone('britain-gallipoli-1915-06', B, NAME.b, held(HELLES_2, ANZAC), ['anzac', 'secondKrithia'], ['krithia', 'achiBaba', 'chunukBair', 'lonePine', 'gabaTepe']);
zone('britain-gallipoli-1915-08', B, NAME.b, held(HELLES_2, ANZAC_SUVLA), ['anzac', 'secondKrithia', 'lonePine', 'suvla', 'greenHill'], ['krithia', 'achiBaba', 'chunukBair', 'scimitar', 'tekkeTepe', 'gabaTepe']);

// ===============================================================================================================
// Iraq. The claims give towns along the rivers. How far from the water the land held went, none says: some 15 km.
const WIDTH = 'no source gives how far from the river the land held went: drawn some 15 km from it';
const SHATT_E = z.est('overruns Persia east of the Shatt al-Arab, from the Gulf to Qurna: the frontier cuts it', [[48.7, 29.7], [48.8, 30.3], [48.3, 30.9], [47.75, 31.05], [47.50, 31.07]]);
const QURNA = z.est('just above Qurna, which surrendered on 9 December 1914 (010.70), the end of the land held', [[47.50, 31.07], [47.42, 31.09], [47.35, 31.00]]);
const SHATT_W = z.est(`west of the Shatt al-Arab from Qurna (010.70) by Basra (010.68) with Shaiba (020.57) to the sea at Fao (010.56): ${WIDTH}`, [[47.35, 31.00], [47.42, 30.85], [47.52, 30.68], [47.57, 30.55], [47.50, 30.43], [47.58, 30.30], [47.80, 30.28], [48.00, 30.28], [48.20, 30.18], [48.33, 30.02], [48.38, 29.70]]);
const GULF = z.est('the open sea off Fao: the coast cuts it, and it is no border', [[48.38, 29.70], [48.7, 29.7]]);
const AMARA_E = z.est(`east of the Tigris from Qurna by Amara to Ali Gharbi, towns the map design takes from Moberly's history: ${WIDTH}, short of Persia`, [[47.50, 31.07], [47.52, 31.30], [47.50, 31.55], [47.38, 31.80], [47.25, 31.98], [46.98, 32.22], [46.85, 32.50]]);
const ALI_CAP = z.est('just above Ali Gharbi, where the British force gathered before Es Sinn: 040.70 has the Ottoman lines at Es Sinn, below Kut', [[46.85, 32.50], [46.72, 32.57], [46.58, 32.50], [46.55, 32.40]]);
const AMARA_W = z.est(`west of the Tigris from Ali Gharbi by Amara to the Euphrates strip: ${WIDTH}`, [[46.55, 32.40], [46.75, 32.10], [47.00, 31.85], [47.02, 31.60], [47.20, 31.35], [47.30, 31.12]]);
const EUPH_N = z.est(`north of the Euphrates and round Nasiriya, which the map design takes from Moberly's history: ${WIDTH}`, [[47.30, 31.12], [46.90, 31.08], [46.60, 31.08], [46.38, 31.17], [46.20, 31.20], [46.08, 31.08]]);
const EUPH_S = z.est(`south of the Euphrates from Nasiriya to Qurna: ${WIDTH}`, [[46.08, 31.08], [46.18, 30.93], [46.45, 30.78], [46.80, 30.77], [47.10, 30.80], [47.35, 31.00]]);
const SAAD_E = z.est('north of the Tigris by Sheikh Saad (050.42) to the marsh of Suwaikiya (050.44): how far the land held went is inferred', [[46.85, 32.50], [46.65, 32.62], [46.40, 32.70], [46.20, 32.72]]);
const SAAD_W = z.est('south of the Tigris by Sheikh Saad (050.42): how far the land held went is inferred', [[46.10, 32.45], [46.25, 32.44], [46.40, 32.38], [46.55, 32.40]]);
const KUT_FRONT = z.est('round Kut, entered on 29 September 1915 (040.81), and the lines of Es Sinn below it (040.70): the edge beyond the town is inferred', [[46.20, 32.72], [46.00, 32.72], [45.88, 32.64], [45.75, 32.58], [45.70, 32.50], [45.75, 32.42], [45.90, 32.40], [46.10, 32.45]]);
const HANNA_1 = z.est('the British side of the Hanna trenches, which ran from the Tigris to the Suwaikiya marsh (050.44): the marsh side above them is inferred', [[46.20, 32.72], [46.15, 32.69], [46.13, 32.66], [46.11, 32.61]]);
const HANNA_2 = z.est('the right bank opposite the Hanna trenches, short of the Dujaila redoubt: inferred from the front on the left bank (050.44)', [end(HANNA_1), [46.08, 32.54], [46.10, 32.45]]);
const SANN = z.est('the British side of Sannaiyat on the left bank, where the last attack failed on 22 April 1916 (050.68): Hanna behind it was taken (050.67)', [[46.20, 32.72], [46.12, 32.72], [46.065, 32.66], [46.055, 32.60]]);
const BAIT_ISA = z.est('round Bait Isa on the right bank, taken on 17 April 1916 (050.67), the Dujaila redoubt Ottoman: the edge south of it is inferred', [end(SANN), [45.98, 32.57], [45.965, 32.53], [46.00, 32.43], [46.10, 32.45]]);
const KUT_ISLE = z.region(z.est('the besieged town of Kut in its bend of the Tigris (050.15, 050.70), with the ground north of it: the claims give the town and no line', [[45.785, 32.505], [45.790, 32.525], [45.810, 32.535], [45.835, 32.533], [45.855, 32.520], [45.850, 32.500], [45.835, 32.488], [45.815, 32.485], [45.795, 32.490], [45.785, 32.505]]));
const tigris = z.feature('tigris');
const SHUMRAN = z.src('070.6', tigris, [46.055, 32.60], [45.70, 32.53]);   // the river between the two ends of the Ottoman line, Sannaiyat and the Shumran bend
const SHUMRAN_JOIN = z.est('from the Ottoman line at Sannaiyat (070.6) to the Tigris below it: a step to the river bank', [end(SANN), SHUMRAN.points[0]]);
const HAI = z.est('the right bank beyond the Hai, reached on 14 December 1916 (070.85), to the Shumran bend: how far south of the river the land held went is inferred', [end(SHUMRAN), [45.64, 32.50], [45.60, 32.45], [45.62, 32.38], [45.78, 32.30], [45.95, 32.35], [46.10, 32.45]]);
const DIYALA = z.src('070.25', z.feature('diyala-river'), [44.51, 33.22], [44.60, 33.40]);   // the Ottoman 14th Division held the right bank until the crossing of 10 March 1917 (070.29)
const DIYALA_E = z.est('north of the Tigris from the Diyala down to Kut, left on 24 February 1917 (070.17): the edge away from the river is inferred', [end(DIYALA), [44.72, 33.36], [44.85, 33.20], [45.10, 33.05], [45.35, 32.92], [45.60, 32.75], [45.95, 32.75], [46.20, 32.72]]);
const BAWI = z.est('the right bank of the Tigris from the bridge at Bawi (070.27) down to the Hai (070.85): the edge away from the river is inferred', [[44.51, 33.22], [44.45, 33.08], [44.60, 32.95], [44.90, 32.80], [45.10, 32.72], [45.40, 32.50], [45.65, 32.38], [45.90, 32.35], [46.10, 32.45]]);
const EAST = z.est('east of the Tigris from Kut by Baghdad to the east of Samarra (070.38, 070.41): how far the land held went is inferred', [[46.20, 32.72], [45.95, 32.78], [45.60, 32.80], [45.20, 33.10], [44.95, 33.40], [44.80, 33.78], [44.50, 33.95], [44.20, 34.15]]);
const EAST_17 = z.est('east of the Tigris from Kut round Balad Ruz and Shahraban, held in September 1917, and Mandali, taken on 29 September, then from Shahraban west to the Diyala and on to the east of Samarra (070.41): the towns are in Moberly\'s history (2015.210669), and the edge between them is inferred', [[46.20, 32.72], [45.95, 32.78], [45.65, 32.90], [45.45, 33.15], [45.45, 33.45], [45.62, 33.65], [45.64, 33.80], [45.40, 33.90], [45.10, 34.05], [44.92, 34.06], [44.70, 34.02], [44.50, 34.02], [44.20, 34.15]]);
const EAST_18 = z.est('east of the Tigris from Kut by Balad Ruz and Mandali to the Persian frontier, and along it to Khaniqin, where the 14th Division stood east of the Diyala in October 1918 (Moberly, 2015.210669): the edge south of Mandali is inferred, and the frontier cuts the rest', [[46.20, 32.72], [45.95, 32.78], [45.65, 32.90], [45.45, 33.15], [45.55, 33.45], [45.95, 33.55], [45.95, 33.95], [45.70, 34.20], [45.55, 34.45]]);
const SAM_CAP = z.est('just above Samarra, the end of the land held (070.41): Tikrit was Ottoman', [[44.20, 34.15], [43.98, 34.30], [43.82, 34.30], [43.72, 34.20], [43.75, 34.00]]);
const SAM_FAL = z.est('over the steppe from the Tigris below Samarra to the Euphrates: no source gives the edge between the rivers', [[43.75, 34.00], [43.92, 33.80], [43.88, 33.60], [43.72, 33.45]]);
const FAL_CAP = z.est('just above Falluja, which the map design takes from Moberly\'s history as the end on the Euphrates in the spring of 1917', [[43.72, 33.45], [43.66, 33.35], [43.75, 33.25]]);
const RAM_CAP = z.est('just above Ramadi, taken on 28 and 29 September 1917 (080.18)', [[43.72, 33.45], [43.50, 33.52], [43.30, 33.52], [43.20, 33.45], [43.22, 33.35], [43.45, 33.30], [43.75, 33.25]]);
const HIT_CAP = z.est('above Hit, which the British held from 1918 with detachments beyond it at Sahiliya, in October too (Moberly, 2015.210669): the edges north and south of the Euphrates are inferred', [[43.72, 33.45], [43.50, 33.55], [43.20, 33.62], [42.95, 33.78], [42.78, 33.80], [42.68, 33.72], [42.72, 33.60], [43.00, 33.42], [43.25, 33.30], [43.45, 33.28], [43.75, 33.25]]);
const EUPH_W = z.est('west of the Euphrates down to Nasiriya: the land between the rivers below Baghdad and Falluja is drawn as held, and no source gives its western edge', [[43.75, 33.25], [43.95, 33.00], [44.00, 32.70], [43.90, 32.50], [44.20, 32.00], [44.45, 31.75], [44.90, 31.35], [45.30, 31.15], [45.80, 30.98], [46.08, 31.08]]);
const KIRKUK = z.est('from Khaniqin by Kifri and Tuz Khurmatli, held since the summer of 1918, round Kirkuk, taken on 25 October 1918, to the Little Zab: the towns are in Moberly\'s history (2015.210669), and the edge beyond them is inferred', [end(EAST_18), [45.35, 34.52], [45.12, 34.78], [44.80, 35.00], [44.65, 35.20], [44.60, 35.40], [44.45, 35.60], [44.25, 35.70]]);
const ZAB = z.est('down the Little Zab to the Tigris: the map design has the land held go east to it, the 18th Division barred the way over the river to the east (090.63), and no claim names the Zab as the line', [[44.25, 35.70], ...scratch.src('090.63', scratch.feature('little-zab'), [44.11, 35.72], [43.45, 35.25]).points.map(r4)]);
const SHARQAT = z.est('the ground south of Sharqat, where the 17th Division stood on 28 October 1918 (090.63), and west of the Fat-ha gorge, left on 23 October (090.61): the edge is inferred', [end(ZAB), [43.38, 35.33], [43.15, 35.33], [43.15, 35.10], [43.30, 34.85]]);
const QAIYARA = z.est('over the Little Zab and just north of Qaiyara on the Tigris, where the British stood on 31 October 1918 (090.73): Mosul was Ottoman, and the edges east and west are inferred', [[44.25, 35.70], [43.90, 35.65], [43.60, 35.68], [43.45, 35.85], [43.25, 35.87], [43.12, 35.80], [43.08, 35.50], [43.12, 35.20], [43.30, 34.85]]);
const TIKRIT_W = z.est('west of the Tigris by Tikrit to the south of Samarra: the advance of October 1918 went up the river (090.61), and the edge is inferred', [[43.30, 34.85], [43.48, 34.55], [43.55, 34.30], [43.75, 34.00]]);

const SHATT = [GULF, SHATT_E], LOWER = [EUPH_S, SHATT_W];
const summer = (...front) => ring(...SHATT, AMARA_E, ...front, AMARA_W, EUPH_N, ...LOWER);
const between = (east, ...top) => ring(...SHATT, AMARA_E, SAAD_E, east, ...top, EUPH_W, ...LOWER);
const IQ_HANNA = summer(SAAD_E, HANNA_1, HANNA_2, SAAD_W), IQ_SANN = summer(SAAD_E, SANN, BAIT_ISA, SAAD_W);
const IQ_APR17 = between(EAST, SAM_CAP, SAM_FAL, FAL_CAP), IQ_SEP17 = between(EAST_17, SAM_CAP, SAM_FAL, RAM_CAP);
const north = (...top) => between(EAST_18, KIRKUK, ...top, TIKRIT_W, SAM_FAL, HIT_CAP);
const river = (...s) => bind(held(...s), P_IRAQ);

zone('britain-iraq-1914', B, NAME.b, river(ring(...SHATT, QURNA, SHATT_W)), ['fao', 'basra', 'shaiba', 'qurna'], ['abadan', 'nasiriya', 'amara', 'kuwait']);
zone('britain-iraq-1915-06', B, NAME.b, river(summer(ALI_CAP)), ['basra', 'qurna', 'amara', 'aliGharbi', 'nasiriya'], ['kut', 'abadan']);
zone('britain-iraq-1915-09', B, NAME.b, river(summer(SAAD_E, KUT_FRONT, SAAD_W)), ['basra', 'amara', 'aliGharbi', 'nasiriya', 'kut', 'hanna'], ['ctesiphon', 'baghdad']);
zone('britain-iraq-1915-12', B, NAME.b, river(IQ_HANNA, KUT_ISLE), ['basra', 'aliGharbi', 'nasiriya', 'kut'], ['hanna', 'dujaila', 'sannaiyat']);
zone('britain-iraq-1916-04', B, NAME.b, river(IQ_SANN, KUT_ISLE), ['basra', 'aliGharbi', 'nasiriya', 'kut', 'hanna'], ['dujaila', 'sannaiyat']);
zone('britain-iraq-1916-05', B, NAME.b, river(IQ_SANN), ['basra', 'aliGharbi', 'nasiriya', 'hanna'], ['kut', 'dujaila', 'sannaiyat']);
zone('britain-iraq-1916-12', B, NAME.b, river(summer(SAAD_E, SANN, SHUMRAN_JOIN, SHUMRAN, HAI, SAAD_W)), ['basra', 'aliGharbi', 'nasiriya', 'dujaila', 'hanna'], ['kut', 'sannaiyat', 'baghdad']);
zone('britain-iraq-1917-03', B, NAME.b, river(summer(SAAD_E, DIYALA_E, DIYALA, BAWI, SAAD_W)), ['basra', 'nasiriya', 'kut', 'ctesiphon'], ['baghdad', 'samarra', 'falluja']);

// ===============================================================================================================
// Palestine and Syria
const PAL_SEA = z.est('the open sea off Palestine from Rafa to the front: the coast cuts it, and it is no border', [[34.10, 31.36], [34.28, 31.50]]);
const seaTo = p => z.est('the open sea off the coast held: the coast cuts it, and it is no border', [end(PAL_SEA), ...[[34.33, 31.56], [34.50, 31.80], [34.62, 32.05], [34.70, 32.30], [34.80, 32.85], [34.95, 33.20], [35.20, 33.70], [35.30, 34.10], [35.60, 34.55], [35.70, 34.85]].filter(q => q[1] < p[1] - 0.02), p]);
const EL_AUJA = z.est('overruns the frontier south-west of Rafa into Sinai: the frontier cuts it', [[34.10, 31.36], [34.15, 31.10], [34.28, 31.00]]);
const GHAZZE = z.est('the Wadi Ghazze, the line the British crossed on 26 March 1917 and went back over on the 28th (070.46, 070.54): no map server gave its course, so it is drawn in few points past the marker of the plan', [[34.34, 31.485], [34.39, 31.458], [34.42, 31.42], [34.435, 31.395], [34.45, 31.36], [34.465, 31.32], [34.48, 31.28], [34.49, 31.24]]);
const GHAZZE_S = z.est('from the Wadi Ghazze south of Shellal back to the frontier: no source gives where the land held ended in the desert', [end(GHAZZE), [34.47, 31.20], [34.42, 31.13], [34.28, 31.00]]);
const GAZA_W = z.est('from the dunes to the ridge of Mansura, before Gaza, which stayed Ottoman (070.72): the edge at the coast is inferred', [[34.36, 31.525], [34.40, 31.505], [34.425, 31.485], [34.445, 31.472]]);
const MANSURA = z.src('070.63', [end(GAZA_W), [34.475, 31.466], [34.506, 31.450]]);   // the ridges of Mansura and Sheikh Abbas
const GAZA_S = z.est('from Sheikh Abbas south behind the Wadi Ghazze to the frontier: the two armies dug in after April 1917 (070.72), and no claim gives the line before Beersheba', [end(MANSURA), [34.52, 31.42], [34.50, 31.38], [34.50, 31.33], [34.505, 31.28], [34.51, 31.22], [34.46, 31.15], [34.28, 31.00]]);
const NOV1 = z.est('before Gaza (080.28), Hareira and Sheria (080.27) and short of Tel el Khuweilfe (080.25), all Ottoman after 31 October 1917, round Beersheba (080.12): the line between is inferred', [end(MANSURA), [34.53, 31.40], [34.57, 31.355], [34.64, 31.345], [34.70, 31.35], [34.78, 31.36], [34.83, 31.365], [34.90, 31.35], [34.95, 31.30]]);
const BEER_S = z.est('east and south of Beersheba (080.12) to the frontier: no source gives where the land held ended in the desert', [[34.95, 31.30], [34.95, 31.20], [34.85, 31.12], [34.60, 31.05], [34.28, 31.00]]);
const MUGHAR = z.est('the British side of the Ottoman line Zernuqa, Mughar, Qatra of 13 November 1917 (080.35), then along the west of the Hebron hills, which is inferred', [[34.52, 31.86], [34.71, 31.82], [34.755, 31.795], [34.80, 31.775], [34.85, 31.72], [34.88, 31.60], [34.90, 31.50], [34.95, 31.42], [34.95, 31.30]]);
const AUJA = z.src('080.40', z.feature('yarkon'), [34.776, 32.104], [34.92, 32.11]);   // the Nahr el Auja, the Yarkon of today, the Ottoman line north of Jaffa
const AUJA_SEA = z.est('from the mouth of the Nahr el Auja out to sea: it is no border', [[34.68, 32.11], AUJA.points[0]]);
const HILLS = z.est('from the Nahr el Auja along the foot of the hills west of Jerusalem, Bethlehem and Hebron, with Junction Station (080.39) held: the advance into the hills began on 19 November 1917 (080.43), and the edge is inferred', [end(AUJA), [34.96, 32.06], [35.00, 31.98], [35.00, 31.88], [35.02, 31.80], [34.98, 31.72], [34.95, 31.60], [34.96, 31.48], [34.95, 31.30]]);
const ARSUF = z.est('from the coast at Arsuf, short of Tabsor (090.43), over the hills north of Bire and of Jericho to the Jordan: Arsuf and Jericho the map design takes from the official histories, the Ottoman line was pushed north to 30 December 1917 (080.54), and the line between is inferred', [[34.70, 32.215], [34.81, 32.195], [34.90, 32.165], [35.00, 32.10], [35.10, 32.03], [35.22, 32.00], [35.35, 31.98], [35.45, 31.98], [35.52, 31.97]]);
const JORDAN = z.src('090.9', z.feature('jordan'), [35.53, 31.97], [35.558, 31.77]);   // the British back west of the river by 2 April 1918
const SOUTH = z.est('down the Dead Sea and west over the desert to the frontier: no source gives where the land held in southern Palestine ended', [end(JORDAN), [35.47, 31.50], [35.43, 31.20], [35.30, 31.02], [35.00, 30.92], [34.70, 30.87], [34.30, 30.85], [34.28, 31.00]]);
const SEPT = z.est('by the towns reached from 20 to 25 September 1918, Acre, Tiberias and Samakh (the Brief Record, grearich), Nazareth (090.45), Beisan (090.46), Es Salt and Amman (090.48), Deraa Ottoman: the edges between the towns are inferred', [[34.95, 32.99], [35.09, 32.97], [35.25, 32.92], [35.42, 32.87], [35.54, 32.83], [35.62, 32.76], [35.63, 32.68], [35.60, 32.55], [35.60, 32.42], [35.60, 32.25], [35.68, 32.13], [35.85, 32.10], [36.02, 32.05], [36.05, 31.93], [35.95, 31.86], [35.75, 31.86], [35.62, 31.82], end(JORDAN)]);
const ALEPPO = z.est('from the coast north of Tripoli by Homs and Hama (090.57) to a line just north of Aleppo (090.72): the hills to the west are inferred', [[35.62, 34.78], [36.10, 34.80], [36.35, 34.95], [36.45, 35.40], [36.65, 35.90], [36.88, 36.20], [37.05, 36.35], [37.25, 36.36], [37.40, 36.20]]);
const SYRIA_E = z.est('the desert east of Aleppo, Hama, Homs (090.57), Damascus (090.54), Deraa (090.51) and Amman (090.48): the claims give the towns, and the edge in the desert is inferred', [end(ALEPPO), [37.35, 35.80], [37.15, 35.30], [37.10, 34.80], [37.00, 34.30], [36.80, 33.80], [36.70, 33.30], [36.55, 32.80], [36.40, 32.30], [36.20, 31.95], [36.05, 31.72], [35.80, 31.72], end(JORDAN)]);

const pal = (sea, ...front) => ring(PAL_SEA, sea, ...front, EL_AUJA);
const shore = l => seaTo(l.points[0]);
const GAZA_APR = pal(shore(GAZA_W), GAZA_W, MANSURA, GAZA_S);
const frontier = (s, ...more) => bind(held(s), E_SINAI, ...more);
zone('britain-palestine-1917-03', B, NAME.b, frontier(ring(PAL_SEA, z.est('the mouth of the Wadi Ghazze, from the open sea: it is no border', [end(PAL_SEA), GHAZZE.points[0]]), GHAZZE, GHAZZE_S, EL_AUJA)), ['rafaPlace'], ['gaza', 'aliMuntar', 'sheikhAbbas', 'beersheba', 'elArish']);
zone('britain-1917-04', B, NAME.b, frontier(U(held(IQ_APR17), held(GAZA_APR)), P_IRAQ), ['basra', 'nasiriya', 'kut', 'baghdad', 'samarra', 'falluja', 'sheikhAbbas'], ['tikrit', 'ramadi', 'gaza', 'aliMuntar', 'hareira', 'beersheba']);
zone('britain-1917-09', B, NAME.b, frontier(U(held(IQ_SEP17), held(GAZA_APR)), P_IRAQ), ['basra', 'baghdad', 'samarra', 'falluja', 'ramadi', 'shahraban', 'baladRuz', 'mandali', 'sheikhAbbas'], ['tikrit', 'qizilRibat', 'khaniqin', 'hit', 'gaza', 'hareira', 'beersheba']);
zone('britain-iraq-1917-11', B, NAME.b, river(IQ_SEP17), ['basra', 'baghdad', 'samarra', 'ramadi', 'shahraban', 'baladRuz', 'mandali'], ['tikrit', 'khaniqin', 'kirkuk', 'gaza']);
zone('britain-palestine-1917-11-01', B, NAME.b, frontier(pal(shore(GAZA_W), GAZA_W, MANSURA, NOV1, BEER_S)), ['beersheba', 'sheikhAbbas'], ['gaza', 'aliMuntar', 'hareira', 'khuweilfe', 'huj', 'hebron']);
zone('britain-palestine-1917-11-09', B, NAME.b, frontier(pal(shore(MUGHAR), MUGHAR, BEER_S)), ['gaza', 'huj', 'beersheba', 'hareira'], ['junction', 'jaffa', 'jerusalem', 'hebron']);
zone('britain-palestine-1917-11-16', B, NAME.b, frontier(pal(shore(AUJA_SEA), AUJA_SEA, AUJA, HILLS, BEER_S)), ['gaza', 'beersheba', 'junction', 'jaffa'], ['jerusalem', 'bethlehem', 'hebron', 'tabsor']);
zone('britain-palestine-1918-02', B, NAME.b, frontier(pal(shore(ARSUF), ARSUF, JORDAN, SOUTH)), ['gaza', 'jaffa', 'jerusalem', 'hebron', 'jericho'], ['tabsor', 'nablus', 'esSalt', 'amman']);
zone('britain-palestine-1918-09', B, NAME.b, frontier(pal(shore(SEPT), SEPT, SOUTH)), ['jerusalem', 'nablus', 'nazareth', 'beisan', 'haifa', 'acre', 'tiberias', 'samakh', 'esSalt', 'amman'], ['deraa', 'damascus']);
zone('britain-iraq-1918-10', B, NAME.b, river(north(ZAB, SHARQAT)), ['baghdad', 'samarra', 'ramadi', 'hit', 'shahraban', 'baladRuz', 'mandali', 'qizilRibat', 'khaniqin', 'kifri', 'tuz', 'tikrit', 'kirkuk', 'fatha'], ['sharqat', 'huwaish', 'mosul']);
zone('britain-1918-10', B, NAME.b, frontier(U(held(north(QAIYARA)), held(pal(shore(ALEPPO), ALEPPO, SYRIA_E, SOUTH))), P_IRAQ), ['jerusalem', 'amman', 'deraa', 'damascus', 'beirut', 'tripoli', 'homs', 'hama', 'aleppo', 'baghdad', 'hit', 'shahraban', 'baladRuz', 'mandali', 'qizilRibat', 'khaniqin', 'kifri', 'tuz', 'kirkuk', 'sharqat', 'huwaish'], ['mosul', 'maan', 'medina']);

// ===============================================================================================================
// Eastern Anatolia: the land the Russians held
const R = 'russia-occupied';
const RUS_SIDE = z.est('overruns Russia from the Black Sea to the frontier\'s end at Little Ararat: the frontier cuts it', [[41.44, 41.48], [41.9, 41.5], [42.5, 40.8], [43.0, 40.3], [44.2, 40.0], [44.7, 39.7]]);
const PER_SIDE = z.est('overruns Persia from Little Ararat to the mountains south-east of Van: the frontier cuts it', [end(RUS_SIDE), [44.8, 39.0], [44.8, 38.3]]);
const BASKALE_S = z.est('from the south-east corner of Lake Van round Başkale to the Persian frontier: Nazarbekov took the town on 22 May 1915 and came back to it on 15 June, and Russian cavalry stood by Van and Başkale in July (BirinciDunyaDoguCephe; Maslovsky). Refugees from the Hakkari mountains reached it in safety in the autumn of 1915, a correspondent on the road from Diliman to Van passed the country round it at the end of October, nearly 3,000 refugees were in it in March 1916, and in April the Russian Government wanted the Assyrians to settle and plough there (treatmentofarmen00toynuoft). No source gives the day the Russians came back after the retreat of the summer of 1915, so the first weeks from August are inferred; so is 1917, for which no source read names the town or has the Ottomans take it back. How far south of the town the land held went is inferred', [end(PER_SIDE), [44.60, 37.97], [43.93, 37.97], [43.75, 38.05], [43.60, 38.18], [43.30, 38.22]]);
const AZAP_TOP = [42.06, 40.12];   // the northern end of the Russian line of November 1914 (010.47, 010.41)
const ID_15 = z.est('from the frontier by Lake Tortum west of Id to Azap: the 2nd Turkestan Corps stood by the lake, Sivri Dağ, Kotik and Id by 13 June 1915 (Maslovsky), and the Ottoman attack of 5 January 1916 west of Id was thrown back (BirinciDunyaDoguCephe). The places are given and the line between is inferred', [[41.76, 40.80], [41.66, 40.64], [41.74, 40.48], [41.79, 40.34], [41.85, 40.27], [42.00, 40.18], AZAP_TOP]);
const AZAP = z.src('010.47', [AZAP_TOP, [42.055, 40.065], [42.02, 39.97]]);   // Azap and Yüzveren, east of Köprüköy
const ID_W = z.est('from the frontier west of Id, held until the night of 21 December 1914 (Korsun; Istomin\'s reports in Maslovsky), the Ottoman troops on the heights south-west of it, over the mountains to Azap (010.47): the towns are given and the line between is inferred', [[41.92, 40.76], [41.76, 40.66], [41.76, 40.48], [41.79, 40.34], [41.85, 40.27], [42.00, 40.18], AZAP_TOP]);
const ALASHKERT = z.est('from Yüzveren (010.47) south of the Aras to the ridges of Şeryan Dağ and Ala Dağ, with the valleys of Eleşkirt, Diyadin and Bayezid, held from the end of October 1914 (Maslovsky, Korsun), and by Saray and Başkale, the line east of Lake Van in Korsun: the places are given and the line between is inferred', [end(AZAP), [42.05, 39.90], [42.15, 39.85], [42.35, 39.83], [42.48, 39.70], [42.70, 39.62], [42.95, 39.60], [43.25, 39.45], [43.60, 39.40], [43.90, 39.30], [44.05, 39.00], [44.08, 38.65], [43.93, 38.20], [43.93, 38.00]]);
const FAR_SIDE = z.est('overruns Persia and Russia from south of Başkale by Little Ararat and Sarikamish to the frontier near Oltu: the frontiers cut it', [end(ALASHKERT), [44.60, 37.97], [44.90, 38.30], [44.90, 39.40], [44.70, 39.70], [44.20, 40.00], [43.00, 40.30], [42.40, 40.70], [41.92, 40.76]]);
const NW_SIDE = z.est('overruns Russia from the frontier near Oltu to Little Ararat: the frontier cuts it', [ID_15.points[0], [42.5, 40.7], [43.0, 40.3], [44.2, 40.0], end(RUS_SIDE)]);
const MAY_W = z.est('from Yüzveren (010.47) west of Kara Killisse and of Manzikert, which the Russians left on 26 July 1915 (040.23), east of Kop, taken on 16 July (040.19), to the north shore of Lake Van: inferred from the towns', [end(AZAP), [42.05, 39.90], [42.10, 39.70], [42.22, 39.50], [42.33, 39.30], [42.38, 39.15], [42.43, 39.00], [42.55, 38.90], [42.62, 38.70]]);
const AUG_W = z.est('from Yüzveren, before Köprüköy where the front still stood in January 1916 (050.29), west of Kara Killisse (040.32) to Manzikert: what lies between is inferred', [end(AZAP), [42.05, 39.90], [42.15, 39.70], [42.30, 39.50], [42.42, 39.30], [42.525, 39.155]]);
const ADILCEVAZ = z.src('040.30', [end(AUG_W), [42.715, 38.795]]);   // from Manzikert to Adilcevaz on Lake Van, where the pursuit ended on 13 August 1915
const LAKE_1 = z.est('over Lake Van from the north shore to its south-east corner: the lake is water, and only its shores are held', [end(MAY_W), [42.95, 38.55], [43.12, 38.35], [43.30, 38.22]]);
const LAKE_2 = z.est('over Lake Van from Adilcevaz (040.30) to its south-east corner: the lake is water, and only its shores are held', [end(ADILCEVAZ), [42.95, 38.60], [43.12, 38.35], [43.30, 38.22]]);
const arhavi = { ...z.feature('kapisre'), list: [...z.feature('kapisre').list, ...z.feature('arhavi').list] };
const ARHAVI = z.src('050.54', arhavi, [41.297, 41.351], [41.36, 41.214]);   // the Arhavi, whose far bank the Ottoman trenches held on 5 February 1916
const ARHAVI_SEA = z.est('from the mouth of the Arhavi out to sea and round Hopa to the frontier: the coast cuts it, and it is no border', [ARHAVI.points[0], [41.27, 41.42], [41.44, 41.48]]);
const FEB_N = z.est('from the head of the Arhavi (050.54) over the mountains, west of Id, to the Kargapazar ridge, taken in late January 1916 (050.31), the Gürcü Boğazı pass Ottoman: inferred', [end(ARHAVI), [41.42, 41.10], [41.46, 40.95], [41.52, 40.80], [41.58, 40.62], [41.60, 40.45], [41.58, 40.28], [41.50, 40.14]]);
const FEB_S = z.est('west of the Kargapazar ridge (050.31) and Hasankale (050.30), east of the forts of Erzurum on the Deveboynu ridge (050.31), and west of Hınıs, which the map design takes from Çakmak, to Manzikert (040.30): what lies between is inferred', [end(FEB_N), [41.50, 40.02], [41.55, 39.93], [41.55, 39.55], [41.57, 39.32], [41.72, 39.25], [42.20, 39.18], [42.525, 39.155]]);
const TRAB_16 = z.est('the coast west of Trabzon, Russian from 18 April 1916 (050.62), out at sea to the frontier: the coast cuts it, and it is no border', [[39.40, 41.15], [39.75, 41.12], [40.20, 41.08], [40.90, 41.28], [41.27, 41.48], [41.44, 41.48]]);
const BAYBURT = z.est('from the coast west of Trabzon (050.62), east of Bayburt, Ottoman until 16 July 1916 (060.27), and of Mamahatun, Ottoman from 30 May (060.24), west of Erzurum (050.37) towards Mush: the towns are given and the line between is inferred', [[39.40, 41.15], [39.45, 40.90], [39.60, 40.68], [39.95, 40.58], [40.25, 40.50], [40.45, 40.38], [40.50, 40.20], [40.52, 40.00], [40.60, 39.80], [40.75, 39.60], [41.00, 39.30], [41.20, 38.95]]);
const MUSH = z.est('round Mush and Bitlis, taken in the winter of 1916 (060.38), and south of Lake Van: how far beyond the towns the land held went is inferred', [end(BAYBURT), [41.30, 38.70], [41.60, 38.58], [41.85, 38.40], [42.00, 38.30], [42.20, 38.28], [42.50, 38.30], [42.90, 38.25], [43.30, 38.22]]);
const TIREBOLU = z.est('the coast west of Trabzon (060.43), out at sea to the frontier: the coast cuts it, and it is no border', [[38.85, 41.12], [39.40, 41.18], [39.75, 41.12], [40.20, 41.08], [40.90, 41.28], [41.27, 41.48], [41.44, 41.48]]);
const MUNZUR = z.est('the front of the armistice from the Black Sea west of Trabzon, past Erzincan (060.43) on the way to Kemah, and over the Munzur mountains (080.62): the claim gives the course, and the points between the places are inferred', [[38.85, 41.12], [38.90, 40.85], [38.85, 40.60], [38.90, 40.30], [39.00, 40.00], [39.12, 39.75], [39.18, 39.57], [39.50, 39.45]]);
const TATVAN = z.est('from the Munzur mountains north of Mush, Ottoman from 1 May 1917 (080.65), to Lake Van at Tatvan, north of Bitlis, whose holder is disputed (060.41, 080.62): the line between is inferred', [end(MUNZUR), [40.00, 39.40], [40.40, 39.30], [40.90, 39.22], [41.40, 39.08], [41.80, 38.95], [42.10, 38.70], [42.22, 38.55], [42.28, 38.46], [42.60, 38.38], [42.90, 38.33], [43.30, 38.22]]);

const east = (...front) => bind(held(ring(...front, BASKALE_S, PER_SIDE)), CAUC, P_TURK);
const RO1 = z.region(ID_W, AZAP, ALASHKERT, FAR_SIDE);
zone('russia-occupied-1914-11', R, NAME.r, bind(held(RO1), CAUC, P_TURK), ['azap', 'id', 'eleskirt', 'karaKillisse', 'diyadin', 'bayezid', 'saray', 'baskale'], ['koprukoy', 'hasankale', 'sarikamish', 'tutak', 'manzikert', 'van']);
zone('russia-occupied-1915-05', R, NAME.r, east(NW_SIDE, ID_15, AZAP, MAY_W, LAKE_1), ['azap', 'id', 'baskale', 'karaKillisse', 'manzikert', 'adilcevaz', 'van', 'bayezid'], ['koprukoy', 'kop', 'mush', 'bitlis']);
zone('russia-occupied-1915-08', R, NAME.r, east(NW_SIDE, ID_15, AZAP, AUG_W, ADILCEVAZ, LAKE_2), ['azap', 'id', 'karaKillisse', 'manzikert', 'adilcevaz', 'van', 'baskale'], ['koprukoy', 'kop', 'mush', 'bitlis']);
zone('russia-occupied-1916-02', R, NAME.r, east(RUS_SIDE, ARHAVI_SEA, ARHAVI, FEB_N, FEB_S, ADILCEVAZ, LAKE_2), ['hopa', 'id', 'koprukoy', 'hasankale', 'hinis', 'manzikert', 'adilcevaz', 'van', 'baskale'], ['rize', 'erzurum', 'mush', 'bitlis', 'trabzon']);
zone('russia-occupied-1916-05', R, NAME.r, east(RUS_SIDE, TRAB_16, BAYBURT, MUSH), ['trabzon', 'rize', 'erzurum', 'hasankale', 'mush', 'bitlis', 'manzikert', 'van', 'baskale'], ['bayburt', 'mamahatun', 'erzincan']);
zone('russia-occupied-1917', R, NAME.r, east(RUS_SIDE, TIREBOLU, MUNZUR, TATVAN), ['trabzon', 'bayburt', 'mamahatun', 'erzincan', 'erzurum', 'manzikert', 'van', 'baskale'], ['mush', 'bitlis']);

// ===============================================================================================================
// South of the Caucasus in 1918
const O = 'ottoman-occupied';
const FRONTIER_SIDE = z.est('overruns the Ottoman Empire from the Aras west of Igdir to the Black Sea at Batum: the old frontier cuts it', [[43.68, 39.70], [42.6, 39.8], [41.9, 40.2], [41.4, 41.0], [41.3, 41.6], [41.5, 41.87]]);
const BATUM_W = z.est('north of Batum (090.75) and Akhaltsikhe, which Çakmak has the VI Corps take in the middle of May 1918 (BirinciDunyaDoguCephe): the towns are given and the line is inferred', [[41.50, 41.87], [41.85, 41.86], [42.20, 41.80], [42.55, 41.78], [42.85, 41.77], [43.08, 41.74], [43.20, 41.62]]);
const BATUM_N = z.est('north of Ardahan, Kars (090.16) and Alexandropol (090.17) in May 1918, Akhalkalaki left out: no source has it taken yet, and the line is inferred from the towns', [end(BATUM_W), [43.18, 41.45], [43.22, 41.25], [43.40, 41.12], [43.75, 41.05], [43.95, 40.97], [44.10, 40.82], [44.22, 40.65]]);
const LORI = z.est('round Akhalkalaki, which the treaty with Georgia gave with Akhaltsikhe (article-file-3747621), and Karakilise, both held by 6 August 1918 with Alagöz (BirinciDunyaDoguCephe), to the west of Bash Abaran: the towns are given and the line is inferred. It stands to the armistice by the order of 21 October 1918 to leave Akhaltsikhe and Akhalkalaki (article-file-3747621), though Çakmak has Akhalkalaki and Alagöz left on 3 October', [end(BATUM_W), [43.45, 41.58], [43.75, 41.48], [43.82, 41.25], [43.98, 41.05], [44.20, 40.95], [44.45, 40.92], [44.62, 40.86], [44.60, 40.76], [44.40, 40.71], [44.27, 40.62]]);
const PLAIN = z.est('west of Yerevan, with the stations of Sardarabad, Etchmiadzin and Uluhanlu, under Turkish control from 7 to 9 June 1918 (article-file-777679): the course between is inferred', [end(LORI), [44.27, 40.45], [44.35, 40.27], [44.40, 40.16], [44.47, 40.10], [44.50, 40.05]]);
const ARAS_E = z.est('down the Aras from Uluhanlu by Nakhchivan, taken on 20 July 1918 (article-file-3747621), to Julfa, taken by 6 August (BirinciDunyaDoguCephe): the towns are given, and the strip that joins them is inferred', [end(PLAIN), [44.58, 39.98], [44.75, 39.86], [45.00, 39.72], [45.30, 39.48], [45.55, 39.32], [45.75, 39.12], [45.80, 38.90]]);
const ARAS_SIDE = z.est('overruns Persia south of the Aras and the Ottoman Empire south of Igdir: the frontiers cut it', [end(ARAS_E), [45.60, 38.75], [45.10, 38.95], [44.50, 39.40], [43.68, 39.70]]);
const SARD = z.est('where the Ottoman advance was stopped in May 1918, at Bash Abaran and before Sardarabad (090.19), from which the Ottoman battalion was pushed back some 4 km (090.20): the line between is inferred', [end(BATUM_N), [44.20, 40.50], [44.10, 40.35], [43.97, 40.22], [43.89, 40.12], [43.85, 40.02]]);
const ARAS_W = z.est('from the Aras to the old frontier, west of Igdir: no source gives the southern end of the line of May 1918', [end(SARD), [43.75, 39.92], [43.68, 39.70]]);
const YEREVAN = z.est('round Bash Abaran and Lake Sevan and back along the Aras, with Yerevan inside: no source gives a border, and it is inferred from the places where the Armenians stood in May 1918 (090.19, 090.20)', [end(BATUM_N), [44.35, 40.72], [44.55, 40.75], [44.85, 40.72], [45.10, 40.68], [45.50, 40.48], [45.80, 40.20], [45.55, 40.00], [45.10, 39.93], [44.75, 39.88], [44.50, 39.93], [44.30, 40.02], [44.10, 40.03], end(SARD)]);
const RAIL = z.est('some 25 km each side of the railway from Ganja (090.26) by Goychay and Kurdamir (090.27) to the hills west of Baku: the towns are given and the width is not', [[49.72, 40.50], [49.20, 40.65], [48.60, 40.72], [48.00, 40.85], [47.50, 40.88], [46.80, 40.85], [46.20, 40.83], [46.08, 40.68], [46.25, 40.50], [46.80, 40.42], [47.40, 40.38], [47.90, 40.17], [48.40, 40.10], [49.00, 40.02], [49.40, 40.10], [49.66, 40.28]]);
const BAKU_W = z.est('the Ottoman line before Baku from 26 August 1918, when the Dirty Volcano was taken (090.29): the town is outside, and the course is inferred', [end(RAIL), [49.72, 40.36], [49.74, 40.43], [49.72, 40.50]]);
const BAKU_E = z.est('round Baku, which fell on 15 September 1918 (090.32), and the peninsula out at sea: the coast cuts it, and where the land held met the sea north and south of the town is inferred', [end(RAIL), [49.55, 40.18], [49.55, 40.00], [50.1, 40.0], [50.8, 40.2], [50.8, 40.6], [50.1, 40.8], [49.70, 40.75], [49.68, 40.60], [49.72, 40.50]]);

const trans = s => z.inter(s, TRANS);
const KARS_18 = ring(BATUM_W, BATUM_N, SARD, ARAS_W, FRONTIER_SIDE), KARS_SUM = ring(BATUM_W, LORI, PLAIN, ARAS_E, ARAS_SIDE, FRONTIER_SIDE);
zone('transcaucasia-1918', 'transcaucasia', 'Transcaucasia', bind(TRANS, CAUC, P_AZER, CREST), ['tiflis', 'batum', 'kars', 'yerevan', 'ganja', 'baku'], ['hopa', 'novorossiysk', 'tabriz']);
zone('armenia-1918', 'armenia', 'Armenia', trans(ring(SARD, YEREVAN)), ['yerevan', 'sardarabad', 'etchmiadzin', 'bashAbaran'], ['alexandropol', 'kars', 'ganja']);
zone('ottoman-caucasus-1918-05', O, NAME.o, bind(trans(KARS_18), CAUC), ['batum', 'ardahan', 'kars', 'sarikamish', 'alexandropol', 'akhaltsikhe'], ['sardarabad', 'karakilise', 'yerevan', 'tiflis']);
zone('ottoman-caucasus-1918-08', O, NAME.o, bind(trans(U(KARS_SUM, ring(RAIL, BAKU_W))), CAUC), ['batum', 'kars', 'alexandropol', 'akhaltsikhe', 'akhalkalaki', 'karakilise', 'sardarabad', 'etchmiadzin', 'uluhanlu', 'nakhchivan', 'julfa', 'ganja', 'goychay', 'kurdamir'], ['baku', 'yerevan', 'bashAbaran', 'tiflis']);
zone('ottoman-caucasus-1918-09', O, NAME.o, bind(trans(U(KARS_SUM, ring(RAIL, BAKU_E))), CAUC), ['batum', 'kars', 'alexandropol', 'akhaltsikhe', 'akhalkalaki', 'karakilise', 'sardarabad', 'etchmiadzin', 'uluhanlu', 'nakhchivan', 'julfa', 'ganja', 'goychay', 'kurdamir', 'baku'], ['yerevan', 'bashAbaran', 'tiflis']);

// ===============================================================================================================
// Sinai and the Hejaz
const SINAI_15 = z.est('the desert east of the Suez Canal, which the British held: the Ottoman columns came by El Arish and Nekhl (020.30) and by the middle road (020.29) and went back unpursued (020.36). The edge is inferred, and the mountains of southern Sinai are left out', [[32.60, 31.30], [32.60, 30.80], [32.62, 30.40], [32.70, 30.00], [32.75, 29.70], [32.90, 29.45], [33.30, 29.40], [33.80, 29.45], [34.40, 29.47], [35.10, 29.40]]);
const SINAI_16 = z.est('east of Romani, the end of the British line (060.49), and past Katia, where the rearguard stood on 5 August 1916 (060.53), with Bir el Abd held to 12 August (060.56): the edge south of Katia is inferred', [[32.85, 31.30], [32.82, 30.95], [32.88, 30.70], [33.00, 30.40], [33.05, 30.00], [33.15, 29.70], [33.40, 29.50], [33.80, 29.45], [34.40, 29.47], [35.10, 29.40]]);
const sinai = w => bind(z.inter(z.region(w, z.est('overruns the frontier into Palestine and the coast into the sea: the frontier and the coast cut it', [end(w), [35.1, 30.6], [34.6, 31.4], [34.0, 31.4], w.points[0]])), EGY), E_SINAI);
zone('ottoman-sinai-1915', O, NAME.o, sinai(SINAI_15), ['elArish', 'nekhl', 'katia', 'magdhaba'], ['suez', 'gaza', 'cairo']);
zone('ottoman-sinai-1916', O, NAME.o, sinai(SINAI_16), ['birElAbd', 'elArish', 'magdhaba', 'nekhl'], ['romani', 'katia', 'suez', 'gaza']);

const MECCA_E = z.est('east of Mecca, short of Taif, to the coast at Rabegh, Medina Ottoman (060.20): Mecca gave up its last post on 9 July 1916 (060.10) and Jidda on 16 June (060.12). The edges in the desert are inferred', [[39.95, 20.10], [40.20, 20.50], [40.18, 20.80], [40.12, 21.05], [40.18, 21.30], [40.12, 21.60], [40.00, 21.90], [39.75, 22.25], [39.50, 22.70], [39.25, 23.02], [38.95, 23.08], [38.60, 22.95]]);
const MECCA_SEA = z.est('the Red Sea off Jidda: the coast cuts it, and it is no border', [end(MECCA_E), [38.60, 21.80], [38.80, 20.80], [39.95, 20.10]]);
const HEJAZ_E = z.est('east of Taif, which fell on 22 September 1916 (060.14), then between the coast by Wejh (070.73) and the railway to Medina (060.20) and Ma\'an, both Ottoman, to the north of Aqaba (070.80, 070.83): the strip is inferred', [[39.95, 20.10], [40.50, 20.40], [40.80, 20.90], [40.80, 21.40], [40.50, 21.90], [40.10, 22.50], [39.60, 23.00], [39.00, 23.60], [38.60, 24.20], [38.20, 24.70], [37.60, 25.20], [37.10, 25.90], [36.80, 26.40], [36.20, 27.30], [35.70, 27.90], [35.40, 28.60], [35.25, 29.20], [35.20, 29.60], [35.10, 29.74], [34.90, 29.72]]);
const HEJAZ_SEA = z.est('the Gulf of Aqaba and the Red Sea off the Hejaz: the coasts cut it, and it is no border', [end(HEJAZ_E), [34.75, 29.40], [34.55, 28.50], [34.30, 27.70], [35.30, 26.50], [36.30, 25.20], [37.50, 23.80], [38.40, 22.60], [38.60, 21.80], [38.80, 20.80], [39.95, 20.10]]);
zone('sharifate-1916', 'sharifate', 'Arab Revolt', z.inter(z.region(MECCA_E, MECCA_SEA), OTT), ['mecca', 'jidda'], ['taif', 'medina', 'yenbo', 'wejh']);
zone('sharifate-1917', 'sharifate', 'Arab Revolt', z.inter(z.region(HEJAZ_E, HEJAZ_SEA), OTT), ['mecca', 'jidda', 'taif', 'rabegh', 'yenbo', 'wejh', 'aqaba'], ['medina', 'maan']);

z.write();
