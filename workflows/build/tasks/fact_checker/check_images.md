# Check the images of your section

## Goal

Each image the image finder chose for your section shows what the plan asks for, and its caption and credit say no more
than the Commons page of the image says. What you remember of a picture is no ground for its caption.

## Reads

- The list of images the context gives under `list`: each name with the id of its image, or `none`.
- The folder of each image, `content/<story>/shared/images/<image id>/` or `content/shared/images/<image id>/`: its
  `image.yaml`, and the image itself, the file `image.yaml` names.
- `text.yaml` in the folder the context gives under `plan`: under `images` of each page, what each image has to show,
  and in `on` the marker or the card it is for.
- `content/<story>/.candidates/<number>/index.yaml`, what the Commons page of each candidate gives: who made it, when,
  and what it shows. It is long, so search it as "Tools" says.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- How a review is written:

  ```
  awk '/^## /{p=/Fixing while|Check your own|A round|A later round/} p' agents/reviews.md
  ```

## Writes

A round, with the one file the context gives under `files`. Each failure and each fix names the `image` it is about:

```yaml
failures:
  - image: jargeau-loire-3f9a1c
    says: "The picture shows the bridge of Meung; the plan asks for Jargeau."
fixed:
  - image: jargeau-loire-3f9a1c
    did: "The caption dated the view to 1890; the Commons page gives no date, so the year came out."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "b81f30aa"         # this line and the next only where you changed something, as the tool prints them
changes: [fact]
```

## Tools

- ```
  grep -h -A 8 "title: <first words of the file's name>" content/<story>/.candidates/*/index.yaml
  ```
  It prints the entry of an image. An entry's `title` is the name of the Commons file, which ends the `source` of
  `image.yaml`, with spaces for `_` and `%20`. The entry can stand under another section's number, where both use the
  image.
- ```
  curl -sG -A "history-book" https://commons.wikimedia.org/w/index.php --data-urlencode "title=File:<file name>" \
    --data-urlencode "action=raw"
  ```
  It prints the Commons page itself, for an image with no entry and for a field the index does not hold.
- ```
  uv run python -m story.fingerprint <story> images <number> --since <fingerprint> --round <write>
  ```
  The line of "Naming your change", to run after your last edit. `<fingerprint>` is the one the context gave before
  your first edit, and `<write>` the path under `write`. Where it prints "not checked", put right what it lists and run
  it again. Then copy its `after` and `changes` lines into your file as they are. Where it prints "no change", write
  neither.

## How

- **Caption.** Each year and each name of the caption stands on the image's Commons page. A caption that dates or names
  more than that is a fault.
- **Credit.** The credit names the author, the licence and the Commons file of the image's `source`.
- **Subject.** Open the image itself. It shows what `text.yaml` asks for, and an image on a marker shows that marker's
  place.
- **Kind.** An image does not repeat the kind of the image beside it in page order: two portraits of one manuscript, or
  two views of one town. Compare the images as you open them. Once `content/<story>/shared/images.yaml` stands,
  `uv run python -m story.images.contact_sheet <story>` draws them all on sheets in `.cache/`. Before that its sheets
  hold labels and no picture.
- **Offered.** An entry of the list with `shows` is an image no name asked for. It fits the page it names.

## Limits

Fix only an `image.yaml` of your section's list. An image that has to be another one is a failure, which says what is
wrong with it. Every fault you do not fix goes into your review.

## Done

The check of the task passes. Your report: the count of images you checked, and each failure you wrote.
