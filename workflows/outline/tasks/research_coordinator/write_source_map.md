# Write the source map

## Goal

Two files of `content/<story>/.plan/` that agree say what each fetched source is and which sections it serves:
`sources.md` for a reader and `sources.yaml` for the tasks.

## Reads

- `content/<story>/.plan/brief.md`, for the sections and what each tells, and `content/<story>/.plan/brief.yaml`,
  for the id of each battle.
- The sources, in `content/<story>/.wikipedia/` and `content/<story>/.references/`.
- Which sources count, when two are independent, and the claims a story turns on:
  `awk '/^## /{p=/Which sources count|Independent sources|Claims a story turns on/} p' agents/evidence.md`
- How you answer `lacks`, and how a text goes into YAML, in quotes: points 1 and 2 of `agents/making.md`.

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
with too few map changes for its pages.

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
```

## How

- A section's list under `coverage` holds each kind that a file under `read` of that section has, and no other
  word.
- The id of a point of the whole story has words alone, and no number.
- `positions` decides whether a battle keeps its phase pages: say true only where you read the positions and the
  movements of both sides in one file.
- Where the task asks again because the brief has a new battle, give the battle its entry and its line under
  "Battles".

## Done

The check passes once both files are whole: a row for every fetched file, a heading, a `coverage` and a `read` for
every section, and an entry for every battle.
