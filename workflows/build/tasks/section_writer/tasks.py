"""The tasks of the section writer, one for each section: a writer takes the one whose `section` is its own."""

from story import changes
from story.constraints import BriefAgreed, BriefSliced, MarksHold
from story.disk import first, tally
from story.reviews import author_of
from story.task import TypesByStory
from winslow import Producer

from ..base import SectionTask
from ..cartographer.tasks import DrawMaps


class WriteTexts(TypesByStory, Producer, SectionTask):
    """The texts of one section are written: one for each page of its plan that is no phase page, and the book's
    checks pass on them. Its reviewers are the fact checker and the section reviewer."""

    groups = "section-writer"
    agent_name = "section-writer-{section}"
    dependencies = DrawMaps
    # A reviewer that changes the work writes the types of its change, as story.fingerprint computes them.
    content_types = changes.DECLARED["write-texts"]
    checkability_constraints = (BriefAgreed, BriefSliced)
    success_constraints = MarksHold

    def can_check(self):
        # The writer links the markers of the pages, so the maps stand first. Their audit runs beside the writing.
        self.block_if(self.maps.lacks(), f"the maps of the section {self.section} do not stand")
        return True

    def review_fingerprint(self):
        return self.texts.fingerprint()

    def accepts_change(self, types, before, after):
        # A change is named by the compartment of its author, which Winslow does not pass on: the round file that
        # holds the change says who made it. No author, or two, is a refusal, and a refused change asks everyone.
        story = self.story.name
        if changes.plain(self.get_name(), story):
            return changes.accepts(types, before, after, self.get_content_types())
        author = author_of(self, before, after)
        compartment = changes.compartment(author, self.get_name(), story) if author else None
        return bool(compartment) and changes.accepts(types, before, after, self.get_content_types(), compartment)

    def agent_context(self):
        return {"instructions": self.instructions, **self.pages_context()}

    def check(self):
        # The book's checks run once every text is there: before that they report only what is missing.
        lacks = self.texts.lacks() or self.texts.check_lacks()
        if lacks:
            short = tally(lacks, (r"^the page `[^`]*`: ", ""), (r"^(harita check|names-check|rules-lint): .*$", r"\1"))
            message = f"the texts of the section {self.section} lack: {short}"
            self.require_action(message, context={"lacks": first(lacks)})
        return True
