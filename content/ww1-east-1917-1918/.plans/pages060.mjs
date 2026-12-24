// Writes the page files, routes and markers of section 060, the-last-advance. Run from the repo root:
//   node content/ww1-east-1917-1918/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-east-1917-1918/.plan/060-the-last-advance/{pages,map,text}.yaml. The stations of a
// route are the plan's; the comment over each route says why the line runs as it does between them.
import fs from 'node:fs';
import path from 'node:path';
import { load as parse } from 'js-yaml';

const STORY = 'content/ww1-east-1917-1918';
const SEC = `${STORY}/pages/060-the-last-advance`;
const HEAD = `# Written by ${STORY}/.plans/pages060.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// The markers' places are map.yaml's. The other places are those of zones.mjs or, where it has none, the
// coordinates of the place's Wikipedia article.
const P = {
  riga: [24.106, 56.949], sigulda: [24.867, 57.15], wenden: [25.267, 57.317],
  kovel: [24.717, 51.217], lutsk: [25.33, 50.75], rovno: [26.252, 50.619], novograd: [27.633, 50.583],
  zhitomir: [28.66, 50.25], berdichev: [28.567, 49.9], fastov: [29.917, 50.083], kiev: [30.52, 50.45],
  dvinsk: [26.52, 55.87], rezhitsa: [27.343, 56.513], ostrov: [28.35, 57.35], pskov: [28.33, 57.82],
  minsk: [27.56, 53.90], narva: [28.19, 59.38],
  moon: [23.23, 58.60], virtsu: [23.524, 58.57], leal: [23.845, 58.681], reval: [24.75, 59.44],
  helsinki: [24.94, 60.17], kronstadt: [29.77, 60.00],
  czernowitz: [25.933, 48.3], chotin: [26.49, 48.507], kamenets: [26.583, 48.683], yarmolintsy: [26.84, 49.193],
  proskurov: [26.979, 49.42], zhmerinka: [28.1, 49.05], vapnyarka: [28.75, 48.533], birzula: [29.535, 47.742],
  brest: [23.70, 52.10], gomel: [31.00, 52.43], snovsk: [31.951, 51.82], mena: [32.217, 51.517],
  makoshino: [32.334, 51.467], doch: [32.581, 51.315], bakhmach: [32.83, 51.18], konotop: [33.2, 51.217],
  nezhin: [31.886, 51.038], grebenka: [32.417, 50.117], lubny: [33.0, 50.017], poltava: [34.551, 49.589],
  kharkov: [36.23, 49.99], odessa: [30.73, 46.48], nikolaev: [31.995, 46.975], kherson: [32.625, 46.642],
  perekop: [33.69, 46.16], armyansk: [33.691, 46.115], simferopol: [34.1, 44.95], bakhchisarai: [33.861, 44.753],
  sevastopol: [33.52, 44.61], bucharest: [26.10, 44.43], dobruja: [28.30, 44.60], passes: [25.55, 45.45],
  iasi: [27.59, 47.16],
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates } });

const pages = [
  { dir: '010-the-railway-war', id: 'the-railway-war',
    // the two groups set out on the same day, so they draw together
    routes: [['livonia-february-1918', 'volhynia-february-1918']],
    routeFiles: {
      // the road and railway from Riga up the Livonian Aa by Sigulda
      'livonia-february-1918': route('The German northern group goes into Livonia, from Riga to Wenden, February 1918',
        'germany', [P.riga, P.sigulda, P.wenden]),
      // the army report of 21 February has Rovno taken between Lutsk and Zhitomir; from there the straight road by
      // Novograd-Volynsk, since the railway makes a long bend south, outside the land reached by 24 February
      'volhynia-february-1918': route('The German southern group goes from Kovel by Lutsk to Zhitomir, February 1918',
        'germany', [P.kovel, P.lutsk, P.rovno, P.novograd, P.zhitomir]),
    },
    markers: {
      'dvinsk-falls': { lnglat: P.dvinsk, icon: 'castle', color: 'germany', image: 'dvinsk-dvina-bridge' },
      'minsk-falls': { lnglat: P.minsk, icon: 'flag', color: 'germany' },
      'lutsk-falls': { lnglat: P.lutsk, icon: 'flag', color: 'germany' },
      'zhitomir-falls': { lnglat: P.zhitomir, icon: 'flag', color: 'germany' },
    } },
  { dir: '020-reval-and-the-ice', id: 'reval-and-the-ice',
    // the two marches are of the same days
    routes: [['dvinsk-pskov-1918', 'moon-reval-1918'], 'fleet-reval-helsinki-1918'],
    routeFiles: {
      // the railway from Dvinsk by Rezhitsa and Ostrov: the report names the two ends alone
      'dvinsk-pskov-1918': route('German troops go from Dvinsk to Pskov, February 1918', 'germany',
        [P.dvinsk, P.rezhitsa, P.ostrov, P.pskov]),
      // over the frozen sound to the nearest point of the mainland, so this land route crosses water at its start
      'moon-reval-1918': route('German troops cross the ice from Moon and go by Leal to Reval, February 1918', 'germany',
        [P.moon, P.virtsu, [23.54, 58.60], [23.62, 58.63], P.leal, [24.2, 59.05], [24.5, 59.3], P.reval]),
      // out of the bay of Reval and straight over the gulf
      'fleet-reval-helsinki-1918': route('Russian ships go through the ice from Reval to Helsinki, February 1918',
        'russia', [[24.76, 59.455], [24.72, 59.54], [24.76, 59.68], [24.92, 60.0], [24.95, 60.10], [24.955, 60.147]]),
    },
    markers: {
      'reval-falls': { lnglat: P.reval, icon: 'castle', color: 'germany', image: 'reval-harbour-1918',
        // the plan's note has 62 characters, two over the limit
        note: 'The Russian ships leave, the Germans come in, February 1918' },
      'helsinki-fleet': { lnglat: P.helsinki, icon: 'anchor', color: 'finland' },
      'kronstadt-fleet': { lnglat: P.kronstadt, icon: 'anchor', color: 'russia' },
      'pskov-falls': { lnglat: P.pskov, icon: 'castle', color: 'germany' },
      'narva-reached': { lnglat: P.narva, icon: 'castle', color: 'russia' },
    } },
  { dir: '030-kiev-and-the-peace', id: 'kiev-and-the-peace',
    routes: ['zhitomir-kiev-1918', 'podolia-1918'],
    routeFiles: {
      // to Zhitomir as volhynia-february-1918; then the railways to Kiev, by Berdichev and Fastov, since Lieb and
      // Dornik have the troops keep to the railways
      'zhitomir-kiev-1918': route('German troops go from Lutsk by Zhitomir to Kiev, February – March 1918', 'germany',
        [P.lutsk, P.rovno, P.novograd, P.zhitomir, P.berdichev, [28.83, 49.72], P.fastov, P.kiev]),
      // by Chotin on the Dniester, reached by the army report of 2 March
      'podolia-1918': route('Austro-Hungarian troops go from Czernowitz to Kamenets-Podolsk, February – March 1918',
        'austria-hungary', [P.czernowitz, P.chotin, P.kamenets]),
    },
    markers: {
      'kiev-falls': { lnglat: P.kiev, icon: 'landmark', color: 'germany', image: 'germans-in-kiev-1918' },
      'brest-litovsk-peace': { lnglat: P.brest, icon: 'feather', color: 'germany', image: 'brest-litovsk-treaty-signed' },
    } },
  { dir: '040-bakhmach-and-ukraine', id: 'bakhmach-and-ukraine',
    // first the two divisions that close on Bakhmach, last the two corps that go on in March and April
    routes: [['gomel-bakhmach-1918', 'kiev-bakhmach-1918'], 'legion-konotop-1918', 'podolia-odessa-1918',
      ['kiev-kharkov-1918', 'odessa-sevastopol-1918']],
    routeFiles: {
      // the railway from Gomel, over the Desna at Makoshino, next to Doch
      'gomel-bakhmach-1918': route('A German division goes from Gomel by Doch to Bakhmach, March 1918', 'germany',
        [P.gomel, P.snovsk, P.mena, P.makoshino, P.doch, P.bakhmach]),
      // the railway by Nezhin
      'kiev-bakhmach-1918': route('A German division goes from Kiev to Bakhmach, March 1918', 'germany',
        [P.kiev, P.nezhin, P.bakhmach]),
      // the railway by Lubny and Poltava: Lieb and Dornik have the corps go on Poltava and Kharkov
      'kiev-kharkov-1918': route('German troops go from Kiev to Kharkov, March – April 1918', 'germany',
        [P.kiev, P.grebenka, P.lubny, P.poltava, P.kharkov]),
      // by Nikolaev, taken on 17 March (Lieb and Dornik), round the heads of the inlets; in the Crimea by Simferopol
      'odessa-sevastopol-1918': route('German troops go from Odessa by Kherson and Perekop to Sevastopol, March – April 1918',
        'germany', [P.odessa, [30.80, 46.62], [31.0, 47.05], [31.4, 47.1], [31.75, 46.97], [31.92, 46.968], P.nikolaev, P.kherson, [33.1, 46.5], P.perekop,
          P.armyansk, [33.85, 45.9], [34.0, 45.4], P.simferopol, P.bakhchisarai, [33.72, 44.62], [33.60, 44.595],
          P.sevastopol]),
      // the railway to Odessa by Zhmerinka, which the army report of 3 March has taken by troops of both empires
      'podolia-odessa-1918': route('Austro-Hungarian troops go from Kamenets-Podolsk to Odessa, March 1918',
        'austria-hungary', [P.kamenets, P.yarmolintsy, P.proskurov, P.zhmerinka, P.vapnyarka, P.birzula, [30.08, 46.85],
          P.odessa]),
      // the railway east
      'legion-konotop-1918': route('The trains of the Czechoslovak Legion leave Bakhmach for Konotop, March 1918',
        'czechoslovak', [P.bakhmach, P.konotop]),
    },
    markers: {
      'bakhmach': { lnglat: P.bakhmach, icon: 'train-front', color: 'czechoslovak', image: 'bakhmach-station-1918' },
      'gomel-march': { lnglat: P.gomel, icon: 'flag', color: 'germany' },
      'odessa-falls': { lnglat: P.odessa, icon: 'anchor', color: 'germany', image: 'odessa-harbour-1918' },
      'kharkov-falls': { lnglat: P.kharkov, icon: 'flag', color: 'germany' },
      'perekop': { lnglat: P.perekop, icon: 'flag', color: 'germany' },
      'sevastopol-falls': { lnglat: P.sevastopol, icon: 'anchor', color: 'germany' },
    } },
  { dir: '050-the-peace-of-bucharest', id: 'the-peace-of-bucharest',
    routes: [], routeFiles: {},
    markers: {
      'bucharest-peace': { lnglat: P.bucharest, icon: 'feather', color: 'central-powers-occupied',
        image: 'bucharest-treaty-signing-1918' },
      'dobruja-ceded': { lnglat: P.dobruja, icon: 'map', color: 'central-powers-occupied' },
      'carpathian-passes-ceded': { lnglat: P.passes, icon: 'mountain', color: 'austria-hungary', label: 'The Carpathians' },
      'moldavia-may': { lnglat: P.iasi, icon: 'map', color: 'romania' },
    } },
];

// Titles, dates, zones, frames, names and notes are read from the plan, so the pages cannot drift from it.
const plan = f => parse(fs.readFileSync(`${STORY}/.plan/060-the-last-advance/${f}.yaml`, 'utf8'));
const planPages = plan('pages'), planMap = plan('map'), planText = plan('text');
const textOf = id => (planText.pages ?? planText)[id];

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m, planned) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  return s + `  label: ${q(m.label ?? planned.name)}\n  note: ${q(m.note ?? planned.note)}\n`;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Last Advance"\n');
for (const p of pages) {
  const pp = planPages.find(x => x.id === p.id), pm = planMap[p.id];
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\nwhen: ${pp.when}\nbbox: [${pm.bbox.join(', ')}]\n` +
    `zones: ${list(pm.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(pp.markers)}\n`;
  if (pp.battles.length) y += `battle: ${pp.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + textOf(p.id).sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + pp.markers.map(id => yamlMarker(id, p.markers[id], pm.markers[id])).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'),
      JSON.stringify({ ...f, properties: { id, ...f.properties } }) + '\n');
  }
}
console.log('section 060: wrote', pages.length, 'pages');
