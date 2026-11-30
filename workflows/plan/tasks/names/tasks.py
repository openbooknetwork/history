"""The tasks of the names role: `!g names` selects them.
"""

from story.constraints import BriefAgreed, BriefSliced
from story.disk import ROOT, first

from story.claims import read_from
from ...constraints import ClaimsReviewed, PageListAgreed
from story.names import Names, in_short
from story.task import StoryTask


class DecideNames(StoryTask):
    """The names of the story are decided: `names.yaml` holds the one form of each person, place and state, read
    from every section's claims as they stand. A claim that comes, goes or says another thing asks for the names
    again."""

    groups = "names"
    agent_name = "names"
    dependencies = "review-claims"
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed, ClaimsReviewed)

    def check(self):
        names = Names(self.story)
        said, ids = read_from(self.story, [pages.number for pages in self.page_lists.lists])
        lacks = names.lacks(ids, said)
        if lacks:
            self.require_action(
                f"the names lack: {in_short(lacks)}",
                context={
                    "instructions": self.instructions,
                    "file": str(names.file.relative_to(ROOT)),
                    "claims": str((self.story / ".plan" / "research").relative_to(ROOT)),
                    "read": said,
                    "lacks": first(lacks),
                },
            )
        return True
