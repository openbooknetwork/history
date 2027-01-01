// Writes the page files, routes and markers of section 010, talks-and-ridges. Run from the repo root:
//   node content/korea-hills-and-talks-1951-1952/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is .plan/010-talks-and-ridges/{pages,map,text}.yaml. The numbers 040 to 060 are left for the phase
// pages of Bloody Ridge. Each line between two stations follows the relief (AWS Terrain Tiles, zoom 12): no source
// gives a road or a path.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/korea-hills-and-talks-1951-1952';
const SEC = `${STORY}/pages/010-talks-and-ridges`;
const HEAD = `# Written by ${STORY}/.plans/pages010.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// The sites, as the zone generator (zones.mjs, AT) has them, but for those with a comment.
const P = {
  kaesong: [126.55, 37.97], cheorwon: [127.205, 38.252], ganseong: [128.467, 38.378],
  hanMouth: [126.45, 37.835],            // water of the map, just off the northern bank, south of Kaesong
  punchbowl: [128.14, 38.285],           // the article's point of the Haean basin, on the valley floor
  northwestRim: [128.09, 38.3142],       // the highest peak of the northwest rim in the relief, 1,231 m
  soyang: [128.2029, 38.25],             // the valley floor in the relief, 305 m, behind the front of 18 August
  1031: [128.2649, 38.352],
  hook: [128.2418, 38.3348],             // the southwest arm of the ridge, a peak of 929 m, facing the attack from the south
  stem: [128.27, 38.3828],               // the crest of the long arm that runs north, a peak of 908 m, east of the card
  983: [128.0105, 38.2513], 940: [128.0228, 38.254], 773: [128.034, 38.254], 1179: [128.0767, 38.2693],
  755: [128.1684, 38.3098],              // the peak of 750 m on the ridge that runs south from Hill 702
  702: [128.178, 38.3205],               // the top of some 700 m at the north end of that ridge; zones.mjs has a slope of 560 m
  602: [128.1842, 38.338], 924: [128.1553, 38.3291], 1026: [128.1354, 38.3248],
};

const route = (name, color, coordinates) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color }, geometry: { type: 'LineString', coordinates } });

const pages = [
  { dir: '010-kaesong-talks-open', title: 'The Talks Open at Kaesong', date: '10 – 26 July 1951',
    when: '{ from: 1951-07-10, to: 1951-07-26 }', bbox: [126.0, 37.5, 128.7, 38.75],
    zones: ['communist-side-1951', 'un-side-1951-07-10'],
    markers: {
      'kaesong-july': { lnglat: P.kaesong, icon: 'handshake', color: 'communist-side', image: 'kaesong-conference-house-1951',
        label: 'Kaesong', note: 'The two delegations first meet here, 10 July 1951' },
      'han-mouth-july': { lnglat: P.hanMouth, icon: 'ship', label: 'The mouth of the Han',
        note: 'UN frigates shell the northern bank, end of July 1951' },
      'cheorwon-july': { lnglat: P.cheorwon, icon: 'house', color: 'un-side', label: 'Cheorwon' },
      'punchbowl-july': { lnglat: P.punchbowl, icon: 'mountain', label: 'The Punchbowl',
        note: 'The front runs along its southern rim, July 1951' },
      'ganseong-july': { lnglat: P.ganseong, icon: 'house', color: 'un-side', label: 'Ganseong',
        note: 'The front meets the east coast north of the town' },
    },
    sources: ['W. G. Hermes, Truce Tent and Fighting Front, US Army official history, ch. II',
      'J. Miller, O. J. Carroll and M. E. Tackley, Korea 1951–1953, US Army, ch. VI',
      'Park Dong-chan, the truce talks, Encyclopedia of Korean Culture, in Korean',
      'H. F. Wood, Strange Battleground, Canadian official history, ch. IX',
      'M. W. Cagle and F. A. Manson, The Sea War in Korea, ch. 9',
      'J. A. Field, History of United States Naval Operations: Korea, ch. 12',
      'Department of Veterans\' Affairs, Inland patrols on the Han River in 1951, Anzac Portal, Australian government'] },
  { dir: '020-j-ridge', title: 'The J Ridge', date: '18 – 29 August 1951',
    when: '{ from: 1951-08-18, to: 1951-08-29 }', bbox: [128.06, 38.2, 128.42, 38.47], battle: 'j-ridge-1951',
    zones: ['communist-side-1951', 'un-side-1951-08-18'],
    routes: [['eighth-division-1951-j-ridge', 'i-corps-1951-j-ridge-southeast']],
    routeFiles: {
      // reconstruction: up the valley behind the front of 18 August, then northeast onto the hook and along the crest
      // to Hill 1031. The direction, north against the hook, is Hermes's, and the goal the Korean encyclopedia's.
      'eighth-division-1951-j-ridge': route('The South Korean 8th Division attacks north against the hook of the J Ridge, August 1951', 'south-korea',
        [P.soyang, [128.1966, 38.27], [128.204, 38.295], [128.228, 38.316], [128.249, 38.334], P[1031]]),
      // reconstruction: from behind the front southeast of the ridge, across the valley at its foot, to the stem. Only
      // the direction is Hermes's.
      'i-corps-1951-j-ridge-southeast': route('The South Korean I Corps attacks the stem of the J Ridge from the southeast, August 1951', 'south-korea',
        [[128.33, 38.352], [128.303, 38.363], [128.284, 38.373], P.stem]),
    },
    markerIds: ['j-ridge-hook', 'j-ridge-stem', 'soyang-valley-august', 'punchbowl-august'],
    markers: {
      'j-ridge-hook': { lnglat: P.hook, icon: 'mountain', color: 'communist-side', label: 'The J Ridge, the hook',
        note: 'The hook falls to the South Koreans, 27 August 1951' },
      'j-ridge-stem': { lnglat: P.stem, icon: 'mountain', color: 'communist-side', label: 'The J Ridge, the stem',
        note: 'The stem is cleared, 29 August 1951' },
      'soyang-valley-august': { lnglat: P.soyang, icon: 'truck', color: 'un-side', label: 'The Soyang valley',
        note: 'The supply road that the ridge overlooks, August 1951' },
    },
    sources: ['W. G. Hermes, Truce Tent and Fighting Front, US Army official history, ch. V',
      'Park Dong-chan, the battle of Hills 924 and 1026, Encyclopedia of Korean Culture, in Korean',
      'Drive North: U.S. Marines at the Punchbowl, US Marine Corps'] },
  { dir: '030-bloody-ridge', title: 'Bloody Ridge', date: '18 August 1951', when: '1951-08-18',
    bbox: [127.95, 38.18, 128.2, 38.35], battle: 'bloody-ridge-1951',
    zones: ['communist-side-1951', 'un-side-1951-08-18'],
    markerIds: ['hill-983', 'hill-940', 'hill-773', 'hill-1179', 'punchbowl-august'],
    markers: {
      'hill-983': { lnglat: P[983], icon: 'mountain', color: 'communist-side', image: 'north-korean-bunker-1951', label: 'Hill 983' },
      'hill-940': { lnglat: P[940], icon: 'mountain', color: 'communist-side', label: 'Hill 940' },
      'hill-773': { lnglat: P[773], icon: 'mountain', color: 'communist-side', label: 'Hill 773' },
      'hill-1179': { lnglat: P[1179], icon: 'mountain', color: 'un-side', label: 'Hill 1179',
        note: 'Taken by the US 2nd Division, 30 July 1951' },
    },
    sources: ['B. R. Gibby, Fire and Maneuver: the 2nd Infantry Division at the Punchbowl, West Point',
      'W. G. Hermes, Truce Tent and Fighting Front, US Army official history, ch. V',
      'R. A. Gugeler, Combat Actions in Korea, US Army, ch. 16',
      'Park Jae-gwang, the battle of Bloody Ridge, Encyclopedia of Korean Culture, in Korean'] },
  { dir: '070-punchbowl-north-rim', title: 'The Rim of the Punchbowl', date: '31 August – 3 September 1951',
    when: '{ from: 1951-08-31, to: 1951-09-03 }', bbox: [128.04, 38.22, 128.28, 38.39], battle: 'punchbowl-1951',
    zones: ['communist-side-1951', 'un-side-1951-08-31'],
    routes: [['korean-marines-1951-yoke-ridge', 'seventh-marines-1951-hill-602']],
    routeFiles: {
      // north up the ridge from Hill 755, northwest to Hill 924, then west along the rim
      'korean-marines-1951-yoke-ridge': route('The South Korean marines attack Hills 924 and 1026, 31 August – 3 September 1951', 'south-korea',
        [P[755], [128.169, 38.315], [128.163, 38.321], P[924], [128.145, 38.3275], P[1026]]),
      // west out of the valley from behind the front, up the spur to Hill 702, then north down and up to Hill 602
      'seventh-marines-1951-hill-602': route('The US 7th Marines attack Hills 702 and 602, 31 August – 2 September 1951', 'usa',
        [[128.1995, 38.285], [128.198, 38.3], [128.19, 38.313], P[702], [128.177, 38.33], P[602]]),
    },
    markers: {
      'hill-702-punchbowl': { lnglat: P[702], icon: 'mountain', color: 'communist-side', label: 'Hill 702 (Punchbowl)',
        note: 'Taken by the US 7th Marines, 1 September 1951' },
      'hill-924': { lnglat: P[924], icon: 'mountain', color: 'communist-side', label: 'Hill 924',
        note: 'Taken, lost at midnight and retaken, 1–2 September 1951' },
      'hill-602': { lnglat: P[602], icon: 'mountain', color: 'communist-side', label: 'Hill 602',
        note: 'Taken by the US 7th Marines, 2 September 1951' },
      'hill-1026': { lnglat: P[1026], icon: 'mountain', color: 'communist-side', label: 'Hill 1026',
        note: 'Taken by the South Korean marines, 3 September 1951' },
      'punchbowl-31-august': { lnglat: P.punchbowl, icon: 'mountain', image: 'punchbowl-view-1951', label: 'The Punchbowl' },
      'punchbowl-northwest-rim-september': { lnglat: P.northwestRim, icon: 'flag', color: 'communist-side',
        label: 'The Punchbowl, northwest rim', note: 'Northwest rim: the goal of the South Korean 5th Division' },
    },
    sources: ['L. Montross, H. D. Kuokka and N. W. Hicks, U.S. Marine Operations in Korea, vol. 4, ch. IX',
      'Drive North: U.S. Marines at the Punchbowl, US Marine Corps',
      'Park Dong-chan, the battle of Hills 924 and 1026, Encyclopedia of Korean Culture, in Korean',
      'W. G. Hermes, Truce Tent and Fighting Front, US Army official history, ch. III and V',
      'Foreign Relations of the United States 1951, vol. 7, document 531',
      'Yang Yeong-jo, the battle of the Punchbowl, Encyclopedia of Korean Culture, in Korean',
      'Pat Meid and James M. Yingling, U.S. Marine Operations in Korea, vol. 5, the chronology',
      'Documents on the Cease-Fire and Armistice Negotiations in Korea, supplement to People\'s China, vol. 4, 1951'] },
];

// The marker two pages of different `when` show, so with a label and no note, kept in this section's block of shared/markers.yaml.
const shared = {
  'punchbowl-august': { lnglat: P.punchbowl, icon: 'mountain', label: 'The Punchbowl' },
};

// The zones a page gets by rule: those zone-patches.yaml adds, then the stage of each in its place. Both files are
// written by the task stage-zones, one entry a line in stages.yaml.
const readIf = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
const stages = readIf(`${STORY}/.plan/stages.yaml`).split('\n').flatMap(line => {
  const m = line.match(/^([\w-]+): (\{.*\})$/);
  return m ? [{ id: m[1], ...JSON.parse(m[2]) }] : [];
});
const patchesFile = `${STORY}/.plan/zone-patches.yaml`;
if (fs.existsSync(patchesFile)) throw new Error(`${patchesFile} is written now: read its zones here before running this`);
const zonesOf = (id, zones) => zones.map(z => stages.find(s => s.zone === z && s.pages.includes(id))?.id ?? z);

const write = (f, text) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
const list = a => `[${a.map(x => Array.isArray(x) ? list(x) : x).join(', ')}]`;

const markersText = markers => Object.entries(markers).map(([m, v]) => `${m}:\n` + Object.entries(v)
  .map(([k, x]) => `  ${k}: ${k === 'lnglat' ? list(x) : ['label', 'note'].includes(k) ? q(x) : x}\n`).join('')).join('');

// the other sections keep blocks of their own in this file: only the lines between these two are replaced
const sharedFile = `${STORY}/shared/markers.yaml`, OPEN = '# --- 010 talks-and-ridges ---\n', END = '# --- end 010 ---\n';
const old = readIf(sharedFile), from = old.indexOf(OPEN), to = old.indexOf(END);
const rest = from < 0 ? [old, ''] : [old.slice(0, from), old.slice(to + END.length)];
write(sharedFile, rest[0] + OPEN + markersText(shared) + END + rest[1]);

write(`${SEC}/group.yaml`, `${HEAD}title: "Talks and Ridges"\n`);
for (const p of pages) {
  const id = p.dir.slice(4), dir = `${SEC}/${p.dir}`;
  write(`${dir}/page.yaml`, HEAD + [`title: ${q(p.title)}`, `date: ${q(p.date)}`, `when: ${p.when}`, `bbox: ${list(p.bbox)}`,
    `zones: ${list(zonesOf(id, p.zones))}`, `routes: ${list(p.routes ?? [])}`,
    `markers: ${list(p.markerIds ?? Object.keys(p.markers))}`, ...(p.battle ? [`battle: ${p.battle}`] : []),
    'sources:', ...p.sources.map(s => `  - ${q(s)}`)].join('\n') + '\n');
  write(`${dir}/markers.yaml`, HEAD + markersText(p.markers));
  for (const [r, geo] of Object.entries(p.routeFiles ?? {}))
    write(`${dir}/routes/${r}.geojson`, JSON.stringify({ ...geo, properties: { id: r, ...geo.properties } }) + '\n');
}
