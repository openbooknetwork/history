# Design the map of the story

## Goal

The file the context gives under `file` says what the story's maps show: the box, the families of colour, and the
zones each section draws, each zone with its basis. Coordinators, the cartographer and the battle agents take a
family and a zone from it.

## Reads

- Every claims file in the folder the context gives under `claims`, one for each section. The claims of the type
  `Border` say who held which land in which year.
- The file the context gives under `names`, for the name of each state.
- `content/<story>/.plan/brief.md`, for the sections and their years, and each section's `pages.yaml` in
  `content/<story>/.plan/<number>-<section id>/`, for the places its pages mark.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- The `story.yaml` of a story that shows the same states, so a state keeps its colour across stories.
- What a family is, how zones run from page to page, and the basis of a drawing:

  ```
  awk '/^## /{p=/Zone families|Zones and markers from page to page/} p' agents/pages.md
  awk '/^## /{p=/basis of a drawing/} p' agents/evidence.md
  ```

## Writes

```yaml
extent: [-5.5, 42, 8.5, 51.5]          # west, south, east, north: it holds every place of the story
land: ["France", "Belgium"]            # the countries the zones are clipped to
countries: ["France", "Belgium", "Spain"]   # the countries drawn with their borders: every name of `land` too
max_zoom: 16                           # 11 to 16, how far a reader may zoom in
families:
  - id: english                        # ids in lower case with hyphens, no two alike
    state: "The kingdom of England and the lands held in France for Henry V and Henry VI."
    priority: 0                        # a zone loses the land of every zone of a lower number on its page
    color: "#3d7a2a"                   # for a light page, in quotes
    color_dark: "#7cc160"              # for a dark page
    pattern: hatch                     # hatch, cross or dots, left out for a plain fill
    aliases: ["england"]               # other names a battle card may give the family, no family's id
    sections: ["010", "020", "030"]    # the sections whose maps use it: every section has a family
zones:
  - id: english-normandy-1420
    family: english
    land: "Normandy, with the towns the English held by 1420."
    years: "1420 to 1449"             # as a reader sees it
    stands:                            # when the zone stands, for the checks: one span or more
      - from: "1420"                   # in the form of a page's `when`, in quotes
        to: "1449"                     # the last day it stands; left out where it stands to the story's end
    basis: "By provinces and towns, with no line: the conquest of 1417 to 1419."
    claims: ["010.31", "010.33"]       # the claims it rests on, or [] for a reconstruction
    reconstruction: true               # no quotes. Where no source gives the line and the zone is inferred
    shared: normandy-1420              # a folder of content/shared/zones/ with the same land and years
    sections: ["010", "020"]           # sections of its family
    pages: { "020": ["the-voices"] }   # where a section draws it on some of its pages only
  - id: english-normandy-1429
    same_as: english-normandy-1420     # the same land under a new id, in place of land and basis
    family: english
    years: "1429"
    stands: [{ from: "1429", to: "1429" }]
    sections: ["030"]
tally: { label: "Dead", note: "The dead of each battle, by author." }   # where the story counts page by page
notes: "How the zones fit, and the reasons for the box."
read:
  "010": "<the value of `read` in the context, for each section>"
```

`opacity` (0.1 to 1), `smoothing` (a whole number of passes), `aliases`, `pattern`, `holds_land`, `shared`, `pages`
and `tally` are left out where the story needs none. `read` says which claims the design was made from: write the
mapping the context gives, with every section it holds.

- A zone with `years` has `stands`. In a span `to` is not before `from`, and no two spans of a zone overlap. A page
  may show a zone only where a span meets the days of the page, from its `when` to its `until`.
- Where the design sets a `tally`, every page of every section's `map.yaml` has its `tally`. Of several figures a page
  has each one from the page it starts on.

## Tools

- ```
  uv run python -m story.tools.countries <west,south,east,north>
  ```
  It lists the countries of today that have ground in a box, by the names `land` and `countries` take, each with
  its ground there in km2, and after them those with ground only in the margin the map engine keeps round the
  box. Its last line is the first list, to copy. The names are the map engine's own: the tool asks it.
- ```
  ls content/shared/zones/
  ```
  It lists the zones other stories already drew, by folder.

