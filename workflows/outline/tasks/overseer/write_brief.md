# Write the brief

## Goal

The brief of the story stands in two files of `content/<story>/.plan/` that agree: `brief.md` for a reader and
`brief.yaml` for the tasks. With the user present, it is written with the user.

## Reads

- What the user said of the story: its subject and its years.
- How long a story runs, and which battles get phase pages:
  `awk '/^## /{p=/Story size/} p' agents/outline.md`

## Writes

`brief.md`: the subject, its years, whether it tells a war or a people, and what the reader knows at the end. Then,
under `## Sections`, the sections in order, each under a heading of this form:

```
### 020 the-road-to-chinon, 1425 – April 1429

**Tells:**
- one line for each event of the section

**Battles:** each battle with a card, and the ones that may get phase pages

**Pages:** 5
```

`brief.yaml`, one entry for each section, in the order of the numbers:

```yaml
sections:
  - number: "020"          # in tens, three digits, in quotes, as in the heading
    id: the-road-to-chinon # lower case with hyphens, as in the heading
    years: 1425 – April 1429
    pages: 5               # the count of "Pages"
    battles:               # each battle of "Battles", or [] where the section has none
      - name: the Herrings
        phases: false      # true where the battle may get phase pages, false for a card alone
```

## Done

The check of the task passes: it lists what the two files lack, and where they disagree.
