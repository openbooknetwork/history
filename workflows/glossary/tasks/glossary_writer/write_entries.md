# Write the entries and bind their words: this book's own

The steps are sozluk's, in the file the context names under `instructions`. In this book:

- **Read also** `agents/text.md`, for how this book writes, and `agents/evidence.md`, for which sources count.
  Where the story has them, the claims of `content/<story>/.plan/research/` that tell of each term,
  `content/<story>/.plan/names.yaml` for the form of each name an entry writes, and
  `content/<story>/.plan/rules.md`, the standing rules of this story.
- `agents/placeholders.md`, what an image's placeholder is and how to check past it.
- **Sources.** `uv run python -m story.tools.find_in_sources <story> "<term>"` searches the files of `.wikipedia/`
  and `.references/`. A story with no such folders has the works its pages list under `sources` in their
  `page.yaml`.
- **The check** runs `harita check`.
- **The review.** Answer it as `agents/making.md` says.

The story's texts are finished and reviewed: in a text you add the link of a binding and change nothing else.
Write only the entry folders of the new terms, under `content/shared/glossary/`, and the bindings in the story's
`text/en.md` files.
