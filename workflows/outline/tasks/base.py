"""What every task of the outline has."""

from functools import cached_property

from story.sources import Sources
from story.task import StoryTask

from ..sourcemap import SourceMap


class OutlineTask(StoryTask):
    class Meta:
        abstract = True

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
