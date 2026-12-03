// The zones of genpei-war: the Taira, the Minamoto of Kamakura, Yoshinaka and the Northern Fujiwara, 1179 to 1189.
// Run from the repo root:
//   node content/genpei-war/.plans/zones.mjs
// It writes content/genpei-war/shared/zones/<id>.geojson and the manifest content/genpei-war/.plan/ground.yaml.
// The zones.yaml entry beside the zones (taira-1181) is written by hand.
//
// The sources give lands by provinces and highways (the San'yōdō, Nankaidō, Hokurikudō, Tōkaidō, Tōsandō), never
// by a line (map-design.yaml). So a zone is made of provinces, and a province is drawn by the prefectures of today
// that cover it, as Natural Earth gives them. Where a prefecture holds provinces of two zones, an estimated line
// splits it: the San'indō provinces of Tamba, Tango and Tajima off Kyoto and Hyōgo, eastern Settsu off Hyōgo,
// and Wakasa off Fukui. A prefecture taken whole carries the claim of its zone, even where the design says the choice
// of provinces is a reconstruction (taira-1179, kamakura-autumn-1183, kamakura-1184): the basis stays in the plan.
//
// How the zones fit. yoshinaka (priority 0) lies over the Taira and Kamakura, and the Taira and the Northern
// Fujiwara (1) over Kamakura (2), so the wide Kamakura zones run under them. A zone is cut once for the whole story
// by every zone that shares a page with it, so the pages of 050 show kamakura-early-1184, under taira-1183
// which still holds Harima. The zones.yaml entry taira-1181 is written by hand.
import { draw } from '../../../scripts/zones-lib.mjs';
const z = draw('genpei-war');
const end = l => l.points.at(-1), start = l => l.points[0];
const P = name => z.feature(name);

// ---------------------------------------------------------------------------------------------------------------
// Places for the inside and outside tests
const at = {
  kyoto: [135.76, 35.01], nara: [135.83, 34.68], osaka: [135.50, 34.69], fukuhara: [135.17, 34.68],
  ichi_no_tani: [135.10, 34.64], ikuta: [135.19, 34.695], himeji: [134.69, 34.83], kameoka: [135.57, 35.01],
  sasayama: [135.22, 35.07], itsukushima: [132.32, 34.30], yashima: [134.13, 34.36], kojima: [133.80, 34.50],
  hikoshima: [130.92, 33.95], moji: [130.96, 33.95], ashiya: [130.66, 33.89], hakata: [130.40, 33.59],
  dazaifu: [130.52, 33.51], bungo: [131.61, 33.24], kumamoto: [130.71, 32.80], kagoshima: [130.56, 31.60],
  wakayama: [135.17, 34.23], kamakura: [139.55, 35.32], tateyama: [139.87, 34.99], chiba: [140.12, 35.61],
  musashi: [139.48, 35.67], hitachi_ota: [140.53, 36.54], hirugakojima: [138.95, 35.05], fuji_river: [138.62, 35.12],
  kiso: [137.69, 35.84], ueda: [138.25, 36.40], maebashi: [139.06, 36.39], kurikara: [136.83, 36.67],
  kanazawa: [136.65, 36.56], toyama: [137.21, 36.70], echigo: [139.04, 37.91], fukui: [136.22, 36.06],
  hiuchi: [136.18, 35.82], tsuruga: [136.06, 35.65], obama: [135.75, 35.50], sado: [138.40, 38.05],
  nagoya: [136.90, 35.18], ise: [136.72, 34.49], gifu: [136.76, 35.42], sunpu: [138.38, 34.98], otsu: [135.87, 35.00],
  hiraizumi: [141.12, 38.99], akita: [140.10, 39.72], shirakawa: [140.21, 37.13], matsumae: [140.11, 41.43],
  seta: [135.91, 34.97], onomichi: [133.20, 34.41], miyoshi: [132.85, 34.80], okayama: [133.92, 34.66],
  usuki: [131.80, 33.12],
};
const pick = (...ids) => Object.fromEntries(ids.map(id => { if (!at[id]) throw new Error(`no place ${id}`); return [id, at[id]]; }));

const HONSHU = z.landAt([138.0, 36.0]);

