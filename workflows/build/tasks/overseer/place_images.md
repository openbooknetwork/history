# Place the images of your story

## Goal

Every name of an image in a text, a marker or a card has its image, and `content/<story>/story.yaml` names the
story's cover. Winslow writes the story's image index, `content/<story>/shared/images.yaml`, from the sections' lists
in `content/<story>/.plan/images/`, once every section's reviews have passed, and kitap gives each name the image the
index names. The task asks you where a name stands that no list names, and where the story has no cover.

## Reads

The context gives each name that stands under `standing`, by section, and the ids of the story's images under
`images` where it asks for a cover.

- For the cover, the `image.yaml` of each id you weigh, in `content/<story>/shared/images/<id>/` or
  `content/shared/images/<id>/`.

## Writes

The cover, where `story.yaml` names none or names an id that is no image folder: its id on the line after `summary`,
with what it shows as a comment.

```yaml
cover: surrender-of-santa-anna-205156   # William Huddle, Surrender of Santa Anna, 1886; shown on the main page
```

## How

The cover is the picture of the story's card on the main page and of its link preview. Choose the image a reader
would know the story by, such as a painting of its deciding scene or a portrait of its main figure, wider than tall
where there is a choice, and not a map, a document or a coat of arms.

## Limits

- A name that stands goes back to its section's image finder: put it in your report with its section. Change no page,
  no text, no list and no generator for it: a change there opens the section's reviews again.
- Change no other line of `story.yaml`. It is no producer's file, so the cover opens no review.

## Done

Check the task again: it completes once the cover is an image folder and no name stands.

Your report: each standing name with its section, and the cover you chose.
