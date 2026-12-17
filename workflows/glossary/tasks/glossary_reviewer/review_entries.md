# Review the entries, their bindings and their images: this book's own

What you look for is sozluk's, in the file the context names under `instructions`. In this book:

- **Your files.** The context gives under `files` the file you write for each producer: `entries` for the writer,
  `images` for the image finder.
- **Facts.** Where the story has claims, set each fact beside its claim.
  `uv run python -m story.tools.find_in_sources <story> "<words>"` finds a passage.
- **Images.** Check them as `workflows/build/tasks/fact_checker/check_images.md` has a fact checker check a
  section's, with the entry's text in the place of the plan's `text.yaml`.
- **The round.** Fix and write each round as `agents/reviews.md` says.
- **Naming your change.** After your last edit of a producer's work, name and check your change with the line for
  that producer, as `agents/build-fixes.md` says:

  ```
  uv run python -m story.fingerprint <story> entries --since <fingerprint> --round <write>
  uv run python -m story.fingerprint <story> entry-images --since <fingerprint> --round <write>
  ```

```yaml
failures:
  - id: corvus
    says: "The entry says the bridge was given up after a storm; no source of the entry says why it was given up."
fixed:
  - id: corvus
    did: "The entry gave the bridge 11 metres; Polybius 1.22 gives 36 feet, so it reads 36 feet."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

Write only your round files, and your fixes in the entry folders of the story's terms, the bindings of the
story's `text/en.md` files and the `image.yaml` of the entries' images.
