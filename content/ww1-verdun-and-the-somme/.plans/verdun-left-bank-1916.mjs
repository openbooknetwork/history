// Writes the five phase pages of "Verdun: the left bank and the forts", 6 March – 25 June 1916: page.yaml and
// markers.yaml. Change them here and run it again: `node content/ww1-verdun-and-the-somme/.plans/verdun-left-bank-1916.mjs`
// from the repo root.
//
// The plan is .plan/030-verdun-the-left-bank-and-the-forts/battles/verdun-left-bank-1916.yaml. The field is both banks
// of the Meuse north of Verdun, so the pages work in real coordinates and not in a local frame: each place stands
// where it is today (the left bank's markers as the lead page has them), and each unit where the plan puts it, next
// to the front of the stage its phase ends on (.plans/zones.mjs, lines L19, L09, L31, DOUAUMONT19, FUMIN07 and
// FLEURY25). Each page shows that stage's zones, as .plan/map-design.yaml asks of a phase page. The Meuse is drawn
// from battles/verdun-left-bank-1916-ground.geojson (Natural Earth).
//
// Reconstructions of the plan, which no text speaks of: the 75th Brigade on Côte 295 from 6 March; Gossler's line
// from Béthincourt to the Meuse and where his two corps stand in it; the places of the 11th Bavarian and 11th Reserve
// divisions before 20 March; Attack Group West as the force of May and June on the left bank, and Bazelaire's group
// as the French there in May and June; the start line of the 129th Regiment south of Fort Douaumont; the Germans
// north and east of Fort Vaux; the guns of both sides on the right bank in June. The widths and depths of every
// block are unknown and chosen to read on a phone; the forts are drawn larger than they are. A phone shows these
// fields about 90 m to the pixel, so no block is under 1,200 m deep, the right bank's units of May and June stand
// spread north and south of the forts, and its markers stand a marker's width off the blocks.
//
// The left bank's phases share one box; the two of May and June reach across both banks, each in a box tall enough
// for its right bank, which takes no width from a phone's frame; the last phase, on the right bank alone, has a closer box.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/030-verdun-the-left-bank-and-the-forts';
const GROUND = path.join(STORY, '.plan/030-verdun-the-left-bank-and-the-forts/battles/verdun-left-bank-1916-ground.geojson');

// A point east_m and north_m metres from p.
const off = (p, e, n) => [+(p[0] + e / (111320 * Math.cos(p[1] * Math.PI / 180))).toFixed(5), +(p[1] + n / 110574).toFixed(5)];

// --- the places, today's positions ---
const PL = {
  avocourt: [5.142, 49.205], boisAvocourt: [5.152, 49.226], boisMalancourt: [5.172, 49.235],
  malancourt: [5.180, 49.243], haucourt: [5.200, 49.246], bethincourt: [5.233, 49.253],
  cote304: [5.2, 49.226], moHomme: [5.246, 49.238], corbeaux: [5.268, 49.247], cumieres: [5.287, 49.234],
  chattancourt: [5.265, 49.222], boisBourrus: [5.315, 49.2],
  douaumont: [5.4389, 49.2167], vaux: [5.4706, 49.2006], souville: [5.4367, 49.182], thiaumont: [5.413, 49.207],
  froideterre: [5.397, 49.2015], fleury: [5.432, 49.196], sainteFine: [5.4203, 49.1875],
};

// --- the ground: the Meuse, on every page ---
const meuse = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features.find(f => f.properties.kind === 'river').geometry.coordinates;
const water = [{ path: meuse, width: 70, id: 'meuse', name: 'The Meuse' }];

const DE = 'german', FR = 'french';
const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

