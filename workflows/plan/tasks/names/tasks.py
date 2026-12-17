"""The tasks of the names role: `!g names` selects them.
"""

from story.constraints import BriefAgreed, BriefSliced
from story.disk import ROOT, first

from story.claims import read_from
from ...constraints import ClaimsReviewed, PageListAgreed, ThinClaimsRuled
from story.names import Names, in_short, unnamed_commanders
from story.task import StoryTask


class DecideNames(StoryTask):
    """The names of the story are decided: `names.yaml` holds the one form of each person, place and state, read
    from every section's claims as they stand. A claim that comes, goes or says another thing asks for the names
    again."""

    groups = "names"
    agent_name = "names"
    dependencies = ("review-claims", "agree-thin-claims")
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed, ClaimsReviewed, ThinClaimsRuled)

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


class NameBattlePeople(StoryTask):
    """The commanders of the battle plans stand in the names: a battle plan is written after the names are decided,
    and may name a commander no claim of its section names. Each commander of a plan is written in forms the names
    file holds. A story with no battle with phases has nothing to name."""

    groups = "names"
    agent_name = "names"
    dependencies = ("decide-names", "write-battle-plan")
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed)

    def check(self):
        unnamed, commanders = unnamed_commanders(self.story, self.page_lists)
        if unnamed:
            count = sum(map(len, unnamed.values()))
            self.require_action(
                f"commanders of the battle plans that the names do not name: {count}",
                context={
                    "instructions": self.instructions,
                    "file": str(Names(self.story).file.relative_to(ROOT)),
                    "unnamed": unnamed,
                    "commanders": commanders,
                },
            )
        return True
