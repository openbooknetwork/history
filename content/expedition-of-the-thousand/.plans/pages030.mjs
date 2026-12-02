// Writes the page files, routes and markers of section 030, palermo. Run from the repo root:
//   node content/expedition-of-the-thousand/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/expedition-of-the-thousand/.plan/030-palermo/{pages,map}.yaml. Every route is a
// reconstruction: the sources name the stations and draw no road, and the comment over each says what the line
// follows. The phase pages of palermo-1860 (021 to 024) are the battle implementor's, so the numbers leave a gap.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/expedition-of-the-thousand/pages/030-palermo';
const HEAD = '# Written by content/expedition-of-the-thousand/.plans/pages030.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, [lon, lat]. Those the plan's markers give are as given there; the stations of the routes are the towns of
// today, and the comments say where a point is placed by inference.
const P = {
  calatafimi: [12.864, 37.915], alcamo: [12.964, 37.978], partinico: [13.118, 38.046], borgetto: [13.144, 38.048],
  // the camp of Renda, on the high road from Borgetto up to Monreale, where it crosses the ridge
  renda: [13.21, 38.056],
  altofonte: [13.296, 38.044], piana: [13.284, 37.995], corleone: [13.301, 37.813], marineo: [13.415, 37.951],
  misilmeri: [13.449, 38.033], gibilrossa: [13.415, 38.066], monreale: [13.292, 38.081],
  // the Rebottone heights: no source gives the pass's place, so the point is set above Altofonte, to its south-west
  rebottone: [13.272, 38.026],
  // the bend of the feint: no source says where Garibaldi left the Corleone road, so a few kilometres south of Piana
  bend: [13.29, 37.962],
  // Palermo and its plain
  ciaculli: [13.405, 38.085], favara: [13.389, 38.098], scaffa: [13.383, 38.104],
  ammiraglio: [13.377, 38.109], portaTermini: [13.370, 38.114], fieraVecchia: [13.367, 38.114],
  pretoria: [13.362, 38.116], royalPalace: [13.353, 38.111], castellammare: [13.367, 38.124],
  botanical: [13.372, 38.112], mole: [13.368, 38.130], quattroVenti: [13.355, 38.140], syracuse: [15.293, 37.059],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const TREVELYAN = 'G. M. Trevelyan, Garibaldi and the Thousand (May 1860) (Longmans, 1909), ch. XV–XVII and App. P.';
const GARIBALDI = 'G. Garibaldi, Autobiography, tr. A. Werner, vol. 2, 1849–1872 (Smith and Innes, 1889), ch. VII–VIII.';
const THAYER = 'W. R. Thayer, The Life and Times of Cavour, vol. 2 (Houghton Mifflin, 1911), ch. XXX.';
const FRANCI = "G. delli Franci, Cronica della campagna d'autunno del 1860 (Naples, 1870), cap. VII.";
const MUNDY = 'R. Mundy, H.M.S. Hannibal at Palermo and Naples (Murray, 1863).';
const KING = 'Bolton King, A History of Italian Unity 1814–1871, vol. 2 (Nisbet, 1899), Garibaldi in Sicily.';

const pages = [
  { dir: '010-the-feint-and-the-pass', id: 'the-feint-and-the-pass',
    title: 'The Feint and the Pass', date: '17–26 May 1860', when: '1860-05-17',
    bbox: [12.75, 37.74, 13.6, 38.2],
    zones: ['two-sicilies-1859'],
    // the march to Altofonte, von Mechel's attacks of 21 and 24 May, then the feint and Orsini's column, which part
    // at Piana on 24 May and go at once, so they draw together
    routes: ['thousand-1860-to-parco', 'mechel-1860-corleone', ['thousand-1860-feint', 'orsini-1860-corleone']],
    routeFiles: {
      // the high road by Alcamo, Partinico and Borgetto up to Renda; the night march from Renda to Altofonte went by
      // a mountain track no source draws, so that leg runs straight over the hills
      'thousand-1860-to-parco': route('thousand-1860-to-parco',
        'Garibaldi and the Thousand march from Calatafimi to Altofonte, 17–22 May 1860', 'garibaldi',
        [P.calatafimi, [12.91, 37.95], P.alcamo, [13.04, 38.015], P.partinico, P.borgetto, [13.18, 38.055], P.renda,
          [13.255, 38.05], P.altofonte]),
      // from Monreale over the head waters of the Oreto to the Rebottone heights, then after Orsini by Piana down
      // the Corleone road, ending at Corleone, the last place two sources agree on
      'mechel-1860-corleone': route('mechel-1860-corleone',
        "Von Mechel's column moves from Monreale after Orsini to Corleone, 21–27 May 1860", 'two-sicilies',
        [P.monreale, [13.285, 38.055], P.rebottone, P.piana, P.bend, [13.297, 37.905], [13.302, 37.855], P.corleone],
        { offset: -5 }),
      // from the camp down to Piana, south on the Corleone road to the unplaced bend, then east by Marineo and
      // Misilmeri up to the pass, each leg the shortest way over the hills
      'thousand-1860-feint': route('thousand-1860-feint',
        'Garibaldi and the Thousand go by Piana and Marineo to Gibilrossa, 24–26 May 1860', 'garibaldi',
        [P.altofonte, [13.29, 38.02], P.piana, P.bend, [13.35, 37.955], P.marineo, [13.435, 37.99], P.misilmeri,
          [13.43, 38.05], P.gibilrossa]),
      // the road of today between the two towns; the flight beyond Corleone is not drawn (030.61, Trevelyan alone)
      'orsini-1860-corleone': route('orsini-1860-corleone',
        "Orsini's column takes the guns and the wounded down the Corleone road, 24–27 May 1860", 'garibaldi',
        [P.piana, P.bend, [13.297, 37.905], [13.302, 37.855], P.corleone], { offset: 5 }),
    },
    markers: {
      parco: { lnglat: P.altofonte, icon: 'tent', color: 'garibaldi', label: 'Altofonte', rank: 1,
        note: 'The Thousand camp above the town, 22 May 1860' },
      'piana-dei-greci': { lnglat: P.piana, icon: 'flag', color: 'garibaldi', label: 'Piana degli Albanesi', rank: 2,
        note: 'The Thousand fall back here and split, 24 May 1860' },
      corleone: { lnglat: P.corleone, icon: 'swords', color: 'two-sicilies', label: 'Corleone',
        note: "Orsini's column caught by von Mechel, 27 May 1860" },
      marineo: { lnglat: P.marineo, icon: 'tent', color: 'garibaldi', label: 'Marineo',
        note: 'The Thousand rest here, morning of 25 May 1860' },
      misilmeri: { lnglat: P.misilmeri, icon: 'flag', color: 'garibaldi', label: 'Misilmeri', rank: 1,
        note: "Garibaldi's council resolves on Palermo, 26 May 1860" },
      gibilrossa: { lnglat: P.gibilrossa, icon: 'mountain', color: 'garibaldi', label: 'Gibilrossa', rank: 2,
        image: 'gibilrossa-monument-533d5e',
        note: "La Masa's squadre join; the descent starts, 26 May 1860" },
    },
    sources: [TREVELYAN, GARIBALDI, THAYER, FRANCI, MUNDY] },
  { dir: '020-into-palermo', id: 'into-palermo',
    title: 'Into Palermo', date: '27–30 May 1860', when: '1860-05-27',
    bbox: [13.33, 38.05, 13.45, 38.135], battle: 'palermo-1860',
    zones: ['two-sicilies-1859'],
    routes: ['thousand-1860-into-palermo', 'mechel-1860-into-palermo'],
    routeFiles: {
      // the foot-track from the pass down to the plain at Ciaculli, then the old roads of the plain by La Favara and
      // the Scaffa to the bridge and the gate, and the Via Garibaldi to the two piazzas; no source draws the line
      'thousand-1860-into-palermo': route('thousand-1860-into-palermo',
        'Garibaldi and the Thousand come down from Gibilrossa into Palermo, 26–27 May 1860', 'garibaldi',
        [P.gibilrossa, [13.412, 38.074], P.ciaculli, [13.397, 38.092], P.favara, P.scaffa, P.ammiraglio,
          [13.374, 38.112], P.portaTermini, P.fieraVecchia, [13.364, 38.1155], P.pretoria]),
      // the few hundred metres from the camp by the Botanical Garden to the gate and the Fiera Vecchia
      'mechel-1860-into-palermo': route('mechel-1860-into-palermo',
        "Von Mechel's column forces its way in by the Porta Termini, 30 May 1860", 'two-sicilies',
        [P.botanical, [13.371, 38.113], P.portaTermini, P.fieraVecchia], { offset: 5 }),
    },
    markers: {
      'ponte-dell-ammiraglio': { lnglat: P.ammiraglio, icon: 'landmark', color: 'garibaldi',
        label: "Ponte dell'Ammiraglio", image: 'ponte-dell-ammiraglio-bridge-0fb7ca',
        note: 'The Thousand carry the bridge at dawn, 27 May 1860' },
      'porta-termini': { lnglat: P.portaTermini, icon: 'door-open', color: 'garibaldi', label: 'Porta Termini', rank: 2,
        note: 'The Thousand break in at the gate, 27 May 1860' },
      'fiera-vecchia': { lnglat: P.fieraVecchia, icon: 'flag', color: 'garibaldi', label: 'Piazza Rivoluzione', rank: 1,
        note: "Garibaldi's first halt, about 4 a.m., 27 May 1860" },
      pretorio: { lnglat: P.pretoria, icon: 'flag', color: 'garibaldi', label: 'Piazza Pretoria',
        note: "Garibaldi's headquarters, 27–30 May 1860" },
      'royal-palace': { lnglat: P.royalPalace, icon: 'castle', color: 'two-sicilies', label: 'Royal Palace',
        note: "Lanza's troops are held round it, 27–30 May 1860" },
      castellammare: { lnglat: P.castellammare, icon: 'castle', color: 'two-sicilies', label: 'Castellammare fort',
        note: 'The fort shells the town, 27–30 May 1860' },
    },
    sources: [TREVELYAN, GARIBALDI, THAYER, FRANCI, MUNDY, KING] },
  { dir: '030-the-garrison-sails-away', id: 'the-garrison-sails-away',
    title: 'The Garrison Sails Away', date: '30 May – 19 June 1860', when: '1860-05-30',
    bbox: [12.3, 36.6, 15.75, 38.35],
    zones: ['garibaldi-sicily-june-1860', 'two-sicilies-june-1860'],
    routes: [],
    routeFiles: {},
    markers: {
      'palermo-harbour': { lnglat: P.mole, icon: 'ship', color: 'two-sicilies', label: 'Mole of Palermo', rank: 2,
        note: 'About 20,000 Bourbon soldiers embark, 7–19 June 1860' },
      'quattro-venti': { lnglat: P.quattroVenti, icon: 'tent', color: 'two-sicilies', label: 'Quattro Venti', rank: 1,
        note: 'Bourbon troops camp to wait for ships, June 1860' },
      'castellammare-handover': { lnglat: P.castellammare, icon: 'castle', color: 'garibaldi',
        label: 'Castellammare fort', rank: 3, image: 'castello-a-mare-palermo-f8f6ae',
        note: 'The garrison marches out, prisoners freed, 19 June 1860' },
      'syracuse-fort': { lnglat: P.syracuse, icon: 'castle', color: 'two-sicilies', label: 'Syracuse',
        note: 'Its fort still holds for Francis II, June 1860' },
    },
    sources: [MUNDY, TREVELYAN, GARIBALDI, THAYER, FRANCI, KING] },
];

const flow = v => Array.isArray(v) ? `[${v.map(flow).join(', ')}]` : v;

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), `${HEAD}title: "Palermo"\n`);
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const lines = [HEAD.trimEnd(), `title: ${q(p.title)}`, `date: ${q(p.date)}`, `when: ${p.when}`,
    `bbox: [${p.bbox.join(', ')}]`, `zones: ${flow(p.zones)}`, `routes: ${flow(p.routes)}`,
    `markers: [${Object.keys(p.markers).join(', ')}]`];
  if (p.battle) lines.push(`battle: ${p.battle}`);
  lines.push('sources:', ...p.sources.map(s => `  - ${q(s)}`));
  fs.writeFileSync(path.join(dir, 'page.yaml'), lines.join('\n') + '\n');
  const routes = path.join(dir, 'routes');
  fs.rmSync(routes, { recursive: true, force: true });
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(routes);
  for (const [id, f] of Object.entries(p.routeFiles)) fs.writeFileSync(path.join(routes, `${id}.geojson`), JSON.stringify(f, null, 1) + '\n');
  const m = Object.entries(p.markers).map(([id, v]) => {
    const parts = [`lnglat: [${v.lnglat.join(', ')}]`, `icon: ${v.icon}`, `color: ${v.color}`, `label: ${q(v.label)}`];
    if (v.image) parts.push(`image: ${v.image}`);
    parts.push(`note: ${q(v.note)}`);
    if (v.rank) parts.push(`rank: ${v.rank}`);
    return `${id}:\n${parts.map(s => `  ${s}`).join('\n')}`;
  });
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + m.join('\n') + '\n');
  for (const [id, v] of Object.entries(p.markers)) {
    if (v.label.length > 30 || v.note.length > 60) console.log(`too long: ${id} label ${v.label.length} note ${v.note.length}`);
  }
}
console.log(`wrote ${pages.length} pages in ${SEC}`);
