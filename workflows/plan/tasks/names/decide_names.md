# Decide the names of the story

Decide how the story writes each name, in the file the context of the task gives under `file`.

Coordinators, writers, the cartographer and the translators take each name from your file, so a name has one form
there for any year of the story.

Read these first:

- Every claims file in the folder the context gives under `claims`, one for each section: the people, places and
  states the sources name, and the forms the sources write.
- `content/<story>/.plan/brief.md`, for the sections and their years.
- `node_modules/@openbooknetwork/kitap/writing/README.md`, for the book's rules on names and dates.
- The names file of a story of the same period, `names.yaml` or `names.md` in its `.plan/`, where
  `content/*/.plan/` holds one, so a person keeps one form across stories.
- `content/<story>/.plan/rules.md`, the standing rules of this story.

You write the names file and no other: the task `export-plan` makes `names.md` from it, and nobody edits that. A claim
you find wrong is the researcher's: say so in your report.

## What to decide

- **People.** For each ruler, commander and writer the claims name, the form English scholarship uses today, and
  the few words that say who they are.
- **Places.** For each place, its form for the years of the story, and where it is today.
- **States and peoples.** The name of each state, dynasty and people, and the adjective that goes with it.
- **A form that changes.** Where a person, a place or a state changes its name within the story, each form with
  its years.
- **Rules.** Which calendar the story's dates follow, how a date known only by season or year is written, and
  each rule of transliteration the story follows.

## The file

```yaml
people:
  - name: "Joan of Arc"
    who: "the Maid, a peasant girl of Domrémy who led the Dauphin's army"
    claim: "020.1"                 # the id of the claim where the name is first found
    also: ["Joan", "the Maid"]     # other forms a text may write
    other_forms: ["Jeanne d'Arc"]  # forms the sources write, which a text does not
  - name: "Charles VII"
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
read:
  "010": <the value of `read` in the context, for each section>
```

- Put every text in double quotes, with a `\"` for a double quote inside.
- One entry for one person, place or state, and a name is once in its list. A person and a place may share a
  name. Where a form changes within the story, it is still one entry: `name` is the form of most of the story,
  and `forms` gives each other form with its years.
- `claim` is the id of the earliest claim, in the order of the sections, that names it. It says where the sources
  name it, and nothing about the texts: `names.md` shows it as "First named in", and a text may well name it in
  another section. An entry that stands in no claim, such as the writer of a source, gives the number of its
  `section` in place of `claim`. An entry has the one or the other.
- Two people of one name. Before you give two entries one name, or one entry to a man whom claims of different
  years name, search the story's source files for the name: `.plan/sources.md` lists them. They are one entry only
  where a source says in its own words that they are one man. Else they are two entries: each `who` says what it
  rests on, and an entry of `checks` with `needs` tells them apart. Where no source read settles it, `who` says
  so.
- `also`, `other_forms` and `forms` are left out where an entry has none, and so are `works` and `checks`.

A rule of `rules` is prose, which only a reader checks. So for each rule that keeps a phrase for one use, write an
entry of `checks` too: the names check then reads every text and every marker's note for it, before any reviewer.
`phrase` is matched as written, capitals included, so "the King" also finds "The King" and "the King's" and
leaves "the king" alone. Give `needs` where the phrase is right only beside a name: the page must write one of
those words somewhere. Give `within` where the phrase is right only inside a longer form: it is reported
anywhere else. An entry has the one or the other, and `say` is the line the writer reads when the check finds
it. Two places of one name need no entry: give each `name` its place in brackets, "Awa (Bōsō)" and "Awa
(Shikoku)", and a page that writes "Awa" must write one of the words in the brackets.

## The record

`read` says which claims the names were decided from. Write there the mapping the context gives under `read`,
with every section it holds.

Where the task asks again because claims changed, its message names the sections. Read their claims files again,
add or change the names that need it, and write the new values of those sections.

Where the task says the names lack something, the context lists under `lacks` each thing that is missing.

## Your report

The count of people, places and states, each name where the sources differ and the form you chose, and each form
that differs from another story's names.
