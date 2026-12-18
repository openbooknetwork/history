// Writes the page files and markers of section 080, the-brusilov-offensive. Run from the repo root:
//   node content/ww1-east-1914-1916/.plans/pages080.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-east-1914-1916/.plan/080-the-brusilov-offensive/{pages,map,text}.yaml. The section
// has no routes. The phase pages of Lutsk are the battle implementor's: the numbers 030 and 040 are left for them.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-east-1914-1916';
const SEC = `${STORY}/pages/080-the-brusilov-offensive`;
const HEAD = '# Written by content/ww1-east-1914-1916/.plans/pages080.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places. The towns are the zone generator's points (.plans/zones.mjs, P), so a marker stands where the zones were
// tested. Lake Naroch, Postavy and Baranovichi are the coordinates of their Wikipedia articles (Lake Narach,
// Pastavy, Baranavichy). The Prut is a point of Natural Earth's river north-west of Czernowitz. The Stokhid is a point
// of the zone generator's line of the river (STOKHID) east of Kovel, where the front ran.
const P = {
  naroch: [26.75, 54.853], vilna: [25.28, 54.69], postavy: [26.833, 55.117],
  lutsk: [25.33, 50.75], kovel: [24.72, 51.21], rovno: [26.25, 50.62], czernowitz: [25.94, 48.29],
  kolomea: [25.04, 48.53], prut: [25.879, 48.349],
  baranovichi: [26.017, 53.133],
  stokhid: [25.10, 51.15], brody: [25.15, 50.08], stanislau: [24.71, 48.92],
};

