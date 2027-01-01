# Write the plan of your section

## Goal

The full plan of your section stands in the folder the context gives under `folder`: `pages.yaml` completed, and
`map.yaml`, `text.yaml` and `battles.yaml` beside it, with the card of each battle that has a card alone. A writer,
the cartographer and the battle agents each start from one of these files and from `pages.yaml`, without the others
and without you, so each file is whole for its reader.

## Reads

`<number>` is the `section` of the context.

- `content/<story>/.plan/brief/<number>.md`, your slice of the brief. Your section's lines are your limits.
- `content/<story>/.plan/research/<number>.yaml`, your section's claims, reviewed. Each quote names the file it was
  read in, under `content/<story>/.wikipedia/` or `.references/`. Open that file for the full account.
- `thin-claims` in `content/<story>/.plan/rulings.yaml`, where it stands: the rulings on claims that rest on Wikipedia
  alone. Nothing rests on a claim ruled `drop`. A page that rests on one ruled `doubt` has an entry for it under
  `disputes`, which says how the text shows the doubt, such as "by one account".
- `content/<story>/.plan/names.yaml`, for the form of each name.
- `content/<story>/.plan/map-design.yaml`, the families and the zones, each with the sections that use it and, under
  `stands`, the days it stands.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- `scripts/plan-schemas/`, the schema of each file you write.
- The sides of a card, families, zones and markers from page to page, the basis of a drawing, where a battle's lead
  page stops, and how a card's figures are written:

  ```
  awk '/^## /{p=/Battle cards|Zone families|Zones and markers from page to page/} p' agents/pages.md
  awk '/^## /{p=/basis of a drawing/} p' agents/evidence.md
  awk '/^##/{p=/A battle with phase pages|The note of a battle card/} p' agents/text.md
  awk '/^## Emblems/{exit} 1' node_modules/@openbooknetwork/harita/docs/battles.md
  ```
- How a text goes into YAML, how you answer `lacks` and `failures`, and how you write an ask: `agents/making.md`.

## Writes

`pages.yaml`: each page that is no phase page gets its `rests_on`, the ids of the claims it rests on. A page whose
`tells` no source gives has an entry in `not_found` of your claims, and needs no `rests_on`. A page that tells more
than one day has `until`, as `write_page_list.md` gives it.

```yaml
# map.yaml: the cartographer and the map auditor read it. By page id.
the-danube:
  bbox: [21.5, 40.4, 29.5, 45.3]
  zones: [macedon, thracians, triballi, getae]
  routes:
    - id: alexander-335-danube
      family: macedon
      stations: [Amphipolis, Nessus plain, Philippopolis, Trojan pass, Lyginus, Danube]
      passage: "Arrian 1.1.5 to 1.2.1"
      basis: reconstruction
      why: Bosworth takes the Trojan pass and Hammond the Shipka. The route follows Bosworth.
  markers:
    peuce:
      name: Peuce
      what: "the island the Triballi fled to"
      holder: triballi         # who holds the place on this page's day: a family of the page's zones, contested or none
      basis: reconstruction
      why: "Arrian names no site."
    danube:
      name: Danube
      what: "where the army crossed"
      note: "Arrian's Ister."    # what the map writes beside the icon; left out where the marker has no note
      holder: none
      basis: sourced
  tally: 0                     # on every page, where the map design sets a tally; [low, high] where counts disagree;
                               # { <figure id>: 0 } where the design's tally lists `figures`
```

```yaml
# text.yaml: the writer, the fact checker, the reviewer and the image finder read it.
section:
  years: "335 BC"
  opens: who holds what as the section opens, and what the reader has been told
  introduces: [each person, state and place the story names first in this section]
  hands_on: who holds what as the section ends, and what is left unsettled
  left_out:
    - { event: an event of the digest's section that gets no page and no clause, why: the reason }
pages:
  the-danube:
    account: the event, why it happened, and the change of the map
    files:
      - { file: .references/bosworth-conquest-and-empire.md, read: "The northern campaign" }
    passages: ["Arrian 1.1.5 to 1.4.5"]
    disputes:
      - { claim: "020.5", how: "the body gives the range of the two counts" }
    sources: [the lines of the page's `sources` in its page.yaml]
    images:                    # each with a name of its own in the story
      - { name: getic-gold, shows: a Thracian or Getic object of the fourth century BC }
      - { name: danube-oescus, shows: the Danube near the mouth of the Iskar, "on": marker danube-335 }
```

