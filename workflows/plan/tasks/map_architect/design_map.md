# Design the map of the story

Decide what the story's maps show, in the file the context of the task gives under `file`: the box, the families
of colour, and the zones each section draws. Coordinators, the cartographer and the battle agents take a family
and a zone from it.

Read these first:

- Every claims file in the folder the context gives under `claims`, one for each section. The claims of the type
  `Border` say who held which land in which year.
- The file the context gives under `names`, for the name of each state.
- `content/<story>/.plan/brief.md`, for the sections and their years, and each section's `pages.yaml` in
  `content/<story>/.plan/<number>-<section id>/`, for the places its pages mark.
- "Zone families" and "Zones and markers from page to page" in `agents/pages.md`.
- `agents/evidence.md`, for the basis of a drawing.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- The folder names of `content/shared/zones/`, the zones other stories already drew, and the `story.yaml` of a
  story that shows the same states, so a state keeps its colour across stories.

You write the design file and no other. A claim you find wrong is the researcher's: say so in your report.

## What to decide

- **The box.** `extent` holds every place of the story. `land` is the countries the zones are clipped to, and
  `countries` the ones drawn with their borders.
- **Families.** Each state, army and people of the story gets a family: its id, its colours, its priority and
  its pattern. On a page, a zone loses the land of every zone whose family has a lower priority number, so the
  family that lies on top has the lowest number. Two families that never share land may have the same number. A
  state another story shows takes the colour it has there. A family that only a route or a battle card uses has
  no zone.
- **Zones.** The zones the story needs, section by section: each zone's id, family, the land and the years. Name
  the shared zone of `content/shared/zones/` that covers the same land in the same years, where one exists.
- **The basis.** Each zone names the claims it rests on and says in a line how the sources give its edge. Where
  no source gives a line and the zone is inferred, it is a reconstruction, and its basis says from what.
- **A tally.** Where the story counts something page by page, such as the dead, what it counts and the source of
  its figures.

Run `./node_modules/.bin/harita patterns`, and change a family it lists as looking like another.

## The file

```yaml
extent: [-5.5, 42, 8.5, 51.5]        # west, south, east, north
land: ["France", "Belgium"]
countries: ["France", "Belgium", "Spain"]
max_zoom: 16
families:
  - id: english
    state: "The kingdom of England and the lands held in France for Henry V and Henry VI."
    priority: 0
    color: "#3d7a2a"
    color_dark: "#7cc160"
    pattern: hatch
    aliases: ["england"]
    sections: ["010", "020", "030"]
zones:
  - id: english-normandy-1420
    family: english
    land: "Normandy, with the towns the English held by 1420."
    years: "1420 to 1449"
    basis: "By provinces and towns, with no line: the conquest of 1417 to 1419."
    claims: ["010.31", "010.33"]
    reconstruction: "true"
    sections: ["010", "020"]
    pages: { "020": ["the-voices"] }
  - id: english-normandy-1429
    same_as: english-normandy-1420
    family: english
    years: "1429"
    sections: ["030"]
notes: "How the zones fit, and the reasons for the box."
read:
  "010": <the value of `read` in the context, for each section>
```

- Put every sentence and every colour in double quotes: `"#3d7a2a"`. An id needs none.
- An id is in lower case with hyphens, and no two families and no two zones have the same.
- A family has its `id`, the `state` it stands for in a sentence, its `priority`, a `color` for a light page
  and a `color_dark` for a dark one, and its `sections`.
- `sections` of a family are the sections whose maps use it, and every section of the brief has a family.
  `sections` of a zone are sections of its family.
- `pattern` is `hatch`, `cross` or `dots`, and is left out for a plain fill. `opacity` is from 0.1 to 1, how
  solid the fill is. `max_zoom` is from 11 to 16, how far a reader may zoom in. `smoothing` is a whole number, how
  many times an edge is smoothed. These, `aliases` and `tally` are left out where the story needs none.
- An alias is another name a battle card may give a family. It belongs to one family and is no family's id.
- A zone has `claims`, the ids of the claims it rests on. A zone that rests on none writes `claims: []` and
  `reconstruction: "true"`.
- `shared` names a folder of `content/shared/zones/`.
- `pages` is for a zone a section draws on some of its pages only: the section's number, and the ids of those
  pages.
- `same_as` is for a zone that is the same land as another under a new id, such as a state in a later year. It
  names a zone of the same family that has its own `land`, and takes the place of `land` and `basis`. The zone
  may give `years` and `claims` of its own.
- `tally` has a `label` and a `note`.

## The record

`read` says which claims the design was made from. Write there the mapping the context gives under `read`, with
every section it holds.

Where the task asks again because claims changed, its message names the sections. Read their claims files again,
change the design where it needs it, and write the new values of those sections.

Where the task says the design lacks something, the context lists under `lacks` each thing that is missing.

## Your report

The families, each shared zone the story takes, each zone that is a reconstruction, and each state you drew into
another's zone with the reason.
