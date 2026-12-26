"""The task of the source-reviewer."""

from story.articles import Articles
from story.constraints import stands, validated
from story.disk import ROOT
from story.forms.files import articles_reviewed
from winslow import Reviewer

from ...constraints import ArticlesFetched, ArticlesListed, round_agrees
from ..base import OutlineTask
from ..research_coordinator.tasks import FetchArticles, FindArticles

TOOL = "uv run python -m story.tools.articles"


class ReviewArticles(Reviewer, OutlineTask):
    """Each article of `wikipedia.urls` is held against the note of its line: is it about what the note says? A
    fetch follows a redirect, so a wrong title is fetched and reported as any other. It is the reviewer of the
    review cycle of the list. Its agent writes one answer for each line into `.plan/articles.yaml`, and a tool
    writes the round from the answers, so the round cannot say another thing than they do."""

    groups = "source-reviewer"
    agent_name = "source-reviewer"
    max_reviews = 5
    dependencies = (FindArticles, FetchArticles)
    # ArticlesFetched: no round is written on a list with an article that is not on disk yet
    checkability_constraints = (ArticlesListed, ArticlesFetched, stands("wikipedia-urls"))
    success_constraints = validated("article-review")

    def is_eligible(self):
        # A new reviewer has no round: it would ask for a first review of every built story, and hold its outline.
        return articles_reviewed(self.story)

    def agent_context(self):
        folder = self.review_folder
        return {
            "instructions": self.instructions,
            "story": self.story.name,
            "first command": f"{TOOL} {self.story.name}",
            "second command": f"{TOOL} {self.story.name} --round {folder.round_path(folder.last_round + 1)}",
            "answers": str(Articles(self.story).answers.relative_to(ROOT)),
        }

    def check(self):
        if not Articles(self.story).answers.is_file():
            self.require_action("articles.yaml is not written")
        if not round_agrees(self):
            self.require_action("the round is not the answers' round: run the second command")
        return True
