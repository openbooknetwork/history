// Writes the page files, routes and markers of section 050, across-the-strait. Run from the repo root:
//   node content/expedition-of-the-thousand/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/expedition-of-the-thousand/.plan/050-across-the-strait/{pages,map,text}.yaml.
// The places stand on the coordinates of their articles (Wikipedia, or Wikidata where the article has none); the
// comment over each route says what its line between the plan's stations follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/expedition-of-the-thousand';
const SEC = `${STORY}/pages/050-across-the-strait`;
const HEAD = '# Written by content/expedition-of-the-thousand/.plans/pages050.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the coordinates of each place's article. Sbarre, a quarter of Reggio, has none: it stands on the high
// road at the south edge of the town. Porto Salvo is the beach by Melito, so it takes Melito's point.
const P = {
  giardini: [15.2707, 37.8363],        // en.wikipedia, Giardini Naxos
  melito: [15.7833, 37.9167],          // it.wikipedia, Melito di Porto Salvo
  capoArmi: [15.6839, 37.9517],        // wikidata Q2600167, Capo dell'Armi
  sbarre: [15.648, 38.090],            // no article point: the south edge of Reggio on the coast road
  reggio: [15.6619, 38.1114],          // en.wikipedia, Reggio Calabria
  faro: [15.6425, 38.2592],            // en.wikipedia, Torre Faro
  favazzina: [15.7564, 38.2597],       // wikidata Q18432481
  solano: [15.7999, 38.2574],          // wikidata Q18433260, Solano Inferiore
  villa: [15.6333, 38.2167],           // en.wikipedia, Villa San Giovanni
  piale: [15.6482, 38.2254],           // wikidata Q3901871
  nicotera: [15.9333, 38.55],          // it.wikipedia
  mileto: [16.0675, 38.6078],          // wikidata Q54720
  vibo: [16.0959, 38.6753],            // wikidata Q13625, Vibo Valentia (then Monteleone)
  tiriolo: [16.5083, 38.9458],         // en.wikipedia
  soveria: [16.3667, 39.0833],         // en.wikipedia, Soveria Mannelli
  cosenza: [16.25, 39.3],              // en.wikipedia
  castrovillari: [16.2, 39.8167],      // wikidata Q53857
  rotonda: [16.0333, 39.95],           // en.wikipedia, Rotonda, Basilicata
  sapri: [15.6333, 40.0667],           // it.wikipedia
  eboli: [15.0564, 40.6169],           // wikidata Q80933
  salerno: [14.7594, 40.6806],         // en.wikipedia
  vietri: [14.7278, 40.6722],          // wikidata Q81814
  naples: [14.2486, 40.8358],          // en.wikipedia, Naples
  gaeta: [13.5667, 41.2167],           // wikidata Q128089
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-the-crossing', id: 'the-crossing',
    title: 'Across the Strait', date: '18 – 21 August 1860', when: '1860-08-19',
    bbox: [15.1, 37.75, 16.0, 38.4], battle: 'reggio-1860',
    zones: ['garibaldi-sicily-1860', 'two-sicilies-mainland-1860'],
    routes: ['garibaldi-strait-1860', 'garibaldi-melito-reggio-1860', 'cosenz-strait-1860'],
    routeFiles: {
      // sourced ends; no source gives the course at sea, so the line runs straight across, south of Capo dell'Armi
      'garibaldi-strait-1860': route('Garibaldi sails from Giardini-Naxos to Porto Salvo, 18–19 August 1860', 'garibaldi',
        [[15.282, 37.836], [15.30, 37.842], [15.55, 37.88], [15.75, 37.905], P.melito]),
      // Trevelyan's stations, by the coast road: west from Melito round Capo dell'Armi, north by Sbarre into Reggio
      'garibaldi-melito-reggio-1860': route("Nino Bixio's column marches from Melito by Capo dell'Armi into Reggio, 20–21 August 1860", 'garibaldi',
        [[15.783, 37.93], [15.74, 37.937], [15.705, 37.955], [15.69, 37.966], [15.676, 37.99], [15.666, 38.03],
          [15.66, 38.06], P.sbarre, P.reggio]),
      // the Faro, the landing at Favazzina and the climb to Solano are sourced; the crossing is drawn straight out
      // into the Strait and along the Calabrian shore north of Scilla's headland, then up the hill to Solano
      'cosenz-strait-1860': route("Enrico Cosenz's boats cross from Torre Faro to Favazzina, and his men climb to Solano, 21 August 1860", 'garibaldi',
        [P.faro, [15.66, 38.27], [15.70, 38.278], [15.735, 38.274], P.favazzina, [15.775, 38.257], P.solano]),
    },
    markers: {
      'giardini-naxos': { lnglat: P.giardini, icon: 'sailboat', color: 'garibaldi', label: 'Giardini-Naxos',
        note: 'Garibaldi sails for Calabria, evening of 18 August 1860' },
      'melito': { lnglat: P.melito, icon: 'anchor', color: 'garibaldi', label: 'Melito di Porto Salvo',
        note: 'Garibaldi lands at Porto Salvo, 19 August 1860' },
      'reggio': { lnglat: P.reggio, icon: 'castle', color: 'garibaldi', label: 'Reggio Calabria',
        note: 'Garibaldi takes the town and its castle, 21 August 1860' },
      'faro-crossing': { lnglat: P.faro, icon: 'sailboat', color: 'garibaldi', label: 'Torre Faro',
        note: "Enrico Cosenz's boats cross to Calabria, 21 August 1860" },
      'favazzina': { lnglat: P.favazzina, icon: 'flag', color: 'garibaldi', label: 'Favazzina', rank: 1,
        image: 'cosenz-portrait-705077',
        note: "Enrico Cosenz's men land and climb to Solano, 21 August 1860" },
      'villa-san-giovanni': { lnglat: P.villa, icon: 'shield', color: 'two-sicilies', label: 'Villa San Giovanni',
        note: 'Fileno Briganti advances and falls back, 21 August 1860' },
    } },
  { dir: '020-up-calabria', id: 'up-calabria',
    title: 'The March up Calabria', date: '22 August – 5 September 1860', when: '1860-08-22',
    bbox: [15.4, 38.05, 16.9, 40.1],
    zones: ['garibaldi-calabria-1860', 'two-sicilies-calabria-lost-1860'],
    routes: ['ghio-retreat-1860', 'garibaldi-calabria-1860'],
    routeFiles: {
      // a reconstruction: the one high road north from Monteleone, inland of Pizzo and by Maida to Tiriolo, then
      // north-west over the hills to Soveria; Trevelyan gives the places, no source the road
      'ghio-retreat-1860': route("General Ghio's army falls back from Vibo Valentia to Soveria Mannelli, late August 1860", 'two-sicilies',
        [P.vibo, [16.17, 38.72], [16.24, 38.78], [16.33, 38.85], [16.42, 38.90], P.tiriolo, [16.46, 39.00],
          [16.41, 39.05], P.soveria]),
      // Trevelyan's stations; between them the trunk road: up the Tyrrhenian shore by Scilla, Bagnara, Palmi and
      // Rosarno to Nicotera, inland to Mileto and Monteleone, then Ghio's road to Soveria, the Crati valley to
      // Cosenza and Castrovillari, and over the Pollino pass to Rotonda. Drawn beside Ghio's line where they share it.
      'garibaldi-calabria-1860': route('Garibaldi travels from Villa San Giovanni by Cosenza to Rotonda, 22 August – 2 September 1860', 'garibaldi',
        [P.villa, [15.69, 38.24], [15.80, 38.275], [15.86, 38.355], [15.92, 38.43], [15.97, 38.49], P.nicotera,
          P.mileto, P.vibo, [16.17, 38.72], [16.24, 38.78], [16.33, 38.85], [16.42, 38.90], P.tiriolo,
          [16.46, 39.00], [16.41, 39.05], P.soveria, [16.31, 39.17], P.cosenza, [16.24, 39.45], [16.21, 39.62],
          P.castrovillari, [16.12, 39.88], P.rotonda], { offset: 5 }),
    },
    markers: {
      'piale': { lnglat: P.piale, icon: 'flag', color: 'garibaldi', label: 'Piale',
        note: 'Two Bourbon brigades lay down their arms, 23 August 1860' },
      'monteleone': { lnglat: P.vibo, icon: 'shield', color: 'two-sicilies', label: 'Vibo Valentia',
        note: "General Vial's army falls back from here, late August 1860" },
      'soveria-mannelli': { lnglat: P.soveria, icon: 'flag', color: 'garibaldi', label: 'Soveria Mannelli',
        image: 'soveria-mannelli-1860-b93870',
        note: "General Ghio's army gives up without a fight, 30 August 1860" },
      'cosenza': { lnglat: P.cosenza, icon: 'map-pin', color: 'garibaldi', label: 'Cosenza',
        note: 'Garibaldi rides into the lit-up town, 31 August 1860' },
      'castrovillari': { lnglat: P.castrovillari, icon: 'tent', color: 'garibaldi', label: 'Castrovillari',
        note: 'Garibaldi halts for the night, 1 September 1860' },
      'rotonda': { lnglat: P.rotonda, icon: 'signpost', color: 'garibaldi', label: 'Rotonda',
        note: 'Garibaldi leaves the high road for Sapri, 2 September 1860' },
    } },
  { dir: '030-naples', id: 'naples',
    title: 'Naples', date: '6 – 7 September 1860', when: '1860-09-06',
    bbox: [13.3, 39.85, 16.2, 41.4],
    // papal-1860: the Papal States reach into the north-west of the frame, by Terracina, and 060 shows them.
    zones: ['garibaldi-south-1860', 'two-sicilies-north-1860', 'papal-1860'],
    routes: ['garibaldi-sapri-salerno-1860', 'garibaldi-train-naples-1860', 'francis-gaeta-1860'],
    routeFiles: {
      // a reconstruction: Trevelyan's stations joined by the roads and the coast. Down the Lao to the shore by
      // Scalea, to the shore near Tortora; from there a small boat took him on to Sapri on 3 September, so that
      // stretch runs on the sea close along the shore by Maratea (Trevelyan ch. VII p. 156: "There is not, and never
      // was, a coast road"). Then up to the Lagonegro high road, down the Vallo di Diano by Sala and Polla, by
      // Auletta to Eboli and across the plain to Salerno.
      'garibaldi-sapri-salerno-1860': route('Garibaldi travels from Rotonda by Sapri and Eboli to Salerno, 2–6 September 1860', 'garibaldi',
        [P.rotonda, [15.95, 39.88], [15.84, 39.85], [15.80, 39.88], [15.75, 39.915], [15.733, 39.925], [15.722, 39.95],
          [15.71, 39.97], [15.692, 39.99], [15.67, 40.01], [15.652, 40.03], [15.632, 40.05],
          P.sapri, [15.66, 40.12], [15.69, 40.19], [15.63, 40.30], [15.58, 40.40], [15.50, 40.51], [15.40, 40.56],
          [15.22, 40.60], P.eboli, [14.95, 40.63], [14.85, 40.66], P.salerno]),
      // the railway of 1860 from Vietri by Cava and Nocera, Pompeii and the Vesuvius line into Naples
      'garibaldi-train-naples-1860': route('Garibaldi goes from Vietri sul Mare by train into Naples, 7 September 1860', 'garibaldi',
        [P.vietri, [14.70, 40.70], [14.64, 40.74], [14.55, 40.75], [14.49, 40.752], [14.45, 40.76], [14.40, 40.78],
          [14.36, 40.83], [14.32, 40.845], [14.28, 40.85], P.naples]),
      // by sea from the palace of Naples, round Posillipo and Capo Miseno, and up the gulf of Gaeta to the port
      'francis-gaeta-1860': route('Francis II sails from Naples to Gaeta, evening of 6 September 1860', 'two-sicilies',
        [[14.252, 40.832], [14.24, 40.815], [14.20, 40.795], [14.14, 40.775], [14.09, 40.755], [14.03, 40.79],
          [13.95, 40.88], [13.85, 41.00], [13.72, 41.12], [13.62, 41.19], [13.585, 41.21], P.gaeta]),
    },
    markers: {
      'naples-entry': { lnglat: P.naples, icon: 'train-front', color: 'garibaldi', label: 'Naples',
        note: 'Garibaldi comes in by train, 7 September 1860' },
      'gaeta': { lnglat: P.gaeta, icon: 'crown', color: 'two-sicilies', label: 'Gaeta',
        image: 'francis-ii-portrait-f0a6a3',
        note: 'Francis II sails here from Naples, 6 September 1860' },
      'salerno': { lnglat: P.salerno, icon: 'map-pin', color: 'garibaldi', label: 'Salerno',
        note: 'Garibaldi comes in at evening, 6 September 1860' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/050-across-the-strait/text.yaml`, 'utf8');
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

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Across the Strait"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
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
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 050: wrote', pages.length, 'pages');
