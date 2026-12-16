// Writes the page files, routes and markers of section 050, amiens. Run from the repo root:
//   node content/ww1-west-1918/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1918/.plan/050-amiens/{pages,map,text}.yaml. Marker places are the plan's
// "about N E". Both routes are reconstructions: the sources give the stations and no road, and the comment over each
// says what the line follows. The phase pages of amiens-1918 (020, 030) are the battle implementor's.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const SEC = 'content/ww1-west-1918/pages/050-amiens';
const PLAN = 'content/ww1-west-1918/.plan/050-amiens';
const HEAD = '# Written by content/ww1-west-1918/.plans/pages050.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

const P = {
  amiens: [2.296, 49.894], villersBretonneux: [2.519, 49.868], moreuil: [2.484, 49.775], montdidier: [2.570, 49.648],
  spa: [5.865, 50.492], albert: [2.652, 50.001], arras: [2.778, 50.291], bapaume: [2.850, 50.103],
  // the old Roman road from Albert to Bapaume runs by Pozières and Le Sars
  pozieres: [2.726, 50.039], leSars: [2.785, 50.068],
  montSaintQuentin: [2.930, 49.950], peronne: [2.936, 49.932],
  dury: [2.988, 50.247], drocourt: [2.926, 50.390], queant: [3.034, 50.178],
  saintMihiel: [5.541, 48.888], vigneulles: [5.708, 49.026], verdun: [5.384, 49.160], metz: [6.176, 49.120],
  // up the Meuse valley from Saint-Mihiel by Dieue to Verdun, then west to Varennes on the east edge of the Argonne
  dieue: [5.425, 49.072], esnes: [5.215, 49.205], varennes: [5.032, 49.226],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-foch-plan-and-amiens', id: 'foch-plan-and-amiens', battle: 'amiens-1918',
    routeFiles: {},
    markers: {
      'amiens-july-1918': { lnglat: P.amiens, icon: 'landmark', color: 'britain', label: 'Amiens',
        note: "The rail junction Foch's plan is to free, 24 July 1918" },
      'villers-bretonneux-july-1918': { lnglat: P.villersBretonneux, icon: 'flag', color: 'britain',
        label: 'Villers-Bretonneux', note: "The Fourth Army's front east of Amiens, July 1918" },
      'moreuil-july-1918': { lnglat: P.moreuil, icon: 'flag', color: 'germany', label: 'Moreuil',
        note: "German-held, facing the French First Army, July 1918" },
      'montdidier-july-1918': { lnglat: P.montdidier, icon: 'flag', color: 'germany', label: 'Montdidier',
        note: 'German since 27 March, the south end of the salient' },
    } },
  // 020 and 030: the phase pages of amiens-1918
  { dir: '040-spa-and-albert', id: 'spa-and-albert', battle: 'albert-1918',
    routeFiles: {
      // Albert to Bapaume along the old Roman road by Pozières and Le Sars; the articles give the two towns and
      // their days, no road
      'third-army-1918-albert-bapaume': route("Byng's British Third Army goes from Albert to Bapaume, 22–29 August 1918",
        'britain', [P.albert, P.pozieres, P.leSars, P.bapaume]),
    },
    markers: {
      'spa-august-1918': { lnglat: P.spa, icon: 'crown', color: 'germany', label: 'Spa',
        note: 'The Kaiser hears the war cannot be won, 13–14 August 1918' },
      'albert-august-1918': { lnglat: P.albert, icon: 'flag', color: 'britain', label: 'Albert',
        note: "Taken by Byng's Third Army, 22 August 1918" },
      'arras-august-1918': { lnglat: P.arras, icon: 'flag', color: 'britain', label: 'Arras',
        note: 'The First Army joins the attack here, 26 August 1918' },
      'bapaume-august-1918': { lnglat: P.bapaume, icon: 'flag', color: 'britain', label: 'Bapaume',
        note: 'Taken by the British, 29 August 1918' },
    } },
  { dir: '050-mont-saint-quentin', id: 'mont-saint-quentin', battle: 'mont-saint-quentin-1918',
    routeFiles: {},
    markers: {
      'mont-saint-quentin-1918': { lnglat: P.montSaintQuentin, icon: 'mountain', color: 'australia',
        label: 'Mont Saint-Quentin', note: 'Stormed by the Australians, 31 August 1918', rank: 2 },
      'peronne-september-1918': { lnglat: P.peronne, icon: 'castle', color: 'australia', label: 'Péronne',
        note: 'Wholly in Australian hands, 2 September 1918', rank: 1 },
    } },
  { dir: '060-drocourt-queant-line', id: 'drocourt-queant-line', battle: 'drocourt-queant-1918',
    routeFiles: {},
    markers: {
      'dury-september-1918': { lnglat: P.dury, icon: 'flag', color: 'canada', label: 'Dury (Pas-de-Calais)',
        note: 'The Canadians break the line here, 2 September 1918', rank: 2 },
      'queant-september-1918': { lnglat: P.queant, icon: 'shield', color: 'germany', label: 'Quéant',
        note: 'The south end of the Drocourt-Quéant line, 1918' },
      'drocourt-september-1918': { lnglat: P.drocourt, icon: 'shield', color: 'germany', label: 'Drocourt',
        note: 'The north end of the Drocourt-Quéant line, 1918' },
    } },
  { dir: '070-saint-mihiel', id: 'saint-mihiel', battle: 'saint-mihiel-1918',
    routeFiles: {
      // north up the Meuse valley by Dieue to Verdun, then west by Esnes to Varennes on the east edge of the Argonne;
      // Grotelueschen gives about 43 miles north-west to the front between the Argonne and the Meuse, and no road
      'first-army-1918-to-the-argonne': route('The American First Army moves north from Saint-Mihiel by Verdun to the Argonne, September 1918',
        'usa', [P.saintMihiel, [5.50, 48.97], P.dieue, [5.41, 49.12], P.verdun, [5.30, 49.19], P.esnes, [5.12, 49.22], P.varennes]),
    },
    markers: {
      'saint-mihiel-1918': { lnglat: P.saintMihiel, icon: 'castle', color: 'france', label: 'Saint-Mihiel',
        note: 'The point of the salient, cleared 12–13 September 1918' },
      'vigneulles-1918': { lnglat: P.vigneulles, icon: 'crosshair', color: 'usa', label: 'Vigneulles',
        note: "The attack's two arms aim to meet here, 12 September 1918" },
      'verdun-september-1918': { lnglat: P.verdun, icon: 'castle', color: 'france', label: 'Verdun',
        note: 'On the way north to the Argonne, September 1918' },
      'metz-september-1918': { lnglat: P.metz, icon: 'castle', color: 'germany', label: 'Metz',
        note: 'The German fortress Pershing hoped to reach, 1918' },
    } },
];

