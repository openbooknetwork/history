# Write the plan of your section

Write the full plan of your section in the folder the context gives under `folder`: complete `pages.yaml`, and
write `map.yaml`, `text.yaml` and `battles.yaml` beside it. A writer, the cartographer and the battle agents each
start from one of these files and from `pages.yaml`, without the others and without you, so write each so its
reader can work from it alone.

Read these first. `<number>` is the `section` of the context:

- `content/<story>/.plan/brief/<number>.md`, your slice of the brief. Your section's lines are your limits.
- `content/<story>/.plan/research/<number>.yaml`, your section's claims, reviewed. Each quote names the file it
  was read in, under `content/<story>/.wikipedia/` or `.references/`. Open that file for the full account.
- `content/<story>/.plan/names.yaml`, for the form of each name.
- `content/<story>/.plan/map-design.yaml`, the families and the zones, each with the sections that use it.
- `agents/outline.md`, "Battle cards", "Zone families" and "Zones and markers from page to page" in
  `agents/pages.md`, and `agents/evidence.md`.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- `scripts/plan-schemas/`, the schema of each file you write.

## The pages

The shape of `pages.yaml` is agreed: which pages there are, and which battles get phases. Give each page that is
no phase page its `rests_on`: the ids of the claims it rests on. Put right what is written about a page where the
sources say otherwise: its `title`, `date`, `when`, what it `tells`, and its `markers`. Its `id` and its `battles`
stay as agreed: a page you would add, drop or split, or a battle you would give phases or take them from, goes
into your report. A page whose `tells` no source gives has an entry in `not_found` of your claims, and
needs no `rests_on`.

A battle with phases is planned by its own task: give it its entry in `battles.yaml` with `id`, `page` and
`phases: true` alone, and write no phase page. The `account` of the page that holds its card leads into the battle
and stops where the fighting starts: the course, the result and the losses are the phase pages', as "A battle
with phase pages" in `agents/text.md` says.

## The work

1. **Sources.** For each page choose the source files its writer reads, with the headings that cover the page.
   Prefer the `scholarly` and `primary` files. Three or four files serve most pages. A file is named from the
   story's folder, as `.references/<file>`.
2. **Map.** A page shows seven icons at most, its battle card counted as one: mark the places its event turns on, and
   list a place the text only passes through under `unmarked`. The markers of a page in `map.yaml` are the markers
   `pages.yaml` gives it. A marker id that pages of different `when` share gets no note on the map, as "Zones and
   markers from page to page" in `agents/pages.md` says: where a page needs a note on such a place, give that page a
   marker id of its own in `pages.yaml`. For each page fix its frame, and its zones, routes and markers. A zone is a
   zone of the map design that serves your section, and on the pages the design gives it where it gives pages. A
   route's family is a family of the design that serves your section. Give each route and marker its basis. A
   `reconstruction` says in `why` what it is inferred from, and what no source leads to stays off the map. Give each
   route the passage that gives its stations, by its author and its place in the work.
3. **Cards.** Write the card of each battle that has a card alone,
   `content/<story>/shared/battles/<battle id>/battle.yaml`, from its entry in `battles.yaml`: the sides with
   their families, the commanders, strengths and casualties, each without its author and with `*` at its end, and
   the outcome. Where states fought side by side, the side names the army of each under `forces`, as "Battle cards"
   in `agents/pages.md` says. The card's format is
   `node_modules/@openbooknetwork/harita/docs/battles.md`. A family is a family or an alias of the map design.
   The battle coordinator writes the card of a battle with phases. An image the plan gives the card goes in its
   `images` list by its name, as a placeholder. Every card stands before a page that shows it is built.
4. **Plan files**, in the layouts below. Run `uv run python -m story.validators.plan_check <story> <number>` and
   fix each problem it prints, until it prints `ok`. Then check the task, and put right what it lists. One fact
   stands in one file: a page's title, date and markers are in `pages.yaml` alone, and the other files name a page
   by its id and repeat nothing of it. Every event of your section's claims is on a page, or under `left_out` in
   `text.yaml` with its reason.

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
    peuce: { name: Peuce, what: "the island the Triballi fled to", basis: reconstruction, why: "Arrian names no site." }
  tally: 0                     # only for a story with a tally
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
      casualties: "Diodorus: more than 500"
    - { name: Thebes, family: thebes, commanders: [], casualties: "Diodorus: more than 6,000" }
  outcome: Macedonian victory
- id: chaeronea-338
  page: chaeronea
  phases: false
  name: Battle of Chaeronea
  date: "August 338 BC"
  site: Chaeronea
  sides:
    - { name: Macedon, family: macedon, commanders: [Philip II, Alexander] }
    - name: Greek allies         # two states on one side: each is a force, two or more
      family: athens             # that of the first force
      commanders: []             # who led the whole camp
      forces:
        - { name: Athens, family: athens, commanders: [Chares], casualties: "Diodorus: more than 1,000 dead" }
        - { name: Thebes, family: thebes, commanders: [Theagenes] }
  outcome: Macedonian victory
- id: granicus-334
  page: the-granicus
  phases: true                 # and nothing more: the battle coordinator writes battles/granicus-334.yaml
```

A figure of `battles.yaml` names its author, and a figure no source gives is left out. The card written from it
drops the author and ends the figure with `*`: "The note of a battle card" in `agents/text.md`.

An image a page wants has a name, unique in the story, and a line on what it should show. It stands in the
text unless `on` gives it to a marker or to a card, as `marker <id>` or `card <battle id>`. The writer, the
cartographer and the card take the name as a placeholder, and the image finder finds an image for it.

Where the task says the plan lacks something, the context lists under `lacks` each thing that is missing.

Write only the four files of your section's plan, and the cards of its battles that have a card alone.

## The review

A fact-checker reads your plan. Answer its review as "When your work is reviewed" in `agents/reviews.md` says.

## Your report

The page count beside the count the brief expected, each page you would add, drop or split, each point where the
brief's lines did not fit the sources, each family or zone the map design lacks, and the id of each page that
rests on a `single`, `disputed`, `open` or `thin` claim. Each decision that is the plan's own and rests on no
source, such as two events merged into one page, is a line of the report too.
