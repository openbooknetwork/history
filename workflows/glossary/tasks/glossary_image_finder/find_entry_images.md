# Find the images of the entries: this book's own

The steps are sozluk's, in the file the context names under `instructions`. In this book the finding itself is the
work of a section's image finder: read `workflows/build/tasks/image_finder/find_images.md` in full and do its
steps for finding, checking and adding an image, with these differences:

- **Queries and candidates.** The queries file is `.cache/<story>-glossary-image-queries.yaml`, with an entry for
  each page that binds a term, and the candidates go to `--out glossary`.
- **Add to the book.** Run `./node_modules/.bin/harita image` without `--story`: an entry's image is the book's,
  under `content/shared/images/`.
- **The list** is the file the context names under `images`, `.plan/glossary/images.yaml`.
- **Placeholders.** `agents/placeholders.md` says what an image's placeholder is.
- **The review.** Answer it as `agents/making.md` says.

Write only the image folders under `content/shared/images/`, your queries file and your list.
