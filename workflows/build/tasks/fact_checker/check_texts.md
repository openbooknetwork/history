# Check the facts of your section

Check the texts of your section against the sources: each page that is no phase page, in the folder the context
gives under `pages`, with its `page.yaml` and the notes of its `markers.yaml`, and each card of a battle that has a
card alone. The context gives the plan's folder under `plan`.

Read these first:

- `agents/evidence.md` in full.
- Points 1 and 6 of "What matters, in order" in `agents/text.md`.
- `content/<story>/.plan/names.yaml`, and `content/<story>/.plan/research/<number>.yaml`, the claims of your
  section with the standing of each.
- Each page of the section in folder order: `page.yaml`, `text/en.md` and the notes of `markers.yaml`, which you
  check as you check a text.
- `pages.yaml`, `text.yaml` and `battles.yaml` of the plan, and for each page the files its entry of `text.yaml`
  names.
- `content/<story>/.plan/rules.md`, the standing rules of this story.

## Steps

1. **List.** For each text, list every claim that could be wrong: each date, each person with their office and
   side, each place, each number, each "first", "largest" or "last", and each statement that one event caused
   another. Mark the claims the story turns on.
2. **Support.** Start from the passages of the section.
   `uv run python -m story.validators.passages <story> <number>` writes
   `content/<story>/.plan/passages-<number>-<page id>.md`, one a page and `-2`, `-3` for the parts of a long one,
   with each claim and the passage of each of its quotes: most claims are settled from them with no search. For
   what they do not hold, find the claim in a source file with one call of

   ```
   uv run python -m story.tools.find_in_sources <story> --out <a file of your own> <term or range> ...
   ```

   List every lookup of a page first, the terms to search and the line ranges to read
   (`<part of a file's name>:<first line>-<last line>`), and send them in that one call. Look first in the files
   the plan names for the page, then in every other file under `.wikipedia/` and `.references/`. For a claim the
   story turns on, read the passage of each file that tells it, and name the work its footnote cites. A passage the
   file itself tags as lacking a citation supports nothing, and neither does an article tagged as having no
   footnotes, a redirect or a disambiguation page. Another edition of a work counts as that work. A claim is
   `found` where a file says it, `differs` where the file says otherwise, `unsourced` where no file has it, and
   `thin` where the story turns on it and only `wikipedia` files have it.
3. **Attribution.** The body names no witness and no historian, and only a note names who gives a thing: "Who
   says it" and "Notes" in `agents/text.md`. A claim the files differ on is `disputed` where the body tells one
   account as the fact: its fix is a wording true for each account ("three or four thousand", "on 23 February or
   6 March") or a clause that it is disputed. A body sentence that reports a report ("she told her judges", "by
   Lang's count") is a fault of wording, and its fix is the event in the present. A quote is the author's own
   words, as the file has them. A note that names a giver names the one the file gives.
4. **Meaning.** Read each sentence beside the passage it rests on. It is `overstated` where the text is surer
   than the source: "about" or "perhaps" dropped, one account told as the fact, a question the source leaves open
   told as settled, a cause the source only suggests.
5. **Wording.** Start from `uv run python -m story.validators.close_wording <story> <number>`, which lists each
   sentence that follows a passage closely: the list is where to look first, and no verdict. Search the page's
   files for the distinctive phrases of each sentence: a script that lists the runs of five words a text shares
   with any file finds them fast. A close
   translation of a source in another language counts, and so does a retelling of a translated chronicle or letter
   that keeps the translator's words outside quotation marks. Note each sentence that follows a source's wording or
   the order of its clauses, with the source's sentence beside it. This step judges the wording alone: a sentence
   in the book's own words can still be false.
6. **Cards.** A battle with a card alone has no battle audit: you are its check. Check its card's `battle.yaml`
   line by line against the files: its sides, their forces and commanders, each strength and casualty figure, its
   date and its site. The card names no author, and its figure ends with `*` where the plan names one. The card, its
   plan and the note of the page that shows it agree: the note names each author the plan gives, tied to its figure.
   `uv run python -m story.validators.card_guard <story> <number>` lists where they do not. Which forces stand on
   a side is the plan's: a card grouped in another way no longer fits its plan, so a wrong grouping goes into your
   report. A battle with phases is the battle auditor's.
7. **Page files.** Check each page's `date`, `when` and `tally` against its text and the claims, and that each of
   its `sources` is a work the page's files cite for what the text says. A listed work that no file holds or cites
   goes into your report as unread, and a work the files cite for the text that the page leaves out is a fault.

## The review

Fix what you can and write each round as `agents/reviews.md` says, from "Fixing while you review" to "A later
round". The texts have other reviewers, who do not see a fix of yours: fix only a fact, as its source gives it, and
leave the wording to the section reviewer.

In a later round the context lists the changed sentences under `changed`. For each one that holds a date, a figure
or a name, open the passage it rests on and write its line: the claim's id, or the file and the line, in `did`
where you fix it, in `says` where you fail it, and in your report where it stands.

Each claim that is not `found`, each sentence of step 5 and each fault of a card or a page file that you do not
fix goes into your review, with the sentence of the text, what the file supports, and the file's sentence with the
file's name. A fault of a marker's position, a zone, a route, or a page's `date`, `when` or `tally` is the maps':
it goes into your report. Each failure has what it `says` and the `page` it is about, with the `source` sentence
it goes against. Texts that pass have `failures: []`:

```yaml
failures:
  - page: jargeau
    says: "The text has 12 June; Cagny, line 4410, has Sunday 12 June and the Journal 11 June: give both."
fixed:
  - page: jargeau
    did: "The garrison was given as one figure; it now gives the three counts of the sources."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

## Your report

- each claim the claims mark `open` or `disputed`, with how the text tells it;
- the claims the story turns on, with the work each rests on;
- each listed work that is unread, and each fault of the maps;
- the count of claims you checked per page, and each failure you wrote.
