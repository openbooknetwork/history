// Writes the page files and markers of section 080, caporetto. Run from the repo root:
//   node content/ww1-south-1914-1918/.plans/pages080.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-south-1914-1918/.plan/080-caporetto/{pages,map}.yaml. The three phase pages of
// Caporetto, 020 to 040, are the battle implementor's: this script leaves their numbers free. The plan gives no
// routes.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-south-1914-1918/pages/080-caporetto';
const HEAD = '# Written by content/ww1-south-1914-1918/.plans/pages080.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their Wikipedia articles (English, else Italian), read 20 December 2026.
const P = {
  caporetto: [13.578, 46.246],          // "Kobarid"
  plezzo: [13.5522, 46.3378],           // "Bovec"
  tolmino: [13.7352, 46.1857],          // "Tolmin"
  peschiera: [10.6833, 45.4333],        // "Peschiera del Garda"
  mantua: [10.7917, 45.1564],           // "Mantua"
  mincio: [10.9819, 45.0711],           // "Mincio", the point of the article, at its mouth in the Po
  piave: [12.7282, 45.5293],            // "Piave (river)", the point of the article, near its mouth
  monteGrappa: [11.7992, 45.8733],      // "Monte Grappa"
  monteTomba: [11.8933, 45.8874],       // it: "Monte Tomba"
  // it: "Melette" gives no coordinates; it names Monte Fior, 1824 m, as the highest summit of the group, and the
  // marker stands on the coordinates of it: "Monte Fior".
  melette: [11.5967, 45.92],
  zenson: [12.5, 45.6833],              // "Zenson di Piave"
};

const SRC = {
  grilliniCap: 'Anna Grillini, "Caporetto, Battle of", 1914-1918-online.',
  grilliniCad: 'Anna Grillini, "Cadorna, Luigi", 1914-1918-online.',
  cappellano: 'Filippo Cappellano, "Warfare 1914-1918 (Italy)", 1914-1918-online.',
  marcuzzi: 'Stefano Marcuzzi, "Piave, Battles of", 1914-1918-online.',
  edmonds: 'James E. Edmonds and H. R. Davies, Military Operations: Italy 1915-1919 (1949).',
  rauchensteiner: 'Manfried Rauchensteiner, The First World War and the End of the Habsburg Monarchy (2014).',
  lemo: 'Deutsches Historisches Museum, LeMO: the breakthrough to the Piave, 1917.',
  wCaporetto: 'Wikipedia, "Battle of Caporetto".',
  wDiaz: 'Wikipedia, "Armando Diaz".',
  wCadorna: 'Wikipedia, "Luigi Cadorna".',
  wGrappa: 'Wikipedia, "First Battle of Monte Grappa".',
  wPiave1: 'Wikipedia, "First Battle of the Piave River".',
};

// One id, one marker: the Piave stands on two pages of different `when`, with its label and no note.
// harita takes a marker id once in the whole story, so it goes into shared/markers.yaml, in a block of this
// section's own, the form section 010 began: this script replaces only the lines between its two block marks.
const piave = { lnglat: P.piave, icon: 'waves', label: 'the Piave', rank: 1, shared: true };

