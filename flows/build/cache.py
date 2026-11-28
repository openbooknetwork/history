"""The section's plan, read once as the workflow starts: it says how many tasks there are.

A fact check for each page, a build and an audit for each battle with phases. A file that lists every section
of a story with its pages and battles takes the place of the plan files once the plan workflow writes one.
"""

import yaml
from winslow.cache import WorkflowCache, entry

from roles import story_dir


class Plan(WorkflowCache):
    def _read(self, name):
        file = next(story_dir(self.workflow_config).glob(f".plan/{self.workflow_config.section}-*/{name}"), None)
        return (yaml.safe_load(file.read_text()) or []) if file else []

    @entry(eager=True)
    def pages(self):
        """The ids of the section's pages, less a battle's phase pages."""
        rows = self._read("pages.yaml")
        rows = rows if isinstance(rows, list) else rows.get("pages", [])
        return tuple(str(row["id"]) for row in rows if row and row.get("id") and not row.get("phase_of"))

    @entry(eager=True)
    def battles(self):
        """The ids of the section's battles that have phase pages."""
        return tuple(str(row["id"]) for row in self._read("battles.yaml") if row and row.get("phases") is True)
