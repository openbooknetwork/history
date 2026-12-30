# Find the articles

## Goal

`content/<story>/wikipedia.urls` lists the Wikipedia articles the story is written from: of the war or the people,
each campaign, each battle, and each ruler and commander the brief names.

## Reads

- `content/<story>/.plan/brief.md`: the subject, its years and its sections.
- Which sources count, and what an article is good for:
  `awk '/^## /{p=/Which sources count/} p' agents/evidence.md`
- `.plan/run/brief-sources.md` of the story, where it is there: the brief came from a collection. It lists the
  addresses the brief rests on and the words that prove each day. Take its articles of Wikipedia into the
  list.

## Writes

One address a line, with what the article is after a `#`. Each address is a Wikipedia article and starts with
`http`, and none stands twice. A line that starts with `#` is a heading or a comment:

```
# The whole story
https://en.wikipedia.org/wiki/Alexander_the_Great  # the king, his life and campaigns
```

## The review

Once the articles are fetched, the source reviewer says for each line whether the article is about what the note
says (the task `review-articles`). A wrong title can lead to an article about another thing, and it is fetched like
any other. Each failure in your context, under `failures`, names a line by its `title`, with what the article is
`about` and what the reviewer `says`.

For each failure, change the line in `wikipedia.urls`:

1. Where the article is another thing than you meant, give the line the title of the article you meant. Search
   Wikipedia for the thing with its year or its place, and read the first lines of what you find.
2. Where Wikipedia has no article of the thing, take the line off. Where a battle of the brief rested on that line,
   name the battle and the line in your report.
3. Where the article is the right one and the note said it badly, write the note anew, so that it says what the
   article is in the words of the article's first sentence.

Then, in the same session, have the changed list fetched: start the task `fetch-articles` with `run_tasks` and read
its answer. It fetches each new title, and it takes away the files of each title that left the list: delete no file
yourself. Where it is `BLOCKED`, a title you gave has no article: give the line another title or take it off, and
run the task again. End only once `fetch-articles` has passed. A list that cannot be fetched stops the whole run.

Never write `content/<story>/.plan/articles.yaml`: it holds the reviewer's answers. And never answer a failure of
this review with `reply` and `actioned: true`: it stops the task until a person changes a file. A line you hold to
be right gets a clearer note, as step 3 says, and the reviewer reads it again.

## Done

The check passes at five articles or more, each line in its form, with no open failure of the review. Winslow
fetches the articles in the next task.
