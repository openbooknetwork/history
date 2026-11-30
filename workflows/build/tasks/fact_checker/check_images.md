# Check the images of your section

Check the images the image finder chose for your section, in the list the context gives under `list`: each image
folder it names, under `content/<story>/shared/images/` or `content/shared/images/`, with its `image.yaml`.

Hold no fact to be true because you remember it. A caption passes when the Commons page of its image says it.

## What you look for

- **Caption.** Each year and each name of a caption stands in the image's entry of
  `content/<story>/.candidates/<section id>/index.yaml`, which holds what its Commons page gives: who made it, when,
  and what it shows. A caption that dates or names more than that is a failure.
- **Credit.** The credit names the author, the licence and the Commons file of the image's `source`.
- **Subject.** Each image shows what `text.yaml` of the plan asks it to show, and an image on a marker shows that
  marker's place. Open the image itself.
- **Kind.** An image of a page does not repeat the kind of the image beside it, two portraits of one manuscript or
  two views of one town: `uv run python -m story.images.contact_sheet <story>` draws them in page order.
- **Offered.** An image the finder offered with no placeholder fits the page it names.

## The review

You change no image and no list: they are the image finder's. Each fault goes into your review, with the image's id
and what is wrong. A review is a folder, a round.
Make the folder the context gives under `write`, and write in it the file the context gives under `files`, with
the `seen` it gives for that file, also where the images pass:

```yaml
failures:
  - image: jargeau-loire-3f9a1c
    says: "The caption dates the view to 1890; the Commons page gives no date."
actioned: false
seen: 0              # the `seen` the context gives for this file
```

- Each failure has what it `says`, and the `image` it is about.
- Put every text in double quotes, with a `\"` for a double quote inside.
- Images that pass have `failures: []`.

The context gives the folder of your last round under `review`, where there is one. Where a failure has a `reply`,
the producer holds that its work is right. Accept it and leave it out, or keep it.

Then check the task again. While a producer has failures, for you or for another reviewer, the task waits, and asks
you again once every producer has answered.

## Your report

The count of images you checked, and each failure you wrote.
