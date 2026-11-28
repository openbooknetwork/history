# Agree the brief

The brief, `brief.md` and `brief.yaml` in `content/<story>/.plan/`, is agreed as it stands now: its sections, what
each tells, its battles and its page counts. Every point against it is settled by now.

Who agrees:

- With the user present, show the brief with the page count of each section and the total, and ask. The work goes
  on when the user agrees it.
- In a cloud run it is yours, as "Rulings" in `agents/cloud.md` says. Read the brief once more against the
  rulings of `content/<story>/.plan/rulings.yaml`: each `change-brief` is in it.

The context of the task gives under `brief` the value that stands for the brief as it is now. Write it to
`content/<story>/.plan/rulings.yaml`:

```yaml
brief:
  agreed: <the value of `brief` in the context>
```

Keep the other parts of the file. A change of either file of the brief after this asks for the agreement
again, with a new value.
