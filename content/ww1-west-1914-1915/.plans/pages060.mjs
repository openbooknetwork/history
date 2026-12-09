// Writes the page files and markers of section 060, flanders. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/060-flanders/{pages,map}.yaml. The plan gives the section no
// route. The phase pages of First Ypres (021-023) are the battle implementor's: this script leaves them alone.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-west-1914-1915/pages/060-flanders';
const HEAD = '# Written by content/ww1-west-1914-1915/.plans/pages060.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of map.yaml's markers.
const P = {
  nieuwpoortSluices: [2.752, 51.130],   // reconstruction: the Ganzepoot sluices at the Yser mouth (060.11)
  tervate: [2.825, 51.073], ramskapelle: [2.773, 51.108], diksmuide: [2.864, 51.033],
  ypres: [2.885, 50.851], langemark: [2.918, 50.913], zonnebeke: [2.987, 50.872], geluveld: [2.993, 50.834],
  mesen: [2.898, 50.765], givenchy: [2.765, 50.528], wijtschate: [2.880, 50.785],
};

const pages = [
  { dir: '010-the-yser', id: 'the-yser',
    title: 'The Yser', date: '16 October – 10 November 1914', when: '1914-10-16',
    bbox: [2.55, 50.90, 3.05, 51.22], battle: 'yser-1914',
    zones: ['occupied-1914-10-19', 'belgium-1914-10-31', 'france-1914-10-19', 'yser-inundation'],
    markers: {
      'nieuwpoort-yser': { lnglat: P.nieuwpoortSluices, icon: 'waves', color: 'belgian', label: 'Nieuwpoort', rank: 2,
        image: 'nieuwpoort-sluices',
        note: 'The Belgians open the sluices, end of October 1914' },
      'tervate': { lnglat: P.tervate, icon: 'flag', color: 'german', label: 'Tervate',
        note: 'The Germans cross the Yser by night, 21–22 October 1914' },
      'ramskapelle': { lnglat: P.ramskapelle, icon: 'shield', color: 'belgian', label: 'Ramskapelle', rank: 1,
        note: 'Taken by the Germans and retaken, 30 October 1914' },
      'diksmuide-yser': { lnglat: P.diksmuide, icon: 'shield', color: 'french', label: 'Diksmuide', rank: 1,
        note: 'The marines hold it until 10 November 1914' },
    } },
  // 021-023: the three phase pages of First Ypres, the battle implementor's
  { dir: '020-first-ypres', id: 'first-ypres',
    title: 'First Ypres', date: '19 October – 22 November 1914', when: '1914-10-19',
    bbox: [2.70, 50.70, 3.20, 50.98], battle: 'first-ypres-1914',
    zones: ['occupied-1914-10-19', 'belgium-1914-10-19', 'france-1914-10-19'],
    markers: {
      'ypres-first-ypres': { lnglat: P.ypres, icon: 'castle', color: 'british', label: 'Ypres', rank: 1,
        image: 'ypres-cloth-hall-1914',
        note: 'The town behind the British line, October–November 1914' },
      'langemarck': { lnglat: P.langemark, icon: 'flag', color: 'british', label: 'Langemark',
        note: "Haig's I Corps comes into line, 21 October 1914" },
      'zonnebeke': { lnglat: P.zonnebeke, icon: 'flag', color: 'british', label: 'Zonnebeke',
        note: "I Corps meets the 7th Division's line, 21 October 1914" },
      'gheluvelt': { lnglat: P.geluveld, icon: 'flag', color: 'british', label: 'Geluveld',
        note: 'The 7th Division holds the Menin road, 19 October 1914' },
      'messines-first-ypres': { lnglat: P.mesen, icon: 'flag', color: 'british', label: 'Mesen',
        note: "Southern end of Max von Fabeck's attack, 30 October 1914" },
    } },
  { dir: '030-the-flank-closed', id: 'the-flank-closed',
    title: 'The Flank Closed', date: '12–22 November 1914', when: '1914-11-12',
    bbox: [2.30, 50.45, 3.30, 51.22],
    zones: ['occupied-1914-11-22', 'belgium-1914-11-22', 'france-1914-11-22', 'yser-inundation'],
    markers: {
      'ypres-flank-closed': { lnglat: P.ypres, icon: 'castle', color: 'french', label: 'Ypres', rank: 2,
        note: 'French corps take over the salient, 15–21 November 1914' },
      'givenchy-flank-closed': { lnglat: P.givenchy, icon: 'flag', color: 'british', label: 'Givenchy',
        note: "The southern end of the BEF's one front, November 1914" },
      'wytschaete-flank-closed': { lnglat: P.wijtschate, icon: 'flag', color: 'german', label: 'Wijtschate',
        note: "The BEF's front ends opposite it, November 1914" },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync('content/ww1-west-1914-1915/.plan/060-flanders/text.yaml', 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no plan for ' + id);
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
  if (m.note.length > 60) throw new Error('note too long: ' + id + ' (' + m.note.length + ')');
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Flanders"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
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
console.log('section 060: wrote', pages.length, 'pages');
