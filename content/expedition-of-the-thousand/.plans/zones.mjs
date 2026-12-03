// The zones of expedition-of-the-thousand: the seven states of Italy from 1849 to 1859, the north after Villafranca
// and the Treaty of Turin, and the stages by which Garibaldi's land grows and the Two Sicilies shrink, 1860 to 1861.
// Run from the repo root:
//   node content/expedition-of-the-thousand/.plans/zones.mjs
// It writes content/expedition-of-the-thousand/shared/zones/<id>.geojson and the manifest
// content/expedition-of-the-thousand/.plan/ground.yaml. The one zones.yaml entry, italy-1861, is written by hand
// in content/expedition-of-the-thousand/shared/zones.yaml: it takes the outline of piedmont-south-1860, as the map
// design's same_as says.
//
// How the states are drawn. The claims name the states (010.12) and the lands that change hands (010.25, 010.27,
// 010.28, 050.22, 060.2, ...), never a line. The map design's basis for the states of 1849 to 1859 is their
// frontiers of 1815, and most of those frontiers are the edges of Italy's regions and provinces of today, which
// were cut along them. So a state is drawn by the provinces of today that made it, with the claim that names the
// state or the land, as joan-of-arc draws a province by its départements. Where a frontier of 1815 ran through a
// province of today, the line is an estimate through the towns on each side, and says which:
//   - the Ticino, Piedmont's frontier with Lombardy (010.16 has the Austrians cross it into Piedmont), and the Po
//     below it, which put the Lomellina and the Oltrepò of Pavia in Piedmont;
//   - the Var, the frontier of the county of Nice (Natural Earth lacks it, and no OpenStreetMap server gave it);
//   - the frontier of the Papal States with the Kingdom of Naples in the south of Lazio (Fondi, Gaeta and Sora were
//     Neapolitan, Terracina, Ceprano and Veroli Papal) and in the Sabina (Cittaducale, Leonessa and Amatrice were
//     Neapolitan, Rieti Papal);
//   - the Mincio, by which the fortresses of Mantua and Peschiera stay Austrian after Villafranca (010.25).
// Left out, as no claim names them and they are too small for the frames: Bobbio (Sardinian, in the province of
// Piacenza today), Pontremoli and the Garfagnana (Parma's and Modena's, in the provinces of Massa-Carrara and Lucca),
// and Capraia.
// The Papal enclaves of Benevento and Pontecorvo inside the Kingdom of Naples are drawn as small circles: Papal to
// August 1860, in no zone from the rising of September 1860, and in piedmont-south-1860 once annexed in November.
//
// How the zones fit. garibaldi (priority 0) cuts every family, two-sicilies and france (1) cut piedmont-sardinia (2),
// and piedmont-sardinia cuts the families of priority 3. A zone is cut once for the whole story by every zone that
// shares any page with it, so each zone here is drawn to its own land and meets its neighbours on one line; only
// two-sicilies-gaeta-1860 overlaps piedmont-south-1860 on purpose, and cuts it.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('expedition-of-the-thousand');
const end = l => l.points.at(-1), start = l => l.points[0];

// ---------------------------------------------------------------------------------------------------------------
// Provinces and regions of today
const PIEMONTE = z.area('010.12', z.feature('piemonte'));           // Piedmont, of Piedmont-Sardinia
const AOSTA = z.area('010.12', z.feature('aosta'));                 // the Aosta valley, the kingdom's since before 1815
const LIGURIA = z.area('010.12', z.feature('liguria'));             // Genoa and Liguria, the kingdom's from 1815
const SARDEGNA = z.area('010.12', z.feature('sardegna'));           // the island of Sardinia, with Caprera
const SAVOY = z.area('010.28', z.feature('savoie'));                // Savoy: the Savoie and the Haute-Savoie of today
const ALPES_MARITIMES = z.area('010.28', z.feature('alpes-maritimes'));
const LOMBARDIA = z.area('010.12', z.feature('lombardia'));         // Lombardy, of Lombardy-Venetia
const VENETIA = z.union(z.area('010.25', z.feature('veneto')),      // "Venetia stayed Austrian": the Veneto with Friuli
  z.area('010.25', z.feature('udine')), z.area('010.25', z.feature('pordenone')));
