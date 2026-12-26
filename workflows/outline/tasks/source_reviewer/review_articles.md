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
   ## Battle_of_Coronel
   line: Spee's victory off Chile, 1 November 1914
   infobox date: 1 November 1914
   infobox place: off the coast of central Chile near the city of Coronel
   opens: The Battle of Coronel was a First World War naval battle ...
   ```

   `##` gives the title. `line` is the note of the list. The `infobox` lines and `opens` are from the article: the
   dates and places of its infobox, and its first paragraph. Both are cut from the article's markup by a tool, so
   loose words and numbers stand here and there, such as `de` before a German word or `1908 6` after a ship's
   name, and a date can read `1863 09 30`. Read past them. A block with two `line` lines is one article that the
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
  - title: "Battle_of_Coronel"
    about: "A naval battle off the coast of Chile on 1 November 1914."
    answer: same
  - title: "Battle_of_Gibeon"
    about: "Joshua 10, a chapter of the Book of Joshua."
    answer: not-same
    why: "The line names a fight of 1915 in South West Africa. The article is a chapter of the Bible."
```

- `title`: the title of the block, letter for letter.
- `about`: what the article is, in a few words, from its `opens` and its `infobox` lines. Say what its first sentence
  names, and the date or the place where the block gives one.
- `answer`: `same` or `not-same`.
- `why`: only with `not-same`. Say what the line names and what the article is. The research coordinator reads it.

Put every text in double quotes, with `\"` for a double quote inside.

## The rule of the answer

- `same`: the thing the article is about is the thing the note names.
- `not-same`: the article is about another thing. That is another event, another person or another place. It is also
  another kind of thing: a ship where the note names a battle, a book where the note names a fight, a town where the
  note names a person. An article about a ship is `not-same` under a note that names a battle, even where the ship
  fought in that battle.
- Where the note gives a date or a place, hold it against the date and the place of the block. Two events of one
  kind at one place in two different years are two things: `not-same`.
- An article about a whole war or a whole campaign is `same` under a note that names that whole, such as "the war at
  sea as one".
- A note may say less than the article. That is `same`: a note "the German admiral" fits the article of an admiral
  of Germany.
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
