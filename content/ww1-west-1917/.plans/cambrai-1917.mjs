// Writes the three phase pages of the Battle of Cambrai, 20 November to 7 December 1917: page.yaml, markers.yaml.
// Change them here and run it again: `node content/ww1-west-1917/.plans/cambrai-1917.mjs` from the repo root.
//
// The plan is .plan/080-cambrai/battles/cambrai-1917.yaml. Every unit stands where the plan puts it, under the id it
// gives. Places, at the points of the plan's ground: Cambrai, Havrincourt, Banteux, Flesquières, Graincourt, Anneux,
// Bourlon and its wood, Fontaine-Notre-Dame, Cantaing, Moeuvres, Ribécourt, Marcoing, Masnières, Noyelles,
// La Vacquerie, Lateau Wood, Gonnelieu, Villers-Guislain, Gouzeaucourt and Fins.
//
// A unit's block stands where it is at the end of its phase; an arrow is its move during the phase.
//
// Reconstructions, which no text speaks of:
// - The plan's: the 183rd Division south of the front of attack, east of the canal below Banteux; the 107th's
//   place on the way from Cambrai and at Cantaing and Noyelles; the 51st moving into Flesquières; the 36th as the
//   British unit pushed out of Moeuvres, and the German reserves as the unit that retakes Fontaine.
// - The blocks of each division along the places the claims give it; the claims give places, not the ground each
//   held. Their widths are chosen to read on a phone, and no text gives one.
// - The front line of the Hindenburg Line before 20 November, drawn as a trench from Moeuvres along the Canal du
//   Nord, past Havrincourt and La Vacquerie to Banteux, on the first phase only.
// - The course of the Bapaume–Cambrai road and of the dry Canal du Nord, which the ground file lacks: the road
//   through Graincourt's north, Anneux and Fontaine, the canal through Havrincourt and Moeuvres (the plan's estimate).
// - On the last phase, where each German group and each British group stands on 7 December, and the 34th Division
//   thrown back from Gouzeaucourt.
//
// Water: the Saint-Quentin Canal along the Schelde (Escaut) of cambrai-1917-ground.geojson beside the plan
// (Natural Earth), which the canal follows here through Banteux, Masnières and Marcoing. The Canal du Nord was dry
// in 1917, so it is drawn as a work and not as water.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/080-cambrai';

// The frame only sizes the box: origin at Flesquières, u north, w east. Units and arrows take [lon, lat].
const f = frame([3.117, 50.124], 0);
const bbox = f.box([[-10600, -7000], [7400, 9400]], 0);

