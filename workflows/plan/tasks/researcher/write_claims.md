# Research your section

Write the claims your section's pages rest on, in the file the context of the task gives under `file`. A claim is
one thing the sources say, with the words of a source that carry it. `<number>` is the `section` of the context.

Read these first:

- `agents/evidence.md` in full: which sources count, when two are independent, and the standing of a claim.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- The file the context gives under `pages`, your section's pages. Each page's `tells` is what you have to find in
  the sources.
- `content/<story>/.plan/sources.md`, the source map. Under your section's heading it gives the files to read and
  the chapters or headings in them. The files are in `content/<story>/.wikipedia/` and `.references/`.

A book is long: search it for a name or a date, and read around what you find. One command does the searching:
`uv run python -m story.tools.find_in_sources <story> --in <part of a file's name>,... <term> <term> ...` prints
each hit of every term with the lines around it. A range, `<part of a file's name>:<first line>-<last line>`,
prints those lines. Give all the names, places and figures of a page in one call, and not a term a turn. Give it
`--out <a file of your own>`, and `--hits <n>` where five hits of a file are too few.

## The claims

For each page of your section that is no phase page, write the claims the page needs:

- `Event`: what happened, with its date and place.
- `Person`: a ruler or a commander, with their side and office.
- `Figure`: a strength, a casualty figure or a death toll, with its author.
- `Battle`: the sides and the outcome of a battle. For a battle the page list gives phases, also where each
  side stood and what it did, phase by phase, from the file that gives the positions and movements of both
  sides: its battle plan cites these claims.
- `Border`: who held which land in which year.

```yaml
claims:
  - id: "040.3"                  # your section's number, a point, and a number from 1
    type: Figure
    says: "The French force that marched on Jargeau numbered about 1,200 lances."
    standing: single             # agreed, single, disputed or open
    pages: [jargeau]             # the ids of the pages that rest on it. A phase page is not named
    quotes:
      - file: archive.org-download-chroniquesdeperc00cagn-djvu.txt.txt
        kind: primary            # the kind of the source: wikipedia, scholarly, primary or institution
        quote: "we found ourselves to number about 1,200 lances"
```

- Put what a claim `says` and each `quote` in double quotes, with a `\"` for a double quote inside. A colon or
  a quote mark in the words then does no harm to the file.
- A claim keeps its id for good, as "The standing of a claim" in `agents/evidence.md` says.
- `file` is the name of a file in `.wikipedia/` or `.references/`, the name alone and no folder.
- `quote` is the source's own words, copied from the file as they stand there, at least four of them. Leave
  out a stretch in the middle with `…`. The check finds the quote in the file by its words: case, spacing and
  wiki markup do not count. Words inside a footnote or a template of a wiki file are not found: quote the text
  of the article.
- One quote for each source. A claim that is `agreed` or `disputed` has quotes of two files or more.

## A page the sources do not give

Every page has a claim. Where no source you read gives what a page tells, say so in the same file, with what you
searched:

```yaml
not_found:
  - page: the-voices
    says: "No source read gives the year of the first voice. Searched the trial record and three lives."
```

## The standing

Give each claim its standing, `agreed`, `single`, `disputed` or `open`, as "The standing of a claim" in
`agents/evidence.md` says. For each claim the story turns on, and each strength and casualty figure, look for a
second source that is independent of the first. Where two sources differ, keep both and make the claim
`disputed`.

## Rules for every claim

- A date, a place or a figure is `agreed` only with a second account, independent of the first.
- Your section has the least number of `scholarly` sources the other sections have.
- For each author used with two works, check whether the later work withdraws what the earlier says.
- Nothing goes under `not_found` before a search of the files already read.
- A source the source map lacks is added to `content/<story>/references.urls` and fetched with
  `./node_modules/.bin/harita sources <story>`.

The research reviewer holds these rules on your claims.

## The review

A reviewer reads your claims and writes a review file. Answer it as `agents/making.md` says. Each failure has what it
`says` and the `claim` or the `page` it is about. Put each right in your claims file: correct the claim, or add the
claim or the second quote it asks for. Where you hold that a claim is right as it stands, or your search found nothing
more, leave the claim unchanged and reply:

```yaml
failures:
  - claim: "040.3"
    says: "The figure rests on one chronicle."
    reply: "Cagny was with the army: the figure is his own, and no later estimate."
actioned: true
```

Put a `reply` in double quotes, with a `\"` for a double quote inside. A colon in the words then does no harm.
`actioned: true` says: my work stands as it is for these failures.

Write only your claims file and `content/<story>/references.urls`.

## Your report

The count of your claims by standing, each entry of `not_found`, and each failure you answered.
