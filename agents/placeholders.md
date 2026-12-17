# Image placeholders

For every task of the build that meets a text, a page or a card.

A name such as `hydaspes-coin` where an image belongs is a placeholder: `@image hydaspes-coin` in a text,
`image: hydaspes-coin` on a marker, and in a card's `images`. The name stays there for good: once every section is
reviewed, Winslow writes the story's image index, `content/<story>/shared/images.yaml`, which gives each name its
image. Until then it shows as a yellow hatched box, in a capture too, and `harita check` lists it as `waiting`. A page
that waits for its text shows a line that says so.

Neither is a fault: leave the placeholder where it stands, and write no failure for it. A build with `--strict` stops
on a placeholder. Where your dispatch says the images are found later, judge no page by an image it lacks, report no
image as missing, and build without `--strict`: the build is good where each warning it prints is of an image that
waits.

Run `uv run python -m story.tools.placeholders <story> [page ids]` in place of `harita check`: it runs the check and
sets what waits apart from the faults. A name that no plan gives, or that its plan gave and no longer gives, is a
fault.
