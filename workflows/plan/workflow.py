"""The plan of a story, as a Winslow workflow. It comes after `pre-plan`, and takes its sections from the slices
of the brief. It starts with the research of each section and grows task by task.

From the root of the repository:

    uv run winslow run --mode headless --workflow plan --story alexander-the-great
"""

from winslow import ConfigOption, Workflow


class Plan(Workflow):
    story = ConfigOption(identifier=True, help_text="The story's folder name.")
