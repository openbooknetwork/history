// Writes the three phase pages of the battle of Pork Chop Hill, 6 to 13 July 1953: page.yaml, markers.yaml. Change
// them here and run it again from the repo root:
//   node content/korea-last-battles-and-armistice/.plans/pork-chop-july-1953.mjs
//
// The plan is .plan/040-last-summer/battles/pork-chop-july-1953.yaml; titles and dates come from pages.yaml. Each
// unit stands where the plan puts it when its phase opens, under the plan's id, and the arrows give the phase's moves.
//
// Frame: origin on the summit, at the coordinates of the article, u due north towards the Chinese, w east. The left
// finger of the hill is west of the summit, the right finger east of it, the American line to the south. No water: no
// line of the battle rests on a stream.
//
// Reconstructions, which no page text speaks of:
// - that the left finger is the western one, and the two Chinese battalions one to a finger;
// - which Chinese body holds the crest, strikes back there on 8 July, and is on the north slope after it;
// - that A and B Companies come down on 8 July, and that E Company attacks on the west and G Company on the east;
// - which companies ride down on 11 July;
// - the distance of each company behind the hill (F Company stands on the line from the summit to Hill 347, which is
//   at [127.024, 38.221], south of the frame), the ways the arrows take, and the width of every block.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/040-last-summer';
const plan = yaml.load(fs.readFileSync(path.join(STORY, '.plan/040-last-summer/pages.yaml'), 'utf8'), { schema: yaml.JSON_SCHEMA });
const US = 'usa', CN = 'china';

const f = frame([127.0194, 38.2414], 0), P = f.p;
const bbox = f.box([[-1230, -900], [850, 900]], 0);
// closer on the second phase, or the marker of the hill and its label cover B Company under the summit
const closer = f.box([[-1050, -540], [670, 590]], 0);

