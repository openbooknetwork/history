"""The stories of a collection, as a Winslow workflow: the events of its subject are listed and dated, divided among
stories, reviewed, and agreed by the owner. `briefs` comes after it. The parts of `scope.yaml` give the tasks of the
surveyors, so the scope is written before a session starts.

From the root of the repository:

    uv run winslow run --mode headless --workflow collection --collection ww2
"""

from winslow import ConfigOption, Workflow


class Collection(Workflow):
    collection = ConfigOption(identifier=True, help_text="The collection's folder name under collections/.plan/.")
