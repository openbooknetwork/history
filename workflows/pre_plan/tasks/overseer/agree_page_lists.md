# Agree the page lists

The page lists of the story are agreed as they stand now. The editor has read them together.

The context of the task gives under `counts`, for each section, the count of its pages beside the count the brief
expected.

Who agrees:

- With the user present, show each section's page titles in order with its count, and ask. The work goes on when
  the user agrees them.
- In a cloud run it is yours, as "Rulings" in `agents/cloud.md` says. A count far from the brief's is a reason to
  look at that section's list again.

Write to `content/<story>/.plan/rulings.yaml` the value the context gives under `page-lists`:

```yaml
page-lists:
  agreed: <the value of `page-lists` in the context>
```

Keep the other parts of the file. A page added, dropped or split after this, or a battle given phases or
taken from them, asks for the agreement again.
