// Writes the page files and markers of section 010, the-withdrawal. Run from the repo root:
//   node content/ww1-west-1917/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1917/.plan/010-the-withdrawal/{pages,map,text}.yaml. The zones are the map
// keeper's (content/ww1-west-1917/shared/zones/); this script draws none. No page has a route: map.yaml gives none,
// since no claim gives the stations of a march in the retreat, and the change of the zones shows the front moving.
// A marker that two pages of the section list is written once, to shared/markers.yaml (agents/pages.md, Zones and
// markers from page to page); that file is merged, so the markers of other sections stay as they are.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1917';
const SEC = `${STORY}/pages/010-the-withdrawal`;
const HEAD = '# Written by content/ww1-west-1917/.plans/pages010.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the towns' own coordinates, which agree with the "about" of each marker's `what` in map.yaml.
const P = {
  chantilly: [2.471, 49.194], arras: [2.778, 50.291], bapaume: [2.850, 50.103], noyon: [2.999, 49.581],
  saintQuentin: [3.287, 49.847], soissons: [3.324, 49.381],
  serre: [2.661, 50.103], miraumont: [2.732, 50.092], warlencourt: [2.786, 50.083],
  // Bois Loupart, between Grévillers and Achiet-le-Petit, north-west of Bapaume (map.yaml: about 50.09 N 2.79 E)
  loupartWood: [2.785, 50.094],
  ham: [3.073, 49.747], peronne: [2.933, 49.932], lassigny: [2.844, 49.588], nesle: [2.911, 49.759],
  crouy: [3.358, 49.403], savy: [3.188, 49.835], epehy: [3.130, 50.000], croisilles: [2.880, 50.200],
  bullecourt: [2.928, 50.192],
};

// A marker's color: the family of the army whose event the note tells, or of the state that holds the place.
// A marker that pages of different `when` share (arras, bapaume, noyon, saint-quentin) has a label, no note and
// no color, and is defined once, in shared/markers.yaml: ids are global in a story, and the engine reads one id once.
const M = {
  chantilly: { lnglat: P.chantilly, icon: 'handshake', color: 'french', label: 'Chantilly',
    note: 'Allies agree to attack again in 1917, 15–16 Nov 1916' },
  arras: { lnglat: P.arras, icon: 'landmark', label: 'Arras' },
  bapaume: { lnglat: P.bapaume, icon: 'landmark', label: 'Bapaume' },
  noyon: { lnglat: P.noyon, icon: 'landmark', label: 'Noyon' },
  'saint-quentin': { lnglat: P.saintQuentin, icon: 'landmark', label: 'Saint-Quentin' },
  soissons: { lnglat: P.soissons, icon: 'landmark', color: 'french', label: 'Soissons',
    note: 'The new line runs towards the Aisne here, winter 1916–17' },

  serre: { lnglat: P.serre, icon: 'flag', color: 'british', label: 'Serre',
    note: 'Found abandoned by the Germans, 24 Feb 1917' },
  miraumont: { lnglat: P.miraumont, icon: 'flag', color: 'british', label: 'Miraumont',
    note: 'Given up by the Germans, 22–24 Feb 1917' },
  warlencourt: { lnglat: P.warlencourt, icon: 'flag', color: 'british', label: 'Warlencourt',
    note: 'Given up by the Germans, 22–24 Feb 1917' },
  'loupart-wood': { lnglat: P.loupartWood, icon: 'flag', color: 'british', label: 'Loupart Wood',
    note: 'Germans slip away from it, 11 March 1917', rank: 1 },
  ham: { lnglat: P.ham, icon: 'house', color: 'german', label: 'Ham',
    note: 'Left standing by Alberich, March 1917' },
  'noyon-spared': { lnglat: P.noyon, icon: 'house', color: 'german', label: 'Noyon',
    note: 'Left standing by Alberich, March 1917' },

  'bapaume-entered': { lnglat: P.bapaume, icon: 'flag', color: 'british', image: 'bapaume-march-1917',
    label: 'Bapaume', note: 'Australians enter the burning town, 17 March 1917', rank: 1 },
  peronne: { lnglat: P.peronne, icon: 'flag', color: 'british', image: 'peronne-march-1917', label: 'Péronne',
    note: 'British troops reach it, 17–18 March 1917' },
  lassigny: { lnglat: P.lassigny, icon: 'flag', color: 'french', label: 'Lassigny',
    note: 'French troops enter it, March 1917' },
  nesle: { lnglat: P.nesle, icon: 'handshake', color: 'british', label: 'Nesle',
    note: 'British and French patrols meet, by 18 March 1917' },
  crouy: { lnglat: P.crouy, icon: 'flag', color: 'french', label: 'Crouy',
    note: 'French find the German trenches empty, 17 March 1917' },

  'saint-quentin-april': { lnglat: P.saintQuentin, icon: 'swords', color: 'french', label: 'Saint-Quentin',
    note: 'French Third Army attacks west of it, 1–4 April 1917' },
  savy: { lnglat: P.savy, icon: 'flag', color: 'british', label: 'Savy',
    note: 'British take it house by house, early April 1917' },
  epehy: { lnglat: P.epehy, icon: 'flag', color: 'british', label: 'Épehy',
    note: 'British take it, 28 March – 1 April 1917' },
  croisilles: { lnglat: P.croisilles, icon: 'flag', color: 'british', label: 'Croisilles',
    note: 'British take it, 2 April 1917' },
  bullecourt: { lnglat: P.bullecourt, icon: 'castle', color: 'german', label: 'Bullecourt',
    note: 'Village of the new line, shelled from 20 March 1917', rank: 1 },
  'arras-guns': { lnglat: P.arras, icon: 'flame', color: 'british', image: 'british-howitzer-arras', label: 'Arras',
    note: 'British bombardment opens, 4 April 1917' },
};

