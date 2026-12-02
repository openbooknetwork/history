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

## Who finds it fixes it

A fault you can put right from where you stand, with no research of the producer's, you put right yourself in the
producer's file: a wording, a quote you have read in its file, a date or a figure the source gives, a name in its
form. List each such fix in your round file under `fixed`, with what it was about and what you changed, and the
producer is not asked about it:

```yaml
fixed:
  - image: jargeau-loire-3f9a1c
    did: "The caption dated the view to 1890; the Commons page gives no date, so the year came out."
```

A fault you cannot fix so, or one you are not sure of, goes into your review as a failure, and the producer puts
it right.

Fix only in the files of the producer you review. The plan's files, the claims, the names, the map design and the
section's plan, are the plan workflow's: a fault in them goes into your report, never into a fix.

Where a script writes the file, a page generator of `.plans/` or a battle's generator, the fix goes into the script,
and you run it: the file shows the change, and the next run keeps it. A file says it is written by a script in its
first line.

## The review

You change the producer's work only as "Who finds it fixes it" says. Each fault goes into your review, with the image's
id and what is wrong. A review is a folder, a round. Write in it the file the context gives under `files`, with the
`fingerprint` it gives for that file in double quotes, also where the images pass:

```yaml
failures:
  - image: jargeau-loire-3f9a1c
    says: "The caption dates the view to 1890; the Commons page gives no date."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

- Each failure has what it `says`, and the `image` it is about.
- Put every text in double quotes, with a `\"` for a double quote inside.
- Images that pass have `failures: []`.

Write the round in a folder `.review-<n>.tmp` beside the folder the context gives under `write`, with `<n>` the
number in that folder's name. Then move it to the `write` path with one `mv`, so Winslow never reads half a round.

The context gives the folder of your last round under `review`, where there is one. A round after the first checks what
changed: each failure of the last round, against the producer's fix, and what the producer added or changed since. This
includes your own fixes of the last round, since your own change also asks you again. What a round passed stands: a new
failure in it is only for a fault the story turns on, such as a wrong date, a wrong side or a figure no source gives. A
review that finds new faults each round never ends.

Then check the task again.

## Your report

The count of images you checked, and each failure you wrote.
