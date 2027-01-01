# Research your section

## Goal

The claims your section's pages rest on stand in the file the context gives under `file`: each one thing the sources
say, with the words of a source that carry it, its file and its standing. Every page that is no phase page has a
claim, or an entry of `not_found`.

## Reads

`<number>` is the `section` of the context.

- The file the context gives under `pages`, your section's pages. Each page's `tells` is what you have to find in the
  sources.
- `content/<story>/.plan/sources.md`, the source map. Under your section's heading it gives the files to read and the
  chapters or headings in them. The files are in `content/<story>/.wikipedia/` and `.references/`.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- Which sources count, when two are independent, the standing of a claim, and the claims a story turns on:
  `awk '/^## /{p=!/basis of a drawing/} p' agents/evidence.md`
- How a text goes into YAML, and how you answer `lacks` and `failures`: `agents/making.md`. No line of your claims
  needs an ask: each is yours to put right.

## Writes

```yaml
claims:
  - id: "040.3"                  # your section's number, a point, and a number from 1. It is kept for good
    type: Figure                 # Event, Person, Figure, Battle or Border
    says: "The French force that marched on Jargeau numbered about 1,200 lances."
    standing: single             # agreed, single, disputed or open
    pages: [jargeau]             # the ids of the pages that rest on it. A phase page is not named
    quotes:                      # one for each source. agreed and disputed have quotes of two files or more
      - file: archive.org-download-chroniquesdeperc00cagn-djvu.txt.txt   # the name alone, no folder
        kind: primary            # wikipedia, scholarly, primary or institution
        quote: "we found ourselves to number about 1,200 lances"
    # thin: "searched Monstrelet, Cagny and DeVries"   only as "A thin claim" under "How" says
not_found:                       # a page whose `tells` no source you read gives, with what you searched
  - page: the-voices
    says: "No source read gives the year of the first voice. Searched the trial record and three lives."
```

- `Event`: what happened, with its date and place. `Person`: a ruler or a commander, with their side and office.
  `Figure`: a strength, a casualty figure or a death toll, with its author. `Border`: who held which land in which
  year.
- `Battle`: the sides and the outcome of a battle. For a battle the page list gives phases, also where each side
  stood and what it did, phase by phase, from the file that gives the positions and movements of both sides: its
  battle plan cites these claims.
- `quote` is the source's own words as the file has them, four words or more. Leave out a stretch in the middle with
  `…`. Case, spacing and wiki markup do not count, but words inside a footnote or a template of a wiki file are not
  found: quote the text of the article.
- A quote's `file` has a row under "Works" in `content/<story>/.plan/sources.md`, and its `kind` is the kind of that
  row. An `.infobox.txt` goes by the row of its article.

## Tools

- ```
  uv run python -m story.tools.find_in_sources <story> --in <part>,... --out <a file of your own> <term> "<words>"
  ```
  `<part>` is a part of a file's name, and `<part>:<first>-<last>` a range of lines. It prints each hit of every
  term with the lines around it, five a file unless `--hits <n>`, and the lines of each range. A book is long:
  search it for a name or a date, and read around what you find. Give all the names, places and figures of a page
  in one call.
- ```
  ./node_modules/.bin/harita sources <story>
  ```
  It fetches each address of the story's two lists that has no file yet. Add a source the source map lacks to
  `content/<story>/references.urls` first. Then give the fetched file its row under "Works" in `sources.md`, as the
  rows there are written: the file's name, its author and work, its kind alone, and what it covers.

## How

- Give each claim its standing. For each claim the story turns on, and each strength and casualty figure, look for a
  second source that is independent of the first. A date, a place or a figure is `agreed` only with that second
  account. Where two sources differ, keep both and make the claim `disputed`.
- For each battle of your section, search its files for the losses of each formation that fought there, on both sides:
  each division, and each brigade or regiment that fought apart from one. Search the notes at the end of a book too.
  The plan names each formation whose losses no claim gives.
- **A thin claim.** Where a claim the story turns on has `wikipedia` quotes alone, search the other files, then the
  works its article cites, once. Where a better source gives it, quote that. Where none does, add `thin` to the claim
  with what you searched, and go on: the user rules on it, and no review asks for its source again. A claim of the
  type `Figure` with `wikipedia` quotes alone always bears `thin`. Any other claim may rest on Wikipedia without the
  mark.
- Your section has the least number of `scholarly` sources the other sections have.
- For each author used with two works, check whether the later work withdraws what the earlier says.
- Nothing goes under `not_found` before a search of the files already read.

## Limits

Write only your claims file, `content/<story>/references.urls`, and the row of a source you fetched in `sources.md`.

## Done

The check of the task passes. A research reviewer then reads your claims: each failure names a `claim` or a `page`,
and you correct the claim or add the claim or the second quote it asks for.

A fact checker also holds the map design against the claims, in the task `check-design`. Its failures in your
file name a `claim`, or a `place` where no claim exists: claims show a side holding the place, and none gives the
day it came to hold it. Search the sources for that day and write the claim, with its quote. Where a source says
that the day is not known, the claim has the standing `open`. Where no source read gives the day and none says it
is not known, write no claim: there is nothing true to write. Answer the failure with a `reply` that names what you
searched, and set `actioned: true`, as point 5 of `agents/making.md` says. Your task then waits for the overseer,
who rules on the failure.

Your report: the count of your claims by standing, each claim marked `thin`, each entry of `not_found`,
and each failure you answered.
