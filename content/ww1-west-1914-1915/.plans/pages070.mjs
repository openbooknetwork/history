// Writes the page files, routes and markers of section 070, the-line. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages070.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/070-the-line/{pages,map,text}.yaml.
// A marker stands at the coordinates of its Wikipedia article, unless the comment beside it says otherwise.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1914-1915';
const SEC = `${STORY}/pages/070-the-line`;
const HEAD = `# Written by ${STORY}/.plans/pages070.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const ZONES = ['germany-winter-1914', 'france-winter-1914', 'belgium-winter-1914', 'britain-1914', 'neutral-1914'];
const BETHUNE = [2.6408, 50.5303], GIVENCHY = [2.7586, 50.5294];

const pages = [
  { dir: '010-one-line-to-the-sea', id: 'one-line-to-the-sea',
    title: 'One Line from the Sea to Switzerland', date: 'Late November 1914', when: '1914-11-22',
    bbox: [2.0, 46.9, 7.9, 51.4], // south of the plan's 47.3: the map's credit covered the label of swiss-frontier
    markers: {
      'nieuwpoort-line': { lnglat: [2.75, 51.1167], icon: 'waves', color: 'belgium', label: 'Nieuwpoort',
        note: 'The line meets the North Sea here, November 1914' },
      'bethune-coalfield': { lnglat: BETHUNE, icon: 'pickaxe', color: 'france', label: 'Béthune',
        note: 'Miners work under German shelling behind the Allied line' },
      'noyon-winter-1914': { lnglat: [2.9997, 49.5817], icon: 'flag', color: 'germany', label: 'Noyon',
        note: 'The German line is 90 km from Paris here, November 1914' },
      'st-mihiel': { lnglat: [5.5436, 48.8892], icon: 'flag', color: 'germany', label: 'Saint-Mihiel',
        note: 'In a German salient on the Meuse since 24 September 1914' },
      // reconstruction: no source places the line in the hills. The middle of the range, on the German zone's edge
      'vosges': { lnglat: [7.0812, 48.1046], icon: 'mountain', color: 'germany', label: 'The Vosges',
        note: 'The front has not moved here since the early autumn of 1914' },
      // reconstruction: no source names the place. Where the German zone's edge meets the Swiss frontier
      'swiss-frontier': { lnglat: [7.1424, 47.4882], icon: 'flag', color: 'neutral', label: 'Swiss frontier',
        note: 'The southern end of the line, November 1914' },
    } },
  { dir: '020-the-trenches', id: 'the-trenches',
    title: 'The First Winter in the Trenches', date: 'November 1914 – March 1915', when: '1914-11-23',
    bbox: [2.6, 50.43, 3.02, 50.84], // south of the plan's 50.48: the legend covered the start of the route at Béthune
    routes: {
      // reconstruction: Edmonds (1915, vol. I, p. 21) gives the two ends and no road between them. The line crosses
      // the La Bassée canal by Béthune and keeps just north of it, as the canal runs in OpenStreetMap
      'first-division-givenchy-1914': { color: 'britain', coords: [BETHUNE, [2.675, 50.5405], [2.712, 50.538], GIVENCHY],
        name: 'The British 1st Division goes from Béthune to win back Givenchy, 21 December 1914' },
    },
    markers: {
      'festubert': { lnglat: [2.7375, 50.5442], icon: 'swords', color: 'britain', label: 'Festubert',
        note: 'Trenches lost and won back in a night, 23 November 1914' },
      'wijtschate-december': { lnglat: [2.8839, 50.7861], icon: 'swords', color: 'germany', label: 'Wijtschate',
        note: 'A British and French attack fails, 14 December 1914' },
      'givenchy': { lnglat: GIVENCHY, icon: 'bomb', color: 'britain', label: 'Givenchy', rank: 2,
        note: 'Ten mines, then a German attack, 20 December 1914' },
      'cuinchy': { lnglat: [2.7494, 50.52], icon: 'swords', color: 'britain', label: 'Cuinchy', rank: 1,
        note: 'Fights for the brickstacks, January and February 1915' },
      // the point of the article on the actions of St Eloi Craters
      'st-eloi': { lnglat: [2.8919, 50.81], icon: 'bomb', color: 'britain', label: 'Sint-Elooi',
        note: 'Two German mines and an attack, 14 March 1915' },
      // reconstruction: the source names the river and no place. On the frontier of belgium-1914, which follows the
      // Lys here, between Armentières and Frelinghien
      'lys': { lnglat: [2.8998, 50.7035], icon: 'waves', color: 'britain', label: 'The Lys',
        note: 'The river rises about 2 m in the winter of 1914 to 1915' },
    } },
  { dir: '030-first-champagne', id: 'first-champagne',
    title: 'The French Attack in Champagne', date: '20 December 1914 – 17 March 1915', when: '1914-12-20',
    bbox: [4.35, 49.08, 4.9, 49.32], battle: 'first-champagne-1914',
    markers: {
      'perthes': { lnglat: [4.6231, 49.1802], icon: 'swords', color: 'france', label: 'Perthes-lès-Hurlus',
        note: 'The Germans name four battles after this village' },
      // under the battle's card, which stands at the village
      'souain': { lnglat: [4.5442, 49.1844], icon: 'swords', color: 'france', label: 'Souain',
        note: 'The French attack in this sector, winter of 1914 to 1915' },
      'beausejour': { lnglat: [4.7028, 49.1858], icon: 'swords', color: 'france', label: 'Beauséjour',
        note: 'The French I Colonial Corps attacks here, 21 December 1914' },
      'massiges': { lnglat: [4.7508, 49.1878], icon: 'mountain', color: 'france', label: 'Massiges',
        note: 'The Germans hold the hill shaped like a hand above it' },
    } },
  { dir: '040-christmas-1914', id: 'christmas-1914',
    title: 'Christmas 1914', date: '25 – 26 December 1914', when: '1914-12-25',
    bbox: [2.66, 50.56, 3.06, 50.78],
    markers: {
      'ploegsteert': { lnglat: [2.8781, 50.7244], icon: 'camera', color: 'britain', label: 'Ploegsteert',
        image: 'christmas-truce-ploegsteert', note: 'A rifleman photographs the meeting, 25 December 1914' },
      'frelinghien': { lnglat: [2.935, 50.7125], icon: 'handshake', color: 'germany', label: 'Frelinghien',
        note: 'Two captains agree not to shoot, 25 December 1914' },
      // reconstruction: no source read gives the point. The German zone's edge between Armentières and Neuve Chapelle
      'rouge-banc': { lnglat: [2.85, 50.622], icon: 'cross', color: 'germany', label: 'Rouge Banc',
        note: 'Men of both sides bury their dead, 25 December 1914' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/070-the-line/text.yaml`, 'utf8');
const planSources = id => {
  const rest = plan.slice(plan.indexOf(`\n  ${id}:\n`) + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z0-9-]*:\n/);
  const m = (next < 0 ? rest : rest.slice(0, next + 2)).match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const yamlMarker = (id, m) => `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n` +
  (m.color ? `  color: ${m.color}\n` : '') + (m.image ? `  image: ${m.image}\n` : '') +
  `  label: ${q(m.label)}\n  note: ${q(m.note)}\n` + (m.rank ? `  rank: ${m.rank}\n` : '');

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Line"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir), routes = p.routes ?? {};
  for (const [id, m] of Object.entries(p.markers)) {
    if (m.label.length > 30 || m.note.length > 60) throw new Error(`${id}: label or note too long`);
  }
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: [${ZONES.join(', ')}]\nroutes: [${Object.keys(routes).join(', ')}]\n` +
    `markers: [${Object.keys(p.markers).join(', ')}]\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, r] of Object.entries(routes)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify({ type: 'Feature',
      properties: { name: r.name, style: 'solid', arrows: true, color: r.color },
      geometry: { type: 'LineString', coordinates: r.coords } }) + '\n');
  }
}
console.log('section 070: wrote', pages.length, 'pages');
