"""The rulings of a story, `.plan/rulings.yaml`: what was decided where the work could not go on by itself, each
with its reason. A person writes them, or the agent that stands in for one.

    coverage:                 # a section that rests on wikipedia alone goes on as it is
      - section: "060"
        reason: The trial record is the source here, and the articles only order it.
    against-the-brief:        # each point where the sources differ from the brief
      - point: 010-bauge
        ruling: change-brief  # or keep-brief
        reason: Verneuil reads wrongly without the victory the Dauphin's army had won.
    brief:
      agreed: 3f9a1c...       # what stands for brief.md as it was agreed
"""

import yaml

RULINGS = ("change-brief", "keep-brief")


class Rulings:
    """The rulings of one story. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story):
        self.file = story / ".plan" / "rulings.yaml"

    def read(self):
        """The file as a mapping: an empty one where it is missing or is no mapping."""
        try:
            data = yaml.safe_load(self.file.read_text()) if self.file.is_file() else None
        except yaml.YAMLError:
            data = None
        return data if isinstance(data, dict) else {}

    def entries(self, part):
        entries = self.read().get(part)
        return [entry for entry in entries if isinstance(entry, dict)] if isinstance(entries, list) else []

    def unruled(self, sections):
        """The sections of the list that have no ruling with a reason under `coverage`."""
        ruled = {str(entry.get("section")) for entry in self.entries("coverage") if entry.get("reason")}
        return [section for section in sections if section not in ruled]

    def unsettled(self, points):
        """The points of the list, by id, that have no ruling with a reason under `against-the-brief`."""
        settled = {
            entry.get("point")
            for entry in self.entries("against-the-brief")
            if entry.get("ruling") in RULINGS and entry.get("reason")
        }
        return [point for point in points if point not in settled]

    def agrees(self, brief):
        """True when the brief as it is now is the one that was agreed. `brief` is what stands for the file."""
        agreed = self.read().get("brief")
        return bool(brief) and isinstance(agreed, dict) and agreed.get("agreed") == brief
