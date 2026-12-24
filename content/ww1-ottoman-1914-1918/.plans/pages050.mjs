// Writes the page files, routes and markers of section 050, kut-and-erzurum. Run from the repo root:
//   node content/ww1-ottoman-1914-1918/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Title, dates, frame, zones, battle and sources are read from the plan, .plan/050-kut-and-erzurum/, so a
// change there needs a rerun alone. The comment over each route says what its line follows.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';

const STORY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLAN = path.join(STORY, '.plan', '050-kut-and-erzurum'), SEC = path.join(STORY, 'pages', '050-kut-and-erzurum');
const HEAD = '# Written by content/ww1-ottoman-1914-1918/.plans/pages050.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);
// the dates stay the text the plan gives
const read = f => yaml.load(fs.readFileSync(path.join(PLAN, f), 'utf8'), { schema: yaml.JSON_SCHEMA });

// Places: the plan's coordinates where it gives them, else OpenStreetMap's, else as the comment says.
const P = {
  ctesiphon: [44.567, 33.094], baghdad: [44.39, 33.34], kut: [45.825, 32.506],
  // Moberly: ten miles' march below Aziziya, the camp's southern face on the river
  ummAtTubul: [45.18, 32.79],
  suvla: [26.228, 40.305], anzac: [26.282, 40.245], helles: [26.178, 40.043],
  imbros: [25.955, 40.18], imbrosBay: [25.985, 40.169],   // the bay at the island's eastern end, nearest the beaches
  koprukoy: [41.873, 39.971], hasankale: [41.674, 39.977], erzurum: [41.27, 39.905],
  deveboynu: [41.40, 39.965],                             // the ridge south of the Çobandede fort, by the road
  kargapazar: [41.568, 40.18], tafet: [41.392, 40.095],
  hanna: [46.12, 32.65], sheikhSaad: [46.272, 32.573], wadi: [46.184, 32.63], dujaila: [45.954, 32.488],
  sannaiyat: [46.05, 32.65], baitIsa: [45.98, 32.56],
  arhavi: [41.305, 41.348], vice: [41.141, 41.271], atina: [40.887, 41.18], mapavri: [40.724, 41.088],
  rize: [40.52, 41.025], of: [40.269, 40.948], surmene: [40.113, 40.913], karadere: [40.06, 40.934], trabzon: [39.73, 41.002],
};

// Down the left bank of the Tigris from Ctesiphon to Kut, a little inland of Natural Earth's river, over the necks of
// its bends
const TIGRIS = [P.ctesiphon, [44.62, 33.092], [44.66, 33.045], [44.75, 33.04], [44.79, 33.00], [44.86, 32.975], [44.93, 32.935],
  [44.985, 32.90], [45.05, 32.912], [45.09, 32.88], [45.11, 32.815], P.ummAtTubul, [45.285, 32.785], [45.30, 32.715],
  [45.345, 32.67], [45.40, 32.65], [45.445, 32.595], [45.51, 32.607], [45.55, 32.57], [45.60, 32.565], [45.65, 32.575],
  [45.71, 32.57], [45.745, 32.54], [45.79, 32.545], P.kut];
// the road from Köprüköy to Hasankale
const ROAD = [P.koprukoy, [41.78, 39.975], P.hasankale];

