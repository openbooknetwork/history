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

You write the names file and no other. A claim you find wrong is the researcher's: say so in your report.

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
read:
  "010": <the value of `read` in the context, for each section>
```

- Put every text in double quotes, with a `\"` for a double quote inside.
- One entry for one person, place or state, and a name is once in its list. A person and a place may share a
  name. Where a form changes within the story, it is still one entry: `name` is the form of most of the story,
  and `forms` gives each other form with its years.
- `claim` is the id of the claim where the name first stands. An entry that stands in no claim, such as the writer
  of a source, gives the number of its `section` in place of `claim`. An entry has the one or the other.
- `also`, `other_forms` and `forms` are left out where an entry has none.

## The record

`read` says which claims the names were decided from. Write there the mapping the context gives under `read`,
with every section it holds.

Where the task asks again because claims changed, its message names the sections. Read their claims files again,
add or change the names that need it, and write the new values of those sections.

Where the task says the names lack something, the context lists under `lacks` each thing that is missing.

## Your report

The count of people, places and states, each name where the sources differ and the form you chose, and each form
that differs from another story's names.
