"""The tasks of the researcher, one for each section: a researcher takes the one whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced, stands, validated
from story.disk import first
from winslow import Producer

from story.claims import in_short
from ...constraints import PageListAgreed
from ..base import SectionTask


class WriteClaims(Producer, SectionTask):
    """The claims of one section are written: `research/<number>.yaml`, each claim with a quote that stands in the
    file it names. It is the producer of a review cycle: the researcher puts the failures of a review right."""

    groups = "researcher"
    agent_name = "researcher-{section}"
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed, stands("brief"))
    success_constraints = validated("claims")

    def review_fingerprint(self):
        return self.claims.fingerprint()

    def agent_context(self):
        return {"instructions": self.instructions, "section": self.section, **self.files()}

    def check(self):
        lacks = self.claims.lacks(self.pages)
        if lacks:
            message = f"the claims of the section {self.section} lack: {in_short(lacks)}"
            self.require_action(message, context={"lacks": first(lacks)})
        return True
