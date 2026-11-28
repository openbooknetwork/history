"""The task every workflow's tasks start from."""

import inspect
from functools import cached_property
from pathlib import Path

from winslow import Task

from .brief import Brief
from .disk import CONTENT, ROOT
from .faults import Faults
from .rulings import Rulings


class StoryTask(Task):
    class Meta:
        abstract = True

    # True on a task whose agent acts on what a rule finds missing: the rule then gives the list as the context of
    # its rejection. A task the same rule only blocks gets the count alone.
    populate_missing_context = False

    @property
    def story(self):
        """The story's folder."""
        return CONTENT / self.workflow_config.story

    @property
    def brief(self):
        """The story's brief and its slices. It keeps nothing: each answer is read from the disk."""
        return Brief(self.story)

    @property
    def rulings(self):
        """The story's rulings, read from the disk in the same way."""
        return Rulings(self.story)

    @property
    def faults(self):
        """The story's faults, read from the disk in the same way."""
        return Faults(self.story)

    @cached_property
    def instructions(self):
        """The file that says how to do the work of the task, from the repository's root: the markdown file beside
        the task's source that has the task's name, `find_articles.md` for `find-articles`. Nothing where the task
        has none. A signal that asks for the work names it in its context."""
        file = Path(inspect.getsourcefile(type(self))).with_name(f"{self.get_name().replace('-', '_')}.md")
        return str(file.relative_to(ROOT)) if file.is_file() else None