## How

- **Countries.** `land` and `countries` take the names of today's countries as Natural Earth writes them, and you
  write neither from memory: run the tool of "Tools" on your `extent` first, and again when you change the extent.
  Natural Earth draws some ground under names nobody would think of: Cyprus is five countries there, two of them
  British bases. `land` takes each name the tool prints that a zone of yours has ground in: a zone is cut to
  `land`, so a piece left out is a gap in the zone. `countries` takes every name of `land`, and each other country
  the map is to draw with its borders, from the tool's two lists. The check refuses a name Natural Earth does not
  have, and the build stops on a country that lies beyond the tool's second list.
- **Families.** Each state, army and people of the story gets a family. The family that lies on top has the lowest
  priority number. Two families that never share land may have the same number. A state another story shows takes
  the colour it has there. Two families whose zones can stand on one page differ clearly in colour, or one takes a
  `pattern`: the check measures the colours of the families whose zones stand in one section. A family that only a
  route or a battle card uses has no zone.
- **A name over land another holds**, such as MiG Alley over North Korea: its family has `holds_land: false`, no quotes.
  A check in `build` then reads the land below the zone. A family that holds any land never has the mark.
- **Zones.** The zones the story needs, section by section. Name the shared zone that covers the same land in the
  same years, where one exists.
- **The basis.** Each zone says in a line how the sources give its edge. Where no source gives a line and the zone is
  inferred, it is a reconstruction, and its basis says from what.
- **A tally.** Where the story counts something page by page, such as the dead, what it counts and the source of its
  figures. Where it counts several things, four at most, the tally lists them in the order the map shows them:

  ```yaml
  tally:
    figures:
      - { id: population, label: "Population", note: "What it counts, and whose count it is." }
      - id: income
        label: "Income per person"
        note: "At the prices of one year, and whose count it is."
        currency: USD                    # for money alone
        digits: 3                        # how many significant digits show, 2 where it is left out
        from: the-first-page             # the id of the page it starts on; left out where every page does
  ```

  Every page after the `from` of a figure has it, so start a figure where its source starts.
- Where the task asks again because claims changed, its message names the sections. Read their claims again, change
  the design where it needs it, and write the new values of those sections under `read`.

## The review

The fact checker holds each zone against the claims, in the task `check-design`: who holds each place the `land`
names, and from which day. No shape is drawn from the design and no section is planned with it until that review
has passed. So that it passes:

- Each place and each day that a zone's `basis` states as fact stands in the quote of a claim the zone names under
  `claims`. Read the quote in the claims file, not `says` alone.
- A stage of a side has in its `land` every place that the claims give that side by the stage's days, and keeps it
  in each later stage until a claim gives it lost.
- `stands.from` of a stage is not before the day the claims give for the change that begins it.

Where the review failed, the context gives the failures under `failures`, each with its `zone`. A failure is
answered only by a change of the zone's `land`, `stands`, `years`, `basis`, `claims`, `same_as` or
`reconstruction`: the review reads these and nothing else, so a change of a zone's `sections` or `pages` alone
answers nothing, and you are asked again. Put each right in the design file, as points 3 to 6 of
`agents/making.md` say. The fact checker may have added a place to a zone's `land` itself, and lists it under
`fixed`: keep it.

Where you read a claim in another way than the failure does, do not set `actioned`: that stops your task for a
ruling of the overseer. Write in the zone's `basis` what the claim gives and what you infer from it, and mark the zone
`reconstruction: true`. That changes the design, so the fact checker reads your reason in its next round.

Where a claim of the standing `open` says that a day is not known, the stage that starts on that day is a
reconstruction: `reconstruction: true`, and its `basis` says from which claims its start is inferred.

## Limits

Write the design file and no other. A claim you find wrong is the researcher's: it goes into your report.

## Done

The check of the task passes. Where it does not, the context lists under `lacks` each thing that is missing, as
point 1 of `agents/making.md` says. Winslow then writes the map fields of `content/<story>/story.yaml` from the
design.

Your report: the families, each shared zone the story takes, each zone that is a reconstruction, and each state you
drew into another's zone with the reason.
