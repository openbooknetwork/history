# Spec: the names rules a script can check

Status: design accepted, 3 Dec 2026, after two rounds of review that ran its Step 0. Not built yet. History only.
Not merged into a live run.

## Problem

26 of the 315 fixes reviewers recorded in two builds (Genpei, Expedition) were a name in the wrong form
(`fixes.json` in the job folder). Read one by one, 18 of them break a rule that `names.yaml` already states under
`rules:`, in prose:

| Rule, as `rules:` says it today | Real fix | Breaches |
|---|---|---|
| "the King" alone is never written where two kings could be meant | "the King's commander" (one finding, 5 pages) | 6 |
| the same, written "the king" | "for the king", "The king's council" | 3 |
| "the Heike" is kept for the tale's title | "the Heike" to "The Tale of the Heike" | 4 |
| works are written in italics | The Tale of the Heike, not in italics | 3 |
| two places of one name are told apart | "Awa" to "Awa on Shikoku" | 2 |

`story/validators/names_check.py` runs in the checks of write-texts, draw-maps and build-battle, before any
reviewer. But it reads the tables of `names.md`, not `rules:`, and it skips the word "King" as no name. So a rule
in prose is checked only by whoever remembers it. Each breach above was caught by an agent, five of them by the
story auditor at the very end, and each fix woke other reviewers.

The other 8 fixes are a judgement or a reviewer changing its own fix: out of scope.

## Design

Four checks in `names_check`.

1. **A phrase kept for a longer name.** An entry of `checks` with `within`: the phrase is reported where a text
   writes it outside each of the longer forms. (`other_forms` cannot serve: the stories use some of those forms on
   purpose, "the Palace" after "Royal Palace", and a derived ban gave 18 false alarms.)

   ```yaml
   checks:
     - phrase: "the Heike"
       within: ["The Tale of the Heike"]
       say: "the Heike is the tale's title; the clan is the Taira"
   ```
2. **Two places of one name.** The check that tells people of one name apart (`told`) is extended to places:
   Genpei has "Awa (Bōsō)" and "Awa (Shikoku)", so a page that writes "Awa" also writes one of the telling words,
   somewhere on the page.
3. **Works in italics.** `names.yaml` gets a list `works` (name, claim). A work's name is reported where the raw
   text does not write it between `*…*` or `_…_`. A `\*` note mark is no italics.
4. **A phrase that needs its teller.** An entry of `checks` with `needs`:

   ```yaml
   checks:
     - phrase: "the King"
       needs: ["Francis", "Victor Emmanuel"]
       say: "name the king: two kings are in this story"
   ```

   The phrase matches as written, capitals included (so "The King" at a sentence start matches, as `finder()`
   does, and "the king" does not), on word boundaries; "the King's" matches. `needs` is met by one of its words
   anywhere on the same page: its text, or for a note, the note or its page's text. The names agent writes an
   entry for each rule of `rules:` of this kind; its prompt gets one paragraph and this example.

What they read and report:

- `checks` and `works` are read from `names.yaml`, never parsed back from `names.md`; export-plan prints both in
  `names.md` for people. `story/names.py` checks their shape with the rest of the file.
- Checks 1, 2 and 4 read the texts and the notes `names_check` reads today. They do not read labels: a label on a
  map is told apart by where it sits. Check 3 reads the raw text, before `sentences()` strips its marks.
- Each report starts with the file's path, as the other problems do, so `Texts.own()` and `Maps.own()` keep it:
  `content/…/030-palermo/023-palermo-the-city-rises/text/en.md: "the King" (line 5): name the king: …`.

Lowercase "the king" is left alone by choice: in Expedition's finished texts it appears 6 times and 5 are clear in
context, so matching it would cost more false alarms than the 3 breaches it would catch.

A story with no `checks` and no `works` gets checks 1 and 2 only.

## Step 0: prove it on the real cases first

Run by the design reviewer with a scratch prototype of the four checks (`names/v2.py` in the job folder), with
check 1 as `within`:

1. On the two finished stories as they stand: **0 reports.**
2. On the pre-fix wording of the 15 breaches in scope: **13 caught** (the bar was 12). "the King" 4 of 6, all on
   real text (git `a2c62ede`); "the Heike" 4, italics 3, "Awa" 2, these nine rebuilt from the fix texts. The two
   missed are the price of page scope: a page that names Francis II twelve lines later, and "petition the King".

## Tests

- `tests/validators/test_names_check.py` (that one file): one row per check from the real fixes; "Awaji" does not
  trip "Awa"; a possessive matches; lowercase does not; `\*` is no italics; a teller elsewhere on the page meets
  `needs`; a label is not read; a story with no `checks`.
- `Texts.own()` and `Maps.own()` keep a report of each check (a test per check).
- `tests/test_names.py`: a wrong shape of `checks` or `works` is refused with a clear line.

## Risks

- Page scope lets "the King" pass on a page that names a king anywhere: 2 of the 6 real cases slip through. The story
  auditor still reads it; the check
  removes the common case, not every case.
- `names.yaml` itself writes "by the Heike" in three `who` cells, and writers copy from it. Fixing those cells is
  part of the build.

## Done when

Step 0's numbers are here and pass; the four checks, `works` and `checks` in `story/names.py`, export-plan and the
names prompt; the tests above; `works` and `checks` written for Genpei and Expedition, and the three `who` cells
fixed. Judged over the next two builds: no reviewer fix that breaks a check a story states.
