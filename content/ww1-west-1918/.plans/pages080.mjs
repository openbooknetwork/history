// Writes the page files, routes and markers of section 080, the-armistice. Run from the repo root:
//   node content/ww1-west-1918/.plans/pages080.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1918/.plan/080-the-armistice/{pages,map}.yaml. Every route is a
// reconstruction, as map.yaml gives it: the comment over each says what the line follows. The zones are the map
// keeper's (zones.mjs); this script only lists them. The page `sources` are those of text.yaml.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-west-1918/pages/080-the-armistice';
const HEAD = '# Written by content/ww1-west-1918/.plans/pages080.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by their coordinates today.
const P = {
  spa: [5.866, 50.492], reichstag: [13.3762, 52.5186], berlinPalace: [13.4025, 52.5175],
  schilligRoads: [8.08, 53.72], wilhelmshaven: [8.12, 53.53], kiel: [10.135, 54.323], hamburg: [9.99, 53.55],
  grandpre: [4.87, 49.34], buzancy: [4.952, 49.427], sedan: [4.94, 49.70],
  montHouy: [3.535, 50.330], valenciennes: [3.523, 50.357], leQuesnoy: [3.637, 50.248], mormal: [3.75, 50.20],
  // the glade of Rethondes, where Foch's train stood
  compiegneForest: [2.906, 49.427],
  mons: [3.952, 50.454], cologne: [6.958, 50.938], koblenz: [7.598, 50.356], mainz: [8.271, 49.993],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-ludendorff-goes', id: 'ludendorff-goes',
    title: 'Ludendorff Goes', date: '26 October 1918', when: '1918-10-26',
    bbox: [3.0, 48.6, 14.2, 54.2],
    zones: ['german-1918-10-25'],
    routes: [], routeFiles: {},
    markers: {
      // reconstruction: no source read names the place of the change of command; the supreme command sat at Spa
      // on 29 September (060.35) and in November (080.3)
      'spa-1918-10-26': { lnglat: P.spa, icon: 'flag', color: 'german', label: 'Spa',
        image: 'wilhelm-groener-portrait',
        note: "Groener takes Ludendorff's place, 27 October 1918" },
      'reichstag-1918-10': { lnglat: P.reichstag, icon: 'landmark', color: 'german', label: 'Reichstag building',
        note: 'The chancellor made answerable to it, October 1918' },
    },
    sources: ['Deutscher Bundestag, Revolutionskalender, 24 to 26 October 1918',
      'Wikipedia, German revolution of 1918–1919'] },
  { dir: '020-the-fleet-refuses', id: 'the-fleet-refuses',
    title: 'The Fleet Refuses', date: '29 October – 7 November 1918', when: '1918-10-29',
    bbox: [6.8, 52.8, 11.6, 55.0],
    zones: ['german-1918-11-06'],
    routes: ['german-1918-10-third-squadron'],
    routeFiles: {
      // reconstruction: the sources give the start and the end and no way between. The line keeps to water: out of
      // the Jade, along the coast into the Elbe, through the Kaiser Wilhelm Canal from Brunsbüttel to Holtenau, and
      // into Kiel harbour. It claims no course.
      'german-1918-10-third-squadron': route('german-1918-10-third-squadron',
        'III Squadron is sent back from the Schillig Roads to Kiel, 1 November 1918', 'german',
        [P.schilligRoads, [8.10, 53.80], [8.20, 53.92], [8.40, 53.98], [8.60, 53.93], [8.75, 53.88],
          [8.95, 53.86], [9.14, 53.89], [9.26, 53.99], [9.28, 54.04], [9.38, 54.12], [9.53, 54.22], [9.66, 54.30],
          [9.82, 54.36], [9.95, 54.35], [10.05, 54.36], [10.14, 54.37], [10.165, 54.365], [10.17, 54.34]]),
    },
    markers: {
      'schillig-roads': { lnglat: P.schilligRoads, icon: 'anchor', color: 'sailors', label: 'Schillig Roads',
        note: 'Crews refuse to weigh anchor, end of October 1918' },
      'wilhelmshaven': { lnglat: P.wilhelmshaven, icon: 'anchor', color: 'german', label: 'Wilhelmshaven',
        note: 'The fleet gathers for a last battle, October 1918' },
      'kiel': { lnglat: P.kiel, icon: 'flag', color: 'sailors', label: 'Kiel', image: 'kiel-sailors-council-1918',
        note: 'Sailors and workers take the port, 3–5 November 1918' },
      'hamburg': { lnglat: P.hamburg, icon: 'flag', color: 'sailors', label: 'Hamburg',
        note: "In the revolution's hands by 7 November 1918" },
    },
    sources: ['Wikipedia, Kiel mutiny', 'Bundesarchiv, Aufstand der Matrosen in Kiel',
      'Deutscher Bundestag, Revolutionskalender, 3 November 1918'] },
  { dir: '030-over-the-meuse', id: 'over-the-meuse',
    title: 'Over the Meuse', date: '1 – 7 November 1918', when: '1918-11-01',
    bbox: [2.8, 49.0, 5.9, 50.8],
    zones: ['german-1918-11-06'],
    routes: ['american-1918-11-first-army'],
    routeFiles: {
      // reconstruction: from the Freya Stellung midway between Grandpré and Buzancy (Faulkner), to Buzancy, taken on
      // 2 November, then north-north-east as Liggett turned the attack, to the heights over the Meuse by 4 November
      // (Neumann). The point reached is no source's: it is set on the west bank of the Meuse north-east of Buzancy.
      'american-1918-11-first-army': route('american-1918-11-first-army',
        'The American First Army breaks the Freya Stellung and reaches the Meuse, 1–4 November 1918', 'american',
        [[4.91, 49.38], P.buzancy, [4.99, 49.47], [5.05, 49.51], [5.12, 49.53]]),
    },
    markers: {
      'buzancy': { lnglat: P.buzancy, icon: 'shield', color: 'american', label: 'Buzancy',
        note: 'The American 80th Division takes it, 2 November 1918' },
      'sedan': { lnglat: P.sedan, icon: 'shield', color: 'french', label: 'Sedan',
        note: 'French troops take the town, early November 1918' },
      'mont-houy': { lnglat: P.montHouy, icon: 'mountain', color: 'canadian', label: 'Mont Houy', rank: 1,
        note: 'The Canadians take the height, early November 1918' },
      'valenciennes-1918-11': { lnglat: P.valenciennes, icon: 'shield', color: 'canadian', label: 'Valenciennes',
        rank: 2, note: 'The Canadians take the city, 2 November 1918' },
    },
    sources: ['Richard S. Faulkner, The Meuse-Argonne Campaign, U.S. Army Center of Military History, 2018',
      'U.S. Army, "Victory Corps played vital role in Meuse-Argonne offensive"',
      'Veterans Affairs Canada, The last hundred days'] },
  { dir: '040-the-sambre', id: 'the-sambre',
    title: 'Across the Sambre', date: '4 November 1918', when: '1918-11-04',
    bbox: [3.1, 49.8, 4.3, 50.55], battle: 'sambre-1918',
    zones: ['german-1918-11-06'],
    routes: [], routeFiles: {},
    markers: {
      'le-quesnoy': { lnglat: P.leQuesnoy, icon: 'castle', color: 'new-zealand', label: 'Le Quesnoy',
        image: 'le-quesnoy-ramparts', note: 'New Zealanders scale the walls, 4 November 1918' },
      'foret-de-mormal': { lnglat: P.mormal, icon: 'trees', color: 'british', label: 'Forest of Mormal',
        note: 'Mostly cleared on 4 November 1918' },
    },
    sources: ['John Derek Clayton, The Battle of the Sambre, 4 November 1918, PhD thesis, University of Birmingham, 2015',
      'Department of National Defence (Canada), Battle honours: Sambre', 'New Zealand Embassy in France, Le Quesnoy'] },
  { dir: '050-the-carriage-at-compiegne', id: 'the-carriage-at-compiegne',
    title: 'The Carriage at Compiègne', date: '6 – 10 November 1918', when: '1918-11-06',
    bbox: [1.8, 48.6, 14.2, 53.6],
    zones: ['german-1918-11-06'],
    routes: [], routeFiles: {},
    markers: {
      'compiegne-forest': { lnglat: P.compiegneForest, icon: 'train-front', color: 'french',
        label: 'Forest of Compiègne', image: 'foch-train-compiegne',
        note: "The Germans get Marshal Foch's terms, 8 November 1918" },
      'spa-1918-11': { lnglat: P.spa, icon: 'flag', color: 'german', label: 'Spa',
        note: 'The Kaiser leaves for the Netherlands, November 1918' },
      'reichstag-1918-11': { lnglat: P.reichstag, icon: 'landmark', color: 'german', label: 'Reichstag building',
        rank: 2, image: 'scheidemann-reichstag-window',
        note: 'Scheidemann proclaims a republic, 9 November 1918' },
      'berlin-palace': { lnglat: P.berlinPalace, icon: 'landmark', color: 'sailors', label: 'Berlin Palace', rank: 1,
        note: 'Liebknecht proclaims a socialist republic, 9 November 1918' },
    },
    sources: ['Wikipedia, Armistice of 11 November 1918',
      'Deutscher Bundestag, Revolutionskalender, 8 and 9 November 1918', 'Bundesarchiv, Abdankung des Kaisers'] },
  { dir: '060-the-guns-stop', id: 'the-guns-stop',
    title: 'The Guns Stop', date: '11 November 1918', when: '1918-11-11',
    bbox: [1.8, 48.3, 9.2, 51.6],
    zones: ['german-1918-11-11', 'rhineland-1918'],
    routes: ['canadian-1918-11-mons'],
    routeFiles: {
      // reconstruction: Valenciennes, taken on 2 November (Department of National Defence), to Mons and about 8 km
      // north-east of it on 11 November (Veterans Affairs Canada), drawn straight
      'canadian-1918-11-mons': route('canadian-1918-11-mons',
        'The Canadians advance from Valenciennes through Mons, 2–11 November 1918', 'canadian',
        [P.valenciennes, P.mons, [4.03, 50.50]]),
    },
    markers: {
      'compiegne-1918-11-11': { lnglat: P.compiegneForest, icon: 'train-front', color: 'french',
        label: 'Forest of Compiègne', image: 'armistice-signatories-1918',
        note: 'The armistice is signed at 05:00, 11 November 1918' },
      'mons': { lnglat: P.mons, icon: 'shield', color: 'canadian', label: 'Mons', image: 'canadians-mons-1918',
        note: 'The Canadians march through, morning of 11 November 1918' },
      'cologne-bridgehead': { lnglat: P.cologne, icon: 'shield', color: 'entente', label: 'Cologne',
        note: 'An allied bridgehead of 30 km radius, by the armistice' },
      'coblenz-bridgehead': { lnglat: P.koblenz, icon: 'shield', color: 'entente', label: 'Koblenz',
        note: 'An allied bridgehead of 30 km radius, by the armistice' },
      'mainz-bridgehead': { lnglat: P.mainz, icon: 'shield', color: 'entente', label: 'Mainz',
        note: 'An allied bridgehead of 30 km radius, by the armistice' },
    },
    sources: ['Foreign Relations of the United States, Paris Peace Conference 1919, vol. II, the armistice with Germany',
      'Wikipedia, Armistice of 11 November 1918', 'Veterans Affairs Canada, The last hundred days'] },
];

const list = a => `[${a.join(', ')}]`;

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Armistice"\n');

for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD;
  y += `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: ${list(p.bbox)}\n`;
  y += `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  y += 'sources:\n' + p.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(path.join(dir, 'page.yaml'), y);

  let m = HEAD;
  for (const [id, mk] of Object.entries(p.markers)) {
    m += `${id}:\n  lnglat: ${list(mk.lnglat)}\n  icon: ${mk.icon}\n  color: ${mk.color}\n`;
    if (mk.image) m += `  image: ${mk.image}\n`;
    m += `  label: ${q(mk.label)}\n  note: ${q(mk.note)}\n`;
    if (mk.rank) m += `  rank: ${mk.rank}\n`;
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);

  const rdir = path.join(dir, 'routes');
  fs.rmSync(rdir, { recursive: true, force: true });
  if (Object.keys(p.routeFiles).length) {
    fs.mkdirSync(rdir, { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles))
      fs.writeFileSync(path.join(rdir, `${id}.geojson`), JSON.stringify(f, null, 2) + '\n');
  }
}
console.log(`wrote ${pages.length} pages in ${SEC}`);
