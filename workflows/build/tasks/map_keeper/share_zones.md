# Share the zones of your story

## Goal

No zone of your story stands beside a zone of another story that covers the same land. Winslow settles each such
pair by itself: two zones that are one drawing, or whose borders lie no more than 5 km apart with as many holes,
become one zone of the book, `content/shared/zones/<id>/`, and every other pair is kept apart in
`content/shared/zones/apart.yaml`. You are asked only where that failed.

## Reads

- The context: under `failed` each step that did not end well, and under `lacks` each pair that still stands.
- `content/<story>/.plan/zones.shared`, what Winslow did, under `did`.

## Writes

Only through the two commands below, and the entries of your story's `shared/zones.yaml`.

## Tools

- ```
  ./node_modules/.bin/harita zones --share <other story>/<zone id> --replace <story>/<zone id>
  ```
  It makes one zone of the book of the two: the replaced zone keeps its id, name and family in its story's
  `shared/zones.yaml`, and takes the outline.
- ```
  ./node_modules/.bin/harita zones --apart <zone> <zone> --why <text>
  ```
  It keeps the pair apart.

## How

Settle each pair of `lacks` in one of two ways.

- **One outline.** Run `--share`. For a zone of the book, give your zone an entry in your `shared/zones.yaml`,
  `<id>: { zone: <book id>, name: "...", family: ... }`, and remove your file. Where the command refuses because the
  other zone's id is taken, in the book or by a third story, share the other way. Where that is refused too and the
  book's zone of that id is the same outline, give your zone an entry that takes it.
- **Kept apart.** Run `--apart`.

## Limits

Rename no zone of another story, and change no other file of it. This work is never left for the owner.

## Done

The check of the task passes. Once a zone changed, Winslow reads the pairs again and settles what is left by itself.

Your report: each pair, and how you settled it.
