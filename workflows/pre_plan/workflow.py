"""The page lists of a story, as a Winslow workflow: each section gets its list of pages, the lists are read
together, and they are agreed. It comes after `outline`, and takes its sections from the slices of the brief.

From the root of the repository:

    uv run winslow run --mode headless --workflow pre-plan --story alexander-the-great

`workflows/pre-plan-spec.md` says what each task rests on.
"""

from winslow import ConfigOption, Workflow


class PrePlan(Workflow):
    story = ConfigOption(identifier=True, help_text="The story's folder name.")
