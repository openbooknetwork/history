// Writes the page files, routes and markers of section 080, spring-1915. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages080.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/080-spring-1915/{pages,map,battles}.yaml. The phase pages of
// second-ypres-1915 (021–023) are the battle implementor's, and this script leaves them alone.
// The routes are sourced by their stations (Edmonds); the line between two stations is straight, since no source
// gives the track. Markers stand on the places' own coordinates.
import fs from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';

const STORY = 'content/ww1-west-1914-1915';
const PLAN = `${STORY}/.plan/080-spring-1915`;
const SEC = `${STORY}/pages/080-spring-1915`;
const HEAD = '# Written by content/ww1-west-1914-1915/.plans/pages080.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, [longitude, latitude].
const P = {
  neuveChapelle: [2.78, 50.585], portArthur: [2.7705, 50.5765], aubersRidge: [2.84, 50.6], laBassee: [2.807, 50.535],
  lille: [3.063, 50.637], tourcoing: [3.161, 50.724], roubaix: [3.175, 50.694], wavrin: [2.935, 50.574],
  // Halpegarbe: a hamlet east of Neuve-Chapelle, south-east of the Bois du Biez
  halpegarbe: [2.808, 50.567],
  ypres: [2.885, 50.851], hill60: [2.929, 50.824], steenstrate: [2.853, 50.918], langemark: [2.917, 50.911],
  stJulien: [2.938, 50.89],
  // Gravenstafel: a reconstruction (map.yaml), the crossroads on the ridge where the Canadian line met the French
  gravenstafel: [2.966, 50.888],
  vimyRidge: [2.774, 50.38], souchez: [2.744, 50.392], neuville: [2.759, 50.357], festubert: [2.737, 50.543],
  seclin: [3.029, 50.549], henin: [2.951, 50.421], lens: [2.828, 50.432], tournai: [3.389, 50.607],
  orchies: [3.244, 50.474],
  // the 115th Division's end: "the Vimy battle zone", drawn to Vimy at the eastern foot of the ridge
  vimy: [2.81, 50.372],
};

