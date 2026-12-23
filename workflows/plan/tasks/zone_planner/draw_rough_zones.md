# Draw the rough zones of your story

## Goal

Each zone of the map design that has no drawing yet has a rough shape in the file the context gives under `file`:
right about which pages show its land, and no more. The plan's check asks each page for the zones that stand on
its day and have land in its frame. The map keeper draws the exact zones later, anew, and reads your lines as notes.

## Reads

- `content/<story>/.plan/map-design.yaml`: the `extent`, and each zone's `land`, `stands`, `basis` and `claims`.
- The claims the zones name, and the claims of type `Border`, in `content/<story>/.plan/research/<number>.yaml`. A
  claim's text is under `says`, its quotes under `quotes[].quote` and `quotes[].file`. Print them all in one call.
  Then `content/<story>/.plan/rules.md` and `agents/making.md`, and no other file but a source one line turns on.

## Writes

```yaml
lines:
  serbia-bulgaria:                     # each border once, under a name of your own
    basis: "The border of 1913: west of Tsaribrod and Bosilegrad, round the Strumica strip to Belasica."
    sure: fair                         # sure, fair or guess
    points: [[22.67, 44.21], [22.55, 44.07], [22.93, 41.34]]   # [lng, lat], numbers without quotes
zones:
  serbia-1914:
    design: "5c1f0a9e"                 # as the line of the check gives it for the zone
    parts:                             # one list for each piece of land: the lines that lie round it
      - [sava-drina, danube-east, serbia-bulgaria, serbia-greece, serbia-albania, serbia-montenegro]
```

A line ends on the very point, in the same numbers, where the next line round the part begins or ends; the order
of a part's lines and the direction of a line are free. An island is a part of one line that ends where it began.
A zone the design lays inside or on top of another names it, `over: [<zone id>]`; one with `same_as` or `shared`
gets no entry. Check the task after you write: each line of the check names its one step.

## How

1. **The borders of the story's years** are not today's: list first where they differ, for your report. The sources
   name rivers, towns and treaties and seldom a course: they say which line to draw, your geography where it runs.
2. **Borders first, then zones.** Write each border once, from one point where three lands meet to the next, and
   make every zone from those lines: two neighbours then cannot overlap. **Split a border** where a front, an
   occupation's edge or a coast meets it: a line is used whole or not at all. A stage of a zone takes the same
   lines and the line of the cut: never draw a stage again.
3. **The map's edge and the sea are lines too.** A zone that runs off the map is closed along the edge of the
   `extent`. A coast may run a little offshore, with near islands inside one outline. Land of no zone may be
   overlapped a little, land of another zone never.
4. **Honest, not safe.** Put each border where you believe it runs. Do not push a shape outward: a shape that is
   too large hides a page's true fault and gives false lines on pages its land does not reach.
5. **Points.** 16 or more for the largest part of every zone, a small one above all: a foothold of 7 points was
   the worst shape of the trial. About 32 where the story has many small states. Past 100 a shape is not rough.
   **Fast**: under ten tool calls. Fetch nothing; a line no claim gives, you draw, with `sure: guess`.
6. **Asked again**, the check names each zone that is new or whose `land`, `stands`, `basis` or `claims` changed.
   Draw those alone, and write the `design` the line gives. Take out the entry of a zone the design no longer has.

## Limits

Write the file and no other. A fault of the map design is the map architect's: it goes into your report.

## Done

The check of the task passes. Your report: the list of step 1, each line that is a guess, and each `over`.
