// Writes the page files and markers of section 010 the-plans. Run from the repo root:
//   node content/ww1-verdun-and-the-somme/.plans/pages010.mjs
// A page of 010 is changed here and written again, never by hand. The sources lines of a page.yaml that already
// exists are kept, so a reviewer's edit to them survives a rerun. The markers: see the end of the script. Every zone is the map keeper's (.plans/zones.mjs); this script lists them as map.yaml of 010 gives
// them. The section has no route. A page's sources are the works its claims quote (.plan/research/010.yaml, the
// claims of its rests_on in pages.yaml), named as .plan/sources.md names them.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-verdun-and-the-somme';
const SEC = path.join(STORY, 'pages/010-the-plans');
const SCRIPT = `${STORY}/.plans/pages010.mjs`;
const q = s => JSON.stringify(s);

// The works, by file, from the table of .plan/sources.md.
const works = {};
for (const line of fs.readFileSync(path.join(STORY, '.plan/sources.md'), 'utf8').split('\n')) {
  const m = line.match(/^\| `([^`]+)` \| ([^|]+?) \|/);
  if (m) works[m[1]] = m[2].trim();
}
// The files each claim quotes, from .plan/research/010.yaml.
const claimFiles = {};
const research = fs.readFileSync(path.join(STORY, '.plan/research/010.yaml'), 'utf8');
for (const block of research.split(/\n  - id: /).slice(1)) {
  const id = block.match(/^"?([\d.]+)"?/)[1];
  claimFiles[id] = [...block.matchAll(/^\s+- file: (\S+)/gm)].map(m => m[1]);
}
const plan = fs.readFileSync(path.join(STORY, '.plan/010-the-plans/pages.yaml'), 'utf8');
const restsOn = id => {
  const block = plan.split(/\n(?=- id: )/).find(b => b.match(new RegExp(`^- id: ${id}\\n`, 'm')));
  return [...block.match(/rests_on: \[([^\]]*)\]/s)[1].matchAll(/"([\d.]+)"/g)].map(m => m[1]);
};
const sourcesOf = id => {
  const files = [...new Set(restsOn(id).flatMap(c => claimFiles[c] || []))];
  // Scholarly and primary works first, then Wikipedia.
  files.sort((a, b) => (a.endsWith('.wiki') - b.endsWith('.wiki')));
  return files.map(f => {
    if (!works[f]) throw new Error(`no work in sources.md for ${f}`);
    return works[f] + '.';
  });
};

const pages = [
  { dir: '010-chantilly', id: 'chantilly', title: 'The Plan at Chantilly', date: 'December 1915', when: '1915-12',
    bbox: [0.5, 47.3, 8.3, 51.6], zones: ['belgium-free-1915', 'britain-1916', 'france-1915', 'germany-1915'],
    markers: ['chantilly', 'somme', 'verdun-1915'] },
  { dir: '020-falkenhayns-plan', id: 'falkenhayns-plan', title: "Falkenhayn's Plan", date: 'Late 1915',
    when: '1915-12', bbox: [4.3, 48.6, 6.5, 49.7], zones: ['france-1915', 'germany-1915'],
    markers: ['verdun-1915', 'meuse-heights'] },
  { dir: '030-the-verdun-salient', id: 'the-verdun-salient', title: 'The Verdun Salient', date: 'January 1916',
    when: '1916-01', bbox: [4.8, 48.65, 5.85, 49.42], zones: ['france-1915', 'germany-1915'],
    markers: ['verdun-1915', 'fort-douaumont', 'bar-le-duc', 'bois-des-caures', 'les-islettes'] },
  { dir: '040-the-guns-gather', id: 'the-guns-gather', title: 'The Guns Gather', date: 'February 1916',
    when: '1916-02', bbox: [5.0, 48.95, 5.9, 49.45], zones: ['france-1915', 'germany-1915'],
    markers: ['verdun-1915', 'meuse-heights', 'flabas', 'brabant-arc', 'ornes', 'woevre'] },
];

// The markers of 010, [longitude, latitude], from the notes of map.yaml and today's maps. "verdun-1915" and
// "meuse-heights" stand on pages of different dates: a label and no note. Verdun takes rank 1 as map.yaml
// gives it, so the places of each page's event lead over it.
const M = (lnglat, icon, color, label, note, rank, image) => ({ lnglat, icon, color, label, note, rank, image });
const markers = {
  'chantilly': M([2.471, 49.194], 'handshake', 'france', 'Chantilly',
    'Allied commanders agree to attack together, December 1915', 3, 'joffre-1915'),
  // A reconstruction: where the front of 1915, as germany-1915 draws it, crosses the river near Frise.
  'somme': M([2.82, 49.95], 'waves', 'france', 'Somme',
    'The French and British are to attack here together in 1916', 2),
  'verdun-1915': M([5.384, 49.160], 'castle', 'france', 'Verdun', null, 1),
  'meuse-heights': M([5.45, 49.20], 'mountain', 'france', 'Meuse Heights', null, 2),
  'fort-douaumont': M([5.439, 49.217], 'shield', 'france', 'Fort Douaumont',
    'The largest fort, a barracks for 68 technicians, early 1916', 3, 'fort-douaumont-before-1916'),
  'bar-le-duc': M([5.160, 48.772], 'truck', 'france', 'Bar-le-Duc',
    'Where the one reliable road into Verdun begins, 1916', 2),
  'bois-des-caures': M([5.400, 49.282], 'trees', 'france', 'Bois des Caures',
    "The wood Driant's chasseurs hold, January 1916", 2),
  'les-islettes': M([5.026, 49.117], 'train-front', 'france', 'Les Islettes',
    'The railway from Paris is cut here, July 1915', 2),
  'flabas': M([5.385, 49.298], 'house', 'france', 'Flabas',
    "Village by Driant's post in the Bois des Caures, 1916", 2),
  'brabant-arc': M([5.333, 49.274], 'flag', 'france', 'Brabant',
    "West end of the French lines' arc, February 1916", 2),
  'ornes': M([5.474, 49.250], 'flag', 'france', 'Ornes',
    "East end of the French lines' arc, February 1916", 2),
  'woevre': M([5.65, 49.15], 'land-plot', 'france', 'Woëvre',
    'The plain east of the heights, in the German plan, 1916', 2),
};
for (const [id, m] of Object.entries(markers)) {
  if (m.label.length > 30) throw new Error(`label of ${id} is longer than 30`);
  if (m.note && m.note.length > 60) throw new Error(`note of ${id} is longer than 60`);
}

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'),
  `# Written by ${SCRIPT}.\ntitle: "The Plans, December 1915 – February 1916"\n`);

