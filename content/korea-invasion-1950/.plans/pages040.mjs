// Writes the page files, routes and markers of section 040, the-geum-and-daejeon. Run from the repo root:
//   node content/korea-invasion-1950/.plans/pages040.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-invasion-1950/.plan/040-the-geum-and-daejeon/{pages,map,text,battles}.yaml: titles,
// dates, frames, zones, sources and images are read from it, and the stages of the zones from .plan/stages.yaml.
// The numbers after 060 are left for the phase pages of daejeon-1950, which the battle implementor writes.
// The places are those of today's map (OpenStreetMap) and of .plans/zones.mjs. The roads between stations are taken from
// the course of today's roads.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-invasion-1950';
const PLAN = `${STORY}/.plan/040-the-geum-and-daejeon`;
const SEC = `${STORY}/pages/040-the-geum-and-daejeon`;
const HEAD = `# Written by ${STORY}/.plans/pages040.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

// Places, as the plan's markers give them.
const P = {
  gongju: [127.12, 36.455], samyo: [127.10, 36.40], daepyeong: [127.281, 36.4686], railBridge: [127.4264, 36.4571],
  dumanHill: [127.295, 36.4285], daejeon: [127.43, 36.33],
  seoul: [126.978, 37.566], yongsan: [126.9646, 37.5298],
  ihwaryeong: [128.0323, 36.7519], joryeong: [128.0579, 36.8104], yeonpung: [127.997, 36.7624],
  mungyeong: [128.1074, 36.736], hamchang: [128.1904, 36.557],
  hwaryeongjang: [127.9527, 36.4465], sanggok: [127.9822, 36.4511], donggwan: [127.921, 36.4879],
  gallyeong: [127.9213, 36.5107], sangju: [128.159, 36.4104],
  yeongdeok: [129.366, 36.415], ganggu: [129.3876, 36.3599], yeonil: [129.4204, 35.9879],
  // Hill 181: the spur of about 180 m over the south-east edge of the town, north of the Osipcheon, by the height data
  hill181: [129.382, 36.402],
  // the ships: no source gives a station; on the sea off the town, in range of the coast road
  warships: [129.52, 36.40],
  yuseong: [127.345, 36.36], airstrip: [127.39, 36.35],
  // the bridge of the old Nonsan road over the Gapcheon, at Gasuwon
  gapcheonBridge: [127.359, 36.3065], okcheon: [127.5747, 36.307], geumsan: [127.4905, 36.1071],
  // stations with no marker, at the place of today's name
  bonghwangsan: [127.94, 36.4635], pyeonghae: [129.4395, 36.7235], yeonghae: [129.4068, 36.5382],
};

// the road from the pass of Gallyeong by Donggwan-ri to Sanggok-ri, and on to Hwaryeongjang
const PASS_TO_SANGGOK = [P.gallyeong, [127.9228, 36.5094], [127.9246, 36.5011], [127.927, 36.4957], [127.9255, 36.4913], P.donggwan,
  [127.9309, 36.4845], [127.9326, 36.4803], [127.9407, 36.478], [127.9525, 36.476], [127.9634, 36.4731], [127.9737, 36.4681],
  [127.9792, 36.4618], [127.979, 36.4583], P.sanggok];
const SANGGOK_TO_HWARYEONG = [[127.9704, 36.4537], [127.9677, 36.4494], [127.9676, 36.4444], [127.9606, 36.4461], P.hwaryeongjang];

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });

const pages = {
  'the-geum-line': { dir: '010',
    routes: {
      // over the river about two miles below Gongju (040.7), then round the west of the American infantry to the guns
      // three miles south of the river (040.8): the way between is inferred
      'northern-4th-division-1950-geum': route('The northern 4th Division crosses near Gongju and overruns the guns at Samyo, 14 July 1950', 'north-korea',
        [[127.080, 36.462], [127.083, 36.449], [127.073, 36.430], [127.080, 36.409], P.samyo]),
      // over the river below the bridge, west of the main road, south through the hills and east to the road just south
      // of Duman-ri (040.13): the line through the hills is inferred
      'northern-3rd-division-1950-geum': route('The northern 3rd Division crosses at Daepyeong-ri and blocks the road at Duman-ri, 16 July 1950', 'north-korea',
        [[127.262, 36.484], [127.264, 36.4755], [127.266, 36.462], [127.262, 36.445], [127.268, 36.430], [127.280, 36.424], [127.291, 36.4265]]),
    },
    markers: {
      'gongju-crossing': { at: P.gongju, icon: 'flag', color: 'north-korea' },
      'samyo-guns': { at: P.samyo, icon: 'bomb', color: 'usa' },
      'daepyeong-ri': { at: P.daepyeong, icon: 'unlink', color: 'usa' },
      'geum-rail-bridge': { at: P.railBridge, icon: 'unlink', color: 'usa' },
      'hill-of-the-wounded': { at: P.dumanHill, icon: 'skull', color: 'north-korea' },
      'daejeon-behind-the-geum': { at: P.daejeon, icon: 'landmark', color: 'usa' },
    } },
  'under-northern-rule': { dir: '020', markers: {
    'occupied-seoul': { at: P.seoul, icon: 'landmark', color: 'north-korea' },
    'yongsan-yard': { at: P.yongsan, icon: 'train-front', color: 'north-korea' },
  } },
  'the-passes-of-mungyeong': { dir: '030',
    routes: {
      // the main road from Yeonpung over the pass, by Mungyeong and down the valley; it ends in the hills short of
      // Hamchang, which is still southern (040.44, 040.45)
      'northern-1st-division-1950-mungyeong': route('The northern 1st Division attacks over Ihwaryeong to Mungyeong and towards Hamchang, 14–27 July 1950', 'north-korea',
        [P.yeonpung, [128.0039, 36.7586], [128.0131, 36.7558], [128.0269, 36.7553], P.ihwaryeong, [128.0406, 36.7464], [128.0558, 36.7464],
          [128.0672, 36.7437], [128.0791, 36.7428], [128.0922, 36.7345], P.mungyeong, [128.1076, 36.7249], [128.1221, 36.7117],
          [128.1173, 36.7018], [128.1183, 36.6939], [128.1257, 36.6889], [128.1237, 36.6773], [128.1264, 36.6683], [128.1230, 36.6632],
          [128.1301, 36.6551], [128.1412, 36.6571], [128.1519, 36.6434], [128.1454, 36.6290], [128.1563, 36.6166]]),
    },
    markers: {
      ihwaryeong: { at: P.ihwaryeong, icon: 'mountain', color: 'south-korea' },
      joryeong: { at: P.joryeong, icon: 'mountain', color: 'south-korea' },
      yeonpung: { at: P.yeonpung, icon: 'tent', color: 'north-korea' },
      mungyeong: { at: P.mungyeong, icon: 'flag' },
      'hamchang-road': { at: P.hamchang, icon: 'shield', color: 'south-korea' },
    } },
  'the-ambushes-at-hwaryeongjang': { dir: '040',
    routes: {
      // the road over the pass, the 48th Regiment as far as Sanggok-ri and the 45th behind it at Donggwan-ri
      'northern-15th-division-1950-hwaryeongjang': route('The northern 15th Division comes over the Gallyeong pass to Sanggok-ri, July 1950', 'north-korea',
        PASS_TO_SANGGOK),
      // over the mountain to the ambush (040.52)
      'southern-17th-regiment-1950-hwaryeongjang': route('The 17th Regiment goes over Bonghwangsan to Donggwan-ri, July 1950', 'south-korea',
        [P.hwaryeongjang, P.bonghwangsan, P.donggwan]),
      // the one road back up to the pass (040.55); the offset lays it beside the northern march
      'southern-1st-division-1950-gallyeong': route('The southern 1st Division attacks towards the Gallyeong pass, 22–24 July 1950', 'south-korea',
        [...PASS_TO_SANGGOK, ...SANGGOK_TO_HWARYEONG].reverse(), { offset: 5 }),
    },
    markers: {
      hwaryeongjang: { at: P.hwaryeongjang, icon: 'school', color: 'south-korea' },
      'sanggok-ri': { at: P.sanggok, icon: 'swords', color: 'south-korea' },
      'donggwan-ri': { at: P.donggwan, icon: 'swords', color: 'south-korea' },
      'gallyeong-pass': { at: P.gallyeong, icon: 'mountain' },
      'road-to-sangju': { at: P.sangju, icon: 'signpost', color: 'south-korea' },
    } },
  'the-coast-road-at-yeongdeok': { dir: '050',
    routes: {
      // the coast road; the points between the three towns are those of today's road
      'northern-5th-division-1950-yeongdeok': route('The northern 5th Division comes down the coast road to Yeongdeok, July 1950', 'north-korea',
        [P.pyeonghae, [129.4438, 36.7105], [129.4428, 36.6813], [129.4326, 36.6648], [129.4277, 36.6494], [129.4165, 36.6389],
          [129.4103, 36.6241], [129.4121, 36.6086], [129.4016, 36.5881], [129.3956, 36.5598], [129.3968, 36.5422], P.yeonghae,
          [129.4034, 36.5256], [129.4019, 36.5167], [129.4130, 36.5004], [129.4086, 36.4749], [129.4026, 36.4644],
          [129.4023, 36.4522], [129.3831, 36.4327], [129.3775, 36.4209], P.yeongdeok]),
    },
    markers: {
      'yeongdeok-front': { at: P.yeongdeok, icon: 'flag' },
      'hill-181': { at: P.hill181, icon: 'mountain' },
      ganggu: { at: P.ganggu, icon: 'tent', color: 'south-korea' },
      'warships-off-yeongdeok': { at: P.warships, icon: 'ship', color: 'usa' },
      'yeonil-airfield': { at: P.yeonil, icon: 'plane', color: 'usa' },
    } },
  'one-more-day-at-daejeon': { dir: '060', markers: {
    'daejeon-city': { at: P.daejeon, icon: 'landmark', color: 'usa' },
    yuseong: { at: P.yuseong, icon: 'shield', color: 'usa' },
    'daejeon-airstrip': { at: P.airstrip, icon: 'plane', color: 'usa' },
    'gapcheon-bridge': { at: P.gapcheonBridge, icon: 'shield', color: 'usa' },
    'okcheon-position': { at: P.okcheon, icon: 'shield', color: 'usa' },
    'geumsan-road': { at: P.geumsan, icon: 'binoculars', color: 'usa' },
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
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Geum and Daejeon"\n');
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
    m += `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n` + (d.color ? `  color: ${d.color}\n` : '') +
      (image ? `  image: ${image.name}\n` : '') + `  label: ${q(own.name)}\n  note: ${q(d.note || own.note)}\n` +
      (own.rank ? `  rank: ${own.rank}\n` : '');
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, f] of Object.entries(routes)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
console.log('section 040: wrote', Object.keys(pages).length, 'pages');
