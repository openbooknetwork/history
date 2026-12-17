# Check the facts of your section

## Goal

Every fact in the texts of your section stands in a source file, told no surer than the source tells it and in the
book's own words. The texts are those of each page that is no phase page, the notes of its markers, and the card of
each battle that has a card alone.

## Reads

The context gives the folder of the pages under `pages` and the folder of the section's plan under `plan`.

- The pages in folder order, each in a folder `<nnn>-<page id>/`, such as `030-the-ancre/`: `page.yaml`, `text/en.md`,
  and the notes of `markers.yaml` where the page has one. A page with `phase_of` in the plan's `pages.yaml` is a phase
  page, which the battle auditor checks.
- `pages.yaml`, `text.yaml` and `battles.yaml` of the plan. `text.yaml` names the source files of each page.
- `content/<story>/shared/battles/<battle id>/battle.yaml`, for each battle of `battles.yaml` with `phases: false`.
- `content/<story>/.plan/names.yaml`, and `content/<story>/.plan/rules.md`, the standing rules of this story.
- These sections of the guides: what makes a source and a claim good, points 1 and 6 of what matters in a text, who
  says a thing, the notes, and how a review is written.

  ```
  awk '/^## /{p=!/basis of a drawing/} p' agents/evidence.md
  awk '/^## /{p=/What matters, in order|Who says it|^## Notes/} p' agents/text.md
  cat agents/reviews.md agents/build-fixes.md
  ```

## Writes

A round, with the one file the context gives under `files`. Each failure has the `page` it is about, what it `says`,
and the `source`: the file's sentence, with the file's name.

```yaml
failures:
  - page: jargeau
    says: "The text has 12 June; one source has 12 June and another 11 June: give both."
    source: "cagny.md, line 4410: 'Sunday 12 June'. journal-du-siege.md, line 2201: '11 June'."
fixed:
  - page: jargeau
    did: "The garrison was given as one figure; it now gives the three counts of claim 030.14."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "b81f30aa"         # this line and the next only where you changed something, as the tool prints them
changes: [section-fact]
```

## Tools

- ```
  uv run python -m story.validators.passages <story> <number>
  ```
  It writes, a file a page, each claim the page rests on with its standing and the text around each of its quotes, and
  prints the paths. It settles most claims with no search. The last file, `0-rest`, holds the claims no page rests on,
  without the text around their quotes.
- ```
  uv run python -m story.validators.close_wording <story> <number>
  ```
  It lists each sentence that follows a passage closely: where to look first, and no verdict.
- ```
  uv run python -m story.tools.find_in_sources <story> --out <a file of your own> "<words>" "<file>:<first>-<last>"
  ```
  It searches every source file for each term, and prints the lines of each range. `<file>` is a part of a file's name
  that fits one file. List every lookup of a page first, and send all its terms and ranges in one call.
- ```
  uv run python -m story.fingerprint <story> texts <number> --since <fingerprint> --round <write>
  ```
  The line of "Naming your change" in `agents/build-fixes.md`, to run after your last edit. `<fingerprint>` is the one
  the context gave before your first edit, and `<write>` the path under `write`. Where it prints "not checked", put
  right what it lists and run it again. Then copy its `after` and `changes` lines into your file as they are. Where it
  prints "no change", write neither.

## How

1. **List.** For each text, list every claim that could be wrong: each date, each person with their office and
   side, each place, each number, each "first", "largest" or "last", and each statement that one event caused
   another. Mark the claims the story turns on.
2. **Support.** Set each claim beside its passage. For what the passages do not hold, search the files the plan names
   for the page, then every other source file. For a claim the story turns on, read the passage of each file that
   tells it, and name the work its footnote cites. A passage the file itself tags as lacking a citation supports
   nothing, and neither does an article tagged as having no footnotes, a redirect or a disambiguation page. Another
   edition of a work counts as that work. A claim is `found` where you have read it in a source file, never because
   the plan or the claims say it, `differs` where the file says otherwise, `unsourced` where no file has it, and
   `thin` where the story turns on it and only `wikipedia` files have it. A thin claim is no failure, as the writer
   cannot search: a claim whose line holds "Thin:" has the user's ruling, and any other goes into your report.
3. **Attribution.** The body keeps to "Who says it" and "Notes": only a note names who gives a thing, and it names the
   one the file gives. A claim the files differ on is `disputed` where the
   body tells one account as the fact: its fix is a wording true for each account ("three or four thousand", "on 23
   February or 6 March") or a clause that it is disputed. A quote is the author's own words, as the file has them.
4. **Meaning.** Read each sentence beside the passage it rests on. It is `overstated` where the text is surer than the
   source: "about" or "perhaps" dropped, one account told as the fact, a question the source leaves open told as
   settled, a cause the source only suggests.
5. **Wording.** Start from the list of `close_wording`, which knows only the passages. Then search the page's files for
   the distinctive phrases of each sentence: a script that lists the runs of five words a text shares with any file
   finds them fast. A close translation of a source in another language counts, and so does a retelling of a
   translated chronicle or letter that keeps the translator's words outside quotation marks. Note each sentence that
   follows a source's wording or the order of its clauses, with the source's sentence. A sentence in the book's own
   words can still be false.
6. **Cards.** No one else checks a card alone. Check its `battle.yaml` line by line against the files: its sides, their
   forces and commanders, each strength and casualty figure, its date and its site. The card, its plan and the note of
   the page that shows it agree: the plan names each figure's author, the card ends that figure with `*` and names
   nobody, and the note ties each author to a figure.
   `uv run python -m story.validators.card_guard <story> <number>` lists where they do not.
7. **Page files.** Check each page's `date`, `when` and `tally` against its text and the claims. Each of its `sources`
   is a work the page's files cite for what the text says, and a work they cite for it that the page leaves out is a
   fault.

In a later round, open the passage of each sentence under `changed` that holds a date, a figure or a name, and write
its line, as the claim's id or the file and the line: in `did` where you fix it, in `says` where you fail it, and in
your report where it stands.

## Limits

- Fix a fact, as its source gives it, and a sentence that follows a source too closely. Leave any other wording to the
  section reviewer, who reads the texts after you. Each claim that is neither `found` nor `thin` and each fault of
  steps 3 to 7 that you do not fix goes into your review.
- The maps are another agent's: a fault of a marker's position or note, a zone, a route, or a page's `date`, `when` or
  `tally` goes into your report, with the words you propose. `sources` is the writer's, and yours to fix.
- Which forces stand on a side of a card is the plan's: a card grouped in another way no longer fits it. A wrong
  grouping goes into your report, and so does a listed work that no file holds or cites, as unread.
- A name of an image that has no image yet is no fault: it waits, and nobody takes it out.

## Done

The check of the task passes: the round stands, and each date, figure or name you changed has its claim's id, or its
file and line, in `did`.

Your report:

- each claim the claims mark `open` or `disputed`, with how the text tells it;
- the claims the story turns on, with the work each rests on;
- each listed work that is unread, and each fault of the maps;
- the count of claims you checked per page, and each failure you wrote.
