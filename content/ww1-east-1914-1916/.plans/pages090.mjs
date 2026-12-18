// Writes the page files, routes and markers of section 090, romania. Run from the repo root:
//   node content/ww1-east-1914-1916/.plans/pages090.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-east-1914-1916/.plan/090-romania/{pages,map,battles,text}.yaml. The zones are the map
// keeper's (zones.mjs): this script lists them as map.yaml gives them and draws none. Two markers that pages of
// different `when` share, cobadin and dobruja, stand in shared/markers.yaml with a label and no note, in the block of
// this section, which this script writes again. The section has no phase pages, so its pages are numbered 010 to 070.
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';

const STORY = 'content/ww1-east-1914-1916';
const PLAN = `${STORY}/.plan/090-romania`;
const SEC = `${STORY}/pages/090-romania`;
const HEAD = '# Written by content/ww1-east-1914-1916/.plans/pages090.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the coordinates of each place's English Wikipedia article (fetched 18 December 2026), rounded to 0.001.
const P = {
  bucharest: [26.104, 44.432], brasov: [25.617, 45.667], sibiu: [24.152, 45.793], fagaras: [24.974, 45.845],
  sinaia: [25.551, 45.35], predealPass: [25.572, 45.513], turtucaia: [26.617, 44.05], cobadin: [28.232, 44.065],
  rasova: [27.934, 44.246], tuzla: [28.633, 44.0], constanta: [28.633, 44.167], cernavoda: [28.034, 44.338],
  ryahovo: [26.244, 43.989], surducPass: [23.375, 45.271], targuJiu: [23.275, 45.034], craiova: [23.817, 44.333],
  svishtov: [25.35, 43.617], zimnicea: [25.368, 43.652], ploiesti: [26.023, 44.941], focsani: [27.18, 45.7],
  braila: [27.957, 45.269], dobruja: [28.333, 44.45], transylvania: [24.5, 46.5],
  // Flămânda: its article (Prundu) stands 10 km inland and the offensive's article on Ryahovo; the marker stands on
  // the north bank of Natural Earth's Danube, across from Ryahovo, where the crossing began
  flamanda: [26.235, 44.06],
  // the rivers: a point of Natural Earth's line (ne_10m_rivers_europe) by the page's event
  danube: [25.781, 43.732],          // the border reach of 1913, west of Turtucaia, between Zimnicea and Ruse
  jiu: [23.378, 45.218],             // in the gorge between the Surduc Pass and Bumbești-Jiu
  arges: [25.972, 44.336],           // south-west of Bucharest, where the battle was fought
  argesEnd: [26.023, 44.325],
  siret: [27.525, 45.56],            // the lower Siret, between Focșani and its mouth
  // the regions with no point of their own in the article or one outside the frame: Wallachia's article points at
  // Bucharest, off the frame of the-jiu, so the label stands in the plain of Oltenia; Moldavia's has no coordinates,
  // so the label stands between Bacău [26.917, 46.583] and Iași [27.589, 47.162]
  wallachia: [24.6, 44.25], moldavia: [27.25, 46.87],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// Shared by pages of different `when` (cobadin, constanta-falls): a label and no note.
const SHARED = {
  cobadin: { lnglat: P.cobadin, icon: 'shield', label: 'Cobadin' },
  dobruja: { lnglat: P.dobruja, icon: 'map', label: 'the Dobruja' },
};

const pages = [
  { dir: '010-romania-enters-the-war', id: 'romania-enters-the-war',
    routes: ['romanian-armies-into-transylvania-1916', 'ninth-army-transylvania-1916'],
    routeFiles: {
      // a reconstruction (map.yaml): from Sinaia up the Prahova to the Predeal Pass, the one crossing drawn for all
      // the passes, down to Brașov and west along the Olt by Făgăraș to the edge of Sibiu, some 7 km short of it
      'romanian-armies-into-transylvania-1916': route(
        'Romanian armies cross the passes into Transylvania, 1916', 'romania',
        [P.sinaia, P.predealPass, P.brasov, [25.30, 45.78], P.fagaras, [24.60, 45.82], [24.25, 45.80]]),
      // Hindenburg's stations: Sibiu (Hermannstadt) 29 September, Brașov (Kronstadt) 8 October, then the passes;
      // the way between them is the Romanian route's, run back beside it
      'ninth-army-transylvania-1916': route(
        'The German Ninth Army of Falkenhayn drives the Romanians to the passes, September–October 1916', 'germany',
        [P.sibiu, [24.60, 45.82], P.fagaras, [25.30, 45.78], P.brasov, P.predealPass], { offset: 5 }),
    },
    markers: {
      bucharest: { lnglat: P.bucharest, icon: 'landmark', color: 'romania', label: 'Bucharest' },
      brasov: { lnglat: P.brasov, icon: 'flag', color: 'austria-hungary', label: 'Brașov', image: 'brasov-1916' },
      sibiu: { lnglat: P.sibiu, icon: 'flag', color: 'austria-hungary', label: 'Sibiu' },
      transylvania: { lnglat: P.transylvania, icon: 'map', color: 'austria-hungary', label: 'Transylvania' },
    } },
  { dir: '020-turtucaia', id: 'turtucaia', routes: [], routeFiles: {},
    markers: {
      turtucaia: { lnglat: P.turtucaia, icon: 'castle', color: 'bulgaria', label: 'Turtucaia' },
      danube: { lnglat: P.danube, icon: 'waves', label: 'the Danube' },
    } },
  { dir: '030-cobadin', id: 'cobadin',
    routes: ['flamanda-crossing-1916'],
    routeFiles: {
      // the crossing from the north bank at Flămânda to Ryahovo on the south bank, straight over the river
      'flamanda-crossing-1916': route('The Romanian Third Army crosses the Danube at Flămânda, 29 September 1916',
        'romania', [P.flamanda, P.ryahovo]),
    },
    markers: {
      cobadin: 'shared',
      rasova: { lnglat: P.rasova, icon: 'shield', color: 'romania', label: 'Rasova' },
      tuzla: { lnglat: P.tuzla, icon: 'shield', color: 'romania', label: 'Tuzla' },
      dobruja: 'shared',
      flamanda: { lnglat: P.flamanda, icon: 'flag', color: 'romania', label: 'Flămânda' },
      constanta: { lnglat: P.constanta, icon: 'anchor', color: 'romania', label: 'Constanța' },
    } },
  { dir: '040-constanta-falls', id: 'constanta-falls',
    routes: ['third-army-to-constanta-1916'],
    routeFiles: {
      // from the broken line at Cobadin north-east to the port; the stations are Hindenburg's and the article's,
      // the road no source's
      'third-army-to-constanta-1916': route('The Bulgarian Third Army takes Constanța, 19–22 October 1916', 'bulgaria',
        [P.cobadin, [28.45, 44.13], P.constanta]),
    },
    markers: {
      'constanta-taken': { lnglat: P.constanta, icon: 'anchor', color: 'bulgaria', label: 'Constanța',
        image: 'constanta-harbour-1916' },
      cernavoda: { lnglat: P.cernavoda, icon: 'train-front', color: 'central-powers-occupied', label: 'Cernavodă' },
      cobadin: 'shared',
      dobruja: 'shared',
    } },
  { dir: '050-the-jiu', id: 'the-jiu',
    routes: ['kuhne-through-the-jiu-1916'],
    routeFiles: {
      // Ludendorff's stations; between them the line follows Natural Earth's Jiu through the gorge to Bumbești-Jiu,
      // to Târgu Jiu, and down the valley to Craiova
      'kuhne-through-the-jiu-1916': route(
        "The group of Viktor Kühne breaks through by the Jiu to Craiova, November 1916", 'germany',
        [P.surducPass, [23.38, 45.198], [23.311, 45.097], P.targuJiu, [23.212, 44.984], [23.173, 44.911],
          [23.313, 44.832], [23.389, 44.711], [23.454, 44.577], [23.526, 44.529], [23.691, 44.41], P.craiova]),
    },
    markers: {
      'jiu-valley': { lnglat: P.jiu, icon: 'mountain', label: 'the Jiu' },
      'targu-jiu': { lnglat: P.targuJiu, icon: 'flag', color: 'central-powers-occupied', label: 'Târgu Jiu' },
      craiova: { lnglat: P.craiova, icon: 'flag', color: 'central-powers-occupied', label: 'Craiova',
        image: 'craiova-1916' },
      wallachia: { lnglat: P.wallachia, icon: 'map', label: 'Wallachia' },
    } },
  { dir: '060-the-arges', id: 'the-arges',
    routes: ['danube-army-to-the-arges-1916'],
    routeFiles: {
      // a reconstruction (map.yaml): over the Danube from Svishtov to Zimnicea, then straight to the Argeș
      // south-west of Bucharest, since no source gives the road
      'danube-army-to-the-arges-1916': route("Mackensen's Danube Army crosses the Danube to the Argeș, 23 November – 1 December 1916",
        'germany', [P.svishtov, P.zimnicea, P.argesEnd]),
    },
    markers: {
      arges: { lnglat: P.arges, icon: 'waves', label: 'the Argeș' },
      zimnicea: { lnglat: P.zimnicea, icon: 'flag', color: 'central-powers-occupied', label: 'Zimnicea' },
      'bucharest-taken': { lnglat: P.bucharest, icon: 'landmark', color: 'central-powers-occupied', label: 'Bucharest',
        image: 'bucharest-entry-1916' },
      ploiesti: { lnglat: P.ploiesti, icon: 'flame', color: 'central-powers-occupied', label: 'Ploiești',
        image: 'ploiesti-oil-fires-1916' },
    } },
  { dir: '070-to-moldavia', id: 'to-moldavia', routes: [], routeFiles: {},
    markers: {
      siret: { lnglat: P.siret, icon: 'waves', color: 'romania', label: 'the Siret', image: 'siret-front-1917' },
      focsani: { lnglat: P.focsani, icon: 'flag', color: 'central-powers-occupied', label: 'Focșani' },
      braila: { lnglat: P.braila, icon: 'flag', color: 'central-powers-occupied', label: 'Brăila' },
      moldavia: { lnglat: P.moldavia, icon: 'map', color: 'romania', label: 'Moldavia' },
    } },
];

// The page's sources: the works of each page's `files` in text.yaml, as references.urls names them.
const WORKS = {
  'geschkult.fu-berlin.de-en-e-mwme-Essays-Files-Hetzer-Rumanien.txt':
    'Gerhard Hetzer, "On the Romanian Campaign of the Central Powers 1916/17", Freie Universität Berlin',
  'e-book.fwf.ac.at-api-object-o-539-download.txt':
    'Manfried Rauchensteiner, The First World War and the End of the Habsburg Monarchy, 1914-1918 (2014)',
  'web.archive.org-web-2024id-https-encyclopedia.1914-1918-online.net-article-romania.txt':
    'Harald Heppner and Rudolf Gräf, "Romania", in 1914-1918-online. International Encyclopedia of the First World War',
  'archive.org-stream-outofmylife00hinduoft-outofmylife00hinduoft-djvu.txt.txt':
    'Paul von Hindenburg, Out of My Life, tr. F. A. Holt (1920)',
  'archive.org-stream-mywarmemories19101lude-mywarmemories19101lude-djvu.txt.txt':
    'Erich Ludendorff, My War Memories, 1914-1918, vol. 1 (1919)',
  'archive.org-stream-withrussianarmy02alfr-withrussianarmy02alfr-djvu.txt.txt':
    'Alfred Knox, With the Russian Army 1914-1917, vol. 2 (1921)',
};

const read = f => yamlLoad(fs.readFileSync(path.join(PLAN, f), 'utf8'));
const planPages = Object.fromEntries(read('pages.yaml').map(p => [p.id, p]));
const map = read('map.yaml');
const text = read('text.yaml');
const battles = Object.fromEntries(read('battles.yaml').map(b => [b.page, b.id]));

const planSources = id => {
  const files = text.pages?.[id]?.files;
  if (!files?.length) throw new Error('no files for ' + id);
  const works = [], wiki = [];
  for (const { file } of files) {
    const name = file.split('/').pop();
    if (file.startsWith('.wikipedia/')) wiki.push(name.replace(/\.wiki$/, '').replaceAll('_', ' '));
    else if (WORKS[name]) works.push(WORKS[name]);
    else throw new Error(`${id}: no work for ${file}`);
  }
  return [...works, ...(wiki.length ? ['Wikipedia: ' + wiki.join('; ')] : [])];
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const cap = s => s[0].toUpperCase() + s.slice(1);
const yamlMarker = (id, m) => {
  if (m.label.length > 30) throw new Error(`${id}: label over 30 characters`);
  if (m.note && m.note.length > 60) throw new Error(`${id}: note over 60 characters (${m.note.length})`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Romania"\n');
for (const p of pages) {
  const plan = planPages[p.id], m = map[p.id];
  const order = Object.keys(p.markers);
  if (order.join() !== plan.markers.join()) throw new Error(`${p.id}: markers differ from pages.yaml`);
  const planned = (m.routes ?? []).map(r => r.id);
  if (p.routes.join() !== planned.join()) throw new Error(`${p.id}: routes differ from map.yaml`);
  // the note of each own marker is the plan's `what`, its rank the plan's
  for (const [id, v] of Object.entries(p.markers)) {
    if (v === 'shared') continue;
    const what = m.markers[id]?.what;
    if (what) v.note = cap(what);
    if (m.markers[id]?.rank) v.rank = m.markers[id].rank;
  }
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const when = plan.when instanceof Date ? plan.when.toISOString().slice(0, 10) : plan.when;
  let y = HEAD + `title: ${q(plan.title)}\ndate: ${q(plan.date)}\nwhen: ${when}\n` +
    `bbox: [${m.bbox.join(', ')}]\nzones: ${list(m.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(order)}\n`;
  if (battles[p.id]) y += `battle: ${battles[p.id]}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  const own = Object.entries(p.markers).filter(([, v]) => v !== 'shared');
  const mfile = path.join(dir, 'markers.yaml');
  if (own.length) fs.writeFileSync(mfile, HEAD + own.map(([id, v]) => yamlMarker(id, v)).join(''));
  if (Object.keys(p.routeFiles).length) {
    const rdir = path.join(dir, 'routes');
    fs.mkdirSync(rdir, { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles)) {
      fs.writeFileSync(path.join(rdir, id + '.geojson'), JSON.stringify({ ...f, properties: { id, ...f.properties } }) + '\n');
    }
  }
}

// The section's block of shared/markers.yaml, between its two comment lines.
const SHARED_FILE = `${STORY}/shared/markers.yaml`;
const open = '# --- section 090: written by content/ww1-east-1914-1916/.plans/pages090.mjs, change it there ---\n';
const close = '# --- end of section 090 ---\n';
const block = open + Object.entries(SHARED).map(([id, v]) => yamlMarker(id, v)).join('') + close;
let shared = fs.existsSync(SHARED_FILE) ? fs.readFileSync(SHARED_FILE, 'utf8') : '';
const a = shared.indexOf(open), b = shared.indexOf(close);
shared = a >= 0 && b > a ? shared.slice(0, a) + block + shared.slice(b + close.length) : shared + block;
fs.writeFileSync(SHARED_FILE, shared);
console.log('section 090: wrote', pages.length, 'pages');
