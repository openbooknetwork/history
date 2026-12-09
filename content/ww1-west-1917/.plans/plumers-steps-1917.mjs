// Writes the four phase pages of Plumer's Steps, 20 September to 12 October 1917: page.yaml, markers.yaml. Change
// them here and run it again: `node content/ww1-west-1917/.plans/plumers-steps-1917.mjs` from the repo root.
//
// The plan is .plan/060-plumers-steps/battles/plumers-steps-1917.yaml. Every unit stands where the plan puts it,
// under the id it gives. Places, from the forms of names.yaml: Tower Hamlets on the spur south of the Menin Road
// over the Bassevillebeek, Veldhoek on the road, Polygon Wood with the Butte, the Anzac spur and Garter Point,
// Hills 35 and 37 on the Zonnebeke spur, Zonnebeke and Hill 40, the Broodseinde crossroads on the ridge, the
// Gravenstafel spur, Bellevue, the Keiberg, Passchendaele and Poelcappelle, and the counter-attack divisions' home
// villages Gheluwe, Moorslede and Oostnieuwkerke (060.9) east of the field.
//
// Reconstructions, which no text speaks of:
// - The British line before 20 September (the plan's opens: the line after 050.16 to 050.18), where the first
//   arrows start.
// - The blocks of each division along its objective: the claims name each division's objective, not the ground
//   each held. The widths of the blocks: the plan marks the front's width unknown; the blocks are chosen to read on
//   a phone, and no text gives a width.
// - The German blocks: where each division stands at the end of its phase, before or behind the British line
//   the sources give. The counter-attack divisions, broken by the barrage, stand where their arrows stop.
// - On the last phase the five divisions of 9 October that the attack of 12 October relieved (the 2nd Australian,
//   the 66th, the 49th, the 48th and the 11th) stand behind the line, and the 220th's counter-attack of 12 October.
// - The Ravebeek of 1917: no stream of today is named so. The Stroombeek of the ground file runs in the valley
//   below the Bellevue spur and is named as the Ravebeek's valley.
//
// Water: the streams of plumers-steps-1917-ground.geojson beside the plan (OpenStreetMap), joined by name.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/060-plumers-steps';

// The frame only sizes the box: origin at Zonnebeke, u north, w east. Units and arrows take [lon, lat].
const f = frame([2.988, 50.872], 0);
const bbox = f.box([[-5400, -5600], [8400, 5300]], 0);

const BR = 'british', FR = 'french', DE = 'german';
const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the ground, the same on every phase: the streams of the ground file ---
const STREAMS = {
  Bassevillebeek: 'The Bassevillebeek, in its valley below Tower Hamlets',
  Bassenvillebeek: 'The Bassevillebeek, in its valley below Tower Hamlets',
  Reutelbeek: 'The Reutelbeek, on the plateau',
  Hanebeek: 'The Hanebeek, below the Zonnebeke spur',
  Zonnebeek: 'The Zonnebeek, west of Zonnebeke',
  Steenbeek: 'The Steenbeek',
  Lekkerboterbeek: 'The Lekkerboterbeek, at Poelcappelle',
  Stroombeek: 'The Stroombeek, in the valley below the Bellevue spur: the Ravebeek of 1917 runs here or close by',
  Passendalebeek: 'The Passendalebeek, in the valley east of Passchendaele',
};
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/060-plumers-steps/battles/plumers-steps-1917-ground.geojson'), 'utf8'));
const water = ground.features
  .filter(g => STREAMS[g.properties.name] && g.geometry.type === 'LineString' && g.geometry.coordinates.length > 1)
  .map(g => {
    const name = g.properties.name === 'Bassenvillebeek' ? 'Bassevillebeek' : g.properties.name;
    return { path: g.geometry.coordinates, width: 60, id: name.toLowerCase(), name: STREAMS[name] };
  });