const PARMA = z.union(z.area('010.12', z.feature('piacenza')), z.area('010.12', z.feature('parma')));   // the duchy, with Piacenza
const MASSA = z.area('010.12', z.feature('massa'));                 // Massa and Carrara, Modena's from 1829
const MODENA = z.union(z.area('010.12', z.feature('modena')), z.area('010.12', z.feature('reggio-emilia')), MASSA);
const TUSCANY = z.diff(z.area('010.12', z.feature('toscana')), MASSA);   // the grand duchy, with Lucca (010.12)
const ROMAGNA = z.union(z.area('010.12', z.feature('bologna')), z.area('010.12', z.feature('ferrara')),   // the Papal Romagna, the Legations
  z.area('010.12', z.feature('ravenna')), z.area('010.12', z.feature('forli')), z.area('010.12', z.feature('rimini')));
const MARCHES_UMBRIA = z.union(z.area('060.2', z.feature('marche')), z.area('060.2', z.feature('umbria')));   // "the Marches and Umbria"
const ROMA = z.area('010.12', z.feature('provincia-di-roma')), VITERBO = z.area('010.12', z.feature('provincia-di-viterbo'));
const LATINA = z.area('010.12', z.feature('provincia-di-latina')), FROSINONE = z.area('010.12', z.feature('frosinone'));
const RIETI = z.area('010.12', z.feature('rieti'));
const ABRUZZI = z.area('060.12', z.feature('abruzzo'));             // "the Abruzzi had already risen"
const MOLISE = z.union(z.area('060.33', z.feature('campobasso')), z.area('060.33', z.feature('isernia')));   // "a small Garibaldian force sent into the Molise"
const SALERNO = z.area('050.26', z.feature('provincia-di-salerno'));    // the land of Salerno, Garibaldi's from 6 September
const NAPOLI = z.area('050.27', z.feature('provincia-di-napoli'));      // the land of Naples, Garibaldi's from 7 September
const CASERTA = z.area('060.17', z.feature('provincia-di-caserta'));    // Caserta, Santa Maria and Maddaloni, on Garibaldi's line
const BENEVENTO = z.area('010.12', z.feature('provincia-di-benevento'));
const AVELLINO = z.area('010.12', z.feature('provincia-di-avellino'));
const APULIA = z.area('010.12', z.feature('puglia'));
const BASILICATA = z.area('050.22', z.feature('basilicata'));       // "out of Calabria into the Basilicata"
const CALABRIA = z.area('050.22', z.feature('calabria'));
const SICILY = z.area('040.20', z.feature('sicilia'));              // the island, with the Aeolian and Egadi islands

// ---------------------------------------------------------------------------------------------------------------
// The kingdom of Sardinia: the Lomellina and the Oltrepò of Pavia, and the county of Nice
const TICINO = z.src('010.16', z.feature('ticino'), [8.621, 45.726], [9.206, 45.162]);   // the Austrians "crossed the Ticino into Piedmont"
const PO = z.est('the Po below the Ticino, the frontier of 1815 between the Sardinian Oltrepò (Voghera) and Austrian Lombardy; no claim names it, drawn in few points', [end(TICINO), [9.225, 45.14], [9.365, 45.105], [9.49, 45.103], [9.60, 45.12]]);
const SARD_PAVIA = z.inter(LOMBARDIA, z.region(TICINO, PO,
  z.est('a line through Emilia, Piedmont and Lake Maggiore, outside Lombardy: it only closes the Sardinian land of Pavia', [end(PO), [9.60, 44.40], [8.30, 44.40], [8.30, 45.90], start(TICINO)])));
