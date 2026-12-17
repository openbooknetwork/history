# Reporting

For every agent of `.claude/agents/`: how it keeps its turns few, what it fixes on finding it, how an image
placeholder stands, and the report it ends with.

## Every agent

Most agents are started by the launcher for the tasks of a Winslow workflow. A few are started by hand.

- **An agent of a workflow.** Your dispatch names the story, the Winslow session and your agent name. Work as
  `agents/winslow.md` says. A review reaches you, and yours reaches a producer, as `agents/reviews.md` says, and
  through no other file. "Turns", "Who finds it fixes it" and "Image placeholders" below hold for you. End with
  the report `agents/winslow.md` asks for, and what your task's file lists under "Your report".
- **An agent started by hand.** No workflow holds the work of the `name-finder`, the `glossary-name-finder`, the
  `translator`, the `translation-reviewer`, the `glossary-translator` and the `glossary-translation-reviewer`. Your prompt is the block of "The dispatch". "Turns" and "Who finds it fixes it" hold for
  you. End with the block of "The report".

Nothing that the next agent needs stays only in a scratchpad or a message: it is in a file of the story, or in
your report.

## The dispatch

An agent started by hand gets this block as its whole prompt. It needs no code fence.

```yaml
story: alexander-the-great
section: all              # all, for an agent that works on the whole story
pages: [the-danube]       # only where the work is named pages and no others
lang: tr                  # only for an agent that works in one language
names: [Constantinople]   # only for a name finder that looks up named names
step: translation         # the step's name, as "Steps" in agents/overseer.md lists them
task: translate           # one word from the list in the role's definition
note: The Turkish names file was checked on 2 March.    # optional
```

The block points and does not paste. It holds no rule, which is in `rules.md`, and no list of files to read, which
your definition gives. `note` states a fact about this one dispatch that no file holds. It is one sentence, and it
tells you nothing to do.

## Who finds it fixes it

An agent that finds a fault fixes it then and there. To write a fault down and wait for somebody else to fix it
costs a round for a thing you could have closed. A later round of a review reads what "A later round" in
`agents/reviews.md` says, and fixes or fails what it finds there in the same way.

- **Fix what you find,** in a file your task lets you change, where you have in front of you what the fix rests
  on: the line of the source, the entry of the plan, the rule. A wrong date in a text, a zone missing from a page's
  list, a caption's year, a sentence too close to its source: the one who sees it puts it right.
- **Record the fix.** A reviewer lists it under `fixed` in its round file and copies the types of its change, as
  "Fixing while you review" and "Naming your change" in `agents/reviews.md` say. Any other agent names the file
  and the change in its report.
- **Stay inside the files your task allows.** "Where a fix goes" in `agents/reviews.md` says which files a
  reviewer of the build workflow may change. A fault in a file outside them goes into your report.

Two things only go to somebody else:

- **Work you cannot do from where you stand.** A border or a route to draw again, an image to find, a passage
  nobody has read. A reviewer writes it as a failure for the producer. Say what you found, so the producer does
  not search again.
- **A decision that is the user's.** A change to the brief, a question the sources leave open, a choice between
  two authors that no rule settles. It goes into your report, with the answer you propose.

The same kind of fault found a second time is a fault of the process. Say so in your report, so it is closed at
its cause with a rule or a script.

## Turns

Your whole context is sent again on every turn, so what you read once you pay for on each turn after it. Keep
your turns few. The steps of `agents/reviews.md`, Check your own change, are not turns to save.

- Calls that do not wait on each other go in one turn: several files to read, several passages to find, several
  checks to run. One lookup a turn is the costly way to work.
- To learn how to call a script, read the comment that opens it, and not its code.
- `uv run python -m story.validators.passages <story> <section number>` writes every claim of the section with
  the passage of each of its quotes, as the source file has it, a file a page:
  `.plan/passages-<section number>-<page id>.md`. Read those files once, together. Open a source itself only for
  what they do not hold: a passage that runs on, or a fact with no claim.
- Where you need other passages of the sources, find them with one call of
  `uv run python -m story.tools.find_in_sources`, which takes many terms and many line ranges and writes to a
  file of your own. Do not search once for each term.
- Send the output of a command that prints a long list to a file of your own, and read the part you need.

## Image placeholders

A plan names the images a page wants, each by a name such as `hydaspes-coin`. That name stands where the image
will: `@image hydaspes-coin` in a text, `image: hydaspes-coin` on a marker, and in a card's `images`. The name
stays there for good. The image finder lists which image each name took, and once every section is reviewed
Winslow writes the story's image index, `content/<story>/shared/images.yaml`, which gives each name its image.

Until then a page shows the name as a yellow hatched box with "IMAGE PLACEHOLDER" and the name in it, in a
capture too, and `harita check` lists it as `waiting`. A page whose text is not written yet waits the same way,
with a line that says so. Neither is a fault. Nobody takes a placeholder out or moves it because it waits, and a
checker writes no failure for one. A strict build stops on a placeholder, so build without `--strict` until the
index is written.

A build can be started to find its images later. Your dispatch then says "The images of this story are found
later". In such a build no image is searched and no index is written, so every placeholder waits to its end:

- Judge no page by an image it lacks, and report no image as missing.
- Where your task's file names `build --strict`, build without `--strict`. The build is good where each warning
  it prints is of an image that waits. Any other warning is a fault as before.
- The story is not put on the main page, and it has no cover.

Run `uv run python -m story.tools.placeholders <story> [page ids]` wherever your task names `harita check`: it
runs the check and sets the waiting placeholders apart from the problems that are yours. A name that no plan
gives, or that its plan gave and no longer gives, is a problem as before.

## The report

An agent started by hand ends with this block and at most ten lines after it.

```yaml
step: translation       # the step and the task of your dispatch
task: translate
status: pass            # pass, faults or blocked
changed_files: []       # each file of the book this run wrote or changed
unresolved: []          # each question the sources leave open, and each choice that waits for the user
stale: []               # each file built from something this report changes or finds wrong
```

`status` is `pass` when the work is done and nobody else has to act, `faults` when another agent's file has to
change, and `blocked` when the work could not be done: a file is missing, or a source is unread.

The ten lines hold what your definition asks for. Name a file by its path, and do not copy what it holds. An
answer you gave to a question the sources leave open goes under `unresolved`, with the answer and what it rests
on.
