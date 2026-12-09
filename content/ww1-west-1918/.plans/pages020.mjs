// Writes the page files, routes and markers of section 020, michael. Run from the repo root:
//   node content/ww1-west-1918/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1918/.plan/020-michael/{pages,map}.yaml. The five phase pages of michael-1918
// are the battle implementor's: the numbers 020 to 060 after the lead page are left to them.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-west-1918/pages/020-michael';
const HEAD = '# Written by content/ww1-west-1918/.plans/pages020.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates map.yaml gives each marker (all sourced).
const P = {
  arras: [2.78, 50.29], flesquieres: [3.12, 50.12], stQuentin: [3.29, 49.85], laFere: [3.37, 49.66],
  barisis: [3.33, 49.58],
};

const pages = [
  { dir: '010-the-eve-of-michael', id: 'the-eve-of-michael',
    title: 'The Eve of Michael', date: '21 March 1918', when: '1918-03-21',
    bbox: [1.9, 49.25, 4.1, 50.55], battle: 'michael-1918',
    // the German line of 20 March; the page shows the armies on the field and nothing of how the battle ends
    zones: ['german-1918-03'],
    routes: [],
    routeFiles: {},
    markers: {
      'arras-front-1918-03': { lnglat: P.arras, icon: 'flag', color: 'british', label: 'Arras',
        note: "Julian Byng's Third Army holds south from here, 20 March" },
      'st-quentin-1918-03': { lnglat: P.stQuentin, icon: 'flag', color: 'german', label: 'Saint-Quentin', rank: 2,
        note: "Oskar von Hutier's 18th Army stands either side, 20 March" },
      'la-fere-1918-03': { lnglat: P.laFere, icon: 'flag', color: 'german', label: 'La Fère', rank: 1,
        note: 'The southern end of the German attack front, 20 March 1918' },
      'flesquieres-1918-03': { lnglat: P.flesquieres, icon: 'shield', color: 'british', label: 'Flesquières',
        note: 'The German 17th and 2nd Armies stand either side, 20 March' },
      'barisis-1918-03': { lnglat: P.barisis, icon: 'flag', color: 'british', label: 'Barisis',
        note: "Hubert Gough's Fifth Army meets the French, 20 March 1918" },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync('content/ww1-west-1918/.plan/020-michael/text.yaml', 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30 || m.note.length > 60) throw new Error('too long: ' + id);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Operation Michael"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 020: wrote', pages.length, 'pages');
