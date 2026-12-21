// Writes the page files and markers of section 020, italy-enters-the-war. Run from the repo root:
//   node content/ww1-south-1914-1918/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-south-1914-1918/.plan/020-italy-enters-the-war/{pages,map,text}.yaml. The section
// has no routes. Its pages have no phases, so the numbers run on with no gap.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-south-1914-1918';
const SEC = `${STORY}/pages/020-italy-enters-the-war`;
const PLAN = `${STORY}/.plan/020-italy-enters-the-war`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places, [lng, lat]: the coordinates of each place's Wikipedia article, or of its Wikidata item where the article
// has none (Fogliano Redipuglia, the Stelvio Pass, Sabotin, Podgora (hill), Monte San Michele).
// The Trentino stands on Trento's article point: the region's own point lies north, near Bolzano.
const P = {
  rome: [12.4828, 41.8933], stelvio: [10.454, 46.53], trentino: [11.1211, 46.0667],
  // the Soča article's point, on the river at Gorizia
  isonzo: [13.6414, 45.9944], trieste: [13.7703, 45.6503],
  gorizia: [13.6167, 45.9333], sabotino: [13.6348, 45.9884], podgora: [13.5916, 45.9457],
  redipuglia: [13.4833, 45.8667], tolmino: [13.7352, 46.1857], sanMichele: [13.53, 45.88],
  valona: [19.4833, 40.4667],
  // reconstruction: Serbia as a whole, the icon on Kragujevac's article point, in the middle of the kingdom of 1913
  serbia: [20.9172, 44.0101],
  // reconstruction: southern Albania between the frontier of 1913 and Valona, inside the zone greece-northern-epirus
  northernEpirus: [20.15, 40.1],
  // reconstruction: no source places the wood; the western slopes of Monte San Michele, 1.5 km west of its point
  cappuccio: [13.511, 45.878],
};

const pages = [
  { dir: '010-the-typhus-winter', id: 'the-typhus-winter',
    zones: ['austria-hungary-1914', 'italy-1914', 'serbia-1914', 'montenegro-1914', 'bulgaria-1914', 'greece-1914',
      'albania-1914', 'italy-valona-1914', 'greece-northern-epirus'],
    markers: {
      'serbia-typhus': { lnglat: P.serbia, icon: 'skull', color: 'serbia',
        label: 'Serbia', note: 'Typhus kills tens of thousands, winter 1915' },
      'valona-italian': { lnglat: P.valona, icon: 'anchor', color: 'italy-occupied', image: 'valona-bay-1915',
        label: 'Valona', note: 'Italian marines land, December 1914' },
      'northern-epirus-greek': { lnglat: P.northernEpirus, icon: 'flag', color: 'greece-occupied',
        label: 'Northern Epirus', note: 'Greek troops take over, October 1914' },
    } },
  { dir: '020-italy-goes-to-war', id: 'italy-goes-to-war', zones: ['austria-hungary-1914', 'italy-1914'],
    markers: {
      'rome-1915': { lnglat: P.rome, icon: 'landmark', color: 'italy',
        label: 'Rome', note: 'Italy declares war on Austria-Hungary, 23 May 1915' },
      'stelvio-pass': { lnglat: P.stelvio, icon: 'mountain-snow', color: 'italy', image: 'stelvio-front',
        label: 'the Stelvio Pass' },
      'trentino-salient': { lnglat: P.trentino, icon: 'mountain', color: 'austria-hungary',
        label: 'the Trentino', note: 'Austro-Hungarian land a few kilometres from the Po plain' },
      'isonzo-front-1915': { lnglat: P.isonzo, icon: 'waves', color: 'austria-hungary', image: 'boroevic-portrait',
        label: 'the Isonzo', note: "Cadorna's main effort, Boroević's Fifth Army" },
      'trieste-1915': { lnglat: P.trieste, icon: 'target', color: 'austria-hungary',
        label: 'Trieste', note: 'Promised to Italy in the Treaty of London' },
    } },
  { dir: '030-the-first-isonzo', id: 'the-first-isonzo', zones: ['austria-hungary-1914', 'italy-1914'],
    battle: 'first-isonzo-1915',
    markers: {
      'gorizia-bridgehead': { lnglat: P.gorizia, icon: 'castle', color: 'austria-hungary', image: 'gorizia-1915',
        label: 'Gorizia', note: 'The Italian Second Army fails to take it, July 1915' },
      'monte-sabotino': { lnglat: P.sabotino, icon: 'mountain', color: 'austria-hungary',
        label: 'Monte Sabotino', note: 'Fought over in the first battle, June–July 1915' },
      podgora: { lnglat: P.podgora, icon: 'mountain', color: 'austria-hungary',
        label: 'the Podgora', note: 'Fought over in the first battle, June–July 1915' },
      redipuglia: { lnglat: P.redipuglia, icon: 'flag', color: 'italy',
        label: 'Redipuglia', note: 'The Italian Third Army attacks the Carso, June 1915' },
      'tolmino-1915': { lnglat: P.tolmino, icon: 'shield', color: 'austria-hungary',
        label: 'Tolmino', note: 'A side aim of the attack, not taken' },
    } },
  { dir: '040-the-second-isonzo', id: 'the-second-isonzo', zones: ['austria-hungary-1914', 'italy-1914'],
    battle: 'second-isonzo-1915',
    markers: {
      'monte-san-michele': { lnglat: P.sanMichele, icon: 'mountain', color: 'austria-hungary', image: 'monte-san-michele',
        label: 'Monte San Michele', note: 'The Italians reach its western slopes, July 1915' },
      'cappuccio-wood': { lnglat: P.cappuccio, icon: 'trees', color: 'italy',
        label: 'the Cappuccio Wood', note: 'Taken by the Italians in the second battle, 1915' },
    } },
];

// The title, dates and markers' order of each page are the plan's (pages.yaml); the bbox is map.yaml's; the sources
// are text.yaml's, each page's `sources`.
const plan = Object.fromEntries(yaml.load(fs.readFileSync(`${PLAN}/pages.yaml`, 'utf8')).map(p => [p.id, p]));
const map = yaml.load(fs.readFileSync(`${PLAN}/map.yaml`, 'utf8'));
const text = yaml.load(fs.readFileSync(`${PLAN}/text.yaml`, 'utf8'));
const textOf = id => (text.pages ?? text)[id];

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + `title: ${q('Italy Enters the War')}\n`);

for (const p of pages) {
  const b = plan[p.id];
  const order = b.markers;
  if (order.join() !== Object.keys(p.markers).join()) throw new Error('marker order differs from the plan: ' + p.id);
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const { when, until } = b;
  let y = HEAD;
  y += `title: ${q(b.title)}\n`;
  y += `date: ${q(b.date)}\n`;
  y += `when: { from: ${when}, to: ${until} }\n`;
  y += `bbox: ${q(map[p.id].bbox)}\n`;
  y += `zones: [${p.zones.join(', ')}]\n`;
  y += 'routes: []\n';
  y += `markers: [${order.join(', ')}]\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  y += 'sources:\n' + textOf(p.id).sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(path.join(dir, 'page.yaml'), y);

  let m = HEAD;
  for (const [id, k] of Object.entries(p.markers)) {
    m += `${id}:\n  lnglat: ${q(k.lnglat)}\n  icon: ${k.icon}\n  color: ${k.color}\n`;
    if (k.image) m += `  image: ${k.image}\n`;
    m += `  label: ${q(k.label)}\n`;
    if (k.note) m += `  note: ${q(k.note)}\n`;
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
}
