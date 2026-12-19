"""The rulings of a story, `.plan/rulings.yaml`: what was decided where the work could not go on by itself, each
with its reason. A person writes them, or the agent that stands in for one.

    coverage:                 # a section that rests on wikipedia alone goes on as it is
      - section: "060"
        reason: The trial record is the source here, and the articles only order it.
    against-the-brief:        # each point where the sources differ from the brief
      - point: 010-bauge
        ruling: change-brief  # or keep-brief
        reason: Verneuil reads wrongly without the victory the Dauphin's army had won.
    thin-claims:              # each claim the story turns on that wikipedia alone gives
      - claim: "060.4"
        ruling: doubt         # tell, doubt or drop
        reason: The siege makes no sense without it, and no book gives the number.
    battles:                  # a battle whose phases the sources do not carry as the brief gives them
      - battle: rawa-1914
        ruling: no-phases     # the battle keeps a card alone; or keep-phases, or fewer-phases with `pages`
        reason: No file gives the positions of both sides.
    brief:
      agreed: 3f9a1c...       # what stands for the brief as it was agreed
    page-lists:
      agreed: 7c1e02...       # what stands for the page lists as they were agreed
"""

from .disk import load

RULINGS = ("change-brief", "keep-brief")
THIN = ("tell", "doubt", "drop")


class Rulings:
    """The rulings of one story. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story):
        self.file = story / ".plan" / "rulings.yaml"

    def read(self):
        """The file as a mapping: an empty one where it is missing or is no mapping."""
        return load(self.file)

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

    def thin_ruled(self, *rulings):
        """The ids of the claims under `thin-claims` with a reason and one of these rulings, or any with none given."""
        return {
            str(entry.get("claim"))
            for entry in self.entries("thin-claims")
            if entry.get("ruling") in (rulings or THIN) and entry.get("reason")
        }

    def no_phases(self, battle):
        """True where a ruling `no-phases` with a reason leaves a battle of the brief with phases a card alone: it
        has no plan of its own and no phase page, and its card is its section coordinator's."""
        return any(
            entry.get("battle") == battle and entry.get("ruling") == "no-phases" and entry.get("reason")
            for entry in self.entries("battles")
        )

    def agrees(self, value, part="brief"):
        """True when a part of the story as it is now is the one that was agreed: the brief, or the page lists
        under `page-lists`. `value` is what stands for the part as it is now."""
        agreed = self.read().get(part)
        return bool(value) and isinstance(agreed, dict) and agreed.get("agreed") == value