// ---------------------------------------------------------------------------------------------------------------
// The San'indō provinces in Kyoto and Hyōgo: Tajima, Tamba and Tango, north of the home provinces and Harima
const SANIN = z.est('the edge of Harima, Settsu and Yamashiro with Tajima and Tamba, the San\'indō provinces that Hyōgo and Kyoto also hold: Himeji, Fukuhara and Kyoto south of it, Sasayama and Kameoka north; no source gives the line, drawn after the old province bounds in few points',
  [[134.38, 35.27], [134.60, 35.22], [134.85, 35.20], [135.00, 35.05], [135.20, 34.99], [135.45, 34.97], [135.60, 34.95], [135.66, 35.05], [135.75, 35.17], [135.85, 35.27]]);
const SANIN_N = z.region(SANIN, z.est('north of the San\'indō line, over the Sea of Japan: the prefectures and the coast cut it', [end(SANIN), [136.0, 35.9], [134.2, 35.9], [134.2, 35.3], start(SANIN)]));

// Eastern Settsu in Hyōgo, east of the Taira camp of 1184 that ran from Ikuta to Ichi-no-Tani (050.6 has the Taira
// back in the San'yōdō; the camp is on the pages back-to-fukuhara and ichi-no-tani)
const IKUTA = z.est('the east edge of the Taira ground of early 1184 at the wood of Ikuta, the east gate of their camp at Fukuhara, north over the Rokkō hills to the Tamba edge; no source gives a line', [[135.21, 34.66], [135.22, 34.80], [135.20, 34.99]]);
const SETTSU_E = z.region(IKUTA, z.est('east of Ikuta: the home provinces, which Osaka and Kyoto bound, and the sea off Kobe; it only closes eastern Settsu', [end(IKUTA), [135.6, 35.0], [135.6, 34.5], [135.21, 34.5], start(IKUTA)]));

// Wakasa in Fukui, west of Echizen
const WAKASA = z.est('the edge of Echizen with Wakasa by the Seki pass west of Tsuruga: Tsuruga in Echizen, Obama in Wakasa; no source gives the line', [[136.01, 35.71], [136.00, 35.62], [136.03, 35.53]]);
const WAKASA_W = z.region(WAKASA, z.est('west of Echizen: Wakasa, which Fukui and Kyoto bound; it only closes the province', [end(WAKASA), [135.3, 35.4], [135.3, 36.0], [136.01, 36.0], start(WAKASA)]));

// Echizen south of Hiuchi, which the Taira advance of spring 1183 took (030.11: "Echizen up to the Taira advance")
const HIUCHI = z.est('the Taira advance into Echizen in the spring of 1183: the castle of Hiuchi taken, Fukui still Yoshinaka\'s (030.11 gives "Echizen up to the Taira advance"); no source gives a line, drawn just north of Hiuchi', [[136.03, 35.88], [136.25, 35.86], [136.50, 35.82], [136.75, 35.80]]);
const ECHIZEN_S = z.region(HIUCHI, z.est('south of the Taira advance: Fukui and Gifu bound it, and it only closes southern Echizen', [end(HIUCHI), [136.75, 35.3], [135.9, 35.3], [135.9, 35.88], start(HIUCHI)]));

// The Taira ground in Kyushu: the Chikuzen and Buzen coasts by the strait, where Taira partisans held on
const KY = z.est('the Taira ground in northern Kyushu: "the partisans of the red flag had recovered their ground" (050.6) names no province; drawn round the Chikuzen and Buzen coasts by the strait, Hakata, Ashiya and Moji inside, Bungo, which Noriyori held (060.15), outside', [[130.10, 33.60], [130.35, 33.45], [130.60, 33.42], [130.90, 33.58], [131.10, 33.70], [131.15, 33.95]]);
const KYUSHU_N = z.region(KY, z.est('the open sea off the strait and the Genkai coast: the coast cuts it', [end(KY), [130.95, 34.10], [130.10, 33.85], start(KY)]));

