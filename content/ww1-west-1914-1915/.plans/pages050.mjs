// Writes the page files, routes and markers of section 050, the-aisne-and-the-race. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/050-the-aisne-and-the-race/{pages,map}.yaml. The sources give
// the stations of each route and no road: the comment over each route says what the line follows between them. The
// zones are the map keeper's (zones.mjs), and the fronts named here are its lines.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1914-1915';
const NAME = '050-the-aisne-and-the-race';
const SEC = `${STORY}/pages/${NAME}`, PLAN = `${STORY}/.plan/${NAME}`;
const HEAD = `# Written by ${STORY}/.plans/pages050.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places: by their Wikipedia articles, and by the zone generator's points (zones.mjs, T, from OpenStreetMap) where
// the article is coarse, as for Nieuwpoort. The two forts are by their own articles in the Dutch Wikipedia.
const P = {
  maubeuge: [3.9734, 50.2775], avesnes: [3.9267, 50.1244], guise: [3.628, 49.901],
  laon: [3.6206, 49.5644], vendresse: [3.6681, 49.4281], pontavert: [3.8208, 49.4078], amifontaine: [3.9192, 49.4836],
  sissonne: [3.8936, 49.5717], vailly: [3.5172, 49.41], bourg: [3.655, 49.3975], craonne: [3.7875, 49.4408],
  saintQuentin: [3.2864, 49.8486], noyon: [2.9997, 49.5817], lassigny: [2.8439, 49.5892], roye: [2.7911, 49.7008],
  chaulnes: [2.8047, 49.8164], peronne: [2.9325, 49.9292], albert: [2.6528, 50.0028], thiepval: [2.6897, 50.0553],
  compiegne: [2.8231, 49.4149], carlepont: [3.0256, 49.515], amiens: [2.2957, 49.8942], moreuil: [2.4839, 49.7753],
  villersBretonneux: [2.52, 49.87], ham: [3.0736, 49.7472], laFere: [3.3662, 49.6633], cambrai: [3.2356, 50.1767],
  valenciennes: [3.5233, 50.3581], bapaume: [2.8519, 50.1044],
  antwerp: [4.4003, 51.2178], fortSkw: [4.5139, 51.0594], fortWalem: [4.4622, 51.0614], lier: [4.57, 51.13],
  mechelen: [4.4806, 51.0278], schoonaarde: [4.015, 51.005], ghent: [3.7253, 51.0536], hoboken: [4.3483, 51.1736],
  temse: [4.2, 51.1167], sintNiklaas: [4.1333, 51.1667], zelzate: [3.8167, 51.2], eeklo: [3.55, 51.1833],
  arras: [2.78, 50.292], lens: [2.8333, 50.4322], lorette: [2.7195, 50.401], lille: [3.0583, 50.6278],
  bethune: [2.6408, 50.5303], abbeville: [1.8358, 50.1058], hazebrouck: [2.5392, 50.725], douai: [3.08, 50.3714],
  bailleul: [2.7333, 50.7392], poperinge: [2.7333, 50.85], steenvoorde: [2.5813, 50.8112], menen: [3.1167, 50.8],
  clermont: [2.4133, 49.3797], saintPol: [2.335, 50.3797], saintOmer: [2.2617, 50.7461],
  ostend: [2.9194, 51.2258], bruges: [3.2242, 51.2089], diksmuide: [2.8647, 51.0333], nieuwpoort: [2.7517, 51.1294],
  ypres: [2.885, 50.8508], maldegem: [3.4333, 51.2], torhout: [3.1, 51.05], aalter: [3.45, 51.0833],
  tielt: [3.3264, 51.0002], roeselare: [3.1167, 50.9333], lichtervelde: [3.1333, 51.0333], kortemark: [3.0333, 51.0333],
  aalst: [4.0392, 50.9383], deinze: [3.5333, 50.9833],
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates } });

const pages = [
  { dir: '010-the-aisne', id: 'the-aisne',
    title: 'Dug In on the Aisne', date: '13 – 28 September 1914', when: '1914-09-13',
    bbox: [3.0, 49.3, 4.0, 49.65], battle: 'aisne-1914',
    zones: ['germany-aisne-1914', 'france-aisne-1914', 'belgium-antwerp-1914', 'britain-1914', 'neutral-1914'],
    // the two French moves are of 12 and 13 September, on either side of the BEF: one leg
    routes: ['german-vii-reserve-1914-aisne', ['french-sixth-1914-vic', 'french-cavalry-1914-sissonne'],
      'british-i-corps-1914-aisne'],
    routeFiles: {
      // Edmonds has the corps near Guise on the evening of 11 September (1914, vol. I, note to pp. 375-376), bound
      // for La Fère, and turned to Laon on the 12th (p. 393). The way to Guise by Avesnes and Le Nouvion is inferred,
      // and the line from Guise to Laon is straight. Then on to the ridge: it stops at the front just north of Cerny
      'german-vii-reserve-1914-aisne': route('The German VII Reserve Corps marches from Maubeuge to the ridge, to 13 September 1914', 'germany',
        [P.maubeuge, P.avesnes, [3.785, 50.015], P.guise, P.laon, [3.655, 49.50], [3.666, 49.4495]]),
      // over the river at Vic and up towards the heights, short of Nouvron, which the Germans held
      'french-sixth-1914-vic': route('The French Sixth Army crosses the Aisne at Vic, 12 – 13 September 1914', 'france',
        [[3.108, 49.395], [3.1156, 49.4064], [3.145, 49.4155], [3.18, 49.424]]),
      // the three places are Edmonds', straight between them
      'french-cavalry-1914-sissonne': route('French cavalry rides through the gap to Sissonne, 13 September 1914', 'france',
        [[3.812, 49.398], P.pontavert, P.amifontaine, P.sissonne]),
      // over the river at Bourg, north by Vendresse to Troyon, the hamlet between it and Cerny
      'british-i-corps-1914-aisne': route('The British I Corps crosses at Bourg and climbs to Troyon, 13 – 14 September 1914', 'britain',
        [[3.662, 49.387], P.bourg, P.vendresse, [3.677, 49.437]]),
    },
    markers: {
      // on the river between Vic and Soissons
      aisne: { lnglat: [3.27, 49.397], icon: 'waves', color: 'france', label: 'Aisne',
        image: 'aisne-valley-chemin-des-dames', note: 'The allies cross from 12 September 1914' },
      vailly: { lnglat: P.vailly, icon: 'flag', color: 'britain', label: 'Vailly',
        note: 'The British II Corps crosses, 13 to 14 September 1914' },
      bourg: { lnglat: P.bourg, icon: 'flag', color: 'britain', label: 'Bourg-et-Comin',
        note: 'The British I Corps crosses, 13 September 1914' },
      // on the western half of the ridge road, clear of the battle's card
      'chemin-des-dames': { lnglat: [3.56, 49.463], icon: 'mountain', color: 'germany', label: 'Chemin des Dames', rank: 1,
        note: 'The Germans hold the ridge from 13 September 1914' },
      craonne: { lnglat: P.craonne, icon: 'swords', color: 'germany', label: 'Craonne',
        note: 'Lost and retaken; German from 17 September 1914' },
    } },
  { dir: '020-round-the-flank-in-picardy', id: 'round-the-flank-in-picardy',
    title: 'Round the Flank in Picardy', date: '17 – 28 September 1914', when: '1914-09-17',
    bbox: [2.2, 49.45, 3.4, 50.25],
    zones: ['germany-picardy-1914', 'france-picardy-1914', 'belgium-antwerp-1914', 'britain-1914', 'neutral-1914'],
    // the two wings of the French Second Army move together, and the XVIII and XXI Corps both arrive on the 24th
    routes: ['german-ix-reserve-1914-noyon', 'french-sixth-1914-oise',
      ['french-second-1914-roye', 'french-second-1914-peronne'],
      ['german-xviii-1914-roye', 'german-xxi-1914-chaulnes'], 'german-ii-bavarian-1914-albert'],
    routeFiles: {
      // the two ends are Falkenhayn's; the line keeps east of Ham, where the XVIII Corps passes later
      'german-ix-reserve-1914-noyon': route('The German IX Reserve Corps marches from Saint-Quentin on Noyon, mid-September 1914', 'germany',
        [P.saintQuentin, [3.19, 49.725], [3.06, 49.65], P.noyon]),
      // up the left bank of the Oise; the start at Compiègne is inferred from the river
      'french-sixth-1914-oise': route('The French Sixth Army goes up the Oise and stops near Carlepont, 17 – 18 September 1914', 'france',
        [P.compiegne, [2.87, 49.448], [2.92, 49.48], [2.97, 49.502], P.carlepont]),
      // from the gathering about Amiens by the Avre, to the front before Roye
      'french-second-1914-roye': route("The French Second Army's right attacks towards Roye, 22 September 1914", 'france',
        [P.amiens, [2.39, 49.835], P.moreuil, [2.62, 49.735], [2.765, 49.702]]),
      // the old straight road east from Amiens, then over the Somme
      'french-second-1914-peronne': route("The French Second Army's left reaches Péronne, about 24 September 1914", 'france',
        [P.amiens, P.villersBretonneux, [2.73, 49.877], [2.86, 49.893], P.peronne]),
      // from the German lines north of Reims, behind the front by Laon and La Fère to Ham, then west on Roye; only
      // the neighbourhood of Reims, Ham and Roye are Edmonds'
      'german-xviii-1914-roye': route('The German XVIII Corps marches from near Reims by Ham on Roye, 21 – 24 September 1914', 'germany',
        [[4.07, 49.335], [3.92, 49.46], [3.77, 49.53], P.laon, P.laFere, P.ham, [2.93, 49.722], P.roye]),
      // from the end of the railway at Cambrai, over the Somme south of Péronne
      'german-xxi-1914-chaulnes': route('The German XXI Corps marches from Cambrai to Chaulnes, 24 September 1914', 'germany',
        [P.cambrai, [3.14, 50.04], [3.04, 49.92], [2.95, 49.85], P.chaulnes]),
      // from the end of the railway north of Cambrai by Bapaume to Fricourt, where the French stopped them
      'german-ii-bavarian-1914-albert': route('The German II Bavarian Corps goes by Bapaume towards Albert, to 28 September 1914', 'germany',
        [P.valenciennes, [3.38, 50.275], [3.22, 50.215], [3.03, 50.15], P.bapaume, [2.785, 50.045], [2.722, 50.001]]),
    },
    markers: {
      noyon: { lnglat: P.noyon, icon: 'shield', color: 'germany', label: 'Noyon',
        note: 'The first French try stops short of it, 18 September 1914' },
      // the zone has the line just west of the three towns, so the French dig in before Lassigny
      lassigny: { lnglat: P.lassigny, icon: 'flag', color: 'germany', label: 'Lassigny',
        note: 'The French Second Army digs in before it, 26 September 1914' },
      roye: { lnglat: P.roye, icon: 'swords', color: 'germany', label: 'Roye',
        note: 'A German corps strikes back, about 24 September 1914' },
      chaulnes: { lnglat: P.chaulnes, icon: 'flag', color: 'germany', label: 'Chaulnes',
        note: 'The German XXI Corps arrives, 24 September 1914' },
      peronne: { lnglat: P.peronne, icon: 'castle', color: 'germany', label: 'Péronne', image: 'peronne-september-1914',
        note: 'The French reach it and are driven out, September 1914' },
      albert: { lnglat: P.albert, icon: 'shield', color: 'france', label: 'Albert',
        note: 'The Germans are stopped short of it, 28 September 1914' },
      thiepval: { lnglat: P.thiepval, icon: 'flag', color: 'germany', label: 'Thiepval',
        note: 'The north end of the new line, 28 September 1914' },
    } },
  { dir: '030-antwerp', id: 'antwerp',
    title: 'The Siege of Antwerp', date: '28 September – 10 October 1914', when: '1914-09-28',
    bbox: [3.55, 50.92, 4.75, 51.35], battle: 'antwerp-1914',
    zones: ['germany-picardy-1914', 'france-picardy-1914', 'belgium-antwerp-1914', 'britain-1914', 'neutral-1914'],
    // the crossing of the Scheldt falls inside the days of the siege: the two German moves are one leg
    routes: [['german-siege-1914-antwerp', 'german-scheldt-1914-lokeren'], 'belgian-army-1914-leaves-antwerp'],
    routeFiles: {
      // by the fort of Sint-Katelijne-Waver to the farm a mile below Lier where the Nete was crossed, then past the
      // inner forts to the city
      'german-siege-1914-antwerp': route('The Germans break the forts, cross the Nete and come to Antwerp, 28 September – 9 October 1914', 'germany',
        [P.mechelen, [4.50, 51.043], P.fortSkw, [4.545, 51.09], [4.553, 51.12], [4.50, 51.162], [4.425, 51.203]]),
      // over the Scheldt and north, stopping short of Lokeren, which only the advanced guards came near
      'german-scheldt-1914-lokeren': route('The Germans cross the Scheldt at Schoonaarde and come near Lokeren, 7 – 8 October 1914', 'germany',
        [[4.03, 50.975], P.schoonaarde, [4.00, 51.05], [3.988, 51.088]]),
      // by the bridge at Temse, then the king's nights as the army's road, south of the Dutch frontier all the way
      'belgian-army-1914-leaves-antwerp': route('The Belgian field army marches west from Antwerp, 6 – 9 October 1914', 'belgium',
        [[4.39, 51.205], P.hoboken, [4.325, 51.135], [4.24, 51.108], P.temse, P.sintNiklaas, [3.98, 51.185], P.zelzate,
          [3.68, 51.188], P.eeklo]),
    },
    markers: {
      'antwerp-city': { lnglat: P.antwerp, icon: 'landmark', color: 'belgium', label: 'Antwerp',
        note: 'Shelled from the night of 7 October 1914' },
      'fort-sint-katelijne-waver': { lnglat: P.fortSkw, icon: 'castle', color: 'belgium', label: 'Fort Sint-Katelijne-Waver', rank: 2,
        image: 'antwerp-fort-ruins-1914', note: 'Broken by 42-cm guns; garrison leaves, 29 September 1914' },
      'fort-walem': { lnglat: P.fortWalem, icon: 'castle', color: 'belgium', label: 'Fort Walem', rank: 1,
        note: 'Taken in the afternoon of 2 October 1914' },
      lier: { lnglat: P.lier, icon: 'swords', color: 'belgium', label: 'Lier', rank: 1,
        note: 'The Germans cross the Nete below it, 5 October 1914' },
      schoonaarde: { lnglat: P.schoonaarde, icon: 'flag', color: 'belgium', label: 'Schoonaarde',
        note: 'The Germans get over the Scheldt, 7 October 1914' },
      ghent: { lnglat: P.ghent, icon: 'shield', color: 'belgium', label: 'Ghent',
        note: 'Allied troops cover the retreat, 9 to 10 October 1914' },
    } },
  { dir: '040-arras-and-the-move-north', id: 'arras-and-the-move-north',
    title: 'Arras, Lens and the Move North', date: '1 – 11 October 1914', when: '1914-10-01',
    bbox: [1.7, 49.95, 3.2, 50.9],
    zones: ['germany-artois-1914', 'france-artois-1914', 'belgium-artois-1914', 'britain-1914', 'neutral-1914'],
    // the two British corps move in the same days
    routes: ['german-i-bavarian-reserve-1914-lens', 'german-iv-cavalry-1914-hazebrouck',
      ['british-ii-corps-1914-bethune', 'british-iii-corps-1914-hazebrouck']],
    routeFiles: {
      // the start at Douai is inferred from the front Arras to Douai
      'german-i-bavarian-reserve-1914-lens': route('The German I Bavarian Reserve Corps takes Lens, early October 1914', 'germany',
        [P.douai, [2.95, 50.41], P.lens]),
      // north of Lille, which was French, by Menen to Ypres, west towards Hazebrouck, back on Bailleul; the four names
      // are Edmonds', the way between them is inferred and loops so that the ride out and the ride back stand apart
      'german-iv-cavalry-1914-hazebrouck': route('The German IV Cavalry Corps rides by Ypres towards Hazebrouck and turns back, about 7 October 1914', 'germany',
        [[3.23, 50.69], P.menen, P.ypres, P.poperinge, P.steenvoorde, [2.578, 50.752], [2.65, 50.735], P.bailleul]),
      // the railway by Clermont and Amiens to Abbeville, then the march by Saint-Pol; both are inferred
      'british-ii-corps-1914-bethune': route('The British II Corps goes by rail to Abbeville and marches to Béthune, 1 – 11 October 1914', 'britain',
        [P.compiegne, P.clermont, [2.31, 49.64], P.amiens, [2.10, 50.00], P.abbeville, [2.02, 50.20], P.saintPol, [2.49, 50.47], P.bethune]),
      // the same railway to Abbeville, then the line of the coast by Étaples, Boulogne and Calais: inferred, as the
      // lines further inland ran into the front at Arras
      'british-iii-corps-1914-hazebrouck': route('The British III Corps goes by rail to Saint-Omer and on to Hazebrouck, 6 – 11 October 1914', 'britain',
        [P.compiegne, P.clermont, [2.31, 49.64], P.amiens, [2.10, 50.00], P.abbeville, [1.70, 50.25], [1.66, 50.50],
          [1.655, 50.72], [1.73, 50.82], [1.88, 50.92], [2.10, 50.84], P.saintOmer, [2.40, 50.73], [2.515, 50.723]], { offset: 5 }),
    },
    markers: {
      arras: { lnglat: P.arras, icon: 'landmark', color: 'france', label: 'Arras', image: 'arras-ruins-1914',
        note: 'The French hold the city, 1 to 9 October 1914' },
      lens: { lnglat: P.lens, icon: 'flag', color: 'germany', label: 'Lens',
        note: 'Taken by the Germans in early October 1914' },
      // the chapel of Notre-Dame de Lorette, on the eastern part
      'lorette-spur': { lnglat: P.lorette, icon: 'mountain', color: 'germany', label: 'Lorette Spur', rank: 1,
        note: 'Bavarians hold its eastern part, early October 1914' },
      lille: { lnglat: P.lille, icon: 'shield', color: 'france', label: 'Lille',
        note: 'French Territorials still hold it, 11 October 1914' },
      bethune: { lnglat: P.bethune, icon: 'flag', color: 'britain', label: 'Béthune',
        note: 'The British II Corps arrives, 11 October 1914' },
      abbeville: { lnglat: P.abbeville, icon: 'flag', color: 'france', label: 'Abbeville',
        note: 'The British II Corps leaves its trains, 8 – 9 October 1914' },
      hazebrouck: { lnglat: P.hazebrouck, icon: 'shield', color: 'france', label: 'Hazebrouck',
        note: 'German cavalry turns back short of it, early October 1914' },
    } },
  { dir: '050-to-the-yser', id: 'to-the-yser',
    title: 'To the Yser and the Sea', date: '11 – 19 October 1914', when: '1914-10-11',
    bbox: [2.45, 50.75, 3.85, 51.35],
    zones: ['germany-yser-1914', 'france-yser-1914', 'belgium-yser-1914', 'britain-1914', 'neutral-1914'],
    // the Belgian divisions go back by two roads in the same days
    routes: [['belgian-army-1914-nieuwpoort', 'belgian-army-1914-diksmuide'], 'french-marines-1914-diksmuide',
      'british-7th-1914-ypres', 'german-iii-reserve-1914-ostend', 'german-fourth-1914-west'],
    routeFiles: {
      // from Eeklo, where the army's road from Antwerp ended, by Bruges to Ostend, then inside the coast to the river
      'belgian-army-1914-nieuwpoort': route('The Belgian army goes back by Bruges and Ostend to Nieuwpoort, 10 – 15 October 1914', 'belgium',
        [P.eeklo, P.maldegem, P.bruges, [3.07, 51.205], [2.925, 51.213], [2.84, 51.175], [2.775, 51.137], P.nieuwpoort]),
      // the road south from Bruges to Torhout, then west
      'belgian-army-1914-diksmuide': route('Belgian divisions go back by Torhout to Diksmuide, 10 – 15 October 1914', 'belgium',
        [P.bruges, [3.17, 51.13], P.torhout, [2.98, 51.05], [2.875, 51.036]]),
      // ahead of the British by their road as far as Tielt, then west by Kortemark
      'french-marines-1914-diksmuide': route('French marines march from Ghent to Diksmuide, from 11 October 1914', 'france',
        [P.ghent, [3.60, 51.07], P.aalter, P.tielt, P.lichtervelde, [3.03, 51.02], [2.95, 51.015], [2.875, 51.029]], { offset: 5 }),
      // the four stations are Edmonds', straight between them
      'british-7th-1914-ypres': route('The British 7th Division falls back from Ghent to Ypres, 11 – 14 October 1914', 'britain',
        [P.ghent, [3.60, 51.07], P.aalter, P.tielt, P.roeselare, P.ypres]),
      // along the canal from Ghent to Bruges, then on to Ostend beside the Belgian army's way
      'german-iii-reserve-1914-ostend': route('The German III Reserve Corps follows by Bruges and takes Ostend, 11 – 15 October 1914', 'germany',
        [P.ghent, [3.62, 51.10], [3.46, 51.145], P.bruges, [3.07, 51.205], P.ostend], { offset: 5 }),
      // one line through the middle for four corps, from the railways west of Brussels
      'german-fourth-1914-west': route('The new German Fourth Army marches west from near Brussels, 14 – 17 October 1914', 'germany',
        [[4.24, 50.86], P.aalst, [3.78, 50.965], P.deinze, P.tielt]),
    },
    markers: {
      ostend: { lnglat: P.ostend, icon: 'anchor', color: 'germany', label: 'Ostend',
        note: 'Taken by the German III Reserve Corps, 15 October 1914' },
      bruges: { lnglat: P.bruges, icon: 'flag', color: 'germany', label: 'Bruges',
        note: 'On the German line of 14 October 1914' },
      // on the river halfway between Nieuwpoort and Diksmuide, by ground/yser.geojson
      yser: { lnglat: [2.837, 51.0755], icon: 'waves', color: 'belgium', label: 'Yser',
        note: 'The Belgian army stands behind it, 15 October 1914' },
      diksmuide: { lnglat: P.diksmuide, icon: 'shield', color: 'france', label: 'Diksmuide',
        image: 'french-marines-diksmuide-1914', note: 'French marines hold a bridgehead, October 1914' },
      nieuwpoort: { lnglat: P.nieuwpoort, icon: 'flag', color: 'belgium', label: 'Nieuwpoort',
        note: 'The line reaches the sea, October 1914' },
      ypres: { lnglat: P.ypres, icon: 'shield', color: 'britain', label: 'Ypres',
        note: 'The British IV Corps arrives, 14 October 1914' },
    } },
];

// The sources of a page, as text.yaml of the plan lists them.
const plan = fs.readFileSync(`${PLAN}/text.yaml`, 'utf8');
const planSources = id => {
  const rest = plan.slice(plan.indexOf(`\n  ${id}:\n`) + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 2);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30 || m.note.length > 60) throw new Error(`${id}: label ${m.label.length}, note ${m.note.length}`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Aisne and the Race to the Sea"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // The writer or a reviewer may change the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 050: wrote', pages.length, 'pages');
