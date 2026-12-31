# Write the draft of a story

## Goal

`draft.yaml` tells the story page by page, forward in time, with each event of the story told once and each date
proved. An event has one page, or as many as its `pages` says. Winslow makes the brief from it.

## Reads

`collections/.plan/<collection>/stories/<member>/events.yaml`: your story's events, its `about`, and those of its
neighbours under `before` and `after`. The fetched files, and `scope.yaml`. "Story size" and "Order" in
`agents/outline.md`, but for its counts of whole stories: `max_pages` of the scope stands in their place. Do not read
the drafts of other stories.

## Writes

`collections/.plan/<collection>/stories/<member>/draft.yaml`:

```yaml
events: "<the digest the context gives>"
opening: |
  <what the story is about; what the reader knows at the end; what is in doubt; the words and names it uses>
sections:
  - number: "010"
    id: <section>
    years: "<first> – <last>"
    pages:
      - opens: <event id>
        when: "<YYYY-MM-DD>"
        proof: {when: "<YYYY-MM-DD>", file: "<file>", quote: "<its words>"}
        instead: "<why the page starts on another day than its event>"
        tells: "<what the page tells, in one to three sentences>"
        events: [<id>]
        mentions: [<id>]
        battle: <id>
        phases:
          - {first: "<YYYY-MM-DD>", last: "<YYYY-MM-DD>", tells: "<who moves where>"}
drawing:              # only where there is such a need
  - "<what a map of this story needs drawn that is not a front, a route or a marker>"
notes:
  - "<a date or figure you could not confirm, and what each source says>"
```

`collections/.plan/<collection>/stories/<member>/corrections.yaml`, only where a source shows that the event list is
wrong. Leave `answer` out:

```yaml
corrections:
  - kind: date        # `missing` has no `event`; date, figure, missing, same-as, owner, phases, positions or outside
    event: <id>
    says: "<what the list has, and what is right>"
    file: "<file>"
    quote: "<its words>"
```

`file` and `quote` belong to `date`, `figure`, `missing`, `phases` and `positions`. The other kinds need none.

A `file` in this form is `<part>/<name>` for a file of `sources/.<part>/`, or `<story>/<name>` for one of
`stories/<story>/.sources/`. A PDF is quoted from the `.txt` beside it.

## How

1. Write into `.draft.new.yaml` beside the draft, and save it after each section: go on from it where you were stopped.
   Once it is whole, move it to `draft.yaml` with `mv`. Winslow reads that file alone.
2. Put the story's events in time order. Cut them into sections at the turns of the story. A section has three to
   eight pages without its phase pages.
3. Write the pages. A page earns its place where the map changes. It has one battle at most, and tells only what has
   happened by its own time.
4. `when` is the day the page starts. It is the day the event under `opens` begins. Where the page rightly starts on
   another day, such as the second month of a long siege, say why under `instead` and give a proof of that day. Never
   use `instead` for a day the list has wrong: that is a correction.
5. Pages stand in the order of `when`, and the phase pages of a battle stand straight after its page. So no page starts
   before the `first` of the last phase ahead of it, in the section before too: the book does not build otherwise.
   Put the short events that fall inside a battle ahead of its page, or start the page after it on a later day of its
   own, with `instead` and a proof. Where neither can be, use fewer phases, and say so in your report.
6. A battle that events.yaml has `as: phases` or `as: page` stands under `battle` of one page that tells it, and that
   page tells no day after its first phase begins. Phases follow the course of the battle as a source gives it. The
   event list gives the most; use fewer where the source shows fewer. Leave out no days of heavy fighting between two
   phases: where nothing moved, say so in `tells`.
7. Give the first and the last page of every section a proof. The quote must say the day, and be about what the page
   opens with, in four words or more: a date alone is no quote. Read the lines around it: a book has the same day for
   many things. Prefer a scholarly or official work to Wikipedia. Where no fetched file gives the day, search for a work
   that does, open it, add its address to `sources.urls`, check the task `fetch-sources` and run it, and quote the file.
8. An event under `mentions` gets a line, or what `about` asks for, and no more.
9. Write figures as the event list has them.
10. Read `about` again. Cut what lies outside it.

## A correction

Send one where the list is wrong: a date or a figure, an event that is missing (`missing`), two ids for one event
(`same-as`), an event another story should own (`owner`), a battle that needs more phases (`phases`) or has no
positions for any (`positions`), an event outside your story (`outside`). Put right first what else a review asked of
you. Then stop and report: your task waits until the planner has answered. A failure of a review that asks for
something only the list can give is a correction too. The context gives each answer under `answered`.

- `answer: changed`: your `events.yaml` is new. Put the draft right by it.
- `answer: stands`: keep to the list. Where a failure asked for the change, decline it as `agents/making.md` says,
  with the planner's reason as your `reply`.

## Limits

Never do one of these:

- Write from memory.
- Take an event of another story.
- Send a correction of the kind `wish`: that is the owner's.
- Write `first`, `last` or a page count: Winslow makes them.
- Edit `brief.md` or `brief.yaml`.

## Done

The check passes. Report the pages, the battles with phases, what is in `notes`, and each correction.
