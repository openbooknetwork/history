"""The build of a story, as a Winslow workflow. It comes after `plan`, whose files it builds the story's maps,
texts, battles and images from. It grows task by task.

From the root of the repository:

    uv run winslow run --mode headless --workflow build --story alexander-the-great
"""

from winslow import ConfigOption, Workflow


class Build(Workflow):
    story = ConfigOption(identifier=True, help_text="The story's folder name.")
    # No identifier: a later session of the story that finds the images reads the same folder of reviews.
    images = ConfigOption(default="find", choices=["find", "later"],
                          help_text="`later` builds the story with its placeholders: no image is searched or placed.")