// ---------------------------------------------------------------------------------------------------------------
// The Taira
// 1179: the home provinces, the San'yōdō, the Nankaidō and northern Kyushu, as the design draws the Heike's
// thirty provinces (010.35, a count with no list)
const HOME = z.diff(z.union(z.area('010.35', P('kyoto')), z.area('010.35', P('hyogo')), z.area('010.35', P('osaka')), z.area('010.35', P('nara'))), SANIN_N);
const SANYO_W = z.union(z.area('010.35', P('okayama')), z.area('010.35', P('hiroshima')), z.area('010.35', P('yamaguchi')));
const NANKAI = z.union(z.area('010.35', P('wakayama')), z.area('010.35', P('tokushima')), z.area('010.35', P('kagawa')), z.area('010.35', P('ehime')), z.area('010.35', P('kochi')));
const KYUSHU79 = z.union(z.area('010.35', P('fukuoka')), z.area('010.35', P('saga')), z.area('010.35', P('nagasaki')), z.area('010.35', P('oita')));
z.zone('taira-1179', { family: 'taira', name: 'The Taira' }, z.union(HOME, SANYO_W, NANKAI, KYUSHU79), {
  inside: pick('kyoto', 'nara', 'osaka', 'fukuhara', 'himeji', 'itsukushima', 'yashima', 'wakayama', 'hakata', 'dazaifu', 'bungo'),
  outside: pick('kamakura', 'hirugakojima', 'hiraizumi', 'sasayama', 'kameoka', 'kumamoto', 'kiso', 'nagoya') });

// Late 1183 to March 1184: the eight provinces of the San'yōdō and the six of the Nankaidō (030.37), with western
// Settsu, where the Taira came back to Fukuhara, and ground in Kyushu (050.6)
const HYOGO83 = z.diff(z.area('030.37', P('hyogo')), SANIN_N, SETTSU_E);   // Harima, Awaji and the Taira camp of Settsu
const SANYO83 = z.union(z.area('030.37', P('okayama')), z.area('030.37', P('hiroshima')), z.area('030.37', P('yamaguchi')));
const SHIKOKU83 = z.union(z.area('030.37', P('tokushima')), z.area('030.37', P('kagawa')), z.area('030.37', P('ehime')), z.area('030.37', P('kochi')));
z.zone('taira-1183', { family: 'taira', name: 'The Taira' }, z.union(HYOGO83, SANYO83, SHIKOKU83, z.area('030.37', P('wakayama')), KYUSHU_N), {
  inside: pick('fukuhara', 'ichi_no_tani', 'ikuta', 'himeji', 'kojima', 'itsukushima', 'yashima', 'wakayama', 'hikoshima', 'moji', 'ashiya', 'hakata'),
  outside: pick('kyoto', 'osaka', 'nara', 'sasayama', 'bungo', 'kumamoto') });

// March 1184 to April 1185: Shikoku and the far west of the San'yōdō, with part of Kyushu (050.26). Ichi-no-Tani
// lost the Taira Harima, Mimasaka, Bizen, Bitchū and Bingo, and they kept "the extreme west of the Sanyodo"
// (Murdoch, in 050.26): Aki, Suō and Nagato, so Okayama is left out and Hiroshima is cut at the edge of Bingo and Aki
const BINGO = z.est('the edge of Bingo and Aki in Hiroshima, from the coast between Mihara (Bingo) and Takehara (Aki) north past Miyoshi (Bingo) to the Izumo edge; 050.26 gives Bingo to the Minamoto and Aki to the Taira but no line, drawn after the old province bounds in few points',
  [[133.00, 34.20], [133.00, 34.40], [132.90, 34.58], [132.75, 34.72], [132.72, 34.90], [132.75, 35.20]]);
const BINGO_E = z.region(BINGO, z.est('east of the Aki line: Bingo, which Hiroshima\'s own edges bound; it only closes the province', [end(BINGO), [133.6, 35.2], [133.6, 34.2], start(BINGO)]));
const SANYO84 = z.union(z.diff(z.area('050.26', P('hiroshima')), BINGO_E), z.area('050.26', P('yamaguchi')));
const SHIKOKU84 = z.union(z.area('050.26', P('tokushima')), z.area('050.26', P('kagawa')), z.area('050.26', P('ehime')), z.area('050.26', P('kochi')));
z.zone('taira-1184', { family: 'taira', name: 'The Taira' }, z.union(SANYO84, SHIKOKU84, KYUSHU_N), {
  inside: pick('itsukushima', 'yashima', 'hikoshima', 'moji', 'hakata'),
  outside: pick('himeji', 'fukuhara', 'kyoto', 'wakayama', 'bungo', 'kumamoto', 'kojima', 'okayama', 'onomichi', 'miyoshi') });

