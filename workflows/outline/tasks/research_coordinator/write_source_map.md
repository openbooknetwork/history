# Write the source map

## Goal

Two files of `content/<story>/.plan/` that agree say what each fetched source is and which sections it serves:
`sources.md` for a reader and `sources.yaml` for the tasks.

## Reads

- `content/<story>/.plan/brief.md`, for the sections and what each tells, and `content/<story>/.plan/brief.yaml`,
  for the id of each battle and the `first` and the `last` of each section.
- The sources, in `content/<story>/.wikipedia/` and `content/<story>/.references/`.
- Which sources count, when two are independent, and the claims a story turns on:
  `awk '/^## /{p=/Which sources count|Independent sources|Claims a story turns on/} p' agents/evidence.md`
- How you answer `lacks`, and how a text goes into YAML, in quotes: points 1 and 2 of `agents/making.md`.
- `.plan/run/brief-sources.md` of the story, where it is there: the brief came from a collection. It lists the
  addresses the brief rests on and the words that prove each day. Give each day that it proves
  the same source under `dates`, and any source that gives another day beside it.

## Writes

`sources.md`:

```
# Sources of <story title>

## Works
| File | Author and work | Kind | Covers |
One row for each address of wikipedia.urls and references.urls, under the name of its file: the `.wiki` of an
article, the `.txt` of a page, and for a PDF the `.txt` beside it. The row gives its author and title, its kind,
and the chapters or headings that matter, each with the sections it serves. The Kind cell holds the kind alone.

## <section number> <section id>
One such heading for every section of the brief, written as the brief writes it: `## 010 macedon-rising`.
Coverage: the kinds of source the section rests on, and what no source read so far covers.
Read: each file for this section, with the chapters or headings to read.
Battles: for each battle the brief names, its id in backticks, the files that tell it, and whether one gives the
positions and the movements of both sides.

## Against the brief
Each point where the sources differ from the brief: the order of two events, a battle the brief lacks, a section
with too few map changes for its pages, a `first` or a `last` that a source gives as another day.

## Unread
Each work that was wanted and could not be read, and what was wanted from it.
```

A kind is one of `wikipedia`, `scholarly`, `primary` and `institution`.

`sources.yaml`:

```yaml
coverage:                  # one entry for every section of the brief, by its number in quotes
  "010": [primary, scholarly, wikipedia]
  "060": [wikipedia]       # a section that rests on wikipedia alone: the overseer rules on it
read:                      # for every section, the fetched files under its "Read", by the name of their row
  "010": [Battle_of_Verneuil.wiki, archive.org-download-chroniquesdeperc00cagn-djvu.txt.txt]
  "060": [Trial_of_Joan_of_Arc.wiki]
battles:                   # one entry for each battle id of the brief, and no other
  verneuil-1424:
    files: [Battle_of_Verneuil.wiki]   # the fetched files that tell it
    positions: true        # true where one file gives the positions and movements of both sides
against-the-brief:         # one entry for each point of "Against the brief", or [] where there is none
  - id: 010-bauge          # the section's number and a word or two, in lower case with hyphens: no two alike
    section: "010"         # the section's number, left out where the point is of the whole story
    says: "Baugé, 1421, is a battle the brief lacks."
  - id: 010-first          # a date's point: the section's number and `first` or `last`
    section: "010"
    says: "The brief starts 010 on 23 November 1407, with the murder of the Duke of Orléans. Cagny has it on
      12 November; the note of his editor calls that day wrong and gives 23 November."
dates:                     # one entry for every section of the brief, and no other
  "010":
    first:                 # against the brief's `first`, "1407-11-23"
      battle: none         # the battle the first page carries, by its id in the brief, or none
      opens: "The murder of the Duke of Orléans in Paris"   # what the first page opens with, in the brief's words
      sources:
        - file: archive.org-download-chroniquesdeperc00cagn-djvu.txt.txt
          when: "1407-11-12"         # the day the file gives, in the form of the brief's dates
          quote: "le xij jour du mois de novembre"
        - file: archive.org-download-chroniquesdeperc00cagn-djvu.txt.txt   # a file with two days: two entries
          when: "1407-11-23"
          quote: "L'assassinat fut commis le 23 novembre 1407"
    last:                  # against the brief's `last`, "1424-08": the article's day is of that month, so no point
      battle: verneuil-1424
      opens: "Verneuil, 1424"
      sources:
        - file: Battle_of_Verneuil.wiki
          when: "1424-08-17"
          quote: "fought on 17 August 1424 near Verneuil-sur-Avre"
  "060":
    first:                 # against the brief's `first`, "1430-05"
      battle: none
      opens: "A prisoner of John of Luxembourg"
      sources: []          # no file gives the date
    last:                  # against the brief's `last`, "1431-05-30"
      battle: none
      opens: "The Old Market, 30 May 1431"
      sources:             # the article alone gives the day: no point, since 060 rests on wikipedia alone
        - file: Trial_of_Joan_of_Arc.wiki
          when: "1431-05-30"
          quote: "ended with her execution on 30 May"
```

## How

- A section's list under `coverage` holds each kind that a file under `read` of that section has, and no other
  word.
- The id of a point of the whole story has words alone, and no number.
- `positions` decides whether a battle keeps its phase pages: say true only where you read the positions and the
  movements of both sides in one file.
- Where the task asks again because the brief has a new battle, give the battle its entry and its line under
  "Battles".
- `dates` holds the two dates of each section of the brief against the sources. The brief was written before a
  source was read, so its `first` and `last` are guesses. For each, find in the brief's lines what the section's
  first page, or its last page, opens with, and write it under `opens`. Then read which day each source gives.
- Under `battle`, the id of the battle that page carries, as the brief has it, or `none` where it carries no battle.
  An end is a page of the page list, which holds no phase page. A battle with `phases: true` has one page in the
  page list, its lead page: it tells how the battle begins and comes before the phase pages. So for such a battle
  the end is its lead page: `opens` says what the lead page opens with, and `sources` give the days of that, never
  of a phase page. Jutland is fought on 31 May and 1 June 1916, and its lead page opens with the fleets putting to
  sea on 30 May: the end is 30 May, with the sources for the sailing, not 31 May and not 1 June.
- Under `sources`, one entry for each file that gives the day and is not of the kind `wikipedia`: its `file`, the
  day under `when`, in the form of the brief's dates, and under `quote` four words or more of the file that give
  the day. A file that gives two days has two entries. A `when` is as exact as the file: a month where it names
  a month. List an article of Wikipedia only where no other file gives the day, or where it gives another. Where
  no file gives the date, `sources` is `[]`.
- You do not decide which day is right. Where a `when` is another day than the brief's, or the brief has a day
  that Wikipedia alone gives in a section that does not rest on Wikipedia alone, the check asks for a point. Its id
  is the section's number and `first` or `last`: `010-first`. Its `says` gives the brief's day, each other day and
  the work that gives it, and where Wikipedia alone gives the day, the works you searched. The overseer rules.

## Done

The check passes once both files are whole: a row for every fetched file, a heading, a `coverage` and a `read` for
every section, an entry for every battle, and both dates of every section under `dates`, each with its `battle`.
`lacks` lists each quote that is not found in its file, and each point a date needs.
