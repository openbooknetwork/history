# List your story on the main page

## Goal

The main page lists the story: `site.yaml`, at the root of the repository, names its folder under `stories`, at its
place. A story the list does not name is built and never shown. This is the last task of the build: Winslow asks it
once the story's audit and both revise seats have passed.

## Reads

The context gives the story's folder name under `story` and the list as it stands under `stories`.

- `content/<story>/story.yaml`, for a line `draft: true`.

## Writes

- The folder name in `stories` of `site.yaml`. A story of a series stands after the story it follows in time:
  `ottoman-selim-i` after `ottoman-bayezid-ii`. Any other story goes last.
- Where `story.yaml` holds `draft: true`, from a build that found its images later, take that line out: the story now
  has its images, and the cover the task `place-images` had you choose.

## Limits

Change no other line of `site.yaml` or `story.yaml`, and keep the list's lines within 120 characters. Neither file is a
producer's, so the change opens no review.

## Done

Check the task again: it completes once the list names the story and no `draft: true` is left.
