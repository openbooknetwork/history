// Writes the three phase pages of the Battle of Albert, 1 – 13 July 1916: page.yaml, markers.yaml. Change them here
// and run it again: `node content/ww1-verdun-and-the-somme/.plans/somme-opening-1916.mjs` from the repo root.
//
// The plan is .plan/040-the-somme-opens/battles/somme-opening-1916.yaml. The field is the whole front of attack, about
// 31 km from Gommecourt to Foucaucourt, so the units are corps and divisions, and each phase takes the part of the
// front it tells: the north (Gommecourt to the Albert–Bapaume road), the south (the road to Foucaucourt), and the
// south and centre for 2 to 13 July. The plan marks the line, its bend at Fricourt and every bearing a reconstruction:
// the units stand on the front lines that .plans/zones.mjs draws for 1 July and 13 July, set from the places of the
// villages each corps faced (040.20, 040.21, 040.22, 040.27, 040.28, 040.29). No text speaks of where a block stands.
// The widths of the corps and divisions are unknown and chosen to read on the map; no text gives them.
//
// Water: the Somme from the ground file, battles/somme-opening-1916-ground.geojson (Natural Earth). The Ancre is
// missing from it; it is drawn here as an estimate from Albert north-east past Aveluy and Authuille, below Thiepval,
// to Saint-Pierre-Divion and Beaucourt, where the British front crossed it between Thiepval and Beaumont-Hamel.
//
// Positions are written as [lon, lat] directly; at 50° N 1 km is about 0.014° of longitude and 0.009° of latitude.
// The page keys the generator owns besides the plan: title, date, when, no zones (a close battle view shows none),
// no routes, and the sources of the phase.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/040-the-somme-opens';
const PLAN = path.join(STORY, '.plan/040-the-somme-opens/battles');

// --- the places, from their articles ---
const P = {
  gommecourt: [2.648, 50.140], serre: [2.664, 50.101], beaumontHamel: [2.656, 50.084], thiepval: [2.686, 50.054],
  schwaben: [2.687, 50.064], leipzig: [2.683, 50.044], ovillers: [2.696, 50.030], laBoisselle: [2.694, 50.020],
  fricourt: [2.716, 49.996], mametz: [2.738, 49.995], montauban: [2.784, 50.007], curlu: [2.816, 49.968],
  dompierre: [2.807, 49.910], frise: [2.814, 49.940], herbecourt: [2.849, 49.920], contalmaison: [2.736, 50.025],
  mametzWood: [2.746, 50.016], tronesWood: [2.812, 50.006], longueval: [2.800, 50.027], hem: [2.836, 49.962],
  hardecourt: [2.813, 49.991], hawthorn: [2.6475, 50.0785], biaches: [2.910, 49.925], barleux: [2.884, 49.890],
};

const unit = (side, at, width, depth, facing, id, name, extra = {}) => ({ side, type: 'infantry', at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });
const place = (key, label, note, color) => mark(P[key], label, note, color, 'map-pin');

// --- the water, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(PLAN, 'somme-opening-1916-ground.geojson'), 'utf8'));
const somme = ground.features.find(x => x.properties.kind === 'river' && x.properties.name === 'Somme').geometry.coordinates;
const water = [
  { path: somme, width: 150, id: 'somme', name: 'The Somme' },
  { path: [[2.620, 49.975], [2.648, 49.996], [2.651, 50.012], [2.656, 50.028], [2.668, 50.044], [2.666, 50.058],
    [2.676, 50.070], [2.692, 50.083], [2.712, 50.088], [2.735, 50.094]], width: 80, id: 'ancre', name: 'The Ancre' },
];