const VAR = z.est('the Var and the Estéron, the frontier of the county of Nice with France before 1860 (010.28 names Nice): Puget-Théniers inside, Vence, Grasse and Entrevaux outside; Natural Earth lacks the rivers and no OpenStreetMap server gave the Var', [[7.20, 43.62], [7.20, 43.72], [7.19, 43.80], [7.17, 43.84], [7.00, 43.86], [6.88, 43.88], [6.84, 43.93], [6.84, 43.97], [6.75, 44.10]]);
const NICE = z.inter(ALPES_MARITIMES, z.region(VAR,
  z.est('a line north, east and south of the county of Nice, outside the Alpes-Maritimes: it only closes the county', [end(VAR), [6.50, 44.10], [6.50, 44.50], [7.90, 44.50], [7.90, 43.50], [7.20, 43.50], start(VAR)])));

// Lombardy-Venetia after Villafranca: Venetia, and Mantua and Peschiera east of the Mincio
const MINCIO = z.est('the Mincio, by which Austria keeps the fortresses of Peschiera and Mantua (010.25: Lombardy ceded "without Mantua and Peschiera"); no claim gives the line, and the map design infers it from the river: from mid Lake Garda by Peschiera and Goito to Le Grazie above Mantua, then to the Po at Borgoforte, in few points', [[10.64, 45.70], [10.66, 45.50], [10.68, 45.445], [10.70, 45.40], [10.715, 45.365], [10.705, 45.33], [10.71, 45.30], [10.68, 45.255], [10.678, 45.22], [10.695, 45.17], [10.74, 45.04]]);
const PO_MANTUA = z.est('the Po below Borgoforte as the south edge of the land Austria keeps round Mantua: no claim gives the Mantuan land south of the river to Austria, so it is left with Lombardy', [end(MINCIO), [10.93, 45.045], [11.14, 45.065], [11.30, 45.02], [11.45, 44.98]]);
const AUST_MANTUA = z.inter(LOMBARDIA, z.region(MINCIO, PO_MANTUA,
  z.est('a line through Venetia and the Trentino, outside Lombardy: it only closes the land round Mantua', [end(PO_MANTUA), [11.45, 45.90], [10.64, 45.90], start(MINCIO)])));

// ---------------------------------------------------------------------------------------------------------------
// The frontier of the Papal States with the Kingdom of Naples, where it runs through Lazio of today
const FRONT_S = z.est('the frontier of 1815 between the Papal States and the Kingdom of Naples in the south of Lazio: Terracina, Vallecorsa, Ceprano, Boville and Veroli Papal; Monte San Biagio, Fondi, Lenola, Pico, Monte San Giovanni Campano, Isola del Liri and Sora Neapolitan; no claim gives the line', [[13.29, 41.20], [13.31, 41.30], [13.36, 41.36], [13.41, 41.42], [13.45, 41.46], [13.50, 41.51], [13.535, 41.545], [13.53, 41.60], [13.49, 41.63], [13.48, 41.68], [13.50, 41.74], [13.53, 41.83]]);
const NEAP_S = z.inter(z.union(LATINA, FROSINONE), z.region(FRONT_S,
  z.est('a line through the Abruzzi, the Terra di Lavoro and the sea, all Neapolitan: it only closes the Neapolitan south of Lazio, with Ponza', [end(FRONT_S), [13.80, 41.90], [14.20, 41.50], [13.90, 41.10], [13.50, 40.60], [12.80, 40.70], [12.80, 41.00], start(FRONT_S)])));
const FRONT_N = z.est('the frontier of 1815 between the Papal States and the Kingdom of Naples in the Sabina: Poggio Bustone, Rieti and Rocca Sinibalda Papal; Leonessa, Cittaducale, Petrella Salto and the Cicolano Neapolitan, with Amatrice and Accumoli to the east; no claim gives the line', [[12.93, 42.66], [12.92, 42.55], [12.91, 42.47], [12.92, 42.40], [12.96, 42.33], [12.98, 42.25], [13.03, 42.17], [13.07, 42.10]]);
const NEAP_RIETI = z.inter(RIETI, z.region(FRONT_N,
  z.est('a line through the Abruzzi, the Marches and Umbria, outside the province of Rieti: it only closes its Neapolitan part', [end(FRONT_N), [13.50, 42.10], [13.50, 42.90], [12.93, 42.90], start(FRONT_N)])));