// The page keys the generator owns besides the plan: title, date, when, no zones (a close battle view shows
// none), and the sources of the phase.
const BEAN = 'C. E. W. Bean, The Official History of Australia in the War of 1914–1918, vol. IV: The A.I.F. in France, 1917 (1933)';
const SOURCES = {
  bean18: `${BEAN}, chapter XVIII`,
  bean19: `${BEAN}, chapter XIX`,
  bean20: `${BEAN}, chapter XX`,
  bean21: `${BEAN}, chapters XXI and XXII`,
  menin: 'Wikipedia: Battle of the Menin Road Ridge',
  polygon: 'Wikipedia: Battle of Polygon Wood',
  brood: 'Wikipedia: Battle of Broodseinde',
  poel: 'Wikipedia: Battle of Poelcappelle',
  first: 'Wikipedia: First Battle of Passchendaele',
  pass: 'Wikipedia: Battle of Passchendaele',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1917/.plans/plumers-steps-1917.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the Menin Road, 20 September ---
{
  const id = 'plumers-steps-menin-road';
  const garrison = 'The German front garrison of Sixt von Armin’s 4th Army, driven from its outpost line and the Wilhelm line';
  writePlan(page(`020-${id}`, "Plumer's Steps: the Menin Road", '20 September 1917', '1917-09-20', ['bean18', 'menin', 'pass']), {
    bbox,
    emblem: {
      water,
      units: [
        unit(BR, 'infantry', [2.953, 50.828], 1100, 350, 115, '39th-division', '39th Division, X Corps (Second Army): holds the defensive flank south of the Menin Road'),
        unit(BR, 'infantry', [2.961, 50.8385], 800, 350, 100, '41st-division', '41st Division, X Corps: across the Bassevillebeek, short of part of Tower Hamlets spur'),
        unit(BR, 'infantry', [2.966, 50.8475], 800, 350, 95, '23rd-division', '23rd Division, X Corps: through the pillboxes of Veldhoek along the Menin Road'),
        unit(BR, 'infantry', [2.975, 50.8565], 900, 350, 90, '1st-australian-division', '1st Australian Division, I Anzac Corps under William Birdwood: up to the west edge of Polygon Wood'),
        unit(BR, 'infantry', [2.973, 50.8665], 800, 350, 85, '2nd-australian-division', '2nd Australian Division, I Anzac Corps under William Birdwood: the Anzac spur to Garter Point'),
        unit(BR, 'infantry', [2.961, 50.8765], 800, 350, 75, '9th-division', '9th Division, V Corps (Fifth Army): Hills 35 and 37 on the Zonnebeke spur'),
        unit(BR, 'infantry', [2.954, 50.8855], 800, 350, 65, '55th-division', '55th Division, V Corps: up the Zonnebeke spur beside the 9th'),
        unit(BR, 'infantry', [2.946, 50.8945], 800, 350, 60, '58th-division', '58th Division, XVIII Corps (Fifth Army): onto the Gravenstafel spur'),
        unit(BR, 'infantry', [2.937, 50.904], 800, 350, 55, '51st-division', '51st Division, XVIII Corps: onto the Poelcappelle spur, in sight of Poelcappelle'),
        unit(DE, 'infantry', [2.979, 50.839], 1500, 350, 280, 'german-front-garrison', garrison),
        unit(DE, 'infantry', [2.993, 50.860], 1500, 350, 270, 'german-front-garrison', garrison),
        unit(DE, 'infantry', [2.976, 50.881], 1500, 350, 250, 'german-front-garrison', garrison),
        unit(DE, 'infantry', [2.953, 50.9125], 1200, 350, 235, 'german-front-garrison', garrison),
        unit(DE, 'infantry', [3.010, 50.838], 1000, 350, 285, '16th-bavarian-division', '16th Bavarian Division, counter-attack division from Gheluwe: broken by the barrage'),
        unit(DE, 'infantry', [3.012, 50.873], 1000, 350, 265, '236th-division', '236th Division, counter-attack division from Moorslede: broken by the barrage'),
        unit(DE, 'infantry', [2.993, 50.902], 1000, 350, 235, '234th-division', '234th Division, counter-attack division from Oostnieuwkerke: broken by the barrage'),
      ],
      arrows: [
        arrow(BR, [[2.940, 50.843], [2.950, 50.846], [2.960, 50.847]], 300, 'x-corps-advance', 'X Corps attacks astride the Menin Road and across the Bassevillebeek'),
        arrow(BR, [[2.952, 50.857], [2.961, 50.860], [2.969, 50.861]], 350, 'i-anzac-advance', 'I Anzac Corps takes the main ridge and the Anzac spur'),
        arrow(BR, [[2.933, 50.884], [2.941, 50.886], [2.948, 50.885]], 300, 'fifth-army-advance', 'The Fifth Army’s V and XVIII Corps advance up the spurs on the left'),
        arrow(DE, [[3.055, 50.826], [3.035, 50.832], [3.017, 50.837]], 250, '16th-bavarian-counter-attack', 'The 16th Bavarian Division comes forward from Gheluwe'),
        arrow(DE, [[3.058, 50.885], [3.040, 50.878], [3.020, 50.874]], 250, '236th-counter-attack', 'The 236th Division comes forward from Moorslede'),
        arrow(DE, [[3.050, 50.940], [3.025, 50.922], [3.000, 50.906]], 250, '234th-counter-attack', 'The 234th Division comes forward from Oostnieuwkerke'),
      ],
      clashes: [{ at: [2.969, 50.836], size: 280 }],
    },
    markers: {
      [`${id}-plumer`]: mark([2.938, 50.835], 'Herbert Plumer', 'Second Army: the main attack', BR),
      [`${id}-birdwood`]: mark([2.953, 50.866], 'William Birdwood', 'I Anzac Corps: two Australian divisions', BR),
      [`${id}-gough`]: mark([2.927, 50.893], 'Hubert Gough', 'Fifth Army, on the left', BR),
      [`${id}-sixt-von-armin`]: mark([3.035, 50.852], 'Friedrich Sixt von Armin', 'German 4th Army', DE),
      [`${id}-tower-hamlets`]: mark([2.970, 50.8315], 'Tower Hamlets', 'Part of the spur stays German', DE, 'mountain'),
      [`${id}-polygon-wood`]: mark([2.984, 50.854], 'Polygon Wood', 'Its west edge is reached', DE, 'trees'),
    },
  });
}

// --- 2. Polygon Wood, 26 September ---
{
  const id = 'plumers-steps-polygon-wood';
  writePlan(page(`030-${id}`, "Plumer's Steps: Polygon Wood", '26 September 1917', '1917-09-26', ['bean19', 'polygon', 'pass']), {
    bbox,
    emblem: {
      water,
      units: [
        unit(BR, 'infantry', [2.970, 50.8345], 800, 350, 100, '39th-division', '39th Division, X Corps (Second Army): through Tower Hamlets to its final objective'),
        unit(BR, 'infantry', [2.977, 50.8445], 800, 350, 95, '33rd-division', '33rd Division, X Corps: retakes the ground lost on 25 September'),
        unit(BR, 'infantry', [2.998, 50.857], 1000, 350, 95, '5th-australian-division', '5th Australian Division, I Anzac Corps under William Birdwood: Polygon Wood, the Butte and part of the Flandern I line'),
        unit(BR, 'infantry', [2.985, 50.8675], 800, 350, 85, '4th-australian-division', '4th Australian Division, I Anzac Corps under William Birdwood: the Tokio spur to the edge of Zonnebeke'),
        unit(BR, 'infantry', [2.998, 50.8765], 800, 350, 75, '3rd-division', '3rd Division, V Corps (Fifth Army): into Zonnebeke, then on the western slope of Hill 40'),
        unit(BR, 'infantry', [2.967, 50.887], 800, 350, 65, '59th-division', '59th Division, V Corps: attacks on the left of the 3rd'),
        unit(DE, 'infantry', [3.012, 50.8525], 1000, 350, 275, '50th-reserve-division', '50th Reserve Division: gives up Polygon Wood'),
        unit(DE, 'infantry', [3.002, 50.868], 900, 350, 265, '3rd-reserve-division', '3rd Reserve Division: falls back north of the wood'),
        unit(DE, 'infantry', [2.999, 50.840], 900, 350, 285, '17th-division', '17th Division, counter-attack division: broken by the guns south of Polygon Wood'),
        unit(DE, 'infantry', [3.003, 50.887], 900, 350, 245, '236th-division', '236th Division, counter-attack division: broken by the guns south of the Ypres–Roulers railway'),
        unit(DE, 'infantry', [3.022, 50.866], 900, 350, 265, '4th-bavarian-division', '4th Bavarian Division, counter-attack division: broken by the guns on the Broodseinde ridge'),
      ],
      arrows: [
        arrow(BR, [[2.962, 50.839], [2.968, 50.843], [2.973, 50.845]], 250, 'x-corps-advance', 'X Corps passes Tower Hamlets and retakes the ground lost on 25 September'),
        arrow(BR, [[2.977, 50.858], [2.986, 50.859], [2.994, 50.858]], 350, 'i-anzac-advance', 'I Anzac Corps takes Polygon Wood and the Tokio spur'),
        arrow(BR, [[2.963, 50.878], [2.977, 50.8795], [2.992, 50.878]], 250, 'v-corps-advance', 'V Corps attacks towards Zonnebeke and Hill 40'),
        arrow(DE, [[3.040, 50.835], [3.020, 50.838], [3.005, 50.840]], 230, '17th-counter-attack', 'The 17th Division counter-attacks south of Polygon Wood in the afternoon'),
        arrow(DE, [[3.043, 50.898], [3.024, 50.893], [3.010, 50.889]], 230, '236th-counter-attack', 'The 236th Division counter-attacks south of the railway'),
        arrow(DE, [[3.050, 50.862], [3.037, 50.864], [3.028, 50.866]], 230, '4th-bavarian-counter-attack', 'The 4th Bavarian Division counter-attacks across the Broodseinde ridge'),
      ],
    },
    markers: {
      [`${id}-plumer`]: mark([2.947, 50.834], 'Herbert Plumer', 'Second Army: the main attack', BR),
      [`${id}-birdwood`]: mark([2.972, 50.861], 'William Birdwood', 'I Anzac Corps: two fresh divisions', BR),
      [`${id}-gough`]: mark([2.947, 50.884], 'Hubert Gough', 'Fifth Army, on the left', BR),
      [`${id}-sixt-von-armin`]: mark([3.040, 50.850], 'Friedrich Sixt von Armin', 'German 4th Army', DE),
      [`${id}-polygon-wood`]: mark([2.987, 50.852], 'Polygon Wood', 'Taken with the Butte', BR, 'trees'),
      [`${id}-zonnebeke`]: mark([2.983, 50.8725], 'Zonnebeke', 'Entered by the 3rd', DE, 'map-pin'),
    },
  });
}

// --- 3. Broodseinde, 4 October ---
{
  const id = 'plumers-steps-broodseinde';
  writePlan(page(`040-${id}`, "Plumer's Steps: Broodseinde", '4 October 1917', '1917-10-04', ['bean20', 'brood', 'pass']), {
    bbox,
    emblem: {
      water,
      units: [
        unit(BR, 'infantry', [2.996, 50.843], 800, 350, 95, '5th-division', '5th Division, X Corps (Second Army): on the right flank'),
        unit(BR, 'infantry', [3.016, 50.8585], 900, 350, 90, '1st-australian-division', '1st Australian Division, I Anzac Corps under William Birdwood: takes the Broodseinde ridge'),
        unit(BR, 'infantry', [3.020, 50.869], 800, 350, 85, '2nd-australian-division', '2nd Australian Division, I Anzac Corps under William Birdwood: takes the ridge at Broodseinde'),
        unit(BR, 'infantry', [3.008, 50.880], 800, 350, 65, '3rd-australian-division', '3rd Australian Division, II Anzac Corps (Second Army): up the Gravenstafel spur'),
        unit(BR, 'infantry', [2.994, 50.889], 800, 350, 55, 'new-zealand-division', 'New Zealand Division, II Anzac Corps: the junction of the ridge and the Gravenstafel spur'),
        unit(BR, 'infantry', [2.969, 50.903], 800, 350, 50, '48th-division', '48th Division, XVIII Corps (Fifth Army): attacks towards Poelcappelle'),
        unit(BR, 'infantry', [2.955, 50.9125], 800, 350, 45, '11th-division', '11th Division, XVIII Corps: enters Poelcappelle'),
        unit(DE, 'infantry', [3.033, 50.8635], 1000, 350, 270, '45th-reserve-division', '45th Reserve Division, massed on the ridge for its own attack: caught by the barrage and overrun'),
        unit(DE, 'infantry', [3.026, 50.882], 900, 350, 245, '4th-guard-division', '4th Guard Division, massed on the ridge for its own attack: caught by the barrage and overrun'),
      ],
      arrows: [
        arrow(BR, [[2.987, 50.845], [2.990, 50.844], [2.993, 50.844]], 200, 'x-corps-advance', 'X Corps advances on the right flank'),
        arrow(BR, [[2.999, 50.861], [3.006, 50.864], [3.013, 50.865]], 350, 'i-anzac-advance', 'I Anzac Corps takes the Broodseinde ridge'),
        arrow(BR, [[2.982, 50.878], [2.991, 50.882], [2.999, 50.884]], 350, 'ii-anzac-advance', 'II Anzac Corps takes the junction of the ridge and the Gravenstafel spur'),
        arrow(BR, [[2.945, 50.899], [2.950, 50.905], [2.952, 50.910]], 250, 'xviii-corps-advance', 'XVIII Corps attacks towards Poelcappelle'),
      ],
      clashes: [{ at: [3.027, 50.866], size: 260 }, { at: [3.019, 50.879], size: 260 }],
    },
    markers: {
      [`${id}-plumer`]: mark([2.975, 50.848], 'Herbert Plumer', 'Second Army: the main attack', BR),
      [`${id}-birdwood`]: mark([2.999, 50.869], 'William Birdwood', 'I Anzac Corps on the ridge', BR),
      [`${id}-gough`]: mark([2.940, 50.898], 'Hubert Gough', 'Fifth Army, on the left', BR),
      [`${id}-sixt-von-armin`]: mark([3.048, 50.855], 'Friedrich Sixt von Armin', 'German 4th Army', DE),
      [`${id}-broodseinde`]: mark([3.0125, 50.8705], 'Broodseinde', 'The ridge taken', BR, 'map-pin'),
      [`${id}-poelcappelle`]: mark([2.9645, 50.9165], 'Poelcappelle', 'Entered by the 11th Division', DE, 'map-pin'),
    },
  });
}

// --- 4. Poelcappelle and Passchendaele, 9 and 12 October ---
{
  const id = 'plumers-steps-the-mud';
  const relieved = 'relieved for the attack of 12 October';
  writePlan(page(`050-${id}`, "Plumer's Steps: Poelcappelle and Passchendaele", '9 – 12 October 1917', '1917-10-09', ['bean21', 'poel', 'first', 'pass']), {
    bbox,
    emblem: {
      water,
      units: [
        // The front of 12 October.
        unit(BR, 'infantry', [3.025, 50.875], 700, 350, 75, '4th-australian-division', '4th Australian Division, I Anzac Corps under William Birdwood: 12 October, small groups across the Keiberg spur, driven back'),
        unit(BR, 'infantry', [3.012, 50.8865], 800, 350, 30, '3rd-australian-division', '3rd Australian Division, II Anzac Corps: 12 October, attacks Passchendaele and is driven back almost to its start'),
        unit(BR, 'infantry', [2.992, 50.8905], 800, 350, 60, 'new-zealand-division', 'New Zealand Division, II Anzac Corps: 12 October, stopped on the Bellevue spur by the mud, the wire and the pillboxes'),
        unit(BR, 'infantry', [2.973, 50.9035], 700, 350, 50, '9th-division', '9th Division, XVIII Corps (Fifth Army): 12 October, guards the northern flank'),
        unit(BR, 'infantry', [2.960, 50.9115], 700, 350, 45, '18th-division', '18th Division, XVIII Corps: 12 October, guards the northern flank beside the 9th'),
        unit(BR, 'infantry', [2.937, 50.925], 1400, 350, 35, 'xiv-corps', 'XIV Corps of Hubert Gough’s Fifth Army: 9 October, gains ground towards Houthulst Forest'),
        unit(FR, 'infantry', [2.916, 50.935], 1400, 350, 35, 'french-first-army', 'French First Army: 9 October, gains ground towards Houthulst Forest'),
        // The divisions of 9 October, behind the line.
        unit(BR, 'infantry', [3.006, 50.869], 600, 350, 75, '2nd-australian-division', `2nd Australian Division, I Anzac Corps under William Birdwood: 9 October, makes the flank south of the railway; ${relieved}`),
        unit(BR, 'infantry', [2.997, 50.879], 600, 350, 30, '66th-division', `66th Division, II Anzac Corps: 9 October, far up the ridge towards Passchendaele, then back to the first objective; ${relieved}`),
        unit(BR, 'infantry', [2.978, 50.8865], 600, 350, 60, '49th-division', `49th Division, II Anzac Corps: 9 October, stopped by the wire and the pillboxes of Bellevue; ${relieved}`),
        unit(BR, 'infantry', [2.958, 50.900], 600, 350, 50, '48th-division', `48th Division, XVIII Corps: 9 October, stopped near Poelcappelle, back to its jumping-off trenches; ${relieved}`),
        unit(BR, 'infantry', [2.945, 50.9085], 600, 350, 45, '11th-division', `11th Division, XVIII Corps: 9 October, stopped at the Brewery near Poelcappelle, back to its jumping-off trenches; ${relieved}`),
        // The German front, the same divisions on both days.
        unit(DE, 'infantry', [3.038, 50.880], 800, 350, 255, '233rd-division', '233rd Division: holds before I Anzac and the Keiberg'),
        unit(DE, 'infantry', [3.031, 50.8995], 800, 350, 215, '195th-division', '195th Division: holds at Passchendaele'),
        unit(DE, 'infantry', [3.006, 50.900], 800, 350, 220, '16th-division', '16th Division: holds before II Anzac at Bellevue on 9 October'),
        unit(DE, 'infantry', [2.982, 50.9175], 800, 350, 225, 'german-18th-division', 'German 18th Division: 12 October, holds most of its ground opposite Poelcappelle'),
        unit(DE, 'infantry', [3.050, 50.891], 700, 350, 245, '220th-division', '220th Division, counter-attack division: 12 October, its battalions retake the ground the Australians entered'),
        unit(DE, 'infantry', [3.018, 50.913], 700, 350, 220, '20th-division', '20th Division, in support behind the line'),
        unit(DE, 'infantry', [3.049, 50.909], 700, 350, 230, '45th-reserve-division', '45th Reserve Division, in support behind the line'),
      ],
      arrows: [
        arrow(BR, [[2.999, 50.884], [3.008, 50.893], [3.016, 50.899]], 220, '66th-advance', '9 October: the 66th Division’s right brigade gets far up the ridge towards Passchendaele, then falls back'),
        arrow(BR, [[3.030, 50.877], [3.036, 50.883]], 200, '4th-australian-keiberg', '12 October: the 4th Australian Division’s small groups cross the Keiberg spur'),
        arrow(BR, [[2.928, 50.928], [2.926, 50.936], [2.927, 50.944]], 300, 'northern-flank-advance', '9 October: XIV Corps and the French gain ground towards Houthulst Forest'),
        arrow(DE, [[3.046, 50.893], [3.034, 50.891], [3.022, 50.889]], 220, '220th-counter-attack', '12 October: battalions of the 220th Division retake the ground the Australians entered'),
      ],
      clashes: [{ at: [2.999, 50.894], size: 240 }, { at: [3.018, 50.892], size: 240 }, { at: [2.966, 50.9145], size: 220 }],
    },
    markers: {
      [`${id}-plumer`]: mark([2.983, 50.874], 'Herbert Plumer', 'Second Army: the main attack', BR),
      [`${id}-birdwood`]: mark([3.017, 50.864], 'William Birdwood', 'I Anzac Corps on the right', BR),
      [`${id}-gough`]: mark([2.947, 50.917], 'Hubert Gough', 'Fifth Army, on the left', BR),
      [`${id}-sixt-von-armin`]: mark([3.050, 50.868], 'Friedrich Sixt von Armin', 'German 4th Army holds the ridge', DE),
      [`${id}-bellevue`]: mark([2.997, 50.8975], 'Bellevue', 'Wire and pillboxes on the spur', DE, 'mountain'),
      [`${id}-passchendaele`]: mark([3.021, 50.900], 'Passchendaele', 'Stays German', DE, 'map-pin'),
      [`${id}-houthulst-forest`]: mark([2.938, 50.943], 'Houthulst Forest', 'The northern flank gains ground', DE, 'trees'),
    },
  });
}

console.log('plumers-steps-1917: bbox', JSON.stringify(bbox), 'streams', water.length);
