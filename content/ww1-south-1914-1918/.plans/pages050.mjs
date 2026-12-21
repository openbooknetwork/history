// Writes the page files and markers of section 050, asiago-and-gorizia. Run from the repo root:
//   node content/ww1-south-1914-1918/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-south-1914-1918/.plan/050-asiago-and-gorizia/{pages,map,text}.yaml. The section
// has no routes. No note writes the month August: names_check reads it as August von Mackensen's first
// name, so the notes of August give the year and the page's date line the month.
// The places are the coordinates of their English Wikipedia articles, except where a comment says.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-south-1914-1918';
const SEC = `${STORY}/pages/050-asiago-and-gorizia`;
const HEAD = `# Written by ${STORY}/.plans/pages050.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

const P = {
  dolomites: [11.85, 46.433], cortina: [12.136, 46.540], cristallo: [12.183, 46.583], tolmin: [13.735, 46.186],
  // the Fifth Battle's stretch runs from Tolmino to Monte San Michele and has no one place (a reconstruction): the
  // icon stands on the river at Kanal, between the two
  isonzo: [13.635, 46.088],
  trento: [11.117, 46.067], arsiero: [11.35, 45.80], vicenza: [11.55, 45.55],
  // Asiago's article gives no coordinates: the card of asiago-1916 stands on the town
  asiago: [11.51, 45.88],
  // the camps lie about 10 miles south-east of Salonika (Falls), on the way to the village of Vasilika
  vasilika: [23.05, 40.55],
  rupel: [23.371, 41.346], strumaPass: [23.34, 41.312], seres: [23.55, 41.083],
  gorizia: [13.617, 45.933], sabotino: [13.635, 45.988], podgora: [13.592, 45.946], sanMichele: [13.547, 45.886],
  // the Karst Plateau's article stands outside the frame, south of it: the foothold of August 1916 is at Doberdò
  carso: [13.541, 45.843],
  florina: [21.40, 40.783], banitsa: [21.617, 40.767], chegan: [21.783, 40.833], ostrovo: [21.783, 40.75],
  salonika: [22.936, 40.640],
};

const pages = [
  { dir: '010-the-high-mountains', id: 'the-high-mountains',
    title: 'War in the High Mountains', date: '11 – 15 March 1916', when: '1916-03-11',
    bbox: [11.6, 45.6, 14.0, 46.8],
    zones: ['austria-hungary-1914', 'italy-1914'],
    markers: {
      dolomites: { lnglat: P.dolomites, icon: 'snowflake', label: 'the Dolomites',
        note: 'Snow and avalanches, winter 1916' },
      cortina: { lnglat: P.cortina, icon: 'hospital', color: 'italy', label: "Cortina d'Ampezzo",
        image: 'cortina-ampezzo-ww1', note: 'Italian since May 1915; Italian hospitals' },
      'monte-cristallo': { lnglat: P.cristallo, icon: 'mountain-snow', label: 'Monte Cristallo',
        note: 'A height above Cortina the Italians sought' },
      'tolmin-bridgehead': { lnglat: P.tolmin, icon: 'shield', color: 'austria-hungary', label: 'Tolmino',
        note: 'Northern end of the attack, March 1916' },
      'isonzo-front-1916': { lnglat: P.isonzo, icon: 'waves', label: 'the Isonzo',
        note: 'Fifth Battle of the Isonzo, March 1916' },
    } },
  { dir: '020-asiago', id: 'asiago',
    title: 'The Attack from the Trentino', date: '15 May – 29 July 1916', when: '1916-05-15',
    bbox: [10.8, 45.3, 12.2, 46.25], battle: 'asiago-1916',
    zones: ['austria-hungary-1914', 'italy-1914'],
    markers: {
      trento: { lnglat: P.trento, icon: 'flag', color: 'austria-hungary', label: 'Trento',
        note: 'Base of the attack, May 1916' },
      asiago: { lnglat: P.asiago, icon: 'flag', color: 'italy', label: 'Asiago', rank: 1,
        note: 'Taken late May 1916, later won back by the Italians' },
      arsiero: { lnglat: P.arsiero, icon: 'flag', color: 'austria-hungary', label: 'Arsiero',
        note: 'Taken by the Austro-Hungarians, May 1916' },
      vicenza: { lnglat: P.vicenza, icon: 'target', color: 'italy', label: 'Vicenza',
        note: 'Goal of the attack, never reached' },
    } },
  { dir: '030-fort-rupel', id: 'fort-rupel',
    title: 'The Serbians at Salonika, the Bulgarians at Rupel', date: 'May 1916', when: '1916-05-26',
    bbox: [22.5, 40.25, 24.0, 41.6],
    zones: ['greece-1914', 'bulgaria-1914', 'bulgaria-occupied-serbia-1915'],
    markers: {
      'vasilika-camps': { lnglat: P.vasilika, icon: 'tent', color: 'serbia', label: 'the Vasilika valley',
        note: 'Six Serbian camps, end of May 1916' },
      'fort-rupel': { lnglat: P.rupel, icon: 'castle', color: 'bulgaria', label: 'Fort Rupel', rank: 1,
        image: 'fort-rupel', note: 'Given up to Bulgarians and Germans, 26-27 May 1916' },
      'struma-pass': { lnglat: P.strumaPass, icon: 'shield', color: 'bulgaria', label: 'the Struma',
        note: 'Bulgarians and Germans hold the pass, 27 May 1916' },
      seres: { lnglat: P.seres, icon: 'building', color: 'greece', label: 'Seres',
        note: 'Greek town below the Rupel pass' },
    } },
  { dir: '040-gorizia', id: 'gorizia',
    title: 'Gorizia', date: '6 – 17 August 1916', when: '1916-08-06',
    bbox: [13.3, 45.72, 13.9, 46.08], battle: 'gorizia-1916',
    zones: ['austria-hungary-1914', 'italy-1914'],
    markers: {
      'gorizia-taken': { lnglat: P.gorizia, icon: 'flag', color: 'italy', label: 'Gorizia',
        note: 'Entered by the Italians after the heights fell, 1916' },
      'sabotino-summit': { lnglat: P.sabotino, icon: 'mountain', color: 'italy', label: 'Monte Sabotino',
        image: 'monte-sabotino', note: "Taken on the battle's first afternoon, 1916" },
      'podgora-hill': { lnglat: P.podgora, icon: 'mountain', color: 'italy', label: 'the Podgora',
        note: 'Taken after three days of fighting, 1916' },
      'san-michele-summit': { lnglat: P.sanMichele, icon: 'mountain', color: 'italy', label: 'Monte San Michele',
        note: 'Taken by the Italian Third Army, August 1916' },
      'karst-plateau': { lnglat: P.carso, icon: 'flag', color: 'italy', label: 'the Carso',
        note: 'Italians win a foothold, 1916' },
    } },
  { dir: '050-florina', id: 'florina',
    title: 'Florina and the National Defence', date: '17 – 30 August 1916', when: '1916-08-17',
    bbox: [21.1, 40.3, 23.2, 41.3], battle: 'florina-1916',
    zones: ['greece-1914', 'bulgaria-occupied-serbia-1915', 'bulgaria-1914', 'albania-1915'],
    markers: {
      florina: { lnglat: P.florina, icon: 'flag', color: 'bulgaria', label: 'Florina',
        note: 'Taken by the Bulgarians, 1916' },
      banitsa: { lnglat: P.banitsa, icon: 'flag', color: 'bulgaria', label: 'Banitsa',
        note: 'Serbians beaten back, 1916' },
      chegan: { lnglat: P.chegan, icon: 'shield', color: 'serbia', label: 'Chegan',
        note: 'Serbian line west of the lake, 1916' },
      'lake-ostrovo': { lnglat: P.ostrovo, icon: 'waves', color: 'serbia', label: 'Lake Ostrovo',
        image: 'lake-ostrovo-front', note: 'Serbians hold the heights west of it' },
      'national-defence-salonika': { lnglat: P.salonika, icon: 'flag', color: 'greece', label: 'Salonika',
        note: 'National Defence rises, 1916' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/050-asiago-and-gorizia/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Asiago and Gorizia"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: []\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
}
console.log('section 050: wrote', pages.length, 'pages');