const PAPAL_LAZIO = z.union(z.diff(z.union(ROMA, VITERBO, LATINA, FROSINONE, RIETI), NEAP_S, NEAP_RIETI), z.country('Vatican'));

// ---------------------------------------------------------------------------------------------------------------
// Sicily: the north-east tip the Bourbons keep from June to July 1860
const TIP = z.est('the edge of the north-east tip of Sicily that the Bourbons held until Milazzo: Clary\'s army at Messina and Bosco\'s at Milazzo (040.28, 040.29), the forts of Messina and Milazzo (030.59); Merì and Barcellona, where Garibaldi drove from Patti (040.13), outside; no source gives a line', [[15.17, 38.26], [15.225, 38.20], [15.30, 38.155], [15.40, 38.12], [15.47, 38.10], [15.53, 38.09], [15.60, 38.08]]);
const SICILY_TIP = z.inter(SICILY, z.region(TIP,
  z.est('the open sea round the tip of Sicily, south of the Aeolian islands: the coast cuts it', [end(TIP), [15.75, 38.10], [15.75, 38.40], [15.17, 38.40], start(TIP)])));

// The Papal enclaves inside the Kingdom of Naples. No claim of the digest names them; the sources that do give no
// bounds, so each is a circle round its town of about the enclave's size.
const BENEVENTO_ENCLAVE = z.town('the Papal enclave of Benevento, inside the kingdom: Forbes, The Campaign of Garibaldi in the Two Sicilies, "a small territory in the heart of Principato Ultra, which for eight centuries has been in the possession of the Papal See"; Spedizione_dei_Mille.wiki, "allora territori pontifici all\'interno del Regno delle Due Sicilie"; Papal_States.wiki has it annexed by November 1860; no source gives its bounds', [14.78, 41.13], 9);
const PONTECORVO_ENCLAVE = z.town('the Papal enclave of Pontecorvo on the Liri, inside the kingdom: Spedizione_dei_Mille.wiki names it with Benevento, "allora territori pontifici all\'interno del Regno delle Due Sicilie"; Papal_States.wiki has it annexed by November 1860; no source gives its bounds', [13.666, 41.459], 5);
const ENCLAVES = z.union(BENEVENTO_ENCLAVE, PONTECORVO_ENCLAVE);

// The mainland kingdom, and the land Francis II still holds behind the Volturno in September and October 1860
const MAINLAND = z.diff(z.union(ABRUZZI, MOLISE, SALERNO, NAPOLI, CASERTA, BENEVENTO, AVELLINO, APULIA, BASILICATA, CALABRIA, NEAP_S, NEAP_RIETI), ENCLAVES);
const VOLTURNO = z.src('060.17', z.feature('volturno'), [13.93, 41.02], [14.46, 41.18]);   // Garibaldi's line on the Volturno, Caiazzo north of it (060.13)
const VEAST = z.est('the east edge of the Bourbon ground above the Volturno: Amorosi, from which von Mechel marches on Maddaloni (060.18), inside; Benevento outside; no source gives a line', [end(VOLTURNO), [14.52, 41.18], [14.53, 41.27], [14.50, 41.38]]);
const NORTH_OF_VOLTURNO = z.region(VOLTURNO, VEAST,
  z.est('a line through the Molise, Lazio and the sea: it only closes the land north of the Volturno', [end(VEAST), [14.60, 41.75], [13.60, 41.75], [13.60, 40.95], start(VOLTURNO)]));
