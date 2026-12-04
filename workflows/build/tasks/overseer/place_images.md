# Place the images of your story

Winslow writes the story's image index, `content/<story>/shared/images.yaml`, from the sections' lists in
`content/<story>/.plan/images/`, once every section's reviews have passed. kitap gives each name in a text, a marker
or a card the image the index names. The task asks you where a name stands that no list names, and where the story
has no cover.

## A name that stands

The context gives each such name under `standing`, by section.

Each such name goes back to its section's image finder: add it to your report with its section. Change no page, no
text, no list and no generator for it: a change there opens the section's reviews again.

## The cover

The task asks you for the story's cover where `story.yaml` names none, or names an id that is no image folder.
The cover is the picture of the story's card on the main page and of its link preview. Choose one image among the
ids the context gives under `images`: the one a reader would know the story by, such as a painting of its deciding
scene or a portrait of its main figure, wider than tall where there is a choice, and not a map, a document or a
coat of arms. Read its `image.yaml` first, in `content/<story>/shared/images/<id>/` or
`content/shared/images/<id>/`. Write the id into `content/<story>/story.yaml` on the line after `summary`, with
what it shows as a comment:

```yaml
cover: surrender-of-santa-anna-205156   # William Huddle, Surrender of Santa Anna, 1886; shown on the main page
```

`story.yaml` is no producer's file, so this change opens no review. Change no other line of it. Then check the task
again: it completes once the cover is an image folder and no name stands.

## Your report

Each standing name with its section, and the cover you chose.