const pages = [
  { dir: '010-caporetto-eve',
    title: 'Caporetto: The Eve', date: '24 October 1917', when: '1917-10-24',
    bbox: [12.9, 45.75, 14.1, 46.55], battle: 'caporetto-1917',
    zones: ['austria-hungary-1914', 'italy-1914'],
    routes: [],
    markers: {
      caporetto: { lnglat: P.caporetto, icon: 'flag', color: 'italy', label: 'Caporetto',
        note: 'The front breaks here, 24 October 1917', rank: 3 },
      plezzo: { lnglat: P.plezzo, icon: 'cloud', color: 'austria-hungary', label: 'Plezzo',
        note: 'Gas fired on the Italian lines, 02:00, 24 October 1917', rank: 2 },
      tolmino: { lnglat: P.tolmino, icon: 'flag', color: 'austria-hungary', label: 'Tolmino',
        note: 'Bridgehead of the main attack, 24 October 1917', rank: 2 },
    },
    sources: [SRC.grilliniCap, SRC.edmonds, SRC.rauchensteiner, SRC.cappellano, SRC.lemo, SRC.wCaporetto] },
  { dir: '050-diaz-takes-command',
    title: 'Diaz Takes Command', date: '8 – 9 November 1917', when: '1917-11-08', until: '1917-11-09',
    bbox: [9.9, 44.85, 13.0, 46.25],
    zones: ['austria-hungary-1914', 'italy-1914'],
    routes: [],
    markers: {
      peschiera: { lnglat: P.peschiera, icon: 'handshake', color: 'italy', label: 'Peschiera',
        note: "Allies press for Cadorna's removal, 8 November 1917", rank: 2 },
      mantua: { lnglat: P.mantua, icon: 'tent', color: 'italy', label: 'Mantua', image: 'british-troops-italy-1917',
        note: 'British XIV Corps ordered to gather here, 10 November 1917', rank: 2 },
      mincio: { lnglat: P.mincio, icon: 'waves', color: 'italy', label: 'the Mincio',
        note: 'British and French divisions gather behind it, November 1917', rank: 1 },
      piave,
    },
    sources: [SRC.grilliniCad, SRC.grilliniCap, SRC.marcuzzi, SRC.edmonds, SRC.rauchensteiner, SRC.wDiaz,
      SRC.wCadorna, SRC.wCaporetto] },
  { dir: '060-monte-grappa',
    title: 'Monte Grappa and the Piave', date: '11 November – 23 December 1917', when: '1917-11-11',
    until: '1917-12-23',
    bbox: [11.2, 45.4, 12.8, 46.2], battle: 'monte-grappa-1917',
    zones: ['austria-hungary-1914', 'italy-1917', 'austria-hungary-occupied-venetia'],
    routes: [],
    markers: {
      'monte-grappa': { lnglat: P.monteGrappa, icon: 'mountain', color: 'italy', label: 'Monte Grappa',
        note: "Krauss's attack begins, 13 November 1917", rank: 3 },
      'monte-tomba': { lnglat: P.monteTomba, icon: 'mountain', color: 'germany', label: 'Monte Tomba',
        note: 'Taken by German assault troops, 22 November 1917', rank: 2 },
      'the-melette': { lnglat: P.melette, icon: 'mountain', color: 'austria-hungary', label: 'the Melette',
        note: 'Taken by the Austro-Hungarians, 4 – 5 December 1917', rank: 2 },
      zenson: { lnglat: P.zenson, icon: 'flag', color: 'austria-hungary', label: 'Zenson',
        note: 'Austro-Hungarian bridgehead, night of 12 to 13 November 1917', rank: 2 },
      piave,
    },
    sources: [SRC.marcuzzi, SRC.edmonds, SRC.rauchensteiner, SRC.cappellano, SRC.wGrappa, SRC.wPiave1] },
];

const yamlMarker = (id, m) => {
  const lines = [`${id}:`, `  lnglat: [${m.lnglat.join(', ')}]`, `  icon: ${m.icon}`];
  if (m.color) lines.push(`  color: ${m.color}`);
  if (m.image) lines.push(`  image: ${m.image}`);
  lines.push(`  label: ${q(m.label)}`);
  if (m.note) lines.push(`  note: ${q(m.note)}`);
  if (m.rank) lines.push(`  rank: ${m.rank}`);
  return lines.join('\n');
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), `${HEAD}title: "Caporetto"\n`);
const shared = new Map();
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  for (const m of Object.values(p.markers)) {
    if (m.label.length > 30) throw new Error(`label too long: ${m.label}`);
    if (m.note && m.note.length > 60) throw new Error(`note too long (${m.note.length}): ${m.note}`);
  }
  const when = p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when;
  const lines = [HEAD.trimEnd(), `title: ${q(p.title)}`, `date: ${q(p.date)}`, `when: ${when}`,
    `bbox: [${p.bbox.join(', ')}]`, `zones: [${p.zones.join(', ')}]`, `routes: [${p.routes.join(', ')}]`,
    `markers: [${Object.keys(p.markers).join(', ')}]`];
  if (p.battle) lines.push(`battle: ${p.battle}`);
  lines.push('sources:', ...p.sources.map(s => `  - ${q(s)}`));
  fs.writeFileSync(path.join(dir, 'page.yaml'), lines.join('\n') + '\n');
  const own = Object.entries(p.markers).filter(([, m]) => !m.shared);
  Object.entries(p.markers).filter(([, m]) => m.shared).forEach(([id, m]) => shared.set(id, m));
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + own.map(([id, m]) => yamlMarker(id, m)).join('\n') + '\n');
}
const SHARED = 'content/ww1-south-1914-1918/shared/markers.yaml';
const OPEN = '# --- 080 caporetto ---', CLOSE = '# --- end 080 ---';
const block = [OPEN, ...[...shared].map(([id, m]) => yamlMarker(id, m)), CLOSE].join('\n');
const old = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
const at = old.indexOf(OPEN), end = old.indexOf(CLOSE);
const next = at >= 0 && end > at ? old.slice(0, at) + block + old.slice(end + CLOSE.length)
  : old + (old && !old.endsWith('\n') ? '\n' : '') + block + '\n';
fs.writeFileSync(SHARED, next);
console.log(`wrote ${pages.length} pages to ${SEC}`);
