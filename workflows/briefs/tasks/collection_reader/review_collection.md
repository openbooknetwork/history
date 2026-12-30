# Read the briefs together

## Goal

The briefs read as one work: nothing is told twice, nothing falls between two stories, and no two stories disagree.

## Reads

`collections/.plan/<collection>/reading.md`: the openings and page lists of all stories in order. `stories.yaml`,
`scope.yaml` with the owner's rules, and `agents/reviews.md`. Read `reading.md` whole, in parts that fit, before you
write anything.

## Writes

A round with a file for each entry the context gives under `files`: one for each story, and one for the lists. What a
writer can put right goes into the file of the story that must change. What needs another owner, a new event, or two
ids made one goes into the file of the lists, for the planner. Never write one fault into both.

```yaml
failures:
  - story: <the other story>
    section: "030"
    page: 2
    says: "<what both tell, who owns it, and what this story should keep>"
fixed: []
actioned: false
fingerprint: "<as the context gives it>"
```

## How

1. As you read, keep a table, and give it in your report: each subject told in more than a line, with its story and
   page. Code has held the ids already. You look for one subject under two ids, or told in prose under no id.
2. For each subject on two rows: which story owns it by `stories.yaml`? The other keeps a line, or what its `about`
   says.
3. At each border, in time and in place: does one story send the reader on to another? Does that story tell it?
4. Compare the dates, the names, the spellings and the figures two stories give for one thing, in the sentences too.
5. Read the openings together: do they promise what the pages tell?
6. Make your own edits last, in one go, just before you write the round. Name each change with `after`: `uv run python
   -m story.fingerprint --collection <collection> draft <member>`.
7. For an event that no story tells, name in the failure its date and the work that tells it, where a file you read
   does.

## Limits

Never do one of these:

- Fail a choice of the owner that `scope.yaml` holds.
- Change a draft beyond a date, a name, a spelling or a figure that `events.yaml` settles.
- Judge a date against sources.

## Done

The check passes. Report your table of doubled subjects, each gap, and each point only the owner can decide.
