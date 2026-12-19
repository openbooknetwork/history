# Write the story's rules

## Goal

`content/<story>/.plan/rules.md` holds every standing rule of this story, each in a line or two: what every later
agent of the story has to hold to, such as how a disputed event is told, and what the story leaves out.

## Reads

- The agreed brief, `content/<story>/.plan/brief.md`.
- The rulings, `content/<story>/.plan/rulings.yaml`.

## Writes

```
# Story rules

The rules every agent of this story follows, beyond `agents/`.

## Shape
- **No page on the years before 1415.** The first section opens with Agincourt.

## Telling
- **The voices are told as testimony.** No page takes a side on them.
```

## How

The file opens with the line `# Story rules`. Each ruling that binds later work becomes a rule, in words a writer or
a cartographer can follow. No rule states a count of pages or of phase pages: the brief holds them.

A rule that holds for every story belongs in `agents/` and not here. How a doubt is told is `agents/text.md`'s: a
body and a card name no author and no book, and only a page's notes name who gives a thing. So a rule here says
which claims are in doubt, never that a text names who doubts them.

## Done

The check passes once the file is written.