// A marker shared by pages of different `when` has a label and no note, and no colour, since the town changes
// hands between them. A marker of two pages or more is written once, in the story's shared/markers.yaml, since
// harita reads every markers.yaml of the story as one list; the script there replaces its own ids and keeps the rest.
const SHARED = {
  'lutsk-1916': { lnglat: P.lutsk, icon: 'landmark', label: 'Lutsk' },
  'kovel-1916': { lnglat: P.kovel, icon: 'landmark', label: 'Kovel' },
  'czernowitz-1916': { lnglat: P.czernowitz, icon: 'landmark', label: 'Czernowitz' },
};
const pages = [
  { dir: '010-lake-naroch', id: 'lake-naroch',
    title: 'Lake Naroch', date: '18 – 30 March 1916', when: '1916-03-18',
    bbox: [24.6, 54.2, 28.4, 55.6], battle: 'lake-naroch-1916',
    zones: ['russia-1915', 'central-powers-occupied-1915'],
    markers: ['lake-naroch-1916', 'vilna-1916', 'postavy-1916'],
    define: {
      'lake-naroch-1916': { lnglat: P.naroch, icon: 'waves', color: 'russia', label: 'Lake Naroch',
        note: 'Russian Second Army attacks either side, 18 March 1916' },
      'vilna-1916': { lnglat: P.vilna, icon: 'landmark', color: 'germany', label: 'Vilna',
        note: 'German-held town west of the attack, March 1916' },
      'postavy-1916': { lnglat: P.postavy, icon: 'flag', color: 'russia', label: 'Postavy',
        note: 'Northern Russian attack group strikes here, March 1916' },
    } },
  { dir: '020-lutsk', id: 'lutsk',
    title: "Brusilov's plan and Lutsk", date: 'April – June 1916', when: '1916-04',
    bbox: [23.6, 47.9, 27.4, 51.9], battle: 'lutsk-1916',
    zones: ['russia-1915', 'austria-hungary-1915', 'romania-1914', 'central-powers-occupied-1915', 'russia-occupied-1915'],
    markers: ['lutsk-1916', 'kovel-1916', 'rovno-1916', 'czernowitz-1916'],
    define: {
      'rovno-1916': { lnglat: P.rovno, icon: 'flag', color: 'russia', label: 'Rovno',
        note: "Headquarters of Kaledin's Russian Eighth Army, June 1916" },
    } },
  { dir: '050-czernowitz', id: 'czernowitz',
    title: 'Czernowitz', date: 'June 1916', when: '1916-06-17',
    bbox: [24.4, 47.8, 26.7, 49.0], battle: 'czernowitz-1916',
    zones: ['austria-hungary-jun-1916', 'romania-1914', 'russia-1914', 'russia-occupied-jun-1916'],
    markers: ['czernowitz-1916', 'kolomea-1916', 'prut-1916'],
    define: {
      'kolomea-1916': { lnglat: P.kolomea, icon: 'flag', color: 'russia', label: 'Kolomea',
        note: 'Taken by the Russian Ninth Army, June 1916' },
      'prut-1916': { lnglat: P.prut, icon: 'waves', color: 'russia', label: 'the Prut',
        note: 'Russian Ninth Army crosses the river, mid-June 1916' },
    } },
  { dir: '060-baranovichi', id: 'baranovichi',
    title: 'Baranovichi', date: '2 – 9 July 1916', when: '1916-07-02',
    bbox: [25.0, 52.6, 27.2, 53.7], battle: 'baranovichi-1916',
    zones: ['russia-1916', 'central-powers-occupied-1916'],
    markers: ['baranovichi-1916'],
    define: {
      'baranovichi-1916': { lnglat: P.baranovichi, icon: 'landmark', color: 'germany', label: 'Baranovichi' },
    } },
  { dir: '070-kovel', id: 'kovel',
    title: 'Kovel and the cost', date: '28 July – September 1916', when: '1916-07-28',
    bbox: [23.8, 48.6, 26.6, 51.6], battle: 'kovel-1916',
    zones: ['russia-1916', 'austria-hungary-aug-1916', 'romania-1914', 'central-powers-occupied-1916', 'russia-occupied-aug-1916'],
    markers: ['kovel-1916', 'stokhid-1916', 'brody-1916', 'stanislau-1916'],
    define: {
      'stokhid-1916': { lnglat: P.stokhid, icon: 'waves', color: 'russia', label: 'the Stokhid',
        note: 'The Russian Guard attacks over the causeways, 28 July 1916' },
      'brody-1916': { lnglat: P.brody, icon: 'flag', color: 'russia', label: 'Brody',
        note: 'Taken by the Russian Eleventh Army, 28 July 1916' },
      'stanislau-1916': { lnglat: P.stanislau, icon: 'flag', color: 'russia', label: 'Stanislau',
        note: 'Taken by the Russian Ninth Army, August 1916' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/080-the-brusilov-offensive/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no text plan for ' + id);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30) throw new Error('label too long: ' + id);
  if (m.note && m.note.length > 60) throw new Error('note too long: ' + id);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Brusilov Offensive"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: []\nmarkers: ${list(p.markers)}\nbattle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + p.markers.filter(id => !SHARED[id]).map(id => {
      if (!p.define[id]) throw new Error('no marker ' + id);
      return yamlMarker(id, p.define[id]);
    }).join(''));
}
// The shared markers: the block of each id of SHARED is replaced where it stands and added at the end where it is
// missing; every other line is kept as it stands, so a rerun changes nothing and the other sections' entries stay.
const shared = `${STORY}/shared/markers.yaml`;
let lines = (fs.existsSync(shared) ? fs.readFileSync(shared, 'utf8') : '').split('\n');
if (lines.at(-1) === '') lines.pop();
lines = lines.filter(l => !/^# [a-z0-9-]+: written by .*pages080\.mjs/.test(l));
for (const [id, m] of Object.entries(SHARED)) {
  const block = yamlMarker(id, m).trimEnd().split('\n');
  const at = lines.indexOf(id + ':');
  if (at < 0) { lines.push(...block); continue; }
  let end = at + 1;
  while (end < lines.length && /^\s/.test(lines[end])) end++;
  lines.splice(at, end - at, ...block);
}
fs.writeFileSync(shared, lines.join('\n') + '\n');
console.log('section 080: wrote', pages.length, 'pages');
