// Writes the page files and markers of section 020, arras-and-the-chemin-des-dames. Run from the repo root:
//   node content/ww1-west-1917/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1917/.plan/020-arras-and-the-chemin-des-dames/{pages,map,text}.yaml. The zones
// are the map keeper's (content/ww1-west-1917/shared/zones/); this script draws none. No page has a route: map.yaml
// gives none, since no source gives the stations of a march, and the moves on the battlefield are the battle plans'.
// The phase pages of arras-1917 (020, 030) and chemin-des-dames-1917 (050, 060) are the battle implementor's: the
// numbers after each card page are left free for them.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1917';
const SEC = `${STORY}/pages/020-arras-and-the-chemin-des-dames`;
const HEAD = '# Written by content/ww1-west-1917/.plans/pages020.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the towns' own coordinates, which agree with the "about" of each marker's `what` in map.yaml.
const P = {
  arras: [2.78, 50.29],
  // Hill 145, the summit of Vimy Ridge, where the Canadian memorial stands
  vimyRidge: [2.773, 50.379],
  // on the Scarpe between Athies and Fampoux, where the Third Army's front crossed it (map.yaml: reconstruction)
  scarpe: [2.88, 50.30],
  bullecourt: [2.928, 50.192], douai: [3.080, 50.370],
  // the middle of the ridge by Cerny-en-Laonnois
  cheminDesDames: [3.665, 49.443],
  // the river by Vailly, inside the French bridgehead
  aisne: [3.517, 49.405],
  // the Ailette valley north of Monampteuil, behind the ridge
  ailette: [3.56, 49.50],
  craonne: [3.792, 49.443], berryAuBac: [3.899, 49.402], reims: [4.032, 49.258],
  gavrelle: [2.886, 50.329], roeux: [2.900, 50.300], guemappe: [2.876, 50.249], arleux: [2.871, 50.369],
  fresnoy: [2.895, 50.364],
  // the edge of the plateau above Craonne, towards Vauclair
  californie: [3.770, 49.452],
  // the site of the mill on the Chemin des Dames road east of Laffaux
  laffauxMill: [3.437, 49.455],
  paris: [2.352, 48.857],
};

// A marker's color: the family of the army whose event the note tells, or of the state that holds the place.
// A card page shows the armies before the battle and nothing of how it ends: its notes tell the eve alone.
const M = {
  // arras, 9 April: the card page of arras-1917
  'arras-offensive': { lnglat: P.arras, icon: 'swords', color: 'british', label: 'Arras',
    note: 'British Third Army attacks east of the town, 9 April 1917' },
  'vimy-ridge': { lnglat: P.vimyRidge, icon: 'mountain', color: 'british', label: 'Vimy Ridge',
    note: 'Canadian Corps faces the ridge, April 1917' },
  scarpe: { lnglat: P.scarpe, icon: 'waves', color: 'british', label: 'the Scarpe',
    note: 'British Third Army attacks astride it, 9 April 1917' },
  'bullecourt-april': { lnglat: P.bullecourt, icon: 'flag', color: 'british', label: 'Bullecourt',
    note: 'British Fifth Army faces the Hindenburg Line, April 1917' },
  douai: { lnglat: P.douai, icon: 'tent', color: 'german', label: 'Douai',
    note: 'German relief divisions wait behind it, April 1917' },

  // the-chemin-des-dames, eve of 16 April: the card page of chemin-des-dames-1917
  'chemin-des-dames': { lnglat: P.cheminDesDames, icon: 'mountain', color: 'french', image: 'chemin-des-dames-caves',
    label: 'Chemin des Dames', note: "The ridge Nivelle's armies are to storm, April 1917", rank: 2 },
  aisne: { lnglat: P.aisne, icon: 'waves', color: 'french', label: 'the Aisne',
    note: 'French bridgehead north of the river, April 1917' },
  ailette: { lnglat: P.ailette, icon: 'waves', color: 'german', label: 'the Ailette',
    note: 'German valley behind the ridge, April 1917' },
  craonne: { lnglat: P.craonne, icon: 'mountain', color: 'german', label: 'Craonne',
    note: 'East end of the ridge, held by the Germans, April 1917' },
  'berry-au-bac': { lnglat: P.berryAuBac, icon: 'flag', color: 'french', label: 'Berry-au-Bac',
    note: 'East end of the French bridgehead, April 1917' },
  reims: { lnglat: P.reims, icon: 'landmark', color: 'french', label: 'Reims',
    note: 'French Fourth Army stands east of the city, April 1917' },

  // arras-goes-on, 23 April – 17 May
  gavrelle: { lnglat: P.gavrelle, icon: 'flag', color: 'british', label: 'Gavrelle',
    note: 'Taken by the British First Army, 23 April 1917' },
  roeux: { lnglat: P.roeux, icon: 'ban', color: 'german', label: 'Roeux',
    note: 'Taken and lost again by the British, 28 April 1917' },
  guemappe: { lnglat: P.guemappe, icon: 'flag', color: 'british', label: 'Guémappe',
    note: 'Taken by the British Third Army, 23 April 1917' },
  arleux: { lnglat: P.arleux, icon: 'flag', color: 'british', label: 'Arleux',
    note: 'Taken by the Canadians, 28 April 1917', rank: 2 },
  fresnoy: { lnglat: P.fresnoy, icon: 'flag', color: 'british', label: 'Fresnoy',
    note: 'Taken by the Canadians, 3 May 1917' },
  'bullecourt-may': { lnglat: P.bullecourt, icon: 'flag', color: 'british', image: 'bullecourt-1917',
    label: 'Bullecourt', note: 'Australians win a foothold beside it, from 3 May 1917' },

  // nivelle-falls, late April – 16 May
  'craonne-may': { lnglat: P.craonne, icon: 'flag', color: 'french', image: 'craonne-ruins-1917', label: 'Craonne',
    note: 'Taken by the French, 4–5 May 1917', rank: 2 },
  'californie-plateau': { lnglat: P.californie, icon: 'mountain', color: 'french', label: 'Californie plateau',
    note: 'Its edge taken by the French, 4–5 May 1917' },
  'laffaux-mill': { lnglat: P.laffauxMill, icon: 'flag', color: 'french', label: 'Laffaux Mill',
    note: 'Taken by the French I Colonial Corps, 5 May 1917' },
  paris: { lnglat: P.paris, icon: 'landmark', color: 'french', label: 'Paris',
    note: 'Pétain made chief of the general staff, end of April 1917' },
};

