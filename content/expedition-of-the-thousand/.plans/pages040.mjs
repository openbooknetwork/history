// Writes the page files, routes and markers of section 040, sicily-won. Run from the repo root:
//   node content/expedition-of-the-thousand/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/expedition-of-the-thousand/.plan/040-sicily-won/{pages,map,text,battles}.yaml. The
// comment over each route says what its line follows; where the plan's basis is `reconstruction`, the sources give
// the stations and no road.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/expedition-of-the-thousand';
const SEC = `${STORY}/pages/040-sicily-won`;
const HEAD = '# Written by content/expedition-of-the-thousand/.plans/pages040.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, as the plan's markers give them (map.yaml, `what`).
const P = {
  cagliari: [9.122, 39.224], castellammare: [12.881, 38.026], palermo: [13.362, 38.116],
  barcellona: [15.211, 38.149], milazzo: [15.242, 38.221], milazzoCastle: [15.238, 38.227], meri: [15.25, 38.167],
  patti: [14.965, 38.139], messina: [15.554, 38.194], messinaCitadel: [15.566, 38.191], turin: [7.687, 45.07],
  bronte: [14.834, 37.786], randazzo: [14.95, 37.877], faro: [15.645, 38.267], golfoAranci: [9.618, 40.994],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// The land stretch from Patti to Merì, by the coast road through Barcellona: Cosenz's men and Garibaldi took it.
const pattiToMeri = [P.patti, [15.03, 38.118], [15.09, 38.113], [15.15, 38.128], P.barcellona, P.meri];

const pages = [
  { dir: '010-reinforcements', id: 'reinforcements',
    title: 'Reinforcements from the North', date: 'June – July 1860', when: '1860-06-17',
    bbox: [8.4, 36.5, 16.2, 40.2],
    zones: ['garibaldi-sicily-june-1860', 'two-sicilies-june-1860', 'piedmont-1860'],
    routes: ['medici-1860-cagliari-palermo', 'medici-1860-north-coast'],
    routeFiles: {
      // sourced: out of the Gulf of Cagliari, across the open sea to the Gulf of Castellammare, then the road
      // inland by Alcamo and Partinico to Palermo. The plan keeps the voyage and the march as one route.
      'medici-1860-cagliari-palermo': route("Giacomo Medici's expedition sails from Cagliari, lands at Castellammare del Golfo and marches to Palermo, June 1860", 'garibaldi',
        [P.cagliari, [9.2, 39.1], [9.6, 38.95], [11.0, 38.55], [12.3, 38.25], [12.78, 38.1], [12.86, 38.04], P.castellammare,
          [12.96, 37.99], [13.12, 38.04], [13.25, 38.06], P.palermo]),
      // reconstruction: the north-coast road from Palermo (Forbes) to Barcellona (Thayer); no source names the
      // towns between, so the line keeps a little inland of the coast by Termini, Cefalù and Patti
      'medici-1860-north-coast': route('Giacomo Medici marches east along the north coast to Barcellona, June–July 1860', 'garibaldi',
        [P.palermo, [13.375, 38.098], [13.51, 38.06], [13.70, 37.96], [13.80, 37.955], [13.90, 37.985], [14.02, 38.02], [14.30, 37.99], [14.55, 38.04],
          [14.70, 38.10], [14.85, 38.12], P.patti, ...pattiToMeri.slice(1, 4), P.barcellona]),
    },
    markers: {
      'castellammare-del-golfo': { lnglat: P.castellammare, icon: 'anchor', color: 'garibaldi', label: 'Castellammare del Golfo', rank: 5,
        image: 'giacomo-medici-portrait-5b3437', note: "Giacomo Medici's men land, night of 17–18 June 1860" },
      'palermo-dictatorship': { lnglat: P.palermo, icon: 'landmark', color: 'garibaldi', label: 'Palermo', rank: 4,
        note: "Garibaldi's dictatorship governs Sicily, June–July 1860" },
      cagliari: { lnglat: P.cagliari, icon: 'ship', color: 'piedmont-sardinia', label: 'Cagliari', rank: 3,
        note: "Giacomo Medici's three ships sail for Sicily, 16 June 1860" },
      barcellona: { lnglat: P.barcellona, icon: 'tent', color: 'garibaldi', label: 'Barcellona Pozzo di Gotto', rank: 4,
        note: 'Giacomo Medici makes it his headquarters, 5 July 1860' },
    } },
  { dir: '020-milazzo', id: 'milazzo',
    title: 'Milazzo', date: '20 July 1860', when: '1860-07-20',
    bbox: [14.85, 37.98, 15.70, 38.33], battle: 'milazzo-1860',
    zones: ['garibaldi-sicily-june-1860', 'two-sicilies-june-1860'],
    routes: ['bosco-1860-messina-milazzo', 'cosenz-1860-patti-meri', 'garibaldi-1860-palermo-meri', 'garibaldini-1860-meri-milazzo'],
    routeFiles: {
      // reconstruction: from Messina over the hills by the high road toward Medici's line at Merì, then across the
      // plain to Milazzo (Trevelyan); the road over the hills is not traced, so the line is straight between
      'bosco-1860-messina-milazzo': route("Ferdinando Beneventano del Bosco's column marches from Messina toward Merì and on to Milazzo, July 1860", 'two-sicilies',
        [P.messina, [15.48, 38.215], [15.38, 38.19], [15.29, 38.175], [15.262, 38.185], [15.25, 38.205], [15.244, 38.216]]),
      // sourced: Patti to Merì by the coast road through Barcellona
      'cosenz-1860-patti-meri': route("Enrico Cosenz's men march from Patti to Merì, 18 July 1860", 'garibaldi', pattiToMeri),
      // sourced: on the City of Aberdeen from Palermo, off the frame to the west, along the coast, off Capo Calavà
      // and into the gulf to the marina of Patti, where he lands (040.13); then up to the town and by road through
      // Barcellona to Merì, beside Cosenz's line. The landing point is the shore below the town, about 1.9 km off.
      'garibaldi-1860-palermo-meri': route('Garibaldi sails from Palermo to Patti and drives by Barcellona to Merì, 18–19 July 1860', 'garibaldi',
        [P.palermo, [13.45, 38.2], [14.0, 38.12], [14.4, 38.1], [14.75, 38.2], [14.85, 38.215], [14.93, 38.212],
          [14.968, 38.175], [14.967, 38.156], ...pattiToMeri], { offset: 5 }),
      // reconstruction: the one arrow from the camp at Merì to the town; the lines of advance are not drawn
      'garibaldini-1860-meri-milazzo': route('The Garibaldini attack from Merì and take Milazzo, 20 July 1860', 'garibaldi',
        [P.meri, [15.243, 38.19], [15.242, 38.214]]),
    },
    markers: {
      milazzo: { lnglat: P.milazzo, icon: 'flag', color: 'garibaldi', label: 'Milazzo', rank: 4,
        note: 'Garibaldini take the town, 20 July 1860' },
      'milazzo-castle': { lnglat: P.milazzoCastle, icon: 'castle', color: 'two-sicilies', label: 'Milazzo castle', rank: 3,
        image: 'milazzo-castle-view-f928e8', note: "Bosco's men hold out, then sail away, 24–25 July 1860" },
      meri: { lnglat: P.meri, icon: 'tent', color: 'garibaldi', label: 'Merì', rank: 4,
        note: 'Medici, Cosenz and Garibaldi join forces, 18–19 July 1860' },
      patti: { lnglat: P.patti, icon: 'anchor', color: 'garibaldi', label: 'Patti', rank: 3,
        note: 'Garibaldi lands before dawn, 19 July 1860' },
    } },
  { dir: '030-messina-and-the-king', id: 'messina-and-the-king',
    title: "Messina and the King's Two Letters", date: '22 – 28 July 1860', when: '1860-07-22',
    bbox: [6.6, 37.6, 16.4, 45.9],
    zones: ['garibaldi-sicily-1860', 'two-sicilies-mainland-1860', 'piedmont-1860', 'papal-1860',
      'austria-venetia-1859', 'france-nice-savoy-1860'],
    routes: ['litta-1860-turin-milazzo', 'medici-1860-milazzo-messina'],
    routeFiles: {
      // sourced ends: the Palace at Turin and Milazzo; Litta's way between is given by no source, so the line is
      // straight, as the plan says
      'litta-1860-turin-milazzo': route("Count Litta takes the King's two letters from Turin to Garibaldi at Milazzo, 22–27 July 1860", 'piedmont-sardinia',
        [P.turin, P.milazzo]),
      // reconstruction: east along the north coast by Spadafora, then over the low saddle into Messina
      'medici-1860-milazzo-messina': route("Giacomo Medici's division marches from Milazzo to Messina, July 1860", 'garibaldi',
        [P.milazzo, [15.255, 38.185], [15.31, 38.2], [15.38, 38.215], [15.44, 38.228], [15.5, 38.236], [15.535, 38.222], P.messina]),
    },
    markers: {
      messina: { lnglat: P.messina, icon: 'handshake', color: 'garibaldi', label: 'Messina', rank: 4,
        note: 'Handed to the Garibaldini by convention, 28 July 1860' },
      'messina-citadel': { lnglat: P.messinaCitadel, icon: 'castle', color: 'two-sicilies', label: 'Citadel of Messina', rank: 3,
        image: 'messina-citadel-view-266b94', note: 'Bourbon garrison keeps it by the convention, 28 July 1860' },
      'turin-cavour': { lnglat: P.turin, icon: 'mail', color: 'piedmont-sardinia', label: 'Turin', rank: 4,
        image: 'victor-emmanuel-1860-portrait-d3feb6', note: 'Victor Emmanuel gives Count Litta two letters, 22 July 1860' },
    } },
  { dir: '040-bronte-and-the-strait', id: 'bronte-and-the-strait',
    title: 'Bronte and the Strait', date: 'August 1860', when: '1860-08',
    bbox: [8.4, 36.6, 16.4, 41.5],
    zones: ['garibaldi-sicily-1860', 'two-sicilies-mainland-1860', 'piedmont-1860', 'papal-1860',
      'austria-venetia-1859'],
    routes: ['garibaldi-1860-faro-aranci-palermo'],
    routeFiles: {
      // sourced: from the Faro north through the Tyrrhenian to the Golfo degli Aranci on the Washington, and from
      // the gulf back down to Palermo; the stops between the gulf and Palermo are not drawn, as the plan says
      'garibaldi-1860-faro-aranci-palermo': route('Garibaldi sails from the Faro to Golfo Aranci and on to Palermo, from 12 August 1860', 'garibaldi',
        [P.faro, [15.62, 38.33], [15.3, 38.6], [12.5, 40.0], [10.2, 40.95], [9.75, 41.0], [9.64, 40.995],
          [9.75, 40.93], [10.1, 40.6], [12.0, 39.3], [13.2, 38.4], [13.37, 38.15], P.palermo]),
    },
    markers: {
      bronte: { lnglat: P.bronte, icon: 'flame', color: 'garibaldi', label: 'Bronte', rank: 5,
        image: 'nino-bixio-portrait-a7e64e', note: 'Peasants rise; Nino Bixio has men shot, August 1860' },
      randazzo: { lnglat: P.randazzo, icon: 'gavel', color: 'garibaldi', label: 'Randazzo', rank: 3,
        note: "Nino Bixio's repression goes on from Bronte, August 1860" },
      faro: { lnglat: P.faro, icon: 'sailboat', color: 'garibaldi', label: 'Torre Faro', rank: 4,
        image: 'strait-of-messina-faro-view-0429db', note: 'Garibaldi gathers boats for the crossing, August 1860' },
      'golfo-degli-aranci': { lnglat: P.golfoAranci, icon: 'ship', color: 'piedmont-sardinia', label: 'Golfo Aranci', rank: 4,
        note: "Garibaldi comes for Bertani's volunteers, 13–14 August 1860" },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/040-sicily-won/text.yaml`, 'utf8');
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Sicily Won"\n');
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
console.log('section 040: wrote', pages.length, 'pages');
