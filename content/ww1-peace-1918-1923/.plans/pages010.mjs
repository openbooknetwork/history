// Writes the page files, routes and markers of section 010, the-empires-fall. Run from the repo root:
//   node content/ww1-peace-1918-1923/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-peace-1918-1923/.plan/010-the-empires-fall/{pages,map}.yaml. The zones of a page are
// those of map.yaml, then those zone-patches.yaml adds, then each swapped for the stage stages.yaml gives the page.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-peace-1918-1923';
const SEC = `${STORY}/pages/010-the-empires-fall`;
const HEAD = `# Written by ${STORY}/.plans/pages010.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places, by the coordinates map.yaml gives each marker.
const P = {
  prague: [14.42, 50.09], vienna: [16.37, 48.21], budapest: [19.04, 47.50], zagreb: [15.98, 45.81],
  martin: [18.92, 49.07], lwow: [24.03, 49.84], przemysl: [22.77, 49.78], wilhelmshaven: [8.13, 53.52],
  forth: [-3.0, 56.05], scapa: [-3.05, 58.90], cologne: [6.96, 50.94], koblenz: [7.59, 50.36], mainz: [8.27, 50.00],
  belgrade: [20.46, 44.82], albaIulia: [23.57, 46.07], bucharest: [26.10, 44.43], trieste: [13.78, 45.65],
  poznan: [16.93, 52.41], inowroclaw: [18.26, 52.80], szubin: [17.74, 53.01],
};

const route = (id, name, color, coords) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-prague-october-1918', id: 'prague-october-1918',
    title: 'An Empire Comes Apart', date: '28 – 31 October 1918', when: '{ from: 1918-10-28, to: 1918-10-31 }',
    bbox: [9.5, 42.3, 27.0, 51.2],
    zones: ['germany-1918-10', 'austria-hungary-1918-10', 'czechoslovakia-1918-10', 'yugoslavia-1918-10',
      'romania-1918-10', 'serbia-1918-10', 'italy-1918-10', 'bulgaria-1918-10', 'greece-1918-10', 'turkey-1918-10',
      'france-1918-10', 'denmark-1918', 'soviet-1918-10', 'other-states-1918'],
    routeFiles: {},
    markers: {
      'prague-1918': { lnglat: P.prague, icon: 'flag', color: 'czechoslovakia', label: 'Prague', rank: 2,
        image: 'prague-28-october-1918', note: 'The Czechoslovak Republic is proclaimed, 28 October 1918' },
      'vienna-1918': { lnglat: P.vienna, icon: 'landmark', color: 'austria', label: 'Vienna',
        note: 'A government without the emperor, 31 October 1918' },
      'budapest-1918': { lnglat: P.budapest, icon: 'landmark', color: 'hungary', label: 'Budapest',
        note: 'Károlyi comes to power, 31 October 1918' },
      'zagreb-1918': { lnglat: P.zagreb, icon: 'landmark', color: 'yugoslavia', label: 'Zagreb',
        note: 'Parliament breaks with the empire, 29 October 1918' },
      'turciansky-svaty-martin-1918': { lnglat: P.martin, icon: 'flag', color: 'czechoslovakia',
        label: 'Turčiansky Svätý Martin', note: 'Slovaks declare for union with the Czechs, October 1918' },
    } },
  { dir: '020-lwow-november-1918', id: 'lwow-november-1918',
    title: 'The Fight for Lwów', date: '1 – 22 November 1918', when: '{ from: 1918-11-01, to: 1918-11-23 }',
    bbox: [21.6, 48.4, 26.3, 51.0], battle: 'lwow-1918',
    zones: ['poland-1918-11-22', 'ukraine-1918-11-22', 'czechoslovakia-1918-10', 'hungary-1918-11',
      'romania-1918-10'],
    routeFiles: {
      // the railway east from Przemyśl by Medyka, Mościska, Sądowa Wisznia and Gródek to Lwów; the sources give the
      // two ends and that the force came by train
      'polish-relief-1918-lwow': route('polish-relief-1918-lwow',
        'Polish relief force goes by rail from Przemyśl to Lwów, 20 November 1918', 'poland',
        [P.przemysl, [22.93, 49.805], [23.15, 49.80], [23.37, 49.795], [23.65, 49.79], [23.84, 49.81], P.lwow]),
    },
    markers: {
      'lwow-city-1918': { lnglat: P.lwow, icon: 'landmark', color: 'poland', label: 'Lwów',
        note: 'The Ukrainians leave in the night of 21 to 22 November 1918' },
      'przemysl-1918': { lnglat: P.przemysl, icon: 'train-front', color: 'poland', label: 'Przemyśl',
        note: 'Retaken by the Poles, 10 and 11 November 1918' },
    } },
  { dir: '030-the-armistice-terms', id: 'the-armistice-terms',
    title: 'What the Armistice Demands', date: '11 November – December 1918', when: '{ from: 1918-11-11, to: 1918-12 }',
    bbox: [-5.5, 48.8, 10.5, 59.6],
    zones: ['germany-1918-11', 'allies-occupied-1918-12', 'france-1918-11', 'britain-1918', 'belgium-1918',
      'denmark-1918', 'italy-1918-10', 'austria-1918-11', 'czechoslovakia-1918-10', 'yugoslavia-1918-10',
      'other-states-1918'],
    routeFiles: {
      // reconstruction: Reuter gives the two ends; out of the Jade, then a plain line over the open North Sea to the
      // mouth of the Firth
      'german-fleet-1918-firth-of-forth': route('german-fleet-1918-firth-of-forth',
        'German fleet sails from Wilhelmshaven to the Firth of Forth, 19–21 November 1918', 'germany',
        [[8.17, 53.52], [8.17, 53.60], [8.09, 53.70], [7.95, 53.85], [7.4, 54.1], [-1.8, 56.15], [-2.55, 56.13], P.forth]),
      // reconstruction: out of the Firth and up the east coast of Scotland, then in past the Pentland Skerries, where
      // Reuter has the ships come by, and through Hoxa Sound
      'german-fleet-1918-scapa-flow': route('german-fleet-1918-scapa-flow',
        'German ships go from the Firth of Forth to Scapa Flow, late November 1918', 'germany',
        [P.forth, [-2.6, 56.16], [-2.1, 56.45], [-1.55, 57.2], [-1.5, 57.75], [-2.2, 58.4], [-2.75, 58.69],
          [-2.93, 58.713], [-3.02, 58.735], [-3.035, 58.80], [-3.055, 58.83], P.scapa]),
    },
    markers: {
      'wilhelmshaven-1918': { lnglat: P.wilhelmshaven, icon: 'anchor', color: 'germany', label: 'Wilhelmshaven',
        note: 'The German fleet puts to sea, November 1918' },
      'firth-of-forth-1918': { lnglat: P.forth, icon: 'ship', color: 'britain', label: 'Firth of Forth',
        image: 'german-fleet-firth-of-forth-1918', note: 'The German fleet is led in, 21 November 1918' },
      'scapa-flow-1918': { lnglat: P.scapa, icon: 'anchor', color: 'britain', label: 'Scapa Flow',
        note: 'The German ships are held here from November 1918' },
      'cologne-1918': { lnglat: P.cologne, icon: 'flag', color: 'britain', label: 'Cologne', rank: 2,
        image: 'british-troops-cologne-1918', note: 'British troops enter, 6 December 1918' },
      'koblenz-1918': { lnglat: P.koblenz, icon: 'flag', color: 'allies-occupied', label: 'Koblenz',
        note: 'The bridgehead of the Americans, December 1918' },
      'mainz-1918': { lnglat: P.mainz, icon: 'flag', color: 'france', label: 'Mainz',
        note: 'The bridgehead of the French, December 1918' },
    } },
  { dir: '040-belgrade-and-alba-iulia', id: 'belgrade-and-alba-iulia',
    title: 'Two Unions in One Day', date: '1 December 1918', when: '1918-12-01',
    bbox: [12.3, 41.8, 28.5, 48.9],
    zones: ['yugoslavia-1918-12', 'romania-1918-12', 'hungary-1918-12', 'italy-occupied-1918-11', 'italy-1918-10',
      'austria-1918-11', 'czechoslovakia-1918-10', 'bulgaria-1918-10', 'greece-1918-10', 'turkey-1918-10',
      'poland-1918-11-22', 'ukraine-1918-11-22', 'germany-1918-11', 'france-1918-11', 'denmark-1918',
      'soviet-1918-10', 'other-states-1918'],
    routeFiles: {},
    markers: {
      'belgrade-1918': { lnglat: P.belgrade, icon: 'crown', color: 'yugoslavia', label: 'Belgrade', rank: 2,
        image: 'prince-regent-alexander-1918', note: 'The South Slav lands join Serbia, 1 December 1918' },
      'alba-iulia-1918': { lnglat: P.albaIulia, icon: 'flag', color: 'romania', label: 'Alba Iulia', rank: 2,
        image: 'alba-iulia-assembly-1918', note: '1,228 delegates vote to join Romania, 1 December 1918' },
      'bucharest-1918': { lnglat: P.bucharest, icon: 'landmark', color: 'romania', label: 'Bucharest',
        note: 'The union with Transylvania becomes law, December 1918' },
      'trieste-1918': { lnglat: P.trieste, icon: 'anchor', color: 'italy-occupied', label: 'Trieste',
        note: 'Italian troops land and take the city, 3 November 1918' },
    } },
  { dir: '050-the-rising-in-poznan', id: 'the-rising-in-poznan',
    title: 'Greater Poland Rises', date: '27 December 1918 – 16 February 1919',
    when: '{ from: 1918-12-27, to: 1919-02-16 }',
    bbox: [14.3, 51.0, 20.2, 53.7], battle: 'greater-poland-1918',
    zones: ['germany-1919-01', 'poland-1919-01-27', 'czechoslovakia-1919-01', 'austria-1918-11', 'denmark-1918',
      'other-states-1918'],
    routeFiles: {},
    markers: {
      'poznan-1918': { lnglat: P.poznan, icon: 'flag', color: 'poland', label: 'Poznań',
        note: 'The first shots of the rising, 27 December 1918' },
      'inowroclaw-1919': { lnglat: P.inowroclaw, icon: 'flag', color: 'poland', label: 'Inowrocław',
        note: 'Taken by the Poles, 5 and 6 January 1919' },
      'szubin-1919': { lnglat: P.szubin, icon: 'flag', color: 'poland', label: 'Szubin',
        note: 'Lost on 8 January, won on 11 and 12 January 1919' },
    } },
];

// Both files hold one entry a line, `<key>: <JSON>`, and either may be missing.
const entries = file => {
  const f = `${STORY}/.plan/${file}`;
  if (!fs.existsSync(f)) return [];
  return fs.readFileSync(f, 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#')).map(l => {
    const at = l.indexOf(': ');
    return [l.slice(0, at).replace(/^"|"$/g, ''), JSON.parse(l.slice(at + 2))];
  });
};
const patches = Object.fromEntries(entries('zone-patches.yaml'));
const stages = entries('stages.yaml');
const zonesOf = p => {
  const zones = [...p.zones];
  for (const z of patches[p.id]?.zones ?? []) if (!zones.includes(z)) zones.push(z);
  return zones.map(z => stages.find(([, s]) => s.zone === z && s.pages.includes(p.id))?.[0] ?? z);
};

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/010-the-empires-fall/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no plan for ' + id);
  const m = plan.slice(at).match(/\n    sources: (\[.*\])\n/);
  if (!m) throw new Error('no sources for ' + id);
  return JSON.parse(m[1]);
};

const list = a => '[' + a.join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Empires Fall"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  const routes = Object.entries(p.routeFiles);
  fs.mkdirSync(routes.length ? path.join(dir, 'routes') : dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(zonesOf(p))}\nroutes: ${list(routes.map(([id]) => id))}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of routes) fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
}
console.log('section 010: wrote', pages.length, 'pages');
