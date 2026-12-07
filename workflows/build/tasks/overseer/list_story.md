# List your story on the main page

`site.yaml`, at the root of the repository, orders the stories of the main page under `stories`. A story the list
does not name is built and never shown. This is the terminal task of the build, which Winslow runs last: it asks
you once the story's audit and both revise seats have passed.

The context gives the story's folder name under `story` and the list as it stands under `stories`.

Write the folder name into `stories` at its place:

- A story of a series stands after the story it follows in time: `ottoman-selim-i` after `ottoman-bayezid-ii`.
- Any other story goes last.

Where `content/<story>/story.yaml` holds `draft: true`, from a build that found its images later, take that line
out: the story now has its images and its cover.

Change no other line of `site.yaml`, and keep the list's lines within 120 characters. The file is no producer's
file, so this change opens no review. The story's card shows the cover the task `place-images` had you choose.

Then check the task again: it completes once the list names the story.