const plan = yaml.load(fs.readFileSync(path.join(PLAN, 'pages.yaml'), 'utf8'));
const map = yaml.load(fs.readFileSync(path.join(PLAN, 'map.yaml'), 'utf8'));
const text = yaml.load(fs.readFileSync(path.join(PLAN, 'text.yaml'), 'utf8'));

// A marker's image is the plan's: the page image whose "on" names it.
const imageOf = (pageId, markerId) => {
  const im = (text.pages[pageId].images || []).find(i => i.on === `marker ${markerId}`);
  return im ? im.name : null;
};

const list = a => '[' + a.join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Amiens and the Hundred Days"\n');
for (const p of pages) {
  const pl = plan.find(x => x.id === p.id);
  const mp = map[p.id];
  if (!pl || !mp) throw new Error('no plan for ' + p.id);
  const markerIds = Object.keys(p.markers);
  if (markerIds.join() !== pl.markers.join()) throw new Error('markers of ' + p.id + ' differ from the plan');
  const routes = (mp.routes || []).map(r => r.id);
  if (routes.join() !== Object.keys(p.routeFiles).join()) throw new Error('routes of ' + p.id + ' differ from the plan');
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(pl.title)}\ndate: ${q(pl.date)}\nwhen: ${pl.when}\nbbox: [${mp.bbox.join(', ')}]\n` +
    `zones: ${list(mp.zones)}\n`;
  if (routes.length) y += `routes: ${list(routes)}\n`;
  y += `markers: ${list(markerIds)}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text.pages[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + markerIds.map(id => {
    const m = { ...p.markers[id] };
    const img = imageOf(p.id, id);
    if (img) m.image = img;
    if (m.rank === undefined && mp.markers[id].rank) m.rank = mp.markers[id].rank;
    return yamlMarker(id, m);
  }).join(''));
  if (routes.length) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    for (const [id, f] of Object.entries(p.routeFiles)) {
      fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
    }
  }
}
console.log('section 050: wrote', pages.length, 'pages');
