# Check the map design against the claims

## Goal

Each zone of the map design says what the claims say of who holds the land, and from which day. This is settled
before a shape is drawn from the design and before a section is planned with it. You are one agent for the whole
story, `fact-checker`: the stages of one side run on from section to section, so they are read together.

## Reads

`<story>` is the `story` of the context.

- The two files the first tool below writes. Read them first: they hold the design and the claims side by side.
- The file the context gives under `design`, the map design itself.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- The standing of a claim and the basis of a drawing, and how a review is written:

  ```
  awk '/^## /{p=/standing of a claim|basis of a drawing/} p' agents/evidence.md
  cat agents/reviews.md
  ```

## Writes

A round, with a file for each entry the context gives under `files`. The entry `design` is the map design, the
work of the map architect. Each other entry has the number of a section and is that section's claims file, the work
of that section's researcher. Write every file, also one that passes: it has `failures: []`.

In the file of the design, each failure and each fix names its `zone`, and the `claim` where one claim shows the
fault. In the file of a section's claims, each failure names its `claim`, or the `place` where no claim exists.

```yaml
failures:
  - zone: allies-occupied-1915-05
    claim: "030.89"
    says: "030.89 has British monitors anchored at Mafia Island on 3 June 1915; the land gives it as German."
fixed:
  - zone: allies-occupied-1916-08
    did: "Added Shinyanga to the land: 050.50 has Crewe's column reach it on 30 August 1916."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "b81f30aa"         # only in the file of the design, and only where you changed the design in this round
```

## Tools

- ```
  uv run python -m story.tools.design_claims <story> --out .cache/fact-checker/<story>
  ```
  It writes two files and prints their paths. `zones.md` has each zone, family by family in the order of the day it
  stands from, with its `land`, `stands` and `basis` and each claim it names: what the claim `says`, and the text
  of the source round each quote. A claim that a second zone names is printed once: the second place says
  "Printed above" and names the zone. `claims.md` has what every claim of the story `says`, section by section. Run it
  again after a fix of yours, and at the start of each later round.
- ```
  uv run python -m story.tools.find_in_sources <story> --out <a file of your own> "<words>" "<file>:<first>-<last>"
  ```
  It searches every source file for each term, and prints the lines of each range. Give all your terms and ranges
  in one call. Use it only to settle a failure you mean to write: you read no source in full.
- ```
  uv run python -m story.fingerprint <story> map-design
  ```
  It prints the fingerprint of the design as it now stands. Run it after a fix of yours, for `after`.

## How

Two words: a **side** is a family of the design, such as the Allies or Germany. A **stage** is one zone of a side:
the land the side holds from one day to the next. The stages of a side follow each other in time.

**First, a list of places.** Write it to a file of your own in `.cache/fact-checker/`. Read `claims.md`, and take
a line from each claim that gives a place as taken, surrendered, occupied, left, lost, retaken, reached or
entered, or as held or used by a side. A line has the place, the day, the side and the claim's id. The claim's
quote must carry the line. Do not read every quote: `zones.md` prints the quotes of the claims the zones name.
Read a quote in the claims file, `content/<story>/.plan/research/<number>.yaml`, only for a line you mean to write
a failure on.

**Then each zone that has its own `land`**, family by family, in the order of `stands.from`:

1. **The claims it names carry it.** For each id under `claims`, read `says` and the quote. Together they give who
   holds each place the `land` names, in the zone's days. A day or a place that `basis` states as fact stands in
   the quote of a named claim. The judge is the quote, never the architect's `basis`.
2. **What no quote carries is said to be inferred.** The zone has `reconstruction: true` and `basis` says from what.
3. **The start.** `stands.from` of a stage is not before the day the claims give for the change that sets it apart
   from the stage before. Where it is later, `basis` gives the reason. Where the claims differ on the day, `from`
   lies in the days they give and `basis` says they differ.
4. **Nothing left out.** For each line of the list, the stage of that side that covers the day has the place in its
   `land`: by name, or inside a region the `land` names whole. No zone of another family has it on that day. A
   stage may take a place later than its day only where `basis` says so, with the reason.
5. **Carried on.** A place a stage gives a side stays that side's in each later stage, until a claim gives it lost.
6. **A zone with `same_as`.** Its own `stands` and `claims` are held to points 1 and 3; its land is the other's.

Two faults are the claims', each a failure in the file of that section's claims:

7. Two claims give one place to two sides on one day, and neither is marked `disputed`.
8. Claims show a side holding a place and no claim gives when it came to hold it, where a stage's start turns on
   that day. Write in `says` what the researcher is to do: search the sources for the day, and write a claim that
   gives it, with its quote. Where a source says that the day is not known, the claim has the standing `open`.

**One owner for each finding.** A finding that rests on a fault of the claims fails that claims file alone in this
round, and not the design too. The map architect is asked once the claims are put right: the task then asks you
for a new round, and what is still wrong in the zone is a failure of the design in that round.

**Where the claims do not give the day.** Once a claim of the standing `open` says the day is not known, the zone's
stage is a reconstruction: it has `reconstruction: true`, and its `basis` says from which claims its start is
inferred. A stage that states such a day as fact is a failure of the design.

**A later round.** The context gives your last round under `review`. For a claims file it gives what changed under
`changed`. For the design, `changed` does not say which zones differ: run the first tool again and read every
zone again. Read your last failures against their fixes, as point 9 of `agents/reviews.md` says. Where the map
architect has written in a zone's `basis` what a claim gives and what is inferred, and marked the zone a
reconstruction, drop the failure if the reason holds.

## Limits

- **Your own fix is one thing only:** you add to a zone's `land` a place that the quote of a claim the zone already
  names gives to that side, with place and day, and you name the claim's id in `did`. Every other fault of the
  design is a failure for the map architect: a claim to add under `claims`, a day of `stands`, a `basis`, a place to
  take out, a new stage. After a fix, do the steps of "Your own change in the plan and the pre-plan" in
  `agents/reviews.md`, with the third tool above.
- You change no claims file, and nothing of the design but a zone's `land`.
- **Not checked here:** the shapes and edges of the zones, the `extent`, `land` and `countries` at the top of the
  design, colours, patterns and `priority`, which sections and pages get a zone, the wording of `years`, the
  `tally`, and the form of a name. Other checks hold these.
- **What this check finds, and what it does not.** It finds a place that a claim gives as taken, lost, held,
  reached or entered, and that the stage of its day leaves out or gives to another side. It does not find a day or
  a place that no claim gives: you read the claims, and not the sources. Such a fault is found later, in the check
  of a section's plan.
- **A stop for a ruling.** Where no source read gives the day, and no source says that it is not known, no standing
  of a claim fits, and the researcher has nothing true to write. It then leaves the claims as they are and says
  what it searched, and the overseer rules on your failure, as `agents/declined.md` says.

## Done

The check of the task passes.

Your report: the count of zones you checked and of the lines of your list, each failure and each fix you wrote, and
each place of your list that no stage covers because no claim gives its day.
