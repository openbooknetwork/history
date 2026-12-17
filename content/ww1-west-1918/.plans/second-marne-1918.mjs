// Writes the three phase pages of the Second Battle of the Marne, 15 July – 6 August 1918: page.yaml, markers.yaml.
// Change them here and run it again: `node content/ww1-west-1918/.plans/second-marne-1918.mjs` from the repo root.
//
// The plan is .plan/040-the-second-marne/battles/second-marne-1918.yaml. The field is the Marne salient, about 80 km
// across, so the pieces are armies and divisions and the plan is drawn in [lon, lat], as the front runs, and not in a
// local frame. The fronts follow the story's zones, which each phase page shows as map-design.yaml gives them:
// german-held-1918-07-17 (the bridgehead round Dormans), -07-19 (the west face back to Vauxbuin – Missy-aux-Bois –
// Chaudun – Vierzy, 040.40) and -08-06 (the Aisne and the Vesle, 040.45). The villages of 040.40 and
// Fère-en-Tardenois stand where OpenStreetMap (Nominatim) puts them. The Marne, the Aisne, the Vesle, the Ourcq and
// the Ardre come from battles/second-marne-1918-ground.geojson; the canals beside them are left out.
//
// The widths of every army and division are unknown (the plan's front is unknown for the whole battle) and chosen
// to read on the map: the bridgehead block is about 14 km wide, as 040.31 gives it; no text gives a width.
// Reconstructions, which no text speaks of: the British divisions drawn as one body behind the Sixth Army in the
// first phase; the Seventh Army's road back past Fère-en-Tardenois; the Ninth Army at Soissons on 27 July; the
// Sixth and Fifth Armies following to the Vesle. Each army's place along its face is the plan's ("opens"); its exact
// stretch of front is not in the sources and is drawn to fill the face.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/040-the-second-marne';
const GROUND = path.join(STORY, '.plan/040-the-second-marne/battles/second-marne-1918-ground.geojson');

// The same frame on every phase, the lead page's, so the camera holds still.
const bbox = [2.95, 48.85, 4.75, 49.55];
const FR = 'france', US = 'usa', GB = 'britain', IT = 'italy', DE = 'germany'; // the families of the card's forces

const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, ...(note ? { note } : {}) });

// --- the water, the same on every phase: the five rivers of the ground file, thinned to every tenth point, to keep the pages in budget ---
const ground = JSON.parse(fs.readFileSync(GROUND, 'utf8'));
const RIVERS = { 'La Marne': ['marne', 'The Marne'], "L'Aisne": ['aisne', 'The Aisne'], 'La Vesle': ['vesle-river', 'The Vesle'],
  "L'Ourcq": ['ourcq', 'The Ourcq'], "L'Ardre": ['ardre', 'The Ardre'] };
const thin = c => c.filter((_, i) => i % 10 === 0 || i === c.length - 1).map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]);
const water = ground.features
  .filter(f => RIVERS[f.properties.name] && f.properties.km >= 5 && f.geometry.type === 'LineString')
  .map(f => ({ path: thin(f.geometry.coordinates), width: f.properties.name === 'La Marne' || f.properties.name === "L'Aisne" ? 180 : 110,
    id: RIVERS[f.properties.name][0], name: RIVERS[f.properties.name][1] }));

// Places.
const at = {
  reims: [4.032, 49.258], dormans: [3.638, 49.074], soissons: [3.323, 49.381],
  missy: [3.2514, 49.3375], vierzy: [3.2852, 49.2915], fere: [3.5135, 49.2012], vesle: [3.70, 49.312],
};