const CAPUA = z.town('Capua, the Bourbon fortress on the south bank of the Volturno, from which Ritucci attacks (060.13, 060.18)', [14.213, 41.106], 2);
const TS_NORTH = z.diff(z.union(z.inter(z.union(CASERTA, BENEVENTO), NORTH_OF_VOLTURNO), CAPUA, MOLISE, NEAP_S), ENCLAVES);
// Apulia and the Abruzzi (with the Neapolitan Sabina), risen against the king: Garibaldi's by ruling of 3 Dec 2026
const GARIBALDI_SOUTH = z.union(SICILY, CALABRIA, BASILICATA, SALERNO, NAPOLI, z.diff(CASERTA, NORTH_OF_VOLTURNO, CAPUA), APULIA, ABRUZZI, NEAP_RIETI);
const GAETA = z.town('Gaeta, its fortress and its promontory, where Francis II held out from 5 November 1860 to 13 February 1861 (060.42, 060.47, 060.49); the bounds of the besieged ground are no source\'s', [13.578, 41.213], 3);

// ---------------------------------------------------------------------------------------------------------------
// The states
const PIEDMONT59 = z.union(PIEMONTE, AOSTA, LIGURIA, SARDEGNA, SAVOY, NICE, SARD_PAVIA);
const PIEDMONT60 = z.union(PIEMONTE, AOSTA, LIGURIA, SARDEGNA, z.diff(LOMBARDIA, AUST_MANTUA), PARMA, MODENA, TUSCANY, ROMAGNA);
const PIEDMONT_MARCHES = z.union(PIEDMONT60, MARCHES_UMBRIA);
const PAPAL60 = z.union(MARCHES_UMBRIA, PAPAL_LAZIO);

const T = {
  turin: [7.686, 45.07], genoa: [8.93, 44.41], quarto: [9.02, 44.40], cagliari: [9.11, 39.22], caprera: [9.47, 41.21], nice: [7.27, 43.70],
  chambery: [5.92, 45.57], annecy: [6.13, 45.90], novara: [8.62, 45.45], vigevano: [8.86, 45.32], mortara: [8.74, 45.25], voghera: [9.01, 44.99],
  puget: [6.894, 43.955], tende: [7.59, 44.09], grasse: [6.92, 43.66], vence: [7.11, 43.72], entrevaux: [6.81, 43.95], ajaccio: [8.74, 41.92],
  pavia: [9.158, 45.186], milan: [9.19, 45.46], magenta: [8.88, 45.465], varese: [8.82, 45.82], como: [9.085, 45.81], brescia: [10.22, 45.54],
  solferino: [10.565, 45.37], san_martino: [10.60, 45.43], mantua: [10.79, 45.157], peschiera: [10.69, 45.44], verona: [10.99, 45.44],
  venice: [12.33, 45.44], udine: [13.23, 46.06], trento: [11.12, 46.07], trieste: [13.77, 45.65], lugano: [8.95, 46.0], suzzara: [10.74, 44.99],
  piacenza: [9.69, 45.05], parma: [10.33, 44.80], modena: [10.93, 44.65], reggio_emilia: [10.63, 44.70], massa: [10.14, 44.03],
  florence: [11.25, 43.77], lucca: [10.50, 43.84], livorno: [10.31, 43.55], talamone: [11.14, 42.56], orbetello: [11.21, 42.44],
  bologna: [11.34, 44.49], ferrara: [11.62, 44.84], ravenna: [12.20, 44.42], rimini: [12.57, 44.06], pesaro: [12.91, 43.91], ancona: [13.52, 43.62],
  loreto: [13.61, 43.44], castelfidardo: [13.55, 43.46], perugia: [12.39, 43.11], orvieto: [12.11, 42.72], rome: [12.48, 41.89], viterbo: [12.11, 42.42],
  terracina: [13.24, 41.30], frosinone: [13.35, 41.64], veroli: [13.42, 41.69], ceprano: [13.515, 41.546], rieti: [12.86, 42.40], poggio_bustone: [12.886, 42.50],
  fondi: [13.43, 41.36], gaeta: [13.57, 41.22], mola: [13.607, 41.256], sora: [13.61, 41.72], cassino: [13.83, 41.49], cittaducale: [12.95, 42.39],
  amatrice: [13.29, 42.63], leonessa: [12.96, 42.57], civitella: [13.67, 42.77], ascoli: [13.575, 42.855], teramo: [13.70, 42.66], laquila: [13.40, 42.35],
  pescara: [14.21, 42.46], isernia: [14.23, 41.59], campobasso: [14.66, 41.56], naples: [14.25, 40.85], salerno: [14.77, 40.68], sapri: [15.63, 40.07],
  avellino: [14.79, 40.91], benevento: [14.78, 41.13], bari: [16.87, 41.12], foggia: [15.55, 41.46], rotonda: [16.04, 39.95], castelluccio: [15.98, 40.00],
  soveria: [16.38, 39.07], reggio: [15.65, 38.11], monteleone: [16.10, 38.68], pizzo: [16.16, 38.73], cosenza: [16.25, 39.30],
  capua: [14.213, 41.106], santa_maria: [14.255, 41.083], sant_angelo: [14.257, 41.117], caserta: [14.33, 41.07], maddaloni: [14.38, 41.036],
  castel_morrone: [14.354, 41.12], caiazzo: [14.364, 41.178], amorosi: [14.462, 41.203], teano: [14.07, 41.25], sessa: [13.93, 41.24],
  palermo: [13.36, 38.115], marsala: [12.44, 37.80], calatafimi: [12.86, 37.92], catania: [15.09, 37.50], syracuse: [15.29, 37.07], bronte: [14.83, 37.79],
  milazzo: [15.242, 38.221], messina: [15.55, 38.19], faro: [15.645, 38.265], meri: [15.25, 38.165], barcellona: [15.217, 38.146], patti: [14.96, 38.14],
  taormina: [15.29, 37.85], lipari: [14.95, 38.47], pontecorvo: [13.666, 41.459],
};
const pick = (...ks) => Object.fromEntries(ks.map(k => [k, T[k]]));
const TS = 'Kingdom of the Two Sicilies', PS = 'Piedmont-Sardinia', PAPAL = 'Papal States', GD = 'Garibaldi\'s dictatorship';

