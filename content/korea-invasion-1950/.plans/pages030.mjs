// Writes the page files, routes and markers of section 030, the-first-americans. Run from the repo root:
//   node content/korea-invasion-1950/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-invasion-1950/.plan/030-the-first-americans/{pages,map,text,battles}.yaml: titles,
// dates, frames, zones, sources and images are read from it, and the stages of the zones from .plan/stages.yaml.
// The numbers 020 to 040 are left for the phase pages of osan-1950, which the battle implementor writes.
//
// The sources give the stations of a route and, at most, "the main road". Between stations a line follows the road of
// today, simplified and off the motorways: the driving line of OpenStreetMap's roads (router.project-osrm.org).
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-invasion-1950';
const PLAN = `${STORY}/.plan/030-the-first-americans`;
const SEC = `${STORY}/pages/030-the-first-americans`;
const HEAD = `# Written by ${STORY}/.plans/pages030.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

// Places: the coordinates of the article, or of the station, school, pass or town hall in OpenStreetMap.
const P = {
  suwon: [127.000, 37.266], osan: [127.067, 37.146], ridge: [127.053, 37.185], pyeongtaek: [127.085, 36.991],
  seonghwan: [127.128, 36.916], cheonan: [127.1475, 36.810], anseong: [127.270, 37.006],
  dongnakri: [127.686, 37.003],        // the village school
  eumseong: [127.690, 36.940], chungju: [127.930, 36.970], jincheon: [127.441, 36.855], jatgogae: [127.415, 36.840],
  cheongju: [127.489, 36.642], jeonui: [127.203, 36.678], jochiwon: [127.297, 36.601], daepyeongri: [127.281, 36.469],
  prison: [127.411, 36.337],           // the watchtower that is left of the prison of Daejeon
  // Golryeonggol, the gorge in Nangwol-dong: no map read marks the graves, so the point is on its road, Gonnyong-ro,
  // halfway between the houses of Nangwol-dong and the tunnel at the head of the gorge
  sannae: [127.485, 36.279],
  yesan: [126.846, 36.679], gunsan: [126.713, 35.988], jeonju: [127.148, 35.822], gwangju: [126.910, 35.150],
  suncheon: [127.4875, 34.951], busan: [129.040, 35.103],
};
// stretches of the main road that two routes share
const OSAN_PYEONGTAEK = [[127.073, 37.139], [127.058, 37.084], [127.060, 37.047], [127.070, 37.038], [127.073, 37.005]];
const PYEONGTAEK_CHEONAN = [P.pyeongtaek, [127.130, 36.955], P.seonghwan, [127.135, 36.896], [127.155, 36.851], P.cheonan];
const JEONUI_JOCHIWON = [P.jeonui, [127.2375, 36.663], [127.254, 36.661], [127.287, 36.635], P.jochiwon];

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });

const pages = {
  'task-force-smith': { dir: '010',
    routes: {
      // up the main road from Pyeongtaek through Osan to the ridge (030.2, 030.6)
      'task-force-smith-1950-osan': route('Task Force Smith goes from Pyeongtaek to the ridge north of Osan, 5 July 1950', 'usa',
        [P.pyeongtaek, ...[...OSAN_PYEONGTAEK].reverse(), P.osan, P.ridge]),
      // down the road from Suwon (030.9, 030.13), and it stops about a mile short of the ridge: the phase pages go on
      'northern-4th-division-1950-osan': route('The northern 4th Division comes down the road from Suwon, 5 July 1950', 'north-korea',
        [P.suwon, [127.0185, 37.250], [127.0175, 37.241], [127.041, 37.199]]),
    },
    markers: {
      osan: { at: P.osan, icon: 'flag', color: 'south-korea', note: 'Three miles behind the American ridge, 5 July 1950' },
      'osan-ridge': { at: P.ridge, icon: 'shield', color: 'usa', label: 'The ridge north of Osan', note: '540 Americans dig in before daylight, 5 July 1950' },
      'suwon-july': { at: P.suwon, icon: 'flag', color: 'north-korea', note: 'Taken by the northern army on 4 July 1950' },
    } },
  cheonan: { dir: '050',
    routes: {
      // down the main road by Seonghwan (030.22, 030.24), beside the northern line that follows it
      'american-34th-infantry-1950-cheonan': route('The American 34th Infantry goes back from Pyeongtaek to Cheonan, 6 July 1950', 'usa',
        PYEONGTAEK_CHEONAN, { offset: 5 }),
      // the same road from Osan (030.21, 030.23, 030.29); the part of the attack that came from Anseong is left out
      'northern-4th-division-1950-cheonan': route('The northern 4th Division goes from Osan by Pyeongtaek to Cheonan, 6–8 July 1950', 'north-korea',
        [P.osan, ...OSAN_PYEONGTAEK, ...PYEONGTAEK_CHEONAN]),
    },
    markers: {
      pyeongtaek: { at: P.pyeongtaek, icon: 'flag', color: 'north-korea', note: 'Given up by the Americans on the morning of 6 July 1950' },
      cheonan: { at: P.cheonan, icon: 'skull', color: 'usa', note: 'Colonel Robert R. Martin is killed, 8 July 1950' },
    } },
  'dongnak-ri': { dir: '060', markers: {
    'dongnak-ri': { at: P.dongnakri, icon: 'school', color: 'south-korea', note: 'A northern regiment is surprised, 6 to 7 July 1950' },
    eumseong: { at: P.eumseong, icon: 'shield', color: 'south-korea', note: 'In southern hands until 10 July 1950' },
    'chungju-july': { at: P.chungju, icon: 'flag', color: 'south-korea', note: 'Lost to the northern army on 8 July 1950' },
  } },
  jincheon: { dir: '070',
    routes: {
      // that the division came from Anseong by the direct road is inferred (030.86, 030.47); it ends at the pass,
      // where the line south of the town is broken on 9 July (030.50)
      'northern-2nd-division-1950-jincheon': route('The northern 2nd Division goes from Anseong through Jincheon to the Jatgogae pass, 8–9 July 1950', 'north-korea',
        [P.anseong, [127.326, 36.999], [127.337, 36.985], [127.368, 36.976], [127.392, 36.961], [127.430, 36.932], [127.443, 36.893], P.jincheon, P.jatgogae]),
      // over the pass and down the road to Cheongju, and it ends on the south bank of the Miho (030.47, 030.54)
      'southern-capital-division-1950-miho': route('The southern Capital Division goes back from Jincheon behind the Miho, 8–10 July 1950', 'south-korea',
        [P.jincheon, P.jatgogae, [127.411, 36.825], [127.434, 36.804], [127.452, 36.741], [127.470, 36.727], [127.474, 36.705]], { offset: 5 }),
    },
    markers: {
      jincheon: { at: P.jincheon, icon: 'flag', color: 'north-korea', note: 'The northern 2nd Division wades the stream, 8 July 1950' },
      jatgogae: { at: P.jatgogae, icon: 'mountain', color: 'south-korea', label: 'The Jatgogae pass', note: 'Fought over on 9 and 10 July 1950' },
      'cheongju-july': { at: P.cheongju, icon: 'flag', color: 'south-korea', note: 'Lost to the northern army on 13 July 1950' },
    } },
  jochiwon: { dir: '080',
    routes: {
      // down the main road and railway by Sojeong-ri to Jeonui, and on to Jochiwon (030.55, 030.61, 030.63)
      'northern-3rd-division-1950-jochiwon': route('The northern 3rd Division goes from Cheonan by Jeonui to Jochiwon, 10–12 July 1950', 'north-korea',
        [P.cheonan, [127.143, 36.768], [127.156, 36.718], [127.172, 36.697], ...JEONUI_JOCHIWON]),
      // beside it to Jochiwon, then by the road to the bridge on the Geum and the south bank (030.59, 030.63)
      'american-21st-infantry-1950-geum': route('The American 21st Infantry falls back from Jeonui over the Geum, 10–12 July 1950', 'usa',
        [...JEONUI_JOCHIWON, [127.288, 36.565], [127.268, 36.539], [127.262, 36.510], [127.271, 36.477], P.daepyeongri], { offset: 5 }),
    },
    markers: {
      jeonui: { at: P.jeonui, icon: 'flag', color: 'north-korea', note: 'Attacked out of the fog on 10 July 1950' },
      jochiwon: { at: P.jochiwon, icon: 'flag', color: 'usa', note: 'Given up by the Americans on 12 July 1950' },
      'geum-crossing-0712': { at: P.daepyeongri, icon: 'shield', color: 'usa', note: 'The American 21st Infantry is over the Geum, 12 July 1950' },
    } },
  sannae: { dir: '090',
    routes: {
      // the source gives the prison and the valley (030.69) and no road: the line between them is inferred
      'prisoners-1950-sannae': route('Prisoners are taken by lorry from Daejeon to the valley of Sannae, July 1950', 'civilians',
        [P.prison, [127.426, 36.329], [127.466, 36.284], [127.479, 36.282], P.sannae]),
    },
    markers: {
      sannae: { at: P.sannae, icon: 'skull', color: 'south-korea', note: 'Southern troops and police shoot prisoners, July 1950' },
      'daejeon-july': { at: P.prison, icon: 'landmark', color: 'south-korea', note: 'Prisoners are taken from the prison here, July 1950' },
    } },
  'down-the-west-coast': { dir: '100',
    routes: {
      // the towns are Appleman's (030.76, 030.78 to 030.82) and the roads inferred: from Yesan the larger column's way
      // over the lower Geum to Gunsan, from Jeonju the main road by Jeongeup and Jangseong, from Gwangju by Hwasun
      'northern-6th-division-1950-suncheon': route('The northern 6th Division goes from Cheonan down the west coast to Suncheon, 11–25 July 1950', 'north-korea',
        [P.cheonan, [127.115, 36.785], [126.976, 36.787], [126.921, 36.763], P.yesan, [126.778, 36.611], [126.765, 36.489],
          [126.797, 36.368], [126.834, 36.288], [126.777, 36.219], [126.766, 36.127], [126.770, 36.059], [126.787, 36.048],
          [126.798, 36.011], [126.780, 35.990], P.gunsan, [126.749, 35.944], [126.835, 35.935], [126.905, 35.886], [127.062, 35.874],
          P.jeonju, [127.002, 35.778], [126.948, 35.694], [126.856, 35.570], [126.805, 35.526], [126.792, 35.482], [126.812, 35.334],
          [126.794, 35.265], [126.852, 35.193], P.gwangju, [126.943, 35.090], [126.979, 35.063], [127.036, 35.022], [127.096, 35.073],
          [127.193, 35.088], [127.270, 35.066], [127.306, 35.032], [127.390, 35.011], [127.482, 35.003], P.suncheon]),
    },
    markers: {
      yesan: { at: P.yesan, icon: 'flag', color: 'north-korea', note: 'The northern 6th Division sets out south, 13 July 1950' },
      gunsan: { at: P.gunsan, icon: 'anchor', color: 'north-korea', note: 'Taken by the northern 6th Division, July 1950' },
      jeonju: { at: P.jeonju, icon: 'flag', color: 'north-korea', note: 'Defended by police and quickly taken, July 1950' },
      gwangju: { at: P.gwangju, icon: 'flag', color: 'north-korea', note: 'In northern hands by 23 July 1950' },
      suncheon: { at: P.suncheon, icon: 'tent', color: 'north-korea', note: 'The northern 6th Division gathers, about 25 July 1950' },
      'busan-july': { at: P.busan, icon: 'anchor', color: 'south-korea', note: 'The port the northern 6th Division makes for, July 1950' },
    } },
};

// the plan's zones, then those the patches add, then each zone's stage in its place
const zonesOf = id => {
  const list = [...maps[id].zones];
  const patch = patches[id];
  for (const z of (Array.isArray(patch) ? patch : patch?.zones) || []) {
    const zone = typeof z === 'string' ? z : z.id;
    if (!list.includes(zone)) list.push(zone);
  }
  return list.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) || z);
};
const same = (a, b, what) => { if (a.join() !== b.join()) throw new Error(`${what}: the plan has ${a}, the script ${b}`); };

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The First Americans"\n');
for (const p of plan.filter(x => !x.phase_of)) {
  const page = pages[p.id], map = maps[p.id], routes = page.routes || {};
  same(p.markers, Object.keys(page.markers), p.id);
  same((map.routes || []).map(r => r.id), Object.keys(routes), p.id);
  const dir = path.join(SEC, `${page.dir}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\n` +
    `when: ${p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: [${Object.keys(routes).join(', ')}]\nmarkers: [${p.markers.join(', ')}]\n`;
  if (p.battles?.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  let m = HEAD;
  for (const id of p.markers) {
    const d = page.markers[id], own = map.markers[id];
    const image = (texts[p.id].images || []).find(i => i.on === `marker ${id}`);
    m += `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n  color: ${d.color}\n` +
      (image ? `  image: ${image.name}\n` : '') + `  label: ${q(d.label || own.name)}\n  note: ${q(d.note || own.note)}\n` +
      (own.rank ? `  rank: ${own.rank}\n` : '');
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, f] of Object.entries(routes)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
console.log('section 030: wrote', Object.keys(pages).length, 'pages');
