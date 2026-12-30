"""The task of the overseer, and the owner's stop, which asks no agent."""

from story.tasks.collection import CollectionTask, OverviewsFetched, Passed, RuleDeclinedCollection, waits_for_owner


class RuleDeclined(RuleDeclinedCollection):
    """No failure that a writer or the planner declined waits for a ruling."""

    dependencies = ("ReviewDraft", "ReviewCollection")


class AgreeBriefs(CollectionTask):
    """The owner agreed every brief as it stands. It names no agent: the launcher starts nobody for it."""

    dependencies = ("ReviewDraft", "ReviewCollection")
    after = ("review-draft", "review-collection")
    checkability_constraints = (OverviewsFetched, Passed)

    def check(self):
        name = self.story.name
        waits_for_owner(self, self.plan.not_agreed("left_out"), "what the stories leave out",
                        f"uv run python -m story.tools.agree_collection {name} --stories --in-briefs --by owner")
        waits_for_owner(self, self.plan.not_agreed("briefs"), "the briefs",
                        f"uv run python -m story.tools.agree_collection {name} --briefs --by owner")
        return True
