# Decide the names of the story

## Goal

The file the context gives under `file` holds one form of each person, place and state of the story for any year of
it, and writes every other name a text will write with a capital. Coordinators, writers, the cartographer and the
translators take each name from there.

## Reads

- Every claims file in the folder the context gives under `claims`, one for each section: the people, places and
  states the sources name, and the forms the sources write.
- `content/<story>/.plan/brief.md`, for the sections and their years.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- The book's rules on names and dates:
  `awk '/^## /{p=/English/} p' node_modules/@openbooknetwork/kitap/writing/README.md`
- The names file of a story of the same period, `names.yaml` or `names.md` in its `content/*/.plan/`, where one
  exists, so a person keeps one form across stories.

## Writes

```yaml
people:
  - name: "Joan of Arc"
    who: "the Maid, a peasant girl of Domrémy who led the Dauphin's army"
    claim: "020.1"                 # the earliest claim, in the order of the sections, that names it
    also: ["Joan", "the Maid"]     # other forms a text may write
    other_forms: ["Jeanne d'Arc"]  # forms the sources write, which a text does not
  - name: "Charles VII"            # the form of most of the story
    who: "king of France from 1422, crowned at Reims in 1429"
    claim: "010.9"
    forms:                         # only where the form changes within the story
      - { name: "the Dauphin", years: "until his coronation, 17 July 1429" }
places:
  - name: "Orléans"
    today: "Orléans, France"
    years: "whole story"
    claim: "020.4"
states:
  - name: "the kingdom of France"
    adjective: "French"            # left out where the state has none
    years: "whole story"
    claim: "010.5"
rules:
  - "Dates are in the Julian calendar, as the sources give them."
works:                             # each work a text names, which it writes in italics
  - name: "The Tale of the Heike"
    claim: "020.40"
checks:
  - phrase: "the King"
    needs: ["Francis", "Victor Emmanuel"]
    say: "name the king: two kings are in this story"
  - phrase: "the Heike"
    within: ["The Tale of the Heike"]
    say: "the Heike is the tale's title; the clan is the Taira"
no_names: ["Wikipedia", "Hence"]   # words a claim writes with a capital that no text writes outside its notes
read:
  "010": "<the value of `read` in the context, for each section>"
```

- Every text is in double quotes, with `\"` for a double quote inside.
- One entry for one person, place or state, and a name is once in its list. A person and a place may share a name.
- `claim` says where the sources first name it, and nothing about the texts: `names.md` shows it as "First named
  in". An entry that stands in no claim, such as the writer of a source, gives the number of its `section` instead.
- `also`, `other_forms`, `forms`, `works`, `checks` and `no_names` are left out where there are none.
- No `also` and no `other_forms` of an entry is the `name` of another entry of its list. Two entries of one list that
  share a bare form, such as two men called "Charles", have an entry of `checks` with `needs`.
- An entry's `claim` is of no later section than the first section a claim of which names the entry. No check holds
  this: a form may stand in an earlier claim as a part of another name. `plan_check` prints as a `note:` each entry
  whose `name`, `also` or `other_forms` stands whole in a claim of an earlier section: read each, and change the
  `claim` where it is the same person, place or state.
- `other_forms` holds each form a source writes for a commander. A battle plan that writes such a form is told the
  `name`.
- `read` says which claims the names were decided from: the mapping the context gives under `read`, with every
  section it holds.

## Tools

- ```
  uv run python -m story.tools.find_in_sources <story> --out <a file of your own> "<name>" "<other name>"
  ```
  It searches every source file of the story for each name, and prints each hit with the lines around it.

## How

- **People.** For each ruler, commander and writer the claims name, the form English scholarship uses today, and the
  few words that say who they are.
- **Places.** For each place, its form for the years of the story, and where it is today. kitap's rule 10 gives a
  place today's name: here this file comes first, as "Names of the story's years" in `agents/translator.md` does
  for the translations.
- **States and peoples.** The name of each state, dynasty and people, and the adjective that goes with it.
- **Bodies and other names.** A parliament, a ministry, a court, a party, a company, a ship or a treaty that the
  claims name is no person, place or state, and a text still writes it with a capital. Give each a line under
  `rules` that writes the name whole, as a text writes it: "Bodies of the United States: Congress, with its two
  houses, the Senate and the House of Representatives." The names check takes a word once an entry or a line
  under `rules` writes it, and refuses it in a plan and in a text until then.
- **Words the claims write with a capital.** The check lists each such word that this file does not write.
  A name a text will write gets an entry, or a line under `rules`. A word no text writes outside its notes,
  such as the giver of a figure or the first word of a claim's sentence, goes under `no_names`. When you
  doubt, it is a name: `build` refuses a word of `no_names` in a text.
- **A form that changes.** Where a person, a place or a state changes its name within the story, it is still one
  entry: `name` is the form of most of the story, and `forms` gives each other form with its years.
- **Rules.** Which calendar the story's dates follow, how a date known only by season or year is written, and each
  rule of transliteration the story follows.
- **Two people of one name.** Before you give two entries one name, or one entry to a man whom claims of different
  years name, search the sources for the name. They are one entry only where a source says in its own words that
  they are one man. Else they are two entries: each `who` says what it rests on, and an entry of `checks` with
  `needs` tells them apart. Where no source read settles it, `who` says so.
- **Checks.** A rule of `rules` is prose, which only a reader checks. For each rule that keeps a phrase for one use,
  write an entry of `checks` too: the names check then reads every text and every marker's note for it. `phrase` is
  matched as written, capitals included, so "the King" also finds "The King" and "the King's" and leaves "the king"
  alone. Give `needs` where the phrase is right only on a page that writes one of those words. Give `within` where
  it is right only inside a longer form: it is reported anywhere else. An entry has the one or the other, and `say`
  is the line the writer reads. Two places of one name need no entry: give each `name` its place in brackets, "Awa
  (Bōsō)" and "Awa (Shikoku)", and a page that writes "Awa" must write one of the words in the brackets.
- Where the task asks again because claims changed, its message names the sections. Read their claims again, add or
  change the names that need it, and write the new values of those sections under `read`.

## Limits

Write the names file and no other: the task `export-plan` makes `names.md` from it. A claim you find wrong is the
researcher's: it goes into your report.

## Done

The check of the task passes. Where it does not, the context lists under `lacks` each thing that is missing, as
point 1 of `agents/making.md` says.

Your report: the count of people, places and states, each name where the sources differ and the form you chose, and
each form that differs from another story's names.