const route = (name, color, coords) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-neuve-chapelle', id: 'neuve-chapelle', battle: 'neuve-chapelle-1915',
    routes: ['bavarian-reserve-1915-03'],
    routeFiles: {
      // Edmonds: by train from Tourcoing and Roubaix to Wavrin (and Don, beside it) on the evening of 10 March,
      // then on foot westward to Halpegarbe after midnight
      'bavarian-reserve-1915-03': route('The 6th Bavarian Reserve Division comes by rail and on foot to Halpegarbe, 10–11 March 1915',
        'german', [P.tourcoing, P.roubaix, P.wavrin, P.halpegarbe]),
    },
    markers: {
      'neuve-chapelle': { lnglat: P.neuveChapelle, icon: 'flag', color: 'british', label: 'Neuve-Chapelle', rank: 2,
        note: 'Taken by the British on the morning of 10 March 1915' },
      'port-arthur': { lnglat: P.portArthur, icon: 'shield', color: 'british', label: 'Port Arthur',
        note: 'The German trench before it holds out, 10 March 1915' },
      'aubers-ridge': { lnglat: P.aubersRidge, icon: 'mountain', color: 'german', label: 'Aubers Ridge', rank: 1,
        note: 'The British objective, never reached, March 1915' },
      'la-bassee-1915': { lnglat: P.laBassee, icon: 'train-front', color: 'german', label: 'La Bassée',
        note: 'German link to Lille the attack threatens, March 1915' },
      'lille-1915': { lnglat: P.lille, icon: 'landmark', color: 'german', label: 'Lille',
        note: 'The city behind the German line, March 1915' },
    } },
  { dir: '020-second-ypres', id: 'second-ypres', battle: 'second-ypres-1915',
    routes: [], routeFiles: {},
    markers: {
      'ypres-1915': { lnglat: P.ypres, icon: 'landmark', color: 'british', label: 'Ypres', rank: 2,
        note: 'The town the salient covers, April 1915' },
      'hill-60': { lnglat: P.hill60, icon: 'mountain', color: 'british', label: 'Hill 60', rank: 1,
        image: 'hill-60-craters', note: 'Mined and taken by the British, 17 April 1915' },
      'steenstrate': { lnglat: P.steenstrate, icon: 'shield', color: 'french', label: 'Steenstrate',
        note: 'The French left on the canal, April 1915' },
      'langemarck-1915': { lnglat: P.langemark, icon: 'house', color: 'french', label: 'Langemark',
        note: 'Village in the French sector, April 1915' },
      'st-julien': { lnglat: P.stJulien, icon: 'house', color: 'british', label: 'Sint-Juliaan',
        note: 'Village behind the Canadian line, April 1915' },
      'gravenstafel': { lnglat: P.gravenstafel, icon: 'shield', color: 'british', label: 'Gravenstafel',
        note: 'The Canadian line on its ridge, April 1915' },
    } },
  // battles.yaml gives this page two battles; a page shows one card, and the check takes the last one planned
  { dir: '030-artois-and-aubers', id: 'artois-and-aubers', battle: 'aubers-festubert-1915',
    // the two divisions went the same night, so they draw together as one leg
    routes: [['german-58th-1915-05', 'german-115th-1915-05']],
    routeFiles: {
      // Edmonds: from Roubaix about 8.30 p.m. on 9 May, by Lille, Seclin and Hénin-Liétard to south of Lens
      'german-58th-1915-05': route('The German 58th Division goes by rail from Roubaix to Lens, night of 9 May 1915',
        'german', [P.roubaix, P.lille, P.seclin, P.henin, P.lens]),
      // Edmonds: from Tournai the same night, by Orchies to the Vimy battle zone
      'german-115th-1915-05': route('The German 115th Division goes by rail from Tournai to Vimy, night of 9 May 1915',
        'german', [P.tournai, P.orchies, P.vimy]),
    },
    markers: {
      'vimy-ridge': { lnglat: P.vimyRidge, icon: 'mountain', color: 'german', label: 'Vimy Ridge', rank: 2,
        note: "Philippe Pétain's corps reaches the crest, 9 May 1915" },
      'souchez-1915': { lnglat: P.souchez, icon: 'house', color: 'german', label: 'Souchez',
        note: 'The village the French cannot take, May–June 1915' },
      'neuville-saint-vaast': { lnglat: P.neuville, icon: 'flag', color: 'french', label: 'Neuville-Saint-Vaast', rank: 1,
        note: 'Taken by the French, about 10 June 1915' },
      'aubers-ridge-1915': { lnglat: P.aubersRidge, icon: 'mountain', color: 'german', label: 'Aubers Ridge',
        note: 'The British attack fails in a day, 9 May 1915' },
      'festubert': { lnglat: P.festubert, icon: 'flag', color: 'british', label: 'Festubert', rank: 1,
        note: 'The British night attack opens, 15 May 1915' },
    } },
];

const plan = name => load(fs.readFileSync(path.join(PLAN, name), 'utf8'));
const planPages = Object.fromEntries(plan('pages.yaml').map(p => [p.id, p]));
const planMap = plan('map.yaml');
const text = plan('text.yaml').pages;

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};
const day = w => (w instanceof Date ? w.toISOString().slice(0, 10) : String(w));

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Spring 1915"\n');
for (const p of pages) {
  const pl = planPages[p.id], mp = planMap[p.id];
  if (Object.keys(p.markers).join() !== pl.markers.join()) throw new Error(`markers of ${p.id} differ from the plan`);
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(pl.title)}\ndate: ${q(pl.date)}\nwhen: ${day(pl.when)}\nbbox: [${mp.bbox.join(', ')}]\n` +
    `zones: ${list(mp.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(pl.markers)}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  const routesDir = path.join(dir, 'routes');
  for (const f of fs.readdirSync(routesDir)) if (!(f.replace(/\.geojson$/, '') in p.routeFiles)) fs.rmSync(path.join(routesDir, f));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(routesDir, id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 080: wrote', pages.length, 'pages');