```yaml
# battles.yaml: the battle agents and the fact checker read it.
- id: thebes-335
  page: thebes
  phases: false
  name: Siege of Thebes
  date: "September 335 BC"
  site: Thebes
  sides:
    - name: Macedon
      family: macedon
      commanders: [Alexander]
      strength: "Diodorus: more than 30,000 foot"
      strength_claims: ["020.14"]            # the claims the strength rests on
      casualties: "Diodorus: more than 500"
      casualties_claims: ["020.31"]          # a figure two authors give names both, with a claim for each
      casualties_cover: [Macedonian army]    # the formations whose losses the figure holds whole
    - name: Thebes
      family: thebes
      commanders: []
      casualties: "Diodorus: more than 6,000"
      casualties_claims: ["020.32"]
      casualties_cover: [Theban army]
  outcome: Macedonian victory
- id: chaeronea-338
  page: chaeronea
  phases: false
  name: Battle of Chaeronea
  date: "August 338 BC"
  site: Chaeronea
  sides:
    - name: Macedon
      family: macedon
      commanders: [Philip II, Alexander]
      casualties_missing:        # each formation whose losses no figure holds, with the reason
        Macedonian army: "No file read gives its dead."
    - name: Greek allies         # two states on one side: each is a force, two or more
      family: athens             # that of the first force
      commanders: []             # who led the whole camp
      forces:
        - name: Athens
          family: athens
          commanders: [Chares]
          casualties: "Diodorus: more than 1,000 dead"
          casualties_claims: ["010.52"]
          casualties_cover: [Athenian army]
        - name: Thebes
          family: thebes
          commanders: [Theagenes]
          casualties_missing: { Theban army: "Diodorus says that many fell, and gives no count." }
  outcome: Macedonian victory
- id: granicus-334
  page: the-granicus
  phases: true                 # and nothing more: the battle coordinator writes battles/granicus-334.yaml
```

A figure of `battles.yaml` names its author, each figure of a text its own, and a figure no source gives is left
out. The author stands in brackets after the figure, "About 12,000 (Showalter)", or before a colon, "Showalter:
about 12,000"; a text with no number needs none. A `strength` or a `casualties` has its `_claims` list beside it.
No claim of the list is ruled `drop`, and one that Wikipedia alone gives is ruled `tell` or `doubt`. Where such a
claim has no ruling, cite another claim or take the figure out; where the story needs the figure, write an ask, and
the overseer rules.

Every formation that fought is accounted for, by the side or by the force it fought in. A formation is the body whose
losses a source would count: a division, or a brigade or regiment that fought apart from a division of its own; for
an army or a fleet with no such bodies, the army or the fleet itself. It stands under `casualties_cover` where the
figure of `casualties` holds its losses in this battle whole. Else it stands under `casualties_missing`, with the
reason, and never under both. A figure of a part of a formation, of one day or of one hill does not cover it: the
reason then says what the figure holds.

Each side has one of the two fields. Of a side with `forces`, each force has one in its place, and the side too where
it has a `casualties` of its own. Where that figure of the whole side covers the formations of its forces, the forces
need none. Where both armies have a body of one name, the names tell them apart. Where a file you read gives the
losses and no claim holds them, the formation stays under `casualties_missing`, and its reason names the file and says
that no claim holds the figure.

The card of each battle with a card alone, `content/<story>/shared/battles/<battle id>/battle.yaml`, is written from
its entry in `battles.yaml`: the sides with their families, the commanders, strengths and casualties, and the outcome.
Each figure drops its author and ends with `*`. An image the plan gives the card goes in its `images` list by its
name, as a placeholder. The card has `lnglat`, a place inside the `bbox` of its page.

## Tools

- ```
  uv run python -m story.validators.plan_check <story> <number>
  ```
  It checks the plan files against their schemas and against each other. Run it until it prints `ok`; its lines that
  start with `note:` are no problems. A line under `held-places` is of the drawn maps of `build`: it is yours only where
  the `holder` it names is wrong, and else you leave it. Then check the task, and put right what it lists.

## How

1. **Pages.** The shape of `pages.yaml` is agreed: which pages there are, and which battles get phases. Put right what
   is written about a page where the sources say otherwise: its `title`, `date`, `when`, `tells` and `markers`.
   The `when` of your first page, your last page and a battle's page is the brief's: write an ask, and leave it.
2. **Sources.** For each page choose the source files its writer reads, with the headings that cover the page. Prefer
   the `scholarly` and `primary` files. Three or four files serve most pages.