// Italy of 1849 to 1859, the seven states of 010.12
z.zone('piedmont-1859', { family: 'piedmont-sardinia', name: PS }, PIEDMONT59, {
  inside: pick('turin', 'genoa', 'quarto', 'cagliari', 'caprera', 'nice', 'chambery', 'annecy', 'novara', 'vigevano', 'mortara', 'voghera', 'puget', 'tende'),
  outside: pick('pavia', 'milan', 'magenta', 'varese', 'piacenza', 'massa', 'grasse', 'vence', 'entrevaux', 'ajaccio', 'lugano') });
z.zone('austria-1859', { family: 'austria', name: 'Austrian Lombardy-Venetia' }, z.diff(z.union(LOMBARDIA, VENETIA), SARD_PAVIA), {
  inside: pick('pavia', 'milan', 'magenta', 'varese', 'como', 'brescia', 'solferino', 'san_martino', 'mantua', 'peschiera', 'verona', 'venice', 'udine'),
  outside: pick('vigevano', 'mortara', 'voghera', 'novara', 'trento', 'trieste', 'lugano', 'piacenza', 'ferrara') });
z.zone('parma-1859', { family: 'parma', name: 'Duchy of Parma' }, PARMA, {
  inside: pick('parma', 'piacenza'), outside: pick('voghera', 'modena', 'reggio_emilia', 'massa', 'genoa') });
z.zone('modena-1859', { family: 'modena', name: 'Duchy of Modena' }, MODENA, {
  inside: pick('modena', 'reggio_emilia', 'massa'), outside: pick('parma', 'bologna', 'lucca', 'florence', 'mantua') });
z.zone('tuscany-1859', { family: 'tuscany', name: 'Grand Duchy of Tuscany' }, TUSCANY, {
  inside: pick('florence', 'lucca', 'livorno', 'talamone', 'orbetello'), outside: pick('massa', 'bologna', 'perugia', 'viterbo') });
