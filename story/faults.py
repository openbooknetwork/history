"""The faults of a story, `.plan/faults.yaml`: what one role found in the work of another and cannot put right
itself. The task of the section a fault names reads it, and asks for the action while the fault is open. The role
that wrote a fault closes it.

    faults:
      - id: 030-relief-missing      # no two alike
        section: "030"              # the section whose work has the fault
        says: The relief of the city is on no page of the list.
        open: true                  # false once the role that wrote it has seen it put right
"""

import yaml


class Faults:
    """The faults of one story. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story):
        self.file = story / ".plan" / "faults.yaml"

    def open(self, section):
        """The open faults of a section, each a mapping."""
        try:
            data = yaml.safe_load(self.file.read_text()) if self.file.is_file() else None
        except yaml.YAMLError:
            data = None
        faults = data.get("faults") if isinstance(data, dict) else None
        faults = [fault for fault in faults if isinstance(fault, dict)] if isinstance(faults, list) else []
        return [fault for fault in faults if str(fault.get("section")) == section and fault.get("open") is not False]
