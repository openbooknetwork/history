"""What every task of this workflow has."""

from story.task import StoryTask

from ..pagelists import PageLists


class PrePlanTask(StoryTask):
    class Meta:
        abstract = True

    @property
    def page_lists(self):
        """The story's page lists. It keeps nothing: each answer is read from the disk."""
        return PageLists(self.story)