z.zone('papal-1859', { family: 'papal', name: PAPAL }, z.union(ROMAGNA, PAPAL60, ENCLAVES), {
  inside: pick('benevento', 'pontecorvo', 'bologna', 'ferrara', 'ravenna', 'rimini', 'pesaro', 'ancona', 'loreto', 'perugia', 'orvieto', 'rome', 'viterbo', 'terracina', 'frosinone', 'veroli', 'ceprano', 'rieti', 'poggio_bustone', 'ascoli'),
  outside: pick('florence', 'modena', 'fondi', 'gaeta', 'sora', 'cassino', 'cittaducale', 'leonessa', 'amatrice', 'civitella', 'teramo', 'venice') });
z.zone('two-sicilies-1859', { family: 'two-sicilies', name: TS }, z.union(MAINLAND, SICILY), {
  inside: pick('naples', 'palermo', 'marsala', 'calatafimi', 'messina', 'gaeta', 'fondi', 'sora', 'cassino', 'cittaducale', 'leonessa', 'amatrice', 'civitella', 'laquila', 'bari', 'reggio', 'capua', 'lipari', 'avellino'),
  outside: pick('benevento', 'pontecorvo', 'terracina', 'ceprano', 'veroli', 'rieti', 'ascoli', 'rome', 'perugia') });

// The north after Villafranca, the unions and the Treaty of Turin
z.zone('piedmont-1860', { family: 'piedmont-sardinia', name: PS }, PIEDMONT60, {
  inside: pick('turin', 'genoa', 'cagliari', 'caprera', 'milan', 'magenta', 'pavia', 'brescia', 'solferino', 'san_martino', 'suzzara', 'parma', 'modena', 'massa', 'florence', 'talamone', 'bologna', 'ravenna', 'rimini'),
  outside: pick('nice', 'chambery', 'annecy', 'tende', 'mantua', 'peschiera', 'verona', 'pesaro', 'perugia', 'rome') });
z.zone('austria-venetia-1859', { family: 'austria', name: 'Austrian Venetia' }, z.union(VENETIA, AUST_MANTUA), {
  inside: pick('mantua', 'peschiera', 'verona', 'venice', 'udine'), outside: pick('solferino', 'san_martino', 'brescia', 'milan', 'suzzara', 'ferrara', 'trento', 'trieste') });
z.zone('france-nice-savoy-1860', { family: 'france', name: 'Nice and Savoy, ceded to France' }, z.union(SAVOY, NICE), {
  inside: pick('nice', 'chambery', 'annecy', 'puget', 'tende'), outside: pick('turin', 'genoa', 'grasse', 'vence', 'entrevaux', 'ajaccio') });
z.zone('papal-1860', { family: 'papal', name: PAPAL }, z.union(PAPAL60, ENCLAVES), {
  inside: pick('benevento', 'pontecorvo', 'pesaro', 'ancona', 'loreto', 'castelfidardo', 'perugia', 'orvieto', 'rome', 'viterbo', 'terracina', 'ceprano', 'rieti', 'ascoli'),
  outside: pick('bologna', 'ravenna', 'rimini', 'florence', 'fondi', 'gaeta', 'sora', 'cittaducale', 'amatrice', 'civitella') });

// Sicily won, June to August 1860
z.zone('garibaldi-sicily-june-1860', { family: 'garibaldi', name: GD }, z.diff(SICILY, SICILY_TIP), {
  inside: pick('palermo', 'marsala', 'calatafimi', 'catania', 'syracuse', 'bronte', 'patti', 'meri', 'barcellona', 'taormina'),
  outside: pick('milazzo', 'messina', 'faro', 'reggio', 'naples') });
z.zone('two-sicilies-june-1860', { family: 'two-sicilies', name: TS }, z.union(MAINLAND, SICILY_TIP), {
  inside: pick('milazzo', 'messina', 'faro', 'reggio', 'naples', 'gaeta', 'bari'), outside: pick('palermo', 'catania', 'meri', 'barcellona', 'patti', 'rome', 'terracina', 'benevento', 'pontecorvo') });