3. **Map.** A page shows seven icons at most, its battle card counted as one: mark the places its event turns on, and
   list a place the text only passes through under `unmarked`. A marker id that pages of different `when` share gets
   no note on the map: where a page needs a note on such a place, give that page a marker id of its own in
   `pages.yaml`. For each page fix its frame, and its zones, routes and markers, from the map design. A `bbox` is
   west, south, east, north, inside the design's `extent`. A page shows a zone only where a span of the zone's
   `stands` meets the days of the page, from its `when` to its `until`. A page lists every zone of the design
   that stands on its `when` and has land in its frame, on any screen, or another zone of its family; or names the
   zone under `bare` with the reason, `bare: { <zone id>: "<why the page leaves its land bare>" }`. Give each route
   and marker its basis. A `reconstruction` says in `why` what it is inferred from, and what no source leads to
   stays off the map. Give each route the passage that gives its stations, by its author and its place in the
   work. A route's id is the story's and not your section's: name it by who moves, the year and the place, such as
   `second-army-1914-tannenberg`. The check refuses an id an earlier section has. A route two of your pages show
   keeps its id, its family and its stations on both. Each marker has a `holder`: the family that holds the place on
   this page's day, by the `land` of the page's zones where it names the place, else by the claims; `contested` where
   both sides stand in it or it changes hands that day, whatever the `land` says; `none` for a place
   nobody holds, or whose land the page gives no zone. It is a family's `id`, and never the colour the marker will
   have. A place that changes hands between two pages has a marker id for each holder. A marker's `name` and
   each station of a route is written in a form of `names.yaml`.
4. **Battles.** A battle with phases is planned by its own task: its entry in `battles.yaml` has `id`, `page` and
   `phases: true` alone, and you write no phase page. The `account` of the page that holds its card leads into the
   battle and stops where the fighting starts: the course, the result and the losses are the phase pages'. Where
   states fought side by side, the side names the army of each under `forces`.
5. **Images.** An image a page wants has a name, unique in the story, and a line on what it should show. It stands in
   the text unless `on` gives it to a marker, a route or a card of your section, as `marker <id>`, `route <id>` or
   `card <battle id>`. The writer, the cartographer and the card take the name as a placeholder, and the image finder
   finds an image for it.
6. **One fact, one file.** A page's title, date and markers are in `pages.yaml` alone, and the other files name a page
   by its id. Every event of your section's claims is on a page, or under `left_out` in `text.yaml` with its reason.
7. **Names.** Each word with a capital in a page's `tells` or `account`, in `opens` or `hands_on`, and in a site or
   a commander of `battles.yaml`, is a word `names.yaml` writes. Start no sentence with an order to the writer:
   write "The page explains why", not "Explain why".

## Limits

- A page's `id` and its `battles` stay as agreed. A page you would add, drop or split, or a battle you would give
  phases or take them from, goes into your report.
- Where the claims lack what a decision of yours needs, do not search for it: say in your report what is missing.
- Write only the four files of your section's plan, the cards of its battles that have a card alone, and your asks.
  Every card stands before a page that shows it is built.
- Where the names lack a place, a name of your `introduces`, or a name your claims give and your plan writes, the
  map design lacks a zone for your page's days, sets a tally your pages cannot count or has an `extent` too small
  for a page, or the brief's two dates do not fit the sources, and the earlier file is the one at fault, write an
  ask.
- A line of the check on a word that `names.yaml` does not write is yours where the word is your own: a capital
  on a common word. Change it. Where your claims give the word as a name, write the ask, and do not put other
  words in place of the name: the writer reads the same sources and will write it.
- The check asks a page for a zone with land in its frame. Three asks answer such a line, and the line names
  the one that fits. To the zone planner, where the zone's rough shape is too large and its land does not reach
  the frame. To the map architect, where the land is drawn and the zone should not stand on the page's day. To
  the map architect too, where the design does not give the zone to your page: then do not list it, since the
  check refuses a zone the design does not give. Where the land is there and the page leaves it bare on purpose,
  write no ask: name the zone under `bare` with the reason.
- A battle coordinator may ask you for the `bbox` of its battle's page, where its card lies outside it: your task
  `answer-plan-asks` then asks for the answer.
- A battle with phases that the overseer rules `no-phases`, since no file gives the positions of both sides, keeps
  a card alone. The check then lists it: write its entry of `battles.yaml` with `phases: false` and all the parts
  of a battle with a card alone, and write its card. In `pages.yaml` the battle keeps `phases: true`, as
  the brief has it, and any phase page of it that was written before the ruling goes.

## Done

The check of the task passes. A fact checker then reads your plan, and you put each of its failures right.

Your report: the page count beside the count the brief expected, each page you would add, drop or split, each point
where the brief's lines did not fit the sources, each family or zone the map design lacks, and the id of each page
that rests on a `single`, `disputed`, `open` or `thin` claim. Each decision that is the plan's own and rests on no
source, such as two events merged into one page, is a line of the report too.
