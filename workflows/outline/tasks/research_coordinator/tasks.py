"""The tasks of the research-coordinator: `!g research-coordinator` selects them.

A task without `run` is work the agent does itself: its `check` asks for the action until the work is on the
disk. A task with `run` is work the agent only starts. A rule two tasks share is in `constraints.py`. How to do
the work of a task is in the markdown file of this folder that has the task's name, `find_articles.md` for
`find-articles`. The context of the task's signal names it, and Winslow shows the files as the docs of each task.
"""

from ...constraints import ArticlesFetched, ArticlesListed, ReferencesFetched, ReferencesListed
from ...disk import sections, written
from ..base import OutlineTask


class FindArticles(OutlineTask):
    """The Wikipedia articles of the story are found and listed in `wikipedia.urls`."""

    groups = "research-coordinator"

    def can_check(self):
        self.block_if(not written(self.story / ".plan" / "brief.md"), "the story has no brief yet")
        return True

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
    dependencies = FindArticles
    checkability_constraints = ArticlesListed
    success_constraints = ArticlesFetched
    populate_missing_context = True

    def run(self):
        self.wikipedia.fetch(self.logger.info)


class FindReferences(OutlineTask):
    """The sources other than Wikipedia are found and listed in `references.urls`."""

    groups = "research-coordinator"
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
    dependencies = FetchReferences
    # Without these the task asks for the map before the sources it describes are listed and on disk.
    checkability_constraints = (ArticlesListed, ArticlesFetched, ReferencesListed, ReferencesFetched)

    def check(self):
        brief = sections(self.story / ".plan" / "brief.md")
        lacks = self.source_map.summary(brief, self.wikipedia.files + self.references.files)
        if lacks:
            self.require_action(f"the source map lacks: {lacks}", context={"instructions": self.instructions})
        return True
