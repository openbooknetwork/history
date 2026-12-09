// Writes the page files and markers of section 050, the-summer. Run from the repo root:
//   node content/ww1-verdun-and-the-somme/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-verdun-and-the-somme/.plan/050-the-summer/{pages,map,battles}.yaml. The section's
// pages draw no route. Every marker is `sourced`: it stands on the village, fort or town the plan names, at that
// place's own coordinates. The phase pages of somme-ridge-1916 (020-040) and somme-september-1916 (070-080) are the
// battle implementor's: the numbers between the pages here are theirs.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-verdun-and-the-somme';
const SEC = `${STORY}/pages/050-the-summer`;
const HEAD = '# Written by content/ww1-verdun-and-the-somme/.plans/pages050.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

const P = {
  // Each place but Longueval is the zone generator's (.plans/zones.mjs, P), so a marker stands on the side of the
  // front its zone puts it. Verdun, right bank: the fort south of the destroyed village of Fleury-devant-Douaumont
  fortSouville: [5.433, 49.179], fleury: [5.432, 49.195],
  // the Somme, the German second position of July; Longueval, which zones.mjs lacks, at the village
  pozieres: [2.725, 50.04], bazentinLePetit: [2.765, 50.042], longueval: [2.7972, 50.0283],
  // the Somme, September
  guillemont: [2.826, 50.016], ginchy: [2.835, 50.025], bouchavesnes: [2.922, 49.985], chilly: [2.77, 49.79],
  flers: [2.82, 50.055], courcelette: [2.745, 50.062],
  // OHL at Mézières, Charleville-Mézières today
  mezieres: [4.72, 49.76],
};

const pages = [
  { dir: '010-the-last-attack-at-verdun', id: 'the-last-attack-at-verdun',
    title: 'Fort Souville', date: '11 – 13 July 1916', when: '1916-07-11',
    bbox: [2.3, 48.9, 5.8, 50.35], battle: 'somme-ridge-1916',
    zones: ['german-1916-07-13', 'france-1916-07-13'],
    routes: [],
    markers: {
      'fort-souville-july': { lnglat: P.fortSouville, icon: 'castle', color: 'french', label: 'Fort Souville', rank: 1,
        note: 'German attack stopped at the fort, 11–12 July 1916' },
      'longueval': { lnglat: P.longueval, icon: 'house', color: 'german', label: 'Longueval', rank: 3,
        note: 'British face the German second line, 13 July 1916' },
      'bazentin-le-petit': { lnglat: P.bazentinLePetit, icon: 'house', color: 'german', label: 'Bazentin-le-Petit', rank: 2,
        note: 'In the German second line, 13 July 1916' },
      'pozieres': { lnglat: P.pozieres, icon: 'house', color: 'german', label: 'Pozières', rank: 1,
        note: 'German-held on the Albert–Bapaume road, July 1916' },
    } },
  { dir: '050-hindenburg-and-ludendorff', id: 'hindenburg-and-ludendorff',
    title: 'Hindenburg and Ludendorff', date: '29 August 1916', when: '1916-08-29',
    bbox: [1.9, 48.9, 5.9, 50.5],
    zones: ['german-1916-08-29', 'france-1916-08-29'],
    routes: [],
    markers: {
      'ohl-headquarters': { lnglat: P.mezieres, icon: 'landmark', color: 'german', label: 'Mézières',
        note: 'Hindenburg and Ludendorff take over OHL, 29 August 1916' },
      'fleury-august': { lnglat: P.fleury, icon: 'flag', color: 'french', label: 'Fleury',
        note: 'Retaken by the French, mid-August 1916' },
    } },
  { dir: '060-guillemont-ginchy-and-bouchavesnes', id: 'guillemont-ginchy-and-bouchavesnes',
    title: 'Guillemont, Ginchy and Bouchavesnes', date: '3 – 12 September 1916', when: '1916-09-03',
    bbox: [2.55, 49.74, 3.05, 50.13], battle: 'somme-september-1916',
    zones: ['german-1916-09-12', 'france-1916-09-12'],
    routes: [],
    markers: {
      'guillemont': { lnglat: P.guillemont, icon: 'flag', color: 'british', label: 'Guillemont', rank: 2,
        note: 'Taken by the British, 3 September 1916' },
      'ginchy': { lnglat: P.ginchy, icon: 'flag', color: 'british', label: 'Ginchy', rank: 1,
        note: 'Taken by the 16th (Irish) Division, 9 September 1916' },
      'bouchavesnes': { lnglat: P.bouchavesnes, icon: 'flag', color: 'french', label: 'Bouchavesnes', rank: 2,
        note: 'Taken by the French Sixth Army, 12 September 1916' },
      'chilly': { lnglat: P.chilly, icon: 'flag', color: 'french', label: 'Chilly',
        note: 'French Tenth Army attacks south of the Somme, 4 Sept 1916' },
      'flers': { lnglat: P.flers, icon: 'house', color: 'german', label: 'Flers', rank: 1,
        note: 'Behind the German third line, mid-September 1916' },
      'courcelette': { lnglat: P.courcelette, icon: 'house', color: 'german', label: 'Courcelette', rank: 1,
        note: 'German-held by the Albert–Bapaume road, September 1916' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/050-the-summer/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page ' + id + ' in text.yaml');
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
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Summer"\n');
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
}
console.log('section 050: wrote', pages.length, 'pages');
