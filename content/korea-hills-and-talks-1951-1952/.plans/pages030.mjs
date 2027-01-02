// Writes the page files, routes and markers of section 030, line-and-prisoners. Run from the repo root:
//   node content/korea-hills-and-talks-1951-1952/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by hand.
// The plan is .plan/030-line-and-prisoners/{pages,map,battles,text}.yaml: titles, days, frames, zones, ranks and
// sources are read from it. The places, icons, words and routes stand here.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const yaml = createRequire(import.meta.url)('js-yaml');

const STORY = 'content/korea-hills-and-talks-1951-1952';
const PLAN = `${STORY}/.plan/030-line-and-prisoners`, SEC = `${STORY}/pages/030-line-and-prisoners`;
const HEAD = `# Written by ${STORY}/.plans/pages030.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null) ?? {};

// Panmunjom and the Punchbowl stand where their articles have them, and Maryang-san where the article on its first
// battle has it. The other hills are the peaks zones.mjs found in the relief and tests the front by. The Imjin is a
// point on its valley floor in the relief (AWS Terrain Tiles, zoom 13). The towns stand where zones.mjs and the two
// Korean stories before this one (korea-invasion-1950, korea-pusan-perimeter) have them.
const P = {
  panmunjom: [126.665, 37.96], kaesong: [126.553, 37.972], punchbowl: [128.14, 38.285],
  heartbreak: [128.0153, 38.2998],                          // Hill 931, the middle and highest peak of the ridge
  317: [126.9208, 38.135], 217: [126.9015, 38.1293], 355: [126.9142, 38.1061], 227: [126.8981, 38.1058], saddle: [126.907, 38.107],
  imjin: [127.01, 38.075],
  cheonwangbong: [127.7306, 35.3369],                       // the highest peak of the Jiri mountains
  namwon: [127.39, 35.41], hadong: [127.751, 35.067], jinju: [128.108, 35.19], jeonju: [127.148, 35.822], gwangju: [126.91, 35.15],
  geoje: [128.62, 34.88],
};
const UN = 'un-side', RED = 'communist-side';

const pages = {
  'tents-at-panmunjom': { dir: '010', markers: {
    'panmunjom-october-1951': [P.panmunjom, 'tent', null, 'Panmunjom', 'The talks begin again in tents, 25 October 1951'],
    'kaesong-october-1951': [P.kaesong, 'landmark', RED, 'Kaesong', 'The talks were held here until August; Communist-held'],
    'hill-355-october-1951': [P[355], 'mountain', UN, 'Hill 355', 'Taken by the Commonwealth Division, 4 October 1951'],
    'heartbreak-ridge-october-1951': [P.heartbreak, 'mountain', UN, 'Heartbreak Ridge', 'Its last peak is stormed, 13 October 1951'],
    'punchbowl-october-1951': [P.punchbowl, 'mountain', UN, 'The Punchbowl', 'Held by the US 1st Marine Division, autumn of 1951'],
  } },
  'maryang-san-is-lost': { dir: '020', markers: {
    'hill-317-november-1951': [P[317], 'mountain', null, 'Maryang-san', 'Hill 317, lost in the evening or night of 4 November 1951'],
    'hill-217-november-1951': [P[217], 'mountain', null, 'Hill 217', 'Falls on 4 November; a counter-attack fails on 5 November'],
    'hill-355-early-november-1951': [P[355], 'shield', UN, 'Hill 355', 'Stays with the Commonwealth Division'],
    'imjin-november-1951': [P.imjin, 'waves', null, 'The Imjin'],
  } },
  'hills-355-and-227': { dir: '030', markers: {
    'hill-355-november-1951': [P[355], 'mountain', null, 'Hill 355', 'Lost on 23 November, all American again on 25 November'],
    'hill-227-november-1951': [P[227], 'mountain', null, 'Hill 227', 'Between the lines; the Chinese come over it, 23 November'],
    'hill-355-saddle-november-1951': [P.saddle, 'shield', UN, 'The saddle by Hill 355', 'French Canadians hold it for three nights, 23–26 November'],
  } },
  'a-line-agreed': { dir: '040', markers: {
    'panmunjom-november-1951': [P.panmunjom, 'tent', null, 'Panmunjom', 'The two sides agree on the line, 27 November 1951'],
    'kaesong-november-1951': [P.kaesong, 'landmark', RED, 'Kaesong', 'Stays on the Communist side of the line'],
  } },
  'war-in-the-jiri-mountains': { dir: '050',
    // both divisions marched on the same days: one leg, drawn together
    routes: [['south-korean-8th-division-1951-jiri', 'south-korean-capital-division-1951-jiri']],
    routeFiles: {
      // a reconstruction: from Namwon east by Unbong and the north foot of the mountains, where Go Ji-su has the
      // division, then south up to the crest, which Hermes gives as its goal
      'south-korean-8th-division-1951-jiri': ['The South Korean 8th Division closes in from the north, December 1951',
        [P.namwon, [127.46, 35.43], [127.53, 35.44], [127.61, 35.445], [127.67, 35.41], [127.70, 35.37], [127.718, 35.347]]],
      // a reconstruction: from Hadong north up the south side, where Go Ji-su has the division, to the same crest
      'south-korean-capital-division-1951-jiri': ['The South Korean Capital Division closes in from the south, December 1951',
        [P.hadong, [127.755, 35.13], [127.75, 35.20], [127.74, 35.27], [127.733, 35.325]]],
    },
    markers: {
      'jirisan-december-1951': [P.cheonwangbong, 'mountain', 'guerrillas', 'The Jiri mountains', 'Two divisions close in on the guerrillas, 2 December 1951'],
      'jinju-december-1951': [P.jinju, 'house', UN, 'Jinju'],
      'jeonju-december-1951': [P.jeonju, 'binoculars', UN, 'Jeonju', 'The hunt moves to the mountains round it, December 1951'],
      'namwon-december-1951': [P.namwon, 'tent', UN, 'Namwon', 'Civilians from the mountains are held in a camp here'],
      'gwangju-december-1951': [P.gwangju, 'tent', UN, 'Gwangju', 'Civilians from the mountains are held in a camp here'],
    } },
  'the-question-of-the-prisoners': { dir: '060', markers: {
    'panmunjom-january-1952': [P.panmunjom, 'tent', null, 'Panmunjom', 'The UN Command proposes a free choice, 2 January 1952'],
    'geoje-january-1952': [P.geoje, 'users', UN, 'Geoje', 'The prison island; a fight and riots leave 14 dead, December'],
  } },
};

const [plan, maps, texts, battles] = ['pages', 'map', 'text', 'battles'].map(f => load(`${PLAN}/${f}.yaml`));
const patches = load(`${STORY}/.plan/zone-patches.yaml`), stages = load(`${STORY}/.plan/stages.yaml`);
// the zones of map.yaml, then the patches, then the stage of this page in its zone's place
const zonesOf = id => [...new Set([...maps[id].zones, ...(patches[id]?.zones ?? [])])]
  .map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
const list = a => '[' + a.map(x => (Array.isArray(x) ? list(x) : x)).join(', ') + ']';
// the image text.yaml gives to a marker: "on": marker <id>
const imageOf = (id, marker) => (texts.pages[id].images ?? []).find(i => i.on === `marker ${marker}`)?.name;

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "The Line and the Prisoners"\n');
for (const page of plan.filter(p => !p.phase_of)) {
  const { id } = page, mine = pages[id], dir = path.join(SEC, `${mine.dir}-${id}`), file = `${dir}/page.yaml`;
  fs.mkdirSync(dir, { recursive: true });
  const battle = battles.find(b => b.page === id)?.id;
  // a reviewer may fill the sources in page.yaml: a rerun keeps the lines already there
  const kept = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(/^sources:\n(?: {2}- .*\n)+/m);
  fs.writeFileSync(file, HEAD + `title: ${q(page.title)}\ndate: ${q(page.date)}\n` +
    `when: ${page.until ? `{ from: ${page.when}, to: ${page.until} }` : page.when}\nbbox: ${list(maps[id].bbox)}\n` +
    `zones: ${list(zonesOf(id))}\nroutes: ${list(mine.routes ?? [])}\nmarkers: ${list(page.markers)}\n` +
    (battle ? `battle: ${battle}\n` : '') +
    (kept ? kept[0] : 'sources:\n' + texts.pages[id].sources.map(s => `  - ${q(s)}\n`).join('')));
  fs.writeFileSync(`${dir}/markers.yaml`, HEAD + page.markers.map(m => {
    const [lnglat, icon, color, label, note] = mine.markers[m], image = imageOf(id, m), { rank } = maps[id].markers[m];
    return `${m}:\n  lnglat: ${list(lnglat)}\n  icon: ${icon}\n` + (color ? `  color: ${color}\n` : '') + (image ? `  image: ${image}\n` : '') +
      `  label: ${q(label)}\n` + (note ? `  note: ${q(note)}\n` : '') + (rank ? `  rank: ${rank}\n` : '');
  }).join(''));
  for (const [route, [name, coordinates]] of Object.entries(mine.routeFiles ?? {})) {
    fs.mkdirSync(`${dir}/routes`, { recursive: true });
    fs.writeFileSync(`${dir}/routes/${route}.geojson`, JSON.stringify({ type: 'Feature',
      properties: { id: route, name, style: 'solid', arrows: true, color: 'south-korea' },
      geometry: { type: 'LineString', coordinates } }) + '\n');
  }
}
console.log('section 030: wrote', Object.keys(pages).length, 'pages');
