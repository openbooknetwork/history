"""The tasks of the research-coordinator."""

from story.articles import Articles
from story.constraints import BriefWritten, stands, validated
from story.disk import ROOT
from story.forms.files import articles_reviewed
from winslow import Producer

from ...constraints import ArticlesFetched, ArticlesListed, ArticlesReviewed, ReferencesFetched, ReferencesListed
from ..base import OutlineTask


class FindArticles(Producer, OutlineTask):
    """The Wikipedia articles of the story are found and listed in `wikipedia.urls`. It is the producer of a review
    cycle: `review-articles` holds each fetched article against its line's note before a source is found from it,
    and the research coordinator puts its failures right."""

    groups = "research-coordinator"
    agent_name = "research-coordinator"
    dependencies = "write-brief"
    checkability_constraints = (BriefWritten, stands("brief"))
    success_constraints = validated("wikipedia-urls")

    def review_fingerprint(self):
        # Winslow asks at every check, of a built story too: its articles are not read for a review it has not
        return Articles(self.story).fingerprint() if articles_reviewed(self.story) else ""

    def agent_context(self):
        # Winslow gives the failures of a review before the task's own check, so every signal names the files
        return {"instructions": self.instructions, "file": str(self.wikipedia.urls.relative_to(ROOT))}

    def check(self):
        found, least = len(self.wikipedia.addresses), self.wikipedia.least
        if found < least:
            self.require_action(f"wikipedia.urls lists {found} articles of the story and needs at least {least}")
        return True


class FetchArticles(OutlineTask):
    """Every article of `wikipedia.urls` is in `.wikipedia/`, as `<Title>.wiki`, and the folder holds no article
    that left the list. Once its fetch has tried every address left, the task is blocked and names each with the
    reason."""

    groups = "research-coordinator"
    agent_name = "research-coordinator"
    dependencies = FindArticles
    checkability_constraints = (ArticlesListed, stands("wikipedia-urls"))
    success_constraints = ArticlesFetched
    populate_missing_context = True

    def run(self):
        if articles_reviewed(self.story):
            self.wikipedia.clear(self.logger.info)
        self.wikipedia.fetch(self.logger.info)


class FindReferences(OutlineTask):
    """The sources other than Wikipedia are found and listed in `references.urls`."""

    groups = "research-coordinator"
    agent_name = "research-coordinator"
    # `review-articles` by its name, for ArticlesReviewed: its module loads this one
    dependencies = (FetchArticles, "review-articles")
    # Without these the task asks for the action before the articles whose footnotes lead to the sources are on disk,
    # and before each is known to be the article its line means.
    checkability_constraints = (ArticlesListed, ArticlesFetched, stands("brief"), stands("wikipedia-urls"),
                                stands("article-review"), ArticlesReviewed)
    success_constraints = validated("references-urls")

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
    task only after its check has failed. Once its fetch has tried every address left, the task is blocked and
    names each with the reason, a bot check among them (O16): it is not fetched again in every round. Such an
    address is replaced with another address of the same work, taken off the list, or saved from a browser."""

    groups = "research-coordinator"
    agent_name = "research-coordinator"
    dependencies = FindReferences
    checkability_constraints = (ReferencesListed, stands("references-urls"))
    success_constraints = ReferencesFetched
    populate_missing_context = True

    def run(self):
        self.references.fetch(self.logger.info)


class WriteSourceMap(OutlineTask):
    """The source map is written: `.plan/sources.md` says what each fetched source is and which sections it serves,
    and `.plan/sources.yaml` what each section rests on and where the sources differ from the brief."""

    groups = "research-coordinator"
    agent_name = "research-coordinator"
    dependencies = (FetchReferences, "review-articles")
    # Without these the task asks for the map before the sources it describes are listed and on disk, and reviewed.
    checkability_constraints = (ArticlesListed, ArticlesFetched, ReferencesListed, ReferencesFetched,
                                stands("brief"), stands("wikipedia-urls"), stands("references-urls"),
                                stands("article-review"), ArticlesReviewed)
    success_constraints = validated("source-map")

    def check(self):
        lacks = self.source_map.summary(self.brief.sections, self.wikipedia.files + self.references.files)
        if lacks:
            self.require_action(f"the source map lacks: {lacks}", context={"instructions": self.instructions})
        return True
