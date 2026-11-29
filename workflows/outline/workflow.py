"""The outline of a story, as a Winslow workflow. It starts with the survey: the sources are found and fetched.

From the root of the repository:

    uv run winslow run --mode headless --workflow outline --story alexander-the-great
"""

from winslow import ConfigOption, Workflow


class Outline(Workflow):
    story = ConfigOption(identifier=True, help_text="The story's folder name.")
