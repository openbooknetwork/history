"""What every task of the outline has."""

import inspect
from functools import cached_property
from pathlib import Path

from winslow import Task

from ..brief import Brief
from ..disk import CONTENT
from ..rulings import Rulings
from ..sourcemap import SourceMap
from ..sources import Sources


class OutlineTask(Task):
    class Meta:
        abstract = True

    # True on a task whose agent acts on what a rule finds missing: the rule then gives the list as the context of
    # its rejection. A task the same rule only blocks gets the count alone.
    populate_missing_context = False

    @property
    def story(self):
        """The story's folder."""
        return CONTENT / self.workflow_config.story

    @cached_property
    def wikipedia(self):
        """The story's Wikipedia articles. It keeps nothing: each answer is read from the disk."""
        return Sources(self.story, "wikipedia", least=5)

    @cached_property
    def references(self):
        """The story's sources other than Wikipedia, read from the disk in the same way."""
        return Sources(self.story, "references", least=10)

    @property
    def source_map(self):
        """The story's source map, read from the disk in the same way."""
        return SourceMap(self.story)

    @property
    def brief(self):
        """The story's brief and its slices, read from the disk in the same way."""
        return Brief(self.story)

    @property
    def rulings(self):
        """The story's rulings, read from the disk in the same way."""
        return Rulings(self.story)

    @cached_property
    def instructions(self):
        """The file that says how to do the work of the task, from the repository's root: the markdown file beside
        the task's source that has the task's name, `find_articles.md` for `find-articles`. Nothing where the task
        has none. A signal that asks for the work names it in its context."""
        file = Path(inspect.getsourcefile(type(self))).with_name(f"{self.get_name().replace('-', '_')}.md")
        return str(file.relative_to(CONTENT.parent)) if file.is_file() else None
