# Review the articles

## Goal

Each line of `content/<story>/wikipedia.urls` has an address and, after `#`, a note that says what the article is.
You say for each line whether the fetched article is about what its note says. `<story>` is the `story` of the
context.

## Steps

Take these four steps, in this order, once.

1. Run the command the context gives under `first command`. It writes one file and prints its path.
2. Read that file whole, in one read. Its first line is `read: "<a long text>"`. Then it has one block for each
   article the list names:

   ```
   ## <the title of the article>
   line: <the note of the list>
   infobox date: <a date of the article's infobox>
   infobox place: <a place of the article's infobox>
   opens: <the first paragraph of the article>
   ```

   `##` gives the title. `line` is the note of the list. The `infobox` lines and `opens` are from the article: the
   dates and places of its infobox, and its first paragraph. Both are cut from the article's markup by a tool, so
   loose words and numbers stand here and there, such as a language code before a foreign word, and a date can read
   as three numbers in a row. Read past them. A block with two `line` lines is one article that the
   list names twice: it gets one entry, and it is `same` only where it is about what each of the two notes says.
3. Write the file the context gives under `answers`, in one write: one entry for each block, in the order of the
   blocks.
4. Run the command the context gives under `second command`. It writes your review from your answers. Then check
   your task. Where the command prints lines in place of a count, put those lines right in your answers and run it
   again. A line that names `read` means the list or an article changed since you read: take the four steps again,
   from the first.

## The answers

```yaml
read: "3f9c..."                 # the first line of the file you read, copied
articles:
  - title: "<the title of a block>"
    about: "<what that article is, with its date or place>"
    answer: same
  - title: "<the title of another block>"
    about: "<what that article is>"
    answer: not-same
    why: "<what the line names>. <what the article is>."
```

- `title`: the title of the block, letter for letter.
- `about`: what the article is, in a few words, from its `opens` and its `infobox` lines. Say what its first sentence
  names, and the date or the place where the block gives one.
- `answer`: `same` or `not-same`.
- `why`: only with `not-same`. Say what the line names and what the article is. The research coordinator reads it.

Put every text in double quotes, with `\"` for a double quote inside.

## The rule of the answer

- `same`: a reader who opens the article finds there the thing the note names. The article may be about more
  than the note names, or be named after another thing, as long as it tells the thing of the note.
- `not-same`: a reader who opens the article does not find the thing the note names. The article tells another
  thing, or a thing of the same name at another time or place.
- Where the note gives a date or a place, hold it against the dates and places of the block. Where they do not
  agree and the block does not tell the thing of the note, the answer is `not-same`.
- A block whose `opens` is `(not fetched)` or `(no opening)` is `not-same`, and that word is its `why`.

Judge from the file alone. Never answer from what you remember of the subject: the question is what this fetched
article is, and only the file shows that. Read no article and no other file of the story.

## Never

- Never change `wikipedia.urls` or a file of `.wikipedia/`.
- Never write a file of a review round yourself. The second command writes it.
- Never leave a line out, and never add a title the file does not have.

## Done

The task passes once the second command has written the round and every answer is `same`. Where an answer is
`not-same`, your task waits: the research coordinator changes the list, and Winslow asks you again with a new file.
Then take the four steps again, from the first.

## Report

How many lines you answered, and each `not-same` with its title and its `why`.
