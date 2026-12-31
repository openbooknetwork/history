# Write the brief

## Goal

The brief of the story stands in two files of `content/<story>/.plan/` that agree: `brief.md` for a reader and
`brief.yaml` for the tasks. `content/<story>/story.yaml` stands beside them. With the user present, the brief is
written with the user.

## Reads

- What the user said of the story: its subject and its years.
- How long a story runs, and which battles get phase pages:
  `awk '/^## /{p=/Story size/} p' agents/outline.md`
- How you answer `lacks`, and how a text goes into YAML, in quotes: points 1 and 2 of `agents/making.md`.

## Writes

`brief.md`: the subject, its years, whether it tells a war or a people, and what the reader knows at the end. Then,
under `## Sections`, the sections in order, each under a heading of this form:

```
### 020 the-road-to-chinon, 1425 – April 1429

**Tells:**
- one line for each event of the section

**Battles:** `herrings-1429` (card), `orleans-1429` (card and phase pages). Each battle by its id in backticks,
or "none"

**Pages:** 5
```

The years of the heading are the entry's `years`, letter for letter. Under `**Battles:**` only a battle's id stands
in backticks; the line may name other battles in plain words.

`brief.yaml`, one entry for each section, in the order of the numbers:

```yaml
form: 2                    # the form of the brief: always 2
max_pages: 50              # the user's limit for this story, phase pages counted
sections:
  - number: "020"          # in tens, three digits, in quotes, as in the heading
    id: the-road-to-chinon # lower case with hyphens, as in the heading
    years: 1425 – April 1429
    first: "1425-01"       # the day, month or year its first page starts, as a page's `when`, in quotes
    last: "1429-04-29"     # the same for its last page
    pages: 5               # the count of "Pages", phase pages counted
    battles:               # each battle of "Battles", or [] where the section has none
      - id: herrings-1429  # `<name>-<year>`, no two alike in the story: every later file uses it
        name: the Herrings
        when: "1429-02-12" # the day, month or year the page of the battle starts, in quotes
        phases: false      # false: a card alone, and no `phase_pages`
      - id: orleans-1429
        name: Orléans
        when: "1428-10-12"
        phases: true       # true: the battle gets `phase_pages` phase pages
        phase_pages: 3     # from 1 to 5
        phase_days: ["1428-10-12", "1429-04-29", "1429-05-04"]   # the day each phase page opens, in quotes
```

- `phases: true` says that the battle gets its phase pages, not that it may. Your `phase_pages` is a first guess,
  made before a source is read: `settle-brief` sets it from the source map.
- A section has three pages or more, and eight or fewer once its phase pages are taken off. The `pages` of all
  sections sum to `max_pages` or fewer.

`story.yaml`, where the story has none: `id`, the folder's name, `title` and `languages`.

The battles of a section stand in the order of their pages. `pre-plan` takes `first`, `last` and each `when` to the
letter, so give the day where you know it: a month counts as its first day. Where a brief that was handed over lacks
the `when` or the `phase_days` of a battle, `brief.md` beside it lists the day of each page and phase: copy them.

The phase pages of a battle stand straight after its page, and no page starts before the page ahead of it. So no
section has a `first` before the last of the `phase_days` ahead of it, and in a section a battle with phases comes
after the short events that fall inside it, or the pages after it open on a later day of their own span. Where neither
can be, the battle gets a card alone.

Sections run in time order, as "Order" in agents/outline.md says. `first` and `last` are when the first and the
last page of a section start, not when its events end: a page that starts on 26 August and tells a battle to
30 August has 26 August. No section has a `first` before the `last` of the section ahead of it. Where two fronts
run side by side, cut the sections by time, not by front. `first` and `last` are a first guess, as `phase_pages`
is: the source map holds each against the sources, and `settle-brief` settles the days that differ.

## Done

The check of the task passes: it lists under `lacks` what the files lack, and where they disagree.