// ---------------------------------------------------------------------------------------------------------------
// Yoshinaka
z.zone('yoshinaka-1180', { family: 'yoshinaka', name: 'Yoshinaka' }, z.union(z.area('020.33', P('nagano')), z.area('020.33', P('gunma'))), {
  inside: pick('kiso', 'ueda', 'maebashi'), outside: pick('kamakura', 'toyama', 'gifu', 'echigo') });

// Shinano and the Hokurikudō of 030.11: Echigo without Sado, Etchū, Kaga, Noto and Echizen without Wakasa
const HOKURIKU = z.inter(z.union(z.area('030.11', P('nagano')), z.area('030.11', P('niigata')), z.area('030.11', P('toyama')), z.area('030.11', P('ishikawa')), z.diff(z.area('030.11', P('fukui')), WAKASA_W)), HONSHU);
z.zone('yoshinaka-1183', { family: 'yoshinaka', name: 'Yoshinaka' }, HOKURIKU, {
  inside: pick('kiso', 'ueda', 'echigo', 'toyama', 'kurikara', 'kanazawa', 'fukui', 'hiuchi', 'tsuruga'),
  outside: pick('sado', 'obama', 'maebashi', 'kyoto', 'gifu') });
// The spring of 1183, on the pages the-army-of-the-north and kurikara: Echizen only up to the Taira advance (030.11)
z.zone('yoshinaka-spring-1183', { family: 'yoshinaka', name: 'Yoshinaka' }, z.diff(HOKURIKU, ECHIZEN_S), {
  inside: pick('kiso', 'echigo', 'toyama', 'kurikara', 'kanazawa', 'fukui'),
  outside: pick('hiuchi', 'tsuruga', 'obama', 'sado', 'kyoto') });

// ---------------------------------------------------------------------------------------------------------------
// The Minamoto of Kamakura
// 1180: Sagami, Musashi, Awa, Kazusa and Shimōsa (020.25), Hitachi of the Satake left out (020.32). Kanagawa,
// Tokyo, Saitama and Chiba, the islands of Tokyo left out
const KANTO80 = z.inter(z.union(z.area('020.25', P('kanagawa')), z.area('020.25', P('tokyo')), z.area('020.25', P('saitama')), z.area('020.25', P('chiba'))), HONSHU);
z.zone('kamakura-1180', { family: 'minamoto', name: 'Kamakura' }, KANTO80, {
  inside: pick('kamakura', 'tateyama', 'chiba', 'musashi'),
  outside: pick('hitachi_ota', 'hirugakojima', 'fuji_river', 'maebashi', 'kiso') });

// Autumn 1183: the land Yoritomo's men held (overseer ruling after the story audit), not the Tōkaidō and Tōsandō
// whose manors the court granted him (040.5). The Kantō (020.25), with Izu, Suruga and Tōtōmi (Shizuoka) and Kai
// (Yamanashi) under his Takeda and Yasuda allies (020.28). Shinano is Yoshinaka's; Mino, Owari and Ise are left out, since
// his brothers halt at Ise to wait for orders (040.16). Mutsu and Dewa are the Northern Fujiwara's. The Kantō is the
// five provinces of 1180: no claim puts Hitachi, Shimotsuke or Kōzuke under Yoritomo by 1183, so they are left out
const KANTO83 = z.union(
  z.area('020.25', P('kanagawa')), z.area('020.25', P('tokyo')), z.area('020.25', P('saitama')), z.area('020.25', P('chiba')),
  z.area('020.28', P('shizuoka')), z.area('020.28', P('yamanashi')));
z.zone('kamakura-autumn-1183', { family: 'minamoto', name: 'Kamakura' }, z.inter(KANTO83, HONSHU), {
  inside: pick('kamakura', 'hirugakojima', 'sunpu', 'fuji_river', 'chiba'),
  outside: pick('kyoto', 'kiso', 'ueda', 'gifu', 'nagoya', 'ise', 'hiraizumi', 'toyama', 'hitachi_ota', 'maebashi') });

