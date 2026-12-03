# Check the images of your section

Check the images the image finder chose for your section, in the list the context gives under `list`: each image
folder it names, under `content/<story>/shared/images/` or `content/shared/images/`, with its `image.yaml`.

Hold no fact to be true because you remember it. A caption passes when the Commons page of its image says it.

## What you look for

- **Caption.** Each year and each name of a caption stands in the image's entry of
  `content/<story>/.candidates/<number>/index.yaml`, in the folder of your section's number, which holds what its
  Commons page gives: who made it, when, and what it shows. A caption that dates or names more than that is a
  failure.
- **Credit.** The credit names the author, the licence and the Commons file of the image's `source`.
- **Subject.** Each image shows what `text.yaml` of the plan asks it to show, and an image on a marker shows that
  marker's place. Open the image itself.
- **Kind.** An image of a page does not repeat the kind of the image beside it, two portraits of one manuscript or
  two views of one town: `uv run python -m story.images.contact_sheet <story>` draws them in page order.
- **Offered.** An image the finder offered with no placeholder fits the page it names.

## The review

Fix what you can and write each round as `agents/reviews.md` says, from "Fixing while you review" to "A later
round". Each fault you do not fix goes into your review, with the image's id and what is wrong. Each failure names
the `image` it is about. Images that pass have `failures: []`:

```yaml
failures:
  - image: jargeau-loire-3f9a1c
    says: "The caption dates the view to 1890; the Commons page gives no date."
fixed:
  - image: jargeau-loire-3f9a1c
    did: "The caption dated the view to 1890; the Commons page gives no date, so the year came out."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

## Your report

The count of images you checked, and each failure you wrote.
