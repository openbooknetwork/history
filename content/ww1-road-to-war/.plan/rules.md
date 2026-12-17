# Story rules

The rules every agent of this story follows, beyond `agents/`. `decisions.md` keeps the reason of each ruling.

## Shape

- **40 pages in seven sections**: 010 has 4, 020 has 6, 030 has 5, 040 has 8, 050 has 5, 060 has 5, 070 has 7. A
  section's plan holds exactly its count.
- **From the proclamation of 18 January 1871 to 4 August 1914.** The last page ends with Britain at war with
  Germany. No fighting in the west is told: `ww1-west-1914-1915` opens with the invasion of Belgium.
- **Time order.** The sections and the pages run in time order. A treaty, an army or a plan made years before is
  shown as it stands at the page's own date. Section 050 opens in December 1913 and does not go back to the years
  in which the armies and the plans were made.
- **No chapter on how people lived.** The story tells how a war was made, by governments and armies.

## The map

- **The map's box is `extent: [-11, 29, 46, 62]`,** the brief's first one: Europe, the Mediterranean with the coast of
  North Africa from Morocco to Egypt, Anatolia, the Levant and the Caucasus. The map design keeps to it, and so does
  every plan. `land` and `countries` name only countries with land inside it.
- **A place outside the box is told in the text and drawn by nothing.** Fashoda and the upper Nile, the Congo and
  Kamerun, Persia, Afghanistan, Tibet and India, Manchuria, Port Arthur, Tsushima and Japan, South Africa, and the
  Americas get no zone, no route and no marker. Each stands under `unmarked` in its page's plan with this reason, and
  the page's frame stays on the capitals and the powers the page turns on. No zone reaches beyond the box: a colony
  or a sphere of influence outside it is not drawn.
- **A zone keeps to the detail its neighbours have.** Russia is drawn as far as the box goes, and no zone is made of
  a coast or a land that lies outside it.

## Battles

- **One battle a page.** A page opens one card, so two battles need two pages.
- **No phase pages.** The battles are those of the two Balkan Wars: Kumanovo, Lule Burgas and the Bregalnica, each
  a card on the page of its campaign. A card carries the dates, sides, commanders and result the sources agree on.
  For Kumanovo and Lule Burgas the positions by division come from Wikipedia alone, so no map draws them.
- **Kirk Kilisse has no card.** The sources read do not tell it as a battle, and `First_Balkan_War.wiki` says the
  Ottomans abandoned the town. Its page tells it in a line: the Ottoman army falls back towards Lule Burgas, and
  the Bulgarian Third Army takes the town.

## Telling

- **The blame for the war is told as a dispute, and no page takes a side.** The pages tell what each government did
  and knew. The readings are Article 231 of 1919 and the German campaign against it; the documents debate between
  the wars (Fay, Barnes, Schmitt, Renouvin, and Lloyd George's slide into war); Albertini; Fischer and his critics
  (Ritter, Zechlin); and Clark, Otte, McMeekin, Lieven and Mombauer. Each reading is told as it is, and none is
  told as the verdict.
- **Told as open questions, never as fact:** how much the Serbian government and Pašić knew of the plot; what the
  German promise of 5 and 6 July was meant to allow; whether a fixed "Schlieffen Plan" existed (Zuber's denial
  against most historians); what the German meeting of 8 December 1912 meant; how much the Russian steps of 25 to
  30 July decided; and whether an earlier word from Grey could have changed Berlin's course.
- **Two dates in the sources are settled by the research,** each with its claim: the Kaiser at Tangier (30 or
  31 March 1905), the annexation of Bosnia (5 or 6 October 1908), the Italian landing at Tripoli (3 or 4 October
  1911), and the days the Balkan states and the Ottomans declared war in October 1912.
- **The Three Emperors' League dates from 1873,** complete when Germany adhered on 22 October 1873. The emperors met
  in Berlin in September 1872. It was renewed by the treaty of 18 June 1881.
- **The plans take two pages of section 050.** The German plan has one. The French and Russian plans,
  Austria-Hungary's cases for war against Serbia and against Russia, and the British army's staff talks with the
  French, which bound no cabinet, share the other.
- **Kirk Kilisse is a Bulgarian victory told in a line, with no card.** No source but Wikipedia gives its days or
  its course.
- **Britain signed no alliance.** "The Triple Alliance" and "the Triple Entente" are each explained once, the second
  with the note that Britain was bound by no alliance.
- **The neighbour `ataturk-turkish-republic` tells the Libyan war and the Balkan Wars from Mustafa Kemal's place.**
  This story tells them as wars between states on the map of the region. It names the Ottoman volunteers in Libya
  in one line and does not tell Bulair.
- **Thin claims, ruled on 9 December 2026.** A claim the story turns on that rests on Wikipedia alone is not told as
  fact. No text says that the Congress of Berlin made Serbia, Romania and Montenegro independent (010.17): the three
  are named as states, and their borders of 1878 are drawn. No text calls the Bregalnica the largest battle of its war (040.33); the Bregalnica's days,
  30 June to 8 July 1913, stay on its card. What the German meeting of 8 December 1912 meant (040.23) is told as an
  open question in one or two sentences, each reading with the historian who holds it, and none as the page's own.
- **Dates are in the new calendar,** with no Julian date.

## Words and names

- "Austria-Hungary" for the state, "Vienna" for its government. "The Ottoman Empire", never "Turkey".
- "The Black Hand", with its own name "Union or Death" given once.
- Constantinople, Adrianople or Edirne, Salonika, Janina, Scutari and every other name: as `names.yaml` gives
  them for the year.