const BR = 'british', DE = 'german';
const unit = (side, type, at, width, depth, facing, id, name, extra = {}) => ({ side, type, at, width, depth: Math.max(depth, 450), facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: pts, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'user') => ({ lnglat, icon, color, label, note });

// --- the ground, the same on every phase ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/080-cambrai/battles/cambrai-1917-ground.geojson'), 'utf8'));
const water = ground.features
  .filter(g => g.properties.name === 'Schelde' && g.geometry.type === 'LineString')
  .map(g => ({ path: g.geometry.coordinates, width: 60, id: 'saint-quentin-canal', name: 'The Saint-Quentin Canal, the canalised Escaut, by Banteux, Masnières and Marcoing' }));
const works = [
  { side: 'neutral', path: [[3.052, 50.050], [3.068, 50.080], [3.080, 50.100], [3.083, 50.115], [3.078, 50.135], [3.071, 50.155], [3.068, 50.172], [3.066, 50.192]], width: 50, id: 'canal-du-nord', name: 'The Canal du Nord, unfinished and dry' },
  { side: 'neutral', path: [[3.025, 50.136], [3.060, 50.141], [3.100, 50.150], [3.130, 50.158], [3.159, 50.166], [3.200, 50.172], [3.232, 50.176]], width: 30, id: 'bapaume-cambrai-road', name: 'The Roman road from Bapaume to Cambrai' },
];

// The page keys the generator owns besides the plan: title, date, when, no zones (a close battle view shows
// none), and the sources of the phase, as the lead page names them.
const SOURCES = {
  fasse: 'Alexander Fasse, Im Zeichen des "Tankdrachen". Die Kriegführung an der Westfront 1916-1918 (dissertation, Humboldt-Universität zu Berlin).',
  wiki: 'Wikipedia, "Battle of Cambrai (1917)".',
  awm: 'Australian War Memorial, "Battle of Cambrai".',
  nam: 'National Army Museum, "1917: Year of stalemate".',
  locicero: 'Michael S. LoCicero, A Moonlight Massacre: The Night Operation on the Passchendaele Ridge, 2nd December 1917, PhD thesis, University of Birmingham (2011).',
  setzekorn: 'Eric B. Setzekorn, Joining the Great War, April 1917–April 1918, US Army Center of Military History (2017).',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-west-1917/.plans/cambrai-1917.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

const IV = 'IV Corps under Charles Woollcombe', III = 'III Corps under William Pulteney', CAUDRY = 'Group Caudry under Theodor von Watter';

// --- 1. the break-in, 20 November ---
{
  const id = 'cambrai-the-break-in';
  const tanks = 'The Tank Corps, more than 400 tanks, going forward with the leading infantry';
  writePlan(page(`020-${id}`, 'Cambrai: the break-in', '20 November 1917', '1917-11-20', ['fasse', 'wiki', 'awm', 'nam', 'locicero']), {
    bbox,
    emblem: {
      water,
      works: [...works,
        { side: DE, path: [[3.071, 50.150], [3.079, 50.125], [3.088, 50.103], [3.110, 50.093], [3.135, 50.085], [3.152, 50.074], [3.172, 50.064], [3.196, 50.058]], width: 40, style: 'trench', id: 'hindenburg-line', name: 'The front line of the Hindenburg Line, the German Siegfried position, before 20 November' },
      ],
      units: [
        unit(BR, 'infantry', [3.040, 50.128], 1000, 450, 60, '56th-division', `56th Division, ${IV}: the northern flank guard`),
        unit(BR, 'infantry', [3.080, 50.142], 1100, 450, 15, '36th-division', `36th Division, ${IV}: breaks through to the Bapaume–Cambrai road`),
        unit(BR, 'infantry', [3.111, 50.146], 1100, 450, 20, '62nd-division', `62nd Division, ${IV}: through Havrincourt and Graincourt to within reach of Bourlon Wood`),
        unit(BR, 'infantry', [3.105, 50.112], 1100, 450, 30, '51st-division', `51st Division, ${IV}: held at Flesquières, its first objective`),
        unit(BR, 'infantry', [3.163, 50.114], 1200, 450, 40, '6th-division', `6th Division, ${III}: takes Ribécourt and Marcoing`),
        unit(BR, 'infantry', [3.197, 50.106], 1100, 450, 45, '20th-division', `20th Division, ${III}: through La Vacquerie to the canal at Masnières`),
        unit(BR, 'infantry', [3.170, 50.078], 1100, 450, 80, '12th-division', `12th Division, ${III}: takes the German guns at Lateau Wood`),
        unit(BR, 'infantry', [3.118, 50.068], 1000, 450, 45, '29th-division', `29th Division, in reserve behind ${III}`),
        unit(BR, 'armour', [3.090, 50.124], 700, 300, 30, 'tank-corps', tanks),
        unit(BR, 'armour', [3.150, 50.098], 700, 300, 40, 'tank-corps', tanks),
        unit(BR, 'artillery', [3.083, 50.083], 2200, 300, 45, 'british-guns', 'British guns, about 1,000, opening fire by the map at the hour of attack'),
        unit(BR, 'cavalry', [3.181, 50.093], 1000, 400, 40, 'cavalry-corps', 'Cavalry Corps under Charles Kavanagh: comes up late and does not break through'),
        unit(DE, 'infantry', [3.090, 50.161], 1200, 400, 200, '20th-landwehr', `20th Landwehr Division, ${CAUDRY}: its remnants pushed back across the Bapaume–Cambrai road`),
        unit(DE, 'infantry', [3.123, 50.128], 1000, 400, 210, '54th-division', `54th Division, ${CAUDRY}: holds Flesquières, its field guns on the rise`),
        unit(DE, 'infantry', [3.213, 50.087], 1100, 400, 240, '9th-reserve', `9th Reserve Division, ${CAUDRY}: loses its guns at Lateau Wood and falls back toward the canal`),
        unit(DE, 'infantry', [3.224, 50.043], 1100, 400, 260, '183rd-division', `183rd Division, ${CAUDRY}: next to Group Quentin`),
        unit(DE, 'infantry', [3.176, 50.142], 1400, 400, 215, '107th-division', '107th Division, newly come from the Eastern Front to relieve the 20th Landwehr'),
      ],
      arrows: [
        arrow(BR, [[3.080, 50.098], [3.091, 50.118], [3.104, 50.139]], 400, 'iv-corps-advance', 'IV Corps breaks through Havrincourt and Graincourt toward Bourlon Wood'),
        arrow(BR, [[3.120, 50.086], [3.140, 50.103], [3.157, 50.111]], 300, '6th-division-advance', 'The 6th Division takes Ribécourt and Marcoing'),
        arrow(BR, [[3.130, 50.074], [3.150, 50.086], [3.189, 50.102]], 300, '20th-division-advance', 'The 20th Division forces its way through La Vacquerie to Masnières'),
        arrow(BR, [[3.148, 50.061], [3.161, 50.072]], 280, '12th-division-advance', 'The 12th Division advances to Lateau Wood'),
        arrow(BR, [[3.150, 50.081], [3.163, 50.108], [3.170, 50.127]], 220, 'cavalry-attack', 'The cavalry comes up late and is repulsed from Noyelles'),
        arrow(DE, [[3.098, 50.133], [3.093, 50.146], [3.090, 50.155]], 250, '20th-landwehr-retreat', 'The 20th Landwehr gives way north across the Bapaume–Cambrai road', 'dashed'),
        arrow(DE, [[3.226, 50.170], [3.203, 50.158], [3.185, 50.147]], 280, '107th-division-up', 'The 107th Division comes up from Cambrai'),
      ],
      clashes: [{ at: [3.114, 50.120], size: 260 }, { at: [3.206, 50.116], size: 220 }, { at: [3.171, 50.131], size: 220 }],
    },
    markers: {
      [`${id}-byng`]: mark([3.060, 50.090], 'Julian Byng', 'Third Army: the surprise attack', BR),
      [`${id}-woollcombe`]: mark([3.060, 50.112], 'Charles Woollcombe', 'IV Corps: four divisions', BR),
      [`${id}-pulteney`]: mark([3.140, 50.060], 'William Pulteney', 'III Corps: three divisions and one in reserve', BR),
      [`${id}-kavanagh`]: mark([3.196, 50.088], 'Charles Kavanagh', 'Cavalry Corps', BR),
      [`${id}-watter`]: mark([3.150, 50.142], 'Theodor von Watter', 'Group Caudry: four divisions', DE),
      [`${id}-flesquieres`]: mark([3.117, 50.124], 'Flesquières', 'Holds; tanks lost on the rise', DE, 'map-pin'),
      [`${id}-masnieres`]: mark([3.207, 50.115], 'Masnières', 'The bridge breaks under a tank', BR, 'waves'),
    },
  });
}

// --- 2. Bourlon Wood, 21 to 28 November ---
{
  const id = 'cambrai-bourlon-wood';
  const reserves = 'German reserves of the 2nd Army under Georg von der Marwitz: the 3rd and 5th Guard, 34th and 119th Divisions and much artillery';
  const arras = 'Group Arras under Otto von Moser: two divisions on Bourlon Ridge and two in reserve';
  writePlan(page(`030-${id}`, 'Cambrai: Bourlon Wood', '21–28 November 1917', '1917-11-21', ['fasse', 'wiki', 'awm', 'nam']), {
    bbox,
    emblem: {
      water,
      works,
      units: [
        unit(BR, 'infantry', [3.080, 50.150], 1000, 450, 10, '36th-division', `36th Division, ${IV}: pushed out of Moeuvres`),
        unit(BR, 'infantry', [3.111, 50.164], 1000, 450, 15, '62nd-division', `62nd Division, ${IV}: attacks Bourlon village and wood on 27 November`),
        unit(BR, 'infantry', [3.141, 50.167], 1100, 450, 0, '40th-division', '40th Division: into Bourlon Wood on 23 November, to the crest of the ridge'),
        unit(BR, 'infantry', [3.159, 50.157], 900, 450, 20, 'guards-division', 'Guards Division: one brigade attacks Fontaine on 27 November and is thrown back'),
        unit(BR, 'infantry', [3.118, 50.129], 1000, 450, 30, '51st-division', `51st Division, ${IV}: in Flesquières`),
        unit(BR, 'infantry', [3.174, 50.123], 1100, 450, 45, '6th-division', `6th Division, ${III}: holds at Marcoing`),
        unit(BR, 'infantry', [3.203, 50.108], 1100, 450, 45, '20th-division', `20th Division, ${III}: holds at Masnières`),
        unit(BR, 'infantry', [3.172, 50.078], 1100, 450, 80, '12th-division', `12th Division, ${III}: at Lateau Wood`),
        unit(BR, 'armour', [3.093, 50.100], 800, 300, 45, 'tank-corps', 'The Tank Corps, worn out: pulled out from 24 November, all ordered away on 27 November'),
        unit(DE, 'infantry', [3.174, 50.146], 1100, 400, 215, '107th-division', '107th Division, newly come from the Eastern Front'),
        unit(DE, 'infantry', [3.203, 50.163], 900, 400, 220, '54th-division', '54th Division: out of Flesquières, back to Cantaing and Cambrai'),
        unit(DE, 'infantry', [3.168, 50.173], 1000, 400, 200, 'german-reserves', reserves),
        unit(DE, 'infantry', [3.203, 50.134], 1000, 400, 225, 'german-reserves', reserves),
        unit(DE, 'infantry', [3.087, 50.179], 1500, 400, 180, 'group-arras', arras),
        unit(DE, 'infantry', [3.058, 50.170], 900, 400, 150, 'group-arras', arras),
        unit(DE, 'infantry', [3.121, 50.182], 1000, 400, 190, '3rd-guard', '3rd Guard Division: counter-attacks in the wood and takes Bourlon village back'),
      ],
      arrows: [
        arrow(DE, [[3.124, 50.131], [3.150, 50.145], [3.178, 50.155], [3.196, 50.160]], 220, '54th-division-retreat', 'The defenders of Flesquières fall back to Cantaing and Cambrai in the night', 'dashed'),
        arrow(DE, [[3.240, 50.181], [3.205, 50.179], [3.176, 50.175]], 280, 'german-reserves-up', 'German reserves come in from Cambrai and take Fontaine back'),
        arrow(BR, [[3.132, 50.148], [3.136, 50.156], [3.138, 50.165]], 300, '40th-division-attack', 'The 40th Division attacks into Bourlon Wood on 23 November'),
        arrow(DE, [[3.130, 50.190], [3.124, 50.184], [3.117, 50.176]], 240, '3rd-guard-counter-attack', 'The 3rd Guard Division counter-attacks in the wood and retakes Bourlon village'),
        arrow(BR, [[3.152, 50.148], [3.158, 50.158], [3.161, 50.167]], 220, 'guards-attack', 'The Guards Division attacks Fontaine on 27 November'),
        arrow(BR, [[3.105, 50.154], [3.109, 50.164], [3.112, 50.174]], 220, '62nd-division-attack', 'The 62nd Division attacks Bourlon village on 27 November'),
        arrow(BR, [[3.118, 50.142], [3.104, 50.120], [3.096, 50.106]], 220, 'tank-corps-withdrawal', 'The tanks are pulled out to refit', 'dashed'),
      ],
      clashes: [{ at: [3.114, 50.175], size: 240 }, { at: [3.162, 50.166], size: 220 }, { at: [3.068, 50.161], size: 200 }],
    },
    markers: {
      [`${id}-woollcombe`]: mark([3.094, 50.137], 'Charles Woollcombe', 'IV Corps turns on Bourlon Ridge', BR),
      [`${id}-marwitz`]: mark([3.232, 50.150], 'Georg von der Marwitz', 'German 2nd Army: reserves come in', DE),
      [`${id}-moser`]: mark([3.070, 50.188], 'Otto von Moser', 'Group Arras holds the ridge', DE),
      [`${id}-bourlon-wood`]: mark([3.128, 50.170], 'Bourlon Wood', 'Mostly British on 28 November', BR, 'trees'),
      [`${id}-fontaine`]: mark([3.159, 50.168], 'Fontaine-Notre-Dame', 'Retaken 22 November; stays German', DE, 'map-pin'),
      [`${id}-moeuvres`]: mark([3.068, 50.160], 'Moeuvres', 'Retaken 21 November', DE, 'map-pin'),
    },
  });
}

// --- 3. the German counter-attack, 30 November to 7 December ---
{
  const id = 'cambrai-the-counter-attack';
  writePlan(page(`040-${id}`, 'Cambrai: the German counter-attack', '30 November – 7 December 1917', '1917-11-30', ['fasse', 'wiki', 'awm', 'nam', 'locicero', 'setzekorn']), {
    bbox,
    emblem: {
      water,
      works,
      units: [
        unit(BR, 'infantry', [3.110, 50.123], 3000, 450, 30, 'british-north', 'British divisions of the northern part of the salient: hold at Bourlon, then fall back to the Hindenburg Line round Havrincourt, Ribécourt and Flesquières'),
        unit(BR, 'infantry', [3.124, 50.080], 2400, 450, 75, 'british-south', 'British divisions of the southern face: broken on 30 November, then out of La Vacquerie and back from the canal'),
        unit(BR, 'infantry', [3.110, 50.055], 1200, 450, 90, 'guards-division', 'Guards Division: retakes Gouzeaucourt on 30 November'),
        unit(BR, 'cavalry', [3.095, 50.041], 1000, 400, 70, 'cavalry-corps', 'Cavalry Corps under Charles Kavanagh: opens the counter-attack toward Gouzeaucourt'),
        unit(DE, 'infantry', [3.100, 50.163], 2500, 400, 200, 'group-arras', 'Group Arras under Otto von Moser: attacks west of Bourlon Wood and reaches the Bapaume–Cambrai road'),
        unit(DE, 'infantry', [3.170, 50.100], 3000, 400, 250, 'group-caudry', 'Group Caudry under Theodor von Watter: attacks the centre of the salient'),
        unit(DE, 'infantry', [3.174, 50.056], 2400, 400, 270, 'group-busigny', 'Group Busigny under Hugo von Kathen: strikes west at the southern face'),
        unit(DE, 'infantry', [3.137, 50.058], 1000, 400, 270, '34th-division', '34th Division, on the right of Group Busigny: drives on to Gouzeaucourt'),
        unit(DE, 'artillery', [3.208, 50.072], 2000, 300, 270, 'german-guns', 'German guns, about 1,200: a bombardment of about fifty minutes, with gas'),
      ],
      arrows: [
        arrow(DE, [[3.200, 50.068], [3.160, 50.066]], 300, 'german-bombardment', 'The German bombardment of 30 November', 'fire'),
        arrow(DE, [[3.192, 50.048], [3.165, 50.045], [3.140, 50.048]], 400, 'group-busigny-attack', 'Group Busigny strikes west toward Gouzeaucourt and Fins'),
        arrow(DE, [[3.165, 50.068], [3.145, 50.063], [3.122, 50.057]], 300, '34th-division-attack', 'The 34th Division drives into the British rear at Gouzeaucourt'),
        arrow(BR, [[3.082, 50.060], [3.095, 50.058], [3.108, 50.056]], 260, 'guards-counter-attack', 'The Guards, cavalry and tanks counter-attack and retake Gouzeaucourt'),
        arrow(DE, [[3.108, 50.186], [3.103, 50.176], [3.098, 50.165]], 300, 'group-arras-attack', 'Group Arras attacks west of Bourlon Wood from noon'),
        arrow(BR, [[3.135, 50.163], [3.126, 50.146], [3.117, 50.133]], 260, 'british-north-withdrawal', 'The British give up the northern part of the salient, 4 to 7 December', 'dashed'),
        arrow(BR, [[3.205, 50.112], [3.185, 50.112], [3.150, 50.092], [3.132, 50.084]], 240, 'british-south-withdrawal', 'The British leave La Vacquerie and the east bank of the canal, 3 December', 'dashed'),
      ],
      clashes: [{ at: [3.122, 50.057], size: 240 }, { at: [3.100, 50.152], size: 220 }],
    },
    markers: {
      [`${id}-byng`]: mark([3.072, 50.126], 'Julian Byng', 'Third Army holds the salient', BR),
      [`${id}-kathen`]: mark([3.205, 50.042], 'Hugo von Kathen', 'Group Busigny: the southern blow', DE),
      [`${id}-watter`]: mark([3.200, 50.122], 'Theodor von Watter', 'Group Caudry: the centre', DE),
      [`${id}-moser`]: mark([3.072, 50.178], 'Otto von Moser', 'Group Arras: held at Bourlon', DE),
      [`${id}-gouzeaucourt`]: mark([3.120, 50.055], 'Gouzeaucourt', 'Reached by the Germans, retaken', BR, 'map-pin'),
      [`${id}-la-vacquerie`]: mark([3.141, 50.082], 'La Vacquerie', 'Taken by the Germans, 3 December', DE, 'map-pin'),
    },
  });
}

console.log('cambrai-1917: bbox', JSON.stringify(bbox), 'canal pieces', water.length);