const SOURCES = {
  firstDay: "Wikipedia, 'First day on the Somme'.",
  albert: "Wikipedia, 'Battle of Albert (1916)'.",
  somme: "Wikipedia, 'Battle of the Somme'.",
  greenhalgh: "Elizabeth Greenhalgh, 'General Ferdinand Foch and the French Contribution to the Battle of the Somme', British Journal for Military History 2, no. 3 (2016).",
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-verdun-and-the-somme/.plans/somme-opening-1916.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the north on 1 July: 7.30 a.m., from Gommecourt to the Albert–Bapaume road; by night the British are
// back in their trenches but for the Leipzig salient, so their blocks stand on their start lines ---
{
  const id = 'the-somme-the-north-on-1-july';
  writePlan(page(`021-${id}`, 'The Somme: the north on 1 July', '1 July 1916', '1916-07-01', ['firstDay', 'albert', 'somme']), {
    bbox: [2.585, 49.995, 2.765, 50.160],
    emblem: {
      kind: 'battle-plan',
      water,
      units: [
        unit('british', [2.628, 50.138], 3400, 600, 90, 'vii-corps', 'VII Corps of the Third Army under Allenby: the 46th and 56th Divisions'),
        unit('british', [2.633, 50.095], 3600, 600, 80, 'viii-corps', 'VIII Corps of the Fourth Army under Rawlinson: the 31st, 4th and 29th Divisions, with the Newfoundland Regiment'),
        unit('british', [2.668, 50.064], 1500, 500, 90, 'ulster-division', 'The 36th (Ulster) Division of X Corps, Fourth Army under Rawlinson: forced out of the Schwaben Redoubt at about 10 p.m.'),
        unit('british', [2.663, 50.046], 1500, 500, 90, 'thirty-second-division', 'The 32nd Division of X Corps, Fourth Army under Rawlinson: holds the Leipzig Redoubt'),
        unit('british', [2.674, 50.023], 2400, 600, 75, 'iii-corps', 'III Corps of the Fourth Army under Rawlinson: the 8th Division before Ovillers, the 34th before La Boisselle'),
        unit('german', [2.664, 50.140], 2600, 500, 270, 'gommecourt-garrison', 'Guard Corps under Plettenberg at Gommecourt: Infantry Regiment 170 and Reserve Infantry Regiments 15, 55 and 91'),
        unit('german', [2.672, 50.095], 3400, 500, 260, 'serre-beaumont-line', 'Reserve Infantry Regiments 119 and 121 and Infantry Regiment 169, from Beaumont-Hamel to Serre'),
        unit('german', [2.700, 50.056], 2600, 500, 270, 'thiepval-line', 'XIV Reserve Corps under Stein at Thiepval and the Schwaben Redoubt: Reserve Infantry Regiment 99 and Bavarian Reserve Infantry Regiment 8'),
        unit('german', [2.706, 50.025], 2400, 500, 255, 'la-boisselle-line', 'XIV Reserve Corps under Stein at Ovillers and La Boisselle: Reserve Infantry Regiment 110 and Infantry Regiment 180'),
      ],
      arrows: [
        arrow('british', [[2.637, 50.128], [2.646, 50.130], [2.654, 50.134]], 140, 'vii-corps-attack', 'The 56th Division reaches the third German trench south of Gommecourt; the foothold is lost by night'),
        arrow('german', [[2.662, 50.151], [2.656, 50.143], [2.654, 50.137]], 120, 'gommecourt-counter-attack', 'Infantry Regiment 170 and Reserve Infantry Regiments 15 and 55 close on the 56th Division'),
        arrow('british', [[2.643, 50.095], [2.651, 50.096], [2.657, 50.097]], 160, 'viii-corps-attack', 'VIII Corps is shot down in no man’s land from Serre to Beaumont-Hamel'),
        arrow('british', [[2.675, 50.062], [2.683, 50.064], [2.692, 50.068]], 140, 'ulster-attack', 'The Ulster Division takes the Schwaben Redoubt and pushes on beyond it'),
        arrow('british', [[2.670, 50.044], [2.676, 50.044], [2.682, 50.044]], 120, 'leipzig-attack', 'The 32nd Division rushes the Leipzig Redoubt; it fails before Thiepval'),
        arrow('british', [[2.681, 50.021], [2.689, 50.022], [2.696, 50.024]], 140, 'iii-corps-attack', 'III Corps attacks astride the Albert–Bapaume road and is cut down'),
      ],
      clashes: [{ at: [2.656, 50.135], size: 450 }, { at: [2.660, 50.096], size: 500 }, { at: [2.690, 50.066], size: 450 }, { at: [2.697, 50.024], size: 450 }],
    },
    // Seven icons at most: the four commanders and the three places the day turns on.
    markers: {
      [`${id}-allenby`]: mark([2.608, 50.150], 'Allenby', 'The Third Army’s diversion', 'british'),
      [`${id}-rawlinson`]: mark([2.612, 50.080], 'Rawlinson', 'The Fourth Army', 'british'),
      [`${id}-plettenberg`]: mark([2.690, 50.150], 'Plettenberg', 'The Guard Corps', 'german'),
      [`${id}-stein`]: mark([2.728, 50.042], 'Stein', 'XIV Reserve Corps', 'german'),
      [`${id}-hawthorn-ridge`]: place('hawthorn', 'Hawthorn Ridge Redoubt', 'Its mine is blown at 7.20', 'german'),
      [`${id}-schwaben-redoubt`]: place('schwaben', 'Schwaben Redoubt', 'Taken and lost by the Ulster Division', 'german'),
      [`${id}-leipzig-redoubt`]: place('leipzig', 'Leipzig Redoubt', 'The one gain held', 'british'),
    },
  });
}

// --- 2. the south on 1 July: from the Albert–Bapaume road to Foucaucourt; the blocks stand where night finds them ---
{
  const id = 'the-somme-the-south-on-1-july';
  writePlan(page(`022-${id}`, 'The Somme: the south on 1 July', '1 July 1916', '1916-07-01', ['firstDay', 'albert', 'greenhalgh', 'somme']), {
    bbox: [2.690, 49.860, 2.950, 50.035],
    emblem: {
      kind: 'battle-plan',
      water,
      units: [
        unit('british', [2.740, 50.000], 1800, 500, 0, 'xv-corps', 'XV Corps of the Fourth Army under Rawlinson: the 7th Division in Mametz'),
        unit('british', [2.708, 50.006], 1200, 500, 110, 'xv-corps', 'XV Corps of the Fourth Army under Rawlinson: the 21st Division north of Fricourt'),
        unit('british', [2.780, 50.012], 2800, 500, 0, 'xiii-corps', 'XIII Corps of the Fourth Army under Rawlinson: the 18th and 30th Divisions, in Montauban'),
        unit('french', [2.824, 49.980], 2400, 500, 90, 'xx-corps', 'XX Corps of the Sixth Army under Fayolle: the 11th and 39th Divisions, in Curlu'),
        unit('french', [2.831, 49.926], 2600, 500, 90, 'i-colonial-corps', 'I Colonial Corps of the Sixth Army under Fayolle: the 2nd and 3rd Colonial Divisions, in Frise and Dompierre'),
        unit('french', [2.818, 49.888], 2400, 500, 90, 'xxxv-corps', 'XXXV Corps of the Sixth Army under Fayolle: the 51st, 61st and 121st Divisions'),
        unit('german', [2.765, 50.026], 3600, 500, 190, 'montauban-line', 'XIV Reserve Corps under Stein, its line south of the road broken'),
        unit('german', [2.716, 49.999], 700, 500, 200, 'montauban-line', 'The garrison of Fricourt, cut off; it leaves the village in the night'),
        unit('german', [2.849, 49.976], 1600, 500, 270, 'curlu-garrison', 'Bavarian Reserve Infantry Regiment 6, driven out of Curlu'),
        unit('german', [2.872, 49.912], 4000, 500, 270, 'xvii-corps', 'XVII Corps: three divisions, the 121st in the first line'),
      ],
      arrows: [
        arrow('british', [[2.780, 49.993], [2.781, 50.000], [2.782, 50.007]], 160, 'xiii-corps-attack', 'XIII Corps takes Montauban and all its objectives'),
        arrow('british', [[2.736, 49.985], [2.738, 49.991], [2.739, 49.997]], 140, 'xv-corps-attack', 'The 7th Division takes Mametz'),
        arrow('french', [[2.800, 49.976], [2.808, 49.973], [2.818, 49.973]], 140, 'xx-corps-attack', 'XX Corps takes Bois Y and, after a second bombardment, Curlu'),
        arrow('french', [[2.808, 49.926], [2.830, 49.920], [2.849, 49.920]], 140, 'herbecourt-attack', 'I Colonial Corps takes Herbécourt at 5.30 p.m. and loses it to a counter-attack'),
        arrow('french', [[2.798, 49.890], [2.808, 49.889], [2.816, 49.888]], 140, 'xxxv-corps-attack', 'XXXV Corps attacks two hours after the north bank'),
        arrow('german', [[2.880, 49.920], [2.900, 49.926], [2.918, 49.930]], 140, 'xvii-corps-retreat', 'XVII Corps begins to fall back from the Flaucourt plateau towards Péronne', 'dashed'),
      ],
      clashes: [{ at: [2.846, 49.920], size: 450 }],
    },
    markers: {
      [`${id}-rawlinson`]: mark([2.760, 49.982], 'Rawlinson', 'The Fourth Army', 'british'),
      [`${id}-fayolle`]: mark([2.795, 49.945], 'Fayolle', 'The French Sixth Army', 'french'),
      [`${id}-stein`]: mark([2.728, 50.027], 'Stein', 'XIV Reserve Corps', 'german'),
      [`${id}-montauban`]: place('montauban', 'Montauban', 'Taken by XIII Corps', 'british'),
      [`${id}-fricourt`]: place('fricourt', 'Fricourt', 'Cut off, left in the night', 'german'),
      [`${id}-curlu`]: place('curlu', 'Curlu', 'Taken by XX Corps', 'french'),
      [`${id}-herbecourt`]: place('herbecourt', 'Herbécourt', 'Taken and lost', 'german'),
    },
  });
}

// --- 3. to the second line, 2 to 13 July: the British south of the road and the French on both banks; the blocks
// stand on the line of 13 July. VII, VIII and X Corps and XXXV Corps make no move in this phase and are not drawn ---
{
  const id = 'the-somme-to-the-second-line';
  writePlan(page(`023-${id}`, 'The Somme: to the second line', '2 – 13 July 1916', '1916-07-02', ['albert', 'firstDay', 'somme', 'greenhalgh']), {
    bbox: [2.660, 49.870, 2.950, 50.060],
    emblem: {
      kind: 'battle-plan',
      water,
      works: [
        { side: 'german', path: [[2.770, 50.035], [2.787, 50.032], [2.800, 50.031], [2.814, 50.028], [2.828, 50.026]], width: 60, style: 'trench', id: 'second-position', name: 'The German second position, from Ginchy by Longueval to Bazentin-le-Grand' },
      ],
      units: [
        unit('british', [2.680, 50.031], 1200, 560, 80, 'iii-corps', 'III Corps of the Fourth Army under Rawlinson, before Ovillers, still German'),
        unit('british', [2.703, 50.022], 1100, 560, 45, 'nineteenth-division', 'The 19th Division of the Fourth Army under Rawlinson, in La Boisselle'),
        unit('british', [2.727, 50.023], 1100, 560, 20, 'twenty-third-division', 'The 23rd Division of the Fourth Army under Rawlinson, in Contalmaison'),
        unit('british', [2.750, 50.023], 1200, 560, 0, 'welsh-division', 'The 38th (Welsh) Division of the Fourth Army under Rawlinson: Mametz Wood cleared by 12 July'),
        unit('british', [2.776, 50.020], 1600, 560, 0, 'xv-corps', 'XV Corps of the Fourth Army under Rawlinson: occupies Fricourt on 2 July'),
        unit('british', [2.800, 50.004], 1500, 560, 90, 'xiii-corps', 'XIII Corps of the Fourth Army under Rawlinson: the 30th Division in Bernafay Wood, fighting for Trônes Wood'),
        unit('french', [2.826, 49.978], 2600, 560, 90, 'xx-corps', 'XX Corps of the Sixth Army under Fayolle: Hem and Hardecourt taken, waiting for the British'),
        unit('french', [2.893, 49.918], 2600, 560, 120, 'i-colonial-corps', 'I Colonial Corps of the Sixth Army under Fayolle, with the 16th Colonial Division: across the Flaucourt plateau to Biaches and La Maisonnette'),
        unit('german', [2.888, 49.880], 2600, 560, 340, 'xvii-corps', 'XVII Corps: Biaches and La Maisonnette lost; holds Barleux'),
        unit('german', [2.795, 50.045], 4000, 500, 200, 'german-reinforcements', 'German reinforcements of the 2nd Army, Lossberg its chief of staff from 2 July: fourteen fresh divisions by 9 July'),
      ],
      arrows: [
        arrow('british', [[2.690, 50.010], [2.696, 50.016], [2.701, 50.020]], 120, 'la-boisselle-attack', 'The 19th Division takes La Boisselle on 3–4 July'),
        arrow('british', [[2.725, 50.012], [2.730, 50.019], [2.735, 50.024]], 120, 'contalmaison-attack', 'The 23rd Division takes Contalmaison on 10 July'),
        arrow('british', [[2.744, 50.006], [2.746, 50.013], [2.748, 50.019]], 120, 'mametz-wood-attack', 'The 38th (Welsh) Division attacks Mametz Wood from 10 July'),
        arrow('british', [[2.803, 50.010], [2.808, 50.008], [2.813, 50.006]], 120, 'trones-wood-attack', 'XIII Corps attacks Trônes Wood from 8 July and keeps only its south-eastern part'),
        arrow('french', [[2.818, 49.968], [2.828, 49.965], [2.836, 49.962]], 120, 'hem-attack', 'XX Corps takes Hem on 5 July and Hardecourt on 8 July'),
        arrow('french', [[2.870, 49.925], [2.890, 49.928], [2.908, 49.925]], 140, 'biaches-attack', 'The colonials take Biaches and La Maisonnette on 9 July'),
        arrow('french', [[2.880, 49.912], [2.883, 49.902], [2.884, 49.894]], 120, 'barleux-attack', 'Attacks on Barleux on 5 and 9 July fail'),
      ],
      clashes: [{ at: [2.814, 50.006], size: 400 }, { at: [2.693, 50.031], size: 400 }, { at: [2.884, 49.892], size: 400 }],
    },
    markers: {
      [`${id}-rawlinson`]: mark([2.770, 50.000], 'Rawlinson', 'The Fourth Army', 'british'),
      [`${id}-fayolle`]: mark([2.860, 49.935], 'Fayolle', 'The French Sixth Army', 'french'),
      [`${id}-lossberg`]: mark([2.838, 50.050], 'Lossberg', 'Chief of staff, 2nd Army', 'german'),
      [`${id}-mametz-wood`]: place('mametzWood', 'Mametz Wood', 'Cleared by 12 July', 'british'),
      [`${id}-trones-wood`]: place('tronesWood', 'Trônes Wood', 'Still fought over', 'british'),
      [`${id}-biaches`]: place('biaches', 'Biaches', 'Taken on 9 July', 'french'),
      [`${id}-barleux`]: place('barleux', 'Barleux', 'Still German', 'german'),
    },
  });
}

console.log('somme-opening-1916: three phase pages written');
