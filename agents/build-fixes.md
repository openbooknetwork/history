# Checking a fix of the build

For every reviewer of the build and of the glossary that changed a producer's work. A reviewer of an earlier
compartment does not read your change, so you check it yourself. Do these steps after your last edit, before you
write your round or say that your work is done, in one turn where you can. They are no turns to save.

## Naming your change

Run the line for each producer you changed, with the fingerprint the context gives for its file, and after `--round`
the path the context gives under `write`:

```
uv run python -m story.fingerprint <story> texts <section> --since <fingerprint> --round <write>
uv run python -m story.fingerprint <story> maps <section> --since <fingerprint> --round <write>
uv run python -m story.fingerprint <story> images <section> --since <fingerprint> --round <write>
uv run python -m story.fingerprint <story> battle <section> <battle> --since <fingerprint> --round <write>
uv run python -m story.fingerprint <story> zones --since <fingerprint> --round <write>
uv run python -m story.fingerprint <story> entries --since <fingerprint> --round <write>
uv run python -m story.fingerprint <story> entry-images --since <fingerprint> --round <write>
```

1. It runs the names check and the linter on the files you changed. Where they report, it prints their lines and
   "not checked", and no `after`: fix what it reports and run it again. Else it prints each sentence that differs,
   old and new, every earlier `did` for a page of those sentences, and each new sentence that follows a source's
   wording closely. The zones, and a glossary's entries and images, are listed and not checked.
2. Copy `after` and `changes` into that producer's file as it prints them, such as `after: "b81f30aa"` and
   `changes: [section-fact]`. The tool computes the types, which say which reviewers read the work again: you never
   choose or change one. Where it prints "no change", and for a producer you did not change, write neither.

Where the context gives `retype`, put each line it gives in place of yours in the file it names, and change nothing
else. Where it gives `unchecked`, do for each file what its lines say. Then check again. Write the file anew beside
the old one, under a name that starts with a dot, and `mv` it over, such as
`mv review-2/.new.yaml review-2/write-texts-a7017546.yaml`: a file edited in place is not read again.

## Check your own change

3. Read each paragraph you changed, whole, in the file as it now stands. Where you changed the end of a page, read
   the first paragraph of the next.
4. In each sentence you wrote, know whom each "he", "his", "she", "her" and "they" means, give each person and place
   it names a few words on who or what it is where the page has none yet, and split it where it reads squeezed.
5. Set each date, figure and name you put in beside the quote of its claim or the line of its source, with every
   "about", "some" and "perhaps" of that quote. Give the claim's id, or the file and line, in `did`.
6. Keep what each earlier `did` the tool prints for a sentence you changed was made for. Where you cannot, undo your
   change and write a failure that names that `did`.

Where a step made you change the work again, run the line of "Naming your change" again and copy its new lines: the
old `after` no longer stands for the work.
