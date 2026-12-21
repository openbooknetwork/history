// Writes the page files and markers of section 060, monastir. Run from the repo root:
//   node content/ww1-south-1914-1918/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-south-1914-1918/.plan/060-monastir/{pages,map}.yaml. The plan gives no routes.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-south-1914-1918/pages/060-monastir';
const HEAD = '# Written by content/ww1-south-1914-1918/.plans/pages060.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places. Where a Wikipedia article gives coordinates, they are its own; the rest say what they are drawn from.
const P = {
  monastir: [21.335, 41.032],     // Bitola, Wikipedia
  kaymakchalan: [21.789, 40.931], // Kajmakčalan, Wikipedia
  florina: [21.40, 40.783],       // Florina, Wikipedia
  gornichevo: [21.683, 40.783],   // Kella, Florina (before 1926 Gornichevo), Wikipedia
  kenali: [21.455, 40.925],       // Kremenica, North Macedonia (formerly Kenali): OpenStreetMap's outline of the village
  // reconstruction: the sources place Hill 1050 "a few kilometres north" of Monastir on the line held from November
  // 1916; set on that line as zones.mjs draws it (MON_E), north of the town
  hill1050: [21.36, 41.12],
  // reconstruction: the bend of the Crna east of Monastir, where the line of zones.mjs (MON_E) crosses it; no article
  // gives a point for the bend
  crnaBend: [21.64, 41.12],
  gorizia: [13.617, 45.933],      // Gorizia, Wikipedia
  novaVas: [13.584, 45.843],      // Nova Vas, Miren-Kostanjevica, Wikipedia
  // reconstruction, as the plan says: the plateau's middle, between Monte San Michele (Wikipedia, 13.547 45.886) and
  // Nova Vas
  carso: [13.565, 45.865],
};

const FALLS = 'Cyril Falls, Military Operations: Macedonia, vol. 1 (1933)';
const GS = 'Gordon Gordon-Smith, From Serbia to Jugoslavia (1920)';
const VILLARI = 'Luigi Villari, The Macedonian Campaign (1922)';

// one id on two pages of different `when`: a label and no note
const monastir = { lnglat: P.monastir, icon: 'castle', label: 'Monastir' };

