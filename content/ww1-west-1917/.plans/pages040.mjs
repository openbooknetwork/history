// Writes the page files, routes and markers of section 040, messines-and-the-americans. Run from the repo root:
//   node content/ww1-west-1917/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1917/.plan/040-messines-and-the-americans/{pages,map}.yaml. The two phase
// pages of Messines, 011 and 012, are the battle implementor's: this script leaves their numbers free.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-west-1917/pages/040-messines-and-the-americans';
const HEAD = '# Written by content/ww1-west-1917/.plans/pages040.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of the plan's markers and of the route stations (Wikipedia's articles on each).
const P = {
  ypres: [2.885, 50.851], messines: [2.899, 50.765], wytschaete: [2.879, 50.785],
  ostend: [2.920, 51.225], zeebrugge: [3.200, 51.330], passchendaele: [3.020, 50.900],
  roulers: [3.125, 50.946], thourout: [3.100, 51.065],
  saintNazaire: [-2.210, 47.270], paris: [2.352, 48.857], lorraine: [6.200, 48.700],
  nieuport: [2.751, 51.130], yser: [2.730, 51.150], lombartzyde: [2.758, 51.158],
  gheluvelt: [2.990, 50.840], pilckem: [2.890, 50.890],
  // the German line before Westende, on the dunes north-east of Lombartzyde; no source gives the start line
  westendeLine: [2.772, 51.162], lombartzydeDunes: [2.752, 51.154], yserMouth: [2.731, 51.146],
};

const SRC = {
  bean14: 'C. E. W. Bean, Official History of Australia in the War of 1914-1918, vol. IV, The A.I.F. in France: 1917 (1933), ch. XIV, "The Flanders Plan".',
  bean15: 'C. E. W. Bean, Official History of Australia in the War of 1914-1918, vol. IV, The A.I.F. in France: 1917 (1933), ch. XV, "The Battle of Messines".',
  bean17: 'C. E. W. Bean, Official History of Australia in the War of 1914-1918, vol. IV, The A.I.F. in France: 1917 (1933), ch. XVII, "The Third Battle of Ypres".',
  beanApp2: 'C. E. W. Bean, Official History of Australia in the War of 1914-1918, vol. IV, The A.I.F. in France: 1917 (1933), Appendix No. 2.',
  beanChron: 'C. E. W. Bean, Official History of Australia in the War of 1914-1918, vol. IV, The A.I.F. in France: 1917 (1933), "Chronology for 1917".',
  setzekorn: 'Eric B. Setzekorn, Joining the Great War, April 1917–April 1918, US Army Center of Military History (2017).',
  nam: 'National Army Museum, "1917: Year of stalemate".',
  wMessines: 'Wikipedia, "Battle of Messines (1917)".',
  wMines: 'Wikipedia, "Mines in the Battle of Messines (1917)".',
  wStrandfest: 'Wikipedia, "Operation Strandfest".',
  wAEF: 'Wikipedia, "American Expeditionary Forces".',
  wWestern: 'Wikipedia, "Western Front (World War I)".',
  wPilckem: 'Wikipedia, "Battle of Pilckem Ridge".',
  wPassch: 'Wikipedia, "Battle of Passchendaele".',
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// Ypres is marked on two pages of different dates under one id: a label and no note. Markers are one set for the
// whole story, so it is defined once, in the story's shared/markers.yaml, and both pages list the id alone.
const ypres = { lnglat: P.ypres, icon: 'castle', color: 'british', label: 'Ypres', shared: true };

const pages = [
  { dir: '010-haigs-flanders-plan',
    title: "Haig's Plan for Flanders", date: '6 June 1917', when: '1917-06-06',
    bbox: [2.3, 50.6, 3.6, 51.45], battle: 'messines-1917',
    zones: ['german-may-1917', 'french-may-1917', 'belgian-1917', 'britain-1917', 'neutral-1917'],
    routes: ['haig-1917-flanders-plan'],
    routeFiles: {
      // a plan, not a march (reconstruction): Bean's stages from Ypres over the ridges to Roulers and Thourout and
      // on to the coast at Ostend; no road is given, so the line runs straight from station to station, dashed
      'haig-1917-flanders-plan': route("Haig's planned advance from Ypres to the Belgian coast, 1917", 'british',
        [P.ypres, P.passchendaele, P.roulers, P.thourout, P.ostend], { style: 'dashed' }),
    },
    markers: {
      ypres,
      messines: { lnglat: P.messines, icon: 'house', color: 'german', label: 'Messines', rank: 2,
        note: 'German-held village on the southern crest, June 1917' },
      wytschaete: { lnglat: P.wytschaete, icon: 'house', color: 'german', label: 'Wytschaete', rank: 1,
        note: 'German-held village on the northern crest, June 1917' },
      ostend: { lnglat: P.ostend, icon: 'anchor', color: 'german', label: 'Ostend',
        note: "German U-boat base, a goal of Haig's plan, 1917" },
      zeebrugge: { lnglat: P.zeebrugge, icon: 'anchor', color: 'german', label: 'Zeebrugge',
        image: 'zeebrugge-u-boat-base',
        note: "German U-boat base on the coast, Haig's goal, 1917" },
    },
    sources: [SRC.bean14, SRC.bean15, SRC.nam, SRC.wMessines, SRC.wMines, SRC.wStrandfest] },
  { dir: '020-the-americans-arrive',
    title: 'The Americans Arrive', date: 'June – July 1917', when: '1917-06-10',
    bbox: [-2.6, 45.8, 8.5, 51.6],
    zones: ['german-messines-1917', 'french-messines-1917', 'belgian-messines-1917', 'britain-1917', 'neutral-1917'],
    routes: [],
    markers: {
      'saint-nazaire': { lnglat: P.saintNazaire, icon: 'ship', color: 'american', label: 'Saint-Nazaire',
        image: 'saint-nazaire-landing-1917',
        note: 'The first American troops land, late June 1917' },
      'paris-4-july-1917': { lnglat: P.paris, icon: 'flag', color: 'american', label: 'Paris',
        image: 'paris-parade-4-july-1917',
        note: 'American troops march through Paris, 4 July 1917' },
      // a reconstruction: Setzekorn names the region and no point; the marker stands near Nancy, in its middle
      lorraine: { lnglat: P.lorraine, icon: 'map-pin', color: 'american', label: 'Lorraine',
        note: 'Chosen as the American sector, summer 1917' },
    },
    sources: [SRC.setzekorn, SRC.wAEF, SRC.beanChron] },
  { dir: '030-nieuport',
    title: 'Nieuport and Mustard Gas', date: '10 July 1917', when: '1917-07-10',
    bbox: [2.5, 50.98, 3.0, 51.26],
    zones: ['german-nieuport-1917', 'french-messines-1917', 'belgian-nieuport-1917', 'britain-1917', 'neutral-1917'],
    routes: ['german-1917-strandfest'],
    routeFiles: {
      // a reconstruction: the attack fell between Lombartzyde and the sea and took the dune bridgehead to the Yser;
      // no source gives the start line, so it starts in the German line before Westende and ends at the river mouth
      'german-1917-strandfest': route('The German attack takes the dune bridgehead at Nieuport, 10 July 1917', 'german',
        [P.westendeLine, P.lombartzydeDunes, P.yserMouth]),
    },
    markers: {
      nieuport: { lnglat: P.nieuport, icon: 'castle', color: 'british', label: 'Nieuport', rank: 2,
        image: 'nieuport-ruins-1917',
        note: 'British take over the sector from the French, 20 June 1917' },
      // a reconstruction: a point on the river at its mouth, where the dune bridgehead lay
      yser: { lnglat: P.yser, icon: 'waves', color: 'german', label: 'Yser',
        note: 'The bridgehead in the dunes is lost, 10 July 1917' },
      lombartzyde: { lnglat: P.lombartzyde, icon: 'house', color: 'german', label: 'Lombartzyde', rank: 1,
        note: 'The meadow bridgehead holds at its edge, 10 July 1917' },
    },
    sources: [SRC.bean14, SRC.beanApp2, SRC.beanChron, SRC.wStrandfest, SRC.wWestern] },
  { dir: '040-before-ypres',
    title: 'The Guns Open at Ypres', date: 'Mid – late July 1917', when: '1917-07-15',
    bbox: [2.65, 50.72, 3.2, 51.0],
    zones: ['german-nieuport-1917', 'french-messines-1917', 'belgian-nieuport-1917', 'britain-1917', 'neutral-1917'],
    routes: [],
    markers: {
      ypres,
      // a reconstruction: the plateau marked near Gheluvelt, at its top
      'gheluvelt-plateau': { lnglat: P.gheluvelt, icon: 'mountain', color: 'german', label: 'Gheluvelt plateau',
        note: 'High ground the Germans hold deepest, July 1917' },
      // a reconstruction: the ridge round Pilkem village
      'pilckem-ridge': { lnglat: P.pilckem, icon: 'mountain', color: 'german', label: 'Pilckem Ridge',
        note: 'German-held low ridge under the British guns, July 1917' },
      passchendaele: { lnglat: P.passchendaele, icon: 'house', color: 'german', label: 'Passchendaele',
        note: 'Village on the far ridge behind the German line, July 1917' },
    },
    sources: [SRC.bean15, SRC.bean17, SRC.nam, SRC.wMessines, SRC.wPilckem, SRC.wPassch] },
];

const yamlMarker = (id, m) => {
  const lines = [`${id}:`, `  lnglat: [${m.lnglat.join(', ')}]`, `  icon: ${m.icon}`, `  color: ${m.color}`];
  if (m.image) lines.push(`  image: ${m.image}`);
  lines.push(`  label: ${q(m.label)}`);
  if (m.note) lines.push(`  note: ${q(m.note)}`);
  if (m.rank) lines.push(`  rank: ${m.rank}`);
  return lines.join('\n');
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), `${HEAD}title: "Messines and the Americans"\n`);
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  for (const m of Object.values(p.markers)) {
    if (m.label.length > 30) throw new Error(`label too long: ${m.label}`);
    if (m.note && m.note.length > 60) throw new Error(`note too long (${m.note.length}): ${m.note}`);
  }
  const lines = [HEAD.trimEnd(), `title: ${q(p.title)}`, `date: ${q(p.date)}`, `when: ${p.when}`,
    `bbox: [${p.bbox.join(', ')}]`, `zones: [${p.zones.join(', ')}]`, `routes: [${p.routes.join(', ')}]`,
    `markers: [${Object.keys(p.markers).join(', ')}]`];
  if (p.battle) lines.push(`battle: ${p.battle}`);
  lines.push('sources:', ...p.sources.map(s => `  - ${q(s)}`));
  fs.writeFileSync(path.join(dir, 'page.yaml'), lines.join('\n') + '\n');
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).filter(([, m]) => !m.shared).map(([id, m]) => yamlMarker(id, m)).join('\n') + '\n');
  const rdir = path.join(dir, 'routes');
  fs.rmSync(rdir, { recursive: true, force: true });
  if (p.routeFiles) {
    fs.mkdirSync(rdir, { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles))
      fs.writeFileSync(path.join(rdir, `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
// The shared markers of this section, in content/ww1-west-1917/shared/markers.yaml: the block of section 040 is
// written again where it stands (at the end where it is not there yet), and every other line is kept byte for byte,
// in its place, so that this generator and the other sections' generators can run in any order.
const SHARED = 'content/ww1-west-1917/shared/markers.yaml';
const OURS = ['# --- 040 Messines and the Americans ---',
  '# Shown on haigs-flanders-plan (6 June) and before-ypres (mid July). Written by .plans/pages040.mjs.'];
const shared = {};
for (const p of pages) for (const [id, m] of Object.entries(p.markers)) if (m.shared) shared[id] = m;
const ownBlock = [...OURS, ...Object.entries(shared).map(([id, m]) => yamlMarker(id, m).trimEnd())].join('\n');
const text = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
const lines = text.split('\n');
if (lines.length && lines[lines.length - 1] === '') lines.pop();
// drop our comment lines and our markers' entries (the id line and its indented lines), wherever they are
const out = [];
let at = -1;
for (let i = 0; i < lines.length; i++) {
  const id = (lines[i].match(/^([^\s#][^:]*):\s*$/) || [])[1];
  if (OURS.includes(lines[i]) || (id && id in shared)) {
    if (at < 0) at = out.length;
    if (id) while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) i++;
    continue;
  }
  out.push(lines[i]);
}
out.splice(at < 0 ? out.length : at, 0, ownBlock);
fs.writeFileSync(SHARED, out.join('\n') + '\n');
console.log(`wrote ${pages.length} pages to ${SEC}`);
