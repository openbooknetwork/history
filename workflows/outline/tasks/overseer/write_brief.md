# Write the brief

Write the brief of the story in two files of `content/<story>/.plan/`: `brief.md` for a reader and `brief.yaml`
for the tasks. The two agree. With the user present, the brief is written with the user.

## brief.md

The subject, its years, whether it tells a war or a people, and what the reader knows at the end. Then, under
`## Sections`, the sections in order, each under a heading of this form and with these parts:

```
### 020 the-road-to-chinon, 1425 – April 1429

**Tells:**
- one line for each event of the section

**Battles:** each battle with a card, and the ones that may get phase pages

**Pages:** 5
```

A section's number is in tens and has three digits. Its id is in lower case with hyphens. Size the story as
`agents/outline.md` says.

## brief.yaml

```yaml
sections:
  - number: "020"          # as in the heading, in quotes
    id: the-road-to-chinon # as in the heading
    years: 1425 – April 1429
    pages: 5               # the count of "Pages"
    battles:               # each battle of "Battles", or [] where the section has none
      - name: the Herrings
        phases: false      # true where the battle may get phase pages, false for a card alone
```

One entry for each section, in the order of the numbers. The heading of a section in `brief.md` opens with the
`number` and the `id` of its entry.