const BEAN = 'C. E. W. Bean, The A.I.F. in France: 1917, Official History of Australia in the War of 1914–1918, vol. IV (1933)';
const NAM = 'National Army Museum, "1917: Year of stalemate".';
const DHM = 'Deutsches Historisches Museum, LeMO, "Frühjahrsoffensiven der Entente 1917".';
const FASSE = 'Alexander Fasse, Im Zeichen des „Tankdrachen“, doctoral thesis, Humboldt-Universität zu Berlin (2007)';

// The sources of each page as text.yaml gives them.
const pages = [
  { dir: '010-arras', title: 'Arras', date: '9 April 1917', when: '1917-04-09', bbox: [2.55, 50.10, 3.20, 50.48],
    zones: ['german-siegfried-1917', 'french-siegfried-1917', 'belgian-1917', 'britain-1917', 'neutral-1917'],
    markers: ['arras-offensive', 'vimy-ridge', 'scarpe', 'bullecourt-april', 'douai'], battle: 'arras-1917',
    sources: [`${BEAN}, ch. VIII and XI.`, NAM, DHM, 'Wikipedia, "Battle of Arras (1917)" and "Battle of Vimy Ridge".'] },
  { dir: '040-the-chemin-des-dames', title: 'The Chemin des Dames', date: 'April 1917', when: '1917-04-15',
    bbox: [3.25, 49.15, 4.50, 49.62],
    zones: ['german-arras-1917', 'french-arras-1917', 'belgian-1917', 'britain-1917', 'neutral-1917'],
    markers: ['chemin-des-dames', 'aisne', 'ailette', 'craonne', 'berry-au-bac', 'reims'],
    battle: 'chemin-des-dames-1917',
    sources: [`${BEAN}, ch. XI.`, DHM, 'Wikipedia, "Nivelle offensive" and "Second Battle of the Aisne".'] },
  { dir: '070-arras-goes-on', title: 'Arras Goes On', date: '23 April – 17 May 1917', when: '1917-04-23',
    bbox: [2.68, 50.12, 3.08, 50.45],
    zones: ['german-may-1917', 'french-may-1917', 'belgian-1917', 'britain-1917', 'neutral-1917'],
    markers: ['gavrelle', 'roeux', 'guemappe', 'arleux', 'fresnoy', 'bullecourt-may'],
    sources: [`${BEAN}, ch. XI and XII.`, NAM, `${FASSE}, ch. 5.6.`, 'Wikipedia, "Battle of Arras (1917)".'] },
  { dir: '080-nivelle-falls', title: 'Nivelle Falls', date: 'Late April – 16 May 1917', when: '1917-04-28',
    bbox: [2.10, 48.70, 4.20, 49.70],
    zones: ['german-may-1917', 'french-may-1917', 'belgian-1917', 'britain-1917', 'neutral-1917'],
    markers: ['craonne-may', 'californie-plateau', 'laffaux-mill', 'paris'],
    sources: [`${BEAN}, ch. XI and XIV, and the Chronology for 1917.`, `${FASSE}, ch. 6.5.`, NAM, DHM,
      'Wikipedia, "Nivelle offensive", "Second Battle of the Aisne" and "Robert Nivelle".'] },
];

const list = a => `[${a.join(', ')}]`;
const markerYaml = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, `${HEAD}title: "Arras and the Chemin des Dames"\n`);
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = `${HEAD}title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n`;
  y += `zones: ${list(p.zones)}\nroutes: []\nmarkers: ${list(p.markers)}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  y += 'sources:\n' + p.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(path.join(dir, 'page.yaml'), y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + p.markers.map(id => markerYaml(id, M[id])).join(''));
}
console.log(`wrote ${pages.length} pages in ${SEC}`);
