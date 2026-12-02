# Known bugs of the validators

Each port in this folder keeps the behaviour of its script in `scripts/`, bugs included, so the side-by-side
tests can compare them. These are the bugs to fix later, in the port and the script together, with the tests'
expectations updated.

## names-check

- It crashes on a story that has no `pages/` folder yet, where it should report that there is nothing to check.
- A marker name written per language with an empty English, `{en: null, fr: ...}`, reads as an empty name.

## close-wording

- A stale passages file of a section whose plan folder is gone makes it crash.
- When `pages/` has no folder for the section, it searches all of `pages/`, so a page id can match the folder of
  another section.
- It relies on js-yaml 5 reading `pages.yaml`: no dates, no merge keys, and no `yes` or `on` as booleans. A port
  of the reader has to keep that, and a move to another reader has to check it.

## rules-lint

- It calls `process.exit()` right after writing to stdout, so through a pipe its output stops after about 64 KB:
  punic-wars and viking-age come out cut short. The port writes everything.
- Its YAML dump asks for double quotes, which js-yaml 5 ignores, so strings come out in single quotes.
- `rests`, `disputed` and `notes` are worked out and never used: the disputed check of the digest does nothing.
- Where a text's notes start at a footnote line, that first footnote is not counted as a note.
- A key of page.yaml such as `file`, `text`, `list` or `id` overrides the script's own field of the same name.

## view (shared)

- `scale` and `crowded` divide by zero on a bbox with no width or height, and `merc` fails beyond 90° of
  latitude. The script gives Infinity or NaN there, and the port raises.

## plan-check and plan-zones

- A zone id with a space in it is cut at the space when reported.

## passages

- A `rests_on` given as a text and not a list is read one character at a time.
- A page with `all: true` prints every claim of the digest.
- The `--around` value goes into a pattern unescaped, so a `.` in it matches any character.

## points, units-check, card-guard and route-surface

- js-yaml 5 throws on an empty YAML file: units-check treats such a page as empty, and points crashes. One empty
  file in napoleonic-wars makes points crash on every section of that story.
- A `stations` given as a text and not a list is split into characters.
- points takes `--toString` and other such names as options.
- A zone's family lookup falls back to the key "undefined".
- route-surface takes 49 minutes on viking-age 090 in node: the side-by-side tests of it run for an hour.

## Shared, in the ports

- `view.py` uses Python's `math.log` and `math.tan`, which can differ from node's in the last place: it could
  matter only at the rounding edge of a pixel figure. The geometry ports use `js_like.py`'s fdlibm port instead.
- `common.story_dir` follows symlinks, where the script's readdir does not.

## images-place

- A placeholder given as a number in two images files is not caught as standing twice: the script asks for the
  number and keeps the text, and the second image overwrites the first.
- In a text written with CRLF line ends, an `@image` line is never switched, as its pattern's `.` stops at the
  `\r`; in markers.yaml and battle.yaml the `\r` passes as space and the line is switched.
- A marker whose `image:` opens its list item, `- image: x`, is passed by.
- An images file that is empty or no YAML makes it crash.
- Fixed in the port, not in the script: a card's flow list, `images: [jargeau-assault]`, is passed by, as only
  block lists match.
- Fixed in the port, not in the script: a name that ends in `-` and six hex digits, such as
  `reims-cathedral-facade`, is taken for an image's id and passed by. The port takes a name for an id only where an
  image folder of shared/images/ in the story, in its group folders or in content/ has it.

## generated-check

- An images file that is empty or no YAML makes it crash, and so does one that holds a mapping, a number or a
  boolean: `yaml.load is not iterable`.
- A file a page generator writes outside pages/ and shared/, in a folder named images, or with another ending than
  .yaml, .yml and .geojson is neither compared nor put back, so the check leaves it changed.
- It calls `process.exit()` right after writing its problems to stdout, so through a pipe on macOS a report over
  about 64 KB would come out cut short, as rules-lint's does. The port writes everything.

## fetch-candidates

These live in `story/images/fetch_candidates.py`, the port of the script, which is a tool and not a validator.

- Without `--out` the sheets are never drawn: it hands `.candidates` to candidates-sheet as the fetch's name, which
  then looks for `.candidates/.candidates/` and reports it missing.
- Run with no story, it hands its first option, such as `--queries`, to candidates-sheet as the story, which prints
  its usage.
- A download that fails still uses up its number, so the numbers of a page's files have a gap.
- An empty index.yaml or queries file makes it crash, since js-yaml 5 throws on a file of no document.
- For a story with no folder it makes `content/<story>/.candidates/`, outside any group folder, and draws no sheets.
- A page whose value is null, or whose `files` is a text, makes it crash.

## contact-sheet

These live in `story/images/contact_sheet.py`, the port of the script.

- content/shared/images/ is read after the story's shared/images/, so a shared image folder with the id of one of
  the story's own shadows it.
- An image id that names a field of every JavaScript object, such as `constructor` or `toString`, makes it crash
  where the image is shown.
- A page id with `&` or `<` in it breaks its label's SVG and makes it crash, after the earlier sheets are written;
  an entity such as `&amp;` in a page id is shown as the character.
- An image.yaml without `file` makes it crash.

## images-place and generators that place images themselves (to resolve)

Seen in the Expedition of the Thousand, 1 December 2026: after place-images, generated-check found section 060's
markers.yaml files differing from what `.plans/pages060.mjs` writes. That generator reads
`.plan/images/060.yaml` itself and writes each marker's image id from it. images-place also rewrites placeholder
names inside the generators of `.plans/` (9 places in that story), so it edited a generator that already resolves
the ids, and the two outputs no longer agreed. No agent edited a page file by hand. The overseer put it right in
the generator; the cause is to be confirmed from its report.

To resolve and prevent, one of:
- images-place leaves alone a generator that reads `.plan/images/`, and lets it place its own images by running.
- Or the instructions of the cartographer and the battle implementor say a generator writes placeholders and never
  reads the images list, so images-place alone places images.
Then a test of place-images on a story whose generator resolves the images, beside one whose generator does not.

## A reviewer's own fixes are not seen by the other reviewers (to resolve)

Under "who finds it fixes it", a reviewer puts a small fault right in the producer's file and lists it under
`fixed` in its round. The producer's other reviewers are not asked about it: Winslow asks a reviewer again when the
producer's actioned count changes, and a reviewer's own fix does not change it. It matters where a producer has more
than one reviewer: the texts, with the fact checker, the section reviewer and the editor. A wording fix of the
section reviewer or the editor that changes a meaning by mistake is never fact-checked, and the editor's fixes come
after every other review passed. Today only the instructions soften it: the fact checker fixes facts alone, and the
section reviewer and the editor only wording that changes no fact.

To resolve, one of:
- In history: a text reviewer's check also reads the other reviewers' latest rounds, and asks for a round where
  another reviewer listed fixes after its own last round.
- In Winslow: a reviewer's `fixed` entries count toward the `seen` of the producer's other reviewers, and not toward
  its own file, or it would ask itself again.

## No task writes a story's summary and cover (to resolve)

The Expedition of the Thousand came out of the build with no `summary` and no `cover` in its story.yaml, so the story's
start view showed no text and the main page no picture. In the old pipeline the overseer wrote both. In the new
workflows `apply-map` writes only the map fields, and no task writes the rest of story.yaml. They were added by hand.
To resolve: a task of the build's end, the overseer's, whose check holds that story.yaml has a summary in the form
of the other stories and a cover that is an image folder of the story, after place-images and before the editor.
