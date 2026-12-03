// Writes the page files, routes and markers of section 060, the-volturno. Run from the repo root:
//   node content/expedition-of-the-thousand/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/expedition-of-the-thousand/.plan/060-the-volturno/{pages,map,text}.yaml. The comment
// over each route says what the line follows between the stations the sources give. The phase pages of the Volturno
// (021 to 029) are the battle implementor's, and this script writes none of them.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/expedition-of-the-thousand';
const SEC = `${STORY}/pages/060-the-volturno`;
const PLAN = `${STORY}/.plan/060-the-volturno`;
const HEAD = '# Written by content/expedition-of-the-thousand/.plans/pages060.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places. Most are the zone generator's points (zones.mjs, T) or the Volturno's ground (battles/volturno-1860.yaml);
// the rest are the places of today, from their coordinates on the map.
const P = {
  cattolica: [12.74, 43.963], pesaro: [12.91, 43.91], fano: [13.02, 43.84], senigallia: [13.22, 43.715],
  jesi: [13.243, 43.522], osimo: [13.482, 43.486], castelfidardo: [13.55, 43.46], loreto: [13.61, 43.44],
  ancona: [13.52, 43.62],
  sansepolcro: [12.14, 43.57], cittaDiCastello: [12.24, 43.46], umbertide: [12.33, 43.31], ponteSanGiovanni: [12.44, 43.09],
  perugia: [12.39, 43.11],
  caiazzo: [14.364, 41.178], capua: [14.213, 41.106], santaMaria: [14.255, 41.083], santAngelo: [14.262, 41.117],
  caserta: [14.333, 41.074], maddaloni: [14.383, 41.036],
  tronto: [13.88, 42.885], giulianova: [13.955, 42.75], pescara: [14.21, 42.46], chieti: [14.17, 42.35],
  sulmona: [13.93, 42.05], casteldisangro: [14.11, 41.785], macerone: [14.215, 41.65], isernia: [14.23, 41.59],
  venafro: [14.045, 41.485], teano: [14.07, 41.25], naples: [14.25, 40.85],
  garigliano: [13.763, 41.242], mola: [13.607, 41.256], gaeta: [13.585, 41.212],
  caprera: [9.457, 41.212], messinaCitadel: [15.566, 38.188], civitella: [13.67, 42.77], turin: [7.686, 45.07],
  palermo: [13.36, 38.115], aspromonte: [15.89, 38.17], portaPia: [12.501, 41.909],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-the-marches', id: 'the-marches', battle: 'castelfidardo-1860',
    // the two corps cross into the Pope's lands on the same day and march at once: one leg, drawn together
    routes: [['cialdini-1860-marches', 'della-rocca-1860-umbria']],
    routeFiles: {
      // from La Cattolica down the coast road by Pesaro, Fano and Senigallia, then inland up the Esino by Jesi and
      // across to Osimo and Castelfidardo, and north to Ancona; the towns are King's and Trevelyan's, the roads none's
      'cialdini-1860-marches': route("Enrico Cialdini's corps marches down the coast to Castelfidardo and Ancona, September 1860",
        'piedmont-sardinia', [P.cattolica, [12.83, 43.935], P.pesaro, [12.97, 43.875], P.fano, [13.12, 43.78], P.senigallia,
          [13.24, 43.66], [13.26, 43.58], P.jesi, [13.36, 43.50], P.osimo, P.castelfidardo, [13.53, 43.54], P.ancona]),
      // from Borgo San Sepolcro down the Tiber valley by Città di Castello and Umbertide to the foot of Perugia's hill,
      // as Trevelyan has it; the towns between the two ends follow the river and no source names them
      'della-rocca-1860-umbria': route("Enrico Della Rocca's corps marches down the Tiber to Perugia, September 1860",
        'piedmont-sardinia', [P.sansepolcro, P.cittaDiCastello, P.umbertide, [12.40, 43.20], P.ponteSanGiovanni, P.perugia]),
    },
    markers: {
      pesaro: { lnglat: P.pesaro, icon: 'castle', color: 'piedmont-sardinia', label: 'Pesaro',
        note: "Taken by Enrico Cialdini's corps, September 1860" },
      perugia: { lnglat: P.perugia, icon: 'castle', color: 'piedmont-sardinia', label: 'Perugia',
        note: 'Enrico Della Rocca takes it from the Pope, 14 September 1860' },
      castelfidardo: { lnglat: P.castelfidardo, icon: 'flag', color: 'piedmont-sardinia', label: 'Castelfidardo', rank: 2,
        note: 'Enrico Cialdini beats the Papal army, 18 September 1860' },
      loreto: { lnglat: P.loreto, icon: 'flag', color: 'piedmont-sardinia', label: 'Loreto', rank: 1,
        note: 'The Papal troops who fled here surrender, 19 September 1860' },
      ancona: { lnglat: P.ancona, icon: 'anchor', color: 'piedmont-sardinia', label: 'Ancona',
        note: 'The Papal fortress port surrenders, end of September 1860' },
    } },
  { dir: '020-the-volturno', id: 'the-volturno', battle: 'volturno-1860',
    routes: [], routeFiles: {},
    markers: {
      caiazzo: { lnglat: P.caiazzo, icon: 'flag', color: 'two-sicilies', label: 'Caiazzo',
        note: 'The Bourbons storm the hill town, 21 September 1860' },
      capua: { lnglat: P.capua, icon: 'castle', color: 'two-sicilies', label: 'Capua', rank: 3,
        note: 'The Bourbon army attacks out of the fortress, 1 October 1860' },
      'santa-maria-capua-vetere': { lnglat: P.santaMaria, icon: 'shield', color: 'garibaldi',
        label: 'Santa Maria Capua Vetere', rank: 2, note: 'General Milbitz commands the post here, 1 October 1860' },
      'sant-angelo-in-formis': { lnglat: P.santAngelo, icon: 'shield', color: 'garibaldi', label: "Sant'Angelo in Formis",
        rank: 1, note: 'Giacomo Medici commands, under Monte Tifata, 1 October 1860' },
      maddaloni: { lnglat: P.maddaloni, icon: 'shield', color: 'garibaldi', label: 'Maddaloni',
        note: 'Nino Bixio commands; a Bourbon column nears, 1 October 1860' },
      caserta: { lnglat: P.caserta, icon: 'flag', color: 'garibaldi', label: 'Caserta',
        note: 'István Türr holds the reserve here, 1 October 1860' },
    } },
  // 021 to 029 are left for the phase pages of the Volturno
  { dir: '030-near-teano', id: 'near-teano',
    routes: ['victor-emmanuel-1860-south'],
    routeFiles: {
      // straight from the Tronto near its mouth to Macerone, Isernia and Teano. Only those places are sourced
      // (060.32, 060.34, 060.37) and no claim names the road between them, so the line has no other bend. The line
      // ends at Teano as the town nearest the meeting, not as its place.
      'victor-emmanuel-1860-south': route('Victor Emmanuel II leads his army over the Tronto and south by Isernia, October 1860',
        'piedmont-sardinia', [P.tronto, P.macerone, P.isernia, P.teano]),
    },
    markers: {
      macerone: { lnglat: P.macerone, icon: 'flag', color: 'piedmont-sardinia', label: 'Macerone', rank: 2,
        note: 'The Piedmontese beat General Douglas Scotti, 20 October 1860' },
      isernia: { lnglat: P.isernia, icon: 'flag', color: 'two-sicilies', label: 'Isernia', rank: 1,
        note: 'Loyalists beat a Garibaldian force, 17 October 1860' },
      teano: { lnglat: P.teano, icon: 'handshake', color: 'piedmont-sardinia', label: 'Teano',
        note: 'Garibaldi meets Victor Emmanuel near here, 26 October 1860' },
      'naples-plebiscite': { lnglat: P.naples, icon: 'vote', color: 'garibaldi', label: 'Naples',
        note: 'The mainland votes for union, 21 October 1860' },
    } },
  { dir: '040-capua-and-caprera', id: 'capua-and-caprera',
    routes: ['cialdini-1860-garigliano', 'garibaldi-1860-caprera'],
    routeFiles: {
      // over the lower Garigliano where the Appian Way crosses it, then along the coast by Scauri to Formia (Mola)
      // and round the bay to Gaeta; the line ends where the coarse coast of the surface test still has land, a
      // kilometre short of the town. King gives the river, Mola and Gaeta; the point of the crossing is inferred.
      'cialdini-1860-garigliano': route('Enrico Cialdini forces the Garigliano and marches by Formia on Gaeta, November 1860',
        'piedmont-sardinia', [[13.80, 41.248], P.garigliano, [13.70, 41.268], [13.65, 41.27], P.mola, [13.585, 41.258], [13.56, 41.24],
          [13.555, 41.225], [13.568, 41.213]]),
      // out of the bay of Naples between Procida and Capri, west across the open Tyrrhenian, and in to the east shore
      // of Caprera; the two ends are sourced, the course between them is not
      'garibaldi-1860-caprera': route('Giuseppe Garibaldi sails from Naples home to Caprera, November 1860', 'garibaldi',
        [[14.255, 40.835], [14.15, 40.76], [14.05, 40.65], [13.2, 40.75], [11.5, 41.0], [10.2, 41.15], [9.6, 41.21], [9.49, 41.212]]),
    },
    markers: {
      garigliano: { lnglat: P.garigliano, icon: 'waves', color: 'piedmont-sardinia', label: 'Garigliano',
        note: 'Enrico Cialdini forces the river line, 3 November 1860' },
      'capua-falls': { lnglat: P.capua, icon: 'castle', color: 'piedmont-sardinia', label: 'Capua', rank: 1,
        note: 'The fortress raises the white flag, dawn of 2 November 1860' },
      'mola-di-gaeta': { lnglat: P.mola, icon: 'flag', color: 'piedmont-sardinia', label: 'Formia',
        note: 'Then Mola di Gaeta; taken after a sharp fight, November 1860' },
      'naples-handover': { lnglat: P.naples, icon: 'landmark', color: 'piedmont-sardinia', label: 'Naples', rank: 2,
        note: 'Garibaldi lays down the dictatorship, November 1860' },
      caprera: { lnglat: P.caprera, icon: 'house', color: 'piedmont-sardinia', label: 'Caprera',
        note: 'Garibaldi sails home to his island farm, November 1860' },
    } },
  { dir: '050-gaeta', id: 'gaeta', battle: 'gaeta-1860',
    routes: [], routeFiles: {},
    markers: {
      'gaeta-siege': { lnglat: P.gaeta, icon: 'castle', color: 'two-sicilies', label: 'Gaeta',
        note: 'Francis II besieged, 5 November 1860 – 13 February 1861' },
      'messina-citadel-1861': { lnglat: P.messinaCitadel, icon: 'castle', color: 'two-sicilies', label: 'Citadel of Messina',
        note: 'The Bourbon citadel gives up, March 1861' },
      'civitella-del-tronto': { lnglat: P.civitella, icon: 'castle', color: 'two-sicilies', label: 'Civitella del Tronto',
        note: 'The last Bourbon fortress gives up, March 1861' },
      'turin-1861': { lnglat: P.turin, icon: 'landmark', color: 'piedmont-sardinia', label: 'Turin',
        note: 'The first Italian Parliament meets, 18 February 1861' },
    } },
  { dir: '060-after-the-thousand', id: 'after-the-thousand',
    // No route for 1862: no strong source gives his road through Sicily or where he crossed to Calabria, and the
    // one file that names a landing is Wikipedia alone (see the plan's map.yaml). The marker on Aspromonte stays.
    routes: [], routeFiles: {},
    markers: {
      aspromonte: { lnglat: P.aspromonte, icon: 'mountain', color: 'piedmont-sardinia', label: 'Aspromonte',
        note: 'Garibaldi is shot and taken by royal troops, August 1862' },
      'rome-1870': { lnglat: P.portaPia, icon: 'flag', color: 'piedmont-sardinia', label: 'Rome',
        note: 'The Italian army enters by Porta Pia, 20 September 1870' },
      'caprera-later-years': { lnglat: P.caprera, icon: 'house', color: 'piedmont-sardinia', label: 'Caprera',
        note: "Garibaldi's last years; he dies here, June 1882" },
    } },
];

