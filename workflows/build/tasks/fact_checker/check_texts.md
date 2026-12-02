# Check the facts of your section

Check the texts of your section against the sources: each page that is no phase page, in the folder the context
gives under `pages`, with its `page.yaml` and the notes of its `markers.yaml`, and each card of a battle that has a
card alone. The context gives the plan's folder under `plan`.

Hold no fact to be true because you remember it, or because the plan or the claims say it. A fact passes when
you have read it in a source file of the story.

Read these first:

- `agents/evidence.md` in full.
- Points 1 and 6 of "What matters, in order" in `agents/text.md`.
- `content/<story>/.plan/names.yaml`, and `content/<story>/.plan/research/<number>.yaml`, the claims of your
  section with the standing of each.
- Each page of the section in folder order: `page.yaml`, `text/en.md` and the notes of `markers.yaml`, which you
  check as you check a text.
- `pages.yaml`, `text.yaml` and `battles.yaml` of the plan, and for each page the files its entry of `text.yaml` names.
- `content/<story>/.plan/rules.md`, the standing rules of this story.

## Steps

1. **List.** For each text, list every claim that could be wrong: each date, each person with their office and
   side, each place, each number, each "first", "largest" or "last", and each statement that one event caused
   another. Mark the claims the story turns on.
2. **Support.** Start from the passages of the section, `uv run python -m story.validators.passages <story>
   <number>`, which writes `content/<story>/.plan/passages-<number>-<page id>.md`, one a page and `-2`, `-3` for the
   parts of a long one, with each claim and the passage of each of its quotes: most claims are settled from them with
   no search. For what they do not hold, find the claim in a source file with `node scripts/find-in-sources.mjs
   <story> --out <a file in your scratchpad> <term or range> ...`, all the lookups of a page in one call. Look first
   in the files the plan names for the page, then in every other file under `.wikipedia/` and `.references/`. A
   passage the file itself tags as lacking a citation supports nothing, and neither does an article tagged as having
   no footnotes, a redirect or a disambiguation page. A claim is `found` where a file says it, `differs` where the
   file says otherwise, `unsourced` where no file has it, and `thin` where the story turns on it and only `wikipedia`
   files have it.
3. **Attribution.** The body names no witness and no historian: "Who says it" and "Notes" in `agents/text.md`. A
   claim the files differ on is `disputed` where the body tells one account as the fact: its fix is a wording true
   for each account or a clause that it is disputed.
4. **Meaning.** Read each sentence beside the passage it rests on. It is `overstated` where the text is surer
   than the source: "about" or "perhaps" dropped, one account told as the fact, a question the source leaves open
   told as settled, a cause the source only suggests.
5. **Wording.** Start from `uv run python -m story.validators.close_wording <story> <number>`, which lists each
   sentence that follows a passage
   closely: the list is where to look first, and no verdict. A close translation of a source in another language
   counts. Note each sentence that follows a source's wording or the order of its clauses.
6. **Cards.** A battle with a card alone has no battle audit: you are its check. Check its card's `battle.yaml`
   line by line against the files: its sides and commanders, each strength and casualty figure with its author,
   its date and its site.
7. **Page files.** Check each page's `date`, `when` and `tally` against its text and the claims, and that each of
   its `sources` is a work the page's files cite for what the text says.

## Who finds it fixes it

A fault you can put right from where you stand, with no research of the producer's, you put right yourself in the
producer's file: a wording, a quote you have read in its file, a date or a figure the source gives, a name in its
form. List each such fix in your round file under `fixed`, with what it was about and what you changed, and the
producer is not asked about it:

```yaml
fixed:
  - page: jargeau
    did: "The garrison was given as one figure; it now gives the three counts of the sources."
```

A fault you cannot fix so, or one you are not sure of, goes into your review as a failure, and the producer puts
it right.

Fix only in the files of the producer you review. The plan's files, the claims, the names, the map design and the
section's plan, are the plan workflow's: a fault in them goes into your report, never into a fix.

Where a script writes the file, a page generator of `.plans/` or a battle's generator, the fix goes into the script,
and you run it: the file shows the change, and the next run keeps it. A file says it is written by a script in its
first line.

The texts have other reviewers, who do not see a fix of yours: fix only a fact, as its source gives it, and leave
the wording to the section reviewer.

## The review

You change the producer's work only as "Who finds it fixes it" says. Each claim that is not `found`, each sentence of
step 5 and each fault of a card or a page file goes into your review, with the sentence of the text, what the file
supports, and the file's sentence with the file's name. A fault of a marker's position, a zone, a route, or a page's
`date`, `when` or `tally` is the maps': it goes into your report. A review is a folder, a round. Write in it the file
the context gives under `files`, with the `fingerprint` it gives for that file in double quotes, also where the texts
pass:

```yaml
failures:
  - page: jargeau
    says: "The text has 12 June; Cagny, line 4410, has Sunday 12 June and the Journal 11 June: give both."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

- Each failure has what it `says` and the `page` it is about, with the `source` sentence it goes against.
- Put every text in double quotes, with a `\"` for a double quote inside.
- Texts that pass have `failures: []`.

Write the round in a folder `.review-<n>.tmp` beside the folder the context gives under `write`, with `<n>` the
number in that folder's name. Then move it to the `write` path with one `mv`, so Winslow never reads half a round.

The context gives the folder of your last round under `review`, where there is one. A round after the first checks what
changed: each failure of the last round, against the producer's fix, and what the producer added or changed since. This
includes your own fixes of the last round, since your own change also asks you again. What a round passed stands: a new
failure in it is only for a fault the story turns on, such as a wrong date, a wrong side or a figure no source gives. A
review that finds new faults each round never ends.

Then check the task again.

## Your report

Under `unresolved` each claim the claims mark `open` or `disputed`, with how the text tells it, the claims the story
turns on with the work each rests on, the count of claims you checked per page, and each failure you wrote.
