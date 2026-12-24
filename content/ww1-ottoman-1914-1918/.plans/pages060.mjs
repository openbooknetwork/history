// Writes the page files, routes and markers of section 060, the-revolt-and-the-desert. Run from the repo root:
//   node content/ww1-ottoman-1914-1918/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-ottoman-1914-1918/.plan/060-the-revolt-and-the-desert/{pages,map,battles,text}.yaml.
// The stations of a route are the plan's; the comment over each route says why the line runs as it does between them.
import fs from 'node:fs';
import path from 'node:path';
import { load as parse } from 'js-yaml';

const STORY = 'content/ww1-ottoman-1914-1918';
const NAME = '060-the-revolt-and-the-desert';
const SEC = `${STORY}/pages/${NAME}`;
const HEAD = `# Written by ${STORY}/.plans/pages060.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// The coordinates of each place's Wikipedia article, or of OpenStreetMap where it has none. The battlefields are
// those of the battle cards, and Magdhaba is the plan's.
const P = {
  damascus: [36.309, 33.513], deraa: [36.106, 32.625], amman: [35.933, 31.95], maan: [35.733, 30.193],
  mudawwara: [36.023, 29.334], tabuk: [36.579, 28.397], medainSaleh: [37.953, 26.792], alUla: [37.924, 26.609],
  hadiyya: [38.752, 25.539], abuNaam: [38.824, 25.23], buwayr: [38.989, 24.947], buwat: [39.219, 24.701],
  muhit: [39.47, 24.498], medina: [39.61, 24.47],
  jidda: [39.173, 21.543], bahra: [39.451, 21.402], mecca: [39.823, 21.423], taif: [40.406, 21.275],
  bayburt: [40.228, 40.26], kose: [39.653, 40.21], kelkit: [39.438, 40.129], sipikor: [39.565, 39.914],
  erzincan: [39.491, 39.746], mamahatun: [40.384, 39.779], koturBridge: [40.261, 39.749], sansa: [40.071, 39.574],
  kemah: [39.036, 39.603], trabzon: [39.723, 41.005], bitlis: [42.108, 38.4], mush: [41.491, 38.733],
  romani: [32.648, 30.992], katia: [32.746, 30.954], birElAbd: [33.011, 31.018], elArish: [33.803, 31.132],
  qantara: [32.313, 30.856], baloza: [32.556, 30.998], canal: [32.334, 30.66],
  magdhaba: [34.02, 30.89], sheikhZowaiid: [34.111, 31.213], magruntein: [34.235, 31.265], rafa: [34.259, 31.273],
  gaza: [34.46, 31.508],
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates } });

const pages = [
  { dir: '010-the-revolt-in-mecca', id: 'the-revolt-in-mecca',
    routes: ['hejaz-railway-1916', 'egyptian-guns-1916'],
    routeFiles: {
      // the old railway by its stations: the frame shows it from Hadiyya on
      'hejaz-railway-1916': route('Fresh Ottoman troops come down the Hejaz railway from Damascus to Medina, June 1916',
        'ottoman', [P.damascus, P.deraa, P.amman, P.maan, P.mudawwara, P.tabuk, P.medainSaleh, P.alUla, P.hadiyya,
          P.abuNaam, P.buwayr, P.buwat, P.muhit, P.medina]),
      // the road between the two towns passes Bahra
      'egyptian-guns-1916': route('Two guns with Egyptian crews go from Jidda to Mecca, summer 1916', 'egypt',
        [P.jidda, P.bahra, P.mecca]),
    },
    markers: {
      'mecca': { lnglat: P.mecca, icon: 'landmark', color: 'sharifate' },
      'medina-1916': { lnglat: P.medina, icon: 'shield', color: 'ottoman' },
      'jidda': { lnglat: P.jidda, icon: 'anchor', color: 'sharifate' },
      'taif': { lnglat: P.taif, icon: 'castle', color: 'ottoman' },
      // the station of Abu Na'am, north-west of Medina and far enough from it for both labels
      'hejaz-railway': { lnglat: P.abuNaam, icon: 'train-front', color: 'ottoman', label: 'The Hejaz railway' },
    } },
  { dir: '020-erzincan', id: 'erzincan',
    // the two corps came at Erzincan in the same days, so they draw together
    routes: [['turkestan-corps-1916', 'caucasian-corps-1916'], 'third-army-retreat-1916'],
    routeFiles: {
      // by Köse, where Çakmak has the 4th Turkestan Division go on Kelkit, and over the Sipikör mountains, where
      // he has the 5th attack on 24 July
      'turkestan-corps-1916': route('The II Turkestan Corps comes from Bayburt by Kelkit to Erzincan, July 1916', 'russia',
        [P.bayburt, P.kose, P.kelkit, P.sipikor, P.erzincan]),
      // over the Euphrates at the Kötür bridge and through the Sansa pass, both Çakmak's, then up to the town
      'caucasian-corps-1916': route('The I Caucasian Corps comes from Mamahatun to Erzincan, July 1916', 'russia',
        [P.mamahatun, P.koturBridge, P.sansa, [39.80, 39.66], P.erzincan]),
      // down the Euphrates through the gorge
      'third-army-retreat-1916': route('The Ottoman Third Army falls back from Erzincan into the Kemah gorge, 25 July 1916',
        'ottoman', [P.erzincan, [39.36, 39.69], [39.21, 39.62], P.kemah]),
    },
    markers: {
      'erzincan-1916': { lnglat: P.erzincan, icon: 'castle', color: 'russia' },
      'bayburt-1916': { lnglat: P.bayburt, icon: 'flag', color: 'russia' },
      'mamahatun': { lnglat: P.mamahatun, icon: 'flag', color: 'russia' },
      'trabzon-july-1916': { lnglat: P.trabzon, icon: 'anchor', color: 'russia' },
      'bitlis-1916': { lnglat: P.bitlis, icon: 'flag', color: 'ottoman' },
      'mush-1916': { lnglat: P.mush, icon: 'flag', color: 'russia' },
    } },
  { dir: '030-romani', id: 'romani',
    routes: ['ottoman-advance-1916', 'qantara-railway-1916', 'romani-retreat-1916'],
    routeFiles: {
      // the northern caravan road, inland of the Bardawil lagoon, and by Oghratina, five miles east of Katia
      'ottoman-advance-1916': route('The Ottoman force crosses northern Sinai from El Arish to Romani, July – August 1916',
        'ottoman', [P.elArish, [33.40, 31.06], P.birElAbd, [32.83, 30.97], P.katia, P.romani]),
      // the railway bends north to Baloza before it turns east
      'qantara-railway-1916': route('British troops come up the railway from Qantara to Romani, August 1916', 'britain',
        [P.qantara, P.baloza, P.romani]),
      // the way out again: the offset sets the two lines side by side
      'romani-retreat-1916': route('The Ottoman force goes back from Romani to El Arish, 5 – 12 August 1916', 'ottoman',
        [P.romani, P.katia, [32.83, 30.97], P.birElAbd, [33.40, 31.06], P.elArish], { offset: 5 }),
    },
    markers: {
      'romani': { lnglat: P.romani, icon: 'tent', color: 'britain' },
      'katia': { lnglat: P.katia, icon: 'trees', color: 'ottoman' },
      'bir-el-abd': { lnglat: P.birElAbd, icon: 'tent', color: 'ottoman' },
      'kantara-1916': { lnglat: P.qantara, icon: 'train-front', color: 'britain' },
      // on the canal as OpenStreetMap has it, far enough south of Qantara to clear the label of the battle
      'suez-canal-1916': { lnglat: P.canal, icon: 'ship', color: 'britain', label: 'The Suez Canal' },
      'el-arish-1916': { lnglat: P.elArish, icon: 'flag', color: 'ottoman' },
    } },
  { dir: '040-rafa', id: 'rafa',
    routes: ['magdhaba-march-1916', 'rafa-march-1917'],
    routeFiles: {
      // up the Wadi el Arish, on whose bank the post lay
      'magdhaba-march-1916': route("Harry Chauvel's horsemen ride from El Arish to Magdhaba, 22 – 23 December 1916", 'britain',
        [P.elArish, [33.87, 31.04], [33.95, 30.95], P.magdhaba]),
      // the coast road by Sheikh Zowaiid
      'rafa-march-1917': route('The Desert Column marches by night from El Arish to El Magruntein, 8 – 9 January 1917',
        'britain', [P.elArish, P.sheikhZowaiid, P.magruntein]),
    },
    markers: {
      'rafa-1917': { lnglat: P.rafa, icon: 'flag', color: 'britain' },
      'magdhaba': { lnglat: P.magdhaba, icon: 'flag', color: 'britain' },
      'el-arish-1917': { lnglat: P.elArish, icon: 'train-front', color: 'britain' },
      'gaza-january-1917': { lnglat: P.gaza, icon: 'castle', color: 'ottoman' },
    } },
];

// Titles, dates, zones, frames, names, notes and ranks are read from the plan, so the pages cannot drift from it.
const plan = f => parse(fs.readFileSync(`${STORY}/.plan/${NAME}/${f}.yaml`, 'utf8'));
const planPages = plan('pages'), planMap = plan('map'), planBattles = plan('battles'), planText = plan('text');
const textOf = id => (planText.pages ?? planText)[id];

// The plan names the base zones. A zone is cut once for the whole story, by every land held on any page, so a page
// with such land lists the stage that shared/zones.yaml makes for it in place of the base zone. Rafa keeps the base.
const STAGES = {
  'the-revolt-in-mecca': { 'ottoman-1914': 'ottoman-mecca-1916' },
  'erzincan': { 'ottoman-1914': 'ottoman-bayburt-1916' },
  'romani': { 'egypt-1914': 'egypt-sinai-1916' },
};
const zonesOf = (id, zones) => zones.map(z => STAGES[id]?.[z] ?? z);

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m, planned) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n`;
  s += `  label: ${q(m.label ?? planned.name)}\n`;
  if (planned.note) s += `  note: ${q(planned.note)}\n`;
  return planned.rank === undefined ? s : s + `  rank: ${planned.rank}\n`;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Revolt and the Desert"\n');
for (const p of pages) {
  const pp = planPages.find(x => x.id === p.id), pm = planMap[p.id];
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\nwhen: ${pp.when}\nbbox: [${pm.bbox.join(', ')}]\n` +
    `zones: ${list(zonesOf(p.id, pm.zones))}\nroutes: ${list(p.routes)}\nmarkers: ${list(pp.markers)}\n`;
  const battle = planBattles.find(b => b.page === p.id);
  if (battle) y += `battle: ${battle.id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + textOf(p.id).sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + pp.markers.map(id => yamlMarker(id, p.markers[id], pm.markers[id])).join(''));
  for (const [id, f] of Object.entries(p.routeFiles))
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'),
      JSON.stringify({ ...f, properties: { id, ...f.properties } }) + '\n');
}
console.log('section 060: wrote', pages.length, 'pages');
