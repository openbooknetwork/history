"""The tasks of the research-coordinator."""

from story.constraints import BriefWritten

from ...constraints import ArticlesFetched, ArticlesListed, ReferencesFetched, ReferencesListed
from ..base import OutlineTask


class FindArticles(OutlineTask):
    """The Wikipedia articles of the story are found and listed in `wikipedia.urls`."""

    groups = "research-coordinator"
    agent_name = "research-coordinator"
    dependencies = "write-brief"
    checkability_constraints = BriefWritten

    def check(self):
        found, least = len(self.wikipedia.addresses), self.wikipedia.least
        if found < least:
            self.require_action(
                f"wikipedia.urls lists {found} articles of the story and needs at least {least}",
                context={"instructions": self.instructions},
            )
        return True


class FetchArticles(OutlineTask):
    """Every article of `wikipedia.urls` is in `.wikipedia/`, as `<Title>.wiki`."""

    groups = "research-coordinator"
    agent_name = "research-coordinator"
    dependencies = FindArticles
    checkability_constraints = ArticlesListed
    success_constraints = ArticlesFetched
    populate_missing_context = True

    def run(self):
        self.wikipedia.fetch(self.logger.info)


class FindReferences(OutlineTask):
    """The sources other than Wikipedia are found and listed in `references.urls`."""

    groups = "research-coordinator"
    agent_name = "research-coordinator"
    dependencies = FetchArticles
    # Without these the task asks for the action before the articles whose footnotes lead to the sources are on disk.
    checkability_constraints = (ArticlesListed, ArticlesFetched)

    def check(self):
        found, least = len(self.references.addresses), self.references.least
        if found < least:
            self.require_action(
                f"references.urls lists {found} scholarly, primary and institution sources of the story and "
                f"needs at least {least}",
                context={"instructions": self.instructions},
            )
        return True


class FetchReferences(OutlineTask):
    """Every source of `references.urls` is in `.references/`. The task fails while one is not: Winslow runs a
    task only after its check has failed. An address that still fails after the fetch is for the agent to replace
    with another address of the same work, or to take off the list."""

    groups = "research-coordinator"
    agent_name = "research-coordinator"
    dependencies = FindReferences
    checkability_constraints = ReferencesListed
    success_constraints = ReferencesFetched
    populate_missing_context = True

    def run(self):
        self.references.fetch(self.logger.info)


class WriteSourceMap(OutlineTask):
    """The source map is written: `.plan/sources.md` says what each fetched source is and which sections it serves,
    and `.plan/sources.yaml` what each section rests on and where the sources differ from the brief."""

    groups = "research-coordinator"
    agent_name = "research-coordinator"
    dependencies = FetchReferences
    # Without these the task asks for the map before the sources it describes are listed and on disk.
    checkability_constraints = (ArticlesListed, ArticlesFetched, ReferencesListed, ReferencesFetched)

    def check(self):
        lacks = self.source_map.summary(self.brief.sections, self.wikipedia.files + self.references.files)
        if lacks:
            self.require_action(f"the source map lacks: {lacks}", context={"instructions": self.instructions})
        return True