const list = a => '[' + a.join(', ') + ']';
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = `# Written by ${SCRIPT}: change the page there and run it again.\n` +
    `title: ${q(p.title)}\n` +
    `date: ${q(p.date)}\n` +
    `when: ${p.when}\n` +
    `bbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\n` +
    `routes: []\n` +
    `markers: ${list(p.markers)}\n`;
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + sourcesOf(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
}

// A marker id is defined once in the story. A marker of one page goes into that page's markers.yaml, in its
// order; a marker that stands on several pages, as verdun-1915, goes into the block of 010 in
// shared/markers.yaml, between "# --- 010" and "# --- end 010": only that block is rewritten.
const entry = (id, m) => `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n` +
  `  label: ${q(m.label)}\n` + (m.note ? `  note: ${q(m.note)}\n` : '') + `  rank: ${m.rank}\n` +
  (m.image ? `  image: ${m.image}\n` : '');
const uses = {};
for (const p of pages) for (const id of p.markers) uses[id] = (uses[id] || 0) + 1;
for (const p of pages) {
  let y = `# Written by ${SCRIPT}: change the markers there and run it again.\n`;
  for (const id of p.markers) if (uses[id] === 1) y += entry(id, markers[id]);
  fs.writeFileSync(path.join(SEC, p.dir, 'markers.yaml'), y);
}
const FILE = path.join(STORY, 'shared/markers.yaml');
let block = `# --- 010 the-plans: written by ${SCRIPT} ---\n`;
for (const id of Object.keys(markers)) if (uses[id] > 1) block += entry(id, markers[id]);
block += '# --- end 010 ---\n';
const HEAD = '# Markers that stand on several pages, by id. lnglat is [longitude, latitude]. Each section\'s block is\n' +
  '# written by its generator in .plans/ and is changed there.\n';
let text = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : HEAD;
const re = /^# --- 010 [^\n]*\n[\s\S]*?^# --- end 010 ---\n/m;
text = re.test(text) ? text.replace(re, block) : text.replace(/\n*$/, '\n') + block;
fs.writeFileSync(FILE, text);
