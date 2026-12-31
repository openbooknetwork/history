# Agree the page lists

## Goal

The page lists of the story are agreed as they stand now, after the editor has read them together.

## Reads

- The context gives under `counts`, for each section, the count of its `pages`, which holds no phase page, its
  `phase-pages`, which `plan` writes, and the count the brief `expected`, which is the two together.
- The `pages.yaml` of every `content/<story>/.plan/<number>-<section id>/`.

## Writes

In `content/<story>/.plan/rulings.yaml`, the value the context gives under `page-lists`. Keep the other parts of the
file.

```yaml
page-lists:
  agreed: "<the value of `page-lists` in the context>"
```

## How

With the user present, show each section's page titles in order with its count, and ask. A count far from the
brief's is a reason to look at that section's list again.

## Done

The check passes while the value is the page lists'. A page added, dropped or split after this, or a battle given
phases or taken from them, asks for the agreement again.
Where the context lists `lacks`, `rulings.yaml` has a fault: put each line right.
