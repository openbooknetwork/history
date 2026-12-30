"""The briefs of a collection, as a Winslow workflow: one for each story of the list the owner agreed, written from
the story's own events, reviewed alone, then read together. The stories of `stories.yaml` give the tasks, so a story
added later needs a new session.

From the root of the repository:

    uv run winslow run --mode headless --workflow briefs --collection ww2
"""

from winslow import ConfigOption, Workflow


class Briefs(Workflow):
    collection = ConfigOption(identifier=True, help_text="The collection's folder name under collections/.plan/.")
