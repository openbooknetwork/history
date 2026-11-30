# Place the images of your story

Winslow puts each image's id in the place of its placeholder, with `uv run python -m story.validators.images_place
<story>`, once every section's reviews have passed. The task asks you only where that cannot finish. The context
gives what the script said under `said`.

- **A placeholder it cannot place.** A page generator in `content/<story>/.plans/` that writes a placeholder by
  hand, or a placeholder that no list of `content/<story>/.plan/images/` names. Put the image's id in the
  generator's line, or take the line out where the image is `none`, then run that generator once. A name no list
  has goes back to the section's image finder: add it to your report.
- **A generated file that differs from what its generator writes.** Someone changed the file by hand, or changed
  the generator and did not run it. Put the change into the generator and run it, so the file is the generator's
  again.

Then check the task. Write only the generators of `.plans/`.

## Your report

Each line you changed in a generator, and each placeholder you sent back.