const BEAN = 'C. E. W. Bean, The Official History of Australia in the War of 1914–1918, vol. IV, The A.I.F. in France: 1917 (1933)';
const LEMO = 'Manfred Wichmann, "Die Siegfriedstellung", LeMO, Deutsches Historisches Museum (2000).';
const NAM = 'National Army Museum, "1917: Year of stalemate".';
const W = t => `Wikipedia, "${t}".`;

const pages = [
  { dir: '010-the-plans-for-1917', title: 'Two Plans for 1917', date: 'February 1917', when: '1917-02-01',
    bbox: [1.9, 48.95, 4.0, 50.55],
    zones: ['german-feb-1917', 'french-feb-1917', 'belgian-1917', 'britain-1917', 'neutral-1917'],
    markers: ['chantilly', 'arras', 'bapaume', 'noyon', 'saint-quentin', 'soissons'],
    sources: [`${BEAN}, ch. I and III.`, LEMO, W('Hindenburg Line'), W('Operation Alberich'), W('Robert Nivelle'),
      W('Western Front (World War I)')] },
  { dir: '020-alberich-and-the-ancre', title: 'Alberich and the Ancre', date: '9 February – 15 March 1917',
    when: '1917-02-09',
    // Framed close on the Ancre from Serre to Bapaume, with Ham and Noyon still in the laptop frame, so the labels of
    // Miraumont and Loupart Wood stand apart (map auditor, review 1). Warlencourt, 1.2 km from Loupart Wood, waits under
    // it in any frame that keeps Noyon: the text links it.
    bbox: [2.62, 49.565, 3.1, 50.115],
    zones: ['german-ancre-1917', 'french-ancre-1917', 'belgian-1917', 'britain-1917', 'neutral-1917'],
    markers: ['serre', 'miraumont', 'warlencourt', 'loupart-wood', 'bapaume', 'ham', 'noyon-spared'],
    sources: [`${BEAN}, ch. III to V.`, LEMO, W('Operation Alberich'), W('Hindenburg Line')] },
  { dir: '030-the-retreat-to-the-siegfried-position', title: 'Back to the New Line', date: '16 – 20 March 1917',
    when: '1917-03-16', bbox: [2.4, 49.25, 3.7, 50.35],
    zones: ['german-march-1917', 'french-march-1917', 'belgian-1917', 'britain-1917', 'neutral-1917'],
    markers: ['bapaume-entered', 'peronne', 'lassigny', 'nesle', 'noyon', 'crouy', 'saint-quentin'],
    sources: [`${BEAN}, ch. III, V and VIII.`, LEMO, NAM, W('Hindenburg Line'), W('Operation Alberich'),
      W('Second Battle of the Aisne'), W('Western Front (World War I)'),
      W('Operations on the Ancre, January–March 1917')] },
  { dir: '040-on-the-eve-of-arras', title: 'On the Eve of Arras', date: 'Late March – 6 April 1917',
    when: '1917-04-01', bbox: [2.5, 49.7, 3.5, 50.4],
    zones: ['german-siegfried-1917', 'french-siegfried-1917', 'belgian-1917', 'britain-1917', 'neutral-1917'],
    markers: ['saint-quentin-april', 'savy', 'epehy', 'croisilles', 'bullecourt', 'arras-guns'],
    sources: [`${BEAN}, ch. VIII.`, NAM,
      'Eric B. Setzekorn, Joining the Great War, April 1917–April 1918, U.S. Army Center of Military History (2017).',
      W('Hindenburg Line'), W('Nivelle offensive'), W('Battle of Arras (1917)'), W('Second Battle of the Aisne')] },
];

const list = a => `[${a.join(', ')}]`;
const markerYaml = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, `${HEAD}title: "The Withdrawal"\n`);
const count = new Map();
for (const p of pages) for (const id of p.markers) count.set(id, (count.get(id) || 0) + 1);
const shared = [...count].filter(([, n]) => n > 1).map(([id]) => id);
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = `${HEAD}title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n`;
  y += `zones: ${list(p.zones)}\nroutes: []\nmarkers: ${list(p.markers)}\nsources:\n`;
  y += p.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(path.join(dir, 'page.yaml'), y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + p.markers.filter(id => !shared.includes(id)).map(id => markerYaml(id, M[id])).join(''));
}
const sfile = `${STORY}/shared/markers.yaml`;
const text = fs.existsSync(sfile) ? fs.readFileSync(sfile, 'utf8') : '';
// Each entry keeps the comment lines above it (its lead), so the notes of other sections stay where they stand.
const merged = new Map();
let lead = '', cur = null;
for (const line of text.split('\n')) {
  const m = line.match(/^([^\s#][^:]*):\s*$/);
  if (m) { cur = { lead, body: line + '\n' }; merged.set(m[1].trim(), cur); lead = ''; }
  else if (line.startsWith('#') || (!cur && line.trim())) lead += line + '\n';
  else if (line.trim() && cur) cur.body += line + '\n';
}
const tail = lead;
for (const id of shared) {
  const e = merged.get(id);
  merged.set(id, { lead: e ? e.lead : '', body: markerYaml(id, M[id]) });
}
fs.mkdirSync(path.dirname(sfile), { recursive: true });
const out = [...merged.values()].map(e => e.lead + e.body).join('') + tail;
fs.writeFileSync(sfile, (text.trim() ? '' : '# Markers that more than one page shows.\n') + out);
console.log(`wrote ${pages.length} pages in ${SEC}`);