// Page keys the generator owns besides the plan: title, date, when, the zone the map design gives the phase, the
// sources of the phase.
const SOURCES = {
  marne: 'Wikipedia, "Second Battle of the Marne" and "Battle of Soissons (1918)"',
  krause: 'Jonathan Krause, "Western Front", 1914-1918-online',
  grotelueschen: 'Mark E. Grotelueschen, "Warfare 1917-1918 (USA)", 1914-1918-online',
  tunstall: 'Graydon A. Tunstall, "The Military Collapse of the Central Powers", 1914-1918-online',
  greenhalgh: 'Elizabeth Greenhalgh, "Foch, Ferdinand", 1914-1918-online',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, zone, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1918/.plans/second-marne-1918.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, `zones: [${zone}]`, 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// The Seventh Army's bridgehead round Dormans, 15-19 July (040.31): about 14 km wide, facing south.
const seventhBridgehead = name => unit(DE, 'infantry', [3.65, 49.04], 14000, 4000, 180, 'seventh-army', name);

// --- 1. across the Marne, 15-17 July: the attack east of Reims breaks; west of it the Germans cross the river ---
writePlan(page('021-across-the-marne', 'Across the Marne', '15–17 July 1918', '1918-07-15', 'german-held-1918-07-17',
  ['marne', 'krause', 'grotelueschen']), {
  bbox,
  emblem: {
    water,
    units: [
      unit(DE, 'infantry', [3.27, 49.30], 16000, 3000, 270, 'ninth-army', 'German Ninth Army under Eben, with the VII, XXXIX Reserve and XIII Corps, on the west face of the salient south of the Aisne'),
      unit(FR, 'infantry', [3.15, 49.29], 18000, 3000, 90, 'tenth-army', 'French Tenth Army under Mangin, gathering for its counter-attack'),
      seventhBridgehead('German Seventh Army under Boehn, about 17 divisions with the Ninth Army: seven divisions over the Marne by 12 bridges, round Dormans'),
      unit(FR, 'infantry', [3.64, 48.985], 20000, 4000, 0, 'sixth-army', 'French Sixth Army under Degoutte, south of the Marne'),
      unit(US, 'infantry', [3.49, 49.052], 6000, 3000, 0, 'us-3rd-division', 'American 3rd Division, under French command, on the south bank of the Marne'),
      unit(GB, 'infantry', [3.72, 48.935], 7000, 3000, 0, 'british-divisions', 'British troops coming up behind the Sixth Army'),
      unit(DE, 'infantry', [4.24, 49.162], 16000, 3000, 180, 'first-army', 'German First Army under Mudra, east of Reims: about 23 divisions with the Third Army'),
      unit(DE, 'infantry', [4.56, 49.172], 18000, 3000, 180, 'third-army', 'German Third Army under Einem, east of Reims: about 23 divisions with the First Army'),
      unit(FR, 'infantry', [4.40, 49.115], 38000, 3000, 0, 'fourth-army', 'French Fourth Army under Gouraud, on its main line four to five km behind the front'),
    ],
    arrows: [
      arrow(DE, [[4.24, 49.215], [4.245, 49.19], [4.24, 49.15]], 2500, 'first-army-attack', 'The First Army crosses the empty forward zone to the French main line'),
      arrow(DE, [[4.56, 49.225], [4.555, 49.20], [4.56, 49.16]], 2500, 'third-army-attack', 'The Third Army crosses the forward zone and is stopped at the main line'),
      arrow(DE, [[3.66, 49.14], [3.655, 49.09], [3.65, 49.015]], 3000, 'seventh-army-crossing', 'The Seventh Army crosses the Marne on either side of Dormans'),
    ],
    clashes: [{ at: [4.24, 49.139], size: 3500 }, { at: [4.56, 49.144], size: 3500 }, { at: [3.65, 49.012], size: 3500 }, { at: [3.525, 49.07], size: 2500 }],
  },
  markers: {
    'across-the-marne-gouraud': mark([4.40, 49.075], 'Gouraud', 'French Fourth Army', FR),
    'across-the-marne-mudra-einem': mark([4.40, 49.25], 'Mudra, Einem', 'German First and Third Armies', DE),
    'across-the-marne-boehn': mark([3.80, 49.05], 'Boehn', 'German Seventh Army', DE),
    'across-the-marne-degoutte': mark([3.50, 48.93], 'Degoutte', 'French Sixth Army', FR),
    'across-the-marne-mangin': mark([3.05, 49.30], 'Mangin', 'French Tenth Army', FR),
  },
  show: ['reims', 'dormans'],
});

// --- 2. Mangin strikes, 18-19 July: the Tenth and Sixth Armies hit the west face; the bridgehead is given up ---
writePlan(page('022-mangin-strikes', 'Mangin Strikes towards Soissons', '18–19 July 1918', '1918-07-18', 'german-held-1918-07-19',
  ['marne', 'krause', 'grotelueschen']), {
  bbox,
  emblem: {
    water,
    units: [
      unit(FR, 'infantry', [3.25, 49.235], 7000, 3000, 90, 'tenth-army', 'French Tenth Army under Mangin'),
      unit(US, 'infantry', [3.2245, 49.35], 3000, 3000, 95, 'us-1st-division', 'American 1st Division, on the north of the French XX Corps'),
      unit(FR, 'infantry', [3.2345, 49.32], 3000, 3000, 95, 'moroccan-1st-division', 'Moroccan 1st Division, between the two American divisions'),
      unit(US, 'infantry', [3.2545, 49.29], 3000, 3000, 100, 'us-2nd-division', 'American 2nd Division, on the south of the French XX Corps'),
      unit(DE, 'infantry', [3.335, 49.315], 12000, 3000, 270, 'ninth-army', 'German Ninth Army under Eben: the VII, XXXIX Reserve and XIII Corps, overwhelmed'),
      unit(FR, 'infantry', [3.265, 49.14], 12000, 3000, 67, 'sixth-army', 'French Sixth Army under Degoutte, south of the Ourcq'),
      seventhBridgehead('German Seventh Army under Boehn, still south of the Marne, ordered back over the river'),
      unit(IT, 'infantry', [3.939, 49.181], 5000, 3000, 303, 'italian-corps', 'Italian corps, about 24,000 fighting men, with the Fifth Army'),
      unit(FR, 'infantry', [3.983, 49.238], 6000, 3000, 298, 'fifth-army', 'French Fifth Army under Berthelot, on the Reims side of the salient'),
      unit(GB, 'infantry', [3.915, 49.125], 4500, 3000, 305, 'british-divisions', 'British 51st (Highland) and 62nd (West Riding) Divisions, newly arrived'),
    ],
    arrows: [
      arrow(FR, [[3.17, 49.30], [3.25, 49.305], [3.31, 49.31]], 3000, 'xx-corps-attack', 'The Tenth Army attacks at 4:35 a.m. behind a rolling barrage, with no bombardment before it, and with tanks: about 350 in the whole counter-attack'),
      arrow(FR, [[3.20, 49.115], [3.26, 49.13], [3.305, 49.15]], 2500, 'sixth-army-attack', 'The Sixth Army attacks south of the Ourcq after half an hour of bombardment'),
      arrow(DE, [[3.65, 49.06], [3.645, 49.09], [3.64, 49.125]], 2500, 'seventh-army-back', 'The Seventh Army is ordered back north of the Marne', 'dashed'),
      arrow(GB, [[3.905, 49.135], [3.875, 49.16], [3.85, 49.185]], 2000, 'british-ardre', 'Berthelot sends the British and the Italians into the Ardre valley'),
    ],
    clashes: [{ at: [3.268, 49.33], size: 3500 }, { at: [3.30, 49.152], size: 3000 }, { at: [3.915, 49.19], size: 2500 }],
  },
  markers: {
    'missy-aux-bois': mark(at.missy, 'Missy-aux-Bois', 'German line, noon 18 July', DE, 'house'),
    'vierzy': mark(at.vierzy, 'Vierzy', 'German line, noon 18 July', DE, 'house'),
    'mangin-strikes-mangin': mark([3.10, 49.30], 'Mangin', 'French Tenth Army', FR),
    'mangin-strikes-eben': mark([3.42, 49.33], 'Eben', 'German Ninth Army', DE),
    'mangin-strikes-degoutte': mark([3.18, 49.10], 'Degoutte', 'French Sixth Army', FR),
    'mangin-strikes-berthelot': mark([4.06, 49.21], 'Berthelot', 'French Fifth Army', FR),
  },
  show: ['soissons'],
});

// --- 3. back to the Vesle, 20 July – 6 August: the Germans give up the salient; Soissons falls on 2 August ---
writePlan(page('023-back-to-the-vesle', 'Back to the Vesle', '20 July – 6 August 1918', '1918-07-20', 'german-held-1918-08-06',
  ['marne', 'krause', 'tunstall', 'greenhalgh']), {
  bbox,
  emblem: {
    water,
    units: [
      unit(DE, 'infantry', [3.33, 49.407], 12000, 3000, 180, 'ninth-army', 'German Ninth Army under Eben, with the VII, XXXIX Reserve and XIII Corps, on the Aisne by 6 August'),
      unit(DE, 'infantry', [3.75, 49.322], 24000, 3000, 8, 'seventh-army', 'German Seventh Army under Boehn, on the Vesle by 6 August'),
      unit(FR, 'infantry', [3.34, 49.358], 10000, 3000, 0, 'tenth-army', 'French Tenth Army under Mangin, in Soissons from 2 August'),
      unit(FR, 'infantry', [3.515, 49.31], 9000, 3000, 45, 'sixth-army', 'French Sixth Army under Degoutte, at the Vesle'),
      unit(FR, 'infantry', [3.88, 49.26], 12000, 3000, 8, 'fifth-army', 'French Fifth Army under Berthelot, at the Vesle west of Reims'),
    ],
    arrows: [
      arrow(DE, [[3.64, 49.07], [3.58, 49.14], [3.56, 49.21], [3.65, 49.295]], 3000, 'seventh-army-withdrawal', 'The Seventh Army goes back behind Fère-en-Tardenois and on to the Vesle', 'dashed'),
      arrow(DE, [[3.36, 49.27], [3.40, 49.33], [3.39, 49.39]], 2500, 'ninth-army-withdrawal', 'The Ninth Army goes back with rearguards, holding Soissons until 2 August', 'dashed'),
      arrow(FR, [[3.26, 49.31], [3.30, 49.335], [3.325, 49.37]], 2500, 'tenth-army-attack', 'The Tenth Army renews its attack on 1 August and takes Soissons on 2 August'),
      arrow(FR, [[3.33, 49.15], [3.42, 49.22], [3.50, 49.295]], 2500, 'sixth-army-follow', 'The Sixth Army follows the Germans north to the Vesle'),
      arrow(FR, [[3.87, 49.17], [3.85, 49.21], [3.87, 49.25]], 2500, 'fifth-army-follow', 'The Fifth Army follows the Germans west of Reims to the Vesle'),
    ],
    clashes: [{ at: [3.323, 49.384], size: 2500 }],
  },
  markers: {
    'fere-en-tardenois': mark(at.fere, 'Fère-en-Tardenois', 'German line behind it, 27 July', DE, 'house'),
    'vesle': mark(at.vesle, 'The Vesle', 'German line, 6 August', DE, 'map-pin'),
    'back-to-the-vesle-boehn': mark([3.75, 49.37], 'Boehn', 'German Seventh Army', DE),
    'back-to-the-vesle-eben': mark([3.25, 49.44], 'Eben', 'German Ninth Army', DE),
    'back-to-the-vesle-mangin': mark([3.22, 49.34], 'Mangin', 'French Tenth Army', FR),
  },
  show: ['soissons', 'reims'],
});

console.log('second-marne-1918: 3 phase pages, bbox', JSON.stringify(bbox), 'water', water.length);