z.zone('garibaldi-sicily-1860', { family: 'garibaldi', name: GD }, SICILY, {
  inside: pick('palermo', 'messina', 'milazzo', 'faro', 'catania', 'syracuse', 'bronte'), outside: pick('reggio', 'naples') });
z.zone('two-sicilies-mainland-1860', { family: 'two-sicilies', name: TS }, MAINLAND, {
  inside: pick('reggio', 'naples', 'gaeta', 'bari', 'monteleone'), outside: pick('messina', 'faro', 'palermo', 'rome', 'terracina', 'benevento', 'pontecorvo') });

// The mainland, August to November 1860
z.zone('garibaldi-calabria-1860', { family: 'garibaldi', name: GD }, z.union(SICILY, CALABRIA), {
  inside: pick('messina', 'reggio', 'monteleone', 'pizzo', 'soveria', 'cosenza'), outside: pick('rotonda', 'castelluccio', 'sapri', 'salerno', 'naples') });
z.zone('two-sicilies-calabria-lost-1860', { family: 'two-sicilies', name: TS }, z.diff(MAINLAND, CALABRIA), {
  inside: pick('rotonda', 'castelluccio', 'sapri', 'salerno', 'naples', 'bari'), outside: pick('reggio', 'monteleone', 'soveria', 'cosenza', 'messina', 'benevento', 'pontecorvo') });
z.zone('garibaldi-south-1860', { family: 'garibaldi', name: GD }, GARIBALDI_SOUTH, {
  inside: pick('palermo', 'reggio', 'cosenza', 'rotonda', 'sapri', 'salerno', 'naples', 'santa_maria', 'sant_angelo', 'caserta', 'maddaloni', 'castel_morrone', 'bari', 'foggia', 'pescara'),
  outside: pick('capua', 'caiazzo', 'amorosi', 'teano', 'sessa', 'gaeta', 'isernia', 'avellino', 'benevento') });
z.zone('two-sicilies-north-1860', { family: 'two-sicilies', name: TS }, TS_NORTH, {
  inside: pick('capua', 'caiazzo', 'amorosi', 'teano', 'sessa', 'gaeta', 'mola', 'fondi', 'sora', 'cassino', 'isernia', 'campobasso'),
  outside: pick('santa_maria', 'sant_angelo', 'caserta', 'maddaloni', 'castel_morrone', 'naples', 'benevento', 'pontecorvo', 'pescara', 'laquila', 'terracina', 'ceprano', 'foggia') });
z.zone('piedmont-marches-1860', { family: 'piedmont-sardinia', name: PS }, PIEDMONT_MARCHES, {
  inside: pick('turin', 'milan', 'florence', 'bologna', 'pesaro', 'ancona', 'loreto', 'castelfidardo', 'perugia', 'orvieto'), outside: pick('rome', 'viterbo', 'rieti', 'mantua', 'nice', 'teramo') });
z.zone('papal-rome-1860', { family: 'papal', name: PAPAL }, PAPAL_LAZIO, {
  inside: pick('rome', 'viterbo', 'terracina', 'frosinone', 'ceprano', 'rieti'), outside: pick('perugia', 'orvieto', 'ancona', 'gaeta', 'fondi', 'sora', 'cittaducale') });

// The south under Victor Emmanuel, and Gaeta
z.zone('piedmont-south-1860', { family: 'piedmont-sardinia', name: PS }, z.union(PIEDMONT_MARCHES, MAINLAND, ENCLAVES, SICILY), {
  inside: pick('turin', 'milan', 'ancona', 'perugia', 'naples', 'capua', 'benevento', 'pontecorvo', 'palermo', 'messina', 'civitella', 'teramo', 'bari', 'fondi', 'mola'), outside: pick('rome', 'viterbo', 'terracina', 'mantua', 'venice', 'nice') });
z.zone('two-sicilies-gaeta-1860', { family: 'two-sicilies', name: TS }, GAETA, {
  inside: pick('gaeta'), outside: pick('mola', 'fondi', 'capua') });

z.write();
