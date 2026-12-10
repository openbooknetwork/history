// Writes the page files and markers of section 050, the-summer. Run from the repo root:
//   node content/ww1-verdun-and-the-somme/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-verdun-and-the-somme/.plan/050-the-summer/{pages,map,text}.yaml. The section has no
// routes. The phase pages (021-023, 031-032) are the battle implementor's, and this script leaves them alone.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'ww1-verdun-and-the-somme';
const SEC = `content/${STORY}/pages/050-the-summer`;
const HEAD = `# Written by content/${STORY}/.plans/pages050.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places: the points of the zone generator (.plans/zones.mjs, T), which the zones are drawn through, so a marker
// stands on the same side of a front as its zone. No article of the story's sources gives these villages' coordinates.
const P = {
  verdun: [5.3867, 49.1589], fleury: [5.4229, 49.1951],
  pozieres: [2.7248, 50.04], longueval: [2.804, 50.0262], delvilleWood: [2.81, 50.025], highWood: [2.7851, 50.0399],
  guillemont: [2.8255, 50.0148], ginchy: [2.8318, 50.0238], combles: [2.8649, 50.0099], flers: [2.8226, 50.0493],
  courcelette: [2.7477, 50.0587], bouchavesnes: [2.9206, 49.9842],
  // zones.mjs has one point "bazentin", between the two villages; Bazentin-le-Petit lies about 700 m north-west of it
  bazentinLePetit: [2.7565, 50.0372],
};

const SOURCES = {
  verdun: 'Battle of Verdun, Wikipedia: https://en.wikipedia.org/wiki/Battle_of_Verdun',
  jankowski: 'Paul Jankowski, Verdun, The Historical Association: https://www.history.org.uk/files/download/17827/1469716279/Paul_Jankowski.pdf',
  warfare: 'Warfare 1914-1918, 1914-1918-online: https://encyclopedia.1914-1918-online.net/article/warfare-1914-1918-1-1/',
  bazentin: 'Battle of Bazentin Ridge, Wikipedia: https://en.wikipedia.org/wiki/Battle_of_Bazentin_Ridge',
  philpott: 'William Philpott, Somme, Battles of, 1914-1918-online: https://encyclopedia.1914-1918-online.net/article/somme-battles-of/',
  krause: 'Jonathan Krause, Western Front, 1914-1918-online: https://encyclopedia.1914-1918-online.net/article/western-front/',
  pozieres: 'Battle of Pozières, Wikipedia: https://en.wikipedia.org/wiki/Battle_of_Pozi%C3%A8res',
  ohl: 'Markus Pöhlmann, Oberste Heeresleitung (OHL), 1914-1918-online: https://encyclopedia.1914-1918-online.net/article/oberste-heeresleitung-ohl/',
  alberich: 'Dennis Showalter, Operation Alberich, 1914-1918-online: https://encyclopedia.1914-1918-online.net/article/operation-alberich/',
  falkenhayn: 'Holger Afflerbach, Falkenhayn, Erich von, 1914-1918-online: https://encyclopedia.1914-1918-online.net/article/falkenhayn-erich-von/',
  flers: 'Battle of Flers–Courcelette, Wikipedia: https://en.wikipedia.org/wiki/Battle_of_Flers%E2%80%93Courcelette',
  hindenburgLine: 'Hindenburg Line, Wikipedia: https://en.wikipedia.org/wiki/Hindenburg_Line',
};

const pages = [
  { dir: '010-fort-souville', title: 'Fort Souville', date: '9–15 July 1916', when: '1916-07-09',
    bbox: [5.28, 49.12, 5.55, 49.26], battle: 'fort-souville-1916',
    zones: ['france-1916-07', 'germany-1916-07'],
    markers: {
      // no other page gives this id: it takes the note of the plan's `what`
      fleury: { lnglat: P.fleury, icon: 'flag', color: 'germany', label: 'Fleury-devant-Douaumont',
        note: 'German since June; Fort Souville lies south-east, July 1916' },
      'verdun-in-july': { lnglat: P.verdun, icon: 'castle', color: 'france', label: 'Verdun',
        note: 'The Germans on Fort Souville see its roofs, 12 July 1916' },
    },
    sources: [SOURCES.verdun, SOURCES.jankowski, SOURCES.warfare, SOURCES.bazentin] },
  // 021-023 are the phase pages of somme-ridge-1916; this page shows the armies before the attack and no outcome
  { dir: '020-the-ridge', title: 'The Ridge', date: '14 July – September 1916', when: '1916-07-14',
    bbox: [2.62, 49.97, 2.88, 50.09], battle: 'somme-ridge-1916',
    zones: ['france-1916-07', 'germany-1916-07'],
    markers: {
      'bazentin-le-petit': { lnglat: P.bazentinLePetit, icon: 'flag', color: 'germany', label: 'Bazentin-le-Petit',
        rank: 2, note: 'On the German second line, objective of 14 July 1916' },
      longueval: { lnglat: P.longueval, icon: 'flag', color: 'germany', label: 'Longueval', rank: 2,
        note: 'Village by Delville Wood, objective of 14 July 1916' },
      'high-wood': { lnglat: P.highWood, icon: 'trees', color: 'germany', label: 'High Wood', rank: 1,
        note: "The cavalry's goal beyond the ridge, July 1916" },
      'delville-wood': { lnglat: P.delvilleWood, icon: 'trees', color: 'germany', label: 'Delville Wood', rank: 1,
        note: 'East end of the German line under attack, July 1916' },
      pozieres: { lnglat: P.pozieres, icon: 'flag', color: 'germany', label: 'Pozières',
        note: 'German village on the Albert–Bapaume road, July 1916' },
    },
    sources: [SOURCES.bazentin, SOURCES.philpott, SOURCES.krause, SOURCES.pozieres] },
  // 031-032 are the phase pages of somme-september-1916; this page shows the state before 15 September
  { dir: '030-the-september-offensive', title: 'The September Offensive', date: '29 August – 14 September 1916',
    when: '1916-08-29', bbox: [2.66, 49.84, 3.00, 50.09], battle: 'somme-september-1916',
    zones: ['france-1916-09', 'germany-1916-09'],
    markers: {
      guillemont: { lnglat: P.guillemont, icon: 'flag', color: 'britain', label: 'Guillemont', rank: 1,
        note: 'Taken by the British, 3 September 1916' },
      ginchy: { lnglat: P.ginchy, icon: 'flag', color: 'britain', label: 'Ginchy', rank: 2,
        note: 'Taken by the 16th (Irish) Division, 9 September 1916' },
      bouchavesnes: { lnglat: P.bouchavesnes, icon: 'flag', color: 'france', label: 'Bouchavesnes',
        note: 'French break into the German third line, 12 Sept 1916' },
      flers: { lnglat: P.flers, icon: 'flag', color: 'germany', label: 'Flers',
        note: 'German village, goal of the next blow, September 1916' },
      courcelette: { lnglat: P.courcelette, icon: 'flag', color: 'germany', label: 'Courcelette',
        note: 'German village by the Albert–Bapaume road, Sept 1916' },
      combles: { lnglat: P.combles, icon: 'flag', color: 'germany', label: 'Combles',
        note: 'German town between British and French, Sept 1916' },
    },
    sources: [SOURCES.philpott, SOURCES.ohl, SOURCES.alberich, SOURCES.falkenhayn, SOURCES.flers, SOURCES.hindenburgLine] },
];

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), `${HEAD}title: ${q('The Summer')}\n`);

for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const ids = Object.keys(p.markers);
  const page = [
    HEAD.trimEnd(),
    `title: ${q(p.title)}`,
    `date: ${q(p.date)}`,
    `when: ${p.when}`,
    `bbox: [${p.bbox.join(', ')}]`,
    `zones: [${p.zones.join(', ')}]`,
    'routes: []',
    `markers: [${ids.join(', ')}]`,
    `battle: ${p.battle}`,
    'sources:',
    ...p.sources.map(s => `  - ${q(s)}`),
  ];
  fs.writeFileSync(path.join(dir, 'page.yaml'), page.join('\n') + '\n');
  const m = [HEAD.trimEnd()];
  for (const id of ids) {
    const k = p.markers[id];
    m.push(`${id}:`, `  lnglat: [${k.lnglat.join(', ')}]`, `  icon: ${k.icon}`, `  color: ${k.color}`);
    if (k.image) m.push(`  image: ${k.image}`);
    m.push(`  label: ${q(k.label)}`);
    if (k.note) m.push(`  note: ${q(k.note)}`);
    if (k.rank) m.push(`  rank: ${k.rank}`);
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m.join('\n') + '\n');
}
console.log(`wrote ${pages.length} pages to ${SEC}`);
