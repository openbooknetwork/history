"""What every task of one section has."""

from story.brief import section_parameters
from story.disk import ROOT
from story.task import StoryTask
from winslow import Parameter

from story.claims import Claims


class SectionTask(StoryTask):
    """A task of one section: one instance for each section that has a slice of the brief."""

    class Meta:
        abstract = True

    section = Parameter()

    @classmethod
    def get_parameters(cls, workflow_config):
        return section_parameters(workflow_config)

    @property
    def claims(self):
        return Claims(self.story, self.section)

    @property
    def pages(self):
        """The ids of the pages of the section that are no phase pages."""
        return [page.get("id") for page in self.page_lists.of(self.section).pages if "phase_of" not in page]

    def files(self):
        """The files of the section a signal names in its context, each from the repository's root."""
        files = {"file": self.claims.file, "pages": self.page_lists.of(self.section).file}
        return {name: str(file.relative_to(ROOT)) for name, file in files.items()}