const planPages = yaml.load(fs.readFileSync(`${PLAN}/pages.yaml`, 'utf8'));
const planMap = yaml.load(fs.readFileSync(`${PLAN}/map.yaml`, 'utf8'));
const planText = yaml.load(fs.readFileSync(`${PLAN}/text.yaml`, 'utf8')).pages;
// each placeholder of the section's image list, and the image id that took its place
const imagesFile = `${STORY}/.plan/images/060.yaml`;
const placed = Object.fromEntries((fs.existsSync(imagesFile) ? yaml.load(fs.readFileSync(imagesFile, 'utf8')) || [] : [])
  .filter(e => e.placeholder && e.image).map(e => [e.placeholder, e.image]));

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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Volturno"\n');
for (const p of pages) {
  const plan = planPages.find(x => x.id === p.id);
  const map = planMap[p.id];
  // the marker ids are frozen: each as planned, in its order
  if (Object.keys(p.markers).join() !== plan.markers.join()) throw new Error(`markers of ${p.id} differ from the plan`);
  for (const [id, m] of Object.entries(p.markers)) {
    if (m.label.length > 30) throw new Error(`label of ${id} is ${m.label.length} long`);
    if (m.note.length > 60) throw new Error(`note of ${id} is ${m.note.length} long`);
    if ((map.markers[id].rank || 0) !== (m.rank || 0)) throw new Error(`rank of ${id} differs from the plan`);
  }
  // a marker's image is the one text.yaml gives it: its placeholder, or the image id that took its place
  for (const img of planText[p.id].images || []) {
    const on = String(img.on || '').match(/^marker (.+)$/);
    if (!on) continue;
    const id = placed[img.name] ?? img.name;
    if (id === 'none') delete p.markers[on[1]].image;
    else p.markers[on[1]].image = id;
  }
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(plan.title)}\ndate: ${q(plan.date)}\nwhen: ${plan.when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: ${list(map.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planText[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 060: wrote', pages.length, 'pages');
