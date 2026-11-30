"""The tasks of the section writer, one for each section: a writer takes the one whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced
from story.disk import first, tally
from story.reviews import ask_for_failures, block_at_limit
from winslow import Producer

from ..base import SectionTask
from ..cartographer.tasks import DrawMaps


class WriteTexts(Producer, SectionTask):
    """The texts of one section are written: one for each page of its plan that is no phase page, and the book's
    checks pass on them. Its reviewers are the fact checker and the section reviewer."""

    groups = "section-writer"
    agent_name = "section-writer-{section}"
    dependencies = DrawMaps
    checkability_constraints = (BriefAgreed, BriefSliced)

    def can_check(self):
        # The writer links the markers of the pages, so the maps stand first. Their audit runs beside the writing.
        self.block_if(self.maps.lacks(), f"the maps of the section {self.section} do not stand")
        block_at_limit(self, f"the texts of the section {self.section}")
        return True

    def check(self):
        context = {"instructions": self.instructions, **self.pages_context()}
        # The book's checks run once every text is there: before that they report only what is missing.
        lacks = self.texts.lacks() or self.texts.check_lacks()
        if lacks:
            short = tally(lacks, (r"^the page `[^`]*`: ", ""), (r"^(harita check|names-check|rules-lint): .*$", r"\1"))
            message = f"the texts of the section {self.section} lack: {short}"
            self.require_action(message, context={**context, "lacks": first(lacks)})
        ask_for_failures(self, f"the texts of the section {self.section}", context)
        return True
