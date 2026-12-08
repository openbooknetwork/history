# Share the zones of your story

Winslow does this task by itself. `./node_modules/.bin/harita zones` lists each pair of zones of different stories
that cover the same land. Two zones that are one drawing, or that cover the same land with borders no more than
5 km apart and with as many holes, become one zone of the book, `content/shared/zones/<id>/`: each story keeps the zone's id, name and
family in its `shared/zones.yaml`. Every other pair is kept apart in `content/shared/zones/apart.yaml`, with what
the report measured. `content/<story>/.plan/zones.shared` lists what was done, under `did`.

You are asked only where that failed. The task's context lists under `failed` each step that did not end well and
under `lacks` each pair that still stands. Settle each pair by hand:

- **One outline.** `./node_modules/.bin/harita zones --share <other story>/<zone id> --replace <story>/<zone id>`,
  or for a zone of the book an entry in your `shared/zones.yaml`, `<id>: { zone: <book id>, name: ..., family: ... }`,
  and remove your file. Where the command refuses because the other zone's id is taken, in the book or by a
  third story, share the other way, `--share <story>/<zone id> --replace <other story>/<zone id>`. Where that is
  refused too and the book's zone of that id is the same outline, give your zone an entry that takes it. Rename
  no zone of another story.
- **Kept apart.** `./node_modules/.bin/harita zones --apart <zone> <zone> --why <text>`.

Then check the task: once a zone changed, Winslow reads the pairs again and settles what is left by itself. Change no other file of another story. This
work is never left for the owner.