const pages = [
  { dir: '010-ctesiphon', id: 'ctesiphon', routes: ['british-retreat-1915', 'ottoman-pursuit-1915'],
    routeFiles: {
      'british-retreat-1915': ["Charles Townshend's division falls back from Ctesiphon to Kut, 25 November – 3 December 1915", 'britain', TIGRIS],
      // from the mouth of the Diyala down the same bank, set to the inland side so that both lines show
      'ottoman-pursuit-1915': ['The Ottoman force follows from the Diyala to Kut, 25 November – 7 December 1915', 'ottoman',
        [[44.52, 33.225], [44.535, 33.175], [44.585, 33.13], ...TIGRIS.slice(1)], { offset: -5 }],
    },
    markers: {
      'ctesiphon': [P.ctesiphon, 'swords', 'ottoman', 'Ctesiphon', 'British take the first line, 22 November 1915'],
      'baghdad-1915': [P.baghdad, 'landmark', 'ottoman', 'Baghdad', 'The aim of the British advance, November 1915'],
      'umm-at-tubul': [P.ummAtTubul, 'tent', 'ottoman', 'Umm at Tubul', 'Charles Townshend fights off the pursuit, 1 December 1915'],
      'kut-besieged': null,
    } },
  { dir: '020-the-allies-leave-gallipoli', id: 'the-allies-leave-gallipoli',
    routes: [['suvla-evacuation-1915', 'anzac-evacuation-1915'], 'helles-evacuation-1916'],
    routeFiles: {
      // straight over the open water; only the two ends are given
      'suvla-evacuation-1915': ['Ships take the troops of Suvla Bay to Imbros, December 1915', 'britain',
        [[26.222, 40.308], [26.10, 40.265], [26.03, 40.205], P.imbrosBay]],
      'anzac-evacuation-1915': ['Ships take the troops of Anzac Cove to Imbros, December 1915', 'britain',
        [[26.262, 40.243], [26.15, 40.215], [26.04, 40.183], P.imbrosBay]],
      // round the island's eastern cape
      'helles-evacuation-1916': ['Ships take the troops of Cape Helles to Imbros, January 1916', 'britain',
        [[26.165, 40.044], [26.09, 40.09], [26.035, 40.145], [26.022, 40.17], P.imbrosBay]],
    },
    markers: {
      'suvla-evacuation': [P.suvla, 'ship', 'britain', 'Suvla Bay', 'The last Allied men leave, about 5 am, 20 December 1915', 'suvla-stores-evacuation-1915'],
      'anzac-evacuation': [P.anzac, 'ship', 'britain', 'Anzac Cove', 'The last Allied men leave, about 4 am, 20 December 1915', 'anzac-before-evacuation-1915'],
      'helles-evacuation': [P.helles, 'ship', 'britain', 'Cape Helles', 'The last Allied boat leaves, 3.45 am, 9 January 1916', 'w-beach-helles-january-1916'],
      'imbros-1915': [P.imbros, 'anchor', 'greece', 'Imbros', 'Troops from the beaches land here, December 1915'],
    } },
  { dir: '030-erzurum', id: 'erzurum',
    routes: ['ottoman-retreat-1916', ['russian-kargapazar-1916', 'russian-turkestan-1916']],
    routeFiles: {
      'ottoman-retreat-1916': ['The Ottoman Third Army falls back to the forts of Erzurum, January 1916', 'ottoman',
        [...ROAD, [41.55, 39.985], [41.47, 39.975], P.deveboynu], { offset: 5 }],
      // the road to Hasankale, north on to the ridge at the peak OpenStreetMap names Kargapazarı Dağları, west down
      // south of Fort Tafet, which the division outflanked, and over the plain
      'russian-kargapazar-1916': ['Russian riflemen cross the Kargapazar ridge to Erzurum, January – February 1916', 'russia',
        [...ROAD, [41.63, 40.07], P.kargapazar, [41.48, 40.10], [41.40, 40.055], [41.33, 39.98], P.erzurum]],
      // down the valley by the Karagöbek fort to Fort Tafet, both on OpenStreetMap, and past Dumlu over the plain
      'russian-turkestan-1916': ['The Russian II Turkestan Corps comes through the Gürcü Boğazı pass, February 1916', 'russia',
        [[41.467, 40.215], [41.432, 40.157], P.tafet, [41.345, 40.05], [41.28, 39.97], P.erzurum]],
    },
    markers: {
      'koprukoy-1916': [P.koprukoy, 'flag', 'ottoman', 'Köprüköy', 'The Russians break the Ottoman line, 10–19 January 1916'],
      'hasankale-1916': [P.hasankale, 'flag', 'ottoman', 'Hasankale', 'The Russians enter, 19 January 1916'],
      'deveboynu': [P.deveboynu, 'shield', 'ottoman', 'The Deveboynu ridge', 'Its Ottoman forts are given up, evening of 15 February 1916'],
      'kargapazar': [P.kargapazar, 'mountain-snow', 'ottoman', 'Kargapazar', 'The Russians cross it in snow, February 1916'],
      'erzurum-1916-falls': [P.erzurum, 'castle', 'ottoman', 'Erzurum', 'The Russians enter, 16 February 1916', 'erzurum-captured-flags-1916'],
    } },
  { dir: '040-hanna', id: 'hanna', routes: ['tigris-corps-1916', 'dujaila-march-1916'],
    routeFiles: {
      // up the left bank, where the Wadi and the Hanna trenches lay
      'tigris-corps-1916': ['The British Tigris Corps comes up the river from Ali Gharbi to Hanna, 4–21 January 1916', 'britain',
        [[46.688, 32.478], [46.64, 32.507], [46.56, 32.52], [46.48, 32.545], [46.35, 32.545], [46.30, 32.567], [46.268, 32.582],
          [46.225, 32.60], [46.195, 32.64], [46.155, 32.657], [46.125, 32.66]]],
      // Moberly, ch. XXIII: from the rendezvous six miles on a bearing of 206° to the point of divergence, four and a
      // half miles east-north-east of the redoubt. Both points are measured back from the redoubt
      'dujaila-march-1916': ['The Tigris Corps marches by night to the Dujaila redoubt, 7–8 March 1916', 'britain',
        [[46.10, 32.638], [46.07, 32.591], [46.025, 32.513], P.dujaila]],
    },
    markers: {
      'hanna': [P.hanna, 'swords', 'ottoman', 'Hanna', 'The British attack fails, 21 January 1916'],
      'sheikh-saad': [P.sheikhSaad, 'flag', 'britain', 'Sheikh Saad', "The first fight for Kut's relief, 6–9 January 1916"],
      'wadi-1916': [P.wadi, 'waves', 'britain', 'The Wadi', 'The Ottoman force slips away at night, 13 January 1916'],
      'dujaila': [P.dujaila, 'shield', 'ottoman', 'Dujaila redoubt', "Fenton Aylmer's second attempt fails, 8 March 1916"],
      'kut-besieged': null,
    } },
  { dir: '050-trabzon', id: 'trabzon', routes: [['lyakhov-coast-1916', 'plastun-convoy-1916']],
    routeFiles: {
      // along the shore, kept just inside Natural Earth's coast
      'lyakhov-coast-1916': ["Vladimir Lyakhov's force moves along the coast to Trabzon, 5 February – 18 April 1916", 'russia',
        [P.arhavi, [41.22, 41.30], P.vice, [40.98, 41.195], P.atina, [40.80, 41.14], P.mapavri, [40.62, 41.055], P.rize, [40.40, 40.99],
          P.of, [40.18, 40.922], P.surmene, P.karadere, [39.95, 40.955], [39.88, 40.943], [39.82, 40.97], [39.76, 40.992], P.trabzon]],
      // only the ports are given: straight over the sea, then off the shore from Rize to Sürmene
      'plastun-convoy-1916': ['Ships bring fresh Russian troops from Novorossiysk to Rize and Sürmene, 7–8 April 1916', 'russia',
        [[37.80, 44.60], [39.90, 41.90], [40.50, 41.05], [40.41, 41.06], [40.25, 40.995], [40.12, 40.935]]],
    },
    markers: {
      'arhavi': [P.arhavi, 'waves', 'ottoman', 'The Arhavi', 'Russian ships shell the Ottoman line, 5 February 1916'],
      'atina-pazar': [P.atina, 'anchor', 'ottoman', 'Atina', 'Russian troops land at dawn, 4 March 1916'],
      'rize': [P.rize, 'anchor', 'ottoman', 'Rize', 'About 18,000 fresh Russian troops land, 7 April 1916'],
      'surmene': [P.surmene, 'anchor', 'ottoman', 'Sürmene', 'A Russian brigade lands before dawn, 8 April 1916'],
      'karadere': [P.karadere, 'waves', 'ottoman', 'The Karadere', 'The Russians cross the river, 14 April 1916'],
      'trabzon-1916': [P.trabzon, 'castle', 'ottoman', 'Trabzon', 'The Russians enter, 18 April 1916', 'trabzon-russians-1916'],
    } },
  { dir: '060-kut-surrenders', id: 'kut-surrenders', routes: [['gorringe-left-bank-1916', 'gorringe-right-bank-1916']],
    routeFiles: {
      'gorringe-left-bank-1916': ["George Gorringe's troops go from Hanna to Sannaiyat, 5–22 April 1916", 'britain',
        [[46.125, 32.66], [46.09, 32.668], [46.055, 32.655]]],
      // the right bank from opposite Hanna, south of the river
      'gorringe-right-bank-1916': ["George Gorringe's troops go up the right bank to Bait Isa, 5–17 April 1916", 'britain',
        [[46.11, 32.638], [46.06, 32.615], [46.02, 32.59], P.baitIsa]],
    },
    markers: {
      'kut-besieged': null,
      'sannaiyat': [P.sannaiyat, 'shield', 'ottoman', 'Sannaiyat', 'The last attack for Kut fails, 22 April 1916'],
      'bait-isa': [P.baitIsa, 'flag', 'ottoman', 'Bait Isa', 'Taken on 17 April 1916, then held back by night attacks'],
    } },
];

