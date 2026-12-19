# Find the articles

## Goal

`content/<story>/wikipedia.urls` lists the Wikipedia articles the story is written from: of the war or the people,
each campaign, each battle, and each ruler and commander the brief names.

## Reads

- `content/<story>/.plan/brief.md`: the subject, its years and its sections.
- Which sources count, and what an article is good for:
  `awk '/^## /{p=/Which sources count/} p' agents/evidence.md`

## Writes

One address a line, with what the article is after a `#`. Each address is a Wikipedia article and starts with
`http`, and none stands twice. A line that starts with `#` is a heading or a comment:

```
# The whole story
https://en.wikipedia.org/wiki/Alexander_the_Great  # the king, his life and campaigns
```

## Done

The check passes at five articles or more, each line in its form. Winslow fetches them in the next task.