const pages = [
  { dir: '010-kaymakchalan', id: 'kaymakchalan',
    title: 'The Peak on the Old Border', date: '12 – 30 September 1916', when: ['1916-09-12', '1916-09-30'],
    bbox: [20.9, 40.55, 22.3, 41.35], battle: 'kaymakchalan-1916',
    zones: ['greece-1914', 'bulgaria-occupied-serbia-1915', 'albania-1915', 'bulgaria-1914',
      'austria-hungary-occupied-1916'],
    markers: {
      kaymakchalan: { lnglat: P.kaymakchalan, icon: 'mountain', color: 'serbia', label: 'Kaymakchalan',
        note: 'Serbians take the peak for good, 30 September 1916', rank: 2 },
      'florina-1916': { lnglat: P.florina, icon: 'flag', color: 'france', label: 'Florina',
        note: 'French and Russians take the town, September 1916' },
      gornichevo: { lnglat: P.gornichevo, icon: 'flag', color: 'serbia', label: 'Gornichevo',
        note: 'Serbians take the village and 32 guns, 14 September 1916' },
      monastir,
    },
    sources: [
      `${FALLS}, ch. IX, The Progress of the Monastir Offensive.`,
      `${GS}, part II, ch. V, The Operations: The First Phase.`,
      `${VILLARI}, ch. II, Operations in the Summer and Autumn of 1916.`,
      'Wikipedia, "Battle of Kaymakchalan".',
      'Wikipedia, "Monastir offensive", Opening phase.',
    ] },
  { dir: '020-the-carso-in-autumn', id: 'the-carso-in-autumn',
    title: 'Autumn on the Carso', date: '14 September – 4 November 1916', when: ['1916-09-14', '1916-11-04'],
    bbox: [13.25, 45.7, 13.95, 46.1],
    zones: ['italy-1914', 'austria-hungary-1914'],
    markers: {
      'gorizia-autumn-1916': { lnglat: P.gorizia, icon: 'castle', color: 'italy', label: 'Gorizia',
        note: 'Second Army attacks east of the town, 1 November 1916' },
      'nova-vas': { lnglat: P.novaVas, icon: 'crosshair', color: 'austria-hungary', label: 'Nova Vas',
        note: 'Seventh Battle strikes toward the village, September 1916' },
      'carso-autumn-1916': { lnglat: P.carso, icon: 'mountain', color: 'italy', label: 'the Carso',
        note: 'Third Army gains a little ground, September to November 1916' },
    },
    sources: [
      'James E. Edmonds and H. R. Davies, Military Operations: Italy 1915-1919 (1949), ch. II, The Autumn Offensive, 14th September-4th November 1916.',
      'Alessandro Salvador, "Isonzo, Battles of", 1914-1918-online.',
      'Filippo Cappellano, "Warfare 1914-1918 (Italy)", 1914-1918-online.',
      'Wikipedia, "Seventh Battle of the Isonzo", "Eighth Battle of the Isonzo" and "Ninth Battle of the Isonzo".',
    ] },
  { dir: '030-monastir', id: 'monastir',
    title: 'Monastir', date: '19 November – 11 December 1916', when: ['1916-11-19', '1916-12-11'],
    bbox: [20.95, 40.75, 21.95, 41.35], battle: 'monastir-1916',
    zones: ['serbia-monastir-1916', 'bulgaria-occupied-serbia-1916', 'greece-1914', 'albania-1915',
      'austria-hungary-occupied-1916'],
    markers: {
      monastir,
      kenali: { lnglat: P.kenali, icon: 'shield', color: 'france', label: 'Kenali',
        note: 'Bulgarians leave the Kenali line, mid-November 1916' },
      'crna-bend': { lnglat: P.crnaBend, icon: 'mountain', color: 'serbia', label: 'the Crna Bend',
        note: 'Serbians take height after height, November 1916' },
      'hill-1050': { lnglat: P.hill1050, icon: 'mountain', color: 'bulgaria', label: 'Hill 1050',
        note: 'Last Allied attacks fail, 10 and 11 December 1916' },
    },
    sources: [
      `${FALLS}, ch. IX, The Progress of the Monastir Offensive, and ch. XI, The End of the Monastir Offensive.`,
      `${VILLARI}, ch. II, Operations in the Summer and Autumn of 1916.`,
      `${GS}, part II, ch. VIII, The Second Phase of the Operations: The Capture of Monastir.`,
      'Dmitar Tasić, "Warfare 1914-1918 (South East Europe)", 1914-1918-online.',
      'Wikipedia, "Monastir offensive".',
    ] },
];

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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Monastir"\n');
// The markers that two pages of the section show, written into the story's shared/markers.yaml. The file is shared
// with the other sections, each in a block between `# --- <nnn> <id> ---` and `# --- end <nnn> ---`: this script
// replaces the block of 060 alone, and every other block stays.
const SHARED = ['monastir'];
{
  const file = 'content/ww1-south-1914-1918/shared/markers.yaml';
  let text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  text = text.replace(/# monastir: written by [^\n]*\nmonastir:\n(?:  .*\n)*/, ''); // the form of a first run
  const block = '# --- 060 monastir ---\n' +
    SHARED.map(id => yamlMarker(id, pages.map(p => p.markers[id]).find(Boolean))).join('') + '# --- end 060 ---\n';
  const re = /^# --- 060 monastir ---\n[\s\S]*?^# --- end 060 ---\n/m;
  text = re.test(text) ? text.replace(re, block) : text + block;
  fs.writeFileSync(file, text);
}
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: { from: ${p.when[0]}, to: ${p.when[1]} }\n` +
    `bbox: [${p.bbox.join(', ')}]\nzones: [${p.zones.join(', ')}]\nroutes: []\n` +
    `markers: [${Object.keys(p.markers).join(', ')}]\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + p.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  // a marker id is defined once in the story: one that two pages show goes to shared/markers.yaml
  const own = Object.entries(p.markers).filter(([id]) => !SHARED.includes(id));
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + own.map(([id, m]) => yamlMarker(id, m)).join(''));
}
console.log('section 060: wrote', pages.length, 'pages');