// A marker of more than one page: an id is defined once in the whole story, so it stands in shared/markers.yaml, and
// null on its pages. Other sections may keep entries there too, so only this one is written.
const SHARED = { 'kut-besieged': [P.kut, 'shield', 'britain', 'Kut'] };

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const planned = Object.fromEntries(read('pages.yaml').filter(p => p.id).map(p => [p.id, p]));
const map = read('map.yaml'), text = read('text.yaml');
const battle = Object.fromEntries(read('battles.yaml').map(b => [b.page, b.id]));
const yamlMarker = (id, [lnglat, icon, color, label, note, image]) => {
  if (label.length > 30 || (note ?? '').length > 60) throw new Error(`the label or note of ${id} is too long`);
  return `${id}:\n  lnglat: [${lnglat.join(', ')}]\n  icon: ${icon}\n  color: ${color}\n` + (image ? `  image: ${image}\n` : '') +
    `  label: ${q(label)}\n` + (note ? `  note: ${q(note)}\n` : '');
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Kut and Erzurum"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir), pl = planned[p.id];
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  const when = pl.until ? `{ from: ${pl.when}, to: ${pl.until} }` : pl.when;
  let y = HEAD + `title: ${q(pl.title)}\ndate: ${q(pl.date)}\nwhen: ${when}\nbbox: [${map[p.id].bbox.join(', ')}]\n` +
    `zones: ${list(map[p.id].zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (battle[p.id]) y += `battle: ${battle[p.id]}\n`;
  // The writer or a reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml'), old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m), plan = (text.pages ?? text)[p.id].sources;
  y += kept ? kept[0] : 'sources:\n' + plan.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + Object.entries(p.markers).filter(([, m]) => m).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, [name, color, coordinates, extra]] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify({ type: 'Feature',
      properties: { id, name, style: 'solid', arrows: true, color, ...extra },
      geometry: { type: 'LineString', coordinates } }) + '\n');
  }
}
const sharedFile = path.join(STORY, 'shared', 'markers.yaml');
let shared = fs.existsSync(sharedFile) ? fs.readFileSync(sharedFile, 'utf8') : '';
for (const [id, m] of Object.entries(SHARED)) {
  const entry = yamlMarker(id, m), old = shared.match(new RegExp(`^${id}:\\n(?:  .*\\n)+`, 'm'));
  shared = old ? shared.replace(old[0], entry) : shared + (shared && !shared.endsWith('\n') ? '\n' : '') +
    '# written by .plans/pages050.mjs, for the pages of section 050\n' + entry;
}
if (!fs.existsSync(sharedFile) || fs.readFileSync(sharedFile, 'utf8') !== shared) fs.writeFileSync(sharedFile, shared);
console.log('section 050: wrote', pages.length, 'pages');