// The marker of the hill has no note: its box would cover the blocks and arrows under the summit.
// a company is 200 m wide on the map, a Chinese body more: no source gives a width
const company = (id, u, w, name, facing = 0) => ({ side: US, type: 'infantry', at: P(u, w), width: 200, depth: 90, facing, id, name });
const carriers = (u, w, name) => ({ side: US, type: 'armour', at: P(u, w), width: 200, depth: 90, facing: 0, id: 'carriers', name });
const chinese = (id, u, w, width, facing, name) => ({ side: CN, type: 'infantry', at: P(u, w), width, depth: 110, facing, id, name });
const arrow = (side, id, pts, name, style) => ({ side, path: f.path(pts), width: side === CN ? 55 : 40, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon) => ({ lnglat: P(u, w), icon, ...(color ? { color } : {}), label, ...(note ? { note } : {}) });

const SOURCES = {
  hermes: 'Walter G. Hermes, Truce Tent and Fighting Front, US Army official history, ch. XXI.',
  birtle: 'Andrew J. Birtle, The Korean War: Years of Stalemate, US Army Center of Military History.',
  zimmer: "Phil Zimmer, Infantryman's War atop Pork Chop Hill, Military Heritage, July 2016.",
  report: 'Report 73 of the United Nations Command, 1-15 July 1953, United Nations document S/3133.',
  july8: 'Communiqué of the United Nations Command, 8 July 1953, United Nations document S/3054.',
  july9: 'Communiqué of the United Nations Command, 9 July 1953, United Nations document S/3056.',
  july10: 'Communiqué of the United Nations Command, 10 July 1953, United Nations document S/3057.',
  july12: 'Communiqués of the United Nations Command, 11 and 12 July 1953, United Nations document S/3058.',
  chinese: 'Chronology of the war in Korea, July to December 1953, China Military Online.',
  wikipedia: 'Wikipedia, Battle of Pork Chop Hill.',
};
const q = s => JSON.stringify(s);
function page(number, id, sources) {
  const p = plan.find(x => x.id === id), dir = `${SECTION}/${number}-${id}`, file = path.join(STORY, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/korea-last-battles-and-armistice/.plans/pork-chop-july-1953.mjs. Change it there and run it again.',
    `title: ${q(p.title)}`, `date: ${q(p.date)}`, `when: { from: ${p.when}, to: ${p.until} }`, 'zones: []', 'routes: []',
    'sources:', ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return dir;
}

// --- 1. into the trenches: late on 6 July, with the moves of two nights and the day between ---
const P1 = 'pork-chop-the-first-nights';
writePlan(page('050', P1, ['hermes', 'report', 'july8', 'zimmer']), {
  bbox,
  emblem: {
    units: [
      company('a-company-17', -20, 200, 'A Company, US 17th Regiment, alone on the hill at first, pressed back into its centre and east'),
      company('b-company-17', -560, -250, 'B Company, US 17th Regiment'),
      company('e-company-17', -560, 60, 'E Company, US 17th Regiment'),
      company('f-company-32', -1090, 193, 'F Company, US 32nd Regiment, coming from Hill 347'),
      carriers(-560, 400, 'American armoured carriers'),
      chinese('chinese-west', 490, -430, 300, 160, 'Chinese 67th Division: a part of the first attack, two battalions by one account'),
      chinese('chinese-east', 490, 430, 300, 200, 'Chinese 67th Division: a part of the first attack, two battalions by one account'),
      chinese('chinese-reinforcements', 720, 0, 400, 180, 'Chinese 67th Division: fresh troops behind the first attack'),
    ],
    arrows: [
      arrow(CN, 'chinese-west', [[410, -430], [240, -420], [100, -330], [50, -120]], 'The Chinese take the left finger of the hill and get a hold on a part of the crest'),
      arrow(CN, 'chinese-east', [[410, 430], [250, 450], [60, 410]], 'The Chinese take the right finger of the hill'),
      arrow(CN, 'chinese-reinforcements', [[640, 0], [400, 20], [140, 10]], 'Fresh Chinese troops come up onto the hill'),
      arrow(US, 'b-company-17', [[-490, -250], [-340, -270], [-150, -270]], 'B Company is on the hill by 00.30, and wins back bunkers on the left'),
      arrow(US, 'e-company-17', [[-490, 60], [-300, 70], [-110, 50]], 'The first platoon of E Company comes up soon after 04.00 on 7 July'),
      arrow(US, 'carriers', [[-490, 400], [-300, 380], [-110, 270]], 'The carriers bring ammunition up and take the wounded down'),
      arrow(US, 'f-company-32', [[-1060, 80], [-960, -150], [-800, -380], [-550, -480], [-180, -440], [-40, -220]], 'F Company attacks towards the crest in the night of 7 July'),
      arrow(US, 'f-company-32', [[-80, -130], [-300, -90], [-600, -95], [-800, -40], [-930, 110]], 'F Company is pulled back at 04.25 on 8 July', 'dashed'),
    ],
    clashes: [{ at: P(0, -170), size: 90 }, { at: P(50, 320), size: 90 }],
  },
  markers: {
    [`${P1}-hill`]: mark(0, 0, 'Pork Chop', null, null, 'mountain'),
  },
});

// --- 2. trench by trench: the morning of 8 July, with the moves of three days ---
const P2 = 'pork-chop-the-crest';
writePlan(page('060', P2, ['hermes', 'birtle', 'july9', 'july10', 'july12', 'zimmer']), {
  bbox: closer,
  emblem: {
    units: [
      company('a-company-17', -60, 290, 'A Company, US 17th Regiment, on the morning of 8 July'),
      company('b-company-17', -190, 30, 'B Company, US 17th Regiment, on the morning of 8 July'),
      company('e-company-17', -200, -230, 'E Company, US 17th Regiment'),
      company('g-company-17', -520, 290, 'G Company, US 17th Regiment'),
      company('k-company-17', -740, 120, 'K Company, US 17th Regiment'),
      company('i-company-17', -740, -200, 'I Company, US 17th Regiment'),
      company('i-company-32', -985, 380, 'I Company, US 32nd Regiment'),
      company('k-company-32', -985, -380, 'K Company, US 32nd Regiment'),
      chinese('chinese-west', 80, -320, 260, 130, 'Chinese 67th Division, on the western end and a part of the crest'),
      chinese('chinese-east', 180, 440, 260, 210, 'Chinese 67th Division, on the other side of the Americans'),
      chinese('chinese-reinforcements', 600, 0, 400, 180, 'Chinese 67th Division: a new battalion for each new American company'),
    ],
    arrows: [
      arrow(US, 'a-company-17', [[-120, 360], [-250, 430], [-420, 450]], 'A Company comes down on 8 July', 'dashed'),
      arrow(US, 'b-company-17', [[-250, 0], [-370, -30], [-540, -40]], 'B Company comes down on 8 July', 'dashed'),
      arrow(US, 'e-company-17', [[-140, -200], [-90, -130], [-30, -80]], 'E Company attacks at about 15.40 on 8 July and reaches the crest'),
      arrow(US, 'g-company-17', [[-460, 270], [-320, 220], [-150, 165], [-20, 80]], 'G Company attacks at about 15.40 on 8 July and reaches the crest'),
      arrow(US, 'k-company-17', [[-680, 120], [-500, 110], [-260, 80]], 'K Company comes up before dawn on 9 July'),
      arrow(US, 'i-company-17', [[-680, -200], [-500, -220], [-265, -230]], 'I Company comes up before dawn on 9 July'),
      arrow(US, 'i-company-32', [[-925, 430], [-640, 550], [-300, 555], [-60, 430]], 'I Company of the 32nd Regiment takes over in the east on 10 July'),
      arrow(US, 'k-company-32', [[-925, -420], [-560, -490], [-150, -440]], 'K Company of the 32nd Regiment takes over in the west on 10 July'),
      arrow(CN, 'chinese-west', [[130, -210], [120, -130], [60, -60]], 'The Chinese strike back at the crest in the evening of 8 July'),
      arrow(CN, 'chinese-east', [[250, 370], [290, 270], [270, 150]], 'The Chinese are on the north slope in the night of 8 July'),
      arrow(CN, 'chinese-reinforcements', [[520, 0], [380, 20], [110, 20]], 'The Chinese attack before dawn on 10 July and again in the evening'),
    ],
    clashes: [{ at: P(20, -130), size: 90 }],
  },
  markers: {
    [`${P2}-hill`]: mark(0, 0, 'Pork Chop', null, null, 'mountain'),
  },
});

// --- 3. the ride down: before dawn on 11 July, with the moves of that day and of about 13 July ---
const P3 = 'pork-chop-the-ride-down';
writePlan(page('070', P3, ['hermes', 'birtle', 'july12', 'report', 'zimmer', 'chinese', 'wikipedia']), {
  bbox,
  emblem: {
    units: [
      company('i-company-32', -60, 290, 'I Company, US 32nd Regiment, in the east of the hill'),
      company('k-company-32', -140, -260, 'K Company, US 32nd Regiment, in the west of the hill'),
      company('l-company-32', -560, 130, 'L Company, US 32nd Regiment'),
      carriers(-640, -260, 'American armoured carriers'),
      chinese('chinese-west', 90, -270, 280, 150, 'Chinese 67th Division, on the crest and the western end'),
      chinese('chinese-east', 230, 270, 260, 190, 'Chinese 67th Division, on the north slope'),
      chinese('chinese-reinforcements', 620, 0, 400, 180, 'Chinese 67th Division: fresh troops below the north slope'),
    ],
    arrows: [
      arrow(CN, 'chinese-reinforcements', [[540, 110], [330, 80], [130, 90], [10, 190]], 'The Chinese attack between 03.00 and 04.00 and overrun two platoons of I Company'),
      arrow(CN, 'chinese-west', [[40, -400], [-50, -450], [-140, -390]], 'By the early afternoon of 11 July the Chinese have half of the hill'),
      arrow(CN, 'chinese-reinforcements', [[540, -60], [330, -50], [80, -20]], 'The Chinese occupy the whole hill, nearly two days after the Americans leave'),
      arrow(US, 'l-company-32', [[-500, 140], [-320, 170], [-130, 240]], 'L Company helps to win a part of the ground back'),
      arrow(US, 'carriers', [[-580, -240], [-380, -160], [-110, -60]], 'The carriers drive up in the afternoon of 11 July and take the men in'),
      arrow(US, 'i-company-32', [[-120, 350], [-400, 440], [-850, 440]], 'The Americans ride down to their own line', 'dashed'),
      arrow(US, 'l-company-32', [[-140, 70], [-420, -20], [-850, -60]], 'The Americans ride down to their own line', 'dashed'),
      arrow(US, 'k-company-32', [[-200, -320], [-420, -440], [-850, -450]], 'The Americans ride down to their own line', 'dashed'),
    ],
    clashes: [{ at: P(15, 290), size: 90 }],
  },
  markers: {
    [`${P3}-hill`]: mark(0, 0, 'Pork Chop', null, null, 'mountain'),
    [`${P3}-trudeau`]: mark(-1030, 180, 'Arthur Trudeau', 'Commands the US 7th Division', US, 'user'),
  },
});