const SOURCES = {
  verdun: 'Wikipedia, "Battle of Verdun"',
  mortHomme: 'Wikipedia, "Le Mort Homme"',
  vaux: 'Wikipedia, "Fort Vaux"',
  douaumont: 'Wikipedia, "Fort Douaumont"',
  front: 'Wikipedia, "Western Front (World War I)"',
  nivelle: 'Wikipedia, "Robert Nivelle"',
  jankowski: 'Paul Jankowski, "Verdun: the endless battle", The Historian (Historical Association), Summer 2016',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, zones, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-verdun-and-the-somme/.plans/verdun-left-bank-1916.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, `zones: [${zones.join(', ')}]`, 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

const LEFT_BOX = [5.125, 49.192, 5.35, 49.275];
const RIGHT_BOX = [5.37, 49.166, 5.48, 49.236];

// The units that stand still from page to page.
const batteries = unit(FR, 'artillery', [5.303, 49.207], 1600, 420, 30, 'left-bank-batteries', 'French batteries of the left bank, behind the Côte de Marre and the Bois Bourrus');
const bazelaireWest = unit(FR, 'infantry', [5.172, 49.2135], 4800, 500, 331, 'bazelaire-group', 'French troops of the left bank under General Georges de Bazelaire, one of Pétain’s four groups');

// --- 1. Le Mort-Homme, 6–19 March: the Bois des Corbeaux, Côte 265 taken, Côte 295 held ---
writePlan(page('020-verdun-le-mort-homme', 'Verdun: Le Mort-Homme', '6 – 19 March 1916', '1916-03-06',
  ['german-1916-03-19', 'france-1916-03-19'], ['verdun', 'mortHomme', 'jankowski']), {
  bbox: LEFT_BOX,
  emblem: {
    water,
    units: [
      unit(DE, 'infantry', [5.243, 49.2465], 1400, 400, 180, 'gossler-corps', 'German VI and X Reserve Corps under General Heinrich von Gossler'),
      unit(DE, 'infantry', [5.2735, 49.2505], 1500, 400, 190, 'gossler-corps', 'German VI and X Reserve Corps under General Heinrich von Gossler'),
      unit(DE, 'artillery', [5.245, 49.2545], 1100, 420, 180, 'left-bank-guns', 'German heavy guns of the left bank, with 25 heavy batteries added, moved up to Côte 265'),
      bazelaireWest,
      unit(FR, 'infantry', [5.2505, 49.2335], 1100, 420, 345, 'french-75th-brigade', 'French 75th Infantry Brigade, holding Côte 295'),
      batteries,
    ],
    arrows: [
      arrow(DE, [[5.262, 49.268], [5.252, 49.255], [5.247, 49.241]], 90, 'german-bombardment-march', 'German guns bombard Le Mort-Homme and Côte 265', 'fire'),
      arrow(DE, [[5.286, 49.264], [5.279, 49.256], [5.271, 49.248]], 110, 'corbeaux-attack', 'Gossler’s troops storm the Bois des Corbeaux, 6 March, and take it again, 9 March'),
      arrow(FR, [[5.287, 49.229], [5.281, 49.238], [5.272, 49.245]], 90, 'corbeaux-counter-attack', 'A French counter-attack takes the Bois des Corbeaux back'),
      arrow(DE, [[5.214, 49.266], [5.228, 49.257], [5.240, 49.2485]], 110, 'mort-homme-attack', 'The Germans attack Le Mort-Homme from the direction of Béthincourt, 9 March, and take Côte 265, 14 March'),
      arrow(FR, [[5.311, 49.212], [5.322, 49.226], [5.334, 49.239]], 90, 'left-bank-fire', 'French guns fire across the Meuse into the Germans on the right bank', 'fire'),
      arrow(FR, [[5.296, 49.211], [5.272, 49.234], [5.250, 49.252]], 90, 'cote-265-fire', 'French guns fire on the German batteries on Côte 265', 'fire'),
    ],
    clashes: [{ at: [5.2465, 49.2395], size: 260 }, { at: [5.2725, 49.2465], size: 220 }],
  },
  markers: {
    'verdun-le-mort-homme-gossler': mark([5.258, 49.263], 'Gossler', 'Two reserve corps attack', DE),
    'verdun-le-mort-homme-bazelaire': mark(off(bazelaireWest.at, -900, -1100), 'Bazelaire', 'Holds the left bank', FR),
    'verdun-le-mort-homme-le-mort-homme': mark([5.233, 49.2375], 'Le Mort-Homme', 'Côte 265 lost, Côte 295 held', FR, 'mountain'),
    'verdun-le-mort-homme-bois-des-corbeaux': mark([5.287, 49.248], 'Bois des Corbeaux', 'Taken, lost and taken again', DE, 'map-pin'),
    'verdun-le-mort-homme-bethincourt': mark([5.226, 49.2535], 'Béthincourt', 'The attack of 9 March', FR, 'map-pin'),
    'verdun-le-mort-homme-cumieres': mark([5.293, 49.230], 'Cumières', 'East end of the French line', FR, 'flag'),
    'verdun-le-mort-homme-bois-bourrus': mark(PL.boisBourrus, 'Bois Bourrus', 'French guns still fire', FR, 'crosshair'),
  },
});

// --- 2. Avocourt and Malancourt, 20 March – 9 April: the woods and the villages taken, the attack of 9 April ---
writePlan(page('030-avocourt-and-malancourt', 'Verdun: Avocourt and Malancourt', '20 March – April 1916', '1916-03-20',
  ['german-1916-04-09', 'france-1916-04-09'], ['verdun', 'mortHomme']), {
  bbox: LEFT_BOX,
  emblem: {
    water,
    units: [
      unit(DE, 'infantry', [5.1495, 49.2215], 1700, 400, 165, 'bavarian-11th-division', 'German 11th Bavarian Division, in the Bois d’Avocourt'),
      unit(DE, 'infantry', [5.1765, 49.2305], 1700, 400, 165, 'reserve-11th-division', 'German 11th Reserve Division, in the Bois de Malancourt'),
      unit(DE, 'infantry', [5.2195, 49.2395], 2300, 400, 172, 'attack-group-west', 'German Attack Group West under General Max von Gallwitz, with the XXII Reserve Corps added: five divisions on the left bank on 9 April'),
      unit(DE, 'infantry', [5.243, 49.2465], 1300, 400, 180, 'gossler-corps', 'German VI and X Reserve Corps under General Heinrich von Gossler'),
      unit(DE, 'infantry', [5.2745, 49.2495], 1300, 400, 195, 'gossler-corps', 'German VI and X Reserve Corps under General Heinrich von Gossler'),
      bazelaireWest,
      unit(FR, 'infantry', [5.2455, 49.2325], 900, 420, 345, 'french-75th-brigade', 'French 75th Infantry Brigade on Côte 295'),
      unit(FR, 'infantry', [5.2615, 49.2335], 1100, 420, 20, 'french-42nd-division', 'French 42nd Division, forced back from the north-east face of Le Mort-Homme on 9 April'),
      batteries,
    ],
    arrows: [
      arrow(DE, [[5.146, 49.240], [5.148, 49.232], [5.150, 49.2245]], 110, 'avocourt-wood-attack', 'The 11th Bavarian Division attacks the Bois d’Avocourt, 20 March'),
      arrow(DE, [[5.174, 49.250], [5.175, 49.242], [5.1765, 49.2335]], 110, 'malancourt-wood-attack', 'The 11th Reserve Division attacks the Bois de Malancourt, 20–30 March'),
      arrow(DE, [[5.188, 49.256], [5.207, 49.252], [5.229, 49.258]], 100, 'villages-taken', 'Attack Group West takes Malancourt, 31 March, Haucourt, 5 April, and Béthincourt, 8 April'),
      arrow(DE, [[5.214, 49.2375], [5.207, 49.234], [5.203, 49.230]], 110, 'cote-304-attacks', 'German attacks on Côte 304, 22 or 23 March and 9 April, stopped by French guns and infantry'),
      arrow(DE, [[5.268, 49.2475], [5.265, 49.242], [5.262, 49.2375]], 110, 'mort-homme-april', 'The attack of 9 April on the north-east face of Le Mort-Homme'),
      arrow(FR, [[5.262, 49.2385], [5.2617, 49.2365], [5.2615, 49.2355]], 70, 'french-42nd-back', 'The French 42nd Division falls back', 'dashed'),
    ],
    clashes: [{ at: [5.2035, 49.2285], size: 240 }, { at: [5.2475, 49.2395], size: 220 }],
  },
  markers: {
    'avocourt-and-malancourt-gossler': mark([5.258, 49.2565], 'Gossler', 'His corps hold Côte 265', DE),
    'avocourt-and-malancourt-gallwitz': mark([5.212, 49.2515], 'Gallwitz', 'Attack Group West, from 30 March', DE),
    'avocourt-and-malancourt-bazelaire': mark(off(bazelaireWest.at, -900, -1100), 'Bazelaire', 'Holds Côte 304', FR),
    'avocourt-and-malancourt-bois-d-avocourt': mark([5.1315, 49.226], 'Bois d’Avocourt', 'Attacked on 20 March', DE, 'map-pin'),
    'avocourt-and-malancourt-bois-de-malancourt': mark([5.1625, 49.2385], 'Bois de Malancourt', 'Taken by 30 March', DE, 'map-pin'),
    'avocourt-and-malancourt-cote-304': mark([5.2085, 49.2245], 'Côte 304', 'Still French on 9 April', FR, 'mountain'),
    'avocourt-and-malancourt-le-mort-homme': mark([5.2395, 49.2275], 'Le Mort-Homme', 'Côte 295 still French', FR, 'mountain'),
  },
});

// --- 3. Côte 304 and Douaumont, May: the heights of the left bank lost, the French attack on Fort Douaumont ---
const agwMay = unit(DE, 'infantry', [5.212, 49.242], 3000, 1300, 165, 'attack-group-west', 'German Attack Group West under General Max von Gallwitz');
const bazelaireMay = unit(FR, 'infantry', [5.200, 49.200], 4800, 1300, 345, 'bazelaire-group', 'French troops of the left bank');
const douaumontFort = unit(DE, 'fort', PL.douaumont, 1200, 1200, 180, 'douaumont-garrison', 'German garrison of Fort Douaumont: 679 killed in the explosion of 8 May');
writePlan(page('040-cote-304-and-douaumont', 'Verdun: Côte 304 and Douaumont', 'May 1916', '1916-05-01',
  ['german-1916-05-31', 'france-1916-05-31'], ['verdun', 'mortHomme', 'douaumont', 'front', 'nivelle']), {
  bbox: [5.13, 49.15, 5.5, 49.27],
  emblem: {
    water,
    units: [
      agwMay, bazelaireMay, douaumontFort,
      unit(DE, 'infantry', [5.448, 49.236], 1800, 1200, 210, 'fifth-division', 'German 5th Division: Infantry Regiment 52, Grenadier Regiment 12 and Leib-Grenadier Regiment 8; about 4,500 casualties'),
      unit(FR, 'infantry', [5.430, 49.196], 2000, 1200, 10, 'french-129th-regiment', 'French 129th Infantry Regiment of Mangin’s 5th Division, back on its start line'),
      unit(FR, 'infantry', [5.418, 49.178], 2400, 1200, 15, 'french-34th-division', 'French 34th Division, sent in on 23 May'),
      unit(FR, 'artillery', [5.462, 49.178], 2000, 1200, 345, 'french-right-bank-guns', 'French guns of the right bank: four 370 mm mortars and 300 heavy guns bombard the fort'),
    ],
    arrows: [
      arrow(DE, [[5.213, 49.246], [5.205, 49.238], [5.201, 49.2285]], 120, 'cote-304-taken', 'The Germans take Côte 304, 4–7 May'),
      arrow(FR, [[5.192, 49.2055], [5.195, 49.215], [5.198, 49.2215]], 100, 'cote-304-counter-attack', 'French counter-attacks on Côte 304, 5 and 6 May, thrown back'),
      arrow(DE, [[5.263, 49.250], [5.271, 49.241], [5.283, 49.2315]], 120, 'cumieres-taken', 'The Germans take Côte 295, Cumières and the Caurettes, 24 May'),
      arrow(FR, [[5.458, 49.184], [5.452, 49.199], [5.443, 49.211]], 100, 'douaumont-bombardment', 'French guns bombard Fort Douaumont from 17 May', 'fire'),
      arrow(FR, [[5.431, 49.2015], [5.433, 49.206], [5.436, 49.211]], 120, 'douaumont-attack', 'The 129th Regiment gets into the fort by its west and south sides, 22 May'),
      arrow(FR, [[5.418, 49.1835], [5.421, 49.192], [5.424, 49.2005]], 110, 'french-34th-attempt', 'The 34th Division fails to get through to the fort, 23 May'),
    ],
    clashes: [{ at: [5.435, 49.208], size: 260 }],
  },
  markers: {
    'cote-304-and-douaumont-gallwitz': mark(off(agwMay.at, -600, 2200), 'Gallwitz', 'Takes the heights', DE),
    'cote-304-and-douaumont-cote-304': mark([5.188, 49.2245], 'Côte 304', 'Lost, 6 or 7 May', DE, 'mountain'),
    'cote-304-and-douaumont-le-mort-homme': mark([5.250, 49.241], 'Le Mort-Homme', 'Côte 295 lost, 24 May', DE, 'mountain'),
    'cote-304-and-douaumont-cumieres': mark([5.296, 49.2375], 'Cumières', 'Lost on 24 May', DE, 'flag'),
    'cote-304-and-douaumont-fort-douaumont': mark([5.412, 49.222], 'Fort Douaumont', 'Explosion, 8 May; attacked, 22 May', DE, 'castle'),
    'cote-304-and-douaumont-mangin': mark([5.392, 49.196], 'Mangin', 'Attacks the fort', FR),
    'cote-304-and-douaumont-nivelle': mark([5.418, 49.160], 'Nivelle', 'Second Army, from 1 May', FR),
  },
});

// --- 4. Fort Vaux, 1–7 June ---
const vauxFort = unit(FR, 'fort', PL.vaux, 1200, 1200, 30, 'vaux-garrison', 'French garrison of Fort Vaux under Major Sylvain-Eugène Raynal, with no guns; 574 survive to surrender on 7 June');
writePlan(page('050-fort-vaux', 'Verdun: Fort Vaux', '1 – 7 June 1916', '1916-06-01',
  ['german-1916-06-07', 'france-1916-06-07'], ['verdun', 'vaux', 'front']), {
  bbox: [5.13, 49.16, 5.51, 49.262],
  emblem: {
    water,
    units: [
      unit(DE, 'infantry', [5.215, 49.232], 3000, 1300, 165, 'attack-group-west', 'German Attack Group West under General Max von Gallwitz'),
      unit(FR, 'infantry', [5.200, 49.205], 4200, 1300, 345, 'bazelaire-group', 'French troops of the left bank'),
      unit(DE, 'fort', PL.douaumont, 900, 900, 180, 'douaumont-garrison', 'German garrison of Fort Douaumont'),
      unit(DE, 'infantry', [5.486, 49.222], 2400, 1300, 210, 'vaux-assault', 'German troops of the assault on Fort Vaux, about 10,000 on 1 June; Kurt Rackow leads the party into the fort'),
      vauxFort,
      unit(FR, 'infantry', [5.420, 49.178], 2400, 1200, 20, 'fleury-ridge-defenders', 'French troops on Fleury Ridge, of Nivelle’s Second Army'),
    ],
    arrows: [
      arrow(DE, [[5.479, 49.2165], [5.475, 49.210], [5.4715, 49.2045]], 120, 'vaux-assault-top', 'The final assault on Fort Vaux, 1 June: the Germans on top of the fort, 2 June'),
      arrow(DE, [[5.503, 49.213], [5.492, 49.204], [5.4785, 49.2012]], 100, 'rackow-flame-throwers', 'Rackow’s party attacks with flame-throwers and gets in through the counterscarp galleries, 2–3 June'),
      arrow(DE, [[5.234, 49.229], [5.252, 49.224], [5.2625, 49.2205]], 110, 'chattancourt-push', 'The Germans push on towards Chattancourt'),
      arrow(DE, [[5.192, 49.229], [5.165, 49.222], [5.146, 49.2085]], 110, 'avocourt-push', 'The Germans push on towards Avocourt'),
    ],
    clashes: [{ at: PL.vaux, size: 200 }],
  },
  markers: {
    'fort-vaux-fort-vaux': mark([5.497, 49.188], 'Fort Vaux', 'Given up on 7 June', DE, 'castle'),
    'fort-vaux-raynal': mark([5.458, 49.183], 'Raynal', 'Holds out underground', FR),
    'fort-vaux-rackow': mark([5.462, 49.238], 'Rackow', 'Flame-throwers into the fort', DE),
    'fort-vaux-fleury-ridge': mark([5.425, 49.196], 'Fleury Ridge', 'The last French line', FR, 'mountain'),
    'fort-vaux-gallwitz': mark([5.215, 49.250], 'Gallwitz', 'Pushes on south', DE),
    'fort-vaux-chattancourt': mark([5.2715, 49.2185], 'Chattancourt', 'Threatened', FR, 'map-pin'),
    'fort-vaux-avocourt': mark([5.1335, 49.2015], 'Avocourt', 'Threatened', FR, 'flag'),
  },
});

// --- 5. Fleury and Thiaumont, 22–25 June: the gas, the salient, the halt ---
writePlan(page('060-fleury-and-thiaumont', 'Verdun: Fleury and Thiaumont', '22 – 25 June 1916', '1916-06-22',
  ['german-1916-06-25', 'france-1916-06-25'], ['verdun', 'front', 'nivelle', 'jankowski']), {
  bbox: RIGHT_BOX,
  emblem: {
    water,
    units: [
      unit(DE, 'artillery', [5.4305, 49.2265], 1500, 400, 200, 'right-bank-guns', 'German guns of the right bank: over 116,000 diphosgene shells on 22 June'),
      unit(DE, 'infantry', [5.4145, 49.1965], 1500, 450, 190, 'fleury-assault', 'German troops of the attack of 23 June, on a front of about 5 km'),
      unit(FR, 'infantry', [5.4045, 49.1845], 1500, 400, 15, 'fleury-ridge-defenders', 'French troops of Fleury Ridge, of the Second Army under General Robert Nivelle'),
      unit(FR, 'artillery', [5.4175, 49.1735], 1500, 400, 15, 'french-right-bank-guns', 'French guns of the right bank: over 1,600 casualties to the gas'),
    ],
    arrows: [
      arrow(DE, [[5.422, 49.2225], [5.416, 49.200], [5.418, 49.1765]], 90, 'gas-bombardment', 'Diphosgene shells on the French gun positions, 22 June', 'fire'),
      arrow(DE, [[5.408, 49.2165], [5.403, 49.2085], [5.399, 49.2005]], 120, 'thiaumont-attack', 'The attack of 23 June takes the Ouvrage de Thiaumont and the Ouvrage de Froideterre'),
      arrow(DE, [[5.4325, 49.2135], [5.433, 49.203], [5.424, 49.1895]], 120, 'fleury-attack', 'The attack of 23 June overruns Fleury and Chapelle Sainte-Fine, close to Fort Souville'),
      arrow(FR, [[5.4115, 49.1835], [5.416, 49.1855], [5.4195, 49.1885]], 100, 'sainte-fine-retaken', 'The French retake Chapelle Sainte-Fine and halt the advance'),
      arrow(FR, [[5.420, 49.1755], [5.413, 49.187], [5.4125, 49.1955]], 90, 'salient-fire', 'French guns fire into the salient from three sides and cut its front line off, 24 June', 'fire'),
    ],
    clashes: [{ at: [5.4215, 49.1905], size: 200 }],
  },
  markers: {
    'fleury-and-thiaumont-thiaumont': mark(PL.thiaumont, 'Ouvrage de Thiaumont', 'Taken on 23 June', DE, 'castle'),
    'fleury-and-thiaumont-froideterre': mark([5.3935, 49.2045], 'Ouvrage de Froideterre', 'Taken on 23 June', DE, 'castle'),
    'fleury-and-thiaumont-fleury': mark([5.4345, 49.1965], 'Fleury', 'Overrun on 23 June', DE, 'map-pin'),
    'fleury-and-thiaumont-chapelle-sainte-fine': mark([5.4255, 49.1855], 'Chapelle Sainte-Fine', 'Lost, then retaken', FR, 'map-pin'),
    'fleury-and-thiaumont-fort-souville': mark(PL.souville, 'Fort Souville', 'Stays French', FR, 'castle'),
    'fleury-and-thiaumont-nivelle': mark([5.3895, 49.1815], 'Nivelle', 'Second Army holds the ridge', FR),
    'fleury-and-thiaumont-knobelsdorf': mark([5.4445, 49.2035], 'Knobelsdorf', 'Suspends the attack, 25 June', DE),
  },
});

console.log('verdun-left-bank-1916: five phase pages written');