// Mutsu and Dewa: Aomori, Iwate, Miyagi and Fukushima, Akita and Yamagata (070.16)
const TOHOKU = z.union(z.area('070.16', P('aomori')), z.area('070.16', P('iwate')), z.area('070.16', P('miyagi')), z.area('070.16', P('fukushima')), z.area('070.16', P('akita')), z.area('070.16', P('yamagata')));

// Early 1184 to April 1185: Honshu south of Mutsu and Dewa (050.26); the Taira zone of each page lies over it.
// kamakura-early-1184 is that land for the pages of section 050, from Fukuhara to the march west to Fujito;
// kamakura-1184 adds Bungo, which Noriyori held with his army from early 1185 (060.15), for the pages of 060.
// Oita is taken whole for Bungo, its Buzen corner too, as a prefecture taken whole carries the claim of its zone
const KAMAKURA84 = z.diff(HONSHU, TOHOKU);
z.zone('kamakura-early-1184', { family: 'minamoto', name: 'Kamakura' }, KAMAKURA84, {
  inside: pick('kamakura', 'kyoto', 'osaka', 'fukuhara', 'himeji', 'kojima', 'okayama', 'onomichi', 'hikoshima', 'fukui', 'nagoya'),
  outside: pick('hiraizumi', 'akita', 'yashima', 'hakata', 'bungo', 'sado') });
z.zone('kamakura-1184', { family: 'minamoto', name: 'Kamakura' }, z.union(KAMAKURA84, z.area('060.15', P('oita'))), {
  inside: pick('kamakura', 'kyoto', 'osaka', 'fukuhara', 'himeji', 'kojima', 'okayama', 'onomichi', 'hikoshima', 'fukui', 'nagoya', 'bungo', 'usuki'),
  outside: pick('hiraizumi', 'akita', 'yashima', 'hakata', 'sado', 'kumamoto') });

// The country of 1185 to 1192: every prefecture of Honshu, Shikoku and Kyushu, Hokkaido left out, and no island
// south of 30° (the Amami islands of Kagoshima were no province)
const ALL = ['kyoto', 'hyogo', 'osaka', 'nara', 'wakayama', 'shiga', 'mie', 'okayama', 'hiroshima', 'yamaguchi', 'shimane', 'tottori',
  'tokushima', 'kagawa', 'ehime', 'kochi', 'fukuoka', 'saga', 'nagasaki', 'oita', 'kumamoto', 'miyazaki', 'kagoshima',
  'kanagawa', 'tokyo', 'saitama', 'chiba', 'ibaraki', 'tochigi', 'gunma', 'nagano', 'yamanashi', 'shizuoka', 'aichi', 'gifu',
  'niigata', 'toyama', 'ishikawa', 'fukui'];
const SOUTH = z.mask([[128.0, 30.0], [147.0, 30.0], [147.0, 20.0], [128.0, 20.0]]);
const JAPAN = (claim, tohoku) => z.diff(z.union(...ALL.map(n => z.area(claim, P(n))), ...(tohoku ? [tohoku] : [])), SOUTH);
z.zone('kamakura-1185', { family: 'minamoto', name: 'Kamakura' }, JAPAN('070.13'), {
  inside: pick('kamakura', 'kyoto', 'yashima', 'hikoshima', 'hakata', 'bungo', 'kumamoto', 'kagoshima', 'sado'),
  outside: pick('hiraizumi', 'akita', 'shirakawa', 'matsumae') });
z.zone('kamakura-1189', { family: 'minamoto', name: 'Kamakura' }, JAPAN('070.36', TOHOKU), {
  inside: pick('kamakura', 'kyoto', 'yashima', 'hakata', 'kagoshima', 'hiraizumi', 'akita', 'shirakawa'),
  outside: pick('matsumae') });

// ---------------------------------------------------------------------------------------------------------------
// The Northern Fujiwara
z.zone('fujiwara-mutsu-dewa', { family: 'northern-fujiwara', name: 'The Northern Fujiwara' }, TOHOKU, {
  inside: pick('hiraizumi', 'akita', 'shirakawa'), outside: pick('kamakura', 'maebashi', 'echigo', 'matsumae') });

z.write();
